const express = require("express");
const router = express.Router();
const db = require("../db");

// Upsert user on login
router.post("/login", async (req, res) => {
    const { id, email, username, role } = req.body;
    if (!id || !email || !username) {
      return res.status(400).json({ error: "ID, email, and username are required" });
    }
  
    try {
      const result = await db.query(
        `INSERT INTO users (id, email, username, role, created_at)
         VALUES ($1, $2, $3, $4, NOW())
         ON CONFLICT (id)
         DO UPDATE SET email = EXCLUDED.email, username = EXCLUDED.username, role = EXCLUDED.role
         RETURNING *;`,
        [id, email, username, role || "user"]
      );
      res.json(result.rows[0]);
    } catch (err) {
      console.error("Error upserting user:", err);
      res.status(500).json({ error: "Database error" });
    }
  });

module.exports = router;
