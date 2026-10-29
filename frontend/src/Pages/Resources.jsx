import React, { useState } from "react";
import { toast } from "react-toastify";
import "./Resources.css";

const SYLLABUS_DATA = [
  { course: "B.Tech CSE", semester: "Semester 1 & 2", code: "CS-101", desc: "Engineering Physics, Mathematics-I, Programming for Problem Solving, Basic Electrical", size: "2.4 MB" },
  { course: "B.Tech CSE", semester: "Semester 3 & 4", code: "CS-201", desc: "Data Structures, Discrete Maths, OOP in Java, Computer Organization & Architecture", size: "3.1 MB" },
  { course: "B.Tech CSE", semester: "Semester 5 & 6", code: "CS-301", desc: "Operating Systems, DBMS, Theory of Computation, Compiler Design, Computer Networks", size: "4.2 MB" },
  { course: "B.Tech CSE", semester: "Semester 7 & 8", code: "CS-401", desc: "Machine Learning, Cloud Computing, Cyber Security, Distributed Systems, Capstone", size: "3.8 MB" },
  { course: "BCA", semester: "All Semesters", code: "BCA-ALL", desc: "C Programming, Web Tech, Database Concepts, Software Engineering, Python", size: "4.5 MB" },
  { course: "MCA", semester: "Full 2 Years", code: "MCA-CORE", desc: "Advanced Data Structures, Cloud Microservices, Full-Stack Architecture, AI/ML", size: "5.0 MB" },
];

const PYQ_DATA = [
  { subject: "Data Structures & Algorithms", year: "2025 / 2024 / 2023", semester: "3rd Sem", code: "CS-301", exam: "End Semester Exam", downloads: "1,240" },
  { subject: "Database Management Systems", year: "2025 / 2024 / 2023", semester: "4th Sem", code: "CS-402", exam: "End Semester Exam", downloads: "980" },
  { subject: "Operating Systems", year: "2025 / 2024 / 2022", semester: "4th Sem", code: "CS-403", exam: "End Semester Exam", downloads: "1,150" },
  { subject: "Computer Networks", year: "2025 / 2024 / 2023", semester: "5th Sem", code: "CS-501", exam: "End Semester Exam", downloads: "870" },
  { subject: "Compiler Design", year: "2025 / 2024 / 2023", semester: "6th Sem", code: "CS-601", exam: "End Semester Exam", downloads: "740" },
  { subject: "Machine Learning & AI", year: "2025 / 2024", semester: "7th Sem", code: "CS-702", exam: "End Semester Exam", downloads: "1,420" },
];

const CALENDAR_EVENTS = [
  { date: "Oct 15 - Oct 20", title: "Mid-Semester Examination (Even Sem)", type: "urgent", desc: "All departments. Morning shift 10 AM, Afternoon shift 2 PM." },
  { date: "Nov 01 - Nov 05", title: "Diwali & Autumn Semester Break", type: "holiday", desc: "Campus closed. Classes resume from Nov 06." },
  { date: "Nov 20 - Nov 22", title: "Annual Tech Fest 'InnovateX 2026'", type: "success", desc: "Hackathons, drone race, robotics competitions, EDM night." },
  { date: "Dec 10 - Dec 28", title: "Final End-Semester Theory Examinations", type: "urgent", desc: "Admit card mandatory. Reporting time 30 mins before bell." },
  { date: "Jan 05, 2027", title: "Spring Semester 2027 Classes Commence", type: "success", desc: "Registration verification on portal." },
];

