const express = require("express");
const bcrypt = require("bcryptjs");
const router = express.Router();

const { findUserByEmail, findUserById } = require("../data/users");
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} = require("../utils/tokens");
const { authenticate } = require("../middleware/auth");

// In-memory store of valid refresh tokens (simulates a DB/session store)
let refreshTokenStore = [];

// POST /api/auth/login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = findUserByEmail(email);
  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);
  refreshTokenStore.push(refreshToken);

  res.json({
    accessToken,
    refreshToken,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
});

// POST /api/auth/refresh — issue a new access token using a valid refresh token
router.post("/refresh", (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(401).json({ message: "Refresh token required" });
  }
  if (!refreshTokenStore.includes(refreshToken)) {
    return res.status(403).json({ message: "Refresh token not recognized" });
  }

  try {
    const decoded = verifyRefreshToken(refreshToken);
    const user = findUserById(decoded.userId);
    if (!user) {
      return res.status(403).json({ message: "User no longer exists" });
    }
    const newAccessToken = generateAccessToken(user);
    res.json({ accessToken: newAccessToken });
  } catch (err) {
    return res.status(403).json({ message: "Invalid or expired refresh token" });
  }
});

// POST /api/auth/logout — invalidate a refresh token
router.post("/logout", (req, res) => {
  const { refreshToken } = req.body;
  refreshTokenStore = refreshTokenStore.filter((t) => t !== refreshToken);
  res.json({ message: "Logged out successfully" });
});

// GET /api/auth/me — return the currently authenticated user (requires valid access token)
router.get("/me", authenticate, (req, res) => {
  const user = findUserById(req.user.userId);
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({ id: user.id, name: user.name, email: user.email, role: user.role });
});

module.exports = router;
