import cors from "@fastify/cors";
import Fastify from "fastify";
import { z } from "zod";
import { incidents, telemetry } from "./data.js";

const scoreSchema = z.object({
  cpu: z.number().min(0).max(100),
  memory: z.number().min(0).max(100),
  latencyMs: z.number().min(0),
  failedJobs: z.number().int().min(0)
});

type WorkerEvent = {
  node: string;
  load: number;
  latencyMs: number;
  risk: number;
  ts: string;
  tags?: string[];
};

const workerEvents: WorkerEvent[] = [];

function localScore(input: z.infer<typeof scoreSchema>) {
  const latencyPressure = Math.min(input.latencyMs / 1000, 1);
  const failurePressure = Math.min(input.failedJobs / 20, 1);
  const score = input.cpu * 0.24 + input.memory * 0.2 + latencyPressure * 35 + failurePressure * 21;

  return {
    model: "gateway-rule-engine",
    score: Math.round(Math.min(score, 100)),
    confidence: 0.82,
    explanation: "Weighted signal pressure from CPU, memory, latency, and failed jobs."
  };
}

async function remoteScore(input: z.infer<typeof scoreSchema>) {
  const mlUrl = process.env.ML_URL;
  if (!mlUrl) {
    return localScore(input);
  }

  try {
    const response = await fetch(`${mlUrl}/score`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
      signal: AbortSignal.timeout(1200)
    });

    if (!response.ok) {
      return localScore(input);
    }

    return (await response.json()) as ReturnType<typeof localScore>;
  } catch {
    return localScore(input);
  }
}

export function buildApp() {
  const app = Fastify({ logger: true });

  app.register(cors, {
    origin: true
  });

  app.get("/health", async () => ({
    status: "ok",
    service: "nebulaops-api",
    time: new Date().toISOString()
  }));

  app.get("/api/summary", async () => ({
    generatedAt: new Date().toISOString(),
    fleetHealth: 96,
    riskScore: 18,
    throughput: telemetry[telemetry.length - 1]?.ingest ?? 0,
    activeModels: 7,
    mttrMinutes: 12,
    stack: ["React", "Fastify", "FastAPI", "Go", "Docker"]
  }));

  app.get("/api/telemetry", async () => telemetry);
  app.get("/api/incidents", async () => incidents);
  app.get("/api/events", async () => workerEvents.slice(-25).reverse());

  app.post("/api/events", async (request, reply) => {
    const event = request.body as WorkerEvent;
    workerEvents.push({
      ...event,
      ts: event.ts ?? new Date().toISOString()
    });

    if (workerEvents.length > 200) {
      workerEvents.splice(0, workerEvents.length - 200);
    }

    return reply.code(202).send({
      accepted: true,
      retained: workerEvents.length
    });
  });

  app.post("/api/score", async (request, reply) => {
    const parsed = scoreSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({
        error: "invalid_signal",
        details: parsed.error.flatten()
      });
    }

    return remoteScore(parsed.data);
  });

  return app;
}

const shouldStart = process.argv[1] ? /index\.(ts|js)$/.test(process.argv[1]) : false;

if (shouldStart) {
  const port = Number(process.env.PORT ?? 8080);
  const app = buildApp();

  app.listen({ port, host: "0.0.0.0" }).catch((error) => {
    app.log.error(error);
    process.exit(1);
  });
}
