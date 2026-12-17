import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../Services/api";
import "./ManageEvents.css";

function ManageEvents() {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);

  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    date: "",
    venue: "",
  });


  // =========================================
  // GET ALL EVENTS
  // =========================================

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const data = await api.getEvents();
      setEvents(data || []);
    } catch (error) {
      console.log("Event Error:", error);
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    fetchEvents();
  }, []);


  // =========================================
  // HANDLE INPUT
  // =========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));
  };


  // =========================================
  // OPEN ADD MODAL
  // =========================================

  const openAddModal = () => {
    setEditingEvent(null);

    setForm({
      title: "",
      description: "",
      date: "",
      venue: "",
    });

    setShowModal(true);
  };


  // =========================================
  // CLOSE MODAL
  // =========================================

  const closeModal = () => {
    if (saving) {
      return;
    }

    setShowModal(false);
    setEditingEvent(null);

    setForm({
      title: "",
      description: "",
      date: "",
      venue: "",
    });
  };


  // =========================================
  // ADD EVENT
  // =========================================

  const handleAddEvent = async (e) => {
    e.preventDefault();

    if (
      !form.title.trim() ||
      !form.description.trim() ||
      !form.date ||
      !form.venue.trim()
    ) {
      toast.warning("Please fill all fields");
      return;
    }

    try {
      setSaving(true);
      await api.createEvent({
        title: form.title,
        description: form.description,
        date: form.date,
        venue: form.venue,
      });

      toast.success("Event added successfully!");
      closeModal();
      fetchEvents();
    } catch (error) {
      console.log("Add Event Error:", error);
      toast.error("Failed to add event");
    } finally {
      setSaving(false);
    }
  };


  // =========================================
  // OPEN EDIT MODAL
  // =========================================

  const handleEdit = (event) => {
    setEditingEvent(event);

    setForm({
      title: event.title || "",
      description: event.description || "",
      date: event.date || "",
      venue: event.venue || "",
    });

    setShowModal(true);
  };


  // =========================================
  // UPDATE EVENT
  // =========================================

  const handleUpdateEvent = async (e) => {
    e.preventDefault();

    if (
      !form.title.trim() ||
      !form.description.trim() ||
      !form.date ||
      !form.venue.trim()
    ) {
      toast.warning("Please fill all fields");
      return;
    }

    try {
      setSaving(true);
      await api.updateEvent(editingEvent._id, {
        title: form.title,
        description: form.description,
        date: form.date,
        venue: form.venue,
      });

      toast.success("Event updated successfully!");
      setEvents((previousEvents) =>
        previousEvents.map((event) =>
          event._id === editingEvent._id
            ? { ...event, ...form }
            : event
        )
      );

      closeModal();
    } catch (error) {
      console.log("Update Event Error:", error);
      toast.error("Failed to update event");
    } finally {
      setSaving(false);
    }
  };


  // =========================================
  // DELETE EVENT
  // =========================================

  const handleDelete = async (id, title) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${title}"?`
    );

    if (!confirmDelete) {
      return;
    }

    try {
      setDeletingId(id);
      await api.deleteEvent(id);
      toast.success("Event deleted successfully!");

      setEvents((previousEvents) =>
        previousEvents.filter((event) => event._id !== id)
      );
    } catch (error) {
      console.log("Delete Event Error:", error);
      toast.error("Failed to delete event");
    } finally {
      setDeletingId(null);
    }
  };


  // =========================================
  // SEARCH
  // =========================================

  const filteredEvents = events.filter(
    (event) => {
      const searchText =
        search.toLowerCase();

      return (
        event.title
          ?.toLowerCase()
          .includes(searchText) ||

        event.description
          ?.toLowerCase()
          .includes(searchText) ||

        event.date
          ?.toLowerCase()
          .includes(searchText) ||

        event.venue
          ?.toLowerCase()
          .includes(searchText)
      );
    }
  );


  return (
    <div className="manage-events-page">

      {/* =====================================
          HEADER
      ===================================== */}

      <div className="event-header">

        <div>

          <span>
            ADMINISTRATION
          </span>

          <h1>
            Event Management
          </h1>

          <p>
            Create, manage and organize
            campus events.
          </p>

        </div>


        <button
          className="event-back-btn"
          onClick={() => navigate("/admin")}
        >
          ← Back to Admin
        </button>

      </div>


      {/* =====================================
          TOOLBAR
      ===================================== */}

      <div className="event-toolbar">

        <div className="event-summary">

          <div className="event-summary-icon">
            📅
          </div>

          <div>

            <span>
              Total Events
            </span>

            <strong>
              {events.length}
            </strong>

          </div>

        </div>


        <button
          className="add-event-btn"
          onClick={openAddModal}
        >
          + Create Event
        </button>

      </div>


      {/* =====================================
          SEARCH
      ===================================== */}

      <div className="event-search-box">

        <span className="event-search-icon">
          🔍
        </span>

        <input
          type="text"
          placeholder="Search events by title, venue, date or description..."
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
        />

        {search && (
          <button
            className="event-clear-btn"
            onClick={() => setSearch("")}
          >
            ✕
          </button>
        )}

      </div>


      {/* =====================================
          CONTENT
      ===================================== */}

      <div className="event-content">

        {loading && (
          <div className="event-message">
            Loading events...
          </div>
        )}


        {!loading &&
          events.length === 0 && (

            <div className="event-empty">

              <div>
                📅
              </div>

              <h2>
                No Events Available
              </h2>

              <p>
                Create your first campus
                event to get started.
              </p>

              <button
                onClick={openAddModal}
              >
                + Create First Event
              </button>

            </div>
          )}


        {!loading &&
          events.length > 0 &&
          filteredEvents.length === 0 && (

            <div className="event-empty">

              <div>
                🔍
              </div>

              <h2>
                No Matching Events
              </h2>

              <p>
                Try searching with another
                keyword.
              </p>

            </div>
          )}


        {!loading &&
          filteredEvents.length > 0 && (

            <div className="event-grid">

              {filteredEvents.map(
                (event) => (

                  <div
                    className="event-card"
                    key={event._id}
                  >

                    <div className="event-card-top">

                      <div className="event-icon">
                        📅
                      </div>

                      <span className="event-status">
                        Upcoming
                      </span>

                    </div>


                    <h2>
                      {event.title}
                    </h2>


                    <p className="event-description">
                      {event.description}
                    </p>


                    <div className="event-details">

                      <div className="event-detail">

                        <span>
                          📅
                        </span>

                        <div>
                          <small>
                            Event Date
                          </small>

                          <strong>
                            {event.date}
                          </strong>
                        </div>

                      </div>


                      <div className="event-detail">

                        <span>
                          📍
                        </span>

                        <div>
                          <small>
                            Venue
                          </small>

                          <strong>
                            {event.venue}
                          </strong>
                        </div>

                      </div>

                    </div>


                    <div className="event-actions">

                      <button
                        className="event-edit-btn"
                        onClick={() =>
                          handleEdit(event)
                        }
                      >
                        ✏️ Edit
                      </button>


                      <button
                        className="event-delete-btn"
                        onClick={() =>
                          handleDelete(
                            event._id,
                            event.title
                          )
                        }
                        disabled={
                          deletingId ===
                          event._id
                        }
                      >
                        {deletingId ===
                        event._id
                          ? "Deleting..."
                          : "🗑 Delete"}
                      </button>

                    </div>

                  </div>
                )
              )}

            </div>
          )}

      </div>


      {/* =====================================
          ADD / EDIT MODAL
      ===================================== */}

      {showModal && (

        <div
          className="event-modal-overlay"
          onClick={closeModal}
        >

          <div
            className="event-modal"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            <div className="event-modal-header">

              <div>

                <span>
                  EVENT MANAGEMENT
                </span>

                <h2>
                  {editingEvent
                    ? "Edit Event"
                    : "Create Event"}
                </h2>

                <p>
                  {editingEvent
                    ? "Update event information."
                    : "Publish a new campus event."}
                </p>

              </div>


              <button
                className="event-modal-close"
                onClick={closeModal}
              >
                ✕
              </button>

            </div>


            {/* FORM */}

            <form
              className="event-form"
              onSubmit={
                editingEvent
                  ? handleUpdateEvent
                  : handleAddEvent
              }
            >

              <div className="event-input-group">

                <label>
                  Event Title
                </label>

                <input
                  type="text"
                  name="title"
                  placeholder="Enter event title"
                  value={form.title}
                  onChange={handleChange}
                />

              </div>


              <div className="event-input-group">

                <label>
                  Description
                </label>

                <textarea
                  name="description"
                  placeholder="Write event description..."
                  value={form.description}
                  onChange={handleChange}
                  rows="5"
                />

              </div>


              <div className="event-form-row">

                <div className="event-input-group">

                  <label>
                    Event Date
                  </label>

                  <input
                    type="date"
                    name="date"
                    value={form.date}
                    onChange={handleChange}
                  />

                </div>


                <div className="event-input-group">

                  <label>
                    Venue
                  </label>

                  <input
                    type="text"
                    name="venue"
                    placeholder="Enter venue"
                    value={form.venue}
                    onChange={handleChange}
                  />

                </div>

              </div>


              <div className="event-modal-actions">

                <button
                  type="button"
                  className="event-cancel-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>


                <button
                  type="submit"
                  className="event-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingEvent
                    ? "✓ Save Changes"
                    : "✓ Create Event"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  );
}

export default ManageEvents;