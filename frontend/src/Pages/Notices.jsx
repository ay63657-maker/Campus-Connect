import React, { useEffect, useState, useMemo } from "react";
import { toast } from "react-toastify";
import api from "../Services/api";
import "./Notices.css";

const NOTICE_CATEGORIES = ["All", "Examinations", "Academics", "Placements", "Events & Fests"];

function Notices() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const canManage = user?.role === "faculty" || user?.role === "admin";

  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [editingNotice, setEditingNotice] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    date: new Date().toISOString().split("T")[0],
  });

  const fetchNotices = async () => {
    try {
      setLoading(true);
      const data = await api.getNotices();
      setNotices(data);
    } catch (error) {
      console.error("Fetch Notices Error:", error);
      toast.error("Failed to load campus notices");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  const openAddModal = () => {
    setEditingNotice(null);
    setForm({
      title: "",
      description: "",
      date: new Date().toISOString().split("T")[0],
    });
    setShowModal(true);
  };

  const handleEdit = (notice) => {
    setEditingNotice(notice);
    setForm({
      title: notice.title || "",
      description: notice.description || "",
      date: notice.date ? notice.date.split("T")[0] : new Date().toISOString().split("T")[0],
    });
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;
    setShowModal(false);
    setEditingNotice(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim() || !form.date) {
      toast.warning("Please fill all fields");
      return;
    }

    try {
      setSaving(true);
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        date: form.date,
      };

      if (editingNotice) {
        await api.updateNotice(editingNotice._id, payload);
        toast.success("Notice updated successfully!");
      } else {
        await api.createNotice(payload);
        toast.success("Notice published to student bulletin!");
      }

      closeModal();
      fetchNotices();
    } catch (error) {
      console.error(error);
      toast.error("Failed to save notice");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this notice?")) return;
    try {
      setDeletingId(id);
      await api.deleteNotice(id);
      toast.success("Notice removed successfully!");
      fetchNotices();
    } catch (error) {
      toast.error("Failed to delete notice");
    } finally {
      setDeletingId(null);
    }
  };

  const detectNoticeCategory = (title, desc) => {
    const combined = `${title} ${desc}`.toLowerCase();
    if (combined.includes("exam") || combined.includes("admit") || combined.includes("timetable")) return "Examinations";
    if (combined.includes("placement") || combined.includes("drive") || combined.includes("internship") || combined.includes("package")) return "Placements";
    if (combined.includes("fest") || combined.includes("hackathon") || combined.includes("sports") || combined.includes("event")) return "Events & Fests";
    return "Academics";
  };

  const filteredNotices = useMemo(() => {
    return notices.filter((n) => {
      const cat = detectNoticeCategory(n.title, n.description);
      const matchesCategory = selectedCategory === "All" || cat === selectedCategory;

      if (!matchesCategory) return false;

      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          n.title?.toLowerCase().includes(q) ||
          n.description?.toLowerCase().includes(q) ||
          n.date?.includes(q)
        );
      }
      return true;
    });
  }, [notices, selectedCategory, search]);

  return (
    <div className="notices-page">
      {/* Hero Header */}
      <div className="notices-hero">
        <div className="notices-hero-content">
          <span className="badge badge-purple" style={{ background: "rgba(255,255,255,0.2)", color: "#fff", marginBottom: 8 }}>
            CAMPUS BULLETIN & CIRCULARS
          </span>
          <h1>Official College Notices</h1>
          <p>
            Stay synchronized with important academic timetables, end-semester examination guidelines, university circulars, and administrative directives.
          </p>
        </div>

        <div className="notices-hero-actions">
          {canManage && (
            <button className="add-notice-btn" onClick={openAddModal}>
              + Publish New Notice
            </button>
          )}
        </div>
      </div>

      {/* Toolbar & Filter Pills */}
      <div className="notices-toolbar">
        <div className="notices-search">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search circulars by title, keyword, or exam details..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button className="clear-search-btn" onClick={() => setSearch("")}>✕</button>
          )}
        </div>

        <div className="category-pills">
          {NOTICE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={`cat-pill ${selectedCategory === cat ? "active" : ""}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Notices Grid */}
      <div className="notices-content">
        {loading ? (
          <div className="notices-loading-box">
            <div className="spinner-shimmer"></div>
            <p>Loading university notices...</p>
          </div>
        ) : filteredNotices.length === 0 ? (
          <div className="notices-empty-box">
            <div className="empty-icon">📢</div>
            <h3>No Notices Found</h3>
            <p>There are no current circulars matching your active filter criteria.</p>
            {(selectedCategory !== "All" || search) && (
              <button
                className="btn-secondary"
                onClick={() => {
                  setSelectedCategory("All");
                  setSearch("");
                }}
              >
                Clear Search
              </button>
            )}
          </div>
        ) : (
          <div className="notices-cards-grid">
            {filteredNotices.map((notice) => {
              const cat = detectNoticeCategory(notice.title, notice.description);
              const badgeClass =
                cat === "Examinations"
                  ? "badge-danger"
                  : cat === "Placements"
                  ? "badge-cyan"
                  : cat === "Events & Fests"
                  ? "badge-purple"
                  : "badge-primary";

              return (
                <div key={notice._id} className="notice-card">
                  <div className="notice-card-header">
                    <span className={`badge ${badgeClass}`}>{cat}</span>
                    <span className="notice-date">
                      🗓️ {notice.date ? new Date(notice.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "Recent"}
                    </span>
                  </div>

                  <h3 className="notice-title">{notice.title}</h3>
                  <p className="notice-description">{notice.description}</p>

                  <div className="notice-card-footer">
                    <span className="bulletin-tag">Official Circular</span>

                    {canManage && (
                      <div className="notice-admin-actions">
                        <button
                          className="notice-btn-edit"
                          onClick={() => handleEdit(notice)}
                          title="Edit notice"
                        >
                          ✏️ Edit
                        </button>
                        <button
                          className="notice-btn-delete"
                          onClick={() => handleDelete(notice._id)}
                          disabled={deletingId === notice._id}
                          title="Delete notice"
                        >
                          {deletingId === notice._id ? "..." : "🗑️ Delete"}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div className="modal-content notice-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-top">
              <div>
                <span className="badge badge-purple">ADMINISTRATIVE BULLETIN</span>
                <h2>{editingNotice ? "Edit Notice" : "Publish Official Notice"}</h2>
              </div>
              <button className="reader-close-btn" onClick={closeModal}>✕</button>
            </div>

            <form onSubmit={handleSubmit} className="notice-modal-form">
              <div className="form-group">
                <label>Notice Title *</label>
                <input
                  type="text"
                  placeholder="e.g., End Semester Examination Schedule Released (Dec 2026)"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Date of Circular *</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Notice Description & Directives *</label>
                <textarea
                  rows="5"
                  placeholder="Detail instructions, reporting schedules, admit card links, or departmental directives..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  required
                />
              </div>

              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={closeModal} disabled={saving}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? "Saving..." : editingNotice ? "✓ Update Notice" : "✓ Publish Notice"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Notices;