import express from "express";
import cors from "cors";
import expenseRoutes from "./routes/expenses.js";
import dotenv from "dotenv";
import { pool } from "./config/db.js";
import budgetsRoutes from "./routes/budgets.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/api/health", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.json({ status: "ok", db_time: result.rows[0].now });
  } catch (err) {
    console.error("Database error:", err);
    res.status(500).json({
      status: "error",
      message: err.message || err.code || "Database connection failed",
    });
  }
});

app.use("/api/expenses", expenseRoutes);
app.use("/api/budgets", budgetsRoutes);
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
