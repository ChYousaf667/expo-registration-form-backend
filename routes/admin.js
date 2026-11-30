const express = require("express");
const router = express.Router();

router.post("/verify", (req, res) => {
  const passcode = req.body?.passcode?.trim() || "";
  const expected = process.env.ADMIN_PASSCODE || "codestech2026";

  if (!passcode || passcode !== expected) {
    return res.status(401).json({ error: "Invalid admin passcode." });
  }

  return res.json({ ok: true });
});

module.exports = router;

