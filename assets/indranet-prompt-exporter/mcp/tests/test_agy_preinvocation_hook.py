"""Offline unit tests for agy_preinvocation_hook.py."""
from __future__ import annotations

import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from mcp.lib import agy_preinvocation_hook as hook  # noqa: E402

LIB_DIR = Path(__file__).resolve().parents[1] / "lib"
HOOK_SCRIPT = LIB_DIR / "agy_preinvocation_hook.py"


def run_hook(payload: dict) -> dict:
    proc = subprocess.run(
        [sys.executable, str(HOOK_SCRIPT)],
        input=json.dumps(payload),
        text=True,
        capture_output=True,
        check=True,
        timeout=30,
    )
    return json.loads(proc.stdout)


class AgyPreInvocationHookTests(unittest.TestCase):
    def test_slash_command_mentions_do_not_switch_message_mode(self):
        self.assertEqual(hook._detect_mode("The report mentions /plan and /goal."), "message")
        self.assertEqual(hook._detect_mode("/plan validate a Python script"), "plan")
        self.assertEqual(hook._detect_mode("/goal inspect the router"), "goal")

    def test_invocation_zero_injects_strict_protojson_and_deduplicates(self):
        with tempfile.TemporaryDirectory() as tmp:
            payload = {
                "conversationId": "conv-test-1",
                "invocationNum": 0,
                "initialNumSteps": 0,
                "artifactDirectoryPath": tmp,
                "lastUserInput": "Help me debug a Python script that parses JSON.",
                "hookEventName": "PreInvocation",
            }
            first = run_hook(payload)
            self.assertEqual(set(first.keys()), {"injectSteps", "terminationBehavior"})
            self.assertEqual(first["terminationBehavior"], "")
            self.assertEqual(len(first["injectSteps"]), 1)
            msg = first["injectSteps"][0]["systemMessage"]["systemMessage"]
            self.assertIn("[Indranet PreInvocation Routing: message]", msg)
            self.assertIn("Indranet · Selected specialist:", msg)
            self.assertIn("Instructions: None", msg)
            self.assertIn("source --uuid", msg)

            # Duplicate invocationNum=0 for same turn deduplicates to {}
            dup = run_hook(payload)
            self.assertEqual(dup, {})

            # Follow-up invocationNum=1 returns {}
            follow_up = dict(payload, invocationNum=1)
            self.assertEqual(run_hook(follow_up), {})

            # State file must never store raw prompt text
            state_path = Path(tmp) / "scratch" / ".indranet_hook_state.json"
            self.assertTrue(state_path.exists())
            raw_state = state_path.read_text(encoding="utf-8")
            self.assertNotIn("Help me debug", raw_state)

    def test_plan_mode_routes_persona_and_instruction(self):
        with tempfile.TemporaryDirectory() as tmp:
            payload = {
                "conversationId": "conv-test-2",
                "invocationNum": 0,
                "initialNumSteps": 2,
                "artifactDirectoryPath": tmp,
                "lastUserInput": "/plan Refactor the Python test harness",
                "hookEventName": "PreInvocation",
            }
            res = run_hook(payload)
            msg = res["injectSteps"][0]["systemMessage"]["systemMessage"]
            self.assertIn("[Indranet PreInvocation Routing: plan]", msg)
            self.assertIn("Indranet /plan · Selected specialist:", msg)
            self.assertIn("· Instructions:", msg)
            self.assertIn("Candidate persona:", msg)
            self.assertIn("Candidate instruction:", msg)

    def test_goal_mode_emits_bounded_workstream_reminder(self):
        with tempfile.TemporaryDirectory() as tmp:
            payload = {
                "conversationId": "conv-test-3",
                "invocationNum": 0,
                "initialNumSteps": 4,
                "artifactDirectoryPath": tmp,
                "lastUserInput": "/goal Audit and fix hooks across two workstreams",
                "hookEventName": "PreInvocation",
            }
            res = run_hook(payload)
            msg = res["injectSteps"][0]["systemMessage"]["systemMessage"]
            self.assertIn("[Indranet PreInvocation Routing: goal]", msg)
            self.assertIn("selection_notice", msg)
            self.assertIn("master instructions", msg)
            self.assertIn("disjoint write_paths", msg)

    def test_unavailable_uuid_pin_reports_cleanly(self):
        with tempfile.TemporaryDirectory() as tmp:
            payload = {
                "conversationId": "conv-test-4",
                "invocationNum": 0,
                "initialNumSteps": 6,
                "artifactDirectoryPath": tmp,
                "lastUserInput": "Use --persona-uuid 00000000-0000-4000-8000-000000000000 for this task",
                "hookEventName": "PreInvocation",
            }
            res = run_hook(payload)
            msg = res["injectSteps"][0]["systemMessage"]["systemMessage"]
            self.assertIn("Requested persona pin unavailable", msg)


if __name__ == "__main__":
    unittest.main()
