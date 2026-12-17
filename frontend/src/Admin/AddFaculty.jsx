import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../Services/api";
import "./AddFaculty.css";

export default function AddFaculty() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    course: "",
    semester: "Department Faculty",
    subjects: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setIsError(false);

    if (!form.name.trim() || !form.email.trim() || !form.course.trim() || !form.password) {
      toast.warning("Please fill all required fields");
      return;
    }

    try {
      setLoading(true);

      const parsedSubjects = form.subjects
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await api.createFaculty({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        course: form.course.trim(),
        semester: form.semester.trim() || "Department Faculty",
        subjects: parsedSubjects,
        password: form.password,
        role: "faculty",
      });

      if (!res) {
        throw new Error("Faculty creation failed. Please try again.");
      }

      toast.success("Faculty account created successfully!");
      setMessage("Faculty account created successfully!");

      setForm({
        name: "",
        email: "",
        course: "",
        semester: "Department Faculty",
        subjects: "",
        password: "",
      });
    } catch (error) {
      const errMsg = error.message || "Faculty creation failed. Please try again.";
      setIsError(true);
      setMessage(errMsg);
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-faculty-page">
      <div className="add-faculty-card">
        <div className="add-faculty-top-actions">
          <button
            type="button"
            className="add-faculty-back-btn"
            onClick={() => navigate("/admin/faculty")}
          >
            ← Manage Faculty
          </button>
          <button
            type="button"
            className="add-faculty-back-btn secondary"
            onClick={() => navigate("/admin")}
          >
            Admin Console
          </button>
        </div>

        <h2>Add New Faculty</h2>
        <p>Create a faculty account for your college department.</p>

        {message && (
          <div className={`add-faculty-message ${isError ? "error" : "success"}`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label>Faculty Name</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Enter faculty name"
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Enter faculty email"
            required
          />

          <label>Department / Course</label>
          <select
            name="course"
            value={form.course}
            onChange={handleChange}
            required
          >
            <option value="">Select Department / Course</option>
            <option value="Computer Science & Engineering">Computer Science & Engineering</option>
            <option value="Information Technology">Information Technology</option>
            <option value="Data Science & AI">Data Science & AI</option>
            <option value="BBA">BBA</option>
            <option value="BCA">BCA</option>
            <option value="MBA">MBA</option>
            <option value="MCA">MCA</option>
            <option value="B.Tech">B.Tech</option>
            <option value="M.Tech">M.Tech</option>
            <option value="B.Pharm">B.Pharm</option>
            <option value="D.Pharm">D.Pharm</option>
          </select>

          <label>Designation / Semester</label>
          <input
            name="semester"
            value={form.semester}
            onChange={handleChange}
            placeholder="e.g. Assistant Professor, HOD, or Semester"
          />

          <label>Subjects Taught (comma-separated)</label>
          <input
            name="subjects"
            value={form.subjects}
            onChange={handleChange}
            placeholder="e.g. Compiler Design, Operating Systems"
          />

          <label>Temporary Password</label>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            minLength={6}
            placeholder="Create temporary password (min 6 chars)"
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="create-faculty-btn"
          >
            {loading ? "Creating..." : "Create Faculty Account"}
          </button>
        </form>
      </div>
    </div>
  );
}
