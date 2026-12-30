# FarmerMitra AI

A farmer-first operations platform for India. Phase 1 delivers secure farmer accounts, farm records, crop cycles and the backend foundation for later advisory, weather, market and AI-agent capabilities.

## Phase 1 features

- Farmer registration and login using JWT access tokens
- Farmer profile read/update
- Farm create, read, update and delete
- Crop catalogue and crop-cycle tracking
- PostgreSQL persistence with SQLAlchemy 2 and Alembic
- Farmer-owned data scoped to the authenticated account
- Docker Compose development environment
- API documentation at `/docs`
- Automated tests and GitHub Actions CI

## Quick start with Docker

1. Copy `.env.example` to `.env`.
2. Replace `JWT_SECRET_KEY` with a long random secret.
3. Run `docker compose up --build`.
4. Open `http://localhost:8000/docs`.

The API container waits for PostgreSQL, applies Alembic migrations, seeds the crop catalogue, then starts FastAPI.

## Local development

Use Python 3.11 or 3.12 and PostgreSQL (or SQLite for local tests).

```bash
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -e ".[dev]"
cp .env.example .env
alembic upgrade head
python -m app.scripts.seed_crops
uvicorn app.main:app --reload --app-dir backend
```

On Windows PowerShell, copy the environment file with `Copy-Item .env.example .env`.

Run checks:

```bash
ruff check backend
pytest -q
```

## API routes

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/v1/auth/register` | Create farmer account |
| POST | `/api/v1/auth/login` | Obtain access token |
| GET/PATCH | `/api/v1/farmers/me` | Read/update farmer profile |
| GET/POST | `/api/v1/farms` | List/create farms |
| GET/PATCH/DELETE | `/api/v1/farms/{farm_id}` | Read/update/delete owned farm |
| GET | `/api/v1/crops` | List crop catalogue |
| GET/POST | `/api/v1/farms/{farm_id}/crop-cycles` | List/create crop cycles |

All farm and crop-cycle endpoints require a bearer token. A farm belonging to another user is returned as 404 to avoid disclosing its existence.

## Architecture

The backend is a modular monolith: FastAPI, SQLAlchemy and PostgreSQL. AI agents planned for Phase 2 will call allow-listed application services and will not receive unrestricted database access.

See [docs/architecture.md](docs/architecture.md) and [docs/roadmap.md](docs/roadmap.md).

## Safety and production notes

- The development database credentials in Compose are for local use only.
- Set a unique, high-entropy JWT secret before deployment.
- Production requires TLS, managed secrets, rate limiting, backups and monitoring.
- Agricultural advice must be grounded in reviewed ICAR/KVK/state sources.
- Do not invent weather observations or mandi prices.
- Do not provide unsupported pesticide/fertilizer dosages; escalate uncertain or high-risk cases.

## Current status

Phase 1 backend foundation is implemented on `feat/phase-1-foundation`. Run the CI workflow and review the pull request before merging. The farmer-facing web dashboard and Phase 2 AI assistant are not included yet.
