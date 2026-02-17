"""API route handlers for the crowdfunding backend."""
from __future__ import annotations

from typing import Any, Dict, List
from uuid import uuid4

from fastapi import Body, HTTPException, Query
from fastapi.encoders import jsonable_encoder

from backend.events import log_event
from backend.models import (
    IncomingEvent,
    InvestmentRequest,
    InvestmentResponse,
    Project,
    ProjectCreate,
    ProjectInDB,
)
from backend.seed_data import load_seed_projects


# ---------------------------------------------------------------------------
# In-memory project catalog
# ---------------------------------------------------------------------------
projects_db: Dict[str, ProjectInDB] = load_seed_projects()


def _slugify(value: str) -> str:
    """Convert an arbitrary string into a URL-safe slug."""
    parts: list[str] = []
    for ch in value.lower():
        if ch.isalnum():
            parts.append(ch)
        elif parts and parts[-1] != "-":
            parts.append("-")
    return "".join(parts).strip("-") or uuid4().hex[:8]


# ---------------------------------------------------------------------------
# Endpoint handlers
# ---------------------------------------------------------------------------

async def root() -> Dict[str, str]:
    """Service heartbeat."""
    return {"message": "Crowdfunding API is running"}


async def get_events_handler(
    limit: int = Query(100, ge=1, le=500),
) -> list[Dict[str, Any]]:
    """Return the most recent recorded events."""
    from backend.events import events

    start = max(len(events) - limit, 0)
    return events[start:]


async def ingest_event_handler(event: IncomingEvent) -> Dict[str, str]:
    """Accept structured events from external processes and broadcast them."""
    payload = event.data
    if isinstance(payload, list):
        payload = {"items": payload}
    elif payload is None:
        payload = {}
    log_event(event.type, payload)
    return {"status": "accepted"}


async def list_projects() -> List[Project]:
    """Return every project in the catalog."""
    return [Project(**jsonable_encoder(p)) for p in projects_db.values()]


async def create_project(
    body: ProjectCreate = Body(..., description="Project details provided by a founder."),
) -> Project:
    """Register a new project."""
    title = body.title.strip()
    description = body.description.strip()
    if not title:
        raise HTTPException(status_code=400, detail={"error": "Title cannot be empty"})
    if not description:
        raise HTTPException(status_code=400, detail={"error": "Description cannot be empty"})

    category = (body.category or "founder-submitted").strip() or "founder-submitted"

    base_id = f"proj_{_slugify(title)}"
    project_id, suffix = base_id, 2
    while project_id in projects_db:
        project_id = f"{base_id}_{suffix}"
        suffix += 1

    new = ProjectInDB(
        id=project_id,
        name=title,
        category=category,
        description=description,
        score=72,
        asking=body.funding_goal,
        raised=0.0,
    )
    projects_db[new.id] = new
    log_event("project_created", jsonable_encoder(new))
    return Project(**jsonable_encoder(new))


async def delete_project(project_id: str) -> Dict[str, str]:
    """Remove a project from the catalog."""
    if projects_db.pop(project_id, None) is None:
        raise HTTPException(status_code=404, detail={"error": "Project not found"})
    return {"status": "deleted", "project_id": project_id}


async def search_projects(
    query: str = Query(..., min_length=1, description="Search term applied to name or category."),
) -> List[Project]:
    """Case-insensitive search across project names and categories."""
    q = query.lower()
    return [
        Project(**jsonable_encoder(p))
        for p in projects_db.values()
        if q in p.name.lower() or q in p.category.lower()
    ]


async def invest(
    body: InvestmentRequest = Body(..., description="Investment details."),
) -> InvestmentResponse:
    """Record an investment and update the project's raised total."""
    project = projects_db.get(body.project_id)
    if not project:
        raise HTTPException(status_code=404, detail={"error": "Project not found"})
    if body.amount <= 0:
        raise HTTPException(
            status_code=400,
            detail={"error": "Investment amount must be greater than zero"},
        )

    project.raised += body.amount
    response = InvestmentResponse(
        status="success",
        project_id=project.id,
        new_total=project.raised,
        tx_id=f"tx_{uuid4().hex}",
    )
    log_event(
        "investment_made",
        {
            "project_id": project.id,
            "amount": float(body.amount),
            "new_total": project.raised,
        },
    )
    return response
