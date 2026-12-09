import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Profile.css";

function Profile() {
  const navigate = useNavigate();

  // ================= USER DATA =================

  const [fullName, setFullName] = useState(
    localStorage.getItem("fullName") || ""
  );

  const [email, setEmail] = useState(
    localStorage.getItem("email") || ""
  );

  const [role] = useState(
    localStorage.getItem("role") || "USER"
  );

  const [userId] = useState(
    localStorage.getItem("userId") || ""
  );

  // ================= PROFILE STATES =================

  const [message, setMessage] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [isSavingProfile, setIsSavingProfile] =
    useState(false);

  // ================= PASSWORD STATES =================

  const [showPasswordSection, setShowPasswordSection] =
    useState(false);

  const [currentPassword, setCurrentPassword] =
    useState("");

  const [newPassword, setNewPassword] =
    useState("");

  const [confirmNewPassword, setConfirmNewPassword] =
    useState("");

  const [securityMessage, setSecurityMessage] =
    useState("");

  const [isChangingPassword, setIsChangingPassword] =
    useState(false);

  // ================= SHOW / HIDE PASSWORD =================

  const [showCurrentPassword, setShowCurrentPassword] =
    useState(false);

  const [showNewPassword, setShowNewPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  // ================= USER INITIAL =================

  const userInitial = fullName
    ? fullName.charAt(0).toUpperCase()
    : "U";

  // ================= SAVE PROFILE =================

  const handleSaveProfile = async () => {
    setMessage("");

    if (!fullName.trim()) {
      setMessage("Please enter your full name.");
      return;
    }

    if (!email.trim()) {
      setMessage("Please enter your email address.");
      return;
    }

    if (!userId) {
      setMessage(
        "User session not found. Please login again."
      );
      return;
    }

    try {
      setIsSavingProfile(true);

      const response = await fetch(
        "http://localhost:5173/api/auth/update-profile",
        {
          method: "PUT",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            userId: userId,
            fullName: fullName.trim(),
            email: email.trim(),
          }),
        }
      );

      const data = await response.json().catch(
        () => ({})
      );

      if (!response.ok) {
        setMessage(
          data.message ||
          data.error ||
          "Unable to update profile."
        );
        return;
      }

      // ================= UPDATE STATE =================

      setFullName(
        data.fullName || fullName.trim()
      );

      setEmail(
        data.email || email.trim()
      );

      // ================= UPDATE LOCAL STORAGE =================

      localStorage.setItem(
        "fullName",
        data.fullName || fullName.trim()
      );

      localStorage.setItem(
        "email",
        data.email || email.trim()
      );

      setMessage(
        "Profile updated successfully! Changes have been saved."
      );

      setIsEditing(false);

      setTimeout(() => {
        setMessage("");
      }, 3000);

    } catch (error) {
      console.error(
        "Profile update error:",
        error
      );

      setMessage(
        "Unable to connect to the server. Please try again."
      );

    } finally {
      setIsSavingProfile(false);
    }
  };

  // ================= CANCEL EDIT =================

  const handleCancel = () => {
    setFullName(
      localStorage.getItem("fullName") || ""
    );

    setEmail(
      localStorage.getItem("email") || ""
    );

    setMessage("");
    setIsEditing(false);
  };

  // ================= CHANGE PASSWORD =================

  const handleChangePassword = async () => {
    setSecurityMessage("");

    if (
      !currentPassword ||
      !newPassword ||
      !confirmNewPassword
    ) {
      setSecurityMessage(
        "Please fill all password fields."
      );
      return;
    }

    if (newPassword.length < 6) {
      setSecurityMessage(
        "New password must be at least 6 characters."
      );
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setSecurityMessage(
        "New passwords do not match."
      );
      return;
    }

    if (currentPassword === newPassword) {
      setSecurityMessage(
        "New password must be different from your current password."
      );
      return;
    }

    if (!userId) {
      setSecurityMessage(
        "User session not found. Please login again."
      );
      return;
    }

    try {
      setIsChangingPassword(true);

      const response = await fetch(
        "http://localhost:5175/api/auth/change-password",
        {
          method: "PUT",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            userId: Number(userId),
            email: email,
            currentPassword: currentPassword,
            newPassword: newPassword,
          }),
        }
      );

      const data = await response.json().catch(
        () => ({})
      );

      if (!response.ok) {
        setSecurityMessage(
          data.message ||
          data.error ||
          "Unable to change password. Please check your current password."
        );
        return;
      }

      setSecurityMessage(
        "Password changed successfully! Your account is secure."
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");

      setTimeout(() => {
        setShowPasswordSection(false);
        setSecurityMessage("");
      }, 2000);

    } catch (error) {
      console.error(
        "Change password error:",
        error
      );

      setSecurityMessage(
        "Unable to connect to the server."
      );

    } finally {
      setIsChangingPassword(false);
    }
  };

  // ================= CANCEL PASSWORD CHANGE =================

  const handleCancelPasswordChange = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmNewPassword("");
    setSecurityMessage("");

    setShowPasswordSection(false);

    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
  };

  // ================= LOGOUT =================

  const handleLogout = () => {
    const confirmLogout = window.confirm(
      "Are you sure you want to logout from your MediSync AI account?"
    );

    if (!confirmLogout) return;

    localStorage.clear();

    navigate("/", {
      replace: true,
    });
  };

  return (
    <div className="profile-page">

      {/* ================= HEADER ================= */}

      <div className="profile-topbar">

        <div className="profile-page-title">

          <button
            className="back-button"
            onClick={() => navigate("/dashboard")}
          >
            ←
          </button>

          <div>
            <h1>My Profile</h1>

            <p>
              Manage your account information
            </p>
          </div>

        </div>

        <button
          className="dashboard-button"
          onClick={() => navigate("/dashboard")}
        >
          📊 Dashboard
        </button>

      </div>

      {/* ================= PROFILE CONTENT ================= */}

      <div className="profile-container">

        {/* ================= PROFILE CARD ================= */}

        <div className="profile-card">

          <div className="profile-cover"></div>

          <div className="profile-user-section">

            <div className="profile-big-avatar">
              {userInitial}
            </div>

            <div className="profile-user-info">

              <h2>
                {fullName || "User"}
              </h2>

              <p className="profile-email">
                {email || "No email available"}
              </p>

              <span className="role-badge">
                {role}
              </span>

            </div>

          </div>

          <div className="profile-card-divider"></div>

          <div className="profile-stats">

            <div className="profile-stat">

              <span className="stat-label">
                User ID
              </span>

              <strong>
                #{userId || "N/A"}
              </strong>

            </div>

            <div className="profile-stat">

              <span className="stat-label">
                Account Role
              </span>

              <strong>
                {role}
              </strong>

            </div>

            <div className="profile-stat">

              <span className="stat-label">
                Account Status
              </span>

              <strong className="active-status">
                ● Active
              </strong>

            </div>

          </div>

        </div>

        {/* ================= PERSONAL INFORMATION ================= */}

        <div className="profile-details-card">

          <div className="details-header">

            <div>

              <h2>
                Personal Information
              </h2>

              <p>
                Update your profile information
              </p>

            </div>

            {!isEditing ? (

              <button
                className="edit-profile-button"
                onClick={() => {
                  setMessage("");
                  setIsEditing(true);
                }}
              >
                ✏️ Edit Profile
              </button>

            ) : (

              <div className="edit-actions">

                <button
                  className="cancel-button"
                  onClick={handleCancel}
                  disabled={isSavingProfile}
                >
                  Cancel
                </button>

                <button
                  className="save-button"
                  onClick={handleSaveProfile}
                  disabled={isSavingProfile}
                >
                  {isSavingProfile
                    ? "Saving..."
                    : "💾 Save Changes"}
                </button>

              </div>

            )}

          </div>

          {message && (
            <div className="profile-message">
              {message}
            </div>
          )}

          <div className="profile-form">

            {/* FULL NAME */}

            <div className="profile-input-group">

              <label>
                Full Name
              </label>

              <input
                type="text"
                value={fullName}
                disabled={!isEditing || isSavingProfile}
                onChange={(e) =>
                  setFullName(e.target.value)
                }
              />

            </div>

            {/* EMAIL */}

            <div className="profile-input-group">

              <label>
                Email Address
              </label>

              <input
                type="email"
                value={email}
                disabled={!isEditing || isSavingProfile}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
              />

            </div>

            {/* ROLE */}

            <div className="profile-input-group">

              <label>
                Role
              </label>

              <input
                type="text"
                value={role}
                disabled
              />

            </div>

          </div>

        </div>

        {/* ================= ACCOUNT SECURITY ================= */}

        <div className="profile-details-card security-card">

          <div className="details-header">

            <div>

              <h2>
                Account Security
              </h2>

              <p>
                Manage your account and login session
              </p>

            </div>

          </div>

          <div className="security-actions">

            {/* CURRENT SESSION */}

            <div className="security-item">

              <div>

                <h3>
                  Current Session
                </h3>

                <p>
                  You are currently logged in as{" "}
                  <strong>
                    {role}
                  </strong>.
                </p>

              </div>

              <span className="session-active">
                ● Active
              </span>

            </div>

            {/* CHANGE PASSWORD */}

            <div className="security-item">

              <div>

                <h3>
                  Password
                </h3>

                <p>
                  Change your password to keep your
                  MediSync AI account secure.
                </p>

              </div>

              {!showPasswordSection && (

                <button
                  className="edit-profile-button"
                  onClick={() => {
                    setSecurityMessage("");
                    setShowPasswordSection(true);
                  }}
                >
                  🔐 Change Password
                </button>

              )}

            </div>

            {/* PASSWORD FORM */}

            {showPasswordSection && (

              <div className="password-change-section">

                <h3>
                  Change Your Password
                </h3>

                <p className="password-help-text">
                  Enter your current password and choose
                  a new secure password.
                </p>

                {/* CURRENT PASSWORD */}

                <div className="password-input-group">

                  <label>
                    Current Password
                  </label>

                  <div className="password-field">

                    <input
                      type={
                        showCurrentPassword
                          ? "text"
                          : "password"
                      }
                      placeholder="Enter current password"
                      value={currentPassword}
                      disabled={isChangingPassword}
                      onChange={(e) =>
                        setCurrentPassword(
                          e.target.value
                        )
                      }
                    />

                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() =>
                        setShowCurrentPassword(
                          !showCurrentPassword
                        )
                      }
                      disabled={isChangingPassword}
                    >
                      {showCurrentPassword
                        ? "🙈"
                        : "👁️"}
                    </button>

                  </div>

                </div>

                {/* NEW PASSWORD */}

                <div className="password-input-group">

                  <label>
                    New Password
                  </label>

                  <div className="password-field">

                    <input
                      type={
                        showNewPassword
                          ? "text"
                          : "password"
                      }
                      placeholder="Enter new password"
                      value={newPassword}
                      disabled={isChangingPassword}
                      onChange={(e) =>
                        setNewPassword(
                          e.target.value
                        )
                      }
                    />

                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() =>
                        setShowNewPassword(
                          !showNewPassword
                        )
                      }
                      disabled={isChangingPassword}
                    >
                      {showNewPassword
                        ? "🙈"
                        : "👁️"}
                    </button>

                  </div>

                </div>

                {/* CONFIRM PASSWORD */}

                <div className="password-input-group">

                  <label>
                    Confirm New Password
                  </label>

                  <div className="password-field">

                    <input
                      type={
                        showConfirmPassword
                          ? "text"
                          : "password"
                      }
                      placeholder="Confirm new password"
                      value={confirmNewPassword}
                      disabled={isChangingPassword}
                      onChange={(e) =>
                        setConfirmNewPassword(
                          e.target.value
                        )
                      }
                    />

                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() =>
                        setShowConfirmPassword(
                          !showConfirmPassword
                        )
                      }
                      disabled={isChangingPassword}
                    >
                      {showConfirmPassword
                        ? "🙈"
                        : "👁️"}
                    </button>

                  </div>

                </div>

                {/* SECURITY MESSAGE */}

                {securityMessage && (

                  <div className="security-message">
                    {securityMessage}
                  </div>

                )}

                {/* PASSWORD ACTIONS */}

                <div className="password-actions">

                  <button
                    type="button"
                    className="cancel-button"
                    onClick={
                      handleCancelPasswordChange
                    }
                    disabled={isChangingPassword}
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    className="save-button"
                    onClick={
                      handleChangePassword
                    }
                    disabled={isChangingPassword}
                  >
                    {isChangingPassword
                      ? "Changing..."
                      : "🔐 Update Password"}
                  </button>

                </div>

              </div>

            )}

            {/* LOGOUT */}

            <div className="security-item logout-item">

              <div>

                <h3>
                  Logout
                </h3>

                <p>
                  Sign out securely from your MediSync AI
                  account.
                </p>

              </div>

              <button
                className="profile-logout-button"
                onClick={handleLogout}
              >
                🚪 Logout
              </button>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Profile;