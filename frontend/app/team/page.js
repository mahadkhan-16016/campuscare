"use client";
// team/page.js - the admin adds and deletes technicians
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { getUser } from "@/lib/auth";
import Button from "@/components/Button";
import Input from "@/components/Input";

const EMPTY = { name: "", email: "", password: "" };

export default function TeamPage() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [confirmId, setConfirmId] = useState(""); // the technician waiting for a second click
  const router = useRouter();

  useEffect(() => {
    const current = getUser();
    if (current?.role !== "admin") {
      router.push("/login");
      return;
    }
    apiRequest("GET", "/users").then(setUsers).catch((err) => setError(err.message));
  }, [router]);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  function addTechnician(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    apiRequest("POST", "/users", form)
      .then((user) => {
        setUsers((old) => [user, ...old]);
        setForm(EMPTY);
        setMessage(`${user.name} can now log in as a technician`);
      })
      .catch((err) => setError(err.message));
  }

  function deleteTechnician(user) {
    setError("");
    setMessage("");
    apiRequest("DELETE", `/users/${user._id}`)
      .then((data) => {
        setUsers((old) => old.filter((item) => item._id !== user._id));
        setConfirmId("");
        setMessage(data.released ? `${data.message}. ${data.released} unfinished job(s) are waiting to be assigned again` : data.message);
      })
      .catch((err) => setError(err.message));
  }

  const technicians = users.filter((user) => user.role === "technician");
  const others = users.filter((user) => user.role !== "technician");

  return (
    <>
      <h1>Team</h1>
      {message && <div className="alert alert-success" role="status">{message}</div>}
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <div className="row g-3">
        <div className="col-lg-4">
          <form className="panel" onSubmit={addTechnician} autoComplete="off">
            <h2>Add a technician</h2>
            <Input label="Full name" name="name" value={form.name} onChange={handleChange} />
            <Input label="Email" name="email" type="email" value={form.email} onChange={handleChange} />
            <Input label="Password (6 or more)" name="password" type="password" value={form.password} onChange={handleChange} />
            <Button type="submit" text="Create account" />
          </form>
        </div>
        <div className="col-lg-8">
          <section className="panel table-responsive mb-3">
            <h2>Technicians ({technicians.length})</h2>
            {technicians.length === 0 ? <p className="hint">No technician yet. Add one with the form.</p> : (
              <table className="ticket-table">
                <thead><tr><th>Name</th><th>Email</th><th>Action</th></tr></thead>
                <tbody>
                  {technicians.map((user) => (
                    <tr key={user._id}>
                      <td data-label="Name">{user.name}</td>
                      <td data-label="Email">{user.email}</td>
                      <td data-label="Action">
                        {confirmId === user._id ? (
                          <span className="d-inline-flex gap-2">
                            <Button small color="danger" text="Yes, delete" onClick={() => deleteTechnician(user)} />
                            <Button small color="outline-secondary" text="Cancel" onClick={() => setConfirmId("")} />
                          </span>
                        ) : (
                          <Button small color="outline-danger" text="Delete" onClick={() => setConfirmId(user._id)} />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
          <section className="panel table-responsive">
            <h2>Students and admins ({others.length})</h2>
            <p className="hint">These accounts are not technicians. Only the form on this page creates a technician.</p>
            <table className="ticket-table">
              <thead><tr><th>Name</th><th>Email</th><th>Role</th></tr></thead>
              <tbody>
                {others.map((user) => (
                  <tr key={user._id}>
                    <td data-label="Name">{user.name}</td>
                    <td data-label="Email">{user.email}</td>
                    <td data-label="Role">{user.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      </div>
    </>
  );
}
