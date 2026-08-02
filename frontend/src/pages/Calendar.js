import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function Calendar() {
  const { user } = useAuth();
  const [events, setEvents] = useState([
    { id: 1, title: "JWT secret rotation", date: "2026-08-10" },
    { id: 2, title: "RBAC permission review", date: "2026-08-14" },
  ]);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");

  function handleAdd(e) {
    e.preventDefault();
    if (!title.trim() || !date) return;
    setEvents([...events, { id: Date.now(), title, date }]);
    setTitle("");
    setDate("");
  }

  return (
    <div style={{ maxWidth: 600, margin: "2rem auto" }}>
      <span
        style={{
          display: "inline-block",
          background: "#fee2e2",
          color: "#b91c1c",
          fontSize: "0.7rem",
          fontWeight: "bold",
          padding: "0.2rem 0.5rem",
          borderRadius: 4,
          marginBottom: "0.5rem",
        }}
      >
        ADMIN ONLY ROUTE
      </span>
      <h2>Security Calendar</h2>
      <p>
        Signed in as <strong>{user?.name}</strong> — demo events list (client-side only, no
        backend endpoint for this experiment).
      </p>

      <form onSubmit={handleAdd} style={{ marginBottom: "1rem", display: "flex", gap: "0.5rem" }}>
        <input
          placeholder="Event title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <button type="submit">Add</button>
      </form>

      <ul>
        {events
          .slice()
          .sort((a, b) => a.date.localeCompare(b.date))
          .map((ev) => (
            <li key={ev.id}>
              {ev.date} — {ev.title}
            </li>
          ))}
      </ul>
    </div>
  );
}
