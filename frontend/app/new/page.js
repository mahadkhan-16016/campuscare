"use client";
// new/page.js - the complaint form with smart suggestions, duplicate check and photo
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { getUser } from "@/lib/auth";
import { BLOCKS, BUILDINGS, CATEGORIES, blockName } from "@/lib/constants";
import Badge from "@/components/Badge";
import Button from "@/components/Button";
import Countdown from "@/components/Countdown";
import Icon from "@/components/Icon";
import Input from "@/components/Input";
import PhotoPicker from "@/components/PhotoPicker";

const EMPTY_FORM = { title: "", description: "", category: "", block: "", room: "" };

export default function NewComplaintPage() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [photo, setPhoto] = useState("");
  const [fromQr, setFromQr] = useState(false);
  const [suggestion, setSuggestion] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [supported, setSupported] = useState([]);
  const [created, setCreated] = useState(null);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const user = getUser();
    if (!user) {
      // remember this address, so the QR details are not lost during login
      const here = window.location.pathname + window.location.search;
      router.push(`/login?next=${encodeURIComponent(here)}`);
      return;
    }
    // a room QR code opens /new?block=A&room=Lab%201
    const params = new URLSearchParams(window.location.search);
    const block = params.get("block") || "";
    const room = params.get("room") || "";
    if (BLOCKS.includes(block) && room) {
      setForm({ ...EMPTY_FORM, block, room });
      setFromQr(true);
    }
  }, [router]);

  // smart assistant: 500ms after the student stops typing
  useEffect(() => {
    if (form.title.length + form.description.length < 8) return setSuggestion(null);
    const timer = setTimeout(() => {
      apiRequest("POST", "/complaints/suggest", { title: form.title, description: form.description }, true)
        .then(setSuggestion)
        .catch(() => {});
    }, 500);
    return () => clearTimeout(timer);
  }, [form.title, form.description]);

  // duplicate detector: is there already an open complaint like this?
  useEffect(() => {
    if (!form.block || form.title.length < 3) return setSimilar([]);
    const timer = setTimeout(() => {
      apiRequest("GET", `/complaints/similar?${new URLSearchParams({ block: form.block, title: form.title })}`, null, true)
        .then(setSimilar)
        .catch(() => {});
    }, 500);
    return () => clearTimeout(timer);
  }, [form.block, form.title]);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  function handleSupport(id) {
    apiRequest("PUT", `/complaints/${id}/support`)
      .then(() => setSupported((old) => [...old, id]))
      .catch((err) => setError(err.message));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSending(true);

    apiRequest("POST", "/complaints", { ...form, photo })
      .then((data) => setCreated(data))
      .catch((err) => setError(err.message))
      .finally(() => setSending(false));
  }

  if (created) {
    return (
      <div className="panel form-panel text-center success">
        <span className="success-mark"><Icon name="check" size={56} /></span>
        <h1>Complaint received</h1>
        <p>Save this tracking ID:</p>
        <p className="tracking-id">{created.trackingId}</p>
        <p className="d-flex flex-wrap justify-content-center align-items-center gap-2">
          Priority <Badge text={created.priority} />
          <Countdown deadline={created.deadline} status={created.status} />
        </p>
        <Link href={`/track/${created.trackingId}`} className="btn btn-primary">Track this complaint</Link>
      </div>
    );
  }

  return (
    <div className="row g-3">
      <div className="col-lg-7">
        <div className="panel">
          <h1>New complaint</h1>
          <p className="hint">Describe the problem clearly. The system sets the priority and the deadline.</p>
          {fromQr && <div className="alert alert-success">The location was filled in from the room QR code.</div>}

          <form onSubmit={handleSubmit}>
            <Input label="Title" name="title" value={form.title} onChange={handleChange} maxLength={80}
              placeholder="Example: Water leak near the stairs" />
            <Input label="Description" name="description" type="textarea" value={form.description}
              onChange={handleChange} maxLength={500} placeholder="What is wrong, and since when?" />
            <Input label="Category" name="category" type="select" options={CATEGORIES} value={form.category} onChange={handleChange} />
            <div className="row">
              <div className="col-sm-6">
                <Input label="Building" name="block" type="select" options={BLOCKS} optionName={blockName} value={form.block} onChange={handleChange} />
              </div>
              <div className="col-sm-6">
                <Input label="Room or place" name="room" value={form.room} onChange={handleChange} maxLength={30}
                  placeholder="Example: Lab 1" suggestions={BUILDINGS[form.block]?.places} />
              </div>
            </div>
            <PhotoPicker label="Photo of the problem" photo={photo} onChange={setPhoto} />
            <p className="hint">
              Community guidelines: report only campus maintenance problems. Abusive, hateful, romantic or unrelated
              messages are rejected.
            </p>
            {error && <div className="alert alert-danger" role="alert">{error}</div>}
            <Button type="submit" text={sending ? "Sending..." : "Submit complaint"} disabled={sending} />
          </form>
        </div>
      </div>

      <div className="col-lg-5">
        <div className="panel assistant">
          <h2><Icon name="spark" /> Smart assistant</h2>
          {!suggestion && <p className="hint">Start typing. A priority and a category will be suggested.</p>}
          {suggestion && (
            <>
              <p>Expected priority <Badge text={suggestion.priority} /></p>
              <p className="hint">Should be fixed within {suggestion.hours} hours.</p>
              {suggestion.category && suggestion.category !== form.category && (
                <button type="button" className="chip" onClick={() => setForm({ ...form, category: suggestion.category })}>
                  Use category: {suggestion.category}
                </button>
              )}
            </>
          )}
        </div>

        {similar.length > 0 && (
          <div className="panel duplicates">
            <h2><Icon name="alert" /> Already reported?</h2>
            <p className="hint">If it is the same problem, press Me too instead of sending a new one.</p>
            {similar.map((item) => {
              const done = supported.includes(item._id) || item.supporters.includes(getUser()?.id);
              return (
                <div key={item._id} className="duplicate">
                  <Link href={`/track/${item.trackingId}`}><strong>{item.title}</strong><small>{item.room} · {item.status}</small></Link>
                  {item.createdBy === getUser()?.id ? <span className="hint">Yours</span> : (
                    <Button small color="outline-primary" text={done ? "Supported" : "Me too"} disabled={done} onClick={() => handleSupport(item._id)} />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
