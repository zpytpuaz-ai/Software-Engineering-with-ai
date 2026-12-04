import { Router } from "express";
import { pool } from "../config/db.js";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM budgets ORDER BY category ASC");
    res.json(result.rows);
  } catch (err) {
    console.error("GET /api/budgets error:", err);
    res.status(500).json({ error: "Failed to load budgets" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { category, monthly_limit } = req.body;
    if (!category || !monthly_limit || Number(monthly_limit) <= 0) {
      return res
        .status(400)
        .json({ error: "category and positive monthly_limit are required" });
    }

    const result = await pool.query(
      `INSERT INTO budgets (category, monthly_limit)
       VALUES ($1, $2)
       ON CONFLICT (category)
       DO UPDATE SET monthly_limit = EXCLUDED.monthly_limit
       RETURNING *`,
      [category, Number(monthly_limit)]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("POST /api/budgets error:", err);
    res.status(500).json({ error: "Failed to save budget" });
  }
});

export default router;