import { useEffect, useState } from "react";
import api from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";

export default function Compose() {
  const { user, hasRole } = useAuth();
  const [posts, setPosts] = useState([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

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

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) return;
    setError("");
    setStatus("");
    try {
      await api.post("/posts", { title, body });
      setTitle("");
      setBody("");
      setStatus("Post published successfully.");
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
      <span
        style={{
          display: "inline-block",
          background: "#dbeafe",
          color: "#1d4ed8",
          fontSize: "0.7rem",
          fontWeight: "bold",
          padding: "0.2rem 0.5rem",
          borderRadius: 4,
          marginBottom: "0.5rem",
        }}
      >
        ADMIN & EDITOR ROUTE
      </span>
      <h2>Compose Studio</h2>
      <p>
        Signed in as <strong>{user?.name}</strong> ({user?.role}) — publishing hits the real{" "}
        <code>POST /api/posts</code> endpoint, gated server-side by the "create" permission.
      </p>

      {error && <p style={{ color: "red" }}>{error}</p>}
      {status && <p style={{ color: "green" }}>{status}</p>}

      <form onSubmit={handleSubmit} style={{ marginBottom: "1.5rem" }}>
        <div style={{ marginBottom: "0.5rem" }}>
          <input
            placeholder="Post title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={{ width: "100%", padding: "0.4rem" }}
          />
        </div>
        <div style={{ marginBottom: "0.5rem" }}>
          <textarea
            placeholder="Post body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={4}
            style={{ width: "100%", padding: "0.4rem" }}
          />
        </div>
        <button type="submit">Publish</button>
      </form>

      <h3>Recent Posts</h3>
      <ul>
        {posts.map((p) => (
          <li key={p.id} style={{ marginBottom: "0.4rem" }}>
            <strong>{p.title}</strong>
            {p.body ? ` — ${p.body}` : ""}{" "}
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
