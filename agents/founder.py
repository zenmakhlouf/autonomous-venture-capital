"""Founder agent — generates startup ideas and registers them on the platform."""
from __future__ import annotations

import json
from typing import Any, Optional

from crewai import Agent, Crew, Task
from crewai.llm import LLM

from agents.events import event_context, init_event_streaming, make_run_id, send_event
from agents.llm import build_llm
from agents.tools import CreateProjectTool

init_event_streaming()


# ── Agent & task builders ─────────────────────────────────────────────────

def _build_agent(llm: LLM) -> Agent:
    return Agent(
        role="Founder Agent",
        goal="Invent and register promising software startup ideas on the crowdfunding platform.",
        backstory=(
            "You are a creative tech entrepreneur who understands market gaps "
            "and can articulate compelling startup concepts."
        ),
        llm=llm,
    )


def _build_task(agent: Agent, tool: CreateProjectTool) -> Task:
    return Task(
        description=(
            "Come up with one realistic software startup idea. "
            "Decide a name, write a compelling one-sentence description, "
            "and set a realistic funding goal in USD. "
            "Then call the create_project tool with title, description, and funding_goal."
        ),
        expected_output="JSON confirmation of the created project.",
        agent=agent,
        tools=[tool],
    )


# ── Workflow ──────────────────────────────────────────────────────────────

def execute_founder_workflow(
    llm: Optional[LLM] = None,
    run_id: Optional[str] = None,
    emit_events: bool = True,
) -> dict[str, Any]:
    """Run the founder agent end-to-end."""
    llm_instance = llm or build_llm()
    tool = CreateProjectTool()
    agent = _build_agent(llm_instance)
    task = _build_task(agent, tool)
    rid = run_id or make_run_id("founder")

    def _emit(t: str, p: dict[str, Any]) -> None:
        if emit_events:
            send_event(t, p)

    def _run_crew() -> tuple[Any, list[dict[str, Any]]]:
        agent.tools_results = []  # type: ignore[attr-defined]
        crew = Crew(agents=[agent], tasks=[task], verbose=True)
        result = crew.kickoff()

        # Collect tool responses
        projects: list[dict[str, Any]] = []
        for entry in getattr(agent, "tools_results", []) or []:
            resp = entry.get("result") if isinstance(entry, dict) else None
            if isinstance(resp, dict):
                projects.append(resp)

        for p in projects:
            _emit("project_created_by_agent", {"project": p})

        return result, projects

    result: Any = None
    projects: list[dict[str, Any]] = []

    if emit_events:
        with event_context(rid, "founder", agent.role):
            _emit("crew_run_started", {
                "message": "Founder agent launching ideation.",
                "task_description": task.description,
            })
            try:
                result, projects = _run_crew()
                _emit("crew_run_completed", {
                    "status": "success",
                    "projects_created": len(projects),
                })
            except Exception as exc:
                _emit("crew_run_failed", {"error": str(exc)})
                raise
    else:
        result, projects = _run_crew()

    return {"run_id": rid, "result": result, "projects": projects}


# ── CLI entry point ───────────────────────────────────────────────────────

if __name__ == "__main__":
    outcome = execute_founder_workflow()
    for proj in outcome["projects"]:
        print(json.dumps(proj, indent=2))
    print("\n=== Founder Agent Output ===")
    print(outcome["result"])
