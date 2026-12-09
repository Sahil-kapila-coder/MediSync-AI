import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  // ================= USER ROLE =================

  const userRole = localStorage.getItem("role")?.toUpperCase();
  const userName = localStorage.getItem("fullName") || "User";

  const isAdmin = userRole === "ADMIN";
  const isDoctor = userRole === "DOCTOR";

  // ================= STATES =================

  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState("Just now");

  // ================= THEME =================

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") || "light";

    if (savedTheme === "dark") {
      document.body.classList.add("dark-theme");
    } else {
      document.body.classList.remove("dark-theme");
    }
  }, []);

  // ================= LOAD DASHBOARD DATA =================

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const [patientsResponse, appointmentsResponse] = await Promise.all([
        fetch("http://localhost:5175/api/patients"),
        fetch("http://localhost:5175/api/appointments"),
      ]);

      const patientsData = patientsResponse.ok
        ? await patientsResponse.json()
        : [];

      const appointmentsData = appointmentsResponse.ok
        ? await appointmentsResponse.json()
        : [];

      setPatients(Array.isArray(patientsData) ? patientsData : []);
      setAppointments(
        Array.isArray(appointmentsData) ? appointmentsData : []
      );

      // ================= MEDICAL RECORDS =================

      try {
        const recordsResponse = await fetch(
          "http://localhost:5175/api/medical-records"
        );

        if (recordsResponse.ok) {
          const recordsData = await recordsResponse.json();

          setMedicalRecords(
            Array.isArray(recordsData) ? recordsData : []
          );
        } else {
          setMedicalRecords([]);
        }
      } catch (error) {
        console.error("Medical records error:", error);
        setMedicalRecords([]);
      }

      setLastUpdated(
        new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    } catch (error) {
      console.error("Dashboard data error:", error);
    } finally {
      setLoading(false);
    }
  };

  // ================= REFRESH =================

  const handleRefresh = () => {
    fetchDashboardData();
  };

  // ================= LOGOUT =================

  const handleLogout = () => {
    localStorage.removeItem("userId");
    localStorage.removeItem("fullName");
    localStorage.removeItem("email");
    localStorage.removeItem("role");
    localStorage.removeItem("isLoggedIn");

    navigate("/", { replace: true });
  };

  // ================= DATE =================

  const today = new Date().toISOString().split("T")[0];

  // ================= APPOINTMENT COUNTS =================

  const scheduledAppointments = appointments.filter(
    (appointment) =>
      appointment.status?.toLowerCase() === "scheduled"
  );

  const completedAppointments = appointments.filter(
    (appointment) =>
      appointment.status?.toLowerCase() === "completed"
  );

  const cancelledAppointments = appointments.filter((appointment) => {
    const status = appointment.status?.toLowerCase();

    return status === "cancelled" || status === "canceled";
  });

  const todayAppointments = appointments.filter(
    (appointment) => appointment.date === today
  );

  const todayScheduled = todayAppointments.filter(
    (appointment) =>
      appointment.status?.toLowerCase() === "scheduled"
  ).length;

  const todayCompleted = todayAppointments.filter(
    (appointment) =>
      appointment.status?.toLowerCase() === "completed"
  ).length;

  const totalAppointments = appointments.length;

  // ================= PERCENTAGE =================

  const getPercentage = (value) => {
    if (totalAppointments === 0) return 0;

    return Math.round((value / totalAppointments) * 100);
  };

  const scheduledPercentage = getPercentage(
    scheduledAppointments.length
  );

  const completedPercentage = getPercentage(
    completedAppointments.length
  );

  const cancelledPercentage = getPercentage(
    cancelledAppointments.length
  );

  // ================= UPCOMING APPOINTMENTS =================

  const upcomingAppointments = appointments
    .filter(
      (appointment) =>
        appointment.date === today &&
        appointment.status?.toLowerCase() === "scheduled"
    )
    .slice(0, 5);

  const aiReportsToday = 0;

  return (
    <div className="dashboard">

      {/* ================= SIDEBAR ================= */}

      <aside className="sidebar">

        {/* BRAND */}

        <div className="dashboard-brand">

          <div className="dashboard-logo medical-logo">
            <svg
              viewBox="0 0 64 64"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M6 35H17L23 23L30 44L37 28L42 35H58"
                stroke="white"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />

              <circle
                cx="50"
                cy="16"
                r="10"
                fill="rgba(255,255,255,0.18)"
              />

              <path
                d="M50 11V21M45 16H55"
                stroke="white"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <h2>
            MediSync <span>AI</span>
          </h2>

        </div>

        {/* ================= SIDEBAR MENU ================= */}

        <nav className="sidebar-menu">

          <button
            className="menu-item active"
            onClick={() => navigate("/dashboard")}
          >
            <span className="menu-icon">📊</span>
            <span>Dashboard</span>
          </button>

          <button
            className="menu-item"
            onClick={() => navigate("/patients")}
          >
            <span className="menu-icon">👤</span>
            <span>Patients</span>
          </button>

          <button
            className="menu-item"
            onClick={() => navigate("/appointments")}
          >
            <span className="menu-icon">📅</span>
            <span>Appointments</span>
          </button>

          {(isAdmin || isDoctor) && (
            <button
              className="menu-item"
              onClick={() =>
                navigate("/ai-health-insights")
              }
            >
              <span className="menu-icon">🤖</span>
              <span>AI Health Insights</span>
            </button>
          )}

          {isAdmin && (
            <button
              className="menu-item"
              onClick={() => navigate("/finance")}
            >
              <span className="menu-icon">💰</span>
              <span>Finance</span>
            </button>
          )}

          {isAdmin && (
            <button
              className="menu-item"
              onClick={() =>
                navigate("/monthly-report")
              }
            >
              <span className="menu-icon">📈</span>
              <span>Monthly Report</span>
            </button>
          )}

        </nav>

        {/* ================= SIDEBAR BOTTOM ================= */}

        <div className="sidebar-bottom">

          <button
            className="menu-item"
            onClick={() => navigate("/settings")}
          >
            <span className="menu-icon">⚙️</span>
            <span>Settings</span>
          </button>

          <button
            className="logout-button"
            onClick={handleLogout}
          >
            <span className="menu-icon">🚪</span>
            <span>Logout</span>
          </button>

        </div>

      </aside>

      {/* ================= MAIN CONTENT ================= */}

      <main className="dashboard-main">

        {/* ================= HEADER ================= */}

        <header className="dashboard-header">

          <div>

            <p className="welcome-text">
              Welcome back, {userName} 👋
            </p>

            <h1>Healthcare Dashboard</h1>

            <div className="live-status">
              <span className="live-dot"></span>

              <span>
                Live data • Last updated: {lastUpdated}
              </span>
            </div>

          </div>

          <div className="header-actions">

            <button
              className="refresh-button"
              onClick={handleRefresh}
            >
              ↻ Refresh
            </button>

            {/* NOTIFICATION */}
            <div className="notification">
              🔔
            </div>

            {/* CLICKABLE USER PROFILE */}
            <div
              className="user-profile"
              onClick={() => navigate("/profile")}
              style={{ cursor: "pointer" }}
              title="Go to Profile"
            >

              <div className="profile-avatar">
                {userName.charAt(0).toUpperCase()}
              </div>

              <div className="profile-info">
                <strong>{userName}</strong>
                <p>{userRole || "Healthcare User"}</p>
              </div>

            </div>

          </div>

        </header>

        {/* ================= TOP STATS ================= */}

        <section className="stats-grid">

          <div className="stat-card patients-stat">

            <div className="stat-icon patients-icon">
              👥
            </div>

            <div className="stat-details">

              <p>Total Patients</p>

              <h2>
                {loading ? "..." : patients.length}
              </h2>

              <span className="neutral-stat">
                👤 Registered patients
              </span>

            </div>

          </div>

          <div className="stat-card appointments-stat">

            <div className="stat-icon appointments-icon">
              📅
            </div>

            <div className="stat-details">

              <p>Appointments Today</p>

              <h2>
                {loading
                  ? "..."
                  : todayAppointments.length}
              </h2>

              <span className="appointment-summary">
                {todayScheduled} scheduled •{" "}
                {todayCompleted} completed
              </span>

            </div>

          </div>

          <div className="stat-card records-stat">

            <div className="stat-icon records-icon">
              📋
            </div>

            <div className="stat-details">

              <p>Medical Records</p>

              <h2>
                {loading
                  ? "..."
                  : medicalRecords.length}
              </h2>

              <span className="neutral-stat">
                🗂️ Total available records
              </span>

            </div>

          </div>

          {(isAdmin || isDoctor) && (
            <div className="stat-card ai-stat">

              <div className="stat-icon ai-stat-icon">
                🤖
              </div>

              <div className="stat-details">

                <p>AI Reports</p>

                <h2>{aiReportsToday}</h2>

                <span className="ai-summary">
                  Processed today
                </span>

              </div>

            </div>
          )}

        </section>

        {/* ================= FINANCE QUICK ACTIONS ================= */}

        {isAdmin && (
          <section
            className="stats-grid"
            style={{ marginTop: "10px" }}
          >

            <div
              className="stat-card"
              style={{ cursor: "pointer" }}
              onClick={() => navigate("/finance")}
            >

              <div className="stat-icon patients-icon">
                💰
              </div>

              <div className="stat-details">

                <p>Finance & Profit</p>

                <h2>₹</h2>

                <span className="neutral-stat">
                  Track income, expenses & profit/loss
                </span>

              </div>

            </div>

            <div
              className="stat-card"
              style={{ cursor: "pointer" }}
              onClick={() =>
                navigate("/monthly-report")
              }
            >

              <div className="stat-icon appointments-icon">
                📊
              </div>

              <div className="stat-details">

                <p>Monthly Report</p>

                <h2>↗</h2>

                <span className="appointment-summary">
                  View overall monthly growth
                </span>

              </div>

            </div>

          </section>
        )}

        {/* ================= OVERVIEW ================= */}

        <section className="overview-grid">

          {/* APPOINTMENT OVERVIEW */}

          <div className="overview-card appointment-overview">

            <div className="overview-header">

              <div>
                <h2>Appointment Overview</h2>

                <p>
                  Live status of all appointments
                </p>
              </div>

              <button
                className="view-all-button"
                onClick={() =>
                  navigate("/appointments")
                }
              >
                View All →
              </button>

            </div>

            <div className="overview-total">

              <div>
                <p>Total Appointments</p>
                <h3>{totalAppointments}</h3>
              </div>

              <div className="overview-total-icon">
                📅
              </div>

            </div>

            {/* SCHEDULED */}

            <div className="status-progress-card scheduled-card">

              <div className="status-top">

                <div className="status-name">

                  <span className="status-dot scheduled-dot"></span>

                  <div>
                    <h3>Scheduled</h3>

                    <p>
                      Upcoming patient visits
                    </p>
                  </div>

                </div>

                <div className="status-count">
                  <strong>
                    {scheduledAppointments.length}
                  </strong>

                  <span>
                    {scheduledPercentage}%
                  </span>
                </div>

              </div>

              <div className="progress-track">

                <div
                  className="progress-fill scheduled-progress"
                  style={{
                    width: `${scheduledPercentage}%`,
                  }}
                ></div>

              </div>

            </div>

            {/* COMPLETED */}

            <div className="status-progress-card completed-card">

              <div className="status-top">

                <div className="status-name">

                  <span className="status-dot completed-dot"></span>

                  <div>
                    <h3>Completed</h3>

                    <p>
                      Successfully completed visits
                    </p>
                  </div>

                </div>

                <div className="status-count">

                  <strong>
                    {completedAppointments.length}
                  </strong>

                  <span>
                    {completedPercentage}%
                  </span>

                </div>

              </div>

              <div className="progress-track">

                <div
                  className="progress-fill completed-progress"
                  style={{
                    width: `${completedPercentage}%`,
                  }}
                ></div>

              </div>

            </div>

            {/* CANCELLED */}

            <div className="status-progress-card cancelled-card">

              <div className="status-top">

                <div className="status-name">

                  <span className="status-dot cancelled-dot"></span>

                  <div>
                    <h3>Cancelled</h3>

                    <p>
                      Cancelled or unavailable visits
                    </p>
                  </div>

                </div>

                <div className="status-count">

                  <strong>
                    {cancelledAppointments.length}
                  </strong>

                  <span>
                    {cancelledPercentage}%
                  </span>

                </div>

              </div>

              <div className="progress-track">

                <div
                  className="progress-fill cancelled-progress"
                  style={{
                    width: `${cancelledPercentage}%`,
                  }}
                ></div>

              </div>

            </div>

          </div>

          {/* ================= MONTHLY PERFORMANCE ================= */}

          <div className="overview-card performance-card">

            <div className="overview-header">

              <div>
                <h2>Monthly Performance</h2>

                <p>
                  Your healthcare activity summary
                </p>
              </div>

              <div className="performance-icon">
                📈
              </div>

            </div>

            <div className="performance-list">

              <div className="performance-item">

                <div className="performance-left">

                  <div className="performance-item-icon patient-perf">
                    👥
                  </div>

                  <div>
                    <h3>New Patients</h3>

                    <p>
                      Registered in the system
                    </p>
                  </div>

                </div>

                <div className="performance-right">
                  <strong>
                    {patients.length}
                  </strong>

                  <span>Live</span>
                </div>

              </div>

              <div className="performance-item">

                <div className="performance-left">

                  <div className="performance-item-icon appointment-perf">
                    📅
                  </div>

                  <div>
                    <h3>Appointments</h3>

                    <p>
                      Total appointments created
                    </p>
                  </div>

                </div>

                <div className="performance-right">
                  <strong>
                    {totalAppointments}
                  </strong>

                  <span>Live</span>
                </div>

              </div>

              <div className="performance-item">

                <div className="performance-left">

                  <div className="performance-item-icon record-perf">
                    📋
                  </div>

                  <div>
                    <h3>Medical Records</h3>

                    <p>
                      Total patient records
                    </p>
                  </div>

                </div>

                <div className="performance-right">
                  <strong>
                    {medicalRecords.length}
                  </strong>

                  <span>Live</span>
                </div>

              </div>

              <div className="performance-item">

                <div className="performance-left">

                  <div className="performance-item-icon complete-perf">
                    ✓
                  </div>

                  <div>
                    <h3>Completion Rate</h3>

                    <p>
                      Successfully completed visits
                    </p>
                  </div>

                </div>

                <div className="performance-right">

                  <strong>
                    {completedPercentage}%
                  </strong>

                  <span>Overall</span>

                </div>

              </div>

            </div>

            <div className="performance-summary">

              <div className="summary-icon">
                💡
              </div>

              <div>

                <h3>Quick Insight</h3>

                <p>
                  {totalAppointments === 0
                    ? "Start adding appointments to see your clinic performance."
                    : `${completedPercentage}% of your appointments are completed. Your dashboard updates with live data.`}
                </p>

              </div>

            </div>

          </div>

        </section>

        {/* ================= BOTTOM SECTION ================= */}

        <section className="dashboard-content">

          {/* TODAY APPOINTMENTS */}

          <div className="content-card appointments-card">

            <div className="card-header">

              <div>
                <h2>Today's Appointments</h2>

                <p>
                  Scheduled patient visits for today
                </p>
              </div>

              <button
                className="view-all-button"
                onClick={() =>
                  navigate("/appointments")
                }
              >
                View All →
              </button>

            </div>

            {upcomingAppointments.length > 0 ? (
              upcomingAppointments.map(
                (appointment, index) => {

                  const patientName =
                    appointment.patientName ||
                    appointment.patient?.name ||
                    "Patient";

                  const firstLetter =
                    patientName
                      .charAt(0)
                      .toUpperCase();

                  return (
                    <div
                      className="appointment-item"
                      key={appointment.id || index}
                    >

                      <div className="patient-avatar">
                        {firstLetter}
                      </div>

                      <div className="appointment-info">

                        <h3>
                          {patientName}
                        </h3>

                        <p>
                          {appointment.doctorName ||
                            appointment.doctor ||
                            "General Consultation"}
                        </p>

                      </div>

                      <div className="appointment-time">

                        <strong>
                          {appointment.time || "--:--"}
                        </strong>

                        <span className="scheduled-badge">
                          Scheduled
                        </span>

                      </div>

                    </div>
                  );
                }
              )
            ) : (
              <div className="empty-appointments">

                <div className="empty-icon">
                  📅
                </div>

                <h3>
                  No appointments for today
                </h3>

                <p>
                  Your scheduled appointments will appear here.
                </p>

                <button
                  onClick={() =>
                    navigate("/appointments")
                  }
                >
                  Manage Appointments
                </button>

              </div>
            )}

          </div>

          {/* AI CARD - ADMIN & DOCTOR ONLY */}

          {(isAdmin || isDoctor) && (
            <div className="content-card ai-card">

              <div className="card-header">

                <div>
                  <h2>AI Health Insights</h2>

                  <p>
                    Smart healthcare analysis
                  </p>
                </div>

              </div>

              <div className="ai-insight">

                <div className="ai-icon">
                  🤖
                </div>

                <div>

                  <h3>
                    AI Assistant Ready
                  </h3>

                  <p>
                    Analyze medical reports and get
                    AI-powered healthcare insights.
                  </p>

                </div>

              </div>

              <div className="ai-mini-stats">

                <div>
                  <span>Reports Today</span>

                  <strong>
                    {aiReportsToday}
                  </strong>
                </div>

                <div>
                  <span>Total Patients</span>

                  <strong>
                    {patients.length}
                  </strong>
                </div>

              </div>

              <button
                className="ai-button"
                onClick={() =>
                  navigate("/ai-health-insights")
                }
              >
                Open AI Assistant →
              </button>

            </div>
          )}

        </section>

      </main>

    </div>
  );
}

export default Dashboard;