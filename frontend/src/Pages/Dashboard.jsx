import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../Services/api";
import "./Dashboard.css";

const STUDENT_SUBJECTS = [
  {
    name: "Data Structures",
    code: "CS-301",
    icon: "🌲",
    color: "#4f46e5",
    desc: "Trees, Graphs, Sorting algorithms & Practice questions",
    notesCount: "12 Notes",
  },
  {
    name: "DBMS",
    code: "CS-402",
    icon: "🗄️",
    color: "#0ea5e9",
    desc: "SQL queries, Normalization proofs, Indexing & PYQs",
    notesCount: "8 Notes",
  },
  {
    name: "Compiler Design",
    code: "CS-601",
    icon: "⚙️",
    color: "#8b5cf6",
    desc: "Lexical analysis, Yacc parsers & Lab manual",
    notesCount: "10 Notes",
  },
  {
    name: "Computer Networks",
    code: "CS-501",
    icon: "🌐",
    color: "#10b981",
    desc: "OSI/TCP-IP models, Subnetting & Socket programming",
    notesCount: "14 Notes",
  },
  {
    name: "Machine Learning",
    code: "CS-702",
    icon: "🤖",
    color: "#ec4899",
    desc: "Math foundations, Neural nets & Python scripts",
    notesCount: "11 Notes",
  },
  {
    name: "Web Technologies",
    code: "CS-504",
    icon: "💻",
    color: "#f59e0b",
    desc: "Modern React 19, Node.js APIs & Cloud deploy notes",
    notesCount: "15 Notes",
  },
];

const MODULE_TILES = [
  {
    icon: "📢",
    title: "Notices & Circulars",
    desc: "Official college announcements, exam schedules & dates.",
    path: "/notices",
    color: "blue",
    badge: "Official",
  },
  {
    icon: "📅",
    title: "Campus Events",
    desc: "Annual tech fests, hackathons, sports & cultural meets.",
    path: "/events",
    color: "purple",
    badge: "Live",
  },
  {
    icon: "📚",
    title: "Study Materials",
    desc: "Curated syllabus notes, reference PDFs & solved question papers.",
    path: "/study-materials",
    color: "orange",
    badge: "Repository",
  },
  {
    icon: "📊",
    title: "My Attendance",
    desc: "Subject-wise attendance tracking, percentages & status.",
    path: "/attendance",
    color: "green",
    badge: "Academic",
  },
  {
    icon: "💼",
    title: "Placement Drives",
    desc: "On-campus recruitment, internships & company packages.",
    path: "/placements",
    color: "cyan",
    badge: "Recruitment",
  },
  {
    icon: "💡",
    title: "Projects Hub",
    desc: "Showcase campus capstones, AI models & student innovations.",
    path: "/projects",
    color: "purple",
    badge: "Showcase",
  },
  {
    icon: "🏛️",
    title: "Academic Resources",
    desc: "Official syllabus copies, academic calendars & digital library.",
    path: "/resources",
    color: "blue",
    badge: "Library",
  },
  {
    icon: "📝",
    title: "Grievance Portal",
    desc: "Direct complaint filing, campus feedback & resolution tracker.",
    path: "/complaints",
    color: "pink",
    badge: "Support",
  },
];

