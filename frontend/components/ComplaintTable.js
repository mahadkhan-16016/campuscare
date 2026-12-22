"use client";
// ComplaintTable.js - the list of complaints as a table with pages
import Link from "next/link";
import { useState } from "react";
import { blockName } from "@/lib/constants";
import Badge from "./Badge";
import Button from "./Button";
import Countdown from "./Countdown";

export default function ComplaintTable({ complaints, user, onSupport, pageSize = 8 }) {
  const [page, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(complaints.length / pageSize));
  const current = Math.min(page, pages); // the list may become shorter after a filter
  const rows = complaints.slice((current - 1) * pageSize, current * pageSize);

  if (complaints.length === 0) return <p className="empty">No complaints found.</p>;

  return (
    <>
      <div className="table-responsive">
        <table className="ticket-table">
          <thead>
            <tr><th>Ref no</th><th>Request</th><th>Priority</th><th>Deadline</th><th>Status</th><th>Affected</th></tr>
          </thead>
          <tbody>
            {rows.map((item) => {
              const mine = user && item.createdBy === user.id;
              const supported = user && item.supporters.includes(user.id);
              return (
                <tr key={item._id}>
                  <td data-label="Ref no"><Link href={`/track/${item.trackingId}`} className="ref">{item.trackingId}</Link></td>
                  <td data-label="Request">
                    <Link href={`/track/${item.trackingId}`} className="title">{item.title}</Link>
                    <small>{blockName(item.block)}, {item.room} · {item.category}</small>
                  </td>
                  <td data-label="Priority"><Badge text={item.priority} /></td>
                  <td data-label="Deadline"><Countdown deadline={item.deadline} status={item.status} /></td>
                  <td data-label="Status"><Badge text={item.status} /></td>
                  <td data-label="Affected">
                    {user?.role === "student" && !mine && item.status !== "Resolved" ? (
                      <Button small color="outline-primary" disabled={supported}
                        text={`${supported ? "Supported" : "Me too"} (${item.supportCount})`} onClick={() => onSupport(item._id)} />
                    ) : (
                      <span>{item.supportCount + 1}</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <div className="pager">
          <Button small color="outline-secondary" text="Previous" disabled={current === 1} onClick={() => setPage(current - 1)} />
          <span>Page {current} of {pages}</span>
          <Button small color="outline-secondary" text="Next" disabled={current === pages} onClick={() => setPage(current + 1)} />
        </div>
      )}
    </>
  );
}
