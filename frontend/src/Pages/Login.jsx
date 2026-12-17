import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../Services/api";
import "./Login.css";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      toast.warning("Please enter your email and password");
      return;
    }

    try {
      setLoading(true);
      const data = await api.login(email.trim(), password);

      if (data && data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
        toast.success(`Welcome back, ${data.user.name}!`);

        setTimeout(() => {
          if (data.user.role === "admin") {
            navigate("/admin");
          } else if (data.user.role === "faculty") {
            navigate("/faculty");
          } else {
            navigate("/dashboard");
          }
        }, 500);
      } else {
        toast.error("Invalid login credentials");
      }
    } catch (error) {
      console.log("Login Error:", error);
      toast.error(error.message || "Unable to log in. Please try again.");
    } finally {
      setLoading(false);
    }
  };



  return (
    <div className="login-page">
      <div className="login-bg-circle circle-one"></div>
      <div className="login-bg-circle circle-two"></div>
      <div className="login-bg-circle circle-three"></div>

      <div className="login-container">
        {/* Left Welcome Branding */}
        <div className="login-left">
          <div className="login-brand">
            <div className="login-brand-logo">CC</div>
            <div>
              <h2>Campus Connect</h2>
              <span>College Management System</span>
            </div>
          </div>

          <div style={{ marginTop: "32px" }}>
            <h3 style={{ color: "#ffffff", fontSize: "1.6rem", marginBottom: 12 }}>
              Smart Campus Network
            </h3>
            <p style={{ color: "#c7d2fe", fontSize: "0.95rem", lineHeight: 1.6 }}>
              Access centralized academic timetables, study notes, student projects, career drives, and grievance tracking in one place.
            </p>
          </div>

          {/* Institutional Security Notice */}
          <div style={{
            marginTop: "auto",
            background: "rgba(255,255,255,0.1)",
            backdropFilter: "blur(8px)",
            padding: "16px 20px",
            borderRadius: "var(--radius-lg)",
            border: "1px solid rgba(255,255,255,0.15)",
            fontSize: "0.85rem",
            color: "#e0e7ff",
            lineHeight: 1.5
          }}>
            🔒 <strong>Protected Academic Network:</strong> Please sign in with your official university email and password. Unauthorized access is strictly restricted.
          </div>
        </div>

        {/* Right Form Card */}
        <div className="login-right">
          <div className="login-box">
            <h2>Sign In to Portal</h2>
            <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginBottom: 24 }}>
              Enter your college email address and password to continue.
            </p>

            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label>Institutional Email</label>
                <input
                  type="email"
                  placeholder="e.g. yourname@campusconnect.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <label>Password</label>
                  <span
                    style={{ fontSize: "0.78rem", color: "var(--primary)", cursor: "pointer", fontWeight: 600 }}
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </span>
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="login-btn"
                style={{
                  width: "100%",
                  padding: "12px",
                  borderRadius: "var(--radius-md)",
                  background: "var(--primary)",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: "0.95rem",
                  marginTop: 10,
                  boxShadow: "0 4px 14px var(--primary-glow)"
                }}
                disabled={loading}
              >
                {loading ? "Authenticating..." : "Sign In to Campus Connect →"}
              </button>
            </form>

            <div style={{ textAlign: "center", marginTop: 24, fontSize: "0.88rem", color: "var(--text-secondary)" }}>
              Don't have an enrolled account?{" "}
              <Link to="/register" style={{ fontWeight: 700, color: "var(--primary)" }}>
                Register as Student
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;