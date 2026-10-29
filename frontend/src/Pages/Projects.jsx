import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import api from "../Services/api";
import "./Projects.css";

const DOMAINS = [
  "All",
  "Artificial Intelligence",
  "Web Development",
  "Mobile Apps",
  "Blockchain",
  "IoT & Hardware",
  "Cloud & DevOps",
];

function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDomain, setSelectedDomain] = useState("All");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [form, setForm] = useState({
    title: "",
    description: "",
    domain: "Web Development",
    techStack: "",
    githubUrl: "",
    liveDemoUrl: "",
    status: "Completed",
  });

  const loadProjects = async () => {
    try {
      setLoading(true);
      const data = await api.getProjects();
      setProjects(data);
    } catch (err) {
      toast.error("Failed to load projects");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleLike = async (id) => {
    try {
      const res = await api.likeProject(id);
      setProjects((prev) =>
        prev.map((p) => (p._id === id ? { ...p, likes: res.likes || (p.likes || 0) + 1 } : p))
      );
      toast.success("Project upvoted!");
    } catch (e) {
      console.log(e);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      toast.warning("Please provide project title and description");
      return;
    }

    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        domain: form.domain,
        techStack: form.techStack
          ? form.techStack.split(",").map((s) => s.trim()).filter(Boolean)
          : [],
        githubUrl: form.githubUrl.trim(),
        liveDemoUrl: form.liveDemoUrl.trim(),
        studentName: user?.name || "Student Innovator",
        studentEmail: user?.email || "student@campusconnect.edu",
        status: form.status,
      };

      await api.createProject(payload);
      toast.success("Project published to Campus Showcase!");
      setShowModal(false);
      setForm({
        title: "",
        description: "",
        domain: "Web Development",
        techStack: "",
        githubUrl: "",
        liveDemoUrl: "",
        status: "Completed",
      });
      loadProjects();
    } catch (err) {
      toast.error("Failed to publish project");
    }
  };

  const filteredProjects = projects.filter((p) => {
    const matchesDomain = selectedDomain === "All" || p.domain === selectedDomain;
    const matchesSearch =
      p.title?.toLowerCase().includes(search.toLowerCase()) ||
      p.description?.toLowerCase().includes(search.toLowerCase()) ||
      (Array.isArray(p.techStack) && p.techStack.some((t) => t.toLowerCase().includes(search.toLowerCase()))) ||
      p.studentName?.toLowerCase().includes(search.toLowerCase());
    return matchesDomain && matchesSearch;
  });

  return (
    <div className="projects-page">
      {/* Hero Header */}
      <div className="projects-header">
        <div>
          <span className="badge badge-purple" style={{ background: "rgba(255,255,255,0.2)", color: "#fff", marginBottom: 8 }}>
            Innovation Hub
          </span>
          <h1>Student Projects Showcase</h1>
          <p>
            Explore creative capstones, hackathon innovations, open-source repositories, and collaborative engineering initiatives built by college peers.
          </p>
        </div>

        <button className="publish-proj-btn" onClick={() => setShowModal(true)}>
          🚀 Submit Your Project
        </button>
      </div>

      {/* Toolbar & Filters */}
      <div className="projects-toolbar">
        <div className="projects-filter-pills">
          {DOMAINS.map((dom) => (
            <button
              key={dom}
              className={`filter-pill ${selectedDomain === dom ? "active" : ""}`}
              onClick={() => setSelectedDomain(dom)}
            >
              {dom}
            </button>
          ))}
        </div>

        <input
          type="text"
          className="projects-search-input"
          placeholder="🔍 Search projects or tech stack..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Projects Grid */}
      {loading ? (
        <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--text-muted)" }}>
          Loading creative student projects...
        </div>
      ) : filteredProjects.length === 0 ? (
        <div style={{
          textAlign: "center",
          padding: "60px 20px",
          background: "#fff",
          borderRadius: "16px",
          border: "1px solid var(--border)"
        }}>
          <h3>No projects found</h3>
          <p style={{ color: "var(--text-muted)", marginTop: 6 }}>
            Be the first to submit a project in this category!
          </p>
        </div>
      ) : (
        <div className="projects-grid">
          {filteredProjects.map((proj) => (
            <div key={proj._id} className="project-card">
              <div className="project-top">
                <span className="badge badge-cyan">{proj.domain || "Web"}</span>
                <span className={`badge ${proj.status === "Completed" ? "badge-success" : "badge-warning"}`}>
                  {proj.status || "Ongoing"}
                </span>
              </div>

              <h3 className="project-title">{proj.title}</h3>
              <p className="project-desc">{proj.description}</p>

              {/* Tech Stack Pills */}
              <div className="project-tags">
                {Array.isArray(proj.techStack) &&
                  proj.techStack.map((tech, idx) => (
                    <span key={idx} className="project-tag">
                      #{tech}
                    </span>
                  ))}
              </div>

              {/* Author */}
              <div className="project-author">
                <div className="author-avatar">
                  {proj.studentName ? proj.studentName.charAt(0).toUpperCase() : "S"}
                </div>
                <div className="author-info">
                  <span className="author-name">{proj.studentName || "Student"}</span>
                  <span className="author-role">Project Lead</span>
                </div>
              </div>

              {/* Actions & Links */}
              <div className="project-actions">
                <button className="like-btn" onClick={() => handleLike(proj._id)}>
                  ❤️ {proj.likes || 0} Upvotes
                </button>

                <div style={{ display: "flex", gap: "8px" }}>
                  {proj.githubUrl && (
                    <a
                      href={proj.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="link-btn"
                    >
                      GitHub ↗
                    </a>
                  )}
                  {proj.liveDemoUrl && (
                    <a
                      href={proj.liveDemoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="link-btn"
                      style={{ background: "var(--primary-light)", color: "var(--primary)", borderColor: "var(--primary)" }}
                    >
                      Live Demo ↗
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Publish Project Modal */}
      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: 6 }}>Publish Your Project</h2>
            <p style={{ color: "var(--text-muted)", fontSize: "0.88rem", marginBottom: 20 }}>
              Showcase your engineering craft to faculty, recruiters, and fellow classmates.
            </p>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Project Title *</label>
                <input
                  type="text"
                  placeholder="e.g. AI Smart Campus Attendance System"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Domain / Category *</label>
                <select
                  value={form.domain}
                  onChange={(e) => setForm({ ...form, domain: e.target.value })}
                >
                  <option value="Artificial Intelligence">Artificial Intelligence</option>
                  <option value="Web Development">Web Development</option>
                  <option value="Mobile Apps">Mobile Apps</option>
                  <option value="Blockchain">Blockchain</option>
                  <option value="IoT & Hardware">IoT & Hardware</option>
                  <option value="Cloud & DevOps">Cloud & DevOps</option>
                </select>
              </div>

              <div className="form-group">
                <label>Project Overview & Features *</label>
                <textarea
                  rows="4"
                  placeholder="Explain what the project solves, key components and architecture..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  required
                ></textarea>
              </div>

              <div className="form-group">
                <label>Technologies Used (comma separated)</label>
                <input
                  type="text"
                  placeholder="e.g. React, Node.js, MongoDB, OpenCV, Tailwind"
                  value={form.techStack}
                  onChange={(e) => setForm({ ...form, techStack: e.target.value })}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div className="form-group">
                  <label>GitHub Repository URL</label>
                  <input
                    type="url"
                    placeholder="https://github.com/..."
                    value={form.githubUrl}
                    onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Live Demo URL (optional)</label>
                  <input
                    type="url"
                    placeholder="https://yourdemo.app"
                    value={form.liveDemoUrl}
                    onChange={(e) => setForm({ ...form, liveDemoUrl: e.target.value })}
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  style={{ padding: "10px 18px", borderRadius: "8px", background: "var(--bg-card-subtle)" }}
                  onClick={() => setShowModal(false)}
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
                  Publish Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Projects;
