import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import api from "../Services/api";
import "./Complaints.css";

function Complaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("All");
  const [showSubmitForm, setShowSubmitForm] = useState(false);
  const [resolveModal, setResolveModal] = useState(null);
  const [resolveNotes, setResolveNotes] = useState("");
  const [resolveStatus, setResolveStatus] = useState("Resolved");

  const user = JSON.parse(localStorage.getItem("user") || "null");
  const isFacultyOrAdmin = user?.role === "faculty" || user?.role === "admin";

  const [form, setForm] = useState({
    subject: "",
    message: "",
    type: "Complaint",
  });

  const loadComplaints = async () => {
    try {
      setLoading(true);
      // Students see only their grievances, faculty & admin see all
      const emailFilter = user?.role === "student" ? user?.email : "";
      const data = await api.getComplaints(emailFilter);
      setComplaints(data);
    } catch {
      toast.error("Failed to load grievances");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.message.trim()) {
      toast.warning("Please enter subject and details");
      return;
    }

    try {
      await api.submitComplaint({
        studentName: user?.name || "Student",
        studentEmail: user?.email || "student@campusconnect.edu",
        subject: form.subject.trim(),
        message: form.message.trim(),
        type: form.type,
      });

      toast.success("Grievance registered with campus authorities!");
      setForm({ subject: "", message: "", type: "Complaint" });
      setShowSubmitForm(false);
      loadComplaints();
    } catch {
      toast.error("Failed to register complaint");
    }
  };

  const handleResolveSubmit = async (e) => {
    e.preventDefault();
    if (!resolveModal) return;

    try {
      await api.updateComplaintStatus(resolveModal._id, {
        status: resolveStatus,
        resolutionNotes: resolveNotes.trim(),
        resolvedBy: user?.name || "Faculty Committee",
      });

      toast.success(`Grievance marked as ${resolveStatus}`);
      setResolveModal(null);
      setResolveNotes("");
      loadComplaints();
    } catch {
      toast.error("Failed to update status");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Permanently remove this grievance?")) return;
    try {
      await api.deleteComplaint(id);
      toast.success("Complaint deleted");
      loadComplaints();
    } catch {
      toast.error("Failed to delete complaint");
    }
  };

  const filteredComplaints = complaints.filter((c) => {
    if (filterStatus === "All") return true;
    return c.status === filterStatus;
  });

  return (
    <div className="complaints-page">
      {/* Hero Header */}
      <div className="complaints-hero">
        <div>
          <span className="badge badge-purple" style={{ background: "rgba(255,255,255,0.2)", color: "#fff", marginBottom: 8 }}>
            Grievance Redressal Cell
          </span>
          <h1>Campus Complaints & Student Feedback</h1>
          <p>
            An official transparent channel for academic, infrastructural, hostel, and general student grievances. Monitored directly by faculty deans and committee chairs.
          </p>
        </div>

        {user?.role === "student" && (
          <button
            className="publish-proj-btn"
            style={{ color: "#701a75" }}
            onClick={() => setShowSubmitForm(!showSubmitForm)}
          >
            {showSubmitForm ? "✕ Cancel" : "✍️ Submit New Grievance"}
          </button>
        )}
      </div>

      {/* Student Grievance Submission Form */}
      {showSubmitForm && (
        <div className="complaint-submit-card">
          <h2>Submit Official Grievance or Feedback</h2>
          <form onSubmit={handleSubmit}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 200px", gap: "14px", marginBottom: "14px" }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label>Grievance Subject *</label>
                <input
                  type="text"
                  placeholder="e.g. Lab 3 High-Performance Workstation OS Crash"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  required
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label>Category *</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                >
                  <option value="Complaint">Academic Complaint</option>
                  <option value="Infrastructure">Infrastructure / Lab</option>
                  <option value="Hostel & Mess">Hostel & Mess</option>
                  <option value="Feedback">Constructive Feedback</option>
                  <option value="Other">Other Disciplinary</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Detailed Description of Concern *</label>
              <textarea
                rows="4"
                placeholder="Provide accurate description, location, and dates so the grievance committee can take immediate action..."
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                required
              ></textarea>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
              <button
                type="button"
                style={{ padding: "10px 18px", borderRadius: "8px", background: "var(--bg-card-subtle)" }}
                onClick={() => setShowSubmitForm(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                style={{ padding: "10px 22px", borderRadius: "8px", background: "var(--primary)", color: "#fff", fontWeight: 700 }}
              >
                Submit Grievance
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filter Tabs */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div className="filter-pills">
          {["All", "Pending", "In Progress", "Resolved"].map((st) => (
            <button
              key={st}
              className={`filter-pill ${filterStatus === st ? "active" : ""}`}
              onClick={() => setFilterStatus(st)}
            >
              {st}
            </button>
          ))}
        </div>

        <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
          {isFacultyOrAdmin ? `All Submissions: ${filteredComplaints.length}` : `My Registered Grievances: ${filteredComplaints.length}`}
        </span>
      </div>

      {/* Complaints Grid */}
      {loading ? (
        <div style={{ textAlign: "center", padding: "60px", color: "var(--text-muted)" }}>
          Loading grievances...
        </div>
      ) : filteredComplaints.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px", background: "#fff", borderRadius: "16px", border: "1px solid var(--border)" }}>
          <h3>No grievances found in this status</h3>
          <p style={{ color: "var(--text-muted)", marginTop: 6 }}>
            All reported campus matters have been reviewed or none are pending.
          </p>
        </div>
      ) : (
        <div className="complaints-grid">
          {filteredComplaints.map((c) => {
            const statusClass =
              c.status === "Resolved"
                ? "badge-success"
                : c.status === "In Progress"
                ? "badge-cyan"
                : "badge-warning";

            return (
              <div key={c._id} className="complaint-card">
                <div className="complaint-top">
                  <span className="badge badge-purple">{c.type || "Complaint"}</span>
                  <span className={`badge ${statusClass}`}>
                    {c.status || "Pending"}
                  </span>
                </div>

                <h3 className="complaint-title">{c.subject}</h3>

                <p className="complaint-desc">{c.message}</p>

                <div className="complaint-meta">
                  <span><strong>Reported by:</strong> {c.studentName}</span>
                  <span>{new Date(c.createdAt || Date.now()).toLocaleDateString()}</span>
                </div>

                {/* Resolution Notes if resolved */}
                {c.resolutionNotes && (
                  <div className="resolution-box">
                    <div className="resolution-title">
                      ✓ Resolution Remarks by {c.resolvedBy || "Faculty Desk"}:
                    </div>
                    <div className="resolution-text">{c.resolutionNotes}</div>
                  </div>
                )}

                {/* Faculty / Admin Management Action Bar */}
                {isFacultyOrAdmin && (
                  <div className="faculty-action-bar">
                    <button
                      onClick={() => {
                        setResolveModal(c);
                        setResolveStatus(c.status === "Resolved" ? "Resolved" : "In Progress");
                        setResolveNotes(c.resolutionNotes || "");
                      }}
                      style={{
                        flex: 1,
                        padding: "8px 14px",
                        borderRadius: "8px",
                        background: "var(--primary-light)",
                        color: "var(--primary)",
                        fontWeight: 700,
                        fontSize: "0.82rem"
                      }}
                    >
                      🛠️ Update Status & Resolution
                    </button>

                    <button
                      onClick={() => handleDelete(c._id)}
                      style={{
                        padding: "8px 12px",
                        borderRadius: "8px",
                        background: "#ffe4e6",
                        color: "#be123c",
                        fontSize: "0.82rem"
                      }}
                      title="Delete Entry"
                    >
                      🗑️
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Resolution Update Modal */}
      {resolveModal && (
        <div className="modal-backdrop" onClick={() => setResolveModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: 6 }}>Update Grievance Status</h2>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginBottom: 16 }}>
              Student: {resolveModal.studentName} ({resolveModal.studentEmail})
            </p>

            <div style={{ background: "var(--bg-card-subtle)", padding: "12px", borderRadius: "8px", marginBottom: "16px", fontSize: "0.9rem" }}>
              <strong>Subject:</strong> {resolveModal.subject}
            </div>

            <form onSubmit={handleResolveSubmit}>
              <div className="form-group">
                <label>Status *</label>
                <select
                  value={resolveStatus}
                  onChange={(e) => setResolveStatus(e.target.value)}
                >
                  <option value="In Progress">In Progress (Under Review)</option>
                  <option value="Resolved">Resolved (Matter Settled)</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>

              <div className="form-group">
                <label>Official Resolution Remarks / Action Taken *</label>
                <textarea
                  rows="3"
                  placeholder="Explain what resolution or maintenance was carried out..."
                  value={resolveNotes}
                  onChange={(e) => setResolveNotes(e.target.value)}
                  required
                ></textarea>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  style={{ padding: "10px 18px", borderRadius: "8px", background: "var(--bg-card-subtle)" }}
                  onClick={() => setResolveModal(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: "10px 22px", borderRadius: "8px", background: "var(--primary)", color: "#fff", fontWeight: 700 }}
                >
                  Save Resolution
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Complaints;