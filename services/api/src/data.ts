export type TelemetryPoint = {
  minute: string;
  ingest: number;
  risk: number;
  latency: number;
};

export type Incident = {
  id: string;
  service: string;
  severity: "critical" | "high" | "medium";
  owner: string;
  status: string;
  etaMinutes: number;
  blastRadius: string;
};

export const telemetry: TelemetryPoint[] = [
  { minute: "09:00", ingest: 31000, risk: 21, latency: 42 },
  { minute: "09:05", ingest: 33600, risk: 24, latency: 45 },
  { minute: "09:10", ingest: 36100, risk: 18, latency: 39 },
  { minute: "09:15", ingest: 41500, risk: 17, latency: 37 },
  { minute: "09:20", ingest: 40200, risk: 19, latency: 41 },
  { minute: "09:25", ingest: 43800, risk: 14, latency: 35 },
  { minute: "09:30", ingest: 48200, risk: 18, latency: 38 }
];

export const incidents: Incident[] = [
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
  },
  {
    id: "INC-2410",
    service: "feature-store",
    severity: "critical",
    owner: "Data Platform",
    status: "isolated",
    etaMinutes: 5,
    blastRadius: "premium tier"
  }
];
