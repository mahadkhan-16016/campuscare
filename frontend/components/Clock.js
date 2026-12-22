"use client";
// Clock.js - live clock that changes every second
import { useEffect, useState } from "react";

export default function Clock() {
  const [time, setTime] = useState(null); // empty first, because server and browser times differ

  useEffect(() => {
    setTime(new Date());
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer); // cleanup: stop the timer when the clock is removed
  }, []);

  if (!time) return <div className="clock">--:--:--</div>;

  return (
    <div>
      <div className="clock">{time.toLocaleTimeString("en-US")}</div>
      <div className="clock-date">
        {time.toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
      </div>
    </div>
  );
}
