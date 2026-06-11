import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  BrainCircuit,
  Cpu,
  GitBranch,
  RefreshCw,
  Server,
  ShieldCheck
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { loadCommandCenter } from "./api";
import type { CommandCenterData, Incident } from "./types";

function numberFormat(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

function severityClass(incident: Incident) {
  return `severity ${incident.severity}`;
}

export default function App() {
  const [data, setData] = useState<CommandCenterData | null>(null);
  const [loading, setLoading] = useState(true);

  async function refresh() {
    setLoading(true);
    const nextData = await loadCommandCenter();
    setData(nextData);
    setLoading(false);
  }

  useEffect(() => {
    void refresh();
  }, []);

  const latest = useMemo(() => {
    return data?.telemetry[data.telemetry.length - 1];
  }, [data]);

  if (!data) {
    return (
      <main className="shell loading">
        <Activity className="spin" size={28} />
        <span>Loading command center</span>
      </main>
    );
  }

  return (
    <main className="shell">
      <aside className="sidebar" aria-label="Main navigation">
        <div className="brand">
          <div className="brand-mark">N</div>
          <div>
            <strong>NebulaOps</strong>
            <span>Command Center</span>
          </div>
        </div>
        <nav>
          <a className="active" href="#overview">
            <Activity size={18} />
            Overview
          </a>
          <a href="#models">
            <BrainCircuit size={18} />
            Models
          </a>
          <a href="#fleet">
            <Server size={18} />
            Fleet
          </a>
          <a href="#delivery">
            <GitBranch size={18} />
            Delivery
          </a>
        </nav>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">Live operations mesh</p>
            <h1>Autonomous reliability console</h1>
          </div>
          <button className="icon-button" onClick={refresh} disabled={loading} aria-label="Refresh data" title="Refresh data">
            <RefreshCw className={loading ? "spin" : ""} size={18} />
          </button>
        </header>

        <section className="kpi-grid" id="overview">
          <article className="kpi">
            <ShieldCheck size={22} />
            <span>Fleet health</span>
            <strong>{data.summary.fleetHealth}%</strong>
          </article>
          <article className="kpi">
            <AlertTriangle size={22} />
            <span>Risk score</span>
            <strong>{data.summary.riskScore}</strong>
          </article>
          <article className="kpi">
            <Activity size={22} />
            <span>Events/min</span>
            <strong>{numberFormat(data.summary.throughput)}</strong>
          </article>
          <article className="kpi">
            <BrainCircuit size={22} />
            <span>Active models</span>
            <strong>{data.summary.activeModels}</strong>
          </article>
        </section>

        <section className="content-grid">
          <article className="panel chart-panel">
            <div className="panel-header">
              <div>
                <h2>Signal throughput</h2>
                <p>API gateway and worker telemetry over the last window.</p>
              </div>
              <span>{latest ? `${latest.latency} ms p95` : "No latency"}</span>
            </div>
            <div className="chart">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.telemetry}>
                  <defs>
                    <linearGradient id="ingest" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#0f766e" stopOpacity={0.45} />
                      <stop offset="100%" stopColor="#0f766e" stopOpacity={0.04} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#d7dee8" />
                  <XAxis dataKey="minute" stroke="#667085" />
                  <YAxis stroke="#667085" />
                  <Tooltip />
                  <Area type="monotone" dataKey="ingest" stroke="#0f766e" fill="url(#ingest)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </article>

          <article className="panel">
            <div className="panel-header compact">
              <div>
                <h2>Risk gradient</h2>
                <p>Scoring pressure by window.</p>
              </div>
            </div>
            <div className="chart small">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.telemetry}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#d7dee8" />
                  <XAxis dataKey="minute" stroke="#667085" />
                  <YAxis stroke="#667085" />
                  <Tooltip />
                  <Bar dataKey="risk" fill="#b42318" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </article>

          <article className="panel incident-panel">
            <div className="panel-header">
              <div>
                <h2>Active incidents</h2>
                <p>Prioritized by severity, owner, and blast radius.</p>
              </div>
              <span>{data.summary.mttrMinutes} min MTTR</span>
            </div>
            <div className="incident-list">
              {data.incidents.map((incident) => (
                <div className="incident" key={incident.id}>
                  <div>
                    <span className={severityClass(incident)}>{incident.severity}</span>
                    <strong>{incident.service}</strong>
                    <small>{incident.id}</small>
                  </div>
                  <div>
                    <span>{incident.owner}</span>
                    <small>{incident.status}</small>
                  </div>
                  <div>
                    <span>{incident.blastRadius}</span>
                    <small>{incident.etaMinutes} min ETA</small>
                  </div>
                </div>
              ))}
            </div>
          </article>

          <article className="panel stack-panel" id="models">
            <div className="panel-header compact">
              <div>
                <h2>Runtime stack</h2>
                <p>Polyglot services linked by a single contract.</p>
              </div>
            </div>
            <div className="stack-list">
              {data.summary.stack.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
            <div className="model-card">
              <Cpu size={26} />
              <div>
                <strong>Signal scorer</strong>
                <span>FastAPI model boundary ready for trained artifacts.</span>
              </div>
            </div>
          </article>
        </section>
      </section>
    </main>
  );
}
