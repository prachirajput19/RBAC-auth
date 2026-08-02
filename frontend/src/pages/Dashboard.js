import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";

// Describes each protected route for the access-matrix view below.
const FEATURES = [
  { path: "/dashboard", label: "Dashboard", allowedRoles: ["admin", "editor", "viewer"] },
  { path: "/compose", label: "Compose", allowedRoles: ["admin", "editor"] },
  { path: "/analytics", label: "Analytics", allowedRoles: ["admin"] },
  { path: "/calendar", label: "Calendar", allowedRoles: ["admin"] },
  { path: "/admin", label: "Admin Panel", allowedRoles: ["admin"] },
];

export default function Dashboard() {
  const { user, hasPermission, hasRole } = useAuth();
  const [posts, setPosts] = useState([]);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");

  async function fetchPosts() {
    try {
      const { data } = await api.get("/posts");
      setPosts(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load posts");
    }
  }

  useEffect(() => {
    fetchPosts();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      await api.post("/posts", { title, body: "" });
      setTitle("");
      fetchPosts();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create post");
    }
  }

  async function handleDelete(id) {
    try {
      await api.delete(`/posts/${id}`);
      fetchPosts();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete post");
    }
  }

  return (
    <div style={{ maxWidth: 700, margin: "2rem auto" }}>
      <h2>Dashboard</h2>
      <p>
        Welcome, {user?.name} — role: <strong>{user?.role}</strong>
      </p>
      {error && <p style={{ color: "red" }}>{error}</p>}

      <h3 style={{ marginTop: "1.5rem" }}>Feature Access Matrix</h3>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
          gap: "0.75rem",
          marginBottom: "1.5rem",
        }}
      >
        {FEATURES.map((f) => {
          const allowed = f.allowedRoles.includes(user?.role);
          return (
            <div
              key={f.path}
              style={{
                border: "1px solid #ddd",
                borderRadius: 6,
                padding: "0.6rem 0.8rem",
                background: allowed ? "#f0fdf4" : "#fef2f2",
              }}
            >
              <strong>{f.label}</strong>
              <div
                style={{
                  fontSize: "0.75rem",
                  fontWeight: "bold",
                  color: allowed ? "green" : "#b91c1c",
                  margin: "0.25rem 0",
                }}
              >
                {allowed ? "Allowed" : `Restricted (${f.allowedRoles.join(", ")})`}
              </div>
              {allowed ? (
                <Link to={f.path} style={{ fontSize: "0.85rem" }}>
                  Go →
                </Link>
              ) : (
                <span style={{ fontSize: "0.85rem", color: "#999" }}>Not accessible</span>
              )}
            </div>
          );
        })}
      </div>

      {/* Conditional rendering: only roles with "create" permission see the form */}
      {hasPermission("create") && (
        <form onSubmit={handleCreate} style={{ marginBottom: "1rem" }}>
          <input
            placeholder="New post title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <button type="submit">Add Post</button>
        </form>
      )}

      <ul>
        {posts.map((p) => (
          <li key={p.id}>
            {p.title}{" "}
            {/* Conditional rendering: only "admin" role sees the delete button */}
            {hasRole("admin") && (
              <button onClick={() => handleDelete(p.id)} style={{ marginLeft: "0.5rem" }}>
                Delete
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
