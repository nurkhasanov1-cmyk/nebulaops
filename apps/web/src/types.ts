export type Summary = {
  generatedAt: string;
  fleetHealth: number;
  riskScore: number;
  throughput: number;
  activeModels: number;
  mttrMinutes: number;
  stack: string[];
};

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

export type CommandCenterData = {
  summary: Summary;
  telemetry: TelemetryPoint[];
  incidents: Incident[];
};
