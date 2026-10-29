import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../Services/api";
import "./Register.css";

function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [course, setCourse] = useState("B.Tech CSE");
  const [semester, setSemester] = useState("1st");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !password.trim()) {
      toast.warning("Please fill all required fields");
      return;
    }

    try {
      setLoading(true);
      const res = await api.register({
        name: name.trim(),
        email: email.trim(),
        course,
        semester,
        password,
        role,
      });

      toast.success("Account created successfully! Please sign in.");
      navigate("/login");
    } catch (err) {
      toast.error("Registration failed. Please check details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "30px 20px", background: "#f8fafc" }}>
      <div style={{
        background: "#ffffff",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-xl)",
        padding: "40px",
        maxWidth: "520px",
        width: "100%",
        boxShadow: "var(--shadow-xl)"
      }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div className="cc-brand-icon" style={{ margin: "0 auto 12px" }}>CC</div>
          <h1 style={{ fontSize: "1.75rem", margin: 0 }}>Join Campus Connect</h1>
          <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginTop: 6 }}>
            Create your unified student academic account
          </p>
        </div>

        <form onSubmit={handleRegister}>
          <div className="form-group">
            <label>Full Name *</label>
            <input
              type="text"
              placeholder="e.g. Aman Verma"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>College Email Address *</label>
            <input
              type="email"
              placeholder="e.g. student@campusconnect.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <div className="form-group">
              <label>Course / Program *</label>
              <select value={course} onChange={(e) => setCourse(e.target.value)}>
                <option value="B.Tech CSE">B.Tech CSE</option>
                <option value="B.Tech IT">B.Tech IT</option>
                <option value="B.Tech ECE">B.Tech ECE</option>
                <option value="BCA">BCA</option>
                <option value="MCA">MCA</option>
                <option value="MBA">MBA</option>
              </select>
            </div>

            <div className="form-group">
              <label>Current Semester *</label>
              <select value={semester} onChange={(e) => setSemester(e.target.value)}>
                {["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"].map((s) => (
                  <option key={s} value={s}>{s} Semester</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Account Role *</label>
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="student">Student Account</option>
              <option value="faculty">Faculty Account</option>
            </select>
          </div>

          <div className="form-group">
            <label>Create Password *</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            style={{
              width: "100%",
              padding: "12px",
              borderRadius: "var(--radius-md)",
              background: "var(--primary)",
              color: "#ffffff",
              fontWeight: 700,
              fontSize: "0.95rem",
              marginTop: 10,
              boxShadow: "0 4px 14px var(--primary-glow)"
            }}
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Complete Registration →"}
          </button>
        </form>

        <div style={{ textAlign: "center", marginTop: 24, fontSize: "0.88rem", color: "var(--text-secondary)" }}>
          Already have an account?{" "}
          <Link to="/login" style={{ fontWeight: 700, color: "var(--primary)" }}>
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Register;