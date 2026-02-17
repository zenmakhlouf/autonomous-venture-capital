"""Event streaming utilities for broadcasting agent activity to the backend."""
from __future__ import annotations

import os
import threading
import uuid
from contextlib import contextmanager
from typing import Any, Dict, Optional

import requests

try:
    from crewai.events import (
        AgentExecutionCompletedEvent,
        AgentExecutionStartedEvent,
        AgentLogsExecutionEvent,
        ToolUsageFinishedEvent,
        ToolUsageStartedEvent,
        crewai_event_bus,
    )
except ImportError:  # pragma: no cover — crewai may not be installed
    crewai_event_bus = None  # type: ignore[assignment]

from dotenv import load_dotenv

load_dotenv()


_SESSION = requests.Session()
_LOCK = threading.Lock()
_CONTEXT: Dict[str, Optional[str]] = {"run_id": None, "phase": None, "agent_role": None}
_INITIALIZED = False
_PREVIEW_LIMIT = 1200


# ── Context management ────────────────────────────────────────────────────

def make_run_id(prefix: str) -> str:
    """Generate a short unique run identifier."""
    return f"{prefix}_{uuid.uuid4().hex[:8]}"


def _get_context() -> Dict[str, Optional[str]]:
    with _LOCK:
        return dict(_CONTEXT)


def _set_context(run_id: str, phase: str, agent_role: str) -> None:
    with _LOCK:
        _CONTEXT.update(run_id=run_id, phase=phase, agent_role=agent_role)


def _clear_context() -> None:
    with _LOCK:
        _CONTEXT.update(run_id=None, phase=None, agent_role=None)


@contextmanager
def event_context(run_id: str, phase: str, agent_role: str):
    """Temporarily set the event context for a run."""
    _set_context(run_id, phase, agent_role)
    try:
        yield
    finally:
        _clear_context()


# ── Event sending ─────────────────────────────────────────────────────────

def _api_base() -> Optional[str]:
    base = os.getenv("BACKEND_URL") or os.getenv("MCP_API_BASE")
    return base.rstrip("/") if base else None


def send_event(event_type: str, payload: Dict[str, Any]) -> None:
    """Post a structured event to the backend, enriched with run context."""
    base = _api_base()
    if not base:
        return
    ctx = _get_context()
    enriched = {**{k: v for k, v in ctx.items() if v}, **payload}
    try:
        _SESSION.post(
            f"{base}/events",
            json={"type": event_type, "data": enriched},
            timeout=5,
        )
    except Exception as exc:
        print(f"[EventSendError] {exc}")


# ── CrewAI event bus hooks ────────────────────────────────────────────────

def _should_emit(agent_role: Optional[str]) -> bool:
    ctx = _get_context()
    if not ctx.get("run_id"):
        return False
    expected = ctx.get("agent_role")
    if expected and agent_role:
        return expected == agent_role
    return True


def _preview(value: Any, limit: int = _PREVIEW_LIMIT) -> str:
    if value is None:
        return ""
    text = value if isinstance(value, str) else str(value)
    text = text.strip()
    return text if len(text) <= limit else text[: limit - 3] + "..."


def init_event_streaming() -> None:
    """Register CrewAI event listeners (idempotent)."""
    global _INITIALIZED
    if _INITIALIZED or crewai_event_bus is None:
        return
    _INITIALIZED = True

    @crewai_event_bus.on(AgentExecutionStartedEvent)
    def _on_start(_: Any, event: AgentExecutionStartedEvent) -> None:
        if not _should_emit(getattr(event.agent, "role", None)):
            return
        send_event("agent_execution_started", {
            "agent_role": getattr(event.agent, "role", None),
            "task_id": str(getattr(event.task, "id", "")) or None,
            "task_description": (
                getattr(event.task, "description", None)
                or _preview(getattr(event, "task_prompt", ""))
            ),
            "tools": [getattr(t, "name", str(t)) for t in (event.tools or [])],
        })

    @crewai_event_bus.on(AgentExecutionCompletedEvent)
    def _on_complete(_: Any, event: AgentExecutionCompletedEvent) -> None:
        if not _should_emit(getattr(event.agent, "role", None)):
            return
        send_event("agent_execution_completed", {
            "agent_role": getattr(event.agent, "role", None),
            "task_id": str(getattr(event.task, "id", "")) or None,
            "output_preview": _preview(event.output, 1800),
        })

    @crewai_event_bus.on(AgentLogsExecutionEvent)
    def _on_logs(_: Any, event: AgentLogsExecutionEvent) -> None:
        if not _should_emit(event.agent_role):
            return
        send_event("agent_reasoning", {
            "agent_role": event.agent_role,
            "logs": _preview(event.formatted_answer, 2000),
        })

    @crewai_event_bus.on(ToolUsageStartedEvent)
    def _on_tool_start(_: Any, event: ToolUsageStartedEvent) -> None:
        role = event.agent_role or getattr(event.agent, "role", None)
        if not _should_emit(role):
            return
        send_event("tool_usage_started", {
            "agent_role": role,
            "tool_name": event.tool_name,
            "tool_args": event.tool_args,
            "task_id": event.task_id,
        })

    @crewai_event_bus.on(ToolUsageFinishedEvent)
    def _on_tool_end(_: Any, event: ToolUsageFinishedEvent) -> None:
        role = event.agent_role or getattr(event.agent, "role", None)
        if not _should_emit(role):
            return
        send_event("tool_usage_finished", {
            "agent_role": role,
            "tool_name": event.tool_name,
            "task_id": event.task_id,
            "output_preview": _preview(event.output, 1200),
            "execution_time_ms": (
                (event.finished_at - event.started_at).total_seconds() * 1000.0
                if hasattr(event, "finished_at") and hasattr(event, "started_at")
                else None
            ),
        })
