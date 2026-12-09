import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Settings.css";

function Settings() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("profile");

  const [profile, setProfile] = useState({
    fullName: "Shivam",
    email: "shivam@example.com",
    phone: "",
    role: "Healthcare User",
  });

  const [hospital, setHospital] = useState({
    name: "MediSync AI Healthcare",
    email: "",
    phone: "",
    address: "",
  });

  const [notifications, setNotifications] = useState({
    appointments: true,
    email: true,
    system: true,
  });

  const [preferences, setPreferences] = useState({
    theme: "Light",
    language: "English",
    timezone: "Asia/Kolkata",
  });

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleHospitalChange = (e) => {
    const { name, value } = e.target;

    setHospital((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePreferenceChange = (e) => {
    const { name, value } = e.target;

    setPreferences((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswords((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleNotificationChange = (name) => {
    setNotifications((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));
  };

  const saveProfile = () => {
    alert("Profile settings saved successfully!");
  };

  const saveHospital = () => {
    alert("Hospital settings saved successfully!");
  };

  const savePreferences = () => {
    alert("System preferences saved successfully!");
  };

  const changePassword = () => {
    if (
      !passwords.currentPassword ||
      !passwords.newPassword ||
      !passwords.confirmPassword
    ) {
      alert("Please fill all password fields.");
      return;
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      alert("New password and confirm password do not match.");
      return;
    }

    alert("Password changed successfully!");

    setPasswords({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
  };

  return (
    <div className="settings-page">

      {/* HEADER */}
      <div className="settings-header">

        <div>
          <p className="settings-subtitle">
            SYSTEM CONFIGURATION
          </p>

          <h1>Settings</h1>

          <p>
            Manage your profile, hospital information and system preferences
          </p>
        </div>

        <button
          className="settings-dashboard-button"
          onClick={() => navigate("/dashboard")}
        >
          ← Back to Dashboard
        </button>

      </div>

      <div className="settings-layout">

        {/* LEFT SETTINGS MENU */}
        <aside className="settings-sidebar">

          <button
            className={
              activeTab === "profile"
                ? "settings-menu-item active"
                : "settings-menu-item"
            }
            onClick={() => setActiveTab("profile")}
          >
            <span>👤</span>
            Profile
          </button>

          <button
            className={
              activeTab === "hospital"
                ? "settings-menu-item active"
                : "settings-menu-item"
            }
            onClick={() => setActiveTab("hospital")}
          >
            <span>🏥</span>
            Hospital
          </button>

          <button
            className={
              activeTab === "notifications"
                ? "settings-menu-item active"
                : "settings-menu-item"
            }
            onClick={() => setActiveTab("notifications")}
          >
            <span>🔔</span>
            Notifications
          </button>

          <button
            className={
              activeTab === "preferences"
                ? "settings-menu-item active"
                : "settings-menu-item"
            }
            onClick={() => setActiveTab("preferences")}
          >
            <span>⚙️</span>
            Preferences
          </button>

          <button
            className={
              activeTab === "security"
                ? "settings-menu-item active"
                : "settings-menu-item"
            }
            onClick={() => setActiveTab("security")}
          >
            <span>🔐</span>
            Security
          </button>

        </aside>

        {/* SETTINGS CONTENT */}
        <main className="settings-content">

          {/* PROFILE */}
          {activeTab === "profile" && (
            <section className="settings-card">

              <div className="settings-card-header">
                <div>
                  <h2>Profile Settings</h2>
                  <p>
                    Update your personal information
                  </p>
                </div>

                <div className="profile-avatar">
                  {profile.fullName
                    ? profile.fullName.charAt(0).toUpperCase()
                    : "U"}
                </div>
              </div>

              <div className="settings-form-grid">

                <div className="settings-form-group">
                  <label>Full Name</label>

                  <input
                    type="text"
                    name="fullName"
                    value={profile.fullName}
                    onChange={handleProfileChange}
                    placeholder="Enter your full name"
                  />
                </div>

                <div className="settings-form-group">
                  <label>Email Address</label>

                  <input
                    type="email"
                    name="email"
                    value={profile.email}
                    onChange={handleProfileChange}
                    placeholder="Enter your email"
                  />
                </div>

                <div className="settings-form-group">
                  <label>Phone Number</label>

                  <input
                    type="text"
                    name="phone"
                    value={profile.phone}
                    onChange={handleProfileChange}
                    placeholder="Enter phone number"
                  />
                </div>

                <div className="settings-form-group">
                  <label>Role</label>

                  <input
                    type="text"
                    name="role"
                    value={profile.role}
                    onChange={handleProfileChange}
                    placeholder="Enter role"
                  />
                </div>

              </div>

              <div className="settings-actions">
                <button
                  className="save-settings-button"
                  onClick={saveProfile}
                >
                  Save Profile
                </button>
              </div>

            </section>
          )}

          {/* HOSPITAL */}
          {activeTab === "hospital" && (
            <section className="settings-card">

              <div className="settings-card-header">
                <div>
                  <h2>Hospital / Clinic Settings</h2>
                  <p>
                    Manage your healthcare organization information
                  </p>
                </div>
              </div>

              <div className="settings-form-grid">

                <div className="settings-form-group">
                  <label>Hospital Name</label>

                  <input
                    type="text"
                    name="name"
                    value={hospital.name}
                    onChange={handleHospitalChange}
                    placeholder="Enter hospital name"
                  />
                </div>

                <div className="settings-form-group">
                  <label>Hospital Email</label>

                  <input
                    type="email"
                    name="email"
                    value={hospital.email}
                    onChange={handleHospitalChange}
                    placeholder="Enter hospital email"
                  />
                </div>

                <div className="settings-form-group">
                  <label>Contact Number</label>

                  <input
                    type="text"
                    name="phone"
                    value={hospital.phone}
                    onChange={handleHospitalChange}
                    placeholder="Enter contact number"
                  />
                </div>

                <div className="settings-form-group full-form-width">
                  <label>Hospital Address</label>

                  <textarea
                    name="address"
                    value={hospital.address}
                    onChange={handleHospitalChange}
                    placeholder="Enter complete hospital address"
                    rows="4"
                  />
                </div>

              </div>

              <div className="settings-actions">
                <button
                  className="save-settings-button"
                  onClick={saveHospital}
                >
                  Save Hospital Settings
                </button>
              </div>

            </section>
          )}

          {/* NOTIFICATIONS */}
          {activeTab === "notifications" && (
            <section className="settings-card">

              <div className="settings-card-header">
                <div>
                  <h2>Notification Settings</h2>
                  <p>
                    Choose which notifications you want to receive
                  </p>
                </div>
              </div>

              <div className="notification-list">

                <div className="notification-item">
                  <div>
                    <h3>Appointment Notifications</h3>
                    <p>
                      Receive alerts for new and upcoming appointments
                    </p>
                  </div>

                  <label className="switch">
                    <input
                      type="checkbox"
                      checked={notifications.appointments}
                      onChange={() =>
                        handleNotificationChange("appointments")
                      }
                    />
                    <span className="slider"></span>
                  </label>
                </div>

                <div className="notification-item">
                  <div>
                    <h3>Email Notifications</h3>
                    <p>
                      Receive important updates through email
                    </p>
                  </div>

                  <label className="switch">
                    <input
                      type="checkbox"
                      checked={notifications.email}
                      onChange={() =>
                        handleNotificationChange("email")
                      }
                    />
                    <span className="slider"></span>
                  </label>
                </div>

                <div className="notification-item">
                  <div>
                    <h3>System Notifications</h3>
                    <p>
                      Receive important MediSync system alerts
                    </p>
                  </div>

                  <label className="switch">
                    <input
                      type="checkbox"
                      checked={notifications.system}
                      onChange={() =>
                        handleNotificationChange("system")
                      }
                    />
                    <span className="slider"></span>
                  </label>
                </div>

              </div>

            </section>
          )}

          {/* PREFERENCES */}
          {activeTab === "preferences" && (
            <section className="settings-card">

              <div className="settings-card-header">
                <div>
                  <h2>System Preferences</h2>
                  <p>
                    Customize your MediSync experience
                  </p>
                </div>
              </div>

              <div className="settings-form-grid">

                <div className="settings-form-group">
                  <label>Theme</label>

                  <select
                    name="theme"
                    value={preferences.theme}
                    onChange={handlePreferenceChange}
                  >
                    <option value="Light">
                      Light
                    </option>

                    <option value="Dark">
                      Dark
                    </option>
                  </select>
                </div>

                <div className="settings-form-group">
                  <label>Language</label>

                  <select
                    name="language"
                    value={preferences.language}
                    onChange={handlePreferenceChange}
                  >
                    <option value="English">
                      English
                    </option>

                    <option value="Hindi">
                      Hindi
                    </option>
                  </select>
                </div>

                <div className="settings-form-group">
                  <label>Time Zone</label>

                  <select
                    name="timezone"
                    value={preferences.timezone}
                    onChange={handlePreferenceChange}
                  >
                    <option value="Asia/Kolkata">
                      India Standard Time
                    </option>

                    <option value="UTC">
                      UTC
                    </option>
                  </select>
                </div>

              </div>

              <div className="settings-actions">
                <button
                  className="save-settings-button"
                  onClick={savePreferences}
                >
                  Save Preferences
                </button>
              </div>

            </section>
          )}

          {/* SECURITY */}
          {activeTab === "security" && (
            <section className="settings-card">

              <div className="settings-card-header">
                <div>
                  <h2>Security Settings</h2>
                  <p>
                    Change your account password
                  </p>
                </div>
              </div>

              <div className="password-form">

                <div className="settings-form-group">
                  <label>Current Password</label>

                  <input
                    type="password"
                    name="currentPassword"
                    value={passwords.currentPassword}
                    onChange={handlePasswordChange}
                    placeholder="Enter current password"
                  />
                </div>

                <div className="settings-form-group">
                  <label>New Password</label>

                  <input
                    type="password"
                    name="newPassword"
                    value={passwords.newPassword}
                    onChange={handlePasswordChange}
                    placeholder="Enter new password"
                  />
                </div>

                <div className="settings-form-group">
                  <label>Confirm New Password</label>

                  <input
                    type="password"
                    name="confirmPassword"
                    value={passwords.confirmPassword}
                    onChange={handlePasswordChange}
                    placeholder="Confirm new password"
                  />
                </div>

              </div>

              <div className="settings-actions">
                <button
                  className="change-password-button"
                  onClick={changePassword}
                >
                  Change Password
                </button>
              </div>

            </section>
          )}

        </main>

      </div>

    </div>
  );
}

export default Settings;