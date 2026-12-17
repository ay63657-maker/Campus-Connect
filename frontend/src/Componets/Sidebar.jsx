import React from "react";
import { Link, useLocation } from "react-router-dom";
import "./Sidebar.css";

function Sidebar() {
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const getDashboardPath = () => {
    if (!user) return "/login";
    if (user.role === "admin") return "/admin";
    if (user.role === "faculty") return "/faculty";
    return "/dashboard";
  };

  const isActive = (path) => location.pathname === path;

  return (
    <aside className="cc-sidebar">
      <div className="cc-sidebar-section-title">Main Portal</div>

      <Link
        to={getDashboardPath()}
        className={`cc-sidebar-link ${isActive(getDashboardPath()) ? "active" : ""}`}
      >
        <span className="cc-sidebar-icon">📊</span>
        <span>Dashboard</span>
      </Link>

      <Link
        to="/notices"
        className={`cc-sidebar-link ${isActive("/notices") ? "active" : ""}`}
      >
        <span className="cc-sidebar-icon">📢</span>
        <span>Notices & Circulars</span>
      </Link>

      <Link
        to="/events"
        className={`cc-sidebar-link ${isActive("/events") ? "active" : ""}`}
      >
        <span className="cc-sidebar-icon">📅</span>
        <span>Campus Events</span>
      </Link>

      <div className="cc-sidebar-section-title">Academics & Career</div>

      <Link
        to="/study-materials"
        className={`cc-sidebar-link ${isActive("/study-materials") ? "active" : ""}`}
      >
        <span className="cc-sidebar-icon">📚</span>
        <span>Study Materials</span>
      </Link>

      <Link
        to="/attendance"
        className={`cc-sidebar-link ${isActive("/attendance") ? "active" : ""}`}
      >
        <span className="cc-sidebar-icon">📈</span>
        <span>Attendance</span>
      </Link>

      <Link
        to="/placements"
        className={`cc-sidebar-link ${isActive("/placements") ? "active" : ""}`}
      >
        <span className="cc-sidebar-icon">💼</span>
        <span>Placements</span>
        <span className="cc-sidebar-badge">Drives</span>
      </Link>

      <Link
        to="/projects"
        className={`cc-sidebar-link ${isActive("/projects") ? "active" : ""}`}
      >
        <span className="cc-sidebar-icon">💡</span>
        <span>Projects Hub</span>
      </Link>

      <Link
        to="/resources"
        className={`cc-sidebar-link ${isActive("/resources") ? "active" : ""}`}
      >
        <span className="cc-sidebar-icon">🏛️</span>
        <span>Resources & PYQs</span>
      </Link>

      <div className="cc-sidebar-section-title">Support & Profile</div>

      <Link
        to="/complaints"
        className={`cc-sidebar-link ${isActive("/complaints") ? "active" : ""}`}
      >
        <span className="cc-sidebar-icon">📝</span>
        <span>Grievance Cell</span>
      </Link>

      <Link
        to="/profile"
        className={`cc-sidebar-link ${isActive("/profile") ? "active" : ""}`}
      >
        <span className="cc-sidebar-icon">👤</span>
        <span>My Profile</span>
      </Link>

      {/* Admin specific tools */}
      {user?.role === "admin" && (
        <>
          <div className="cc-sidebar-section-title">Administration</div>
          <Link
            to="/admin/students"
            className={`cc-sidebar-link ${isActive("/admin/students") ? "active" : ""}`}
          >
            <span className="cc-sidebar-icon">👨‍🎓</span>
            <span>Manage Students</span>
          </Link>
          <Link
            to="/admin/faculty"
            className={`cc-sidebar-link ${location.pathname.startsWith("/admin/faculty") ? "active" : ""}`}
          >
            <span className="cc-sidebar-icon">👨‍🏫</span>
            <span>Manage Faculty</span>
          </Link>
          <Link
            to="/admin/notices"
            className={`cc-sidebar-link ${isActive("/admin/notices") ? "active" : ""}`}
          >
            <span className="cc-sidebar-icon">📢</span>
            <span>Manage Notices</span>
          </Link>
          <Link
            to="/admin/events"
            className={`cc-sidebar-link ${isActive("/admin/events") ? "active" : ""}`}
          >
            <span className="cc-sidebar-icon">📅</span>
            <span>Manage Events</span>
          </Link>
          <Link
            to="/admin/placements"
            className={`cc-sidebar-link ${isActive("/admin/placements") ? "active" : ""}`}
          >
            <span className="cc-sidebar-icon">💼</span>
            <span>Manage Placements</span>
          </Link>
        </>
      )}

      {/* Faculty specific tools */}
      {user?.role === "faculty" && (
        <>
          <div className="cc-sidebar-section-title">Faculty Desk</div>
          <Link
            to="/students"
            className={`cc-sidebar-link ${isActive("/students") ? "active" : ""}`}
          >
            <span className="cc-sidebar-icon">👨‍🎓</span>
            <span>Student Directory</span>
          </Link>
        </>
      )}
    </aside>
  );
}

export default Sidebar;
