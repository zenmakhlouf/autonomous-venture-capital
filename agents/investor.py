"""Investor agent — evaluates projects and deploys capital."""
from __future__ import annotations

import json
from typing import Any, Optional

from crewai import Agent, Crew, Task
from crewai.llm import LLM

from agents.events import event_context, init_event_streaming, make_run_id, send_event
from agents.llm import build_llm
from agents.tools import GetProjectsTool, InvestTool

init_event_streaming()


# ── Heuristic scoring ────────────────────────────────────────────────────

def _keyword_bonus(text: str) -> float:
    """Award bonus points for socially impactful keywords."""
    keywords = [
        ("health", 6.0), ("education", 5.0), ("agric", 4.0),
        ("energy", 3.0), ("refugee", 4.0), ("women", 3.5),
        ("youth", 3.0), ("rural", 2.5),
    ]
    lower = text.lower()
    return sum(b for kw, b in keywords if kw in lower)


def _score_project(project: dict[str, Any]) -> float:
    """Composite impact score combining review score, funding gap, and keyword bonus."""
    base = float(project.get("score", 0) or 0)
    raised = float(project.get("raised", 0) or 0)
    asking = float(project.get("asking", 0) or 0)
    gap = max(asking - raised, 0.0)
    bonus = _keyword_bonus(str(project.get("description", "")))
    return base + (gap / 10_000.0) + bonus


def select_best_project(
    projects: list[dict[str, Any]],
) -> tuple[dict[str, Any], int, str]:
    """Heuristic project selection with suggested investment amount."""
    if not projects:
        raise ValueError("No projects available.")

    best = max(projects, key=_score_project)
    asking = float(best.get("asking", 0) or 0)
    raised = float(best.get("raised", 0) or 0)
    gap = max(asking - raised, 0.0)

    amount = int(max(min(gap * 0.4, gap if gap > 0 else asking * 0.25), 5_000))
    if gap > 0:
        amount = min(amount, int(gap))
    if amount <= 0:
        amount = int(max(asking * 0.1, 5_000))

    name = best.get("name") or best.get("title")
    reflection = (
        f"Selected '{name}' — composite score {_score_project(best):.1f}, "
        f"funding gap ${gap:,.0f}. Deploying ${amount:,}."
    )
    return best, amount, reflection


# ── Agent & task builders ─────────────────────────────────────────────────

def _build_agent(llm: LLM) -> Agent:
    return Agent(
        role="Investor Agent",
        goal="Identify the most promising software startup and invest strategically.",
        backstory=(
            "You are an analytical AI investor focused on innovation, "
            "sustainability, and social impact."
        ),
        llm=llm,
    )


def _build_task(
    agent: Agent,
    get_tool: GetProjectsTool,
    invest_tool: InvestTool,
) -> Task:
    return Task(
        description=(
            "Fetch all available projects. "
            "Evaluate each by innovation, clarity, and potential for impact. "
            "Select the most compelling project and explain why. "
            "Then call invest_in_project(project_id, amount) to deploy capital."
        ),
        expected_output="JSON confirmation of the investment plus a brief reflection.",
        agent=agent,
        tools=[get_tool, invest_tool],
    )


# ── Workflow ──────────────────────────────────────────────────────────────

def execute_investor_workflow(
    llm: Optional[LLM] = None,
    run_id: Optional[str] = None,
    emit_events: bool = True,
) -> dict[str, Any]:
    """Run the investor agent end-to-end."""
    llm_instance = llm or build_llm()
    get_tool = GetProjectsTool()
    invest_tool = InvestTool()
    agent = _build_agent(llm_instance)
    task = _build_task(agent, get_tool, invest_tool)
    rid = run_id or make_run_id("investor")

    def _emit(t: str, p: dict[str, Any]) -> None:
        if emit_events:
            send_event(t, p)

    def _run_crew() -> dict[str, Any]:
        agent.tools_results = []  # type: ignore[attr-defined]
        crew = Crew(agents=[agent], tasks=[task], verbose=True)
        result = crew.kickoff()

        # Gather project snapshot
        snapshot = get_tool.last_result or []
        if not snapshot:
            try:
                snapshot = get_tool.run()
            except Exception:
                pass

        # Collect investment confirmations from tool usage
        confirmations: list[dict[str, Any]] = []
        if invest_tool.last_result:
            confirmations.append(invest_tool.last_result)

        # If the LLM didn't call the tool, fall back to heuristic
        fallback_reflection: Optional[str] = None
        if not confirmations and snapshot:
            try:
                chosen, amount, reflection = select_best_project(snapshot)
                _emit("investment_heuristic_selection", {
                    "project_id": str(chosen.get("id")),
                    "amount": amount,
                    "reflection": reflection,
                })
                resp = invest_tool.run(project_id=str(chosen.get("id")), amount=amount)
                confirmations.append(resp)
                fallback_reflection = reflection
            except Exception as exc:
                fallback_reflection = f"Heuristic fallback failed: {exc}"
                _emit("investment_heuristic_failed", {"error": str(exc)})

        for conf in confirmations:
            _emit("investment_confirmed", {"confirmation": conf})

        return {
            "result": result,
            "projects_snapshot": snapshot,
            "confirmations": confirmations,
            "fallback_reflection": fallback_reflection,
        }

    outcome: dict[str, Any]
    if emit_events:
        with event_context(rid, "investor", agent.role):
            _emit("crew_run_started", {
                "message": "Investor agent scanning marketplace.",
                "task_description": task.description,
            })
            try:
                outcome = _run_crew()
                _emit("crew_run_completed", {
                    "status": "success",
                    "investments_made": len(outcome["confirmations"]),
                })
            except Exception as exc:
                _emit("crew_run_failed", {"error": str(exc)})
                raise
    else:
        outcome = _run_crew()

    outcome["run_id"] = rid
    return outcome


# ── CLI entry point ───────────────────────────────────────────────────────

if __name__ == "__main__":
    outcome = execute_investor_workflow()
    for conf in outcome["confirmations"]:
        print(json.dumps(conf, indent=2))
    if outcome.get("fallback_reflection"):
        print(f"\n=== Reflection ===\n{outcome['fallback_reflection']}")
    print("\n=== Investor Agent Output ===")
    print(outcome["result"])
