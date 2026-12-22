"use client";
// Countdown.js - time left until the deadline, turns red when it is overdue
import { useEffect, useState } from "react";

function formatTime(milliseconds) {
  const seconds = Math.floor(Math.abs(milliseconds) / 1000);
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const twoDigits = (number) => String(number).padStart(2, "0");
  return `${days ? `${days}d ` : ""}${twoDigits(hours)}:${twoDigits(minutes)}:${twoDigits(seconds % 60)}`;
}

export default function Countdown({ deadline, status }) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (status === "Resolved") return; // no timer needed
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [status]);

  if (status === "Resolved") return <span className="countdown done">Completed</span>;

  const timeLeft = new Date(deadline) - now;
  return (
    <span className={`countdown ${timeLeft < 0 ? "late" : ""}`}>
      {timeLeft < 0 ? "Overdue by " : "Time left "}
      <strong>{formatTime(timeLeft)}</strong>
    </span>
  );
}
