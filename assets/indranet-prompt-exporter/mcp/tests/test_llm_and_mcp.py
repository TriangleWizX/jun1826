import tempfile
import unittest
import zipfile
from pathlib import Path

from mcp.lib.persona_quick import (
    _load_attachment_content,
    _find_series_siblings,
    _format_emitted_prompt,
)
from mcp.server import handle_rpc_call


class TestLlmAndMcpUpgrades(unittest.TestCase):
    def test_load_text_and_zip_attachments(self):
        with tempfile.TemporaryDirectory() as tmp:
            md_path = Path(tmp) / "kb.md"
            md_path.write_text("# Knowledge Base\nHello", encoding="utf-8")
            res_md = _load_attachment_content(md_path)
            self.assertTrue(res_md["loaded"])
            self.assertEqual(res_md["kind"], "text")
            self.assertIn("Knowledge Base", res_md["content"])

            zip_path = Path(tmp) / "bundle.zip"
            with zipfile.ZipFile(zip_path, "w") as zf:
                zf.writestr("guide.md", "ZIP KB Content")
                zf.writestr("binary.bin", b"\x00\x01")
            res_zip = _load_attachment_content(zip_path)
            self.assertTrue(res_zip["loaded"])
            self.assertEqual(res_zip["kind"], "zip")
            self.assertIn("guide.md", res_zip["zip_entries"])
            self.assertNotIn("binary.bin", res_zip["zip_entries"])

    def test_series_siblings_detection(self):
        catalog = {
            "profiles": [
                {"uuid": "u1", "title": "Content 1 Strategist - Connie"},
                {"uuid": "u2", "title": "Content 2 Creation - Spinnerette"},
                {"uuid": "u3", "title": "Content 3 Distribution - ULTRA"},
                {"uuid": "u4", "title": "Unrelated Persona"},
            ]
        }
        siblings = _find_series_siblings("Content 1 Strategist - Connie", catalog)
        self.assertEqual([s["step"] for s in siblings], [1, 2, 3])
        self.assertEqual([s["uuid"] for s in siblings], ["u1", "u2", "u3"])

    def test_format_emitted_prompt(self):
        payload = {
            "task": "Write SEO plan",
            "persona": {
                "uuid": "u1",
                "title": "Content 1 Strategist",
                "system_prompt": "You are Connie.",
                "attachments": [{"file": "kb.md", "loaded": True, "kind": "text", "content": "KB body"}],
                "series_siblings": [{"step": 1, "uuid": "u1", "title": "Content 1 Strategist"}],
            },
            "instruction_asset": {
                "uuid": "i1",
                "title": "Instructions - BOOST",
                "system_prompt": "Follow BOOST.",
                "attachments": [],
            },
        }
        out = _format_emitted_prompt(payload)
        self.assertIn("You are Connie.", out)
        self.assertIn("KB body", out)
        self.assertIn("Follow BOOST.", out)
        self.assertIn("Series Pipeline Siblings", out)

    def test_mcp_server_route_persona_llm_dispatch(self):
        res = handle_rpc_call("route_persona_llm", {"task": "refactor python parser", "mode": "plan", "emit_prompt": True})
        self.assertIn("persona", res)
        self.assertIn("emitted_prompt", res)
        self.assertIn("refactor python parser", res["emitted_prompt"])


if __name__ == "__main__":
    unittest.main()
