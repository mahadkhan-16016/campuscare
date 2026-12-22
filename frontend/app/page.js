"use client";
// page.js - the dashboard (home page)
import Link from "next/link";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { getUser } from "@/lib/auth";
import { useAutoRefresh } from "@/lib/useAutoRefresh";
import BuildingCards from "@/components/BuildingCards";
import Clock from "@/components/Clock";
import ComplaintTable from "@/components/ComplaintTable";
import Icon from "@/components/Icon";
import StatCard from "@/components/StatCard";

export default function DashboardPage() {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [error, setError] = useState("");

  function load(silent) {
    return Promise.all([
      apiRequest("GET", "/complaints/stats", null, silent),
      apiRequest("GET", "/complaints", null, silent),
    ]).then(([newStats, list]) => {
      setStats(newStats);
      setComplaints(list);
      setError("");
    });
  }

  // runs one time, when the page opens
  useEffect(() => {
    setUser(getUser());
    load(false).catch((err) => setError(err.message));
  }, []);

  // live update: ask for new data every 5 seconds
  useAutoRefresh(() => load(true).catch(() => {}));

  function handleSupport(id) {
    apiRequest("PUT", `/complaints/${id}/support`)
      .then((updated) => setComplaints((old) => old.map((item) => (item._id === id ? updated : item))))
      .catch((err) => setError(err.message));
  }

  const urgent = complaints.filter((item) => item.status !== "Resolved" && (item.escalated || item.priority === "High")).slice(0, 4);
  const mine = user?.role === "student" ? complaints.filter((item) => item.createdBy === user.id) : [];
  const recent = mine.length ? mine : complaints;

  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow">Air University Kharian Campus</p>
          <h1>{user ? `Welcome back, ${user.name.split(" ")[0]}` : "See it. Report it. Track the fix."}</h1>
          <p>Every campus problem gets a priority, a deadline and a tracking ID.</p>
          {!user && <Link href="/login" className="btn btn-light mt-3">Log in to report a problem</Link>}
          {user?.role === "student" && <Link href="/new" className="btn btn-light mt-3">Report a problem</Link>}
        </div>
        <Clock />
      </section>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {!stats && !error && <div className="row g-3 mb-4">{[1, 2, 3, 4].map((i) => <div className="col-6 col-xl-3" key={i}><div className="skeleton" /></div>)}</div>}

      {stats && (
        <>
          <div className="row g-3 mb-4">
            <StatCard icon="clipboard" label="Total complaints" value={stats.total} />
            <StatCard icon="clock" label="Pending" value={stats.Submitted + stats.Assigned} tone="amber" />
            <StatCard icon="spin" label="In progress" value={stats["In Progress"]} tone="blue" />
            <StatCard icon="check" label="Resolved" value={stats.Resolved} tone="green" />
          </div>

          <div className="row g-3 mb-4">
            <div className="col-xl-8">
              <section className="panel h-100">
                <h2>Campus buildings</h2>
                <BuildingCards openByBlock={stats.openByBlock} />
              </section>
            </div>
            <div className="col-xl-4">
              <section className="panel h-100">
                <h2><Icon name="alert" /> Urgent actions</h2>
                <p className="hint">{stats.overdue} overdue right now</p>
                {urgent.length === 0 && <p className="hint">Nothing urgent. Good work.</p>}
                {urgent.map((item) => (
                  <Link key={item._id} href={`/track/${item.trackingId}`} className={`urgent ${item.escalated ? "late" : ""}`}>
                    <strong>{item.title}</strong>
                    <span>{item.escalated ? "Deadline missed" : "High priority"} · {item.trackingId}</span>
                  </Link>
                ))}
              </section>
            </div>
          </div>
        </>
      )}

      <section className="panel">
        <div className="panel-head">
          <h2>{mine.length ? "My recent complaints" : "Recent requests"}</h2>
          <Link href="/complaints">View all</Link>
        </div>
        <ComplaintTable complaints={recent.slice(0, 5)} user={user} onSupport={handleSupport} />
      </section>
    </>
  );
}
