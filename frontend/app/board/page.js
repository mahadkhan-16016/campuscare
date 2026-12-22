"use client";
// board/page.js - Kanban board: drag a card to the next column (HTML5 drag and drop)
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { getUser } from "@/lib/auth";
import { useAutoRefresh } from "@/lib/useAutoRefresh";
import { STATUSES, blockName } from "@/lib/constants";
import Badge from "@/components/Badge";
import Countdown from "@/components/Countdown";

const NEXT = { Submitted: "Assigned", Assigned: "In Progress", "In Progress": "Resolved" };

export default function BoardPage() {
  const [user, setUser] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [team, setTeam] = useState([]);
  const [dragged, setDragged] = useState(null); // the card being moved
  const [waiting, setWaiting] = useState(null); // a card that needs a technician
  const [error, setError] = useState("");
  const router = useRouter();

  const load = (silent) => apiRequest("GET", "/complaints", null, silent).then(setComplaints);

  useEffect(() => {
    const current = getUser();
    if (!current || current.role === "student") {
      router.push("/login");
      return;
    }
    setUser(current);
    load(false).catch((err) => setError(err.message));
    if (current.role === "admin") {
      apiRequest("GET", "/users", null, true)
        .then((users) => setTeam(users.filter((item) => item.role === "technician")))
        .catch(() => {});
    }
  }, [router]);

  useAutoRefresh(() => load(true).catch(() => {}));

  function change(item, status, technicianId) {
    setError("");
    apiRequest("PUT", `/complaints/${item._id}/status`, { status, technicianId })
      .then((updated) => setComplaints((old) => old.map((c) => (c._id === updated._id ? updated : c))))
      .catch((err) => setError(err.message))
      .finally(() => setWaiting(null));
  }

  // moves a card one step forward
  function move(item, status) {
    if (NEXT[item.status] !== status) return setError(`A ${item.status} job cannot jump to ${status}`);
    if (status === "Assigned") {
      if (user.role !== "admin") return setError("Only an admin can assign work");
      return setWaiting(item); // ask for the technician first
    }
    change(item, status);
  }

  if (!user) return null;
  // a technician sees only the jobs that were given to him
  const mine = user.role === "admin" ? complaints : complaints.filter((item) => item.technician === user.id);

  return (
    <>
      <h1>Work board</h1>
      <p className="hint">Drag a card to the next column, or use its button. {user.role === "technician" && "These are your jobs."}</p>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      {waiting && (
        <div className="panel assign-bar">
          <strong>Who will do &quot;{waiting.title}&quot;?</strong>
          {team.map((worker) => (
            <button key={worker._id} className="chip" onClick={() => change(waiting, "Assigned", worker._id)}>{worker.name}</button>
          ))}
          {team.length === 0 && <Link href="/team">Add a technician first</Link>}
          <button className="btn btn-link btn-sm" onClick={() => setWaiting(null)}>Cancel</button>
        </div>
      )}

      <div className="board">
        {STATUSES.map((status) => {
          const cards = mine.filter((item) => item.status === status);
          return (
            <section key={status} className={`column ${dragged && NEXT[dragged.status] === status ? "can-drop" : ""}`}
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => dragged && dragged.status !== status && move(dragged, status)}>
              <h2>{status} <span>{cards.length}</span></h2>
              {cards.map((item) => (
                <article key={item._id} className={`card-job edge-${item.priority}`} draggable={status !== "Resolved"}
                  onDragStart={() => setDragged(item)} onDragEnd={() => setDragged(null)}>
                  <Link href={`/track/${item.trackingId}`}>{item.title}</Link>
                  <small>{blockName(item.block)}, {item.room}</small>
                  <div><Badge text={item.priority} /> <Countdown deadline={item.deadline} status={item.status} /></div>
                  {item.assignedTo && <small>👷 {item.assignedTo}</small>}
                  {NEXT[status] && (status !== "Submitted" || user.role === "admin") && (
                    <button className="chip" onClick={() => move(item, NEXT[status])}>Move to {NEXT[status]} →</button>
                  )}
                </article>
              ))}
            </section>
          );
        })}
      </div>
    </>
  );
}
