const { verifyAccessToken } = require("../utils/tokens");
const permissions = require("../data/permissions");

// 1. Authentication middleware — verifies the access token and attaches user info to req.user
function authenticate(req, res, next) {
  const authHeader = req.headers.authorization; // Expected format: "Bearer <token>"

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = verifyAccessToken(token);
    req.user = decoded; // { userId, role, name }
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Access token expired" });
    }
    return res.status(403).json({ message: "Invalid token" });
  }
}

// 2. Role-based authorization — restricts a route to specific roles
function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: "Insufficient role permissions" });
    }
    next();
  };
}

// 3. Permission-based authorization — restricts a route to specific actions (create/edit/delete/read)
function authorizePermission(requiredPermission) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const rolePermissions = permissions[req.user.role] || [];
    if (!rolePermissions.includes(requiredPermission)) {
      return res.status(403).json({
        message: `Role '${req.user.role}' lacks '${requiredPermission}' permission`,
      });
    }
    next();
  };
}

module.exports = { authenticate, authorizeRoles, authorizePermission };
