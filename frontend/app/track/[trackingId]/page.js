"use client";
// track/[trackingId]/page.js - everything about one complaint
// [trackingId] is a dynamic route: /track/CC-DEMO22 gives trackingId = "CC-DEMO22"
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { getUser } from "@/lib/auth";
import { useAutoRefresh } from "@/lib/useAutoRefresh";
import { blockName } from "@/lib/constants";
import Badge from "@/components/Badge";
import Button from "@/components/Button";
import Comments from "@/components/Comments";
import Countdown from "@/components/Countdown";
import PhotoPicker from "@/components/PhotoPicker";
import StarRating from "@/components/StarRating";
import Timeline from "@/components/Timeline";

export default function TrackDetailPage() {
  const { trackingId } = useParams();
  const router = useRouter();
  const [complaint, setComplaint] = useState(null);
  const [user, setUser] = useState(null);
  const [team, setTeam] = useState([]); // technicians, for the admin
  const [technicianId, setTechnicianId] = useState("");
  const [afterPhoto, setAfterPhoto] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState("");

  function load(silent) {
    return apiRequest("GET", `/complaints/track/${trackingId}`, null, silent).then((data) => {
      setComplaint(data);
      setError("");
    });
  }

  useEffect(() => {
    const current = getUser();
    setUser(current);
    load(false).catch((err) => setError(err.message));
    if (current?.role === "admin") {
      apiRequest("GET", "/users", null, true)
        .then((users) => setTeam(users.filter((item) => item.role === "technician")))
        .catch(() => {});
    }
  }, [trackingId]);

  // live update: a new status or comment appears without reloading the page
  useAutoRefresh(() => load(true).catch(() => {}));

  // sends a change, then loads the complaint again
  function send(method, path, body) {
    setError("");
    return apiRequest(method, path, body)
      .then(() => load(true))
      .catch((err) => {
        setError(err.message);
        throw err;
      });
  }

  const ignore = () => {}; // the error is already shown by send()
  const changeStatus = (status, extra) => send("PUT", `/complaints/${complaint._id}/status`, { status, ...extra }).catch(ignore);

  function removeComplaint() {
    apiRequest("DELETE", `/complaints/${complaint._id}`)
      .then(() => router.push("/complaints"))
      .catch((err) => setError(err.message));
  }

  if (!complaint) {
    return (
      <div className="panel form-panel">
        {error ? <div className="alert alert-danger" role="alert">{error}</div> : <div className="skeleton" />}
        <Link href="/track">Track another complaint</Link>
      </div>
    );
  }

  const isOwner = user && complaint.createdBy === user.id;
  const isStaff = user?.role === "admin" || (user?.role === "technician" && complaint.technician === user.id);
  const canRate = isOwner && complaint.status === "Resolved" && !complaint.rating;
  const supported = user && complaint.supporters.includes(user.id);
  const canTalk = user && (isOwner || isStaff || supported);

  return (
    <>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <div className="row g-3">
        <div className="col-lg-8">
          <div className="panel">
            <p className="tracking-id">{complaint.trackingId}</p>
            <h1>{complaint.title}</h1>
            <p className="hint">{blockName(complaint.block)}, {complaint.room} · {complaint.category}</p>
            <p>{complaint.description}</p>
            <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
              <Badge text={complaint.status} />
              <Badge text={complaint.priority} />
              <Countdown deadline={complaint.deadline} status={complaint.status} />
              {user?.role === "student" && !isOwner && complaint.status !== "Resolved" && (
                <Button small color="outline-primary" disabled={supported} text={supported ? "Supported" : "Me too"}
                  onClick={() => send("PUT", `/complaints/${complaint._id}/support`).catch(ignore)} />
              )}
            </div>

            {(complaint.photo || complaint.afterPhoto) && (
              <div className="photos">
                {complaint.photo && <figure><img src={complaint.photo} alt="The problem" /><figcaption>Before</figcaption></figure>}
                {complaint.afterPhoto && <figure><img src={complaint.afterPhoto} alt="After the repair" /><figcaption>After</figcaption></figure>}
              </div>
            )}
            {!user && <p className="hint">Log in to see photos and comments.</p>}
          </div>

          {canTalk && complaint.comments && (
            <Comments comments={complaint.comments} user={user}
              onSend={(text) => send("POST", `/complaints/${complaint._id}/comments`, { text })} />
          )}
        </div>

        <div className="col-lg-4">
          <div className="panel">
            <h2>Progress</h2>
            <Timeline steps={complaint.timeline} />
            {complaint.status === "Resolved" && (canRate || complaint.rating) && (
              <div className="rating-box">
                <strong>{canRate ? "How was the repair?" : "Student rating"}</strong>
                <StarRating rating={complaint.rating}
                  onRate={canRate ? (rating) => send("PUT", `/complaints/${complaint._id}/rating`, { rating }).catch(ignore) : null} />
              </div>
            )}
          </div>

          {isStaff && (
            <div className="panel">
              <h2>Staff actions</h2>
              {complaint.status === "Submitted" && user.role === "admin" && (
                <>
                  <select className="form-select mb-2" aria-label="Choose a technician" value={technicianId}
                    onChange={(event) => setTechnicianId(event.target.value)}>
                    <option value="">Choose a technician...</option>
                    {team.map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}
                  </select>
                  <Button text="Assign" disabled={!technicianId} onClick={() => changeStatus("Assigned", { technicianId })} />
                  {team.length === 0 && <p className="hint mt-2">No technician yet. <Link href="/team">Add one on the Team page.</Link></p>}
                </>
              )}
              {complaint.status === "Assigned" && <Button text="Start work" onClick={() => changeStatus("In Progress")} />}
              {complaint.status === "In Progress" && (
                <>
                  <PhotoPicker label="Photo after the repair" photo={afterPhoto} onChange={setAfterPhoto} />
                  <Button color="success" text="Mark resolved" onClick={() => changeStatus("Resolved", { afterPhoto })} />
                </>
              )}
              {complaint.status === "Resolved" && <p className="hint">This job is finished.</p>}

              {user.role === "admin" && (
                <div className="mt-3 pt-3 border-top">
                  {confirmDelete ? (
                    <div className="d-flex gap-2">
                      <Button small color="danger" text="Yes, delete" onClick={removeComplaint} />
                      <Button small color="outline-secondary" text="No" onClick={() => setConfirmDelete(false)} />
                    </div>
                  ) : (
                    <Button small color="outline-danger" text="Delete complaint" onClick={() => setConfirmDelete(true)} />
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
