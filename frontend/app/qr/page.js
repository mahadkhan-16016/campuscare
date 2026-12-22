"use client";
// qr/page.js - makes a QR code for one room
import QRCode from "qrcode";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getUser } from "@/lib/auth";
import { BLOCKS, BUILDINGS, blockName } from "@/lib/constants";
import Button from "@/components/Button";
import Input from "@/components/Input";

export default function QrPage() {
  const [form, setForm] = useState({ block: "A", room: "Lab 1" });
  const [link, setLink] = useState("");
  const [image, setImage] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    if (getUser()?.role !== "admin") router.push("/login");
  }, [router]);

  // make a new QR image whenever the block or the room changes
  useEffect(() => {
    const newLink = `${window.location.origin}/new?${new URLSearchParams(form)}`;
    setLink(newLink);
    QRCode.toDataURL(newLink, { width: 260, margin: 1 })
      .then((url) => setImage(url))
      .catch(() => setError("The QR code could not be created"));
  }, [form]);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  return (
    <div className="panel form-panel text-center">
      <div className="no-print">
        <h1>Room QR codes</h1>
        <p className="hint">Print the code and put it on the door. A scan opens the form with this room filled in.</p>
        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        <Input label="Building" name="block" type="select" options={BLOCKS} optionName={blockName} value={form.block} onChange={handleChange} />
        <Input label="Room or place" name="room" value={form.room} onChange={handleChange} maxLength={30} suggestions={BUILDINGS[form.block]?.places} />
      </div>

      {form.block && form.room && image && (
        <>
          <div className="qr-poster">
            <h2>Something broken here?</h2>
            <img src={image} alt={`QR code for ${blockName(form.block)}, room ${form.room}`} />
            <strong>{blockName(form.block)}, {form.room}</strong>
            <p>Scan to report it</p>
          </div>
          <p className="qr-link no-print">{link}</p>
          <div className="no-print"><Button text="Print poster" onClick={() => window.print()} /></div>
        </>
      )}
    </div>
  );
}
