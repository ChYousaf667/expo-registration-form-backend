function isAdminAuthorized(req) {
  const expected = process.env.ADMIN_PASSCODE || "codestech2026";
  const provided = req.headers["x-admin-passcode"] || "";
  return provided === expected;
}

module.exports = { isAdminAuthorized };

