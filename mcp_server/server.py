"""
Model Context Protocol (MCP) server exposing the crowdfunding API as tools.

Run with:
    python -m mcp_server.server
"""
from __future__ import annotations

import asyncio
import json
import logging
import os
from typing import Any, Awaitable, Callable, Dict, List, Tuple

import httpx
from dotenv import load_dotenv
from mcp.server import Server
from mcp.server import stdio as stdio_transport
from mcp.server.models import InitializationOptions
from mcp.server.lowlevel.server import NotificationOptions
import mcp.types as types
from mcp.shared.exceptions import McpError

load_dotenv()

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("crowdfund-mcp")

BASE_URL = os.getenv("BACKEND_URL", "http://localhost:8000").rstrip("/")


# ── HTTP client ───────────────────────────────────────────────────────────

_client: httpx.AsyncClient | None = None


def _get_client() -> httpx.AsyncClient:
    """Reuse a single async HTTP client across all tool calls."""
    global _client
    if _client is None or _client.is_closed:
        _client = httpx.AsyncClient(base_url=BASE_URL, timeout=10.0)
    return _client


async def _request(method: str, path: str, **kwargs: Any) -> Any:
    """Perform an HTTP request and normalize errors into McpError."""
    client = _get_client()
    try:
        response = await client.request(method, path, **kwargs)
        response.raise_for_status()
        return response.json()
    except httpx.HTTPStatusError as exc:
        logger.error("Backend %s %s → %s", method, path, exc)
        try:
            detail = exc.response.json()
        except Exception:
            detail = exc.response.text
        raise McpError(
            code=exc.response.status_code,
            message=f"Backend returned {exc.response.status_code}",
            data={"detail": detail},
        )
    except httpx.RequestError as exc:
        logger.error("Backend unreachable: %s", exc)
        raise McpError(code=0, message="Backend unreachable", data={"detail": str(exc)})


# ── Tool handlers ─────────────────────────────────────────────────────────

async def _get_projects(_: Dict[str, Any]) -> Any:
    return await _request("GET", "/projects")


async def _search_projects(args: Dict[str, Any]) -> Any:
    query = args.get("query", "")
    if not isinstance(query, str) or not query.strip():
        raise McpError(code=0, message="'query' must be a non-empty string.")
    return await _request("GET", "/search", params={"query": query})


async def _invest(args: Dict[str, Any]) -> Any:
    pid = args.get("project_id")
    amount = args.get("amount")
    if not isinstance(pid, str) or not pid.strip():
        raise McpError(code=0, message="'project_id' must be a non-empty string.")
    try:
        amount_f = float(amount)
    except (TypeError, ValueError):
        raise McpError(code=0, message="'amount' must be a number.")
    if amount_f <= 0:
        raise McpError(code=0, message="'amount' must be greater than zero.")
    return await _request("POST", "/invest", json={"project_id": pid, "amount": amount_f})


async def _create_project(args: Dict[str, Any]) -> Any:
    title = args.get("title")
    desc = args.get("description")
    goal = args.get("funding_goal")
    cat = args.get("category")

    if not isinstance(title, str) or not title.strip():
        raise McpError(code=0, message="'title' must be a non-empty string.")
    if not isinstance(desc, str) or not desc.strip():
        raise McpError(code=0, message="'description' must be a non-empty string.")
    try:
        goal_f = float(goal)
    except (TypeError, ValueError):
        raise McpError(code=0, message="'funding_goal' must be a number.")
    if goal_f <= 0:
        raise McpError(code=0, message="'funding_goal' must be greater than zero.")
    if cat is not None and not isinstance(cat, str):
        raise McpError(code=0, message="'category' must be a string when provided.")

    payload: Dict[str, Any] = {
        "title": title.strip(),
        "description": desc.strip(),
        "funding_goal": goal_f,
    }
    if isinstance(cat, str) and cat.strip():
        payload["category"] = cat.strip()
    return await _request("POST", "/projects", json=payload)


# ── Tool registry ─────────────────────────────────────────────────────────

TOOLS: Dict[str, Dict[str, Any]] = {
    "get_projects": {
        "description": "Fetch all crowdfunding projects.",
        "schema": {
            "type": "object",
            "properties": {},
            "required": [],
            "additionalProperties": False,
        },
        "handler": _get_projects,
    },
    "search_projects": {
        "description": "Search projects by name or category.",
        "schema": {
            "type": "object",
            "properties": {
                "query": {"type": "string", "description": "Search term."},
            },
            "required": ["query"],
            "additionalProperties": False,
        },
        "handler": _search_projects,
    },
    "invest": {
        "description": "Invest an amount into a project.",
        "schema": {
            "type": "object",
            "properties": {
                "project_id": {"type": "string", "description": "Target project ID."},
                "amount": {"type": "number", "description": "Investment amount (> 0)."},
            },
            "required": ["project_id", "amount"],
            "additionalProperties": False,
        },
        "handler": _invest,
    },
    "create_project": {
        "description": "Create a new crowdfunding project.",
        "schema": {
            "type": "object",
            "properties": {
                "title": {"type": "string", "description": "Project title."},
                "description": {"type": "string", "description": "Project summary."},
                "funding_goal": {"type": "number", "description": "Funding goal in USD."},
                "category": {"type": "string", "description": "Optional category label."},
            },
            "required": ["title", "description", "funding_goal"],
            "additionalProperties": False,
        },
        "handler": _create_project,
    },
}


# ── MCP server setup ─────────────────────────────────────────────────────

class CrowdfundMCPServer(Server):
    """MCP server with stdio transport."""

    async def run(self) -> None:  # type: ignore[override]
        init = InitializationOptions(
            server_name="crowdfund-mcp",
            server_version="1.0.0",
            capabilities=self.get_capabilities(
                notification_options=NotificationOptions(),
                experimental_capabilities={},
            ),
        )
        async with stdio_transport.stdio_server() as (read, write):
            await super().run(read, write, init)


server = CrowdfundMCPServer("crowdfund-mcp")


def _to_definition(name: str, meta: Dict[str, Any]) -> types.Tool:
    return types.Tool(name=name, description=meta["description"], inputSchema=meta["schema"])


def _format(result: Any) -> Tuple[List[types.ContentBlock], Dict[str, Any]]:
    text = json.dumps(result, indent=2, sort_keys=True) if isinstance(result, (dict, list)) else str(result)
    return [types.TextContent(type="text", text=text)], {"result": result}


@server.list_tools()
async def list_tools() -> list[types.Tool]:
    return [_to_definition(n, m) for n, m in TOOLS.items()]


@server.call_tool()
async def call_tool(
    name: str, arguments: dict[str, Any],
) -> Tuple[List[types.ContentBlock], Dict[str, Any]]:
    handler: Callable[[Dict[str, Any]], Awaitable[Any]] | None = TOOLS.get(name, {}).get("handler")
    if handler is None:
        logger.warning("Unknown tool: %s", name)
        return [types.TextContent(type="text", text=f"Unknown tool '{name}'")], {"error": f"Unknown tool '{name}'"}
    result = await handler(arguments or {})
    return _format(result)


if __name__ == "__main__":
    asyncio.run(server.run())
