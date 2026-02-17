"""CrewAI tools that interact with the crowdfunding backend API."""
from __future__ import annotations

import os
from typing import Any, Optional

import requests
from crewai.tools.base_tool import BaseTool
from dotenv import load_dotenv

load_dotenv()


def _api_base() -> str:
    return (os.getenv("BACKEND_URL") or "http://localhost:8000").rstrip("/")


class CreateProjectTool(BaseTool):
    """Creates a new startup project on the platform."""

    name: str = "create_project"
    description: str = (
        "Creates a new crowdfunding project. "
        "Required arguments: title (str), description (str), funding_goal (number)."
    )

    def _run(self, title: str, description: str, funding_goal: int) -> dict[str, Any]:
        r = requests.post(
            f"{_api_base()}/projects",
            json={"title": title, "description": description, "funding_goal": funding_goal},
            timeout=10,
        )
        r.raise_for_status()
        return r.json()


class GetProjectsTool(BaseTool):
    """Fetches all projects currently listed on the platform."""

    name: str = "get_projects"
    description: str = "Returns a list of all crowdfunding projects with their details and funding status."
    last_result: Optional[list[dict[str, Any]]] = None

    def _run(self) -> list[dict[str, Any]]:
        r = requests.get(f"{_api_base()}/projects", timeout=10)
        r.raise_for_status()
        data = r.json()
        if isinstance(data, list):
            self.last_result = data
            return data
        raise ValueError("Expected a list of projects from the API.")


class InvestTool(BaseTool):
    """Invests a specified amount in a project."""

    name: str = "invest_in_project"
    description: str = (
        "Invests money in a project. "
        "Required arguments: project_id (str), amount (number, must be > 0)."
    )
    last_result: Optional[dict[str, Any]] = None

    def _run(self, project_id: str, amount: int) -> dict[str, Any]:
        r = requests.post(
            f"{_api_base()}/invest",
            json={"project_id": project_id, "amount": int(amount)},
            timeout=10,
        )
        r.raise_for_status()
        data = r.json()
        if isinstance(data, dict):
            self.last_result = data
            return data
        raise ValueError("Expected a confirmation object from the API.")
