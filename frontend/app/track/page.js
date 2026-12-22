"use client";
// track/page.js - asks for the tracking ID
import { useRouter } from "next/navigation";
import { useState } from "react";
import Button from "@/components/Button";
import Input from "@/components/Input";

export default function TrackPage() {
  const [trackingId, setTrackingId] = useState("");
  const router = useRouter();

  function handleSubmit(event) {
    event.preventDefault();
    router.push(`/track/${encodeURIComponent(trackingId.trim().toUpperCase())}`);
  }

  return (
    <div className="panel form-panel">
      <h1>Track a complaint</h1>
      <form onSubmit={handleSubmit}>
        <Input label="Tracking ID" name="trackingId" value={trackingId} placeholder="CF-DEMO22"
          onChange={(event) => setTrackingId(event.target.value)} />
        <Button type="submit" text="Track" />
      </form>
    </div>
  );
}
