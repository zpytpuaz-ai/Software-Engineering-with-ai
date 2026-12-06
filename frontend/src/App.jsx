import { useEffect, useState } from "react";

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [note, setNote] = useState("");

  const [budgets, setBudgets] = useState([]);
  const [budgetCategory, setBudgetCategory] = useState("Food");
  const [monthlyLimit, setMonthlyLimit] = useState("");

  async function fetchExpenses() {
    try {
      const res = await fetch("http://localhost:5000/api/expenses");
      if (!res.ok) throw new Error("Failed to load expenses");
      const data = await res.json();
      setExpenses(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function fetchBudgets() {
    try {
      const res = await fetch("http://localhost:5000/api/budgets");
      if (!res.ok) throw new Error("Failed to load budgets");
      const data = await res.json();
      setBudgets(data);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    fetchExpenses();
    fetchBudgets();
  }, []);

  async function handleAddExpense(e) {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch("http://localhost:5000/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          amount: Number(amount),
          category,
          note,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to save expense");
      }

      await fetchExpenses();
      setTitle("");
      setAmount("");
      setNote("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteExpense(id) {
    setError("");

    try {
      const res = await fetch(`http://localhost:5000/api/expenses/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to delete expense");
      }

      setExpenses((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSaveBudget(e) {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch("http://localhost:5000/api/budgets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: budgetCategory,
          monthly_limit: Number(monthlyLimit),
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to save budget");
      }

      await fetchBudgets();
      setMonthlyLimit("");
    } catch (err) {
      setError(err.message);
    }
  }

  const spentByCategory = expenses.reduce((acc, item) => {
    const key = item.category || "Other";
    acc[key] = (acc[key] || 0) + Number(item.amount || 0);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-2xl mx-auto bg-white p-6 rounded-xl shadow-sm border">
        <h1 className="text-2xl font-bold mb-4">
          Smart Expense & Budget Tracker
        </h1>

        <form
          onSubmit={handleAddExpense}
          className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6"
        >
          <input
            type="text"
            placeholder="Title (e.g. Lunch)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="border rounded-lg px-3 py-2"
          />
          <input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            className="border rounded-lg px-3 py-2"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="border rounded-lg px-3 py-2"
          >
            <option value="Food">Food</option>
            <option value="Transport">Transport</option>
            <option value="Bills">Bills</option>
            <option value="Shopping">Shopping</option>
            <option value="Other">Other</option>
          </select>
          <input
            type="text"
            placeholder="Note (optional)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="border rounded-lg px-3 py-2"
          />
          <button
            type="submit"
            className="sm:col-span-2 bg-slate-900 text-white font-medium py-2 rounded-lg hover:bg-slate-800 cursor-pointer"
          >
            Add Expense
          </button>
        </form>

        <form
          onSubmit={handleSaveBudget}
          className="flex flex-col sm:flex-row gap-2 mb-4"
        >
          <select
            value={budgetCategory}
            onChange={(e) => setBudgetCategory(e.target.value)}
            className="border rounded-lg px-3 py-2 bg-white"
          >
            <option value="Food">Food</option>
            <option value="Transport">Transport</option>
            <option value="Bills">Bills</option>
            <option value="Shopping">Shopping</option>
            <option value="Other">Other</option>
          </select>
          <input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="Monthly limit"
            value={monthlyLimit}
            onChange={(e) => setMonthlyLimit(e.target.value)}
            required
            className="border rounded-lg px-3 py-2 bg-white flex-1"
          />
          <button
            type="submit"
            className="bg-slate-900 text-white font-medium px-4 py-2 rounded-lg hover:bg-slate-800 cursor-pointer"
          >
            Save Budget
          </button>
        </form>

        {budgets.length > 0 && (
          <div className="mb-6 space-y-2">
            {budgets.map((b) => {
              const spent = spentByCategory[b.category] || 0;
              const limit = Number(b.monthly_limit || 0);
              return (
                <div
                  key={b.id || b.category}
                  className="flex justify-between text-sm bg-slate-50 px-3 py-2 rounded-lg border"
                >
                  <span className="font-medium">{b.category}</span>
                  <span>
                    {spent.toFixed(2)} / {limit.toFixed(2)}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {loading && <p className="text-slate-500">Loading expenses...</p>}
        {error && <p className="text-red-600 mb-3">{error}</p>}

        <ul className="divide-y">
          {expenses.map((item) => (
            <li
              key={item.id}
              className="py-3 flex items-center justify-between"
            >
              <div>
                <p className="font-medium">{item.title}</p>
                <p className="text-sm text-slate-500">{item.category}</p>
              </div>
              <span className="font-semibold">{item.amount}</span>
              <button
                type="button"
                onClick={() => handleDeleteExpense(item.id)}
                className="text-sm text-red-600 hover:underline cursor-pointer"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}