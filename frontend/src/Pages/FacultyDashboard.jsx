import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../Services/api";
import "./FacultyDashboard.css";

function FacultyDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [stats, setStats] = useState({
    students: 4,
    materials: 3,
    complaints: 2,
    notices: 3,
  });
  const [branchStats, setBranchStats] = useState([]);
  const [facultySubjects, setFacultySubjects] = useState(
    Array.isArray(user?.subjects) ? user.subjects : []
  );

  useEffect(() => {
    async function loadStats() {
      try {
        const [data, facultyList] = await Promise.all([
          api.getStats(),
          api.getFaculty(),
        ]);
        setStats({
          students: data.students ?? 0,
          materials: data.materials ?? 0,
          complaints: data.complaints ?? 0,
          notices: data.notices ?? 0,
        });

        let subjects = Array.isArray(user?.subjects) ? user.subjects : [];
        if (Array.isArray(facultyList) && user?.email) {
          const matched = facultyList.find(
            (f) => f.email?.toLowerCase() === user.email.toLowerCase()
          );
          if (matched && Array.isArray(matched.subjects) && matched.subjects.length > 0) {
            subjects = matched.subjects;
          }
        }
        setFacultySubjects(subjects);

        if (subjects.length > 0) {
          const [attList, studentList] = await Promise.all([
            api.getAttendance({ subjects }),
            api.getStudents(),
          ]);
          const studentBranchMap = {};
          (studentList || []).forEach((s) => {
            if (s.name && s.course) {
              studentBranchMap[s.name.trim().toLowerCase()] = s.course.trim();
            }
          });

          const groups = {};
          (attList || []).forEach((item) => {
            const branch =
              (item.department && item.department.trim()) ||
              studentBranchMap[item.studentName?.trim().toLowerCase()] ||
              "General";
            if (!groups[branch]) {
              groups[branch] = { branch, total: 0, present: 0, absent: 0 };
            }
            const pct =
              item.totalClasses > 0 ? (item.attendedClasses / item.totalClasses) * 100 : 0;
            const status =
              item.status === "Present" || item.status === "Absent"
                ? item.status
                : pct >= 75
                ? "Present"
                : "Absent";
            groups[branch].total += 1;
            if (status === "Present") groups[branch].present += 1;
            else groups[branch].absent += 1;
          });
          setBranchStats(Object.values(groups).sort((a, b) => a.branch.localeCompare(b.branch)));
        }
      } catch (e) {
        console.log(e);
      }
    }
    loadStats();
  }, []);

  const facultyName = user?.name || "Dr. Rajesh Sharma";
  const facultyDept = user?.course || "Computer Science & Engineering";

  const facultyTools = [
    {
      title: "Student Directory",
      desc: "Search students, view branch enrollment and academic status.",
      icon: "👨‍🎓",
      path: "/students",
      count: `${stats.students} Students`,
      color: "blue",
    },
    {
      title: "Attendance Desk",
      desc: "Mark lecture attendance, update records and check shortages.",
      icon: "📈",
      path: "/attendance",
      count: "Class Register",
      color: "green",
    },
    {
      title: "Upload Study Materials",
      desc: "Publish lecture notes, lab guides, syllabi & assignments.",
      icon: "📚",
      path: "/study-materials",
      count: `${stats.materials} Materials`,
      color: "orange",
    },
    {
      title: "Student Grievance Cell",
      desc: "Review student issues, resolve complaints & post remarks.",
      icon: "📝",
      path: "/complaints",
      count: `${stats.complaints} Grievances`,
      color: "pink",
    },
    {
      title: "Notice Broadcast",
      desc: "Post department advisories, exam timetables & alerts.",
      icon: "📢",
      path: "/notices",
      count: `${stats.notices} Active`,
      color: "purple",
    },
    {
      title: "Campus Events Desk",
      desc: "Schedule workshops, technical bootcamps & competitions.",
      icon: "📅",
      path: "/events",
      count: "Calendar",
      color: "cyan",
    },
    {
      title: "Student Projects Hub",
      desc: "Mentor, evaluate and review capstones & innovations.",
      icon: "💡",
      path: "/projects",
      count: "Innovation",
      color: "amber",
    },
    {
      title: "Resource Archive",
      desc: "Access institutional repository, PYQs and official syllabi.",
      icon: "🏛️",
      path: "/resources",
      count: "Archive",
      color: "indigo",
    },
  ];

  return (
    <div className="faculty-dashboard-wrap" style={{ display: "flex", flexDirection: "column", gap: 28 }}>
      {/* Faculty Hero Banner */}
      <div style={{
        background: "linear-gradient(135deg, #065f46 0%, #047857 50%, #10b981 100%)",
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
          <span className="badge badge-success" style={{ background: "rgba(255,255,255,0.25)", color: "#fff", marginBottom: 12 }}>
            👨‍🏫 Faculty Portal & Academic Administration
          </span>
          <h1 style={{ color: "#ffffff", fontSize: "2.1rem", marginBottom: 8, letterSpacing: "-0.02em" }}>
            Welcome, {facultyName}
          </h1>
          <p style={{ color: "#d1fae5", fontSize: "1rem", maxWidth: 620, lineHeight: 1.6 }}>
            Department of <strong>{facultyDept}</strong>.{" "}
            {facultySubjects.length > 0 && (
              <>
                Teaching: <strong>{facultySubjects.join(", ")}</strong>.{" "}
              </>
            )}
            Manage student evaluations, mark attendance, resolve student grievances, and upload learning resources.
          </p>

          <div style={{ display: "flex", gap: "12px", marginTop: "20px" }}>
            <button
              onClick={() => navigate("/attendance")}
              style={{
                padding: "10px 20px",
                borderRadius: "var(--radius-md)",
                background: "#ffffff",
                color: "#065f46",
                fontWeight: 700,
                fontSize: "0.9rem"
              }}
            >
              📈 Mark Class Attendance
            </button>
            <button
              onClick={() => navigate("/study-materials")}
              style={{
                padding: "10px 20px",
                borderRadius: "var(--radius-md)",
                background: "rgba(255,255,255,0.18)",
                color: "#ffffff",
                fontWeight: 700,
                fontSize: "0.9rem",
                border: "1px solid rgba(255,255,255,0.25)"
              }}
            >
              📚 Upload Notes
            </button>
          </div>
        </div>

        {/* Quick Dept Counter */}
        <div style={{
          display: "flex",
          gap: "20px",
          background: "rgba(255,255,255,0.12)",
          backdropFilter: "blur(10px)",
          padding: "20px 28px",
          borderRadius: "var(--radius-lg)",
          border: "1px solid rgba(255,255,255,0.2)",
          textAlign: "center"
        }}>
          <div>
            <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "#fff", fontFamily: "Outfit" }}>
              {stats.students}
            </div>
            <div style={{ fontSize: "0.75rem", textTransform: "uppercase", fontWeight: 700, color: "#d1fae5" }}>
              Students
            </div>
          </div>
          <div style={{ width: 1, background: "rgba(255,255,255,0.2)" }}></div>
          <div>
            <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "#fff", fontFamily: "Outfit" }}>
              {stats.materials}
            </div>
            <div style={{ fontSize: "0.75rem", textTransform: "uppercase", fontWeight: 700, color: "#d1fae5" }}>
              Uploaded Notes
            </div>
          </div>
          <div style={{ width: 1, background: "rgba(255,255,255,0.2)" }}></div>
          <div>
            <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "#fef08a", fontFamily: "Outfit" }}>
              {stats.complaints}
            </div>
            <div style={{ fontSize: "0.75rem", textTransform: "uppercase", fontWeight: 700, color: "#d1fae5" }}>
              Grievances
            </div>
          </div>
        </div>
      </div>

      {/* Subject Attendance by Branch Overview */}
      <div style={{
        background: "#ffffff",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-xl)",
        padding: "24px",
        boxShadow: "var(--shadow-sm)"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
          <div>
            <h2 style={{ margin: 0 }}>My Subject Attendance by Branch</h2>
            <p style={{ color: "var(--text-muted)", fontSize: "0.86rem", marginTop: 4 }}>
              {facultySubjects.length > 0
                ? `Showing Present & Absent counts for: ${facultySubjects.join(", ")}`
                : "Assign your taught subjects in My Profile to track branch-wise attendance."}
            </p>
          </div>
          <button
            onClick={() => navigate("/attendance")}
            style={{
              padding: "9px 16px",
              borderRadius: "var(--radius-md)",
              background: "#059669",
              color: "#ffffff",
              fontWeight: 700,
              fontSize: "0.85rem",
              cursor: "pointer"
            }}
          >
            Open Attendance Desk →
          </button>
        </div>

        {branchStats.length === 0 ? (
          <div style={{ color: "var(--text-muted)", fontSize: "0.9rem", padding: "12px 0" }}>
            {facultySubjects.length > 0
              ? "No attendance records recorded yet for your taught subjects."
              : "No subjects assigned yet."}
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 14 }}>
            {branchStats.map((b) => (
              <div
                key={b.branch}
                onClick={() => navigate("/attendance")}
                style={{
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius-lg)",
                  padding: "16px",
                  background: "#f8fafc",
                  cursor: "pointer"
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <strong style={{ fontSize: "1rem", color: "var(--text-primary)" }}>{b.branch}</strong>
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)" }}>
                    {b.total} Students
                  </span>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <span style={{ flex: 1, background: "#dcfce7", color: "#15803d", padding: "8px 10px", borderRadius: 8, fontWeight: 700, fontSize: "0.82rem", textAlign: "center" }}>
                    ✓ {b.present} Present
                  </span>
                  <span style={{ flex: 1, background: "#ffe4e6", color: "#be123c", padding: "8px 10px", borderRadius: 8, fontWeight: 700, fontSize: "0.82rem", textAlign: "center" }}>
                    ✕ {b.absent} Absent
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Faculty Tools Grid */}
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h2>Faculty Management Desk</h2>
          <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
            Academic controls and student oversight
          </span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: 20 }}>
          {facultyTools.map((tool, i) => (
            <div
              key={i}
              onClick={() => navigate(tool.path)}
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
                <span style={{ fontSize: "1.8rem" }}>{tool.icon}</span>
                <span className="badge badge-success">{tool.count}</span>
              </div>

              <div>
                <h3 style={{ fontSize: "1.15rem", fontWeight: 700, margin: 0, color: "var(--text-primary)" }}>
                  {tool.title}
                </h3>
                <p style={{ fontSize: "0.86rem", color: "var(--text-secondary)", marginTop: 6, lineHeight: 1.5 }}>
                  {tool.desc}
                </p>
              </div>

              <div style={{ marginTop: "auto", fontSize: "0.82rem", fontWeight: 700, color: "#059669", display: "flex", alignItems: "center", gap: 4 }}>
                Manage Desk →
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default FacultyDashboard;