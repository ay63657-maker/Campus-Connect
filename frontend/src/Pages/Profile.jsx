import React, { useState } from "react";
import { toast } from "react-toastify";
import api from "../Services/api";
import "./Profile.css";

function Profile() {
  const storedUser = JSON.parse(localStorage.getItem("user") || "null");

  const [user, setUser] = useState(storedUser);
  const [editing, setEditing] = useState(false);

  const [name, setName] = useState(storedUser?.name || "");
  const [course, setCourse] = useState(storedUser?.course || "");
  const [semester, setSemester] = useState(storedUser?.semester || "");
  const [subjectsText, setSubjectsText] = useState(
    Array.isArray(storedUser?.subjects) ? storedUser.subjects.join(", ") : ""
  );

  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!name.trim() || !course.trim() || !semester.trim()) {
      toast.warning("Please fill all fields");
      return;
    }

    const parsedSubjects = subjectsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      await api.updateProfile({
        email: user.email,
        name: name.trim(),
        course: course.trim(),
        semester: semester.trim(),
        subjects: user?.role === "faculty" ? parsedSubjects : user?.subjects || [],
        role: user.role,
      });

      const updated = {
        ...user,
        name: name.trim(),
        course: course.trim(),
        semester: semester.trim(),
        subjects: user?.role === "faculty" ? parsedSubjects : user?.subjects || [],
      };

      localStorage.setItem("user", JSON.stringify(updated));
      setUser(updated);
      setEditing(false);
      toast.success("Profile updated successfully!");
    } catch (error) {
      console.log("Profile Update Error:", error);
      toast.error("Profile update failed");
    }
  };

  const avatarChar = user?.name ? user.name.charAt(0).toUpperCase() : "U";

  return (
    <div className="profile-page" style={{ maxWidth: 800, margin: "0 auto", padding: "20px 0" }}>
      <div className="profile-card" style={{
        background: "#ffffff",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-xl)",
        padding: "36px",
        boxShadow: "var(--shadow-md)"
      }}>
        {/* Profile Avatar Header */}
        <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 28, borderBottom: "1px solid var(--border)", paddingBottom: 24 }}>
          <div
            className={`cc-avatar ${user?.role || ""}`}
            style={{ width: "72px", height: "72px", fontSize: "2rem", boxShadow: "var(--shadow-md)" }}
          >
            {avatarChar}
          </div>

          <div>
            <h1 style={{ fontSize: "1.75rem", margin: 0 }}>{user?.name || "Campus Member"}</h1>
            <div style={{ display: "flex", gap: "8px", alignItems: "center", marginTop: "6px" }}>
              <span className={`badge ${user?.role === "admin" ? "badge-warning" : user?.role === "faculty" ? "badge-success" : "badge-primary"}`}>
                {user?.role || "student"}
              </span>
              <span style={{ fontSize: "0.88rem", color: "var(--text-muted)" }}>
                {user?.email}
              </span>
            </div>
          </div>
        </div>

        {!editing ? (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "28px" }}>
              <div style={{ background: "var(--bg-card-subtle)", padding: "16px", borderRadius: "var(--radius-md)" }}>
                <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>Full Name</span>
                <div style={{ fontSize: "1rem", fontWeight: 700, color: "var(--text-primary)", marginTop: 4 }}>
                  {user?.name}
                </div>
              </div>

              <div style={{ background: "var(--bg-card-subtle)", padding: "16px", borderRadius: "var(--radius-md)" }}>
                <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>Email Address</span>
                <div style={{ fontSize: "1rem", fontWeight: 700, color: "var(--text-primary)", marginTop: 4 }}>
                  {user?.email}
                </div>
              </div>

              <div style={{ background: "var(--bg-card-subtle)", padding: "16px", borderRadius: "var(--radius-md)" }}>
                <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>
                  {user?.role === "faculty" ? "Department" : "Course / Discipline"}
                </span>
                <div style={{ fontSize: "1rem", fontWeight: 700, color: "var(--text-primary)", marginTop: 4 }}>
                  {user?.course}
                </div>
              </div>

              <div style={{ background: "var(--bg-card-subtle)", padding: "16px", borderRadius: "var(--radius-md)" }}>
                <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>
                  {user?.role === "faculty" ? "Designation" : "Current Semester"}
                </span>
                <div style={{ fontSize: "1rem", fontWeight: 700, color: "var(--text-primary)", marginTop: 4 }}>
                  {user?.semester}
                </div>
              </div>

              {user?.role === "faculty" && (
                <div style={{ gridColumn: "1 / -1", background: "var(--bg-card-subtle)", padding: "16px", borderRadius: "var(--radius-md)" }}>
                  <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>
                    Subjects Taught
                  </span>
                  <div style={{ fontSize: "1rem", fontWeight: 700, color: "var(--text-primary)", marginTop: 4 }}>
                    {Array.isArray(user?.subjects) && user.subjects.length > 0
                      ? user.subjects.join(", ")
                      : "Not assigned yet"}
                  </div>
                </div>
              )}
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button
                onClick={() => setEditing(true)}
                style={{
                  padding: "10px 24px",
                  borderRadius: "var(--radius-md)",
                  background: "var(--primary)",
                  color: "#ffffff",
                  fontWeight: 700,
                  fontSize: "0.9rem"
                }}
              >
                ✏️ Edit Profile Details
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleUpdate}>
            <div className="form-group">
              <label>Full Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Course / Department *</label>
              <input
                type="text"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Semester / Designation *</label>
              <input
                type="text"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                required
              />
            </div>

            {user?.role === "faculty" && (
              <div className="form-group">
                <label>Subjects Taught (comma-separated)</label>
                <input
                  type="text"
                  placeholder="e.g. Compiler Design, Operating Systems"
                  value={subjectsText}
                  onChange={(e) => setSubjectsText(e.target.value)}
                />
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px", marginTop: "24px" }}>
              <button
                type="button"
                style={{ padding: "10px 18px", borderRadius: "8px", background: "var(--bg-card-subtle)" }}
                onClick={() => setEditing(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                style={{ padding: "10px 24px", borderRadius: "8px", background: "var(--primary)", color: "#fff", fontWeight: 700 }}
              >
                💾 Save Changes
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default Profile;