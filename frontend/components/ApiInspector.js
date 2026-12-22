"use client";
// ApiInspector.js - shows every API request live while the website is used
import { useEffect, useState } from "react";

export default function ApiInspector() {
  const [calls, setCalls] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [openCall, setOpenCall] = useState(null); // the row whose JSON is visible

  useEffect(() => {
    function addCall(event) {
      const newCall = { ...event.detail, id: Date.now() + Math.random() };
      setCalls((oldCalls) => [newCall, ...oldCalls].slice(0, 20)); // newest first, keep 20
    }
    window.addEventListener("api-call", addCall); // sent by lib/api.js
    return () => window.removeEventListener("api-call", addCall);
  }, []);

  if (!isOpen) {
    return (
      <button className="inspector-toggle" onClick={() => setIsOpen(true)}>
        API Inspector <span>{calls.length}</span>
      </button>
    );
  }

  return (
    <aside className="inspector" aria-label="API Inspector">
      <header>
        <strong>API Inspector</strong>
        <div>
          <button onClick={() => setCalls([])}>Clear</button>
          <button onClick={() => setIsOpen(false)}>Close</button>
        </div>
      </header>
      <div className="inspector-body">
        {calls.length === 0 && <p>Use the website and the requests will appear here.</p>}
        {calls.map((call) => (
          <div key={call.id}>
            <button className="call" onClick={() => setOpenCall(openCall === call.id ? null : call.id)}>
              <b className={`method ${call.method}`}>{call.method}</b>
              <span className="path">{call.path}</span>
              <b className={call.status >= 200 && call.status < 400 ? "ok" : "bad"}>{call.status || "FAILED"}</b>
              <span>{call.time}ms</span>
            </button>
            {openCall === call.id && (
              <pre>
                {call.body && `REQUEST BODY\n${JSON.stringify(call.body, null, 2)}\n\n`}
                {`RESPONSE\n${JSON.stringify(call.response, null, 2)}`}
              </pre>
            )}
          </div>
        ))}
      </div>
    </aside>
  );
}
