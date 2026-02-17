"""Pydantic models for the crowdfunding API."""
from __future__ import annotations

from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field


class Project(BaseModel):
    """Public representation of a crowdfunding project."""

    id: str = Field(..., description="Unique identifier for the project.")
    name: str = Field(..., description="Project name.")
    category: str = Field(..., description="Primary project category.")
    description: str = Field(..., description="Short project pitch.")
    score: int = Field(..., ge=0, le=100, description="Internal review score (0-100).")
    asking: float = Field(..., gt=0, description="Funding goal in USD.")
    raised: float = Field(..., ge=0, description="Current amount raised in USD.")


class ProjectInDB(Project):
    """Internal model allowing mutation while keeping the response schema clean."""

    pass


class ProjectCreate(BaseModel):
    """Payload for creating a new project."""

    title: str = Field(..., min_length=1, description="Proposed project title.")
    description: str = Field(..., min_length=1, description="Concise project summary.")
    funding_goal: float = Field(..., gt=0, description="Funding goal in USD.")
    category: Optional[str] = Field(
        None,
        description="Optional category label supplied by the founder.",
    )


class InvestmentRequest(BaseModel):
    """Incoming payload for an investment operation."""

    project_id: str = Field(..., description="Target project identifier.")
    amount: float = Field(
        ...,
        gt=0,
        description="Investment amount in USD (must be greater than zero).",
        json_schema_extra={"example": 500.0},
    )


class InvestmentResponse(BaseModel):
    """Response after recording an investment."""

    status: str = Field(..., json_schema_extra={"example": "success"})
    project_id: str
    new_total: float
    tx_id: str


class IncomingEvent(BaseModel):
    """Payload accepted by the event ingestion endpoint."""

    type: str = Field(..., min_length=1, description="Event type identifier.")
    data: Dict[str, Any] | List[Any] | None = Field(
        default_factory=dict, description="Structured event payload."
    )
