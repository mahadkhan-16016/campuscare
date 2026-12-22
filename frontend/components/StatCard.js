"use client";
// StatCard.js - one number on the dashboard, with a counting animation and a 3D tilt
import { useCountUp } from "@/lib/useCountUp";
import { useTilt } from "@/lib/useTilt";
import Icon from "./Icon";

export default function StatCard({ label, value, icon, tone = "" }) {
  const shown = useCountUp(value);
  const tilt = useTilt();

  return (
    <div className="col-6 col-xl-3">
      <div className={`stat-card ${tone}`} {...tilt}>
        <span className="stat-icon"><Icon name={icon} size={22} /></span>
        <div className="stat-value">{shown}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}
