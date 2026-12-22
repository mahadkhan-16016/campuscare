"use client";
// Comments.js - the conversation about one complaint
import { useState } from "react";
import Button from "./Button";

export default function Comments({ comments, user, onSend }) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    if (!text.trim()) return;
    setError("");
    setSending(true);
    onSend(text)
      .then(() => setText(""))
      .catch((err) => setError(err.message)) // for example a rejected comment
      .finally(() => setSending(false));
  }

  return (
    <div className="panel">
      <h2>Comments</h2>
      <div className="chat">
        {comments.length === 0 && <p className="hint">No comments yet.</p>}
        {comments.map((item) => (
          <div key={item._id} className={`bubble ${item.author === user.id ? "mine" : ""}`}>
            <strong>{item.name} <span>{item.role}</span></strong>
            <p>{item.text}</p>
            <small>{new Date(item.date).toLocaleString("en-US")}</small>
          </div>
        ))}
      </div>
      {error && <div className="alert alert-danger mt-3 mb-0" role="alert">{error}</div>}
      <form onSubmit={handleSubmit} className="d-flex gap-2 mt-3">
        <input className="form-control" aria-label="Write a comment" placeholder="Write a comment" maxLength={300}
          value={text} onChange={(event) => setText(event.target.value)} />
        <Button type="submit" text="Send" disabled={sending} />
      </form>
    </div>
  );
}
