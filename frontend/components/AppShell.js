"use client";
// AppShell.js - the frame of the app: sidebar, top bar, search, bell and dark mode
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { getUser, logout, saveUser } from "@/lib/auth";
import Icon from "./Icon";
import NotificationBell from "./NotificationBell";

const ALL = ["guest", "student", "technician", "admin"];
const LINKS = [
  { href: "/", text: "Dashboard", icon: "home", roles: ALL },
  { href: "/complaints", text: "Complaints", icon: "list", roles: ALL },
  { href: "/new", text: "New complaint", icon: "plus", roles: ["student"] },
  { href: "/track", text: "Track by ID", icon: "search", roles: ALL },
  { href: "/board", text: "Work board", icon: "board", roles: ["technician", "admin"] },
  { href: "/analytics", text: "Analytics", icon: "chart", roles: ["admin"] },
  { href: "/team", text: "Team", icon: "users", roles: ["admin"] },
  { href: "/qr", text: "Room QR codes", icon: "qr", roles: ["admin"] },
];

export default function AppShell({ children }) {
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false); // the sidebar on a phone
  const [theme, setTheme] = useState("light");
  const [search, setSearch] = useState("");
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const saved = localStorage.getItem("theme") || "light";
    setTheme(saved);
    document.documentElement.dataset.bsTheme = saved; // Bootstrap reads this attribute
  }, []);

  // check the login again every time the page changes
  useEffect(() => {
    setUser(getUser());
    setOpen(false);
    if (!localStorage.getItem("token")) return;
    // ask the server for the newest role (the admin may have changed it)
    apiRequest("GET", "/auth/me", null, true)
      .then((fresh) => {
        const old = getUser();
        saveUser(fresh);
        setUser(fresh);
        if (old && old.role !== fresh.role) window.location.reload();
      })
      .catch((error) => {
        if (error.status === 401) {
          logout(); // the token is too old or the account was removed
          setUser(null);
        }
      });
  }, [pathname]);

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    localStorage.setItem("theme", next);
    document.documentElement.dataset.bsTheme = next;
  }

  function handleSearch(event) {
    event.preventDefault();
    router.push(`/complaints?search=${encodeURIComponent(search.trim())}`);
  }

  function handleLogout() {
    logout();
    setUser(null);
    router.push("/login");
  }

  if (pathname === "/login") return children; // the login page uses the whole screen

  const role = user?.role || "guest";

  return (
    <div className="shell">
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <Link href="/" className="brand">
          <span className="brand-mark">CC</span>
          <span>Campus<b>Care</b><small>AU Kharian Campus</small></span>
        </Link>

        <nav>
          {LINKS.filter((link) => link.roles.includes(role)).map((link) => (
            <Link key={link.href} href={link.href} className={pathname === link.href ? "active" : ""}>
              <Icon name={link.icon} /> {link.text}
            </Link>
          ))}
        </nav>

        <div className="sidebar-user">
          {user ? (
            <>
              <span className="avatar">{user.name[0].toUpperCase()}</span>
              <span className="who">{user.name}<small>{user.role}</small></span>
              <button onClick={handleLogout} aria-label="Log out" title="Log out"><Icon name="logout" /></button>
            </>
          ) : (
            <Link href="/login" className="btn btn-primary w-100">Log in</Link>
          )}
        </div>
      </aside>
      {open && <button className="backdrop" aria-label="Close menu" onClick={() => setOpen(false)} />}

      <div className="main-area">
        <header className="topbar">
          <button className="icon-button menu-button" aria-label="Open menu" onClick={() => setOpen(true)}><Icon name="menu" /></button>
          <form className="search" onSubmit={handleSearch}>
            <Icon name="search" />
            <input aria-label="Search complaints" placeholder="Search title or tracking ID" value={search}
              onChange={(event) => setSearch(event.target.value)} />
          </form>
          <button className="icon-button" aria-label="Change theme" onClick={toggleTheme}>
            <Icon name={theme === "light" ? "moon" : "sun"} />
          </button>
          {user && <NotificationBell />}
          {role === "student" && (
            <Link href="/new" className="btn btn-primary new-button"><Icon name="plus" /> <span>New complaint</span></Link>
          )}
        </header>
        <main className="content" key={pathname}>{children}</main>
      </div>
    </div>
  );
}
