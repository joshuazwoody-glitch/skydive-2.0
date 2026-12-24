from __future__ import annotations

import json
import pathlib
import sys
import threading
import unittest
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ROOT = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from skydive_compat_smoke import SkydiveAPI  # noqa: E402


class FakeSkydiveHandler(BaseHTTPRequestHandler):
    requests: list[tuple[str, str, dict | None]] = []

    def log_message(self, format: str, *args: object) -> None:
        return

    def _reply(self, data: object, status: int = 200) -> None:
        raw = json.dumps(data).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self) -> None:  # noqa: N802
        type(self).requests.append(("GET", self.path, None))
        if self.path == "/api/topology":
            self._reply([])
        elif self.path == "/api/capture":
            self._reply({})
        else:
            self._reply({"error": "not found"}, 404)

    def do_POST(self) -> None:  # noqa: N802
        length = int(self.headers.get("Content-Length", "0"))
        body = json.loads(self.rfile.read(length).decode("utf-8"))
        type(self).requests.append(("POST", self.path, body))
        if self.path == "/api/topology" and "GremlinQuery" in body:
            self._reply([])
        else:
            self._reply({"error": "bad request"}, 400)


class CompatibilitySmokeTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        FakeSkydiveHandler.requests = []
        cls.server = ThreadingHTTPServer(("127.0.0.1", 0), FakeSkydiveHandler)
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()
        cls.base_url = f"http://127.0.0.1:{cls.server.server_port}"

    @classmethod
    def tearDownClass(cls) -> None:
        cls.server.shutdown()
        cls.server.server_close()
        cls.thread.join(timeout=2)

    def test_read_only_smoke_suite_uses_expected_contracts(self) -> None:
        client = SkydiveAPI(self.base_url, timeout=2)
        results = client.run_read_only_checks()
        self.assertEqual(len(results), 4)
        self.assertTrue(all(result.ok for result in results), results)
        methods_and_paths = [(method, path) for method, path, _ in FakeSkydiveHandler.requests]
        self.assertEqual(methods_and_paths, [
            ("GET", "/api/topology"),
            ("POST", "/api/topology"),
            ("POST", "/api/topology"),
            ("GET", "/api/capture"),
        ])
        gremlin_bodies = [body for method, _, body in FakeSkydiveHandler.requests if method == "POST"]
        self.assertEqual(gremlin_bodies, [
            {"GremlinQuery": "G.V()"},
            {"GremlinQuery": "G.Flows().Limit(1)"},
        ])

    def test_rejects_invalid_base_url(self) -> None:
        with self.assertRaises(ValueError):
            SkydiveAPI("localhost:8082")

    def test_reports_http_errors_as_failed_checks(self) -> None:
        client = SkydiveAPI(self.base_url, timeout=2)
        result = client.check_json_endpoint("missing", "GET", "/missing")
        self.assertFalse(result.ok)
        self.assertEqual(result.status, 404)


if __name__ == "__main__":
    unittest.main()