function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [stats, setStats] = useState({
    notices: 3,
    events: 3,
    materials: 7,
    attendance: "88.8%",
  });

  const studentName = user?.name || "Student";
  const studentCourse = user?.course || "B.Tech CSE";
  const studentSem = user?.semester || "6th";

  useEffect(() => {
    const loadOverview = async () => {
      try {
        const [data, attList] = await Promise.all([
          api.getStats(),
          user?.name ? api.getAttendance({ studentName: user.name }) : Promise.resolve([]),
        ]);

        const totalHeld = (attList || []).reduce((acc, a) => acc + (Number(a.totalClasses) || 0), 0);
        const totalAttended = (attList || []).reduce((acc, a) => acc + (Number(a.attendedClasses) || 0), 0);
        const computedAttendance =
          totalHeld > 0 ? `${((totalAttended / totalHeld) * 100).toFixed(1)}%` : "N/A";

        setStats((prev) => ({
          notices: data?.notices ?? prev.notices,
          events: data?.events ?? prev.events,
          materials: data?.materials ?? prev.materials,
          attendance: computedAttendance,
        }));
      } catch (e) {
        console.warn("Stats load failed:", e);
      }
    };
    loadOverview();
  }, []);

  return (
    <div className="student-dashboard">
      {/* Hero Welcome Banner */}
      <section className="dashboard-hero-banner">
        <div className="hero-banner-content">
          <div className="welcome-pill">
            <span>✨</span> Student Academic Portal
          </div>
          <h1>
            Welcome back, <span className="highlight-text">{studentName.split(" ")[0]}</span>!
          </h1>
          <p>
            Stay organized with real-time college notices, access subject-wise lecture notes, monitor your semester attendance, and apply for campus placement drives.
          </p>

          <div className="hero-quick-buttons">
            <button
              className="hero-btn-primary"
              onClick={() => navigate("/study-materials")}
            >
              📚 Browse Study Materials
            </button>
            <button
              className="hero-btn-secondary"
              onClick={() => navigate("/notices")}
            >
              📢 Latest Circulars
            </button>
          </div>
        </div>

        {/* Hero Quick Stat Metrics */}
        <div className="hero-metrics-grid">
          <div className="metric-box" onClick={() => navigate("/study-materials")}>
            <span className="metric-icon">📚</span>
            <div>
              <strong>{stats.materials}+</strong>
              <span>Subject Notes</span>
            </div>
          </div>

          <div className="metric-box" onClick={() => navigate("/attendance")}>
            <span className="metric-icon">📊</span>
            <div>
              <strong>{stats.attendance}</strong>
              <span>Avg Attendance</span>
            </div>
          </div>

          <div className="metric-box" onClick={() => navigate("/events")}>
            <span className="metric-icon">📅</span>
            <div>
              <strong>{stats.events} Active</strong>
              <span>Upcoming Events</span>
            </div>
          </div>

          <div className="metric-box" onClick={() => navigate("/notices")}>
            <span className="metric-icon">📢</span>
            <div>
              <strong>{stats.notices} New</strong>
              <span>Campus Notices</span>
            </div>
          </div>
        </div>
      </section>

      {/* SUBJECT NOTES QUICK ACCESS SECTION */}
      <section className="subject-notes-section">
        <div className="section-header-row">
          <div>
            <span className="section-kicker">COURSEWORK & SYLLABUS NOTES</span>
            <h2>My Subjects & Study Materials</h2>
            <p>Direct routes to notes, question papers, and lab manuals for your enrolled semester subjects.</p>
          </div>
          <button
            className="view-all-notes-btn"
            onClick={() => navigate("/study-materials")}
          >
            View All Subjects →
          </button>
        </div>

        <div className="subject-cards-grid">
          {STUDENT_SUBJECTS.map((subj) => (
            <div
              key={subj.code}
              className="subject-card"
              onClick={() => navigate(`/study-materials/subject/${encodeURIComponent(subj.name)}`)}
            >
              <div className="subject-card-top">
                <span className="subject-icon">{subj.icon}</span>
                <span className="subject-code-tag">{subj.code}</span>
              </div>
              <h3 className="subject-name">{subj.name}</h3>
              <p className="subject-desc">{subj.desc}</p>

              <div className="subject-card-bottom">
                <span className="subject-notes-count">📁 {subj.notesCount}</span>
                <span className="subject-open-link">
                  Open Notes <span>→</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* MAIN CAMPUS PORTAL MODULES */}
      <section className="modules-directory-section">
        <div className="section-header-row">
          <div>
            <span className="section-kicker">EXPLORE CAMPUS CONNECT</span>
            <h2>All Campus Modules</h2>
            <p>Access academics, extracurricular activities, grievances, and placement services.</p>
          </div>
        </div>

        <div className="portal-modules-grid">
          {MODULE_TILES.map((mod) => (
            <div
              key={mod.title}
              className={`module-tile ${mod.color}`}
              onClick={() => navigate(mod.path)}
            >
              <div className="tile-header">
                <div className="tile-icon">{mod.icon}</div>
                <span className="tile-badge">{mod.badge}</span>
              </div>
              <h3 className="tile-title">{mod.title}</h3>
              <p className="tile-desc">{mod.desc}</p>
              <div className="tile-footer">
                <span>Access Module</span>
                <span className="tile-arrow">↗</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* STUDENT PROFILE SUMMARY STRIP */}
      <section className="student-profile-strip">
        <div className="strip-info-item">
          <span className="strip-icon">🎓</span>
          <div>
            <small>Enrolled Course</small>
            <strong>{studentCourse}</strong>
          </div>
        </div>

        <div className="strip-divider"></div>

        <div className="strip-info-item">
          <span className="strip-icon">📅</span>
          <div>
            <small>Current Term</small>
            <strong>Semester {studentSem}</strong>
          </div>
        </div>

        <div className="strip-divider"></div>

        <div className="strip-info-item">
          <span className="strip-icon">⚡</span>
          <div>
            <small>Campus Status</small>
            <strong style={{ color: "var(--accent-emerald)" }}>Active • Verified Student</strong>
          </div>
        </div>

        <div className="strip-divider"></div>

        <button
          className="strip-profile-btn"
          onClick={() => navigate("/profile")}
        >
          👤 View Profile Details
        </button>
      </section>
    </div>
  );
}

export default Dashboard;