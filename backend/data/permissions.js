// Role -> allowed actions. Mirrors the RBAC concept from the experiment.
const permissions = {
  admin: ["create", "edit", "delete", "read"],
  editor: ["create", "edit", "read"],
  viewer: ["read"],
};

module.exports = permissions;
