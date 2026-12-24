#!/usr/bin/env python3
"""Non-destructive REST/WebSocket contract smoke tests for a Skydive analyzer."""

from __future__ import annotations

import argparse
import base64
import importlib.util
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
from dataclasses import asdict, dataclass
from typing import Any


@dataclass
class CheckResult:
    name: str
    ok: bool
    status: int | None
    detail: str


class SkydiveAPI:
    def __init__(
        self,
        base_url: str,
        username: str | None = None,
        password: str | None = None,
        timeout: float = 8.0,
    ) -> None:
        parsed = urllib.parse.urlsplit(base_url)
        if parsed.scheme not in {"http", "https"} or not parsed.netloc:
            raise ValueError("base URL must be an absolute http:// or https:// URL")
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout
        self.headers = {"Accept": "application/json"}
        if username is not None or password is not None:
            raw = f"{username or ''}:{password or ''}".encode("utf-8")
            token = base64.b64encode(raw).decode("ascii")
            self.headers["Authorization"] = f"Basic {token}"

    def request_json(self, method: str, path: str, payload: dict[str, Any] | None = None) -> tuple[int, Any]:
        body = None
        headers = dict(self.headers)
        if payload is not None:
            body = json.dumps(payload).encode("utf-8")
            headers["Content-Type"] = "application/json"
        request = urllib.request.Request(
            self.base_url + path,
            data=body,
            headers=headers,
            method=method,
        )
        try:
            with urllib.request.urlopen(request, timeout=self.timeout) as response:
                status = int(response.status)
                raw = response.read()
        except urllib.error.HTTPError as exc:
            status = int(exc.code)
            raw = exc.read()
        except urllib.error.URLError as exc:
            raise RuntimeError(f"connection failed: {exc.reason}") from exc
        except TimeoutError as exc:
            raise RuntimeError("request timed out") from exc

        if not raw:
            return status, None
        try:
            return status, json.loads(raw.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError) as exc:
            raise RuntimeError(f"{method} {path} returned non-JSON data") from exc

    def check_json_endpoint(
        self,
        name: str,
        method: str,
        path: str,
        payload: dict[str, Any] | None = None,
        require_list: bool = False,
    ) -> CheckResult:
        try:
            status, data = self.request_json(method, path, payload)
            if status != 200:
                return CheckResult(name, False, status, f"expected HTTP 200, received HTTP {status}")
            if data is None:
                return CheckResult(name, False, status, "response body was empty")
            if require_list and not isinstance(data, list):
                return CheckResult(name, False, status, f"expected a JSON array, received {type(data).__name__}")
            return CheckResult(name, True, status, "HTTP 200 and valid JSON")
        except (RuntimeError, ValueError) as exc:
            return CheckResult(name, False, None, str(exc))

    def run_read_only_checks(self, include_websocket: bool = False) -> list[CheckResult]:
        results = [
            self.check_json_endpoint("topology-dump", "GET", "/api/topology"),
            self.check_json_endpoint(
                "gremlin-topology", "POST", "/api/topology",
                {"GremlinQuery": "G.V()"}, require_list=True,
            ),
            self.check_json_endpoint(
                "gremlin-flows", "POST", "/api/topology",
                {"GremlinQuery": "G.Flows().Limit(1)"}, require_list=True,
            ),
            self.check_json_endpoint("capture-list", "GET", "/api/capture"),
        ]
        if include_websocket:
            results.append(self.check_flow_websocket())
        return results

    def check_flow_websocket(self) -> CheckResult:
        if importlib.util.find_spec("websocket") is None:
            return CheckResult(
                "flow-websocket", False, None,
                "skipped: install the optional websocket-client package to test the WebSocket handshake",
            )
        try:
            import websocket  # type: ignore[import-not-found]

            parsed = urllib.parse.urlsplit(self.base_url)
            scheme = "wss" if parsed.scheme == "https" else "ws"
            ws_url = urllib.parse.urlunsplit((scheme, parsed.netloc, "/ws/subscriber/flow", "", ""))
            headers = []
            authorization = self.headers.get("Authorization")
            if authorization:
                headers.append(f"Authorization: {authorization}")
            connection = websocket.create_connection(
                ws_url,
                header=headers,
                timeout=self.timeout,
                enable_multithread=False,
            )
            connection.close()
            return CheckResult("flow-websocket", True, 101, "WebSocket handshake succeeded")
        except Exception as exc:  # Report optional dependency/client handshake failures without a traceback.
            return CheckResult("flow-websocket", False, None, f"handshake failed: {type(exc).__name__}: {exc}")


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--url",
        default=os.getenv("SKYDIVE_ANALYZER", "http://127.0.0.1:8082"),
        help="Analyzer base URL (default: SKYDIVE_ANALYZER or http://127.0.0.1:8082)",
    )
    parser.add_argument("--username", default=os.getenv("SKYDIVE_USERNAME"), help="API username (or SKYDIVE_USERNAME)")
    parser.add_argument("--password", default=os.getenv("SKYDIVE_PASSWORD"), help="API password (or SKYDIVE_PASSWORD)")
    parser.add_argument("--timeout", type=float, default=8.0, help="Per-request timeout in seconds")
    parser.add_argument("--websocket", action="store_true", help="Also test the flow WebSocket handshake (optional dependency)")
    parser.add_argument("--json", dest="json_output", action="store_true", help="Print machine-readable JSON")
    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    try:
        client = SkydiveAPI(args.url, args.username, args.password, args.timeout)
    except ValueError as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 2

    results = client.run_read_only_checks(include_websocket=args.websocket)
    if args.json_output:
        print(json.dumps({"analyzer": args.url, "checks": [asdict(item) for item in results]}, indent=2))
    else:
        print(f"Skydive compatibility smoke test: {args.url}")
        for result in results:
            if result.detail.startswith("skipped:"):
                state = "SKIP"
            else:
                state = "PASS" if result.ok else "FAIL"
            suffix = f" (HTTP {result.status})" if result.status is not None else ""
            print(f"[{state}] {result.name}{suffix}: {result.detail}")

    failures = [item for item in results if not item.ok and not item.detail.startswith("skipped:")]
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
