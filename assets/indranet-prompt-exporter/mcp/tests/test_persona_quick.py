import sys
import unittest
import io
from contextlib import redirect_stdout
from pathlib import Path

BASE_DIR = Path(__file__).parent.parent.parent.resolve()
sys.path.insert(0, str(BASE_DIR))

from mcp.lib.persona_quick import build_result, _print_human


class TestAuthorEmailIndependence(unittest.TestCase):
    """Routing must not depend on author contact emails in prompt bylines."""

    def _catalog(self, export_text, mirror_text):
        import json, tempfile
        from mcp.lib import persona_router as router
        uid = "0a71d6c7-0000-4000-8000-000000000001"
        base = {"uuid": uid, "title": "Prompt Engineer - Test", "format": "Prompt", "description": "Designs system prompts."}
        with tempfile.TemporaryDirectory() as tmp:
            (Path(tmp) / "Test").mkdir()
            (Path(tmp) / "Test" / "prompt.json").write_text(json.dumps(dict(base, text=export_text)))
            catalog = router.load_profiles(tmp, mirror_records={uid: dict(base, text=mirror_text)})
        return next(p for p in catalog["profiles"] if p["uuid"] == uid)

    def test_redacted_export_matches_mirror_with_email(self):
        body = "You are a prompt engineer. Improve system prompts with a clear role and output format.\nBy {}"
        profile = self._catalog(body.format("[email removed]"), body.format("author@example.com"))
        self.assertEqual(profile["readiness"], "ready")

    def test_real_content_difference_still_conflicts(self):
        profile = self._catalog("You are a prompt engineer. Version A.", "You are a prompt engineer. Version B.")
        self.assertEqual(profile["readiness"], "conflicting_sources")


class TestPersonaQuick(unittest.TestCase):
    def test_single_task_returns_ranked_persona_evidence(self):
        result = build_result("Write a Python script to parse CSV data", BASE_DIR / "exports")
        self.assertEqual(result["mode"], "persona")
        self.assertIsNotNone(result["selection"]["selected"])
        self.assertIn("python", result["selection"]["selected"]["covered"])

    def test_plan_returns_persona_and_instruction_asset(self):
        result = build_result("Refactor a Python selector and add focused validation", BASE_DIR / "exports", "plan")
        self.assertEqual(result["mode"], "plan")
        self.assertIsNotNone(result["selection"]["selected"])
        self.assertEqual(result["instruction_asset"]["title"], "Instructions - CODE")
        self.assertEqual(result["guidance"]["attachments_loaded"], [])

    def test_goal_work_surfaces_weak_goal_evidence_as_partial_fit(self):
        result = build_result("Help me define and pursue a long-term goal with milestones", BASE_DIR / "exports")
        selected = result["selection"]["selected"]
        self.assertEqual(selected["fit_status"], "partial_fit")
        self.assertIn("goal_planning", selected["weakly_supported"])
        self.assertIn("tags", selected["fit_explanation"])

    def test_project_plan_routes_to_project_management(self):
        result = build_result("Help me create an actionable project plan with milestones", BASE_DIR / "exports")
        self.assertIn("project_management", result["selection"]["selected"]["covered"])

    def test_prompt_creation_routes_to_prompt_engineering_and_chat_instructions(self):
        result = build_result("Create a prompt to build a project plan for a long-term goal", BASE_DIR / "exports", "plan")
        selected = result["selection"]["selected"]
        self.assertIn("prompt_design", selected["covered"])
        self.assertEqual(result["instruction_recommendations"][0]["title"], "INSTRUCTIONS - CHAT")
        self.assertEqual(result["instruction_asset"]["title"], "INSTRUCTIONS - CHAT")

    def test_prompt_review_routes_to_evaluation(self):
        result = build_result("Review the prompt that generates a project plan", BASE_DIR / "exports", "plan")
        selected = result["selection"]["selected"]
        self.assertTrue("prompt_evaluation" in selected["covered"] or "prompt_evaluation" in selected["weakly_supported"])

    def test_review_this_prompt_recognizes_evaluation_and_risk_work(self):
        result = build_result("Review this prompt and identify risks", BASE_DIR / "exports")
        selected = result["selection"]["selected"]
        self.assertEqual(selected["persona_title"], "Prompt Scanner")
        self.assertIn("prompt_evaluation", selected["covered"])

    def test_strategic_planning_has_distinct_direct_capability(self):
        result = build_result("Find a suitable persona for strategic planning", BASE_DIR / "exports")
        self.assertIn("strategic_planning", result["selection"]["selected"]["covered"])

    def test_relevant_missing_app_prompt_links_are_reported(self):
        result = build_result("Find a suitable persona for strategic planning", BASE_DIR / "exports")
        diagnostic = next(item for item in result["catalog_diagnostics"] if item["code"] == "missing_linked_prompt_sources")
        self.assertGreater(diagnostic["count"], 0)
        self.assertTrue(diagnostic["examples"])
        self.assertIn("evidence_fields", diagnostic["examples"][0])

    def test_distinct_prompt_engineer_variants_remain_ambiguous(self):
        result = build_result("Improve this system prompt for clear role, constraints, and output format", BASE_DIR / "exports")
        self.assertEqual(result["selection"]["status"], "ambiguous")
        self.assertNotEqual(result["selection"]["alternatives"][0]["uuid"], result["selection"]["alternatives"][1]["uuid"])

    def test_multiple_instruction_routes_are_ranked_with_reasons_and_gaps(self):
        result = build_result("Create a prompt to build a project plan", BASE_DIR / "exports", "plan")
        recommendations = result["instruction_recommendations"]
        self.assertGreaterEqual(len(recommendations), 2)
        self.assertEqual(recommendations[0]["title"], "INSTRUCTIONS - CHAT")
        self.assertTrue(all(item.get("fit_explanation") and item.get("gap_explanation") for item in recommendations))

    def test_explicit_instruction_uuid_stays_first(self):
        result = build_result("Create a prompt", BASE_DIR / "exports", "plan", instruction_uuid="25a8fe8a-c164-4e8e-8236-3a6585bfa165")
        self.assertEqual(result["instruction_asset"]["title"], "Instructions - CODE")
        self.assertEqual(result["instruction_recommendations"][0]["uuid"], "25a8fe8a-c164-4e8e-8236-3a6585bfa165")

    def test_human_output_shows_ranked_fit_and_gap_notes(self):
        result = build_result("Create a prompt to build a project plan", BASE_DIR / "exports", "plan")
        output = io.StringIO()
        with redirect_stdout(output):
            _print_human(result)
        rendered = output.getvalue()
        self.assertIn("Persona option:", rendered)
        self.assertIn("UUID", rendered)
        self.assertIn("score", rendered)
        self.assertIn("INSTRUCTIONS option:", rendered)
        self.assertIn("Gaps:", rendered)


if __name__ == "__main__":
    unittest.main()
