import io
import json
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from mcp.lib import persona_prompt_hook as hook


PERSONA = "b9a7adc9-16e5-4fc5-8de0-beed2f284eb3"
INSTRUCTIONS = "25a8fe8a-c164-4e8e-8236-3a6585bfa165"


def plan_result(status="planned"):
    result = {
        "status": status,
        "selection_notice": "Indranet /plan · Selected specialist: Python · Instructions: CODE",
        "persona_selection": {
            "status": "selected",
            "selected": {
                "uuid": PERSONA,
                "title": "Python specialist",
                "version": "v1.0.0",
                "content_hash": "a" * 64,
                "readiness": "ready",
                "source_type": "prompt",
                "fit_status": "direct_fit",
            },
            "alternatives": [],
        },
        "coordinator": {
            "persona": {"uuid": PERSONA, "version": "v1.0.0", "content_hash": "a" * 64},
            "instruction_asset": {
                "uuid": INSTRUCTIONS,
                "title": "Instructions - CODE",
                "version": "v1.0.0",
                "content_hash": "b" * 64,
                "readiness": "ready",
                "source_type": "prompt",
                "fit_status": "direct_fit",
            },
        },
    }
    if status != "planned":
        result.pop("coordinator")
        result.pop("persona_selection")
        result["selection_notice"] = "Indranet /plan · Specialist review pending · No fallback selected"
        result["next_step"] = "Ask whether the plan needs test design or implementation guidance."
    return result


class PlanHookTests(unittest.TestCase):
    def test_plan_hook_routes_once_and_passes_paired_source_refs(self):
        prompt = "/plan Write a short Python unit-test plan."
        with patch.object(hook.subprocess, "run", return_value=type("Run", (), {
                "stdout": json.dumps(plan_result()), "returncode": 0})()) as run:
            result = hook.build_plan_context(prompt, Path("/tmp/fixture-exports"))

        self.assertEqual(run.call_count, 1)
        args, kwargs = run.call_args
        self.assertEqual(args[0][2:4], ["plan", "--json"])
        self.assertIn("--exports", args[0])
        self.assertEqual(kwargs["input"], prompt)
        self.assertEqual(result["persona_uuid"], PERSONA)
        self.assertEqual(result["instruction_uuid"], INSTRUCTIONS)
        self.assertIn("Do not call persona_quick.py or rerun the plan router", result["additionalContext"])
        self.assertEqual(result["additionalContext"].count(f"source --uuid {PERSONA}"), 1)
        self.assertEqual(result["additionalContext"].count(f"source --uuid {INSTRUCTIONS}"), 1)
        self.assertIn("--page-bytes 42000", result["additionalContext"])
        self.assertIn("eof=true", result["additionalContext"])
        self.assertIn("full UTF-8 SHA-256", result["additionalContext"])
        self.assertNotIn('"promptText":', result["additionalContext"])

    def test_unresolved_plan_does_not_select_a_fallback(self):
        with patch.object(hook.subprocess, "run", return_value=type("Run", (), {
                "stdout": json.dumps(plan_result("review_required")), "returncode": 0})()):
            result = hook.build_plan_context("/plan Help me plan.")

        self.assertEqual(result["selection_status"], "review_required")
        self.assertIn("No fallback selected", result["selection_notice"])
        self.assertIn("Ask whether the plan needs", result["additionalContext"])
        self.assertNotIn(f"source --uuid {PERSONA}", result["additionalContext"])
        self.assertNotIn(f"source --uuid {INSTRUCTIONS}", result["additionalContext"])

    def test_user_prompt_submit_uses_the_plan_hook_result(self):
        payload = {"prompt": "/plan Write a Python test plan."}
        routed = {"additionalContext": "reviewed plan routing context"}
        output = io.StringIO()
        with patch("sys.stdin", io.StringIO(json.dumps(payload))), \
             patch("sys.stdout", output), \
             patch.object(hook, "build_plan_context", return_value=routed) as build:
            hook.main()

        self.assertEqual(build.call_count, 1)
        event = json.loads(output.getvalue())
        self.assertEqual(event["hookSpecificOutput"]["hookEventName"], "UserPromptSubmit")
        self.assertEqual(event["hookSpecificOutput"]["additionalContext"], routed["additionalContext"])


class NativePlanDetectionTests(unittest.TestCase):
    def test_native_plan_reads_current_turn_context(self):
        with TemporaryDirectory() as directory:
            transcript = Path(directory) / "session.jsonl"
            transcript.write_text(
                json.dumps(
                    {
                        "type": "turn_context",
                        "payload": {
                            "turn_id": "plan-turn",
                            "collaboration_mode": {"mode": "plan"},
                        },
                    }
                )
                + "\n",
                encoding="utf-8",
            )

            event = {"transcript_path": str(transcript), "turn_id": "plan-turn"}
            self.assertTrue(hook.native_plan(event))
            self.assertFalse(hook.native_plan({**event, "turn_id": "another-turn"}))

    def test_native_plan_accepts_plan_permission_mode(self):
        self.assertTrue(hook.native_plan({"permission_mode": "plan"}))
        self.assertFalse(hook.native_plan({"permission_mode": "default"}))

    def test_native_plan_user_prompt_submit_uses_plan_router(self):
        with TemporaryDirectory() as directory:
            transcript = Path(directory) / "session.jsonl"
            transcript.write_text(
                json.dumps(
                    {
                        "type": "turn_context",
                        "payload": {
                            "turn_id": "plan-turn",
                            "collaboration_mode": {"mode": "plan"},
                        },
                    }
                )
                + "\n",
                encoding="utf-8",
            )
            payload = {
                "prompt": "Review the routing integration",
                "transcript_path": str(transcript),
                "turn_id": "plan-turn",
            }
            routed = {"additionalContext": "reviewed plan routing context"}
            output = io.StringIO()
            with (
                patch("sys.stdin", io.StringIO(json.dumps(payload))),
                patch("sys.stdout", output),
                patch.object(hook, "build_plan_context", return_value=routed) as build,
            ):
                hook.main()

        build.assert_called_once_with(payload["prompt"])
        event = json.loads(output.getvalue())
        self.assertEqual(
            event["hookSpecificOutput"]["additionalContext"], routed["additionalContext"]
        )


class GoalHookTests(unittest.TestCase):
    def test_goal_command_requests_one_local_goal_routing_call(self):
        payload = {"prompt": "/goal Verify the Codex goal workflow"}
        output = io.StringIO()
        with (
            patch("sys.stdin", io.StringIO(json.dumps(payload))),
            patch("sys.stdout", output),
            patch.object(hook, "build_context") as message_route,
            patch.object(hook, "build_plan_context") as plan_route,
        ):
            hook.main()

        message_route.assert_not_called()
        plan_route.assert_not_called()
        event = json.loads(output.getvalue())
        context = event["hookSpecificOutput"]["additionalContext"]
        self.assertIn("local goal router", context)
        self.assertIn("do not dispatch workers", context)
        self.assertIn("selection_notice", context)
        self.assertIn("persona_router_cli.py goal --json", context)
        self.assertIn("<<'INDRANET_GOAL'", context)
        self.assertIn("no brief file is needed", context)
        self.assertIn("append", context)
        self.assertIn("on stdin", context)
        self.assertIn("definition_of_done", context)
        self.assertIn("repository-relative read_paths", context)
        self.assertIn("dod_ids", context)
        self.assertIn("Every DoD ID must be owned exactly once", context)


if __name__ == "__main__":
    unittest.main()
