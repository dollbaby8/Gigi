"""Thin wrapper over fal-client: upload, run with retries, download."""
from __future__ import annotations

import os
import pathlib
import time
import urllib.request

import fal_client


def require_key() -> None:
    if not os.environ.get("FAL_KEY"):
        raise SystemExit("FAL_KEY is not set. Export your fal.ai API key first.")


def upload(path: str | os.PathLike) -> str:
    """Upload a local file to fal storage and return its URL."""
    require_key()
    return fal_client.upload_file(str(path))


def run(endpoint: str, arguments: dict, *, timeout: float = 900.0) -> dict:
    """Submit one job to the fal queue and block until its result."""
    require_key()
    handle = fal_client.submit(endpoint, arguments=arguments)
    deadline = time.time() + timeout
    while True:
        status = handle.status()
        if isinstance(status, fal_client.Completed):
            return handle.get()
        if time.time() > deadline:
            raise TimeoutError(f"{endpoint} request {handle.request_id} still running after {timeout:.0f}s")
        time.sleep(2.0)


def submit(endpoint: str, arguments: dict):
    """Submit without waiting. Returns a handle with .get()."""
    require_key()
    return fal_client.submit(endpoint, arguments=arguments)


def download(url: str, dest: str | os.PathLike) -> pathlib.Path:
    dest = pathlib.Path(dest)
    dest.parent.mkdir(parents=True, exist_ok=True)
    req = urllib.request.Request(url, headers={"User-Agent": "gigi-pipeline"})
    with urllib.request.urlopen(req, timeout=180) as r, open(dest, "wb") as f:
        while chunk := r.read(1 << 20):
            f.write(chunk)
    return dest
