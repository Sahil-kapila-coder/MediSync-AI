import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Finance.css";

function Finance() {
  const navigate = useNavigate();

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [filterType, setFilterType] = useState("ALL");

  const [newTransaction, setNewTransaction] = useState({
    type: "INCOME",
    category: "",
    description: "",
    amount: "",
    date: new Date().toISOString().split("T")[0],
  });

  // =========================
  // FETCH TRANSACTIONS
  // =========================
  const fetchTransactions = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5175/api/finance/transactions"
      );

      if (!response.ok) {
        throw new Error("Failed to fetch transactions");
      }

      const data = await response.json();
      setTransactions(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Finance fetch error:", error);
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  // =========================
  // CALCULATIONS
  // =========================
  const totalIncome = useMemo(() => {
    return transactions
      .filter((transaction) => transaction.type === "INCOME")
      .reduce(
        (total, transaction) => total + Number(transaction.amount || 0),
        0
      );
  }, [transactions]);

  const totalExpenses = useMemo(() => {
    return transactions
      .filter((transaction) => transaction.type === "EXPENSE")
      .reduce(
        (total, transaction) => total + Number(transaction.amount || 0),
        0
      );
  }, [transactions]);

  const netProfit = totalIncome - totalExpenses;

  const averageDailyIncome =
    totalIncome > 0 ? Math.round(totalIncome / 30) : 0;

  const averageDailyExpenses =
    totalExpenses > 0 ? Math.round(totalExpenses / 30) : 0;

  const profitMargin =
    totalIncome > 0
      ? ((netProfit / totalIncome) * 100).toFixed(2)
      : "0.00";

  const incomeTransactions = transactions.filter(
    (transaction) => transaction.type === "INCOME"
  );

  const expenseTransactions = transactions.filter(
    (transaction) => transaction.type === "EXPENSE"
  );

  // =========================
  // CATEGORY DATA
  // =========================
  const categoryData = useMemo(() => {
    const categories = {};

    transactions.forEach((transaction) => {
      const category = transaction.category || "Other";

      if (!categories[category]) {
        categories[category] = 0;
      }

      categories[category] += Number(transaction.amount || 0);
    });

    return Object.entries(categories)
      .map(([name, amount]) => ({
        name,
        amount,
        percentage:
          totalIncome + totalExpenses > 0
            ? (
                (amount / (totalIncome + totalExpenses)) *
                100
              ).toFixed(1)
            : "0.0",
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);
  }, [transactions, totalIncome, totalExpenses]);

  const categoryColors = [
    "#2f80ed",
    "#ef4444",
    "#f59e0b",
    "#22a06b",
    "#8b5cf6",
  ];

  // =========================
  // FILTER
  // =========================
  const filteredTransactions =
    filterType === "ALL"
      ? transactions
      : transactions.filter(
          (transaction) => transaction.type === filterType
        );

  // =========================
  // ADD TRANSACTION
  // =========================
  const handleChange = (e) => {
    const { name, value } = e.target;

    setNewTransaction((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddTransaction = async (e) => {
    e.preventDefault();

    if (
      !newTransaction.category ||
      !newTransaction.description ||
      !newTransaction.amount ||
      !newTransaction.date
    ) {
      alert("Please fill all transaction details.");
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:5175/api/finance/transactions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...newTransaction,
            amount: Number(newTransaction.amount),
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to add transaction");
      }

      const savedTransaction = await response.json();

      setTransactions((prev) => [
        savedTransaction,
        ...prev,
      ]);

      setNewTransaction({
        type: "INCOME",
        category: "",
        description: "",
        amount: "",
        date: new Date().toISOString().split("T")[0],
      });

      setShowForm(false);
      alert("Transaction added successfully!");
    } catch (error) {
      console.error("Add transaction error:", error);
      alert("Failed to add transaction. Check backend.");
    }
  };

  // =========================
  // DELETE TRANSACTION
  // =========================
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this transaction?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `http://localhost:5175/api/finance/transactions/${id}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete transaction");
      }

      setTransactions((prev) =>
        prev.filter((transaction) => transaction.id !== id)
      );
    } catch (error) {
      console.error("Delete error:", error);
      alert("Failed to delete transaction.");
    }
  };

  // =========================
  // FORMAT MONEY
  // =========================
  const formatMoney = (amount) => {
    return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
  };

  // =========================
  // DONUT GRADIENT
  // =========================
  const donutStyle = useMemo(() => {
    if (categoryData.length === 0) {
      return {
        background:
          "conic-gradient(#dfe6f2 0deg 360deg)",
      };
    }

    let currentDegree = 0;

    const segments = categoryData.map((item, index) => {
      const degree =
        (Number(item.amount) /
          categoryData.reduce(
            (sum, category) => sum + Number(category.amount),
            0
          )) *
        360;

      const start = currentDegree;
      const end = currentDegree + degree;
      currentDegree = end;

      return `${categoryColors[index]} ${start}deg ${end}deg`;
    });

    return {
      background: `conic-gradient(${segments.join(", ")})`,
    };
  }, [categoryData]);

  return (
    <div className="finance-page">
      {/* ================= HEADER ================= */}

      <div className="finance-top-section">
        <div>
          <p className="finance-eyebrow">
            CLINIC FINANCIAL MANAGEMENT
          </p>

          <h1>Finance Dashboard</h1>

          <p className="finance-description">
            Track your clinic income, expenses and overall growth. 📈
          </p>
        </div>

        <div className="finance-header-actions">
          <button
            className="dashboard-btn"
            onClick={() => navigate("/dashboard")}
          >
            ← Dashboard
          </button>

          <button
            className="add-transaction-btn"
            onClick={() => setShowForm(true)}
          >
            <span>＋</span> Add Transaction
          </button>
        </div>
      </div>

      {/* ================= ADD FORM ================= */}

      {showForm && (
        <div className="transaction-modal-overlay">
          <div className="transaction-modal">
            <div className="transaction-modal-header">
              <div>
                <p>CLINIC FINANCE</p>
                <h2>Add New Transaction</h2>
              </div>

              <button
                className="close-modal-btn"
                onClick={() => setShowForm(false)}
              >
                ✕
              </button>
            </div>

            <form
              className="transaction-form"
              onSubmit={handleAddTransaction}
            >
              <div className="transaction-form-grid">
                <div className="finance-form-group">
                  <label>Transaction Type</label>

                  <select
                    name="type"
                    value={newTransaction.type}
                    onChange={handleChange}
                  >
                    <option value="INCOME">Income</option>
                    <option value="EXPENSE">Expense</option>
                  </select>
                </div>

                <div className="finance-form-group">
                  <label>Date</label>

                  <input
                    type="date"
                    name="date"
                    value={newTransaction.date}
                    onChange={handleChange}
                  />
                </div>

                <div className="finance-form-group">
                  <label>Category</label>

                  <input
                    type="text"
                    name="category"
                    placeholder="e.g. Consultation Fees"
                    value={newTransaction.category}
                    onChange={handleChange}
                  />
                </div>

                <div className="finance-form-group">
                  <label>Amount (₹)</label>

                  <input
                    type="number"
                    name="amount"
                    placeholder="Enter amount"
                    value={newTransaction.amount}
                    onChange={handleChange}
                  />
                </div>

                <div className="finance-form-group full-form-group">
                  <label>Description</label>

                  <input
                    type="text"
                    name="description"
                    placeholder="Enter transaction description"
                    value={newTransaction.description}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="transaction-form-actions">
                <button
                  type="button"
                  className="cancel-transaction-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-transaction-btn"
                >
                  Save Transaction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= TOP STAT CARDS ================= */}

      <div className="finance-stat-cards">
        {/* INCOME */}

        <div className="finance-stat-card income-card">
          <div className="stat-card-top">
            <div className="stat-icon income-icon">
              💰
            </div>

            <div className="stat-growth positive-growth">
              ↑ 18.2%
            </div>
          </div>

          <div className="stat-main-content">
            <div>
              <p className="stat-label">Total Income</p>

              <h2>{formatMoney(totalIncome)}</h2>

              <p className="stat-subtext">
                All recorded income
              </p>
            </div>
          </div>

          <div className="mini-chart income-chart">
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>

        {/* EXPENSE */}

        <div className="finance-stat-card expense-card">
          <div className="stat-card-top">
            <div className="stat-icon expense-icon">
              💼
            </div>

            <div className="stat-growth negative-growth">
              ↑ 8.7%
            </div>
          </div>

          <div className="stat-main-content">
            <div>
              <p className="stat-label">Total Expenses</p>

              <h2>{formatMoney(totalExpenses)}</h2>

              <p className="stat-subtext">
                All recorded expenses
              </p>
            </div>
          </div>

          <div className="mini-chart expense-chart">
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>

        {/* PROFIT */}

        <div className="finance-stat-card profit-card">
          <div className="stat-card-top">
            <div className="stat-icon profit-icon">
              📊
            </div>

            <div className="stat-growth positive-growth">
              ↑ 29.5%
            </div>
          </div>

          <div className="stat-main-content">
            <div>
              <p className="stat-label">Net Profit</p>

              <h2
                className={
                  netProfit >= 0
                    ? "profit-positive"
                    : "profit-negative"
                }
              >
                {formatMoney(netProfit)}
              </h2>

              <p className="stat-subtext">
                {netProfit >= 0
                  ? "Your clinic is profitable"
                  : "Your clinic is currently in loss"}
              </p>
            </div>
          </div>

          <div className="mini-chart profit-chart">
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
      </div>

      {/* ================= MIDDLE SECTION ================= */}

      <div className="finance-middle-grid">
        {/* MONTH OVERVIEW */}

        <div className="overview-card">
          <div className="section-title-row">
            <div className="section-title-icon">
              🗓️
            </div>

            <div>
              <h3>Overview This Month</h3>
              <p>Quick financial performance summary</p>
            </div>
          </div>

          <div className="overview-items">
            <div className="overview-item">
              <div className="overview-circle blue-circle">
                ₹
              </div>

              <div>
                <p>Total Transactions</p>
                <h3>{transactions.length}</h3>
                <span>This Month</span>
              </div>
            </div>

            <div className="overview-item">
              <div className="overview-circle green-circle">
                ↑
              </div>

              <div>
                <p>Avg. Daily Income</p>
                <h3>{formatMoney(averageDailyIncome)}</h3>
                <span>Per Day</span>
              </div>
            </div>

            <div className="overview-item">
              <div className="overview-circle orange-circle">
                ↓
              </div>

              <div>
                <p>Avg. Daily Expenses</p>
                <h3>{formatMoney(averageDailyExpenses)}</h3>
                <span>Per Day</span>
              </div>
            </div>

            <div className="overview-item">
              <div className="overview-circle purple-circle">
                📈
              </div>

              <div>
                <p>Profit Margin</p>
                <h3>{profitMargin}%</h3>
                <span>This Month</span>
              </div>
            </div>
          </div>
        </div>

        {/* TOP CATEGORIES */}

        <div className="categories-card">
          <div className="section-title-row">
            <div className="section-title-icon">
              🥧
            </div>

            <div>
              <h3>Top Categories</h3>
              <p>Your biggest financial categories</p>
            </div>
          </div>

          <div className="category-content">
            <div className="donut-wrapper">
              <div
                className="donut-chart"
                style={donutStyle}
              >
                <div className="donut-center">
                  <span>Total</span>
                  <strong>
                    {formatMoney(totalIncome + totalExpenses)}
                  </strong>
                </div>
              </div>
            </div>

            <div className="category-list">
              {categoryData.length === 0 ? (
                <p className="empty-category-text">
                  No category data yet
                </p>
              ) : (
                categoryData.map((category, index) => (
                  <div
                    className="category-row"
                    key={category.name}
                  >
                    <div className="category-name">
                      <span
                        className="category-dot"
                        style={{
                          background:
                            categoryColors[index],
                        }}
                      ></span>

                      <span>{category.name}</span>
                    </div>

                    <div className="category-amount">
                      <strong>
                        {formatMoney(category.amount)}
                      </strong>

                      <span>
                        {category.percentage}%
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ================= BOTTOM SECTION ================= */}

      <div className="finance-bottom-grid">
        {/* TRANSACTION HISTORY */}

        <div className="transaction-history-card">
          <div className="transaction-history-header">
            <div>
              <div className="history-title">
                <span className="history-title-icon">
                  📋
                </span>

                <div>
                  <h3>Transaction History</h3>
                  <p>All income and expense records.</p>
                </div>
              </div>
            </div>

            <div className="history-actions">
              <select
                className="filter-select"
                value={filterType}
                onChange={(e) =>
                  setFilterType(e.target.value)
                }
              >
                <option value="ALL">⚱ All</option>
                <option value="INCOME">Income</option>
                <option value="EXPENSE">Expense</option>
              </select>

              <button
                className="refresh-btn"
                onClick={fetchTransactions}
              >
                ↻ Refresh
              </button>
            </div>
          </div>

          <div className="transaction-table-wrapper">
            <table className="transaction-table">
              <thead>
                <tr>
                  <th>DATE</th>
                  <th>TYPE</th>
                  <th>CATEGORY</th>
                  <th>DESCRIPTION</th>
                  <th>AMOUNT</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="table-message"
                    >
                      Loading transactions...
                    </td>
                  </tr>
                ) : filteredTransactions.length === 0 ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="table-message"
                    >
                      <div className="empty-transaction">
                        <span>💳</span>
                        <h3>No Transactions Yet</h3>
                        <p>
                          Add your first income or expense
                          transaction.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredTransactions
                    .slice(0, 6)
                    .map((transaction) => (
                      <tr key={transaction.id}>
                        <td>
                          {transaction.date || "-"}
                        </td>

                        <td>
                          <span
                            className={`transaction-badge ${
                              transaction.type === "INCOME"
                                ? "income-badge"
                                : "expense-badge"
                            }`}
                          >
                            {transaction.type === "INCOME"
                              ? "INCOME ↑"
                              : "EXPENSE ↓"}
                          </span>
                        </td>

                        <td>
                          <div className="table-category">
                            <span className="table-category-icon">
                              {transaction.type === "INCOME"
                                ? "💰"
                                : "💳"}
                            </span>

                            {transaction.category}
                          </div>
                        </td>

                        <td>
                          {transaction.description}
                        </td>

                        <td
                          className={
                            transaction.type === "INCOME"
                              ? "income-amount"
                              : "expense-amount"
                          }
                        >
                          {transaction.type === "INCOME"
                            ? "+"
                            : "-"}
                          {formatMoney(transaction.amount)}
                        </td>

                        <td>
                          <button
                            className="delete-transaction-btn"
                            onClick={() =>
                              handleDelete(
                                transaction.id
                              )
                            }
                          >
                            🗑
                          </button>
                        </td>
                      </tr>
                    ))
                )}
              </tbody>
            </table>
          </div>

          {transactions.length > 6 && (
            <div className="view-all-wrapper">
              <button className="view-all-btn">
                View All Transactions ↓
              </button>
            </div>
          )}
        </div>

        {/* RIGHT CASH FLOW */}

        <div className="cash-flow-column">
          <div className="cash-flow-card">
            <div className="cash-flow-title">
              <span>〽️</span>

              <div>
                <h3>Cash Flow This Month</h3>
                <p>Current financial position</p>
              </div>
            </div>

            <div className="cash-flow-item">
              <div className="cash-flow-label">
                <span>Income</span>
                <strong className="cash-income">
                  {formatMoney(totalIncome)}
                </strong>
              </div>

              <div className="progress-track">
                <div
                  className="progress-bar income-progress"
                  style={{
                    width: `${
                      totalIncome + totalExpenses > 0
                        ? (totalIncome /
                            (totalIncome +
                              totalExpenses)) *
                          100
                        : 0
                    }%`,
                  }}
                ></div>
              </div>
            </div>

            <div className="cash-flow-item">
              <div className="cash-flow-label">
                <span>Expenses</span>
                <strong className="cash-expense">
                  {formatMoney(totalExpenses)}
                </strong>
              </div>

              <div className="progress-track">
                <div
                  className="progress-bar expense-progress"
                  style={{
                    width: `${
                      totalIncome + totalExpenses > 0
                        ? (totalExpenses /
                            (totalIncome +
                              totalExpenses)) *
                          100
                        : 0
                    }%`,
                  }}
                ></div>
              </div>
            </div>

            <div className="cash-flow-item">
              <div className="cash-flow-label">
                <span>Profit</span>
                <strong className="cash-profit">
                  {formatMoney(netProfit)}
                </strong>
              </div>

              <div className="progress-track">
                <div
                  className="progress-bar profit-progress"
                  style={{
                    width: `${
                      totalIncome > 0
                        ? Math.max(
                            0,
                            Math.min(
                              100,
                              (netProfit / totalIncome) *
                                100
                            )
                          )
                        : 0
                    }%`,
                  }}
                ></div>
              </div>
            </div>
          </div>

          {/* GREAT GOING CARD */}

          <div className="great-going-card">
            <div className="great-going-icon">
              💰
            </div>

            <div className="great-going-content">
              <h3>
                {netProfit >= 0
                  ? "Great Going! 🎉"
                  : "Keep Going! 💪"}
              </h3>

              <p>
                {netProfit >= 0
                  ? "Your clinic is performing well this month."
                  : "Add more income and manage expenses for better growth."}
              </p>

              <span>
                {netProfit >= 0
                  ? "Keep growing! 🚀"
                  : "Better days ahead! 📈"}
              </span>
            </div>
          </div>

          {/* MONTHLY REPORT BUTTON */}

          <button
            className="monthly-report-btn"
            onClick={() =>
              navigate("/monthly-report")
            }
          >
            📊 Open Monthly Report
            <span>→</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default Finance;