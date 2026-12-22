"use client";
// PhotoPicker.js - choose a photo or drop it on the box
import { useState } from "react";
import { shrinkImage } from "@/lib/image";
import Icon from "./Icon";

export default function PhotoPicker({ label, photo, onChange }) {
  const [error, setError] = useState("");
  const [over, setOver] = useState(false);

  function use(file) {
    if (!file) return;
    shrinkImage(file)
      .then((data) => {
        onChange(data);
        setError("");
      })
      .catch((err) => setError(err.message));
  }

  return (
    <div className="mb-3">
      <span className="form-label d-block">{label}</span>
      <label className={`drop-zone ${over ? "over" : ""}`}
        onDragOver={(event) => { event.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => { event.preventDefault(); setOver(false); use(event.dataTransfer.files[0]); }}>
        {photo ? <img src={photo} alt="Chosen photo" /> : <><Icon name="camera" size={28} /><span>Click or drop a photo here (optional)</span></>}
        <input type="file" accept="image/*" className="visually-hidden" onChange={(event) => use(event.target.files[0])} />
      </label>
      {photo && <button type="button" className="btn btn-link btn-sm px-0" onClick={() => onChange("")}>Remove photo</button>}
      {error && <div className="text-danger small">{error}</div>}
    </div>
  );
}
