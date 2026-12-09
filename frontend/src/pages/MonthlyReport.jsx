import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/MonthlyReport.css";

function MonthlyReport() {
  const navigate = useNavigate();

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedMonth, setSelectedMonth] = useState(
    new Date().getMonth() + 1
  );

  const [selectedYear, setSelectedYear] = useState(
    new Date().getFullYear()
  );

  // ================================
  // FETCH FINANCE DATA
  // ================================
  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5173/api/finance"
      );

      if (!response.ok) {
        throw new Error("Failed to fetch finance data");
      }

      const data = await response.json();

      setTransactions(
        Array.isArray(data) ? data : []
      );
    } catch (error) {
      console.error(
        "Error fetching finance data:",
        error
      );
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  // ================================
  // MONTH NAMES
  // ================================
  const months = [
    { value: 1, name: "January" },
    { value: 2, name: "February" },
    { value: 3, name: "March" },
    { value: 4, name: "April" },
    { value: 5, name: "May" },
    { value: 6, name: "June" },
    { value: 7, name: "July" },
    { value: 8, name: "August" },
    { value: 9, name: "September" },
    { value: 10, name: "October" },
    { value: 11, name: "November" },
    { value: 12, name: "December" },
  ];

  const selectedMonthName =
    months.find(
      (month) => month.value === selectedMonth
    )?.name || "";

  // ================================
  // FILTER SELECTED MONTH DATA
  // ================================
  const selectedTransactions = transactions.filter(
    (transaction) => {
      if (!transaction.date) return false;

      const transactionDate = new Date(
        transaction.date
      );

      return (
        transactionDate.getMonth() + 1 ===
          Number(selectedMonth) &&
        transactionDate.getFullYear() ===
          Number(selectedYear)
      );
    }
  );

  // ================================
  // CALCULATE INCOME & EXPENSE
  // ================================
  const totalIncome = selectedTransactions
    .filter(
      (transaction) =>
        transaction.type?.toLowerCase() ===
        "income"
    )
    .reduce(
      (total, transaction) =>
        total +
        Number(
          transaction.amount || 0
        ),
      0
    );

  const totalExpense = selectedTransactions
    .filter(
      (transaction) =>
        transaction.type?.toLowerCase() ===
        "expense"
    )
    .reduce(
      (total, transaction) =>
        total +
        Number(
          transaction.amount || 0
        ),
      0
    );

  const netProfit = totalIncome - totalExpense;

  // ================================
  // PREVIOUS MONTH CALCULATION
  // ================================
  let previousMonth = selectedMonth - 1;
  let previousYear = selectedYear;

  if (previousMonth === 0) {
    previousMonth = 12;
    previousYear = selectedYear - 1;
  }

  const previousMonthTransactions =
    transactions.filter((transaction) => {
      if (!transaction.date) return false;

      const transactionDate = new Date(
        transaction.date
      );

      return (
        transactionDate.getMonth() + 1 ===
          Number(previousMonth) &&
        transactionDate.getFullYear() ===
          Number(previousYear)
      );
    });

  const previousIncome =
    previousMonthTransactions
      .filter(
        (transaction) =>
          transaction.type?.toLowerCase() ===
          "income"
      )
      .reduce(
        (total, transaction) =>
          total +
          Number(
            transaction.amount || 0
          ),
        0
      );

  const previousExpense =
    previousMonthTransactions
      .filter(
        (transaction) =>
          transaction.type?.toLowerCase() ===
          "expense"
      )
      .reduce(
        (total, transaction) =>
          total +
          Number(
            transaction.amount || 0
          ),
        0
      );

  const previousProfit =
    previousIncome - previousExpense;

  // ================================
  // GROWTH PERCENTAGE
  // ================================
  let growthPercentage = 0;

  if (previousProfit !== 0) {
    growthPercentage =
      ((netProfit - previousProfit) /
        Math.abs(previousProfit)) *
      100;
  } else if (
    netProfit > 0 &&
    previousProfit === 0
  ) {
    growthPercentage = 100;
  }

  growthPercentage = Math.round(
    growthPercentage
  );

  const progressWidth =
    Math.min(
      Math.max(
        Math.abs(growthPercentage),
        0
      ),
      100
    );

  // ================================
  // FORMAT CURRENCY
  // ================================
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat(
      "en-IN",
      {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }
    ).format(amount || 0);
  };

  // ================================
  // DOWNLOAD MONTHLY REPORT
  // ================================
  const handleDownloadReport = () => {
    const reportContent = `
MEDISYNC AI - MONTHLY FINANCIAL REPORT

Report Period: ${selectedMonthName} ${selectedYear}

----------------------------------------
FINANCIAL SUMMARY
----------------------------------------

Total Income: ${formatCurrency(totalIncome)}
Total Expenses: ${formatCurrency(totalExpense)}
Net ${netProfit >= 0 ? "Profit" : "Loss"}: ${formatCurrency(
      Math.abs(netProfit)
    )}

Previous Month Profit/Loss: ${formatCurrency(
      previousProfit
    )}

Overall Growth: ${growthPercentage}%

Total Transactions: ${
      selectedTransactions.length
    }

----------------------------------------
TRANSACTION DETAILS
----------------------------------------

${selectedTransactions
  .map(
    (transaction, index) => `
${index + 1}. ${
      transaction.date || "N/A"
    }
Type: ${transaction.type || "N/A"}
Category: ${
      transaction.category || "N/A"
    }
Description: ${
      transaction.description || "N/A"
    }
Amount: ${formatCurrency(
      transaction.amount
    )}

`
  )
  .join("")}

----------------------------------------
Generated by MediSync AI
    `;

    const blob = new Blob(
      [reportContent],
      {
        type: "text/plain",
      }
    );

    const url =
      window.URL.createObjectURL(blob);

    const link =
      document.createElement("a");

    link.href = url;

    link.download = `MediSync-Monthly-Report-${selectedMonthName}-${selectedYear}.txt`;

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    window.URL.revokeObjectURL(url);
  };

  // ================================
  // LOADING
  // ================================
  if (loading) {
    return (
      <div className="report-loading">
        Loading monthly report...
      </div>
    );
  }

  // ================================
  // UI
  // ================================
  return (
    <div className="monthly-report-page">

      {/* HEADER */}
      <header className="monthly-report-header">
        <div>
          <p className="report-tag">
            FINANCIAL ANALYTICS
          </p>

          <h1>Monthly Report</h1>

          <p className="monthly-report-subtitle">
            Track your monthly income,
            expenses, profit and overall
            business growth.
          </p>
        </div>

        <button
          className="download-report-btn"
          onClick={handleDownloadReport}
        >
          ⬇ Download Report
        </button>
      </header>

      {/* REPORT CONTROLS */}
      <section className="report-controls">

        <div className="report-controls-left">
          <span>Viewing report for</span>

          <strong>
            {selectedMonthName}{" "}
            {selectedYear}
          </strong>
        </div>

        <div
          style={{
            display: "flex",
            gap: "10px",
          }}
        >
          <select
            className="month-selector"
            value={selectedMonth}
            onChange={(e) =>
              setSelectedMonth(
                Number(e.target.value)
              )
            }
          >
            {months.map((month) => (
              <option
                key={month.value}
                value={month.value}
              >
                {month.name}
              </option>
            ))}
          </select>

          <select
            className="month-selector"
            value={selectedYear}
            onChange={(e) =>
              setSelectedYear(
                Number(e.target.value)
              )
            }
          >
            <option value={2025}>
              2025
            </option>

            <option value={2026}>
              2026
            </option>

            <option value={2027}>
              2027
            </option>
          </select>
        </div>
      </section>

      {/* SUMMARY CARDS */}
      <section className="report-summary-grid">

        <div className="report-summary-card income">
          <p className="summary-card-label">
            💰 Total Income
          </p>

          <h2 className="summary-card-value">
            {formatCurrency(totalIncome)}
          </h2>

          <span className="summary-card-change positive">
            ↑ Monthly earnings
          </span>
        </div>

        <div className="report-summary-card expense">
          <p className="summary-card-label">
            💸 Total Expenses
          </p>

          <h2 className="summary-card-value">
            {formatCurrency(totalExpense)}
          </h2>

          <span className="summary-card-change negative">
            Monthly spending
          </span>
        </div>

        <div className="report-summary-card profit">
          <p className="summary-card-label">
            📊 Net Profit / Loss
          </p>

          <h2 className="summary-card-value">
            {formatCurrency(
              Math.abs(netProfit)
            )}
          </h2>

          <span
            className={`summary-card-change ${
              netProfit >= 0
                ? "positive"
                : "negative"
            }`}
          >
            {netProfit >= 0
              ? "↑ Profit this month"
              : "↓ Loss this month"}
          </span>
        </div>

        <div className="report-summary-card growth">
          <p className="summary-card-label">
            📈 Overall Growth
          </p>

          <h2 className="summary-card-value">
            {growthPercentage}%
          </h2>

          <span
            className={`summary-card-change ${
              growthPercentage >= 0
                ? "positive"
                : "negative"
            }`}
          >
            Compared with previous month
          </span>
        </div>

      </section>

      {/* MAIN CONTENT */}
      <section className="report-content-grid">

        {/* TRANSACTION DETAILS */}
        <div className="monthly-report-card">

          <div className="monthly-report-card-header">
            <div>
              <h2>
                Monthly Transactions
              </h2>

              <p>
                Complete financial activity
                for {selectedMonthName}
              </p>
            </div>

            <strong>
              {selectedTransactions.length}{" "}
              Transactions
            </strong>
          </div>

          {selectedTransactions.length === 0 ? (
            <div className="no-report-data">
              <h3>
                No transactions found
              </h3>

              <p>
                Add income or expenses in
                the Finance section to
                generate your monthly
                report.
              </p>

              <button
                className="download-report-btn"
                onClick={() =>
                  navigate("/finance")
                }
                style={{
                  marginTop: "15px",
                }}
              >
                Go to Finance
              </button>
            </div>
          ) : (
            <div className="report-table-wrapper">

              <table className="report-table">

                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Category</th>
                    <th>Description</th>
                    <th>Amount</th>
                  </tr>
                </thead>

                <tbody>
                  {selectedTransactions.map(
                    (transaction, index) => (
                      <tr
                        key={
                          transaction.id ||
                          index
                        }
                      >
                        <td>
                          {transaction.date ||
                            "N/A"}
                        </td>

                        <td>
                          <span
                            className={`transaction-type ${
                              transaction.type?.toLowerCase() ||
                              ""
                            }`}
                          >
                            {transaction.type ||
                              "N/A"}
                          </span>
                        </td>

                        <td>
                          {transaction.category ||
                            "General"}
                        </td>

                        <td>
                          {transaction.description ||
                            "-"}
                        </td>

                        <td
                          className={`transaction-amount ${
                            transaction.type?.toLowerCase() ||
                            ""
                          }`}
                        >
                          {transaction.type?.toLowerCase() ===
                          "income"
                            ? "+"
                            : "-"}
                          {formatCurrency(
                            transaction.amount
                          )}
                        </td>
                      </tr>
                    )
                  )}
                </tbody>

              </table>
            </div>
          )}

        </div>

        {/* PROFIT / LOSS */}
        <div className="monthly-report-card profit-loss-card">

          <div className="profit-loss-icon">
            {netProfit >= 0
              ? "📈"
              : "📉"}
          </div>

          <h2>
            {netProfit >= 0
              ? "Monthly Profit"
              : "Monthly Loss"}
          </h2>

          <div
            className={`profit-loss-value ${
              netProfit >= 0
                ? "profit"
                : "loss"
            }`}
          >
            {formatCurrency(
              Math.abs(netProfit)
            )}
          </div>

          <p>
            {netProfit >= 0
              ? "Great! Your income is higher than your expenses this month."
              : "Your expenses are higher than your income this month."}
          </p>

        </div>

      </section>

      {/* OVERALL GROWTH */}
      <section className="growth-section">

        <div className="growth-card">

          <div className="growth-card-top">

            <div>
              <h2>
                Overall Business Growth
              </h2>

              <p>
                Performance comparison
                with the previous month.
              </p>
            </div>

            <div className="growth-percentage">
              {growthPercentage >= 0
                ? "+"
                : ""}
              {growthPercentage}%
            </div>

          </div>

          <div className="growth-progress">
            <div
              className="growth-progress-bar"
              style={{
                width: `${progressWidth}%`,
              }}
            ></div>
          </div>

          <div className="growth-footer">
            <span>
              Previous:{" "}
              {formatCurrency(
                previousProfit
              )}
            </span>

            <span>
              Current:{" "}
              {formatCurrency(netProfit)}
            </span>
          </div>

        </div>

      </section>

    </div>
  );
}

export default MonthlyReport;