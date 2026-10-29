import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../Services/api";
import "./Faculty.css";

function Faculty() {
  const [faculty, setFaculty] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  // EDIT STATES
  const [editingFaculty, setEditingFaculty] = useState(null);

  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    course: "",
    semester: "",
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
      await api.updateFaculty(editingFaculty._id, editForm);
      toast.success("Faculty updated successfully!");

      setFaculty((previousFaculty) =>
        previousFaculty.map((member) =>
          member._id === editingFaculty._id
            ? { ...member, ...editForm }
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

        <button
          className="faculty-back-btn"
          onClick={() => {
            window.location.href = "/admin";
          }}
        >
          ← Back to Admin
        </button>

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
                    Semester
                  </label>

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

    </div>
  );
}

export default Faculty;