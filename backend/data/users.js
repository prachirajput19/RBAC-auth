const bcrypt = require("bcryptjs");

// In-memory user "database" for the experiment.
// Passwords below are plaintext ONLY for seeding; they are hashed on server start.
const rawUsers = [
  { id: "1", name: "Alice Admin", email: "admin@demo.com", password: "admin123", role: "admin" },
  { id: "2", name: "Eddie Editor", email: "editor@demo.com", password: "editor123", role: "editor" },
  { id: "3", name: "Vicky Viewer", email: "viewer@demo.com", password: "viewer123", role: "viewer" },
];

const users = rawUsers.map((u) => ({
  ...u,
  password: bcrypt.hashSync(u.password, 10),
}));

function findUserByEmail(email) {
  return users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

function findUserById(id) {
  return users.find((u) => u.id === id);
}

module.exports = { users, findUserByEmail, findUserById };
