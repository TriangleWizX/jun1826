import json
import subprocess
import unittest
from unittest.mock import patch
from mcp.lib.persona_router_cli import review_candidates


class ReviewTimeout(unittest.TestCase):
    @patch("subprocess.run")
    def test_timeout_keeps_specialist_review_private(self, run):
        row = dict(uuid="id",title="Specialist",description="test",readiness="ready",score=1,
                   promptText="private")
        reply = json.dumps(dict(selectionMethod="lexical",persona=row,alternatives=[]))
        run.side_effect = [subprocess.TimeoutExpired("review",12),
                           subprocess.CompletedProcess([],0,stdout=reply)]
        result = review_candidates("context")
        self.assertEqual(result["method"],"lexical")
        self.assertEqual(result["status"],"review_required")
        self.assertNotIn("private",str(result["candidates"]))
        self.assertEqual(run.call_args.args[0][-1],"--lexical")
        self.assertEqual(run.call_args.kwargs["input"],"context")

    @patch("subprocess.run",side_effect=subprocess.TimeoutExpired("review",12))
    def test_both_timeouts_are_explicit(self, run):
        with self.assertRaisesRegex(ValueError,"lexical review timed out"):
            review_candidates("context")
        self.assertEqual(run.call_count,2)
