"""Minimal in-memory fixed-window rate limiter (single-process).

For multi-instance deployments, replace with a shared store (e.g. Redis).
Keyed by client IP (behind a proxy, configure trusted hosts accordingly).
"""

import threading
import time
from collections import defaultdict

from fastapi import HTTPException, Request


class RateLimiter:
    def __init__(self, limit: int, window_seconds: int):
        self.limit = limit
        self.window = window_seconds
        self._hits: dict[str, list[float]] = defaultdict(list)
        self._lock = threading.Lock()

    def check(self, key: str) -> None:
        now = time.monotonic()
        cutoff = now - self.window
        with self._lock:
            hits = [t for t in self._hits[key] if t > cutoff]
            if len(hits) >= self.limit:
                self._hits[key] = hits
                raise HTTPException(429, "Too many requests. Please wait and try again.")
            hits.append(now)
            self._hits[key] = hits

    def dependency(self, request: Request) -> None:
        client = request.client.host if request.client else "unknown"
        self.check(client)


# Login: 5 attempts / 5 minutes per IP. Enquiries: 10 / 10 minutes per IP.
login_limiter = RateLimiter(limit=5, window_seconds=300)
enquiry_limiter = RateLimiter(limit=10, window_seconds=600)
