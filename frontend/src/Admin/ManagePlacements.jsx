import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import api from "../Services/api";
import "./ManagePlacements.css";

function ManagePlacements() {
  const [placements, setPlacements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingPlacement, setEditingPlacement] = useState(null);
  const [viewApplicantsModal, setViewApplicantsModal] = useState(null);

  const [form, setForm] = useState({
    title: "",
    company: "",
    location: "",
    package: "",
    lastDate: "",
    applyLink: "",
    type: "Full-Time",
    eligibility: "B.Tech / BCA / MCA (60%+)",
    description: "",
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await api.getPlacements();
      setPlacements(data);
    } catch (err) {
      toast.error("Failed to fetch placement drives");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAddModal = () => {
    setEditingPlacement(null);
    setForm({
      title: "",
      company: "",
      location: "",
      package: "",
      lastDate: "",
      applyLink: "",
      type: "Full-Time",
      eligibility: "B.Tech / BCA / MCA (60%+)",
      description: "",
    });
    setShowModal(true);
  };

  const handleEdit = (p) => {
    setEditingPlacement(p);
    setForm({
      title: p.title,
      company: p.company,
      location: p.location,
      package: p.package,
      lastDate: p.lastDate,
      applyLink: p.applyLink || "",
      type: p.type || "Full-Time",
      eligibility: p.eligibility || "",
      description: p.description || "",
    });
    setShowModal(true);
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete recruitment drive "${title}"?`)) return;
    try {
      await api.deletePlacement(id);
      toast.success("Placement drive deleted");
      loadData();
    } catch {
      toast.error("Failed to delete drive");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.company || !form.package || !form.lastDate) {
      toast.warning("Please fill required fields");
      return;
    }

    try {
      if (editingPlacement) {
        await api.updatePlacement(editingPlacement._id, form);
        toast.success("Recruitment drive updated successfully!");
      } else {
        await api.createPlacement(form);
        toast.success("New recruitment drive posted!");
      }
      setShowModal(false);
      loadData();
    } catch {
      toast.error("Failed to save placement drive");
    }
  };

  const filtered = placements.filter(
    (p) =>
      p.title?.toLowerCase().includes(search.toLowerCase()) ||
      p.company?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="manage-placements-page">
      <div className="manage-header">
        <div>
          <h1>Manage Placement Drives</h1>
          <p>Create, update and track campus recruitment drives and student applications.</p>
        </div>

        <button className="add-drive-btn" onClick={openAddModal}>
          ➕ Add Placement Drive
        </button>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <input
          type="text"
          className="search-input"
          placeholder="🔍 Search company or title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <span style={{ fontSize: "0.88rem", color: "var(--text-muted)" }}>
          Total Drives: {filtered.length}
        </span>
      </div>

      <div className="placements-table-card">
        {loading ? (
          <div style={{ padding: "40px", textAlign: "center", color: "var(--text-muted)" }}>
            Loading recruitment drives...
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: "40px", textAlign: "center", color: "var(--text-muted)" }}>
            No recruitment drives found.
          </div>
        ) : (
          <table className="placements-table">
            <thead>
              <tr>
                <th>Company & Role</th>
                <th>Package</th>
                <th>Type</th>
                <th>Location</th>
                <th>Last Date</th>
                <th>Applicants</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p._id}>
                  <td>
                    <strong>{p.company}</strong>
                    <div style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>{p.title}</div>
                  </td>
                  <td>
                    <span style={{ color: "#059669", fontWeight: 700 }}>{p.package}</span>
                  </td>
                  <td>
                    <span className={`badge ${p.type === "Internship" ? "badge-warning" : "badge-primary"}`}>
                      {p.type}
                    </span>
                  </td>
                  <td>{p.location}</td>
                  <td>{p.lastDate}</td>
                  <td>
                    <button
                      onClick={() => setViewApplicantsModal(p)}
                      style={{
                        padding: "4px 10px",
                        borderRadius: "6px",
                        background: "var(--primary-light)",
                        color: "var(--primary)",
                        fontSize: "0.78rem",
                        fontWeight: 700
                      }}
                    >
                      👥 {p.applicants ? p.applicants.length : 0} Applied
                    </button>
                  </td>
                  <td>
                    <div className="action-btns">
                      <button className="btn-icon-edit" onClick={() => handleEdit(p)}>
                        Edit
                      </button>
                      <button className="btn-icon-delete" onClick={() => handleDelete(p._id, p.company)}>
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
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: 6 }}>
              {editingPlacement ? "Edit Placement Drive" : "Add Placement Drive"}
            </h2>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginBottom: 20 }}>
              Provide the job specifications, eligibility, package, and application deadline.
            </p>

            <form onSubmit={handleSubmit}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div className="form-group">
                  <label>Company Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. Google India"
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Job Title / Role *</label>
                  <input
                    type="text"
                    placeholder="e.g. Software Engineer (L3)"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div className="form-group">
                  <label>Package / CTC *</label>
                  <input
                    type="text"
                    placeholder="e.g. ₹16.5 LPA"
                    value={form.package}
                    onChange={(e) => setForm({ ...form, package: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Role Type *</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                  >
                    <option value="Full-Time">Full-Time</option>
                    <option value="Internship">Internship</option>
                    <option value="Contract">Contract</option>
                  </select>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div className="form-group">
                  <label>Job Location *</label>
                  <input
                    type="text"
                    placeholder="e.g. Bengaluru / Hyderabad (Hybrid)"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Last Date to Apply *</label>
                  <input
                    type="date"
                    value={form.lastDate}
                    onChange={(e) => setForm({ ...form, lastDate: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Eligibility Criteria</label>
                <input
                  type="text"
                  placeholder="e.g. B.Tech CSE/IT/ECE (CGPA >= 7.0, No active backlogs)"
                  value={form.eligibility}
                  onChange={(e) => setForm({ ...form, eligibility: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>External Career Link (optional)</label>
                <input
                  type="url"
                  placeholder="https://company.com/careers"
                  value={form.applyLink}
                  onChange={(e) => setForm({ ...form, applyLink: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Job Description & Responsibilities</label>
                <textarea
                  rows="3"
                  placeholder="Brief summary of requirements..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                ></textarea>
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
                  {editingPlacement ? "Save Changes" : "Create Drive"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Applicants Modal */}
      {viewApplicantsModal && (
        <div className="modal-backdrop" onClick={() => setViewApplicantsModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2>Registered Applicants: {viewApplicantsModal.company}</h2>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginBottom: 20 }}>
              {viewApplicantsModal.title} — {viewApplicantsModal.package}
            </p>

            {(!viewApplicantsModal.applicants || viewApplicantsModal.applicants.length === 0) ? (
              <div style={{ textAlign: "center", padding: "30px", color: "var(--text-muted)" }}>
                No students have applied for this drive yet.
              </div>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "0.88rem" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--border)", background: "var(--bg-card-subtle)" }}>
                    <th style={{ padding: "10px" }}>Student Name</th>
                    <th style={{ padding: "10px" }}>Email</th>
                    <th style={{ padding: "10px" }}>Applied Date</th>
                  </tr>
                </thead>
                <tbody>
                  {viewApplicantsModal.applicants.map((a, i) => (
                    <tr key={i} style={{ borderBottom: "1px solid var(--border)" }}>
                      <td style={{ padding: "10px", fontWeight: 600 }}>{a.studentName}</td>
                      <td style={{ padding: "10px", color: "var(--text-secondary)" }}>{a.studentEmail}</td>
                      <td style={{ padding: "10px", color: "var(--text-muted)", fontSize: "0.8rem" }}>
                        {new Date(a.appliedAt || Date.now()).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            <div style={{ marginTop: "20px", display: "flex", justifyContent: "flex-end" }}>
              <button
                style={{ padding: "8px 16px", borderRadius: "8px", background: "var(--primary)", color: "#fff" }}
                onClick={() => setViewApplicantsModal(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManagePlacements;
