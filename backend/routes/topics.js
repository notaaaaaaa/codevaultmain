const express = require("express");
const router = express.Router();
const db = require("../db");

// Get all topics
router.get("/", async (req, res) => {
  try {
    const result = await db.query("SELECT * FROM topics ORDER BY id ASC");
    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching topics:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// Add a new topic
router.post("/", async (req, res) => {
  const { name } = req.body;
  if (!name) {
    return res.status(400).json({ error: "Topic name is required" });
  }
  try {
    const result = await db.query(
      "INSERT INTO topics (name) VALUES ($1) RETURNING *;",
      [name]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("Error adding topic:", err);
    res.status(500).json({ error: "Database error" });
  }
});

module.exports = router;