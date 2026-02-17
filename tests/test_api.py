"""Unit tests for the crowdfunding backend API."""
from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from backend.app import app


@pytest.fixture
def client():
    return TestClient(app)


# ── Health check ──────────────────────────────────────────────────────────

def test_root(client):
    r = client.get("/")
    assert r.status_code == 200
    assert r.json()["message"] == "Crowdfunding API is running"


# ── Projects CRUD ─────────────────────────────────────────────────────────

def test_list_projects(client):
    r = client.get("/projects")
    assert r.status_code == 200
    projects = r.json()
    assert isinstance(projects, list)
    assert len(projects) >= 8  # seed data


def test_create_project(client):
    payload = {
        "title": "Test Startup",
        "description": "A test project for validation.",
        "funding_goal": 50000.0,
        "category": "testing",
    }
    r = client.post("/projects", json=payload)
    assert r.status_code == 201
    data = r.json()
    assert data["name"] == "Test Startup"
    assert data["asking"] == 50000.0
    assert data["raised"] == 0.0

    # Cleanup
    client.delete(f"/projects/{data['id']}")


def test_create_project_empty_title(client):
    r = client.post("/projects", json={
        "title": "  ",
        "description": "desc",
        "funding_goal": 1000,
    })
    assert r.status_code == 400


def test_delete_project_not_found(client):
    r = client.delete("/projects/nonexistent_id")
    assert r.status_code == 404


# ── Search ────────────────────────────────────────────────────────────────

def test_search_projects(client):
    r = client.get("/search", params={"query": "AI"})
    assert r.status_code == 200
    results = r.json()
    assert isinstance(results, list)
    assert any("AI" in p["name"] or "AI" in p["category"] for p in results)


def test_search_no_results(client):
    r = client.get("/search", params={"query": "zzzznonexistent"})
    assert r.status_code == 200
    assert r.json() == []


# ── Investment ────────────────────────────────────────────────────────────

def test_invest_success(client):
    # Get initial state
    projects = client.get("/projects").json()
    project = projects[0]
    initial_raised = project["raised"]

    r = client.post("/invest", json={
        "project_id": project["id"],
        "amount": 1000.0,
    })
    assert r.status_code == 200
    data = r.json()
    assert data["status"] == "success"
    assert data["new_total"] == initial_raised + 1000.0
    assert data["tx_id"].startswith("tx_")


def test_invest_project_not_found(client):
    r = client.post("/invest", json={
        "project_id": "nonexistent_project",
        "amount": 100.0,
    })
    assert r.status_code == 404


def test_invest_invalid_amount(client):
    projects = client.get("/projects").json()
    r = client.post("/invest", json={
        "project_id": projects[0]["id"],
        "amount": -50.0,
    })
    assert r.status_code == 400


# ── Events ────────────────────────────────────────────────────────────────

def test_ingest_and_get_events(client):
    r = client.post("/events", json={"type": "test_event", "data": {"key": "value"}})
    assert r.status_code == 202

    r = client.get("/events", params={"limit": 5})
    assert r.status_code == 200
    events = r.json()
    assert isinstance(events, list)
    assert any(e["type"] == "test_event" for e in events)
