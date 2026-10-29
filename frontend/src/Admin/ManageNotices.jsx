import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../Services/api";
import "./ManageNotices.css";

function ManageNotices() {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingNotice, setEditingNotice] = useState(null);
  const [form, setForm] = useState({
    title: "",
    description: "",
    date: "",
  });

  const fetchNotices = async () => {
    try {
      setLoading(true);
      const data = await api.getNotices();
      setNotices(data);
    } catch {
      toast.error("Failed to load notices");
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
      title: notice.title,
      description: notice.description,
      date: notice.date,
    });
    setShowModal(true);
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete notice "${title}"?`)) return;
    try {
      await api.deleteNotice(id);
      toast.success("Notice deleted");
      fetchNotices();
    } catch {
      toast.error("Failed to delete notice");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.date) {
      toast.warning("Please fill all fields");
      return;
    }

    try {
      if (editingNotice) {
        await api.updateNotice(editingNotice._id, form);
        toast.success("Notice updated!");
      } else {
        await api.createNotice(form);
        toast.success("Notice published!");
      }
      setShowModal(false);
      fetchNotices();
    } catch {
      toast.error("Operation failed");
    }
  };

  const filtered = notices.filter(
    (n) =>
      n.title?.toLowerCase().includes(search.toLowerCase()) ||
      n.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="manage-notices-page" style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{
        background: "#ffffff",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-xl)",
        padding: "24px 28px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 16
      }}>
        <div>
          <h1 style={{ fontSize: "1.6rem", margin: 0 }}>Manage Notices & Circulars</h1>
          <p style={{ color: "var(--text-muted)", fontSize: "0.88rem", marginTop: 4 }}>
            Publish official college circulars, exam dates, and notices.
          </p>
        </div>

        <button
          onClick={openAddModal}
          style={{
            background: "var(--primary)",
            color: "#fff",
            padding: "10px 20px",
            borderRadius: "var(--radius-md)",
            fontWeight: 700,
            fontSize: "0.9rem",
            display: "flex",
            alignItems: "center",
            gap: 8
          }}
        >
          ➕ Post Official Notice
        </button>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <input
          type="text"
          className="search-input"
          placeholder="🔍 Search notices..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
          Total Notices: {filtered.length}
        </span>
      </div>

      <div className="placements-table-card">
        {loading ? (
          <div style={{ padding: "40px", textAlign: "center", color: "var(--text-muted)" }}>
            Loading notices...
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: "40px", textAlign: "center", color: "var(--text-muted)" }}>
            No notices found.
          </div>
        ) : (
          <table className="placements-table">
            <thead>
              <tr>
                <th>Notice Subject</th>
                <th>Content Summary</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((n) => (
                <tr key={n._id}>
                  <td style={{ fontWeight: 700, maxWidth: 260 }}>{n.title}</td>
                  <td style={{ color: "var(--text-secondary)", maxWidth: 360, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {n.description}
                  </td>
                  <td>{n.date}</td>
                  <td>
                    <div className="action-btns">
                      <button className="btn-icon-edit" onClick={() => handleEdit(n)}>
                        Edit
                      </button>
                      <button className="btn-icon-delete" onClick={() => handleDelete(n._id, n.title)}>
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

      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: 6 }}>
              {editingNotice ? "Edit Notice" : "Broadcast New Notice"}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Title *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Date *</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Description *</label>
                <textarea
                  rows="4"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  required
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
                  style={{ padding: "10px 22px", borderRadius: "8px", background: "var(--primary)", color: "#fff", fontWeight: 700 }}
                >
                  {editingNotice ? "Update Notice" : "Broadcast Notice"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManageNotices;