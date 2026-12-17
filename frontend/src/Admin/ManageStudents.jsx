import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../Services/api";
import "./ManageStudents.css";

function normalizeSemesterValue(sem = "") {
  const s = String(sem).trim();
  const map = {
    "1": "1st",
    "2": "2nd",
    "3": "3rd",
    "4": "4th",
    "5": "5th",
    "6": "6th",
    "7": "7th",
    "8": "8th",
  };
  return map[s] || s;
}

function ManageStudents() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  // Add student modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [addForm, setAddForm] = useState({
    name: "",
    email: "",
    course: "",
    semester: "1st",
    password: "",
  });
  const [adding, setAdding] = useState(false);

  // Edit states
  const [editingStudent, setEditingStudent] = useState(null);
  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    course: "",
    semester: "",
  });
  const [saving, setSaving] = useState(false);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const data = await api.getStudents();
      setStudents(data || []);
    } catch (error) {
      console.log("Students Error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // =========================
  // DELETE STUDENT
  // =========================

  const handleDelete = async (id, name) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${name}?`
    );

    if (!confirmDelete) {
      return;
    }

    try {
      setDeletingId(id);
      await api.deleteStudent(id);
      toast.success("Student deleted successfully!");
      setStudents((previousStudents) =>
        previousStudents.filter((student) => student._id !== id)
      );
    } catch (error) {
      console.log("Delete Student Error:", error);
      toast.error("Failed to delete student");
    } finally {
      setDeletingId(null);
    }
  };

  // =========================
  // OPEN EDIT MODAL
  // =========================

  const handleEdit = (student) => {
    setEditingStudent(student);

    setEditForm({
      name: student.name || "",
      email: student.email || "",
      course: student.course || "",
      semester: normalizeSemesterValue(student.semester || ""),
    });
  };

  // =========================
  // HANDLE EDIT INPUT
  // =========================

  const handleEditChange = (e) => {
    const { name, value } = e.target;

    setEditForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));
  };

  // =========================
  // UPDATE STUDENT
  // =========================

  const handleUpdate = async (e) => {
    e.preventDefault();

    if (
      !editForm.name ||
      !editForm.email ||
      !editForm.course ||
      !editForm.semester
    ) {
      toast.warning("Please fill all fields");
      return;
    }

    try {
      setSaving(true);
      await api.updateStudent(editingStudent._id, editForm);
      toast.success("Student updated successfully!");

      setStudents((previousStudents) =>
        previousStudents.map((student) =>
          student._id === editingStudent._id
            ? { ...student, ...editForm }
            : student
        )
      );

      setEditingStudent(null);
    } catch (error) {
      console.log("Update Student Error:", error);
      toast.error(error.message || "Failed to update student");
    } finally {
      setSaving(false);
    }
  };

  // =========================
  // ADD STUDENT
  // =========================

  const handleAddStudent = async (e) => {
    e.preventDefault();

    if (!addForm.name.trim() || !addForm.email.trim() || !addForm.course.trim() || !addForm.semester) {
      toast.warning("Please fill all required fields");
      return;
    }

    try {
      setAdding(true);
      await api.createStudent({
        name: addForm.name.trim(),
        email: addForm.email.trim().toLowerCase(),
        course: addForm.course.trim(),
        semester: addForm.semester,
        password: addForm.password || "password123",
        role: "student",
      });
      toast.success("Student added successfully!");
      setShowAddModal(false);
      setAddForm({
        name: "",
        email: "",
        course: "",
        semester: "1st",
        password: "",
      });
      await fetchStudents();
    } catch (error) {
      console.log("Add Student Error:", error);
      toast.error(error.message || "Failed to add student");
    } finally {
      setAdding(false);
    }
  };

  // =========================
  // SEARCH
  // =========================

  const filteredStudents = students.filter((student) => {
    const searchText = search.toLowerCase();

    return (
      student.name
        ?.toLowerCase()
        .includes(searchText) ||
      student.email
        ?.toLowerCase()
        .includes(searchText) ||
      student.course
        ?.toLowerCase()
        .includes(searchText)
    );
  });

  return (
    <div className="manage-students-page">

      {/* =========================
          HEADER
      ========================= */}

      <div className="students-header">

        <div>
          <span>ADMINISTRATION</span>

          <h1>Student Management</h1>

          <p>
            View, search and manage all registered students.
          </p>
        </div>

        <div className="students-header-actions">
          <button
            className="students-add-btn"
            onClick={() => setShowAddModal(true)}
          >
            ➕ Add Student
          </button>

          <button
            className="students-back-btn"
            onClick={() => navigate("/admin")}
          >
            ← Back to Admin
          </button>
        </div>

      </div>


      {/* =========================
          SUMMARY
      ========================= */}

      <div className="students-summary">

        <div className="students-summary-icon">
          👨‍🎓
        </div>

        <div>
          <span>Total Students</span>

          <strong>
            {students.length}
          </strong>
        </div>

      </div>


      {/* =========================
          SEARCH
      ========================= */}

      <div className="students-search-box">

        <div className="students-search-icon">
          🔍
        </div>

        <input
          type="text"
          placeholder="Search students by name, email or course..."
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
        />

        {search && (
          <button
            className="students-clear-search"
            onClick={() => setSearch("")}
          >
            ✕
          </button>
        )}

      </div>


      {/* =========================
          STUDENT CONTENT
      ========================= */}

      <div className="students-content">

        {loading && (
          <p className="students-message">
            Loading students...
          </p>
        )}


        {!loading &&
          students.length === 0 && (
            <div className="students-empty">

              <div>👨‍🎓</div>

              <h2>No Students Found</h2>

              <p>
                No student accounts are currently registered.
              </p>

            </div>
          )}


        {!loading &&
          students.length > 0 &&
          filteredStudents.length === 0 && (

            <div className="students-empty">

              <div>🔍</div>

              <h2>No Matching Students</h2>

              <p>
                No student matches your search.
              </p>

            </div>
          )}


        {!loading &&
          filteredStudents.length > 0 && (

            <div className="students-grid">

              {filteredStudents.map((student) => {

                const initial =
                  student.name
                    ?.charAt(0)
                    .toUpperCase() || "S";

                return (

                  <div
                    className="manage-student-card"
                    key={student._id}
                  >

                    {/* CARD TOP */}

                    <div className="student-card-top">

                      <div className="student-avatar">
                        {initial}
                      </div>

                      <span className="student-status">
                        Active
                      </span>

                    </div>


                    {/* STUDENT NAME */}

                    <h2>
                      {student.name}
                    </h2>


                    {/* EMAIL */}

                    <p className="student-email">
                      {student.email}
                    </p>


                    {/* DETAILS */}

                    <div className="student-details">

                      <div>
                        <span>Course</span>

                        <strong>
                          {student.course ||
                            "Not specified"}
                        </strong>
                      </div>

                      <div>
                        <span>Semester</span>

                        <strong>
                          {student.semester ||
                            "Not specified"}
                        </strong>
                      </div>

                    </div>


                    {/* ACTION BUTTONS */}

                    <div className="student-actions">

                      <button
                        className="student-edit-btn"
                        onClick={() =>
                          handleEdit(student)
                        }
                      >
                        ✏️ Edit
                      </button>

                      <button
                        className="student-delete-btn"
                        onClick={() =>
                          handleDelete(
                            student._id,
                            student.name
                          )
                        }
                        disabled={
                          deletingId === student._id
                        }
                      >
                        {deletingId === student._id
                          ? "Deleting..."
                          : "🗑 Delete"}
                      </button>

                    </div>

                  </div>
                );
              })}

            </div>
          )}

      </div>


      {/* =========================
          EDIT STUDENT MODAL
      ========================= */}

      {editingStudent && (

        <div
          className="student-modal-overlay"
          onClick={() => setEditingStudent(null)}
        >

          <div
            className="student-edit-modal"
            onClick={(e) => e.stopPropagation()}
          >

            {/* MODAL HEADER */}

            <div className="student-modal-header">

              <div>
                <span>STUDENT MANAGEMENT</span>

                <h2>Edit Student</h2>

                <p>
                  Update student account information.
                </p>
              </div>

              <button
                className="student-modal-close"
                onClick={() =>
                  setEditingStudent(null)
                }
              >
                ✕
              </button>

            </div>


            {/* FORM */}

            <form
              className="student-edit-form"
              onSubmit={handleUpdate}
            >

              <div className="edit-input-group">

                <label>Full Name</label>

                <input
                  type="text"
                  name="name"
                  value={editForm.name}
                  onChange={handleEditChange}
                  placeholder="Enter student name"
                />

              </div>


              <div className="edit-input-group">

                <label>Email Address</label>

                <input
                  type="email"
                  name="email"
                  value={editForm.email}
                  onChange={handleEditChange}
                  placeholder="Enter email address"
                />

              </div>


              <div className="edit-form-row">

                <div className="edit-input-group">

                  <label>Course</label>

                  <input
                    type="text"
                    name="course"
                    value={editForm.course}
                    onChange={handleEditChange}
                    placeholder="Enter course"
                  />

                </div>


                <div className="edit-input-group">

                  <label>Semester</label>

                  <select
                    name="semester"
                    value={editForm.semester}
                    onChange={handleEditChange}
                  >
                    <option value="">
                      Select Semester
                    </option>
                    {["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"].map((sem) => (
                      <option key={sem} value={sem}>
                        {sem} Semester
                      </option>
                    ))}

                  </select>

                </div>

              </div>


              {/* FORM BUTTONS */}

              <div className="student-modal-actions">

                <button
                  type="button"
                  className="student-cancel-btn"
                  onClick={() =>
                    setEditingStudent(null)
                  }
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="student-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : "✓ Save Changes"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      {/* =========================
          ADD STUDENT MODAL
      ========================= */}

      {showAddModal && (
        <div
          className="student-modal-overlay"
          onClick={() => !adding && setShowAddModal(false)}
        >
          <div
            className="student-edit-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="student-modal-header">
              <div>
                <span>STUDENT MANAGEMENT</span>
                <h2>Add New Student</h2>
                <p>Enroll a new student account into the portal.</p>
              </div>
              <button
                type="button"
                className="student-modal-close"
                onClick={() => !adding && setShowAddModal(false)}
              >
                ✕
              </button>
            </div>

            <form className="student-edit-form" onSubmit={handleAddStudent}>
              <div className="edit-input-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  value={addForm.name}
                  onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                  placeholder="Enter student name"
                  required
                />
              </div>

              <div className="edit-input-group">
                <label>Email Address *</label>
                <input
                  type="email"
                  value={addForm.email}
                  onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
                  placeholder="Enter student email"
                  required
                />
              </div>

              <div className="edit-form-row">
                <div className="edit-input-group">
                  <label>Course / Branch *</label>
                  <input
                    type="text"
                    value={addForm.course}
                    onChange={(e) => setAddForm({ ...addForm, course: e.target.value })}
                    placeholder="e.g. B.Tech CSE, BCA, MCA"
                    required
                  />
                </div>

                <div className="edit-input-group">
                  <label>Semester *</label>
                  <select
                    value={addForm.semester}
                    onChange={(e) => setAddForm({ ...addForm, semester: e.target.value })}
                    required
                  >
                    {["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"].map((sem) => (
                      <option key={sem} value={sem}>
                        {sem} Semester
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="edit-input-group">
                <label>Temporary Password</label>
                <input
                  type="password"
                  value={addForm.password}
                  onChange={(e) => setAddForm({ ...addForm, password: e.target.value })}
                  placeholder="Default: password123"
                />
              </div>

              <div className="student-modal-actions">
                <button
                  type="button"
                  className="student-cancel-btn"
                  onClick={() => setShowAddModal(false)}
                  disabled={adding}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="student-save-btn"
                  disabled={adding}
                >
                  {adding ? "Adding..." : "➕ Add Student"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default ManageStudents;