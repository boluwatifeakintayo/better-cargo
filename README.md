# Better Cargo & Logistics

React + Vite public website, FastAPI backend, PostgreSQL database, and admin dashboard.

## Requirements
- Node.js LTS
- Python 3.11+
- PostgreSQL or Docker Desktop
- VS Code

## Setup
1. Copy `.env.example` to `.env` and change the database password, secret key, admin email and admin password.
2. Start PostgreSQL with Docker Desktop: `docker compose up -d db`.
3. PowerShell backend setup:
   ```powershell
   cd backend
   py -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   python -m app.seed
   uvicorn app.main:app --reload
   ```
4. In another terminal:
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
5. Visit http://localhost:5173. Admin: `/admin/login`. Use credentials from `.env`.
6. API docs: http://127.0.0.1:8000/docs

## Structure
- `frontend/src`: public website and admin dashboard
- `backend/app`: API, models and seed data
- `docker-compose.yml`: optional PostgreSQL container

Customer shipment tracking, customer accounts, driver tools and online payments are intentionally postponed.

This is a local-development starter. Before production, configure a strong secret, HTTPS, secure cookies, rate limiting, backups, external image storage and a privacy/security review. Never commit `.env`.

## Quality checks

```powershell
cd backend; .\.venv\Scripts\python.exe -m pytest -q; .\.venv\Scripts\python.exe -m ruff check app tests
cd frontend; npm run lint; npm run build
```

## Production notes

- Set `ENVIRONMENT=production`: the backend refuses to start with placeholder secrets, a weak admin password, or `COOKIE_SECURE=false`.
- `FRONTEND_ORIGIN` is a comma-separated allow-list for CORS (e.g. `https://bettercargo.com`).
- Login (5/5 min per IP) and enquiries (10/10 min per IP) are rate-limited in-memory — use Redis if you run multiple instances.
- Migrations: Alembic is scaffolded (`backend/alembic/`). Generate the first revision with `alembic revision --autogenerate -m init` against your database, then use `alembic upgrade head` instead of relying on startup table creation.
