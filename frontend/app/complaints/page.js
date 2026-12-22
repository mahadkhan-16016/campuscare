"use client";
// complaints/page.js - all complaints with search, filters and pages
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { getUser } from "@/lib/auth";
import { useAutoRefresh } from "@/lib/useAutoRefresh";
import { BLOCKS, STATUSES, blockName } from "@/lib/constants";
import ComplaintTable from "@/components/ComplaintTable";

function ComplaintList() {
  const params = useSearchParams(); // /complaints?search=fan&block=A
  const [user, setUser] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [status, setStatus] = useState("");
  const [block, setBlock] = useState("");
  const [priority, setPriority] = useState("");
  const [search, setSearch] = useState("");
  const [onlyMine, setOnlyMine] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setUser(getUser());
  }, []);

  // the top search bar and the building cards send values in the address
  useEffect(() => {
    setSearch(params.get("search") || "");
    setBlock(params.get("block") || "");
  }, [params]);

  const query = new URLSearchParams({ block, search }).toString();

  useEffect(() => {
    let isLatest = true; // ignore an old answer that arrives late
    const timer = setTimeout(() => {
      apiRequest("GET", `/complaints?${query}`)
        .then((data) => {
          if (!isLatest) return;
          setComplaints(data);
          setError("");
        })
        .catch((err) => isLatest && setError(err.message))
        .finally(() => isLatest && setLoading(false));
    }, 300); // wait 300ms, so we do not send a request for every letter

    return () => {
      isLatest = false;
      clearTimeout(timer);
    };
  }, [query]);

  useAutoRefresh(() => {
    apiRequest("GET", `/complaints?${query}`, null, true).then(setComplaints).catch(() => {});
  });

  function handleSupport(id) {
    apiRequest("PUT", `/complaints/${id}/support`)
      .then((updated) => setComplaints((old) => old.map((item) => (item._id === id ? updated : item))))
      .catch((err) => setError(err.message));
  }

  // status, priority and "mine" are filtered here in the browser
  const base = complaints.filter((item) => (!priority || item.priority === priority) && (!onlyMine || item.createdBy === user?.id));
  const shown = base.filter((item) => !status || item.status === status);

  return (
    <>
      <h1>Complaints</h1>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      <section className="panel">
        <div className="tabs" role="tablist">
          {["", ...STATUSES].map((item) => (
            <button key={item} className={status === item ? "active" : ""} onClick={() => setStatus(item)}>
              {item || "All"} <span>{item ? base.filter((c) => c.status === item).length : base.length}</span>
            </button>
          ))}
        </div>

        <div className="filters">
          <input className="form-control" aria-label="Filter by title or ID" placeholder="Title or tracking ID"
            value={search} onChange={(event) => setSearch(event.target.value)} />
          <select className="form-select" aria-label="Filter by building" value={block} onChange={(event) => setBlock(event.target.value)}>
            <option value="">All buildings</option>
            {BLOCKS.map((item) => <option key={item} value={item}>{blockName(item)}</option>)}
          </select>
          <select className="form-select" aria-label="Filter by priority" value={priority} onChange={(event) => setPriority(event.target.value)}>
            <option value="">All priorities</option>
            {["High", "Medium", "Low"].map((item) => <option key={item}>{item}</option>)}
          </select>
          {user?.role === "student" && (
            <label className="form-check mine">
              <input type="checkbox" className="form-check-input" checked={onlyMine} onChange={(event) => setOnlyMine(event.target.checked)} />
              My complaints
            </label>
          )}
        </div>

        {loading ? <div className="skeleton" /> : <ComplaintTable complaints={shown} user={user} onSupport={handleSupport} />}
      </section>
    </>
  );
}

// useSearchParams needs a Suspense boundary in Next.js
export default function ComplaintsPage() {
  return (
    <Suspense fallback={<div className="skeleton" />}>
      <ComplaintList />
    </Suspense>
  );
}