function Resources() {
  const [activeTab, setActiveTab] = useState("syllabus");

  const handleDownload = (name) => {
    toast.success(`Downloading: ${name} (Official College PDF)`);
  };

  return (
    <div className="resources-page">
      {/* Header */}
      <div className="resources-hero">
        <span className="badge badge-success" style={{ background: "rgba(255,255,255,0.2)", color: "#fff", marginBottom: 8 }}>
          University Repository
        </span>
        <h1>Academic Resources & Syllabi Archive</h1>
        <p>
          Instant access to approved course structures, previous years question papers (PYQs), official academic calendars, and university exam guidelines.
        </p>
      </div>

      {/* Tabs */}
      <div className="resources-tabs">
        <button
          className={`resource-tab-btn ${activeTab === "syllabus" ? "active" : ""}`}
          onClick={() => setActiveTab("syllabus")}
        >
          📖 Official Syllabi
        </button>
        <button
          className={`resource-tab-btn ${activeTab === "pyqs" ? "active" : ""}`}
          onClick={() => setActiveTab("pyqs")}
        >
          📝 Previous Year Papers (PYQs)
        </button>
        <button
          className={`resource-tab-btn ${activeTab === "calendar" ? "active" : ""}`}
          onClick={() => setActiveTab("calendar")}
        >
          🗓️ Academic Calendar 2026
        </button>
        <button
          className={`resource-tab-btn ${activeTab === "library" ? "active" : ""}`}
          onClick={() => setActiveTab("library")}
        >
          🏛️ Digital Library & Portals
        </button>
      </div>

      {/* Syllabi Tab */}
      {activeTab === "syllabus" && (
        <div className="resources-grid">
          {SYLLABUS_DATA.map((item, idx) => (
            <div key={idx} className="resource-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="badge badge-primary">{item.course}</span>
                <span className="badge badge-purple">{item.code}</span>
              </div>
              <h3 className="resource-title">{item.semester}</h3>
              <p className="resource-desc">{item.desc}</p>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.8rem", color: "var(--text-muted)" }}>
                <span>Format: PDF</span>
                <span>Size: {item.size}</span>
              </div>
              <button
                className="resource-download-btn"
                onClick={() => handleDownload(`${item.course} ${item.semester} Syllabus`)}
              >
                ⬇️ Download Official Syllabus
              </button>
            </div>
          ))}
        </div>
      )}

      {/* PYQ Tab */}
      {activeTab === "pyqs" && (
        <div className="resources-grid">
          {PYQ_DATA.map((item, idx) => (
            <div key={idx} className="resource-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="badge badge-warning">{item.semester}</span>
                <span className="badge badge-cyan">{item.code}</span>
              </div>
              <h3 className="resource-title">{item.subject}</h3>
              <p className="resource-desc">
                Includes solved question solutions and question pattern trends for years {item.year}.
              </p>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.8rem", color: "var(--text-muted)" }}>
                <span>🔥 {item.downloads} downloads</span>
                <span>All Sets (A, B, C)</span>
              </div>
              <button
                className="resource-download-btn"
                onClick={() => handleDownload(`${item.subject} PYQ Solutions`)}
              >
                ⬇️ Download Question Papers (.ZIP)
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Calendar Tab */}
      {activeTab === "calendar" && (
        <div className="calendar-timeline">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <h2>Academic Session Schedule (2026 - 2027)</h2>
            <button
              className="resource-download-btn"
              onClick={() => handleDownload("Official University Academic Calendar 2026-27")}
            >
              📥 Download PDF Copy
            </button>
          </div>

          {CALENDAR_EVENTS.map((event, idx) => (
            <div key={idx} className={`timeline-event ${event.type}`}>
              <div className="event-date-box">{event.date}</div>
              <div style={{ flex: 1 }}>
                <strong style={{ fontSize: "1rem", color: "var(--text-primary)" }}>{event.title}</strong>
                <p style={{ fontSize: "0.86rem", color: "var(--text-secondary)", marginTop: 4 }}>{event.desc}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Digital Library Tab */}
      {activeTab === "library" && (
        <div className="resources-grid">
          <div className="resource-card">
            <div className="resource-icon-wrap">🌐</div>
            <h3 className="resource-title">IEEE Xplore Digital Library</h3>
            <p className="resource-desc">
              Campus IP-enabled direct access to over 5 million scientific research papers, IEEE transactions, and conference proceedings.
            </p>
            <a href="https://ieeexplore.ieee.org" target="_blank" rel="noreferrer" className="resource-download-btn">
              Access Institutional Gateway ↗
            </a>
          </div>

          <div className="resource-card">
            <div className="resource-icon-wrap">📚</div>
            <h3 className="resource-title">National Digital Library of India (NDLI)</h3>
            <p className="resource-desc">
              Over 70 million learning resources across all domains, e-books, thesis papers, and video lectures.
            </p>
            <a href="https://ndl.iitkgp.ac.in" target="_blank" rel="noreferrer" className="resource-download-btn">
              Open NDLI Portal ↗
            </a>
          </div>

          <div className="resource-card">
            <div className="resource-icon-wrap">💻</div>
            <h3 className="resource-title">NPTEL & SWAYAM Video Library</h3>
            <p className="resource-desc">
              IIT & IISc certified lecture series for computer science, mechanical, electrical, and management sciences.
            </p>
            <a href="https://nptel.ac.in" target="_blank" rel="noreferrer" className="resource-download-btn">
              Browse NPTEL Courses ↗
            </a>
          </div>

          <div className="resource-card">
            <div className="resource-icon-wrap">🔬</div>
            <h3 className="resource-title">ScienceDirect & Springer Nature</h3>
            <p className="resource-desc">
              Full-text articles in physical sciences, engineering, life sciences, and social sciences with campus subscription.
            </p>
            <a href="https://sciencedirect.com" target="_blank" rel="noreferrer" className="resource-download-btn">
              Access Journals ↗
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

export default Resources;
