import { useEffect, useState } from "react";
import { Activity, ArrowDownToLine, ArrowUpFromLine, Gauge, Info } from "lucide-react";
import { getMetrics } from "../lib/chatApi";
import type { Metrics } from "../types/chat";

/** Show model usage and latency from the last fourteen days. */
export function DashboardView() {
  const [data, setData] = useState<Metrics | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    void getMetrics().then(setData).catch((caught: Error) => setError(caught.message));
  }, []);

  if (error) return <section className="tool-view"><div className="error-banner" role="alert">Could not load usage data: {error}</div></section>;
  if (!data) return <section className="tool-view"><p className="inline-loading">Loading usage data…</p></section>;

  const max = Math.max(1, ...data.daily.map((day) => day.input_tokens + day.output_tokens));
  return (
    <section className="tool-view">
      <div className="view-heading">
        <div><h1>Usage overview</h1><p>Model activity from the last 14 days.</p></div>
        <span className="range-pill">Last 14 days</span>
      </div>
      <div className="metric-grid">
        <Metric icon={<Activity />} label="Model calls" value={data.calls.toLocaleString()} help="Number of recorded Gemini generation calls." />
        <Metric icon={<ArrowDownToLine />} label="Input tokens" value={data.input_tokens.toLocaleString()} help="Tokens sent to Gemini across recorded calls." />
        <Metric icon={<ArrowUpFromLine />} label="Output tokens" value={data.output_tokens.toLocaleString()} help="Tokens returned by Gemini across recorded calls." />
        <Metric icon={<Gauge />} label="Average model latency" value={`${data.avg_latency_ms.toLocaleString()} ms`} help="Average Gemini generation time. It excludes retrieval and database work." />
      </div>
      <article className="chart-card">
        <div className="chart-title">
          <div><h2>Token usage</h2><p>Daily input and output totals</p></div>
          <div className="chart-legend"><span><i className="legend-input" /> Input</span><span><i className="legend-output" /> Output</span></div>
        </div>
        {data.daily.length ? (
          <div className="bar-chart" role="img" aria-label="Daily input and output token totals">
            {data.daily.map((day) => (
              <div className="bar-group" key={day.date} title={`${day.date}: ${day.input_tokens.toLocaleString()} input tokens, ${day.output_tokens.toLocaleString()} output tokens; average latency ${day.avg_latency_ms} ms`}>
                <div className="bar-pair">
                  <i className="bar-input" style={{ height: `${Math.max(4, day.input_tokens / max * 150)}px` }} />
                  <i className="bar-output" style={{ height: `${Math.max(4, day.output_tokens / max * 150)}px` }} />
                </div>
                <small>{day.date.slice(5)}</small>
              </div>
            ))}
          </div>
        ) : <div className="empty-card">No model calls recorded in this period.</div>}
      </article>
      <p className="metric-note"><Info size={16} /> Average tokens per call: <strong>{data.avg_tokens_per_call.toLocaleString()}</strong>. Total request, retrieval, and database timings are shown with each chat response.</p>
    </section>
  );
}

function Metric({ icon, label, value, help }: { icon: React.ReactNode; label: string; value: string; help: string }) {
  return <article className="metric-card"><div className="metric-card-top"><span>{label}</span><span className="help-tip" tabIndex={0} title={help} aria-label={help}><Info size={16} /></span></div><div className="metric-value-row"><div className="metric-icon">{icon}</div><strong>{value}</strong></div></article>;
}
