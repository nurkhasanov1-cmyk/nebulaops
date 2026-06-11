import type { CommandCenterData, Incident, Summary, TelemetryPoint } from "./types";

const fallbackSummary: Summary = {
  generatedAt: new Date().toISOString(),
  fleetHealth: 96,
  riskScore: 18,
  throughput: 48200,
  activeModels: 7,
  mttrMinutes: 12,
  stack: ["React", "Fastify", "FastAPI", "Go", "Docker"]
};

const fallbackTelemetry: TelemetryPoint[] = [
  { minute: "09:00", ingest: 31000, risk: 21, latency: 42 },
  { minute: "09:05", ingest: 33600, risk: 24, latency: 45 },
  { minute: "09:10", ingest: 36100, risk: 18, latency: 39 },
  { minute: "09:15", ingest: 41500, risk: 17, latency: 37 },
  { minute: "09:20", ingest: 40200, risk: 19, latency: 41 },
  { minute: "09:25", ingest: 43800, risk: 14, latency: 35 },
  { minute: "09:30", ingest: 48200, risk: 18, latency: 38 }
];

const fallbackIncidents: Incident[] = [
  {
    id: "INC-2408",
    service: "edge-ingest",
    severity: "high",
    owner: "SRE",
    status: "mitigating",
    etaMinutes: 8,
    blastRadius: "2 regions"
  },
  {
    id: "INC-2409",
    service: "model-router",
    severity: "medium",
    owner: "ML Platform",
    status: "watching",
    etaMinutes: 16,
    blastRadius: "canary"
  }
];

async function fetchJson<T>(path: string, fallback: T): Promise<T> {
  try {
    const response = await fetch(path);
    if (!response.ok) {
      return fallback;
    }
    return (await response.json()) as T;
  } catch {
    return fallback;
  }
}

export async function loadCommandCenter(): Promise<CommandCenterData> {
  const [summary, telemetry, incidents] = await Promise.all([
    fetchJson<Summary>("/api/summary", fallbackSummary),
    fetchJson<TelemetryPoint[]>("/api/telemetry", fallbackTelemetry),
    fetchJson<Incident[]>("/api/incidents", fallbackIncidents)
  ]);

  return { summary, telemetry, incidents };
}
