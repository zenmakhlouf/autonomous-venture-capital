"""
Runner for the autonomous agent simulation.

Usage:
    # Single demo cycle (founder → investor):
    python -m agents.runner

    # Continuous loop:
    python -m agents.runner --loop
"""
from __future__ import annotations

import argparse
import json
import random
import time
from typing import Any

from agents.llm import build_llm
from agents.founder import execute_founder_workflow
from agents.investor import execute_investor_workflow


def _dump(obj: object) -> str:
    try:
        return json.dumps(obj, indent=2)
    except TypeError:
        return json.dumps(str(obj), indent=2)


def run_cycle() -> dict[str, Any]:
    """Execute one founder → investor cycle and return both outcomes."""
    llm = build_llm()

    print("\n💡 Founder Agent creating project...")
    founder_outcome = execute_founder_workflow(llm=llm, emit_events=True)
    time.sleep(1)

    print("\n💰 Investor Agent scanning and investing...")
    investor_outcome = execute_investor_workflow(llm=llm, emit_events=True)

    # Summary
    print("\n🪞 Reflection Summary")
    founder_result = founder_outcome["result"]
    print("- Founder:", _dump(
        founder_result.raw if hasattr(founder_result, "raw") else str(founder_result)
    ))
    investor_result = investor_outcome["result"]
    print("- Investor:", _dump(
        investor_result.raw if hasattr(investor_result, "raw") else str(investor_result)
    ))
    print("\n✅ Cycle complete")

    return {"founder": founder_outcome, "investor": investor_outcome}


def run_loop() -> None:
    """Continuous simulation loop (Ctrl+C to stop)."""
    print("Starting autonomous founder ↔ investor loop. Press Ctrl+C to stop.\n")
    try:
        while True:
            print("\n" + "=" * 50)
            print("=== New Simulation Cycle ===")
            print("=" * 50)
            run_cycle()
            delay = random.randint(5, 10)
            print(f"\nNext cycle in {delay}s...")
            time.sleep(delay)
    except KeyboardInterrupt:
        print("\nSimulation terminated.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="AI Crowdfunding Agent Runner")
    parser.add_argument("--loop", action="store_true", help="Run continuously")
    args = parser.parse_args()

    if args.loop:
        run_loop()
    else:
        run_cycle()
