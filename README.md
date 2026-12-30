# FarmerMitra AI

A farmer-first operations platform for India. Phase 1 delivers secure farmer accounts, farm records, crop cycles and a bilingual farmer dashboard.

## Phase 1 features

- Farmer registration and login using JWT access tokens
- Farmer profile read/update
- Farm create, read, update and delete
- Crop catalogue and crop-cycle tracking
- PostgreSQL persistence with SQLAlchemy 2 and Alembic
- Argon2 password hashing and farmer-owned data isolation
- Hindi/English responsive React + TypeScript dashboard
- Docker Compose development environment
- Automated backend tests and GitHub Actions CI

## Quick start with Docker

1. Copy `.env.example` to `.env`.
2. Replace `JWT_SECRET_KEY` with a long random secret.
3. Run `docker compose up --build`.
4. Open the farmer dashboard at `http://localhost:5173`.
5. Open API documentation at `http://localhost:8000/docs`.

The API container waits for PostgreSQL, applies Alembic migrations, seeds the starter crop catalogue and starts FastAPI. The web container installs frontend dependencies and starts Vite.

## Local backend development

Use Python 3.11 or 3.12 and PostgreSQL (or SQLite for isolated tests).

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

## Local frontend development

```bash
cd frontend
npm install
npm run dev
```

Set `VITE_API_URL` if the API is not running at `http://localhost:8000/api/v1`.

## Checks

```bash
ruff check backend
pytest -q
cd frontend && npm run build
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

## Architecture and safety

The backend is a modular monolith: FastAPI, SQLAlchemy and PostgreSQL. Future AI agents will call allow-listed application services, never unrestricted database access.

- Development database credentials in Compose are local-only.
- Set a unique, high-entropy JWT secret before deployment.
- Production requires TLS, managed secrets, rate limiting, backups and monitoring.
- Agricultural advice must be grounded in reviewed ICAR/KVK/state sources.
- Never invent weather observations or mandi prices.
- Do not provide unsupported pesticide/fertilizer dosages; escalate uncertain or high-risk cases.

See [docs/architecture.md](docs/architecture.md) and [docs/roadmap.md](docs/roadmap.md).
