import { Router } from "express";
import { pool } from "../config/db.js";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM expenses ORDER BY expense_date DESC, id DESC"
    );
    res.json(result.rows);
  } catch (err) {
    console.error("GET /api/expenses error:", err);
    res.status(500).json({ error: "Failed to load expenses" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { title, amount, category, expense_date, note } = req.body;
    if (!title || !amount || !category) {
      return res
        .status(400)
        .json({ error: "title, amount, and category are required" });
    }

    const result = await pool.query(
      `INSERT INTO expenses (title, amount, category, expense_date, note)
       VALUES ($1, $2, $3, COALESCE($4::date, CURRENT_DATE), $5)
       RETURNING *`,
      [title, Number(amount), category, expense_date || null, note || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("POST /api/expenses error:", err);
    res.status(500).json({ error: "Failed to create expense" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: "Invalid expense id" });
    }

    const result = await pool.query(
      "DELETE FROM expenses WHERE id = $1 RETURNING *",
      [id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Expense not found" });
    }
    res.json({ deleted: result.rows[0] });
  } catch (err) {
    console.error("DELETE /api/expenses/:id error:", err);
    res.status(500).json({ error: "Failed to delete expense" });
  }
});

export default router;