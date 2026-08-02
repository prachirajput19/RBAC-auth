import { useState } from "react";
import { useAuth } from "../context/AuthContext";

// Demo audit-log data — in a real app this would come from a logging service.
const auditLogs = [
  { id: "LOG-101", timestamp: "2 mins ago", user: "admin@demo.com", action: "Token refreshed via interceptor", role: "admin", status: "Success" },
  { id: "LOG-102", timestamp: "14 mins ago", user: "editor@demo.com", action: "Draft created (/compose)", role: "editor", status: "Success" },
  { id: "LOG-103", timestamp: "22 mins ago", user: "viewer@demo.com", action: "Attempted /analytics (403 blocked)", role: "viewer", status: "Blocked" },
  { id: "LOG-104", timestamp: "1 hour ago", user: "admin@demo.com", action: "Post deleted", role: "admin", status: "Success" },
  { id: "LOG-105", timestamp: "2 hours ago", user: "editor@demo.com", action: "Attempted DELETE /posts (403 blocked)", role: "editor", status: "Blocked" },
];

export default function Analytics() {
  const { user } = useAuth();
  const [filterRole, setFilterRole] = useState("all");

  const filteredLogs =
    filterRole === "all" ? auditLogs : auditLogs.filter((l) => l.role === filterRole);

  return (
    <div style={{ maxWidth: 700, margin: "2rem auto" }}>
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
      <h2>Security & Access Analytics</h2>
      <p>
        Signed in as <strong>{user?.name}</strong> — this page is protected by{" "}
        <code>ProtectedRoute allowedRoles=["admin"]</code>.
      </p>

      <div style={{ marginBottom: "1rem" }}>
        <label style={{ marginRight: "0.5rem" }}>Filter by role:</label>
        <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)}>
          <option value="all">All</option>
          <option value="admin">Admin</option>
          <option value="editor">Editor</option>
          <option value="viewer">Viewer</option>
        </select>
      </div>

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ textAlign: "left", borderBottom: "2px solid #ddd" }}>
            <th style={{ padding: "0.4rem" }}>Time</th>
            <th style={{ padding: "0.4rem" }}>User</th>
            <th style={{ padding: "0.4rem" }}>Action</th>
            <th style={{ padding: "0.4rem" }}>Status</th>
          </tr>
        </thead>
        <tbody>
          {filteredLogs.map((log) => (
            <tr key={log.id} style={{ borderBottom: "1px solid #eee" }}>
              <td style={{ padding: "0.4rem" }}>{log.timestamp}</td>
              <td style={{ padding: "0.4rem" }}>{log.user}</td>
              <td style={{ padding: "0.4rem" }}>{log.action}</td>
              <td
                style={{
                  padding: "0.4rem",
                  color: log.status === "Success" ? "green" : "red",
                  fontWeight: "bold",
                }}
              >
                {log.status}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
