# Architecture

NebulaOps uses a small but realistic service split.

```mermaid
flowchart LR
  web["React dashboard"] --> api["Fastify API gateway"]
  api --> ml["FastAPI scoring service"]
  worker["Go telemetry worker"] --> api
  api --> web
```

## Web

The web application is a Vite React dashboard. It reads summary, telemetry, and incident data from the API and renders an operational command center.

## API

The API gateway owns the public contract. It validates scoring input with Zod, exposes operational read models, accepts worker events, and optionally calls the Python scoring service.

## ML Service

The ML service exposes a deterministic scoring endpoint. It is intentionally lightweight, but the boundary is ready for replacing the formula with a trained model.

## Worker

The Go worker emits structured telemetry at a fixed interval and posts events to the API. The worker can be expanded into queue consumption or edge-agent collection.

## Extension Points

- Add Postgres for incident persistence.
- Add Redis or NATS for event buffering.
- Add OpenTelemetry tracing across all services.
- Replace the scoring formula with a trained model artifact.
- Add OAuth or service-to-service tokens.
