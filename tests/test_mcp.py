"""Integration tests for the MCP server + backend."""
from __future__ import annotations

import asyncio
import signal
import sys
import uuid
from contextlib import suppress
from pathlib import Path

import httpx
from mcp import ClientSession, StdioServerParameters, stdio_client


async def start_backend() -> asyncio.subprocess.Process:
    """Launch the FastAPI backend for testing."""
    proc = await asyncio.create_subprocess_exec(
        sys.executable, "-m", "uvicorn", "backend.app:app", "--port", "8000",
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE,
    )
    await _wait_ready()
    return proc


async def _wait_ready(timeout: float = 10.0) -> None:
    """Poll the backend until it responds."""
    deadline = asyncio.get_event_loop().time() + timeout
    async with httpx.AsyncClient() as client:
        while True:
            try:
                r = await client.get("http://127.0.0.1:8000/")
                if r.status_code == 200:
                    return
            except httpx.RequestError:
                pass
            if asyncio.get_event_loop().time() >= deadline:
                raise RuntimeError("Backend did not start in time.")
            await asyncio.sleep(0.2)


async def stop_backend(proc: asyncio.subprocess.Process) -> None:
    """Shut down the backend subprocess."""
    if proc.returncode is not None:
        return
    with suppress(ProcessLookupError):
        proc.send_signal(signal.SIGINT)
    try:
        await asyncio.wait_for(proc.wait(), timeout=3.0)
    except asyncio.TimeoutError:
        with suppress(ProcessLookupError):
            proc.kill()
        await proc.wait()


async def main() -> None:
    backend = await start_backend()
    try:
        params = StdioServerParameters(
            command=sys.executable,
            args=["-m", "mcp_server.server"],
            cwd=str(Path(__file__).resolve().parent.parent),
        )
        async with stdio_client(params) as (read, write):
            async with ClientSession(read, write) as session:
                await session.initialize()
                tools = await session.list_tools()
                names = [t.name for t in tools.tools]
                print("Tools:", names)
                assert "create_project" in names
                assert "get_projects" in names
                assert "invest" in names

                # List projects
                r = await session.call_tool("get_projects", {})
                initial = len(r.structuredContent["result"])
                print(f"Initial projects: {initial}")

                # Search
                r = await session.call_tool("search_projects", {"query": "AI"})
                print(f"Search results: {len(r.structuredContent['result'])}")

                # Invest
                r = await session.call_tool("invest", {"project_id": "proj_ai_pair", "amount": 100})
                assert r.structuredContent["result"]["status"] == "success"
                print("Investment: OK")

                # Create + cleanup
                tag = uuid.uuid4().hex[:8]
                r = await session.call_tool("create_project", {
                    "title": f"Integration Test {tag}",
                    "description": "Automated test project.",
                    "funding_goal": 10000.0,
                })
                new_id = r.structuredContent["result"]["id"]
                print(f"Created: {new_id}")

                async with httpx.AsyncClient() as c:
                    await c.delete(f"http://127.0.0.1:8000/projects/{new_id}")
                print("Cleanup: OK")

        print("\n✅ All MCP integration tests passed.")
    finally:
        await stop_backend(backend)


if __name__ == "__main__":
    asyncio.run(main())
