"""
FastAPI application factory for the crowdfunding platform.

Run with:
    uvicorn backend.app:app --reload --port 8000
"""
from __future__ import annotations

from typing import List

from fastapi import FastAPI, Request, WebSocket
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from backend.events import stream_handler
from backend.models import InvestmentResponse, Project
from backend import routes


app = FastAPI(
    title="AI Crowdfunding Platform",
    description="Autonomous AI agents create and fund software startups in real time.",
    version="1.0.0",
)

# ── CORS ──────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Exception handlers ───────────────────────────────────────────────────
@app.exception_handler(RequestValidationError)
async def validation_error_handler(
    request: Request, exc: RequestValidationError,
) -> JSONResponse:
    """Return friendly 400 for invalid investment amounts; 422 otherwise."""
    for err in exc.errors():
        if err["loc"][-1] == "amount" and err["type"] in ("not_gt", "greater_than"):
            return JSONResponse(
                status_code=400,
                content={"error": "Investment amount must be greater than zero"},
            )
    return JSONResponse(status_code=422, content={"detail": exc.errors()})


# ── Routes ────────────────────────────────────────────────────────────────
app.get("/")(routes.root)
app.get("/events")(routes.get_events_handler)
app.post("/events", status_code=202)(routes.ingest_event_handler)
app.get("/projects", response_model=List[Project])(routes.list_projects)
app.post("/projects", response_model=Project, status_code=201)(routes.create_project)
app.delete("/projects/{project_id}")(routes.delete_project)
app.get("/search", response_model=List[Project])(routes.search_projects)
app.post("/invest", response_model=InvestmentResponse)(routes.invest)


# ── WebSocket ─────────────────────────────────────────────────────────────
@app.websocket("/stream")
async def stream(ws: WebSocket) -> None:
    await stream_handler(ws)
