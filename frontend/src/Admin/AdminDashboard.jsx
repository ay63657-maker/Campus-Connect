import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../Services/api";
import "./AdminDashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    students: 4,
    faculty: 3,
    notices: 3,
    events: 3,
    placements: 3,
    complaints: 2,
    projects: 3,
    materials: 3,
  });

  useEffect(() => {
    async function loadStats() {
      try {
        const data = await api.getStats();
        setStats(data);
      } catch (e) {
        console.log(e);
      }
    }
    loadStats();
  }, []);

  const adminModules = [
    {
      title: "Manage Students",
      desc: "Enroll students, manage degree cohorts, edit profiles and reset access.",
      icon: "👨‍🎓",
      path: "/admin/students",
      count: `${stats.students} Enrolled`,
      badgeColor: "badge-primary",
    },
    {
      title: "Manage Faculty",
      desc: "Register professors, department chairs and manage credentials.",
      icon: "👨‍🏫",
      path: "/admin/faculty",
      count: `${stats.faculty} Faculty`,
      badgeColor: "badge-success",
    },
    {
      title: "Manage Notices",
      desc: "Publish university circulars, exam directives and emergency alerts.",
      icon: "📢",
      path: "/admin/notices",
      count: `${stats.notices} Circulars`,
      badgeColor: "badge-purple",
    },
    {
      title: "Manage Campus Events",
      desc: "Create and schedule technical hackathons, fests, sports and workshops.",
      icon: "📅",
      path: "/admin/events",
      count: `${stats.events} Events`,
      badgeColor: "badge-cyan",
    },
    {
      title: "Manage Placement Drives",
      desc: "Post corporate recruitment drives, track CTC packages and applicants.",
      icon: "💼",
      path: "/admin/placements",
      count: `${stats.placements} Drives`,
      badgeColor: "badge-warning",
    },
    {
      title: "Grievances & Redressal",
      desc: "Oversee campus-wide student complaints, resolutions and disciplinary notes.",
      icon: "📝",
      path: "/complaints",
      count: `${stats.complaints} Cases`,
      badgeColor: "badge-danger",
    },
    {
      title: "Student Projects Hub",
      desc: "Review student capstones, hackathon submissions, and GitHub repos.",
      icon: "💡",
      path: "/projects",
      count: `${stats.projects} Projects`,
      badgeColor: "badge-purple",
    },
    {
      title: "Academic Syllabi & PYQs",
      desc: "Maintain institutional course syllabi, past question papers & calendar.",
      icon: "🏛️",
      path: "/resources",
      count: "Curriculum",
      badgeColor: "badge-primary",
    },
  ];

  return (
    <div className="admin-dashboard-wrap" style={{ display: "flex", flexDirection: "column", gap: 28 }}>
      {/* Admin Hero */}
      <div style={{
        background: "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)",
        color: "#ffffff",
        padding: "36px 40px",
        borderRadius: "var(--radius-xl)",
        boxShadow: "var(--shadow-xl)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 24
      }}>
        <div>
          <span className="badge badge-warning" style={{ background: "rgba(255,255,255,0.15)", color: "#fef08a", marginBottom: 12 }}>
            🛡️ Institutional Command Center
          </span>
          <h1 style={{ color: "#ffffff", fontSize: "2.1rem", marginBottom: 8, letterSpacing: "-0.02em" }}>
            Campus Administrator Console
          </h1>
          <p style={{ color: "#cbd5e1", fontSize: "1rem", maxWidth: 620, lineHeight: 1.6 }}>
            Unified system oversight. Monitor campus enrollment, faculty directories, circular distributions, placement drives, and student grievance resolutions.
          </p>

          <div style={{ display: "flex", gap: "12px", marginTop: "20px", flexWrap: "wrap" }}>
            <button
              onClick={() => navigate("/admin/students")}
              style={{
                padding: "10px 20px",
                borderRadius: "var(--radius-md)",
                background: "#ffffff",
                color: "#0f172a",
                fontWeight: 700,
                fontSize: "0.9rem"
              }}
            >
              👨‍🎓 Student Management
            </button>
            <button
              onClick={() => navigate("/admin/faculty/add")}
              style={{
                padding: "10px 20px",
                borderRadius: "var(--radius-md)",
                background: "#10b981",
                color: "#ffffff",
                fontWeight: 700,
                fontSize: "0.9rem",
                border: "1px solid #059669",
                cursor: "pointer"
              }}
            >
              ➕ Add Faculty
            </button>
            <button
              onClick={() => navigate("/admin/placements")}
              style={{
                padding: "10px 20px",
                borderRadius: "var(--radius-md)",
                background: "rgba(255,255,255,0.15)",
                color: "#ffffff",
                fontWeight: 700,
                fontSize: "0.9rem",
                border: "1px solid rgba(255,255,255,0.25)"
              }}
            >
              💼 Manage Placements
            </button>
          </div>
        </div>

        {/* System Health Badge */}
        <div style={{
          background: "rgba(255,255,255,0.08)",
          backdropFilter: "blur(10px)",
          padding: "20px 28px",
          borderRadius: "var(--radius-lg)",
          border: "1px solid rgba(255,255,255,0.15)",
          textAlign: "left"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#10b981", display: "inline-block", boxShadow: "0 0 8px #10b981" }}></span>
            <strong style={{ fontSize: "0.9rem", color: "#ffffff" }}>System Status: Operational</strong>
          </div>
          <div style={{ fontSize: "0.82rem", color: "#94a3b8" }}>Database: MongoDB Cluster</div>
          <div style={{ fontSize: "0.82rem", color: "#94a3b8", marginTop: 4 }}>API Service: High Availability / Hybrid Sync</div>
        </div>
      </div>

      {/* Metrics Row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 18 }}>
        <div className="summary-card">
          <div className="summary-icon-box blue">👨‍🎓</div>
          <div>
            <div className="summary-value">{stats.students}</div>
            <div className="summary-label">Enrolled Students</div>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon-box green">👨‍🏫</div>
          <div>
            <div className="summary-value">{stats.faculty}</div>
            <div className="summary-label">Faculty Staff</div>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon-box amber">💼</div>
          <div>
            <div className="summary-value">{stats.placements}</div>
            <div className="summary-label">Placement Drives</div>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon-box red">📝</div>
          <div>
            <div className="summary-value">{stats.complaints}</div>
            <div className="summary-label">Grievance Cases</div>
          </div>
        </div>
      </div>

      {/* Governance Modules */}
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h2>Campus Administration Modules</h2>
          <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
            Institutional settings & operations
          </span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 20 }}>
          {adminModules.map((mod, i) => (
            <div
              key={i}
              onClick={() => navigate(mod.path)}
              style={{
                background: "#ffffff",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-lg)",
                padding: "24px",
                display: "flex",
                flexDirection: "column",
                gap: "12px",
                cursor: "pointer",
                transition: "all var(--transition-normal)",
                boxShadow: "var(--shadow-sm)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.boxShadow = "var(--shadow-lg)";
                e.currentTarget.style.borderColor = "var(--border-focus)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "var(--shadow-sm)";
                e.currentTarget.style.borderColor = "var(--border)";
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "1.8rem" }}>{mod.icon}</span>
                <span className={`badge ${mod.badgeColor}`}>{mod.count}</span>
              </div>

              <div>
                <h3 style={{ fontSize: "1.15rem", fontWeight: 700, margin: 0, color: "var(--text-primary)" }}>
                  {mod.title}
                </h3>
                <p style={{ fontSize: "0.86rem", color: "var(--text-secondary)", marginTop: 6, lineHeight: 1.5 }}>
                  {mod.desc}
                </p>
              </div>

              <div style={{ marginTop: "auto", fontSize: "0.82rem", fontWeight: 700, color: "var(--primary)", display: "flex", alignItems: "center", gap: 4 }}>
                Administer →
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;