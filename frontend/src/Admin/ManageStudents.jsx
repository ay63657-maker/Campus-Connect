import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../Services/api";
import "./ManageStudents.css";

function ManageStudents() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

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
      semester: student.semester || "",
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
      toast.error("Failed to update student");
    } finally {
      setSaving(false);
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

        <button
          className="students-back-btn"
          onClick={() => {
            window.location.href = "/admin";
          }}
        >
          ← Back to Admin
        </button>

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

                    <option value="1">
                      1st Semester
                    </option>

                    <option value="2">
                      2nd Semester
                    </option>

                    <option value="3">
                      3rd Semester
                    </option>

                    <option value="4">
                      4th Semester
                    </option>

                    <option value="5">
                      5th Semester
                    </option>

                    <option value="6">
                      6th Semester
                    </option>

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

    </div>
  );
}

export default ManageStudents;