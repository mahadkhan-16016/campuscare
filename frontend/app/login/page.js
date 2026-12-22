"use client";
// login/page.js - split screen: project on the left, log in or register on the right
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { apiRequest } from "@/lib/api";
import { saveLogin } from "@/lib/auth";
import Button from "@/components/Button";
import Icon from "@/components/Icon";
import Input from "@/components/Input";

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const router = useRouter();

  // one function for all fields: [name] is the name of the field that changed
  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  function handleSubmit(event) {
    event.preventDefault(); // stop the browser from reloading the page
    setError("");
    setSending(true);

    apiRequest("POST", isRegister ? "/auth/register" : "/auth/login", form)
      .then((data) => {
        saveLogin(data);
        // after a QR scan we go back to the form, but only to a page of our own website
        const next = new URLSearchParams(window.location.search).get("next") || "";
        const home = data.user.role === "student" ? "/" : "/board";
        router.push(next.startsWith("/new") ? next : home);
      })
      .catch((err) => {
        setError(err.message);
        setSending(false);
      });
  }

  return (
    <div className="login-screen">
      <section className="login-art">
        <div className="orb one" /><div className="orb two" /><div className="orb three" />
        <Link href="/" className="brand"><span className="brand-mark">CC</span><span>Campus<b>Care</b></span></Link>
        <h2>Your campus problems, fixed in one place.</h2>
        <ul>
          <li><Icon name="camera" /> Report with a photo</li>
          <li><Icon name="clock" /> Every complaint has a deadline</li>
          <li><Icon name="bell" /> Live updates until it is fixed</li>
        </ul>
        <p>Air University Kharian Campus</p>
      </section>

      <section className="login-form">
        <div className="login-box" key={isRegister ? "register" : "login"}>
          <h1>{isRegister ? "Create a student account" : "Welcome back"}</h1>
          <p className="hint">{isRegister ? "It takes less than a minute." : "Log in to your campus account."}</p>
          {error && <div className="alert alert-danger" role="alert">{error}</div>}

          <form onSubmit={handleSubmit}>
            {isRegister && <Input label="Full name" name="name" value={form.name} onChange={handleChange} />}
            <Input label="Email" name="email" type="email" value={form.email} onChange={handleChange} />
            <Input label="Password" name="password" type={show ? "text" : "password"} value={form.password} onChange={handleChange} />
            <label className="form-check mb-3">
              <input type="checkbox" className="form-check-input" checked={show} onChange={() => setShow(!show)} /> Show password
            </label>
            <Button type="submit" text={sending ? "Please wait..." : isRegister ? "Create account" : "Log in"} disabled={sending} />
          </form>

          <button className="btn btn-link px-0 mt-3" onClick={() => setIsRegister(!isRegister)}>
            {isRegister ? "I already have an account" : "I am new, create an account"}
          </button>
          <Link href="/" className="d-block small">Continue without logging in</Link>
        </div>
      </section>
    </div>
  );
}
