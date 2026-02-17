"""Shared LLM factory — single source of truth for model configuration."""
from __future__ import annotations

import os

from dotenv import load_dotenv
from crewai.llm import LLM

load_dotenv()


def build_llm() -> LLM:
    """Create a Gemini-backed LLM instance used by all agents.

    Reads ``GEMINI_API_KEY`` from the environment. Falls back to an
    OpenAI-compatible endpoint if ``OPENAI_API_BASE`` is set (useful
    for local Ollama testing).
    """
    gemini_key = os.getenv("GEMINI_API_KEY")
    if gemini_key:
        return LLM(
            model="gemini/gemini-2.5-flash",
            api_key=gemini_key,
        )

    # Fallback: OpenAI-compatible (e.g. Ollama)
    model_name = os.getenv("OPENAI_MODEL", "phi3:instruct")
    llm_model = model_name if "/" in model_name else f"ollama/{model_name}"
    api_base = os.getenv("OPENAI_API_BASE", "")
    base_url = api_base.removesuffix("/v1") if api_base else None

    return LLM(
        model=llm_model,
        base_url=base_url,
        api_base=api_base or None,
        api_key=os.getenv("OPENAI_API_KEY", "ollama"),
        max_tokens=512,
    )
