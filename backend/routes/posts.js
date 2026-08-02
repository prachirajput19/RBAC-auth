const express = require("express");
const router = express.Router();
const { authenticate, authorizePermission, authorizeRoles } = require("../middleware/auth");

// In-memory "posts" resource to demonstrate RBAC-gated CRUD
let posts = [
  { id: 1, title: "Welcome Post", body: "This is visible to everyone with read access." },
];
let nextId = 2;

// Anyone authenticated (any role) can read
router.get("/", authenticate, authorizePermission("read"), (req, res) => {
  res.json(posts);
});

// Only roles with "create" permission (admin, editor)
router.post("/", authenticate, authorizePermission("create"), (req, res) => {
  const { title, body } = req.body;
  if (!title) return res.status(400).json({ message: "Title is required" });
  const post = { id: nextId++, title, body: body || "" };
  posts.push(post);
  res.status(201).json(post);
});

// Only roles with "edit" permission (admin, editor)
router.put("/:id", authenticate, authorizePermission("edit"), (req, res) => {
  const post = posts.find((p) => p.id === Number(req.params.id));
  if (!post) return res.status(404).json({ message: "Post not found" });
  const { title, body } = req.body;
  if (title !== undefined) post.title = title;
  if (body !== undefined) post.body = body;
  res.json(post);
});

// Only "admin" role can delete (role-based, not just permission-based)
router.delete("/:id", authenticate, authorizeRoles("admin"), (req, res) => {
  const index = posts.findIndex((p) => p.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ message: "Post not found" });
  posts.splice(index, 1);
  res.json({ message: "Post deleted" });
});

module.exports = router;
