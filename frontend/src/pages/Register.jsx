import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/Register.css";

function Register() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  // =========================
  // REGISTER USER
  // =========================

  const handleRegister = async (e) => {
    e.preventDefault();

    // Clear previous messages
    setError("");
    setSuccess("");

    // Validation
    if (
      !fullName.trim() ||
      !email.trim() ||
      !role ||
      !password ||
      !confirmPassword
    ) {
      setError("Please fill all the fields.");
      return;
    }

    // Password validation
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    // Password length validation
    if (password.length < 4) {
      setError("Password must be at least 4 characters long.");
      return;
    }

    try {
      setLoading(true);

      // Call Spring Boot Backend
      const response = await fetch(
        "http://localhost:5175/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fullName: fullName.trim(),
            email: email.trim().toLowerCase(),
            password: password,
            role: role,
          }),
        }
      );

      // Safely get response
      const data = await response.json();

      // Registration failed
      if (!response.ok) {
        setError(
          data.message ||
          "Registration failed. Please try again."
        );
        return;
      }

      // Registration successful
      setSuccess(
        data.message || "Account created successfully!"
      );

      console.log("Registration successful:", data);

      // Clear form
      setFullName("");
      setEmail("");
      setRole("");
      setPassword("");
      setConfirmPassword("");

      // Redirect to login page after 1.5 seconds
      setTimeout(() => {
        navigate("/");
      }, 1500);

    } catch (error) {
      console.error("Registration error:", error);

      setError(
        "Unable to connect to the server. Please check if backend is running."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-container">

        {/* ================= LEFT SIDE ================= */}

        <div className="register-info">

          <div className="brand">
            <div className="logo">M</div>
            <h1>MediSync AI</h1>
          </div>

          <div className="register-hero">

            <span className="badge">
              JOIN MEDISYNC AI
            </span>

            <h2>
              Healthcare,
              <br />
              Simplified.
            </h2>

            <p>
              Create your account and securely manage your health
              information, appointments, prescriptions, and medical records.
            </p>

            <div className="features">
              <div>🔐 Protected Health Information</div>
              <div>📋 Complete Medical History</div>
              <div>🤖 Intelligent Healthcare Assistance</div>
            </div>

          </div>

          <p className="copyright">
            © 2026 MediSync AI • Secure Healthcare Technology
          </p>

        </div>

        {/* ================= RIGHT SIDE ================= */}

        <div className="register-form-section">

          <div className="register-form-box">

            <div className="form-header">
              <h2>Create Account</h2>
              <p>
                Join MediSync AI and manage healthcare securely
              </p>
            </div>

            {/* ================= REGISTER FORM ================= */}

            <form onSubmit={handleRegister}>

              <label>Full Name</label>

              <input
                type="text"
                placeholder="Enter your full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                disabled={loading}
              />

              <label>Email Address</label>

              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
              />

              <label>Role</label>

              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                disabled={loading}
              >
                <option value="" disabled>
                  Select your role
                </option>

                <option value="ADMIN">
                  Admin
                </option>

                <option value="DOCTOR">
                  Doctor
                </option>

                <option value="RECEPTIONIST">
                  Receptionist
                </option>

              </select>

              <label>Password</label>

              <input
                type="password"
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
              />

              <label>Confirm Password</label>

              <input
                type="password"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) =>
                  setConfirmPassword(e.target.value)
                }
                disabled={loading}
              />

              {/* ================= ERROR MESSAGE ================= */}

              {error && (
                <p className="error-message">
                  {error}
                </p>
              )}

              {/* ================= SUCCESS MESSAGE ================= */}

              {success && (
                <p className="success-message">
                  {success}
                </p>
              )}

              {/* ================= SUBMIT BUTTON ================= */}

              <button
                type="submit"
                className="register-button"
                disabled={loading}
              >
                {loading
                  ? "Creating Account..."
                  : "Create Account"}
              </button>

            </form>

            <p className="login-text">
              Already have an account?{" "}

              <Link to="/">
                Sign In
              </Link>

            </p>

          </div>

        </div>

      </div>
    </div>
  );
}

export default Register;