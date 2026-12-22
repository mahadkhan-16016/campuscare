"use client";
// analytics/page.js - charts made with plain CSS, and a CSV report
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { getUser } from "@/lib/auth";
import { useAutoRefresh } from "@/lib/useAutoRefresh";
import { blockName } from "@/lib/constants";
import Button from "@/components/Button";
import StatCard from "@/components/StatCard";

const STATUS_COLORS = { Submitted: "#94a3b8", Assigned: "#6366f1", "In Progress": "#0ea5e9", Resolved: "#10b981" };

// a list of horizontal bars, the longest bar is the biggest number
function Bars({ title, data, name = (key) => key }) {
  const max = Math.max(1, ...Object.values(data));
  return (
    <section className="panel h-100">
      <h2>{title}</h2>
      {Object.entries(data).sort((a, b) => b[1] - a[1]).map(([key, value]) => (
        <div className="bar-row" key={key}>
          <span>{name(key)}</span>
          <div className="bar"><i style={{ width: `${(value / max) * 100}%` }} /></div>
          <b>{value}</b>
        </div>
      ))}
    </section>
  );
}

// a circle split by status (CSS conic-gradient)
function Donut({ data, total }) {
  let start = 0;
  const parts = Object.entries(STATUS_COLORS).map(([status, color]) => {
    const end = start + ((data[status] || 0) / Math.max(total, 1)) * 360;
    const part = `${color} ${start}deg ${end}deg`;
    start = end;
    return part;
  });
  return (
    <section className="panel h-100">
      <h2>Status</h2>
      <div className="donut-wrap">
        <div className="donut" style={{ background: `conic-gradient(${parts.join(", ")})` }}><span>{total}<small>total</small></span></div>
        <ul>
          {Object.entries(STATUS_COLORS).map(([status, color]) => (
            <li key={status}><i style={{ background: color }} />{status} <b>{data[status] || 0}</b></li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const router = useRouter();

  const load = (silent) => apiRequest("GET", "/complaints/analytics", null, silent).then(setData);

  useEffect(() => {
    if (getUser()?.role !== "admin") {
      router.push("/login");
      return;
    }
    load(false).catch((err) => setError(err.message));
  }, [router]);

  useAutoRefresh(() => load(true).catch(() => {}), 15);

  // makes a CSV file in the browser; Excel can open it
  function downloadReport() {
    apiRequest("GET", "/complaints").then((list) => {
      // quotes are doubled, and a leading = + - @ is made harmless for Excel
      const cell = (value) => `"${String(value ?? "").replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
      const head = ["Tracking ID", "Title", "Building", "Room", "Category", "Priority", "Status", "Technician", "Created", "Resolved", "Rating"];
      const rows = list.map((c) => [c.trackingId, c.title, blockName(c.block), c.room, c.category, c.priority, c.status, c.assignedTo, c.createdAt, c.resolvedAt, c.rating]);
      const csv = [head, ...rows].map((row) => row.map(cell).join(",")).join("\n");
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
      link.download = "campuscare-report.csv";
      link.click();
      URL.revokeObjectURL(link.href);
    }).catch((err) => setError(err.message));
  }

  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!data) return <div className="skeleton" />;
  const max = Math.max(1, ...data.days.map((d) => Math.max(d.created, d.resolved)));

  return (
    <>
      <div className="panel-head">
        <h1>Analytics</h1>
        <div className="d-flex gap-2 no-print">
          <Button text="Download CSV" onClick={downloadReport} />
          <Button color="outline-secondary" text="Print / PDF" onClick={() => window.print()} />
        </div>
      </div>

      <div className="row g-3 mb-3">
        <StatCard icon="clipboard" label="Total complaints" value={data.total} />
        <StatCard icon="clock" label="Average hours to fix" value={Math.round(data.averageHours)} tone="blue" />
        <StatCard icon="check" label="Fixed on time (%)" value={data.onTimePercent ?? 0} tone="green" />
        <StatCard icon="spark" label={`Average rating: ${data.averageRating || "none"}`} value={Math.round(data.averageRating)} tone="amber" />
      </div>

      <div className="row g-3">
        <div className="col-lg-5"><Donut data={data.byStatus} total={data.total} /></div>
        <div className="col-lg-7">
          <section className="panel h-100">
            <h2>Last 7 days</h2>
            <div className="columns">
              {data.days.map((d) => (
                <div key={d.date}>
                  <div className="pair">
                    <i className="new" style={{ height: `${(d.created / max) * 100}%` }} title={`${d.created} new`} />
                    <i className="done" style={{ height: `${(d.resolved / max) * 100}%` }} title={`${d.resolved} resolved`} />
                  </div>
                  <small>{d.date.slice(5)}</small>
                </div>
              ))}
            </div>
            <p className="legend"><i className="new" /> New <i className="done" /> Resolved</p>
          </section>
        </div>
        <div className="col-lg-6"><Bars title="By category" data={data.byCategory} /></div>
        <div className="col-lg-6"><Bars title="By building" data={data.byBlock} name={blockName} /></div>
        {data.workers.length > 0 && (
          <div className="col-12">
            <section className="panel">
              <h2>Technicians</h2>
              <table className="ticket-table">
                <thead><tr><th>Name</th><th>Open jobs</th><th>Resolved</th></tr></thead>
                <tbody>
                  {data.workers.map((w) => (
                    <tr key={w.name}><td data-label="Name">{w.name}</td><td data-label="Open">{w.open}</td><td data-label="Resolved">{w.resolved}</td></tr>
                  ))}
                </tbody>
              </table>
            </section>
          </div>
        )}
      </div>
    </>
  );
}
