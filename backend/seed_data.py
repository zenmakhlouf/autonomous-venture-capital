"""Seed data for the in-memory project catalog."""
from __future__ import annotations

from typing import Dict

from backend.models import ProjectInDB


def load_seed_projects() -> Dict[str, ProjectInDB]:
    """Return the initial set of sample crowdfunding projects."""
    projects = [
        ProjectInDB(
            id="proj_space_guidance",
            name="Orbital Guidance OS",
            category="space",
            description="Autonomous navigation stack for low-earth orbit satellites.",
            score=92,
            asking=750_000.0,
            raised=312_500.0,
        ),
        ProjectInDB(
            id="proj_ai_pair",
            name="PairPilot AI",
            category="AI",
            description="Context-aware coding copilot tailored for enterprise workflows.",
            score=88,
            asking=450_000.0,
            raised=195_000.0,
        ),
        ProjectInDB(
            id="proj_fintech_flow",
            name="FlowPay Rails",
            category="fintech",
            description="Next-gen payment orchestration platform for SaaS vendors.",
            score=84,
            asking=520_000.0,
            raised=256_400.0,
        ),
        ProjectInDB(
            id="proj_agritech_growth",
            name="GrowthSense",
            category="agritech",
            description="IoT-driven crop monitoring with predictive irrigation controls.",
            score=79,
            asking=380_000.0,
            raised=153_200.0,
        ),
        ProjectInDB(
            id="proj_quantum_mesh",
            name="Quantum Mesh SDK",
            category="quantum",
            description="Developer toolkit for building quantum-safe distributed systems.",
            score=90,
            asking=910_000.0,
            raised=402_100.0,
        ),
        ProjectInDB(
            id="proj_edtech_loop",
            name="LoopLearn",
            category="edtech",
            description="Adaptive learning loops for remote computer science bootcamps.",
            score=75,
            asking=210_000.0,
            raised=99_850.0,
        ),
        ProjectInDB(
            id="proj_health_signal",
            name="SignalVitals",
            category="healthtech",
            description="Continuous health signal monitoring for remote patient care.",
            score=81,
            asking=640_000.0,
            raised=289_900.0,
        ),
        ProjectInDB(
            id="proj_cybershield",
            name="CyberShield Scout",
            category="security",
            description="AI-first attack surface management for cloud-native teams.",
            score=86,
            asking=560_000.0,
            raised=221_750.0,
        ),
    ]
    return {p.id: p for p in projects}
