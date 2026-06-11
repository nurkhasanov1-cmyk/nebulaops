# NebulaOps

NebulaOps is a polyglot operations command center for monitoring service health, incident risk, telemetry throughput, and model scoring across an operational fleet.

The platform combines a React dashboard, a Fastify API gateway, a FastAPI scoring service, and a Go telemetry worker. Docker Compose runs the whole stack.

## Stack

- Web: React, TypeScript, Vite, Recharts, Lucide
- API: Node.js, Fastify, TypeScript, Zod
- ML service: Python, FastAPI, Pydantic, NumPy
- Worker: Go, structured telemetry generator
- Platform: Docker Compose, GitHub Actions, OpenAPI

## Quick Start

```bash
docker compose up --build
```

Open:

- Web dashboard: http://localhost:5173
- API health: http://localhost:8080/health
- ML health: http://localhost:8090/health

## Local Development

Install Node dependencies:

```bash
npm install
```

Run the API:

```bash
npm run dev:api
```

Run the web app:

```bash
npm run dev:web
```

Run Python service:

```bash
cd services/ml
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -e ".[dev]"
uvicorn app.main:app --reload --port 8090
```

Run Go worker:

```bash
cd services/worker
go run ./cmd/worker
```

## Repository Map

```text
apps/web              React command center
services/api          Fastify API gateway
services/ml           FastAPI anomaly scoring service
services/worker       Go telemetry worker
openapi               Public API contract
docs                  Architecture notes
.github/workflows     CI pipeline
```

## Useful Commands

```bash
npm run build
npm test
docker compose up --build
```

Python:

```bash
cd services/ml
pytest
```

Go:

```bash
cd services/worker
go test ./...
```
