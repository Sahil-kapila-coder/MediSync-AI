import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Notifications.css";

function Notifications() {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);

  // =========================
  // LOAD NOTIFICATIONS
  // =========================
  useEffect(() => {
    const savedNotifications =
      JSON.parse(localStorage.getItem("notifications")) || [];

    setNotifications(savedNotifications);
  }, []);

  // =========================
  // MARK AS READ
  // =========================
  const markAsRead = (id) => {
    const updatedNotifications = notifications.map(
      (notification) =>
        notification.id === id
          ? { ...notification, read: true }
          : notification
    );

    setNotifications(updatedNotifications);

    localStorage.setItem(
      "notifications",
      JSON.stringify(updatedNotifications)
    );
  };

  // =========================
  // MARK ALL AS READ
  // =========================
  const markAllAsRead = () => {
    const updatedNotifications = notifications.map(
      (notification) => ({
        ...notification,
        read: true,
      })
    );

    setNotifications(updatedNotifications);

    localStorage.setItem(
      "notifications",
      JSON.stringify(updatedNotifications)
    );
  };

  // =========================
  // DELETE NOTIFICATION
  // =========================
  const deleteNotification = (id) => {
    const updatedNotifications = notifications.filter(
      (notification) => notification.id !== id
    );

    setNotifications(updatedNotifications);

    localStorage.setItem(
      "notifications",
      JSON.stringify(updatedNotifications)
    );
  };

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  return (
    <div className="notifications-page">

      {/* ================= HEADER ================= */}

      <div className="notifications-header">

        <div>
          <button
            className="back-button"
            onClick={() => navigate("/dashboard")}
          >
            ← Back to Dashboard
          </button>

          <h1>🔔 Notifications</h1>

          <p>
            Stay updated with your MediSync AI activities
          </p>
        </div>

        {notifications.length > 0 && (
          <button
            className="mark-all-button"
            onClick={markAllAsRead}
          >
            Mark All as Read
          </button>
        )}

      </div>

      {/* ================= SUMMARY ================= */}

      <div className="notification-summary">

        <div className="summary-card">
          <span>Total Notifications</span>
          <strong>{notifications.length}</strong>
        </div>

        <div className="summary-card unread-summary">
          <span>Unread</span>
          <strong>{unreadCount}</strong>
        </div>

      </div>

      {/* ================= NOTIFICATIONS LIST ================= */}

      <div className="notifications-list">

        {notifications.length === 0 ? (

          <div className="empty-notifications">

            <div className="empty-bell">🔔</div>

            <h2>No Notifications</h2>

            <p>
              You're all caught up! New notifications will appear here.
            </p>

            <button
              onClick={() => navigate("/dashboard")}
            >
              Go to Dashboard
            </button>

          </div>

        ) : (

          notifications.map((notification) => (

            <div
              key={notification.id}
              className={`notification-card ${
                !notification.read ? "unread" : ""
              }`}
              onClick={() => markAsRead(notification.id)}
            >

              <div className="notification-icon">
                {notification.icon || "🔔"}
              </div>

              <div className="notification-content">

                <div className="notification-top">

                  <h3>{notification.title}</h3>

                  {!notification.read && (
                    <span className="unread-dot"></span>
                  )}

                </div>

                <p>
                  {notification.message}
                </p>

                <span className="notification-time">
                  {notification.time || "Just now"}
                </span>

              </div>

              <button
                className="delete-notification"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteNotification(notification.id);
                }}
              >
                ✕
              </button>

            </div>

          ))

        )}

      </div>

    </div>
  );
}

export default Notifications;