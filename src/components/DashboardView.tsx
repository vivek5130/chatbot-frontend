import { useEffect, useState } from "react";
import { Activity, ArrowDownToLine, ArrowUpFromLine, Gauge } from "lucide-react";
import { getMetrics } from "../lib/chatApi";
import type { Metrics } from "../types/chat";

/** Show real generation usage and latency for the last fourteen days. */
export function DashboardView() {
  const [data, setData] = useState<Metrics | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { void getMetrics().then(setData).catch((e: Error) => setError(e.message)); }, []);
  if (error) return <section className="tool-view"><div className="error-banner">Could not load metrics: {error}</div></section>;
  if (!data) return <section className="tool-view">Loading usage metrics…</section>;
  const max = Math.max(1, ...data.daily.map(day => day.input_tokens + day.output_tokens));
  return <section className="tool-view"><div className="view-heading"><div><div className="view-eyebrow">OPERATIONS</div><h1>Usage at a glance</h1><p>Model call totals from the last 14 days. Token counts reflect provider-reported usage when available.</p></div><span className="range-pill">Last 14 days</span></div><div className="metric-grid"><Metric icon={<Activity/>} label="Model calls" value={data.calls.toLocaleString()}/><Metric icon={<ArrowDownToLine/>} label="Input tokens" value={data.input_tokens.toLocaleString()}/><Metric icon={<ArrowUpFromLine/>} label="Output tokens" value={data.output_tokens.toLocaleString()}/><Metric icon={<Gauge/>} label="Avg. model latency" value={`${data.avg_latency_ms.toLocaleString()} ms`}/></div><article className="chart-card"><div className="chart-title"><div><strong>Token volume</strong><span>Daily input and output tokens</span></div><div className="chart-legend"><i/> Input <i/> Output</div></div><div className="bar-chart">{data.daily.map(day => <div className="bar-group" key={day.date} title={`${day.date}: ${day.input_tokens} input, ${day.output_tokens} output; avg latency ${day.avg_latency_ms} ms`}><div className="bar-pair"><i className="bar-input" style={{height:`${Math.max(3,day.input_tokens/max*130)}px`}}/><i className="bar-output" style={{height:`${Math.max(3,day.output_tokens/max*130)}px`}}/></div><small>{day.date.slice(5)}</small></div>)}{!data.daily.length && <div className="empty-card">No model calls in this period yet.</div>}</div></article><div className="metric-note">Average tokens per call: <strong>{data.avg_tokens_per_call.toLocaleString()}</strong>. Latency shown is Gemini generation time; retrieval and total HTTP request time are logged separately by the API.</div></section>;
}
function Metric({icon,label,value}:{icon:React.ReactNode;label:string;value:string}) { return <article className="metric-card"><div className="metric-icon">{icon}</div><span>{label}</span><strong>{value}</strong></article>; }
