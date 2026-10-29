import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../Services/api";
import "./Students.css";

function Students() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterCourse, setFilterCourse] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    course: "B.Tech CSE",
    semester: "6th",
  });

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const data = await api.getStudents();
      setStudents(data);
    } catch (err) {
      toast.error("Failed to fetch students");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const openAddModal = () => {
    setEditingStudent(null);
    setForm({
      name: "",
      email: "",
      course: "B.Tech CSE",
      semester: "1st",
    });
    setShowModal(true);
  };

  const handleEdit = (student) => {
    setEditingStudent(student);
    setForm({
      name: student.name,
      email: student.email,
      course: student.course,
      semester: student.semester,
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingStudent(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.course.trim() || !form.semester.trim()) {
      toast.warning("Please fill all fields");
      return;
    }

    try {
      if (editingStudent) {
        await api.updateStudent(editingStudent._id, form);
        toast.success("Student updated successfully!");
      } else {
        await api.createStudent(form);
        toast.success("New student registered successfully!");
      }
      closeModal();
      fetchStudents();
    } catch {
      toast.error("Operation failed");
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete student account "${name}"?`)) return;
    try {
      await api.deleteStudent(id);
      toast.success("Student deleted successfully");
      fetchStudents();
    } catch {
      toast.error("Failed to delete student");
    }
  };

  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.name?.toLowerCase().includes(search.toLowerCase()) ||
      s.email?.toLowerCase().includes(search.toLowerCase());
    const matchesCourse = filterCourse === "All" || s.course?.toLowerCase().includes(filterCourse.toLowerCase());
    return matchesSearch && matchesCourse;
  });

  return (
    <div className="students-page" style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Header */}
      <div style={{
        background: "linear-gradient(135deg, #1d4ed8 0%, #3b82f6 100%)",
        color: "#fff",
        padding: "32px 36px",
        borderRadius: "var(--radius-xl)",
        boxShadow: "var(--shadow-lg)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 20
      }}>
        <div>
          <span className="badge badge-primary" style={{ background: "rgba(255,255,255,0.2)", color: "#fff", marginBottom: 8 }}>
            Academic Records
          </span>
          <h1 style={{ color: "#fff", fontSize: "1.85rem", marginBottom: 6 }}>Student Directory</h1>
          <p style={{ color: "#dbeafe", fontSize: "0.95rem", maxWidth: 600 }}>
            Directory of enrolled students across all disciplines. View courses, semesters, and manage academic accounts.
          </p>
        </div>

        <button className="publish-proj-btn" style={{ color: "#1d4ed8" }} onClick={openAddModal}>
          ➕ Register New Student
        </button>
      </div>

      {/* Toolbar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
        <div className="filter-pills">
          {["All", "B.Tech", "BCA", "MCA", "MBA"].map((c) => (
            <button
              key={c}
              className={`filter-pill ${filterCourse === c ? "active" : ""}`}
              onClick={() => setFilterCourse(c)}
            >
              {c === "All" ? "🎓 All Degrees" : c}
            </button>
          ))}
        </div>

        <input
          type="text"
          className="search-input"
          placeholder="🔍 Search student name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Students Table */}
      <div className="placements-table-card">
        {loading ? (
          <div style={{ padding: "40px", textAlign: "center", color: "var(--text-muted)" }}>
            Loading students directory...
          </div>
        ) : filteredStudents.length === 0 ? (
          <div style={{ padding: "40px", textAlign: "center", color: "var(--text-muted)" }}>
            No students found matching your criteria.
          </div>
        ) : (
          <table className="placements-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Course</th>
                <th>Semester</th>
                <th>Enrollment Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((s) => (
                <tr key={s._id}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <div className="cc-avatar">
                        {s.name ? s.name.charAt(0).toUpperCase() : "S"}
                      </div>
                      <div>
                        <strong>{s.name}</strong>
                        <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{s.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="badge badge-primary">{s.course}</span>
                  </td>
                  <td>
                    <strong>{s.semester} Sem</strong>
                  </td>
                  <td>
                    <span className="badge badge-success">Active Enrolled</span>
                  </td>
                  <td>
                    <div className="action-btns">
                      <button className="btn-icon-edit" onClick={() => handleEdit(s)}>
                        Edit
                      </button>
                      <button className="btn-icon-delete" onClick={() => handleDelete(s._id, s.name)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: 6 }}>
              {editingStudent ? "Edit Student Details" : "Register Student"}
            </h2>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginBottom: 20 }}>
              Update official degree enrollment, semester, and email credentials.
            </p>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Student Full Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Aman Verma"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Institutional Email *</label>
                <input
                  type="email"
                  placeholder="e.g. student@campusconnect.edu"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div className="form-group">
                  <label>Course / Branch *</label>
                  <input
                    type="text"
                    placeholder="e.g. B.Tech CSE"
                    value={form.course}
                    onChange={(e) => setForm({ ...form, course: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Current Semester *</label>
                  <select
                    value={form.semester}
                    onChange={(e) => setForm({ ...form, semester: e.target.value })}
                  >
                    {["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"].map((sem) => (
                      <option key={sem} value={sem}>{sem} Semester</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  style={{ padding: "10px 18px", borderRadius: "8px", background: "var(--bg-card-subtle)" }}
                  onClick={closeModal}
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
                    fontWeight: 700
                  }}
                >
                  {editingStudent ? "Save Changes" : "Register Student"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Students;