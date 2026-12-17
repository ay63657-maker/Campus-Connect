import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../Services/api";
import "./Faculty.css";

function Faculty() {
  const navigate = useNavigate();
  const [faculty, setFaculty] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  // ADD MODAL STATES
  const [showAddModal, setShowAddModal] = useState(false);
  const [addForm, setAddForm] = useState({
    name: "",
    email: "",
    course: "",
    semester: "Department Faculty",
    subjects: "",
    password: "",
  });
  const [adding, setAdding] = useState(false);

  // EDIT STATES
  const [editingFaculty, setEditingFaculty] = useState(null);

  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    course: "",
    semester: "",
    subjects: "",
  });

  const [saving, setSaving] = useState(false);

  // =========================================
  // GET ALL FACULTY
  // =========================================

  const fetchFaculty = async () => {
    setLoading(true);
    try {
      const data = await api.getFaculty();
      setFaculty(data || []);
    } catch (error) {
      console.log("Faculty Error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFaculty();
  }, []);

  // =========================================
  // DELETE FACULTY
  // =========================================

  const handleDelete = async (id, name) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${name}?`
    );

    if (!confirmDelete) {
      return;
    }

    try {
      setDeletingId(id);
      await api.deleteFaculty(id);
      toast.success("Faculty deleted successfully!");
      setFaculty((previousFaculty) =>
        previousFaculty.filter((member) => member._id !== id)
      );
    } catch (error) {
      console.log("Delete Faculty Error:", error);
      toast.error("Failed to delete faculty");
    } finally {
      setDeletingId(null);
    }
  };

  // =========================================
  // OPEN EDIT MODAL
  // =========================================

  const handleEdit = (member) => {
    setEditingFaculty(member);

    setEditForm({
      name: member.name || "",
      email: member.email || "",
      course: member.course || "",
      semester: member.semester || "",
      subjects: Array.isArray(member.subjects) ? member.subjects.join(", ") : "",
    });
  };

  // =========================================
  // HANDLE EDIT INPUT
  // =========================================

  const handleEditChange = (e) => {
    const { name, value } = e.target;

    setEditForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));
  };

  // =========================================
  // UPDATE FACULTY
  // =========================================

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
      const parsedSubjects = editForm.subjects
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const payload = {
        ...editForm,
        subjects: parsedSubjects,
      };
      await api.updateFaculty(editingFaculty._id, payload);
      toast.success("Faculty updated successfully!");

      setFaculty((previousFaculty) =>
        previousFaculty.map((member) =>
          member._id === editingFaculty._id
            ? { ...member, ...payload }
            : member
        )
      );

      setEditingFaculty(null);
    } catch (error) {
      console.log("Update Faculty Error:", error);
      toast.error("Failed to update faculty");
    } finally {
      setSaving(false);
    }
  };

  // =========================================
  // CREATE FACULTY
  // =========================================

  const handleAddChange = (e) => {
    const { name, value } = e.target;
    setAddForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateFaculty = async (e) => {
    e.preventDefault();

    if (
      !addForm.name.trim() ||
      !addForm.email.trim() ||
      !addForm.course.trim() ||
      !addForm.password
    ) {
      toast.warning("Please fill all required fields");
      return;
    }

    try {
      setAdding(true);
      const parsedSubjects = addForm.subjects
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      await api.createFaculty({
        name: addForm.name.trim(),
        email: addForm.email.trim().toLowerCase(),
        course: addForm.course.trim(),
        semester: addForm.semester.trim() || "Department Faculty",
        subjects: parsedSubjects,
        password: addForm.password,
        role: "faculty",
      });

      toast.success("Faculty added successfully!");
      setShowAddModal(false);
      setAddForm({
        name: "",
        email: "",
        course: "",
        semester: "Department Faculty",
        subjects: "",
        password: "",
      });
      await fetchFaculty();
    } catch (error) {
      console.log("Add Faculty Error:", error);
      toast.error(error.message || "Failed to add faculty");
    } finally {
      setAdding(false);
    }
  };

  // =========================================
  // SEARCH
  // =========================================

  const filteredFaculty = faculty.filter((member) => {
    const searchText = search.toLowerCase();

    return (
      member.name
        ?.toLowerCase()
        .includes(searchText) ||
      member.email
        ?.toLowerCase()
        .includes(searchText) ||
      member.course
        ?.toLowerCase()
        .includes(searchText)
    );
  });

  return (
    <div className="faculty-page">

      {/* =====================================
          HEADER
      ===================================== */}

      <div className="faculty-header">

        <div>
          <span>ADMINISTRATION</span>

          <h1>Faculty Management</h1>

          <p>
            View, search and manage registered faculty members.
          </p>
        </div>

        <div className="faculty-header-actions">
          <button
            className="faculty-add-btn"
            onClick={() => setShowAddModal(true)}
          >
            ➕ Add Faculty
          </button>

          <button
            className="faculty-back-btn"
            onClick={() => navigate("/admin")}
          >
            ← Back to Admin
          </button>
        </div>

      </div>


      {/* =====================================
          SUMMARY
      ===================================== */}

      <div className="faculty-summary">

        <div className="faculty-summary-icon">
          👥
        </div>

        <div>

          <span>Total Faculty</span>

          <strong>
            {faculty.length}
          </strong>

        </div>

      </div>


      {/* =====================================
          SEARCH
      ===================================== */}

      <div className="faculty-search-box">

        <div className="faculty-search-icon">
          🔍
        </div>

        <input
          type="text"
          placeholder="Search faculty by name, email or course..."
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
        />

        {search && (
          <button
            className="faculty-clear-search"
            onClick={() => setSearch("")}
          >
            ✕
          </button>
        )}

      </div>


      {/* =====================================
          FACULTY CONTENT
      ===================================== */}

      <div className="faculty-content">

        {loading && (
          <p className="faculty-message">
            Loading faculty members...
          </p>
        )}


        {!loading &&
          faculty.length === 0 && (

            <div className="faculty-empty">

              <div>👨‍🏫</div>

              <h2>No Faculty Found</h2>

              <p>
                No faculty accounts are currently registered.
              </p>

              <button
                className="faculty-add-btn"
                style={{ marginTop: 16 }}
                onClick={() => setShowAddModal(true)}
              >
                ➕ Add Faculty
              </button>

            </div>

          )}


        {!loading &&
          faculty.length > 0 &&
          filteredFaculty.length === 0 && (

            <div className="faculty-empty">

              <div>🔍</div>

              <h2>No Matching Faculty</h2>

              <p>
                No faculty member matches your search.
              </p>

            </div>

          )}


        {!loading &&
          filteredFaculty.length > 0 && (

            <div className="faculty-grid">

              {filteredFaculty.map((member) => {

                const initial =
                  member.name
                    ?.charAt(0)
                    .toUpperCase() || "F";

                return (

                  <div
                    className="faculty-member-card"
                    key={member._id}
                  >

                    {/* CARD TOP */}

                    <div className="faculty-member-top">

                      <div className="faculty-member-avatar">
                        {initial}
                      </div>

                      <span className="faculty-role">
                        Faculty
                      </span>

                    </div>


                    {/* NAME */}

                    <h2>
                      {member.name}
                    </h2>


                    {/* EMAIL */}

                    <p className="faculty-email">
                      {member.email}
                    </p>


                    {/* DETAILS */}

                    <div className="faculty-details">

                      <div>

                        <span>Course</span>

                        <strong>
                          {member.course ||
                            "Not specified"}
                        </strong>

                      </div>


                      <div>

                        <span>Semester</span>

                        <strong>
                          {member.semester ||
                            "Not specified"}
                        </strong>

                      </div>

                      <div style={{ gridColumn: "1 / -1" }}>

                        <span>Subjects Taught</span>

                        <strong>
                          {Array.isArray(member.subjects) && member.subjects.length > 0
                            ? member.subjects.join(", ")
                            : "Not assigned"}
                        </strong>

                      </div>

                    </div>


                    {/* ACTION BUTTONS */}

                    <div className="faculty-actions">

                      <button
                        className="faculty-edit-btn"
                        onClick={() =>
                          handleEdit(member)
                        }
                      >
                        ✏️ Edit
                      </button>


                      <button
                        className="faculty-delete-btn"
                        onClick={() =>
                          handleDelete(
                            member._id,
                            member.name
                          )
                        }
                        disabled={
                          deletingId === member._id
                        }
                      >
                        {deletingId === member._id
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


      {/* =====================================
          EDIT FACULTY MODAL
      ===================================== */}

      {editingFaculty && (

        <div
          className="faculty-modal-overlay"
          onClick={() =>
            setEditingFaculty(null)
          }
        >

          <div
            className="faculty-edit-modal"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            {/* MODAL HEADER */}

            <div className="faculty-modal-header">

              <div>

                <span>
                  FACULTY MANAGEMENT
                </span>

                <h2>
                  Edit Faculty
                </h2>

                <p>
                  Update faculty account information.
                </p>

              </div>


              <button
                className="faculty-modal-close"
                onClick={() =>
                  setEditingFaculty(null)
                }
              >
                ✕
              </button>

            </div>


            {/* EDIT FORM */}

            <form
              className="faculty-edit-form"
              onSubmit={handleUpdate}
            >

              {/* NAME */}

              <div className="faculty-input-group">

                <label>
                  Full Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={editForm.name}
                  onChange={handleEditChange}
                  placeholder="Enter faculty name"
                />

              </div>


              {/* EMAIL */}

              <div className="faculty-input-group">

                <label>
                  Email Address
                </label>

                <input
                  type="email"
                  name="email"
                  value={editForm.email}
                  onChange={handleEditChange}
                  placeholder="Enter email address"
                />

              </div>


              {/* COURSE + SEMESTER */}

              <div className="faculty-form-row">

                <div className="faculty-input-group">

                  <label>
                    Course
                  </label>

                  <input
                    type="text"
                    name="course"
                    value={editForm.course}
                    onChange={handleEditChange}
                    placeholder="Enter course"
                  />

                </div>


                <div className="faculty-input-group">

                  <label>
                    Semester / Designation
                  </label>

                  <input
                    type="text"
                    name="semester"
                    list="faculty-semester-options"
                    value={editForm.semester}
                    onChange={handleEditChange}
                    placeholder="e.g. Professor, HOD, or Semester"
                  />

                </div>

              </div>

              <div className="faculty-input-group">

                <label>
                  Subjects Taught (comma-separated)
                </label>

                <input
                  type="text"
                  name="subjects"
                  value={editForm.subjects}
                  onChange={handleEditChange}
                  placeholder="e.g. Compiler Design, Operating Systems"
                />

              </div>


              {/* ACTIONS */}

              <div className="faculty-modal-actions">

                <button
                  type="button"
                  className="faculty-cancel-btn"
                  onClick={() =>
                    setEditingFaculty(null)
                  }
                >
                  Cancel
                </button>


                <button
                  type="submit"
                  className="faculty-save-btn"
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

      {/* =====================================
          ADD FACULTY MODAL
      ===================================== */}

      {showAddModal && (
        <div
          className="faculty-modal-overlay"
          onClick={() => !adding && setShowAddModal(false)}
        >
          <div
            className="faculty-edit-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="faculty-modal-header">
              <div>
                <span>FACULTY MANAGEMENT</span>
                <h2>Add New Faculty</h2>
                <p>Create a new faculty account for a department.</p>
              </div>

              <button
                type="button"
                className="faculty-modal-close"
                onClick={() => !adding && setShowAddModal(false)}
              >
                ✕
              </button>
            </div>

            <form
              className="faculty-edit-form"
              onSubmit={handleCreateFaculty}
            >
              <div className="faculty-input-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  name="name"
                  value={addForm.name}
                  onChange={handleAddChange}
                  placeholder="Enter faculty name"
                  required
                />
              </div>

              <div className="faculty-input-group">
                <label>Email Address *</label>
                <input
                  type="email"
                  name="email"
                  value={addForm.email}
                  onChange={handleAddChange}
                  placeholder="Enter faculty email"
                  required
                />
              </div>

              <div className="faculty-form-row">
                <div className="faculty-input-group">
                  <label>Department / Course *</label>
                  <input
                    type="text"
                    name="course"
                    list="faculty-course-options"
                    value={addForm.course}
                    onChange={handleAddChange}
                    placeholder="e.g. B.Tech CSE, BCA, MCA"
                    required
                  />
                </div>

                <div className="faculty-input-group">
                  <label>Designation / Semester</label>
                  <input
                    type="text"
                    name="semester"
                    list="faculty-semester-options"
                    value={addForm.semester}
                    onChange={handleAddChange}
                    placeholder="e.g. Assistant Professor"
                  />
                </div>
              </div>

              <div className="faculty-input-group">
                <label>Subjects Taught (comma-separated)</label>
                <input
                  type="text"
                  name="subjects"
                  value={addForm.subjects}
                  onChange={handleAddChange}
                  placeholder="e.g. Compiler Design, Operating Systems"
                />
              </div>

              <div className="faculty-input-group">
                <label>Temporary Password *</label>
                <input
                  type="password"
                  name="password"
                  value={addForm.password}
                  onChange={handleAddChange}
                  minLength={6}
                  placeholder="Minimum 6 characters"
                  required
                />
              </div>

              <div className="faculty-modal-actions">
                <button
                  type="button"
                  className="faculty-cancel-btn"
                  onClick={() => setShowAddModal(false)}
                  disabled={adding}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="faculty-save-btn"
                  disabled={adding}
                >
                  {adding ? "Adding..." : "➕ Add Faculty"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <datalist id="faculty-course-options">
        <option value="Computer Science & Engineering" />
        <option value="Information Technology" />
        <option value="Data Science & AI" />
        <option value="BBA" />
        <option value="BCA" />
        <option value="MBA" />
        <option value="MCA" />
        <option value="B.Tech" />
        <option value="M.Tech" />
        <option value="B.Pharm" />
        <option value="D.Pharm" />
      </datalist>

      <datalist id="faculty-semester-options">
        <option value="Professor & HOD" />
        <option value="Associate Professor" />
        <option value="Assistant Professor" />
        <option value="Department Faculty" />
        <option value="1" />
        <option value="2" />
        <option value="3" />
        <option value="4" />
        <option value="5" />
        <option value="6" />
      </datalist>

    </div>
  );
}

export default Faculty;