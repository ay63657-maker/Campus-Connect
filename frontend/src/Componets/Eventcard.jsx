import React, { useState } from "react";
import { toast } from "react-toastify";
import "./Eventcard.css";

function Eventcard({ event, onEdit, onDelete, canManage }) {
  const [registered, setRegistered] = useState(false);

  // Format date display
  const eventDate = new Date(event.date || Date.now());
  const day = !isNaN(eventDate.getDate()) ? eventDate.getDate() : "15";
  const month = !isNaN(eventDate.getMonth())
    ? eventDate.toLocaleString("default", { month: "short" })
    : "NOV";

  const handleRsvp = () => {
    if (registered) {
      setRegistered(false);
      toast.info("Registration cancelled");
    } else {
      setRegistered(true);
      toast.success("Successfully registered for this event! Check your email for pass.");
    }
  };

  // Determine banner category style
  const getCategoryClass = () => {
    const title = (event.title || "").toLowerCase();
    if (title.includes("tech") || title.includes("bootcamp") || title.includes("code") || title.includes("ai")) return "tech";
    if (title.includes("sport") || title.includes("olympiad") || title.includes("cricket")) return "sports";
    if (title.includes("fest") || title.includes("cultural") || title.includes("music")) return "cultural";
    return "";
  };

  return (
    <div className="cc-event-card">
      <div className={`cc-event-banner ${getCategoryClass()}`}>
        <span className="badge badge-purple" style={{ background: "rgba(255,255,255,0.25)", color: "#fff" }}>
          Campus Event
        </span>

        <div className="cc-event-date-pill">
          <div className="cc-event-date-day">{day}</div>
          <div className="cc-event-date-month">{month}</div>
        </div>
      </div>

      <div className="cc-event-body">
        <h3 className="cc-event-title">{event.title}</h3>
        <p className="cc-event-desc">{event.description}</p>

        <div className="cc-event-meta">
          <div className="cc-event-meta-item">
            <span>📍</span>
            <span>{event.venue || "Campus Auditorium"}</span>
          </div>
          <div className="cc-event-meta-item">
            <span>📅</span>
            <span>Date: {event.date}</span>
          </div>
        </div>

        <div className="cc-event-footer">
          <button
            className={`cc-rsvp-btn ${registered ? "registered" : ""}`}
            onClick={handleRsvp}
          >
            {registered ? "✓ Registered" : "🎟️ Register / RSVP"}
          </button>

          {canManage && (
            <div style={{ display: "flex", gap: "6px" }}>
              <button
                onClick={() => onEdit(event)}
                style={{ padding: "8px 12px", borderRadius: "8px", background: "#f1f5f9", fontWeight: 600, fontSize: "0.8rem" }}
                title="Edit Event"
              >
                ✏️
              </button>
              <button
                onClick={() => onDelete(event._id, event.title)}
                style={{ padding: "8px 12px", borderRadius: "8px", background: "#ffe4e6", color: "#be123c", fontWeight: 600, fontSize: "0.8rem" }}
                title="Delete Event"
              >
                🗑️
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Eventcard;
