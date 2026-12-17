import json
import os
import unittest
from unittest.mock import patch

from runner.app import CODE_REVIEW_SYSTEM_PROMPT, app


class CodeReviewRouteTests(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()

    @patch.dict(os.environ, {"GEMINI_API_KEY": "test-key"})
    @patch("runner.app.gemini_reply")
    def test_code_review_returns_validated_findings(self, mock_gemini):
        expected = {
            "summary": "The function works for ordinary input but needs an empty-input guard.",
            "findings": [{
                "severity": "medium",
                "line": 2,
                "title": "Handle empty input",
                "explanation": "The function reads the first item without checking whether the list has values.",
                "suggestion": "Return a documented result when the input list is empty.",
            }],
        }
        mock_gemini.return_value = json.dumps(expected)

        response = self.client.post("/api/code-review", json={
            "code": "def first(values):\n    return values[0]",
            "language": "python",
            "focus": "correctness",
        })

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.get_json()["review"], expected)
        self.assertEqual(mock_gemini.call_args.args[0], CODE_REVIEW_SYSTEM_PROMPT)
        self.assertIn('"untrusted_source_code"', mock_gemini.call_args.args[1])

    @patch.dict(os.environ, {"GEMINI_API_KEY": "test-key"})
    @patch("runner.app.gemini_reply")
    def test_code_review_rejects_unsupported_language_without_calling_ai(self, mock_gemini):
        response = self.client.post("/api/code-review", json={
            "code": "console.log('hello')",
            "language": "brainfuck",
        })

        self.assertEqual(response.status_code, 400)
        mock_gemini.assert_not_called()

    @patch.dict(os.environ, {"GEMINI_API_KEY": "test-key"})
    @patch("runner.app.gemini_reply", return_value='{"summary":"ok","findings":[{"severity":"high"}]}')
    def test_code_review_rejects_malformed_ai_findings(self, _mock_gemini):
        response = self.client.post("/api/code-review", json={
            "code": "SELECT * FROM users",
            "language": "sql",
        })

        self.assertEqual(response.status_code, 502)
        self.assertIn("malformed finding", response.get_json()["error"])
