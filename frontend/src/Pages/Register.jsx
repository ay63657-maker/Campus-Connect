
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../Services/api";
import "./Register.css";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    rollNumber: "",
    department: "",
    semester: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const update = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password.length < 8) {
      return setError("Password must contain at least 8 characters.");
    }

    if (form.password !== form.confirmPassword) {
      return setError("Passwords do not match.");
    }

    if (!form.name.trim() || !form.rollNumber.trim()) {
      return setError("Please fill all required fields.");
    }

    try {
      setLoading(true);

      await api.register({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        rollNumber: form.rollNumber.trim(),
        course: form.department,
        semester: form.semester,
        role: "student",
      });

      toast.success("Registration successful! Please sign in.");
      navigate("/login", {
        state: { message: "Registration successful! Please login." },
      });
    } catch (err) {
      setError(
        err.message ||
        err.response?.data?.message ||
        "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-card">

        <div className="register-left">
          <div className="brand">
            <span className="brand-icon">🎓</span>
            <span>Campus Connect</span>
          </div>

          <div className="welcome-content">
            <span className="welcome-tag">YOUR FUTURE STARTS HERE</span>
            <h1>Build Your<br />Future With Us.</h1>
            <p>
              Join Campus Connect and experience a smarter,
              more connected academic journey.
            </p>
            <div className="feature">
              <span>✓</span> Access academic resources
            </div>
            <div className="feature">
              <span>✓</span> Track your attendance
            </div>
            <div className="feature">
              <span>✓</span> Explore placement opportunities
            </div>
          </div>

          <div className="left-footer">
            © 2026 Campus Connect
          </div>
        </div>

        <div className="register-right">
          <div className="form-heading">
            <span className="form-label">STUDENT ACCOUNT</span>
            <h2>Create Account</h2>
            <p>Enter your details to get started.</p>
          </div>

          {error && <div className="register-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label>Full Name *</label>
              <input
                name="name"
                value={form.name}
                onChange={update}
                placeholder="Enter your full name"
                required
              />
            </div>

            <div className="field">
              <label>Email Address *</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={update}
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="field">
              <label>Roll Number *</label>
              <input
                name="rollNumber"
                value={form.rollNumber}
                onChange={update}
                placeholder="Enter your roll number"
                required
              />
            </div>

           
<div className="field">
  <label>Course / Program *</label>
  <select
    name="department"
    value={form.department}
    onChange={update}
    required
  >
    <option value="">Select Your Course</option>
    <option value="BBA">BBA</option>
    <option value="BCA">BCA</option>
    <option value="MBA">MBA</option>
    <option value="MCA">MCA</option>
    <option value="B.Tech">B.Tech</option>
    <option value="M.Tech">M.Tech</option>
    <option value="B.Pharm">B.Pharm</option>
    <option value="D.Pharm">D.Pharm</option>
  </select>
</div>


            <div className="field">
              <label>Semester *</label>
              <select
                name="semester"
                value={form.semester}
                onChange={update}
                required
              >
                <option value="">Select Semester</option>
                {[1,2,3,4,5,6,7,8].map(n => (
                  <option key={n} value={n}>{n} Semester</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>Password *</label>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={update}
                placeholder="Minimum 8 characters"
                minLength={8}
                required
              />
            </div>

            <div className="field">
              <label>Confirm Password *</label>
              <input
                type={showPassword ? "text" : "password"}
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={update}
                placeholder="Confirm your password"
                required
              />
            </div>

            <label className="show-password">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={e => setShowPassword(e.target.checked)}
              />
              Show password
            </label>

            <button
              type="submit"
              className="register-btn"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account →"}
            </button>
          </form>

          <p className="login-link">
            Already have an account? <Link to="/login">Sign In</Link>
          </p>

          <p className="admin-note">
            Faculty accounts are created by the College Admin.
          </p>
        </div>
      </div>
    </div>
  );
}
