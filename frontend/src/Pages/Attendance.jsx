import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../Services/api";
import "./Attendance.css";

function normalizeStatus(item) {
  if (item.status === "Present" || item.status === "Absent") {
    return item.status;
  }
  const pct = item.totalClasses > 0 ? (item.attendedClasses / item.totalClasses) * 100 : 0;
  return pct >= 75 ? "Present" : "Absent";
}

function Attendance() {
  const navigate = useNavigate();
  const [attendance, setAttendance] = useState([]);
  const [students, setStudents] = useState([]);
  const [facultySubjects, setFacultySubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showMarkModal, setShowMarkModal] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("All");
  const [selectedBranch, setSelectedBranch] = useState("All");
  const [updatingId, setUpdatingId] = useState(null);

  const user = JSON.parse(localStorage.getItem("user") || "null");
  const isFaculty = user?.role === "faculty";
  const isAdmin = user?.role === "admin";
  const canManage = isFaculty || isAdmin;

  const [form, setForm] = useState({
    studentName: "",
    department: "",
    subject: "",
    status: "Present",
    totalClasses: "40",
    attendedClasses: "35",
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [facultyList, studentList] = await Promise.all([
        isFaculty ? api.getFaculty() : Promise.resolve([]),
        canManage ? api.getStudents() : Promise.resolve([]),
      ]);

      setStudents(studentList || []);

      let resolvedSubjects = Array.isArray(user?.subjects) ? user.subjects : [];
      if (isFaculty && Array.isArray(facultyList) && user?.email) {
        const matchedFaculty = facultyList.find(
          (f) => f.email?.toLowerCase() === user.email.toLowerCase()
        );
        if (matchedFaculty && Array.isArray(matchedFaculty.subjects) && matchedFaculty.subjects.length > 0) {
          resolvedSubjects = matchedFaculty.subjects;
          if (JSON.stringify(user.subjects || []) !== JSON.stringify(resolvedSubjects)) {
            localStorage.setItem("user", JSON.stringify({ ...user, subjects: resolvedSubjects }));
          }
        }
      }

      setFacultySubjects(resolvedSubjects);

      if (isFaculty && resolvedSubjects.length === 0) {
        setAttendance([]);
        return;
      }

      const filter =
        user?.role === "student"
          ? { studentName: user?.name }
          : isFaculty
          ? { subjects: resolvedSubjects }
          : {};

      const data = await api.getAttendance(filter);
      setAttendance(data || []);
    } catch {
      toast.error("Failed to fetch attendance data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Resolve department/branch from record or matching student profile
  const studentBranchMap = useMemo(() => {
    const map = {};
    students.forEach((s) => {
      if (s.name && s.course) {
        map[s.name.trim().toLowerCase()] = s.course.trim();
      }
    });
    return map;
  }, [students]);

  const enrichedAttendance = useMemo(() => {
    return attendance.map((item) => {
      const resolvedBranch =
        (item.department && item.department.trim()) ||
        studentBranchMap[item.studentName?.trim().toLowerCase()] ||
        "General";
      return {
        ...item,
        department: resolvedBranch,
        resolvedStatus: normalizeStatus(item),
      };
    });
  }, [attendance, studentBranchMap]);

  // Subject-scoped records (further filtered by selected subject pill)
  const subjectScopedRecords = useMemo(() => {
    if (selectedSubject === "All") return enrichedAttendance;
    return enrichedAttendance.filter(
      (a) => a.subject?.trim().toLowerCase() === selectedSubject.trim().toLowerCase()
    );
  }, [enrichedAttendance, selectedSubject]);

  // Branch/Department Present & Absent breakdown
  const branchSummary = useMemo(() => {
    const groups = {};
    subjectScopedRecords.forEach((item) => {
      const branch = item.department || "General";
      if (!groups[branch]) {
        groups[branch] = {
          branch,
          total: 0,
          present: 0,
          absent: 0,
          totalClasses: 0,
          attendedClasses: 0,
        };
      }
      groups[branch].total += 1;
      if (item.resolvedStatus === "Present") {
        groups[branch].present += 1;
      } else {
        groups[branch].absent += 1;
      }
      groups[branch].totalClasses += Number(item.totalClasses) || 0;
      groups[branch].attendedClasses += Number(item.attendedClasses) || 0;
    });

    return Object.values(groups).sort((a, b) => a.branch.localeCompare(b.branch));
  }, [subjectScopedRecords]);

  const availableBranches = useMemo(
    () => branchSummary.map((b) => b.branch),
    [branchSummary]
  );

  // Filtered records for cards
  const filteredAttendance = useMemo(() => {
    return subjectScopedRecords.filter((item) => {
      const matchesBranch =
        selectedBranch === "All" ||
        item.department?.toLowerCase() === selectedBranch.toLowerCase();
      const matchesSearch =
        item.subject?.toLowerCase().includes(search.toLowerCase()) ||
        item.studentName?.toLowerCase().includes(search.toLowerCase()) ||
        item.department?.toLowerCase().includes(search.toLowerCase());
      return matchesBranch && matchesSearch;
    });
  }, [subjectScopedRecords, selectedBranch, search]);

  // Overview summary stats
  const totalClassesSum = subjectScopedRecords.reduce(
    (acc, curr) => acc + (Number(curr.totalClasses) || 0),
    0
  );
  const totalAttendedSum = subjectScopedRecords.reduce(
    (acc, curr) => acc + (Number(curr.attendedClasses) || 0),
    0
  );
  const overallPercentage =
    totalClassesSum > 0 ? ((totalAttendedSum / totalClassesSum) * 100).toFixed(1) : 0;

  const presentStudentsCount = subjectScopedRecords.filter(
    (a) => a.resolvedStatus === "Present"
  ).length;
  const absentStudentsCount = subjectScopedRecords.filter(
    (a) => a.resolvedStatus === "Absent"
  ).length;

  const eligibleSubjects = subjectScopedRecords.filter((a) => {
    const pct = a.totalClasses > 0 ? (a.attendedClasses / a.totalClasses) * 100 : 0;
    return pct >= 75;
  }).length;

  const openMarkModal = () => {
    const defaultSubject =
      selectedSubject !== "All"
        ? selectedSubject
        : facultySubjects[0] || "";
    setForm({
      studentName: "",
      department: "",
      subject: defaultSubject,
      status: "Present",
      totalClasses: "40",
      attendedClasses: "35",
    });
    setShowMarkModal(true);
  };

  const handleStudentSelect = (value) => {
    const matched = students.find(
      (s) => s.name?.trim().toLowerCase() === value.trim().toLowerCase()
    );
    setForm((prev) => ({
      ...prev,
      studentName: value,
      department: matched?.course || prev.department,
    }));
  };

  const handleMarkAttendance = async (e) => {
    e.preventDefault();
    if (
      !form.studentName.trim() ||
      !form.department.trim() ||
      !form.subject.trim() ||
      form.totalClasses === "" ||
      form.attendedClasses === ""
    ) {
      toast.warning("Please fill all required fields");
      return;
    }

    if (Number(form.attendedClasses) > Number(form.totalClasses)) {
      toast.error("Attended classes cannot be greater than total classes");
      return;
    }

    try {
      await api.markAttendance({
        studentName: form.studentName.trim(),
        department: form.department.trim(),
        subject: form.subject.trim(),
        status: form.status,
        totalClasses: Number(form.totalClasses),
        attendedClasses: Number(form.attendedClasses),
        markedBy: user?.name || "",
      });

      toast.success("Attendance recorded successfully!");
      setShowMarkModal(false);
      await loadData();
    } catch {
      toast.error("Failed to mark attendance");
    }
  };

  const handleQuickMark = async (item, nextStatus) => {
    try {
      setUpdatingId(item._id);
      const nextTotal = Number(item.totalClasses || 0) + 1;
      const nextAttended =
        Number(item.attendedClasses || 0) + (nextStatus === "Present" ? 1 : 0);

      await api.updateAttendance(item._id, {
        department: item.department,
        totalClasses: nextTotal,
        attendedClasses: nextAttended,
        status: nextStatus,
        percentage:
          nextTotal > 0 ? Number(((nextAttended / nextTotal) * 100).toFixed(2)) : 0,
        markedBy: user?.name || "",
      });

      toast.success(`${item.studentName} marked ${nextStatus} for ${item.subject}`);
      await loadData();
    } catch {
      toast.error("Failed to update attendance");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this attendance record?")) return;
    try {
      await api.deleteAttendance(id);
      toast.success("Attendance entry deleted");
      await loadData();
    } catch {
      toast.error("Failed to delete entry");
    }
  };

  return (
    <div className="attendance-page">
      {/* Header */}
      <div className="attendance-header">
        <div>
          <span
            className="badge badge-primary"
            style={{ background: "rgba(255,255,255,0.2)", color: "#fff", marginBottom: 8 }}
          >
            {isFaculty ? "Faculty Subject Attendance" : "Academic Regulations"}
          </span>
          <h1>Attendance & Class Eligibility</h1>
          <p>
            {isFaculty
              ? "View and mark attendance for the subjects you teach, with branch-wise Present and Absent student counts."
              : "Monitor subject-wise attendance percentages, compliance with the mandatory 75% examination eligibility requirement, and lecture tracking."}
          </p>

          {isFaculty && facultySubjects.length > 0 && (
            <div className="faculty-taught-subjects-bar">
              <span>Your Teaching Subjects:</span>
              {facultySubjects.map((subj) => (
                <span key={subj} className="faculty-subject-chip">
                  📘 {subj}
                </span>
              ))}
            </div>
          )}
        </div>

        {canManage && (!isFaculty || facultySubjects.length > 0) && (
          <button
            className="publish-proj-btn"
            style={{ color: "#1e3a8a" }}
            onClick={openMarkModal}
          >
            ➕ Mark Student Attendance
          </button>
        )}
      </div>

      {/* Faculty with no assigned subjects warning */}
      {isFaculty && !loading && facultySubjects.length === 0 ? (
        <div className="faculty-no-subjects-box">
          <div style={{ fontSize: "2.4rem", marginBottom: 10 }}>📘</div>
          <h2>No Subjects Assigned to Your Profile</h2>
          <p>
            Aapke faculty profile me abhi koi subject assign nahi hai. Apna padhaya hua subject add karne ke liye Profile update karein ya Admin se Manage Faculty me assign karwayein.
          </p>
          <button className="faculty-profile-cta" onClick={() => navigate("/profile")}>
            ✏️ Assign My Subjects in Profile
          </button>
        </div>
      ) : (
        <>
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

            {canManage ? (
              <>
                <div className="summary-card">
                  <div className="summary-icon-box blue">👨‍🎓</div>
                  <div>
                    <div className="summary-value">{subjectScopedRecords.length}</div>
                    <div className="summary-label">Total Student Records</div>
                  </div>
                </div>

                <div className="summary-card">
                  <div className="summary-icon-box green">✓</div>
                  <div>
                    <div className="summary-value">{presentStudentsCount}</div>
                    <div className="summary-label">Present Students</div>
                  </div>
                </div>

                <div className="summary-card">
                  <div className="summary-icon-box red">✕</div>
                  <div>
                    <div className="summary-value">{absentStudentsCount}</div>
                    <div className="summary-label">Absent Students</div>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="summary-card">
                  <div className="summary-icon-box blue">📚</div>
                  <div>
                    <div className="summary-value">
                      {totalAttendedSum} / {totalClassesSum}
                    </div>
                    <div className="summary-label">Classes Attended</div>
                  </div>
                </div>

                <div className="summary-card">
                  <div className="summary-icon-box green">✓</div>
                  <div>
                    <div className="summary-value">
                      {eligibleSubjects} / {subjectScopedRecords.length}
                    </div>
                    <div className="summary-label">Eligible Subjects (≥75%)</div>
                  </div>
                </div>

                <div className="summary-card">
                  <div className="summary-icon-box amber">⚠️</div>
                  <div>
                    <div className="summary-value">
                      {overallPercentage >= 75 ? "Eligible" : "Attendance Shortage"}
                    </div>
                    <div className="summary-label">Exam Hall Ticket Status</div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Faculty Subject Filter Pills (when faculty teaches multiple subjects) */}
          {isFaculty && facultySubjects.length > 1 && (
            <div className="att-filter-row">
              <span className="att-filter-label">Filter by Subject:</span>
              <div className="filter-pills">
                <button
                  className={`filter-pill ${selectedSubject === "All" ? "active" : ""}`}
                  onClick={() => {
                    setSelectedSubject("All");
                    setSelectedBranch("All");
                  }}
                >
                  All My Subjects
                </button>
                {facultySubjects.map((subj) => (
                  <button
                    key={subj}
                    className={`filter-pill ${selectedSubject === subj ? "active" : ""}`}
                    onClick={() => {
                      setSelectedSubject(subj);
                      setSelectedBranch("All");
                    }}
                  >
                    {subj}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Department / Branch-wise Present & Absent Breakdown */}
          {canManage && branchSummary.length > 0 && (
            <div className="branch-breakdown-section">
              <div className="branch-breakdown-header">
                <div>
                  <h2>Department / Branch-wise Attendance</h2>
                  <p>
                    Click any branch to filter students below. Shows Present and Absent count per branch.
                  </p>
                </div>
                {selectedBranch !== "All" && (
                  <button
                    className="branch-reset-btn"
                    onClick={() => setSelectedBranch("All")}
                  >
                    Show All Branches
                  </button>
                )}
              </div>

              <div className="branch-summary-grid">
                {branchSummary.map((b) => {
                  const branchPct =
                    b.total > 0 ? Math.round((b.present / b.total) * 100) : 0;
                  const isActive =
                    selectedBranch.toLowerCase() === b.branch.toLowerCase();

                  return (
                    <div
                      key={b.branch}
                      className={`branch-stat-card ${isActive ? "active" : ""}`}
                      onClick={() =>
                        setSelectedBranch(isActive ? "All" : b.branch)
                      }
                    >
                      <div className="branch-card-top">
                        <div>
                          <span className="branch-kicker">DEPARTMENT / BRANCH</span>
                          <h3>{b.branch}</h3>
                        </div>
                        <span className="branch-total-pill">
                          {b.total} {b.total === 1 ? "Student" : "Students"}
                        </span>
                      </div>

                      <div className="branch-counts-row">
                        <div className="branch-count-box present">
                          <span className="count-num">{b.present}</span>
                          <span className="count-label">✓ Present</span>
                        </div>
                        <div className="branch-count-box absent">
                          <span className="count-num">{b.absent}</span>
                          <span className="count-label">✕ Absent</span>
                        </div>
                      </div>

                      <div className="att-progress-track">
                        <div
                          className={`att-progress-fill ${
                            branchPct >= 75 ? "good" : branchPct >= 50 ? "warning" : "danger"
                          }`}
                          style={{ width: `${branchPct}%` }}
                        ></div>
                      </div>
                      <div className="branch-rate-note">
                        Present Rate: <strong>{branchPct}%</strong>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Search and Branch Filter Bar */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 12,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <input
                type="text"
                className="search-input"
                placeholder="🔍 Search student, subject or branch..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {availableBranches.length > 0 && (
                <select
                  className="branch-select-filter"
                  value={selectedBranch}
                  onChange={(e) => setSelectedBranch(e.target.value)}
                >
                  <option value="All">All Branches</option>
                  {availableBranches.map((branch) => (
                    <option key={branch} value={branch}>
                      {branch}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
              Showing {filteredAttendance.length} records
            </span>
          </div>

          {/* Attendance Grid */}
          {loading ? (
            <div style={{ textAlign: "center", padding: "60px", color: "var(--text-muted)" }}>
              Loading attendance records...
            </div>
          ) : filteredAttendance.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "60px",
                background: "#fff",
                borderRadius: "16px",
                border: "1px solid var(--border)",
              }}
            >
              <h3>No attendance records found</h3>
              <p style={{ color: "var(--text-muted)", marginTop: 6 }}>
                {canManage
                  ? "Use the 'Mark Student Attendance' button to record attendance for your subject."
                  : "Your class attendance has not been uploaded yet."}
              </p>
            </div>
          ) : (
            <div className="attendance-grid">
              {filteredAttendance.map((item) => {
                const pct =
                  item.totalClasses > 0
                    ? Number(((item.attendedClasses / item.totalClasses) * 100).toFixed(1))
                    : 0;
                const statusClass = pct >= 75 ? "good" : pct >= 65 ? "warning" : "danger";
                const isPresent = item.resolvedStatus === "Present";

                return (
                  <div key={item._id} className="subject-att-card">
                    <div className="subject-card-top">
                      <div>
                        <h3 className="subject-name">{item.subject}</h3>
                        <div className="student-tag">Student: {item.studentName}</div>
                        <div className="branch-tag-row">
                          <span className="att-branch-badge">🏛️ {item.department}</span>
                          <span className={`att-presence-pill ${isPresent ? "present" : "absent"}`}>
                            {isPresent ? "✓ Present" : "✕ Absent"}
                          </span>
                        </div>
                      </div>

                      <div className={`percentage-badge ${statusClass}`}>{pct}%</div>
                    </div>

                    <div className="att-progress-track">
                      <div
                        className={`att-progress-fill ${statusClass}`}
                        style={{ width: `${Math.min(pct, 100)}%` }}
                      ></div>
                    </div>

                    <div className="att-stats-row">
                      <span>
                        Attended: <strong>{item.attendedClasses}</strong> classes
                      </span>
                      <span>
                        Total: <strong>{item.totalClasses}</strong> held
                      </span>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginTop: 4,
                        gap: 8,
                        flexWrap: "wrap",
                      }}
                    >
                      <span className={`att-status-pill ${statusClass}`}>
                        {pct >= 75
                          ? "✓ Exam Eligible"
                          : pct >= 65
                          ? "⚠️ Low Attendance"
                          : "🚨 Critical Shortage"}
                      </span>

                      {canManage && (
                        <div className="att-card-manage-actions">
                          <button
                            className="att-quick-btn present"
                            disabled={updatingId === item._id}
                            onClick={() => handleQuickMark(item, "Present")}
                            title="Mark Present (+1 class)"
                          >
                            + Present
                          </button>
                          <button
                            className="att-quick-btn absent"
                            disabled={updatingId === item._id}
                            onClick={() => handleQuickMark(item, "Absent")}
                            title="Mark Absent (+1 class)"
                          >
                            + Absent
                          </button>
                          <button
                            onClick={() => handleDelete(item._id)}
                            className="att-delete-btn"
                            title="Delete Entry"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Mark Attendance Modal (Faculty & Admin) */}
      {showMarkModal && (
        <div className="modal-backdrop" onClick={() => setShowMarkModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: 6 }}>Mark Student Attendance</h2>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginBottom: 20 }}>
              Record attendance with student branch/department, subject, and Present/Absent status.
            </p>

            <form onSubmit={handleMarkAttendance}>
              <div className="form-group">
                <label>Student Name *</label>
                <input
                  type="text"
                  list="registered-students-list"
                  placeholder="Select or enter student name (e.g. Aman Verma)"
                  value={form.studentName}
                  onChange={(e) => handleStudentSelect(e.target.value)}
                  required
                />
                <datalist id="registered-students-list">
                  {students.map((s) => (
                    <option key={s._id} value={s.name}>
                      {s.course}
                    </option>
                  ))}
                </datalist>
              </div>

              <div className="form-group">
                <label>Department / Branch *</label>
                <input
                  type="text"
                  list="branch-options-list"
                  placeholder="e.g. B.Tech CSE, B.Tech IT, BCA, MCA"
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  required
                />
                <datalist id="branch-options-list">
                  <option value="B.Tech CSE" />
                  <option value="B.Tech IT" />
                  <option value="BCA" />
                  <option value="MCA" />
                  <option value="BBA" />
                  <option value="MBA" />
                  <option value="B.Tech" />
                  <option value="M.Tech" />
                </datalist>
              </div>

              <div className="form-group">
                <label>Subject Name *</label>
                {isFaculty && facultySubjects.length > 0 ? (
                  <select
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    required
                  >
                    <option value="">Select Your Subject</option>
                    {facultySubjects.map((subj) => (
                      <option key={subj} value={subj}>
                        {subj}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    placeholder="e.g. Machine Learning"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    required
                  />
                )}
              </div>

              <div className="form-group">
                <label>Class Status *</label>
                <div className="att-status-toggle">
                  <button
                    type="button"
                    className={`att-toggle-btn present ${
                      form.status === "Present" ? "selected" : ""
                    }`}
                    onClick={() => setForm({ ...form, status: "Present" })}
                  >
                    ✓ Present
                  </button>
                  <button
                    type="button"
                    className={`att-toggle-btn absent ${
                      form.status === "Absent" ? "selected" : ""
                    }`}
                    onClick={() => setForm({ ...form, status: "Absent" })}
                  >
                    ✕ Absent
                  </button>
                </div>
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
                  style={{
                    padding: "10px 18px",
                    borderRadius: "8px",
                    background: "var(--bg-card-subtle)",
                  }}
                  onClick={() => setShowMarkModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: "10px 22px",
                    borderRadius: "8px",
                    background: "var(--primary)",
                    color: "#fff",
                    fontWeight: 700,
                  }}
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
