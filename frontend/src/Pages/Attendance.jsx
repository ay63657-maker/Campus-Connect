import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../Services/api";
import "./Attendance.css";

function Attendance() {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showMarkModal, setShowMarkModal] = useState(false);
  const [search, setSearch] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "null");
  const canManage = user?.role === "faculty" || user?.role === "admin";

  const [form, setForm] = useState({
    studentName: "",
    subject: "",
    totalClasses: "40",
    attendedClasses: "35",
  });

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      // If student, filter their attendance or get all
      const studentFilter = user?.role === "student" ? user?.name : "";
      const data = await api.getAttendance(studentFilter);
      setAttendance(data);
    } catch (err) {
      toast.error("Failed to fetch attendance data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  const handleMarkAttendance = async (e) => {
    e.preventDefault();
    if (!form.studentName || !form.subject || !form.totalClasses || !form.attendedClasses) {
      toast.warning("Please fill all fields");
      return;
    }

    if (Number(form.attendedClasses) > Number(form.totalClasses)) {
      toast.error("Attended classes cannot be greater than total classes");
      return;
    }

    try {
      await api.markAttendance({
        studentName: form.studentName.trim(),
        subject: form.subject.trim(),
        totalClasses: Number(form.totalClasses),
        attendedClasses: Number(form.attendedClasses),
      });

      toast.success("Attendance recorded successfully!");
      setShowMarkModal(false);
      setForm({
        studentName: "",
        subject: "",
        totalClasses: "40",
        attendedClasses: "35",
      });
      fetchAttendance();
    } catch {
      toast.error("Failed to mark attendance");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this attendance record?")) return;
    try {
      await api.deleteAttendance(id);
      toast.success("Attendance entry deleted");
      fetchAttendance();
    } catch {
      toast.error("Failed to delete entry");
    }
  };

  // Calculations for overview stats
  const totalClassesSum = attendance.reduce((acc, curr) => acc + (Number(curr.totalClasses) || 0), 0);
  const totalAttendedSum = attendance.reduce((acc, curr) => acc + (Number(curr.attendedClasses) || 0), 0);
  const overallPercentage = totalClassesSum > 0 ? ((totalAttendedSum / totalClassesSum) * 100).toFixed(1) : 0;

  const eligibleSubjects = attendance.filter((a) => {
    const pct = a.totalClasses > 0 ? (a.attendedClasses / a.totalClasses) * 100 : 0;
    return pct >= 75;
  }).length;

  const filteredAttendance = attendance.filter(
    (a) =>
      a.subject?.toLowerCase().includes(search.toLowerCase()) ||
      a.studentName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="attendance-page">
      {/* Header */}
      <div className="attendance-header">
        <div>
          <span className="badge badge-primary" style={{ background: "rgba(255,255,255,0.2)", color: "#fff", marginBottom: 8 }}>
            Academic Regulations
          </span>
          <h1>Attendance & Class Eligibility</h1>
          <p>
            Monitor subject-wise attendance percentages, compliance with the mandatory 75% examination eligibility requirement, and lecture tracking.
          </p>
        </div>

        {canManage && (
          <button
            className="publish-proj-btn"
            style={{ color: "#1e3a8a" }}
            onClick={() => setShowMarkModal(true)}
          >
            ➕ Mark Student Attendance
          </button>
        )}
      </div>

      {/* Summary Stat Cards */}
      <div className="attendance-summary-cards">
        <div className="summary-card">
          <div className={`summary-icon-box ${overallPercentage >= 75 ? "green" : "red"}`}>
            📈
          </div>
          <div>
            <div className="summary-value">{overallPercentage}%</div>
            <div className="summary-label">Overall Attendance</div>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon-box blue">
            📚
          </div>
          <div>
            <div className="summary-value">{totalAttendedSum} / {totalClassesSum}</div>
            <div className="summary-label">Classes Attended</div>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon-box green">
            ✓
          </div>
          <div>
            <div className="summary-value">{eligibleSubjects} / {attendance.length}</div>
            <div className="summary-label">Eligible Subjects (≥75%)</div>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon-box amber">
            ⚠️
          </div>
          <div>
            <div className="summary-value">
              {overallPercentage >= 75 ? "Eligible" : "Attendance Shortage"}
            </div>
            <div className="summary-label">Exam Hall Ticket Status</div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <input
          type="text"
          className="search-input"
          placeholder="🔍 Search subject or student..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
          Showing {filteredAttendance.length} subject records
        </span>
      </div>

      {/* Attendance Grid */}
      {loading ? (
        <div style={{ textAlign: "center", padding: "60px", color: "var(--text-muted)" }}>
          Loading attendance records...
        </div>
      ) : filteredAttendance.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px", background: "#fff", borderRadius: "16px", border: "1px solid var(--border)" }}>
          <h3>No attendance records found</h3>
          <p style={{ color: "var(--text-muted)", marginTop: 6 }}>
            {canManage ? "Use the 'Mark Attendance' button to create new records." : "Your class attendance has not been uploaded yet."}
          </p>
        </div>
      ) : (
        <div className="attendance-grid">
          {filteredAttendance.map((item) => {
            const pct = item.totalClasses > 0 ? Number(((item.attendedClasses / item.totalClasses) * 100).toFixed(1)) : 0;
            const statusClass = pct >= 75 ? "good" : pct >= 65 ? "warning" : "danger";

            return (
              <div key={item._id} className="subject-att-card">
                <div className="subject-card-top">
                  <div>
                    <h3 className="subject-name">{item.subject}</h3>
                    <div className="student-tag">Student: {item.studentName}</div>
                  </div>

                  <div className={`percentage-badge ${statusClass}`}>
                    {pct}%
                  </div>
                </div>

                <div className="att-progress-track">
                  <div
                    className={`att-progress-fill ${statusClass}`}
                    style={{ width: `${Math.min(pct, 100)}%` }}
                  ></div>
                </div>

                <div className="att-stats-row">
                  <span>Attended: <strong>{item.attendedClasses}</strong> classes</span>
                  <span>Total: <strong>{item.totalClasses}</strong> held</span>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4 }}>
                  <span className={`att-status-pill ${statusClass}`}>
                    {pct >= 75 ? "✓ Exam Eligible" : pct >= 65 ? "⚠️ Low Attendance" : "🚨 Critical Shortage"}
                  </span>

                  {canManage && (
                    <button
                      onClick={() => handleDelete(item._id)}
                      style={{ background: "#ffe4e6", color: "#be123c", border: "none", padding: "4px 8px", borderRadius: "6px", fontSize: "0.78rem" }}
                      title="Delete Entry"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Mark Attendance Modal (Faculty & Admin) */}
      {showMarkModal && (
        <div className="modal-backdrop" onClick={() => setShowMarkModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: 6 }}>Mark Student Attendance</h2>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginBottom: 20 }}>
              Enter the student's name, subject code, total conducted classes and attended lectures.
            </p>

            <form onSubmit={handleMarkAttendance}>
              <div className="form-group">
                <label>Student Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Aman Verma"
                  value={form.studentName}
                  onChange={(e) => setForm({ ...form, studentName: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Subject Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Machine Learning"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div className="form-group">
                  <label>Total Classes Held *</label>
                  <input
                    type="number"
                    min="1"
                    value={form.totalClasses}
                    onChange={(e) => setForm({ ...form, totalClasses: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Classes Attended *</label>
                  <input
                    type="number"
                    min="0"
                    value={form.attendedClasses}
                    onChange={(e) => setForm({ ...form, attendedClasses: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  style={{ padding: "10px 18px", borderRadius: "8px", background: "var(--bg-card-subtle)" }}
                  onClick={() => setShowMarkModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: "10px 22px", borderRadius: "8px", background: "var(--primary)", color: "#fff", fontWeight: 700 }}
                >
                  Save Attendance
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Attendance;