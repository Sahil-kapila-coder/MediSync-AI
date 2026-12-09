import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/Login.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      setError("Please enter email and password.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "http://localhost:5175/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.trim(),
            password: password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Login failed. Please try again.");
        return;
      }

      // Save logged-in user details
      localStorage.setItem("userId", data.userId);
      localStorage.setItem("fullName", data.fullName);
      localStorage.setItem("email", data.email);
      localStorage.setItem("role", data.role);
      localStorage.setItem("isLoggedIn", "true");

      console.log("Login successful:", data);

      // Go to dashboard
      navigate("/dashboard");

    } catch (error) {
      console.error("Login error:", error);
      setError(
        "Unable to connect to the server. Please check if backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">

        {/* Left Side */}
        <div className="login-info">

          <div className="brand">
            <div className="logo">M</div>
            <h1>MediSync AI</h1>
          </div>

          <div className="hero-content">
            <span className="badge">
              SMART HEALTHCARE PLATFORM
            </span>

            <h2>
              Your Health.
              <br />
              Connected & Secure.
            </h2>

            <p>
              Securely manage medical records, appointments, prescriptions,
              and healthcare information in one intelligent platform.
            </p>

            <div className="features">
              <div>🔒 Secure Medical Records</div>
              <div>🤖 AI-Powered Health Insights</div>
              <div>📅 Smart Appointment Management</div>
            </div>
          </div>

          <p className="copyright">
            © 2026 MediSync AI • Secure Healthcare Technology
          </p>

        </div>

        {/* Right Side */}
        <div className="login-form-section">

          <div className="form-box">

            <div className="form-header">
              <h2>Welcome Back 👋</h2>
              <p>Sign in to continue to MediSync AI</p>
            </div>

            {/* Login Form */}
            <form onSubmit={handleLogin}>

              <label>Email Address</label>

              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
              />

              <label>Password</label>

              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
              />

              {/* Error Message */}
              {error && (
                <p className="error-message">
                  {error}
                </p>
              )}

              <div className="form-options">

                <label className="remember">
                  <input type="checkbox" />
                  Remember me
                </label>

                <button
                  type="button"
                  className="forgot-password"
                >
                  Forgot Password?
                </button>

              </div>

              <button
                type="submit"
                className="login-button"
                disabled={loading}
              >
                {loading ? "Signing In..." : "Sign In"}
              </button>

            </form>

            <p className="signup-text">
              Don't have an account?{" "}
              <Link to="/register">
                Create Account
              </Link>
            </p>

          </div>

        </div>

      </div>
    </div>
  );
}

export default Login;