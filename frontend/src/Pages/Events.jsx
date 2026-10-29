import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../Services/api";
import Eventcard from "../Componets/Eventcard";
import "./Events.css";

function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    date: "",
    venue: "",
  });

  const user = JSON.parse(localStorage.getItem("user") || "null");
  const canManage = user?.role === "faculty" || user?.role === "admin";

  const loadEvents = async () => {
    try {
      setLoading(true);
      const data = await api.getEvents();
      setEvents(data);
    } catch {
      toast.error("Failed to load events");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const openAddModal = () => {
    setEditingEvent(null);
    setForm({ title: "", description: "", date: "", venue: "" });
    setShowAddModal(true);
  };

  const handleEdit = (event) => {
    setEditingEvent(event);
    setForm({
      title: event.title,
      description: event.description,
      date: event.date,
      venue: event.venue,
    });
    setShowAddModal(true);
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete event "${title}"?`)) return;
    try {
      await api.deleteEvent(id);
      toast.success("Event deleted");
      loadEvents();
    } catch {
      toast.error("Failed to delete event");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.date || !form.venue) {
      toast.warning("Please fill all fields");
      return;
    }

    try {
      if (editingEvent) {
        await api.updateEvent(editingEvent._id, form);
        toast.success("Event updated successfully!");
      } else {
        await api.createEvent(form);
        toast.success("Event published to campus calendar!");
      }
      setShowAddModal(false);
      loadEvents();
    } catch {
      toast.error("Failed to save event");
    }
  };

  const filteredEvents = events.filter((ev) => {
    const matchesSearch =
      ev.title?.toLowerCase().includes(search.toLowerCase()) ||
      ev.description?.toLowerCase().includes(search.toLowerCase()) ||
      ev.venue?.toLowerCase().includes(search.toLowerCase());

    if (filterCategory === "All") return matchesSearch;
    const t = ev.title?.toLowerCase() || "";
    if (filterCategory === "Tech" && (t.includes("tech") || t.includes("bootcamp") || t.includes("ai") || t.includes("code"))) return matchesSearch;
    if (filterCategory === "Sports" && (t.includes("sport") || t.includes("olympiad") || t.includes("cricket"))) return matchesSearch;
    if (filterCategory === "Cultural" && (t.includes("fest") || t.includes("summit") || t.includes("cultural"))) return matchesSearch;
    return matchesSearch;
  });

  return (
    <div className="events-page">
      {/* Hero */}
      <div className="events-hero">
        <div>
          <span className="badge badge-purple" style={{ background: "rgba(255,255,255,0.2)", color: "#fff", marginBottom: 8 }}>
            Campus Life & Activities
          </span>
          <h1>Upcoming Events & Hackathons</h1>
          <p>
            Stay engaged with technical bootcamps, annual fests, national hackathons, guest lectures, sports tournaments, and student club activities.
          </p>
        </div>

        {canManage && (
          <button className="publish-proj-btn" style={{ color: "#4338ca" }} onClick={openAddModal}>
            ➕ Add Campus Event
          </button>
        )}
      </div>

      {/* Toolbar */}
      <div className="events-toolbar">
        <div className="filter-pills">
          {["All", "Tech", "Sports", "Cultural"].map((cat) => (
            <button
              key={cat}
              className={`filter-pill ${filterCategory === cat ? "active" : ""}`}
              onClick={() => setFilterCategory(cat)}
            >
              {cat === "All" ? "🎉 All Events" : cat === "Tech" ? "💻 Tech & Workshops" : cat === "Sports" ? "⚽ Sports Meets" : "🎭 Cultural Fests"}
            </button>
          ))}
        </div>

        <input
          type="text"
          className="search-input"
          placeholder="🔍 Search event, topic or venue..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Events Grid */}
      {loading ? (
        <div style={{ textAlign: "center", padding: "60px", color: "var(--text-muted)" }}>
          Loading events...
        </div>
      ) : filteredEvents.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px", background: "#fff", borderRadius: "16px", border: "1px solid var(--border)" }}>
          <h3>No events found</h3>
          <p style={{ color: "var(--text-muted)", marginTop: 6 }}>
            {canManage ? "Click 'Add Campus Event' to schedule a new event." : "New events will be announced shortly."}
          </p>
        </div>
      ) : (
        <div className="events-grid">
          {filteredEvents.map((event) => (
            <Eventcard
              key={event._id}
              event={event}
              onEdit={handleEdit}
              onDelete={handleDelete}
              canManage={canManage}
            />
          ))}
        </div>
      )}

      {/* Add / Edit Event Modal */}
      {showAddModal && (
        <div className="modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: 6 }}>
              {editingEvent ? "Edit Campus Event" : "Create Campus Event"}
            </h2>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginBottom: 20 }}>
              Broadcast upcoming college workshops, sports matches, or fest programs.
            </p>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Event Title *</label>
                <input
                  type="text"
                  placeholder="e.g. AI & Full Stack Bootcamp 2026"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div className="form-group">
                  <label>Event Date *</label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Venue / Location *</label>
                  <input
                    type="text"
                    placeholder="e.g. Auditorium Hall 2"
                    value={form.venue}
                    onChange={(e) => setForm({ ...form, venue: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Event Description & Agenda *</label>
                <textarea
                  rows="4"
                  placeholder="Details of speaker, schedule, prerequisites, registration fees if any..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  required
                ></textarea>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  style={{ padding: "10px 18px", borderRadius: "8px", background: "var(--bg-card-subtle)" }}
                  onClick={() => setShowAddModal(false)}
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
                  {editingEvent ? "Save Event" : "Publish Event"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Events;