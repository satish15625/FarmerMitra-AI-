# FarmerMitra AI

A farmer-first operations platform for India. The initial release focuses on secure farmer accounts, farm and crop-cycle records, and a clean API foundation for future advisory, weather, market and AI-agent capabilities.

## Phase 1 scope

- Farmer registration and login with JWT access tokens
- Farmer profile and farm CRUD
- Crop catalogue and crop-cycle tracking
- PostgreSQL persistence with SQLAlchemy 2 and Alembic
- Ownership checks on farmer-owned resources
- Docker Compose development environment
- API documentation at `/docs`

## Architecture

```text
React / PWA (planned)
       |
       v
FastAPI REST API  ---> JWT authentication
       |
       +-----------> Service / repository layer
       |
       +-----------> PostgreSQL
       |
       +-----------> LangGraph + RAG (Phase 2, planned)
```

The backend is a modular monolith. AI agents will call narrowly scoped application services; they will never receive unrestricted database access.

## Quick start

1. Copy `.env.example` to `.env` and set a strong `JWT_SECRET_KEY`.
2. Run `docker compose up --build`.
3. Open `http://localhost:8000/docs`.

For local development without Docker:

```bash
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -e ".[dev]"
uvicorn app.main:app --reload --app-dir backend
```

Set `DATABASE_URL` to a PostgreSQL database before starting the API. For local quick experiments, SQLite can be used by setting a SQLite URL, but PostgreSQL is the supported deployment database.

## API routes

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `GET/PATCH /api/v1/farmers/me`
- `GET/POST /api/v1/farms`
- `GET/PATCH/DELETE /api/v1/farms/{farm_id}`
- `GET /api/v1/crops`
- `GET/POST /api/v1/farms/{farm_id}/crop-cycles`

## Project structure

See [docs/architecture.md](docs/architecture.md) and [docs/roadmap.md](docs/roadmap.md).

## Safety principles

- Advisory answers must be grounded in reviewed agricultural sources.
- The system must not invent weather observations or mandi prices.
- Pesticide and fertilizer advice must not provide unsupported dosages.
- Low-confidence or high-risk cases should be escalated to a qualified local expert.
- Farmer records are scoped to the authenticated account.

## Status

Phase 1 foundation is under active development. AI advisory, RAG ingestion, weather/market integrations, notifications and multilingual voice are planned phases, not yet production features.
