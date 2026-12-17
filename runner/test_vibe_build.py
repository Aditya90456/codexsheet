import base64
import io
import json
import os
import unittest
import zipfile
from types import SimpleNamespace
from unittest.mock import patch

from runner.app import CODE_BUILD_SYSTEM_PROMPT, app


class CodeBuilderRouteTests(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()

    @patch.dict(os.environ, {"GEMINI_API_KEY": "test-key"})
    @patch("google.genai.Client")
    def test_code_mode_returns_source_and_downloadable_archive(self, create_client):
        source = "def binary_search(values, target):\n    return -1\n"
        create_client.return_value.models.generate_content.return_value = SimpleNamespace(
            text=json.dumps({
                "files": [{"path": "binary_search.py", "content": source}],
                "preview_html": "",
            })
        )

        response = self.client.post("/api/vibe-build", json={
            "mode": "code",
            "language": "python",
            "prompt": "Write binary search",
        })

        self.assertEqual(response.status_code, 200)
        project = response.get_json()["project"]
        self.assertEqual(project["files"], [{"path": "binary_search.py", "content": source}])
        self.assertEqual(project["preview_html"], "")
        archive = zipfile.ZipFile(io.BytesIO(base64.b64decode(project["zip_base64"])))
        self.assertEqual(archive.read("binary_search.py").decode(), source)
        self.assertEqual(
            create_client.return_value.models.generate_content.call_args.kwargs["config"].system_instruction,
            CODE_BUILD_SYSTEM_PROMPT,
        )

    @patch.dict(os.environ, {"GEMINI_API_KEY": "test-key"})
    def test_code_mode_rejects_unsupported_language(self):
        response = self.client.post("/api/vibe-build", json={
            "mode": "code",
            "language": "brainfuck",
            "prompt": "Write a function",
        })

        self.assertEqual(response.status_code, 400)
        self.assertIn("supported code language", response.get_json()["error"])

    @patch.dict(os.environ, {"GEMINI_API_KEY": "test-key"})
    @patch("google.genai.Client")
    def test_code_mode_reports_a_retryable_generation_timeout(self, create_client):
        class GenerationTimeout(Exception):
            code = 504

        create_client.return_value.models.generate_content.side_effect = GenerationTimeout(
            "DEADLINE_EXCEEDED"
        )

        response = self.client.post("/api/vibe-build", json={
            "mode": "code",
            "language": "python",
            "prompt": "Write binary search",
        })

        self.assertEqual(response.status_code, 504)
        self.assertIn("The code took too long", response.get_json()["error"])
        self.assertIn("retry", response.get_json()["error"].lower())

    @patch.dict(os.environ, {"GEMINI_API_KEY": "test-key"})
    @patch("google.genai.Client")
    def test_code_mode_explains_gemini_permission_failures(self, create_client):
        class PermissionDenied(Exception):
            code = 403

        create_client.return_value.models.generate_content.side_effect = PermissionDenied()

        response = self.client.post("/api/vibe-build", json={
            "mode": "code",
            "language": "python",
            "prompt": "Write binary search",
        })

        self.assertEqual(response.status_code, 403)
        self.assertIn("server API key", response.get_json()["error"])
        self.assertIn("Generative Language API", response.get_json()["error"])
