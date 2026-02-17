"""In-memory event bus with WebSocket broadcasting."""
from __future__ import annotations

import asyncio
import contextlib
import json
from datetime import datetime, timezone
from typing import Any, Dict, List

from fastapi import WebSocket
from fastapi.encoders import jsonable_encoder


events: List[Dict[str, Any]] = []
subscribers: List[WebSocket] = []

MAX_EVENTS = 500


def log_event(event_type: str, data: Dict[str, object]) -> None:
    """Append an event and broadcast it to all WebSocket subscribers."""
    encoded = jsonable_encoder(data or {})
    entry: Dict[str, Any] = {
        "type": event_type,
        "data": encoded,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
    events.append(entry)
    if len(events) > MAX_EVENTS:
        del events[: len(events) - MAX_EVENTS]
    try:
        asyncio.get_running_loop().create_task(broadcast(entry))
    except RuntimeError:
        pass


async def broadcast(entry: Dict[str, object]) -> None:
    """Send an event to every active WebSocket subscriber."""
    dead: List[WebSocket] = []
    payload = json.dumps(jsonable_encoder(entry))
    for ws in list(subscribers):
        try:
            await ws.send_text(payload)
        except Exception:
            dead.append(ws)
    for ws in dead:
        with contextlib.suppress(ValueError):
            subscribers.remove(ws)


async def stream_handler(ws: WebSocket) -> None:
    """WebSocket endpoint handler: send recent events then listen."""
    await ws.accept()
    subscribers.append(ws)
    for entry in events[-20:]:
        await ws.send_text(json.dumps(jsonable_encoder(entry)))
    try:
        while True:
            await ws.receive_text()
    except Exception:
        with contextlib.suppress(ValueError):
            subscribers.remove(ws)
