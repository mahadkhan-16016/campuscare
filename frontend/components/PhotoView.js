"use client";
// PhotoView.js - shows the whole photo (never cropped); a click opens it full screen
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export default function PhotoView({ src, alt, caption }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const close = (event) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  return (
    <figure>
      <button type="button" className="photo-frame" onClick={() => setOpen(true)} aria-label={`Open photo: ${alt}`}>
        <img src={src} alt={alt} />
      </button>
      <figcaption>{caption} · click to enlarge</figcaption>
      {open && createPortal(
        <button type="button" className="lightbox" onClick={() => setOpen(false)} aria-label="Close photo" autoFocus>
          <img src={src} alt={alt} />
          <span>Click anywhere or press Esc to close</span>
        </button>,
        document.body // outside the animated panels, so it can cover the whole screen
      )}
    </figure>
  );
}
