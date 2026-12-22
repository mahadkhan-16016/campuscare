"use client";
// StarRating.js - five stars, clickable only when onRate is given
import { useState } from "react";

export default function StarRating({ rating, onRate }) {
  const [hovered, setHovered] = useState(0);
  const filled = hovered || rating || 0;

  return (
    <div className="stars" onMouseLeave={() => setHovered(0)}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          className={star <= filled ? "filled" : ""}
          disabled={!onRate}
          aria-label={`${star} star${star > 1 ? "s" : ""}`}
          onMouseEnter={() => onRate && setHovered(star)}
          onClick={() => onRate(star)}
        >
          ★
        </button>
      ))}
    </div>
  );
}
