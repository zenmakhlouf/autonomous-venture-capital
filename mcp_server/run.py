#!/usr/bin/env python3
"""Wrapper to launch the MCP server with the correct sys.path."""
import sys
from pathlib import Path

# Add project root so `mcp_server` package is importable
project_root = str(Path(__file__).resolve().parent.parent)
if project_root not in sys.path:
    sys.path.insert(0, project_root)

from mcp_server.server import server  # noqa: E402
import asyncio  # noqa: E402

if __name__ == "__main__":
    asyncio.run(server.run())
