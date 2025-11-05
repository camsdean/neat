const express = require("express");
const { authenticateToken } = require("../middleware/auth");
const db = require("../config/db");

const router = express.Router();

router.get("/profile", authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const [rows] = await db.query("SELECT id, username, pay FROM users WHERE id = ?", [userId]);
    if (rows.length === 0) return res.status(404).json({ message: "User not found" });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/updatePay", authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { pay } = req.body;
    if (pay === undefined) return res.status(400).json({ message: "Pay value is required" });

    const [result] = await db.query("UPDATE users SET pay = ? WHERE id = ?", [pay, userId]);
    if (result.affectedRows === 0) return res.status(404).json({ message: "User not found" });

    res.json({ message: "Pay updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
