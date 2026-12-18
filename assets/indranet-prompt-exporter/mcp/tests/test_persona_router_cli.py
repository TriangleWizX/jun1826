import unittest
import subprocess
import hashlib
import tempfile
import io
import json
from unittest.mock import patch
from mcp.lib import persona_prompt_hook as hook
from mcp.lib.persona_router_cli import host_catalog, main, assign_goal, public_contract, select_message, persona_pin
from pathlib import Path

from mcp.lib import persona_router
from mcp.lib.persona_router_cli import exports_root, require_specialist, SpecialistReview, OMNI, source


class PersonaRouterCliTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.exports = exports_root()
        cls.catalog = persona_router.load_profiles(cls.exports)

    def test_explicit_selection_and_hook_privacy(self):
        uid = "937a02cd-470a-4211-b880-b05bdf8bf585"
        for prompt in (uid.upper(), "--persona-uuid " + uid, "--persona-uuid=" + uid):
            with patch.object(persona_router, "load_profiles", return_value=self.catalog):
                result = hook.build_context(prompt, self.exports)
            self.assertEqual(result["uuid"], uid)
            self.assertEqual(result["selection_notice"], f"Indranet · Selected specialist: {result['title']} · Instructions: None")
            self.assertIn(result["title"], result["selection_notice"])
            loaded = source(self.catalog, self.exports, uid)
            self.assertIn(loaded["body_sha256"], result["additionalContext"])
            self.assertNotIn(loaded["asset"]["promptText"], result["additionalContext"])

    def test_unknown_pin_never_falls_back(self):
        with self.assertRaises(ValueError):
            select_message("status", self.catalog, "00000000-0000-0000-0000-000000000000")

    def test_slash_commands_defer_to_host(self):
        for mode in ("/plan", "/goal"):
            event = io.StringIO(json.dumps({"prompt": mode + " build"}))
            with patch("sys.stdin", event), patch("sys.stdout", new_callable=io.StringIO) as out:
                hook.main()
            context = json.loads(out.getvalue())["hookSpecificOutput"]["additionalContext"]
            self.assertIn(mode, context)

    def test_distinct_goal_roles_and_paths(self):
        task = "Implement and test a Python CLI"
        streams = [{"id": name, "task": task, "write_paths": [name]} for name in ("one", "two")]
        payload = {"goal": task, "workstreams": streams}
        uid, assigned = assign_goal(payload, self.catalog, self.exports)
        self.assertEqual(3, len({uid, *(row["persona_uuid"] for row in assigned)}))
        streams[1]["persona_uuid"] = uid
        with self.assertRaisesRegex(ValueError, "distinct"):
            assign_goal(payload, self.catalog, self.exports, uid)
        streams[1]["write_paths"] = ["one/child"]
        with self.assertRaisesRegex(ValueError, "disjoint"):
            assign_goal(payload, self.catalog, self.exports)

    def test_unpinned_goal_routes_file_checks_instead_of_seo(self):
        streams = [dict(id=name, task=f"Read {name}/sample.txt. Verify the assignment and report its nonce.",
                        deliverable="Nonce and verified source metadata", read_paths=[name+"/sample.txt"],
                        verification=["Compare the exact nonce and both full body digests."])
                   for name in ("audit", "review")]
        uid, assigned = assign_goal({"goal": "Verify two independent local samples", "workstreams": streams},
                                    self.catalog, self.exports)
        profiles = {p["uuid"]:p for p in self.catalog["profiles"]}
        self.assertIn("project_management", profiles[uid]["capabilities"])
        self.assertEqual(len({uid, *(w["persona_uuid"] for w in assigned)}), 3)
        for worker in assigned:
            self.assertIn("python", profiles[worker["persona_uuid"]]["capabilities"])
            self.assertNotIn("required_capabilities", worker)

    def test_goal_rejects_invalid_write_paths_without_traceback(self):
        for paths in (None, [3], "folder", [" "]):
            payload = {"goal": "Audit", "definition_of_done": [{"id": "a", "criterion": "Inspect"}],
                       "workstreams": [{"task": "Review", "write_paths": paths}, {"task": "Verify"}]}
            with self.subTest(paths=paths), patch.object(persona_router, "load_profiles", return_value=self.catalog), \
                    patch("sys.stderr", new_callable=io.StringIO) as err, self.assertRaises(SystemExit) as caught:
                main(["goal", json.dumps(payload)])
            self.assertEqual(caught.exception.code, 2)
            self.assertIn("write_paths must be a list", err.getvalue())
            self.assertNotIn("Traceback", err.getvalue())

    def test_goal_rejects_same_body_with_different_line_endings(self):
        payload = {"goal": "Audit", "persona_uuid": "937a02cd-470a-4211-b880-b05bdf8bf585",
                   "workstreams": [{"task": "Review", "persona_uuid": "317c7197-c086-4c8a-aa04-bde83c624a33"},
                                   {"task": "Verify"}]}
        variants = [{"asset": {"promptText": body}} for body in ("one\ntwo", "one\r\ntwo")]
        with patch("mcp.lib.persona_router_cli.source", side_effect=variants), self.assertRaisesRegex(ValueError, "distinct"):
            assign_goal(payload, self.catalog, self.exports)

    def test_review_commands_use_the_assigned_sources(self):
        rows = [dict(id=k, task="Verify local file checksum", read_paths=[k], write_paths=[],
                     verification=["Check SHA-256"], dod_ids=[k], contribution=k, deliverable="digest")
                for k in ("alpha", "beta")]
        payload = dict(goal="Verify both files", workstreams=rows,
                       definition_of_done=[dict(id=w["id"], criterion="Verify checksum") for w in rows])
        for args in (["plan", "Test Python addition"], ["goal", json.dumps(payload)]):
            with patch("sys.stdout", new_callable=io.StringIO) as stream:
                main(args)
            contract = json.loads(stream.getvalue())
            self.assertNotIn("promptText", stream.getvalue())
            notice = contract["selection_notice"]
            if args[0] == "goal":
                self.assertIn("Selected coordinator:", notice)
                self.assertIn("Master instructions:", notice)
                self.assertEqual(notice.count("Selected specialist:"), len(contract["workers"]))
            else:
                self.assertIn("Selected specialist:", notice)
            self.assertIn(contract["coordinator"]["role"], notice)
            self.assertIn(contract["coordinator"]["instruction_asset"]["title"], notice)
            for w in contract["workers"]:
                self.assertIn(w["guidance"]["role"], notice)
                self.assertIn(w["instruction_asset"]["title"], notice)
            owners = [contract["coordinator"], *contract["workers"]]
            self.assertEqual(len(owners), 1 if args[0]=="plan" else 3)
            for owner in owners:
                guidance = owner.get("guidance", owner)
                review = guidance["source_review"]
                self.assertEqual(review["status"], "pending")
                for kind, ref in (("persona", guidance["persona"]), ("instructions", owner["instruction_asset"])):
                    command = review["reads"][kind]["argv"]
                    result = json.loads(subprocess.check_output(command))
                    self.assertEqual(result["uuid"], ref["uuid"])
                    digest = hashlib.sha256(result["asset"]["promptText"].encode()).hexdigest()
                    self.assertEqual(digest, result["body_sha256"])
                    self.assertNotIn(digest, stream.getvalue())

    def test_contract_excludes_private_sources(self):
        data = {"workers": [{"instruction_asset": {"uuid": "id", "prompt_text": "private"},
                             "guidance": {"evidence": {"excerpt": "private"}}}]}
        self.assertNotIn("private", json.dumps(public_contract(data)))

    def test_nested_source_changes_invalidate_private_weights(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            path = root / "versions/v1/prompt.json"
            path.parent.mkdir(parents=True)
            cache = root / "weights.json"
            uid = "317c7197-c086-4c8a-aa04-bde83c624a33"
            record = dict(uuid=uid, title="Specialist", text="Private Python sample.")
            path.write_text(json.dumps(record))
            cold = host_catalog(root, cache)
            self.assertEqual(cold, host_catalog(root, cache))
            self.assertEqual(cache.stat().st_mode & 0o777, 0o600)
            self.assertNotIn("Private", cache.read_text())
            self.assertNotIn("excerpt", cache.read_text())
            self.assertIn("python", cold["profiles"][0]["capabilities"])
            path.write_text(json.dumps(dict(record, text="Private sample.")))
            changed = host_catalog(root, cache)
            self.assertNotEqual(changed["catalog_hash"], cold["catalog_hash"])
            self.assertNotIn("python", changed["profiles"][0]["capabilities"])
            self.assertEqual(len(json.loads(cache.read_text())["weights"]), 1)

    def test_focused_lookup_matches_full_catalog(self):
        for uid in ("317c7197-c086-4c8a-aa04-bde83c624a33", "25a8fe8a-c164-4e8e-8236-3a6585bfa165"):
            focused = persona_router.load_profiles(self.exports, only_uuid=uid)
            self.assertEqual(len(focused["profiles"]), 1)
            self.assertEqual(source(focused, self.exports, uid), source(self.catalog, self.exports, uid))

    def test_generalist_source_is_current_and_hash_verified(self):
        result = source(self.catalog, self.exports, "404e0790-82a4-4f15-93d4-7bd1664a3be6")
        self.assertEqual(result["title"], "OMNI Assistant Persona")
        self.assertEqual(len(result["asset"]["promptText"]), 1321)
        self.assertEqual(result["sha256"], self.catalog["profiles"][next(
            i for i, p in enumerate(self.catalog["profiles"])
            if p["uuid"] == result["uuid"]
        )]["content_hash"])

    def test_source_rejects_unknown_uuid(self):
        with self.assertRaises(ValueError):
            source(self.catalog, self.exports, "00000000-0000-0000-0000-000000000000")

    def test_no_silent_fallback(self):
        with self.assertRaises(SpecialistReview):
            require_specialist({"selected": None})
        with self.assertRaises(SpecialistReview):
            require_specialist({"selected": {"uuid": OMNI}})
        self.assertEqual(require_specialist({"selected": {"uuid": OMNI}}, OMNI)["status"],
                         "generalist_fallback")
        with patch.object(hook, "host_catalog", return_value=self.catalog):
            response = hook.build_context("Tell me a concise status update.", self.exports)
        self.assertEqual(response["selection_status"], "review_required")
        self.assertNotIn(OMNI, response["additionalContext"])
        self.assertIn("conversation history", response["additionalContext"])
        self.assertIn("ask one focused question", response["additionalContext"])

    def test_review_blocks_unmatched_modes(self):
        payload = dict(goal="Test Python", definition_of_done=[dict(id=k, criterion="zqxv") for k in ("first", "second")],
                       workstreams=[dict(id=k, task="zqxv", write_paths=[], read_paths=[], dod_ids=[k],
                                         deliverable="zqxv", contribution="zqxv", verification=["zqxv"])
                                                       for k in ("first", "second")])
        for mode, task in [("message", "zqxv"), ("plan", "zqxv"), ("goal", json.dumps(payload))]:
            with self.subTest(mode=mode), patch("sys.stdout", new_callable=io.StringIO) as out:
                main([mode, task])
                response = json.loads(out.getvalue())
                self.assertEqual(response["status"], "review_required")
                self.assertNotIn(OMNI, out.getvalue())

    def test_specialist_selection_is_preserved(self):
        brief = persona_router.task_brief("Implement and test a Python CLI.")
        selection = persona_router.select_persona(brief, self.catalog)
        self.assertIsNotNone(selection["selected"])
        routed = require_specialist(selection)
        self.assertEqual(routed["selected"]["uuid"], selection["selected"]["uuid"])




class SelectionNoticeTests(unittest.TestCase):
    def test_coordinator_fallback_is_visible_in_both_modes(self):
        from mcp.lib.persona_router_cli import selection_notice
        result = {"coordinator": {"role": "Generalist", "instruction_asset": {"title": "Checklist"}},
                  "workers": [], "persona_selection": {"status": "generalist_fallback"}}
        for mode in ("plan", "goal"):
            self.assertIn("Generalist (generalist fallback)", selection_notice(mode, result))
            self.assertIn("Checklist", selection_notice(mode, result))


class PersonaPinTests(unittest.TestCase):
    def test_single_bare_uuid_remains_a_persona_pin(self):
        chosen = "a95a4efd-7741-4f01-a6e1-44c05de2cb64"
        self.assertEqual(persona_pin(f"Use this persona UUID: {chosen}"), chosen)

    def test_multiple_cited_uuids_are_context_not_persona_pins(self):
        coordinator = "b53a4cf8-54a2-4bdd-97de-8959031d38c1"
        worker = "a95a4efd-7741-4f01-a6e1-44c05de2cb64"
        instruction = "25a8fe8a-c164-4e8e-8236-3a6585bfa165"
        prompt = f"Report cites coordinator {coordinator}, worker {worker}, and instructions {instruction}."
        self.assertIsNone(persona_pin(prompt))

    def test_explicit_persona_flag_wins_over_other_cited_uuids(self):
        chosen = "a95a4efd-7741-4f01-a6e1-44c05de2cb64"
        cited = "b53a4cf8-54a2-4bdd-97de-8959031d38c1"
        self.assertEqual(persona_pin(
            f"The report also mentions {cited}; --persona-uuid {chosen} is the requested pin."
        ), chosen)


if __name__ == "__main__":
    unittest.main()
