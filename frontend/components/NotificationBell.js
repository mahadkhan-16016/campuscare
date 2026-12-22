"use client";
// NotificationBell.js - new messages arrive by themselves every 8 seconds
import Link from "next/link";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { useAutoRefresh } from "@/lib/useAutoRefresh";
import Icon from "./Icon";

export default function NotificationBell() {
  const [data, setData] = useState({ items: [], unread: 0 });
  const [open, setOpen] = useState(false);

  function load() {
    apiRequest("GET", "/notifications", null, true).then(setData).catch(() => {});
  }

  useEffect(load, []);
  useAutoRefresh(load, 8);

  function toggle() {
    setOpen(!open);
    if (!open && data.unread) {
      apiRequest("PUT", "/notifications/read", null, true)
        .then(() => setData((old) => ({ ...old, unread: 0 })))
        .catch(() => {});
    }
  }

  return (
    <div className="bell">
      <button className="icon-button" aria-label={`Notifications, ${data.unread} new`} onClick={toggle}>
        <Icon name="bell" />
        {data.unread > 0 && <span className="bell-count">{data.unread}</span>}
      </button>
      {open && (
        <div className="bell-menu">
          <strong>Notifications</strong>
          {data.items.length === 0 && <p className="hint">Nothing yet.</p>}
          {data.items.map((item) => (
            <Link key={item._id} href={`/track/${item.trackingId}`} onClick={() => setOpen(false)}>
              {item.text}
              <small>{new Date(item.createdAt).toLocaleString("en-US")}</small>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
