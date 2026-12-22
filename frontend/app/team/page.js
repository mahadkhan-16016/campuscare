"use client";
// team/page.js - the admin adds technicians and changes roles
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
  const [me, setMe] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    const current = getUser();
    if (current?.role !== "admin") {
      router.push("/login");
      return;
    }
    setMe(current);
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

  function changeRole(user, role) {
    setError("");
    setMessage("");
    apiRequest("PUT", `/users/${user._id}/role`, { role })
      .then((updated) => {
        setUsers((old) => old.map((item) => (item._id === updated._id ? updated : item)));
        setMessage(`${updated.name} is now ${updated.role}`);
      })
      .catch((err) => setError(err.message));
  }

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
          <section className="panel table-responsive">
            <h2>All accounts</h2>
            <table className="ticket-table">
              <thead><tr><th>Name</th><th>Email</th><th>Role</th></tr></thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user._id}>
                    <td data-label="Name">{user.name}</td>
                    <td data-label="Email">{user.email}</td>
                    <td data-label="Role">
                      <select className="form-select form-select-sm" aria-label={`Role of ${user.name}`} value={user.role}
                        disabled={user._id === me?.id} onChange={(event) => changeRole(user, event.target.value)}>
                        <option value="student">student</option>
                        <option value="technician">technician</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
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
