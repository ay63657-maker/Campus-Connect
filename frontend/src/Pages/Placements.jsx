import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import api from "../Services/api";
import "./Placements.css";

function Placements() {
  const [placements, setPlacements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState("All");
  const [search, setSearch] = useState("");
  const [appliedIds, setAppliedIds] = useState([]);

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const loadPlacements = async () => {
    try {
      setLoading(true);
      const data = await api.getPlacements();
      setPlacements(data);

      // Check which placements the logged in student already applied for
      if (user?.email) {
        const studentApplied = data
          .filter((p) => p.applicants && p.applicants.some((a) => a.studentEmail?.toLowerCase() === user.email.toLowerCase()))
          .map((p) => p._id);
        setAppliedIds(studentApplied);
      }
    } catch (err) {
      toast.error("Failed to load placement opportunities");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlacements();
  }, []);

  const handleApply = async (placement) => {
    if (!user) {
      toast.warning("Please login to apply for campus placement drives");
      return;
    }

    if (appliedIds.includes(placement._id)) {
      toast.info("You have already applied for this role!");
      return;
    }

    try {
      await api.applyToPlacement(placement._id, user.name || "Student", user.email || "student@campusconnect.edu");
      setAppliedIds([...appliedIds, placement._id]);
      toast.success(`Application submitted to ${placement.company}! Our Placement Cell will reach out.`);
    } catch (err) {
      toast.error("Failed to submit application");
    }
  };

  const filteredPlacements = placements.filter((p) => {
    const matchesType = filterType === "All" || p.type === filterType;
    const matchesSearch =
      p.title?.toLowerCase().includes(search.toLowerCase()) ||
      p.company?.toLowerCase().includes(search.toLowerCase()) ||
      p.location?.toLowerCase().includes(search.toLowerCase());
    return matchesType && matchesSearch;
  });

  return (
    <div className="placements-page">
      {/* Hero Header */}
      <div className="placements-hero">
        <div>
          <span className="badge badge-cyan" style={{ background: "rgba(255,255,255,0.2)", color: "#fff", marginBottom: 8 }}>
            Training & Placement Cell
          </span>
          <h1>Career & Placement Drives</h1>
          <p>
            Explore verified campus recruitment drives, internships, and pre-placement opportunities from top technology enterprises and multinational recruiters.
          </p>
        </div>

        <div className="placements-stats-strip">
          <div className="stat-item">
            <span className="stat-val">₹18.5 L</span>
            <span className="stat-lbl">Highest CTC</span>
          </div>
          <div style={{ width: 1, background: "rgba(255,255,255,0.2)" }}></div>
          <div className="stat-item">
            <span className="stat-val">94.2%</span>
            <span className="stat-lbl">Placement Rate</span>
          </div>
          <div style={{ width: 1, background: "rgba(255,255,255,0.2)" }}></div>
          <div className="stat-item">
            <span className="stat-val">120+</span>
            <span className="stat-lbl">Recruiters</span>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="placements-toolbar">
        <div className="filter-pills">
          {["All", "Full-Time", "Internship"].map((type) => (
            <button
              key={type}
              className={`filter-pill ${filterType === type ? "active" : ""}`}
              onClick={() => setFilterType(type)}
            >
              {type === "All" ? "🏢 All Opportunities" : type === "Full-Time" ? "💼 Full-Time Roles" : "🎓 Internships"}
            </button>
          ))}
        </div>

        <input
          type="text"
          className="search-input"
          placeholder="🔍 Search company, role, or location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Grid */}
      {loading ? (
        <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--text-muted)" }}>
          Loading active placement drives...
        </div>
      ) : filteredPlacements.length === 0 ? (
        <div style={{
          textAlign: "center",
          padding: "60px 20px",
          background: "#fff",
          borderRadius: "16px",
          border: "1px solid var(--border)"
        }}>
          <h3>No recruitment drives found</h3>
          <p style={{ color: "var(--text-muted)", marginTop: 6 }}>
            Check back soon or explore other opportunities.
          </p>
        </div>
      ) : (
        <div className="placements-grid">
          {filteredPlacements.map((p) => {
            const hasApplied = appliedIds.includes(p._id);
            return (
              <div key={p._id} className="placement-card">
                <div className="card-top">
                  <div className="company-badge">
                    <div className="company-logo">
                      {p.company ? p.company.charAt(0).toUpperCase() : "C"}
                    </div>
                    <div>
                      <div className="company-name">{p.company}</div>
                      <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>📍 {p.location}</span>
                    </div>
                  </div>

                  <span className={`badge ${p.type === "Internship" ? "badge-warning" : "badge-primary"}`}>
                    {p.type || "Full-Time"}
                  </span>
                </div>

                <h3 className="job-role">{p.title}</h3>

                <div className="package-highlight">
                  💰 {p.package}
                </div>

                <div className="job-details-list">
                  <div className="job-detail-row">
                    <span>🎓</span>
                    <span><strong>Eligibility:</strong> {p.eligibility || "B.Tech / BCA / MCA (60%+)"}</span>
                  </div>
                  <div className="job-detail-row">
                    <span>📅</span>
                    <span><strong>Application Deadline:</strong> {p.lastDate}</span>
                  </div>
                  {p.description && (
                    <div className="job-detail-row" style={{ marginTop: 4 }}>
                      <span>📝</span>
                      <span>{p.description}</span>
                    </div>
                  )}
                  {p.applicants && p.applicants.length > 0 && (
                    <div className="job-detail-row" style={{ color: "var(--primary)", fontWeight: 600 }}>
                      <span>👥</span>
                      <span>{p.applicants.length} students applied from campus</span>
                    </div>
                  )}
                </div>

                <div className="placement-card-actions">
                  <button
                    className={`apply-action-btn ${hasApplied ? "applied" : ""}`}
                    onClick={() => handleApply(p)}
                  >
                    {hasApplied ? "✓ Applied via T&P Cell" : "⚡ 1-Click Apply"}
                  </button>

                  {p.applyLink && p.applyLink !== "#" && (
                    <a
                      href={p.applyLink}
                      target="_blank"
                      rel="noreferrer"
                      className="link-btn"
                      style={{ padding: "10px 14px" }}
                      title="Company Career Site"
                    >
                      Portal ↗
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Placements;