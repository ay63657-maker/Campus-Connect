import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../Services/api";
import "./Navbar.css";

function Navbar() {
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [recentNotices, setRecentNotices] = useState([]);

  const user = JSON.parse(localStorage.getItem("user") || "null");

  useEffect(() => {
    if (!user) return;
    let active = true;
    api
      .getNotices()
      .then((data) => {
        if (active && Array.isArray(data)) {
          setRecentNotices(data.slice(0, 3));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user?.email]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    toast.success("Logged out successfully");
    setDropdownOpen(false);
    navigate("/login");
  };

  const getDashboardPath = () => {
    if (!user) return "/";
    if (user.role === "admin") return "/admin";
    if (user.role === "faculty") return "/faculty";
    return "/dashboard";
  };

  const avatarInitial = user?.name ? user.name.charAt(0).toUpperCase() : "U";

  return (
    <nav className="cc-navbar">
      {/* Brand Logo */}
      <Link to={getDashboardPath()} className="cc-nav-brand">
        <div className="cc-brand-icon">CC</div>
        <div className="cc-brand-details">
          <h1>Campus Connect</h1>
          <span>Unified Academic Portal</span>
        </div>
      </Link>

      {/* Public Landing Links (Only shown when not logged in) */}
      {!user && (
        <div className="cc-nav-links">
          <Link to="/" className="cc-nav-item">Home</Link>
          <a href="#features" className="cc-nav-item">Features</a>
          <a href="#departments" className="cc-nav-item">Departments</a>
          <a href="#contact" className="cc-nav-item">Contact</a>
        </div>
      )}

      {/* Right Actions */}
      <div className="cc-nav-actions">
        {user ? (
          <>
            {/* Notification Bell */}
            <div style={{ position: "relative" }}>
              <button
                className="cc-icon-btn"
                title="Notifications"
                onClick={() => {
                  setDropdownOpen(false);
                  setNotifyOpen((prev) => !prev);
                }}
              >
                🔔
                {recentNotices.length > 0 && <span className="cc-notify-bubble"></span>}
              </button>

              {notifyOpen && (
                <div className="cc-dropdown-menu" style={{ width: 290, right: 0 }}>
                  <div className="cc-dropdown-header">
                    <strong>Recent Announcements</strong>
                  </div>
                  {recentNotices.length === 0 ? (
                    <div style={{ padding: "12px", fontSize: "0.8rem", color: "var(--text-muted)" }}>
                      No recent announcements.
                    </div>
                  ) : (
                    recentNotices.map((notice) => (
                      <div
                        key={notice._id}
                        style={{
                          padding: "8px 12px",
                          fontSize: "0.8rem",
                          borderBottom: "1px solid var(--border)",
                          cursor: "pointer",
                        }}
                        onClick={() => {
                          setNotifyOpen(false);
                          navigate("/notices");
                        }}
                      >
                        <div style={{ fontWeight: 600, color: "var(--primary)" }}>{notice.title}</div>
                        <div style={{ color: "var(--text-muted)", fontSize: "0.72rem" }}>
                          {notice.date || "Recent"}
                        </div>
                      </div>
                    ))
                  )}
                  <Link
                    to="/notices"
                    onClick={() => setNotifyOpen(false)}
                    style={{ display: "block", textAlign: "center", padding: "8px", fontSize: "0.8rem", fontWeight: 700 }}
                  >
                    View All Circulars →
                  </Link>
                </div>
              )}
            </div>

            {/* User Profile Pill & Dropdown */}
            <div style={{ position: "relative" }}>
              <div
                className="cc-profile-pill"
                onClick={() => {
                  setNotifyOpen(false);
                  setDropdownOpen((prev) => !prev);
                }}
              >
                <div className={`cc-avatar ${user.role || ""}`}>
                  {avatarInitial}
                </div>
                <div className="cc-user-meta">
                  <span className="cc-user-name">{user.name}</span>
                  <span className="cc-role-tag">{user.role}</span>
                </div>
                <span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>▼</span>
              </div>

              {dropdownOpen && (
                <div className="cc-dropdown-menu">
                  <div className="cc-dropdown-header">
                    <strong style={{ fontSize: "0.88rem", display: "block" }}>{user.name}</strong>
                    <span className="cc-dropdown-email">{user.email}</span>
                  </div>

                  <button
                    className="cc-dropdown-item"
                    onClick={() => {
                      setDropdownOpen(false);
                      navigate("/profile");
                    }}
                  >
                    👤 My Profile
                  </button>

                  <button
                    className="cc-dropdown-item"
                    onClick={() => {
                      setDropdownOpen(false);
                      navigate("/complaints");
                    }}
                  >
                    📝 Grievances & Feedback
                  </button>

                  <div style={{ borderTop: "1px solid var(--border)", margin: "6px 0" }}></div>

                  <button
                    className="cc-dropdown-item danger"
                    onClick={handleLogout}
                  >
                    🚪 Sign Out
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <button className="cc-btn-login" onClick={() => navigate("/login")}>
              Sign In
            </button>
            <button className="cc-btn-signup" onClick={() => navigate("/register")}>
              Join Campus
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
