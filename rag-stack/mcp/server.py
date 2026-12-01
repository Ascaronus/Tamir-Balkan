"""MCP server: tools for searching the knowledge base + indexer control.

Two faces on port 8310:
  * StreamableHTTP MCP (path /mcp) with 6 tools, for OpenCode/Claude/mcp-cli
  * JSON REST control for the indexer: POST /index, GET /status
"""

import json
import os
from typing import Any, Optional

import httpx
from mcp.server.fastmcp import Context, FastMCP
from mcp.server.streamable_http_manager import StreamableHTTPSessionManager
from starlette.applications import Starlette
from starlette.requests import Request
from starlette.responses import JSONResponse
from starlette.routing import Route
from starlette.types import Receive, Scope, Send

import sync

BACKEND_URL = os.getenv("BACKEND_URL", "http://backend:8300")
API_KEY = os.getenv("RAG_API_KEY", "")
MCP_PATH = os.getenv("MCP_PATH", "/mcp")

mcp = FastMCP("tamir-knowledge")
_client = httpx.Client(base_url=BACKEND_URL, timeout=60, headers={"X-API-Key": API_KEY})


# ---------------------------------------------------------------- tools

@mcp.tool()
def search_knowledge(
    query: str,
    limit: int = 8,
    project: Optional[str] = None,
    source: Optional[str] = None,
    doc_type: Optional[str] = None,
) -> dict:
    """Semantic search over indexed knowledge (docs, code, pages).

    Returns the most relevant chunks with source, page path, score and context.
    Use this before answering questions about Tamir projects.
    """
    res = _client.post(
        "/search",
        json={
            "query": query,
            "limit": limit,
            "project": project,
            "source": source,
            "doc_type": doc_type,
        },
    )
    res.raise_for_status()
    return res.json()


@mcp.tool()
def get_document(project: str, source: str, page_path: str) -> Any:
    """Fetch the full indexed text of one document by project/source/page_path."""
    doc_id = f"{project}/{source}/{page_path}"
    res = _client.get(f"/documents/{doc_id}")
    if res.status_code == 404:
        return {"error": f"document not found: {doc_id}"}
    res.raise_for_status()
    return res.json()


@mcp.tool()
def list_projects() -> Any:
    """List indexed projects with chunk counts."""
    res = _client.get("/projects")
    res.raise_for_status()
    return res.json()


@mcp.tool()
def list_sources(project: Optional[str] = None) -> Any:
    """List indexed sources (git repos) with commit and chunk counts."""
    params = {"project": project} if project else {}
    res = _client.get("/sources", params=params)
    res.raise_for_status()
    return res.json()


@mcp.tool()
def get_sync_status() -> dict:
    """Git-sync status per source: last commit, last result, timing."""
    return sync.get_status()


@mcp.tool()
def trigger_sync(project: Optional[str] = None, force: bool = False) -> dict:
    """Start a git-sync now (otherwise it runs on its timer every 5 minutes)."""
    return sync.start_sync(project, force=force)


# ---------------------------------------------------------------- REST control + app

async def index_endpoint(request: Request) -> JSONResponse:
    try:
        body = await request.json()
    except Exception:
        body = {}
    if not isinstance(body, dict):
        body = {}
    result = sync.start_sync(
        body.get("project"),
        force=bool(body.get("force", False)),
        full=bool(body.get("full", False)),
    )
    return JSONResponse(result, status_code=202 if result.get("started") else 409)


async def status_endpoint(request: Request) -> JSONResponse:
    return JSONResponse(sync.get_status())


async def health_endpoint(request: Request) -> JSONResponse:
    return JSONResponse({"status": "ok", "sync": sync.get_status()})


session_manager = StreamableHTTPSessionManager(
    app=mcp._mcp_server,
    json_response=True,
    stateful=False,
)

app = Starlette(
    routes=[
        Route("/index", index_endpoint, methods=["POST"]),
        Route("/status", status_endpoint, methods=["GET"]),
        Route("/health", health_endpoint, methods=["GET"]),
    ]
)


async def dispatch(scope: Scope, receive: Receive, send: Send) -> None:
    if scope["type"] == "http" and scope.get("path", "") == MCP_PATH:
        await session_manager.handle_request(scope, receive, send)
        return
    await app(scope, receive, send)


@app.on_event("startup")
async def _startup() -> None:
    await session_manager.run().__aenter__()


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "server:app",
        host="0.0.0.0",
        port=int(os.getenv("MCP_PORT", "8310")),
        log_level="info",
    )
