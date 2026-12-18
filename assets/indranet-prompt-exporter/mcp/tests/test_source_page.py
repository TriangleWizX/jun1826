import hashlib
import json
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent.parent.resolve()))

from mcp.lib.persona_router_cli import source_page


class SourcePageTests(unittest.TestCase):
    def setUp(self):
        self.body = '👩🏽‍💻\\\r\n"字\t' * 1200
        self.digest = hashlib.sha256(self.body.encode()).hexdigest()
        # Mirrors the dict read_source() returns: sha256 is the record digest, body_sha256 the text digest.
        self.result = dict(uuid='test', sha256='0' * 64, body_sha256=self.digest, asset=dict(promptText=self.body))

    def test_round_trip_and_bound(self):
        received = ''
        while True:
            limit = 3000 if not received else 512
            line = source_page(self.result, limit, len(received), self.digest if received else None)
            self.assertLessEqual(len(line.encode())+1, limit)
            page = json.loads(line)
            self.assertEqual(page['offset'], len(received))
            self.assertEqual(page['body_sha256'], self.digest)
            self.assertTrue(page['asset']['promptText'])
            received += page['asset']['promptText']
            if page['eof']:
                self.assertIsNone(page['next_offset'])
                break
            self.assertEqual(page['next_offset'], len(received))
        self.assertEqual(received, self.body)

    def test_42kb_page_completes_12kb_body_and_42001_is_rejected(self):
        body = "x" * 12_000
        result = {**self.result, "body_sha256": hashlib.sha256(body.encode()).hexdigest(), "asset": {"promptText": body}}
        page = json.loads(source_page(result, 42_000))
        self.assertTrue(page["eof"])
        self.assertEqual(page["asset"]["promptText"], body)
        self.assertEqual(page["body_sha256"], hashlib.sha256(body.encode()).hexdigest())
        with self.assertRaises(ValueError):
            source_page(result, 42_001)

    def test_reject_bad_continuations(self):
        for offset, digest in [(1,None), (1,'changed'), (-1,self.digest), (len(self.body),self.digest)]:
            with self.assertRaises(ValueError):
                source_page(self.result, 3000, offset, digest)
