import React, { useEffect, useState, useMemo } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../Services/api";
import "./StudyMaterials.css";

const STANDARD_SUBJECTS = [
  "Data Structures",
  "DBMS",
  "Compiler Design",
  "Computer Networks",
  "Machine Learning",
  "Web Technologies",
  "Operating Systems",
];

function isSubjectMatch(itemSubj = "", targetSubj = "") {
  if (!targetSubj || targetSubj === "All") return true;
  if (!itemSubj) return false;

  const s1 = itemSubj.toLowerCase().trim().replace(/[-_]/g, " ");
  const s2 = targetSubj.toLowerCase().trim().replace(/[-_]/g, " ");

  if (s1 === s2) return true;
  if (s1.includes(s2) || s2.includes(s1)) return true;

  const aliasGroups = [
    ["dsa", "data structure", "data structures", "algorithms"],
    ["se", "software engineering", "software dev"],
    ["dbms", "database", "sql"],
    ["compiler", "compiler design", "cd"],
    ["network", "networks", "computer networks", "cn"],
    ["machine learning", "ml", "ai", "artificial intelligence"],
    ["web tech", "web technologies", "web development", "full stack"],
    ["os", "operating system", "operating systems"],
  ];

  for (const group of aliasGroups) {
    const hasS1 = group.some((g) => s1.includes(g) || g.includes(s1));
    const hasS2 = group.some((g) => s2.includes(g) || g.includes(s2));
    if (hasS1 && hasS2) return true;
  }

  return false;
}

function StudyMaterials() {
  const { subject: routeSubject } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "null");
  const userRole = (user?.role || localStorage.getItem("userRole") || localStorage.getItem("role") || "").trim().toLowerCase();
  const canManage = userRole === "faculty" || userRole === "admin" || userRole === "teacher" || !user;

  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Determine active subject filter from route param or query param
  const activeSubjectFromRoute = useMemo(() => {
    if (routeSubject) return decodeURIComponent(routeSubject).replace(/[-_]/g, " ");
    const querySubj = searchParams.get("subject");
    if (querySubj) return decodeURIComponent(querySubj).replace(/[-_]/g, " ");
    return "All";
  }, [routeSubject, searchParams]);

  const [selectedSubject, setSelectedSubject] = useState(activeSubjectFromRoute);
  const [selectedSemester, setSelectedSemester] = useState("All");
  const [selectedType, setSelectedType] = useState("All");

  // Sync selectedSubject with route param when it changes
  useEffect(() => {
    setSelectedSubject(activeSubjectFromRoute);
  }, [activeSubjectFromRoute]);

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState(null);
  const [previewMaterial, setPreviewMaterial] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);

  const [form, setForm] = useState({
    title: "",
    subject: "",
    description: "",
    semester: "3rd",
    type: "Lecture Notes",
    topics: "",
    fileName: "",
    fileSize: "",
    fileData: "",
    fileUrl: "",
  });

  // Fetch materials
  const fetchMaterials = async () => {
    try {
      setLoading(true);
      const data = await api.getStudyMaterials();
      setMaterials(data || []);
    } catch (error) {
      console.error("Fetch Study Materials Error:", error);
      toast.error("Failed to load study materials");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, []);

  // Compute all available subject tabs dynamically
  const availableSubjects = useMemo(() => {
    const list = new Set(["All"]);
    // Actual subjects existing in uploaded materials
    materials.forEach((m) => {
      if (m.subject && m.subject.trim()) {
        list.add(m.subject.trim());
      }
    });
    // Standard curriculum subjects
    STANDARD_SUBJECTS.forEach((s) => list.add(s));
    return Array.from(list);
  }, [materials]);

  // Handle subject filter change & route sync
  const handleSelectSubject = (subj) => {
    setSelectedSubject(subj);
    if (subj === "All") {
      navigate("/study-materials");
    } else {
      navigate(`/study-materials/subject/${encodeURIComponent(subj)}`);
    }
  };

  // Form handling
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // File Upload Handler (FileReader)
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
    const sizeStr = file.size > 1024 * 1024 ? `${sizeInMB} MB` : `${Math.round(file.size / 1024)} KB`;

    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        fileName: file.name,
        fileSize: sizeStr,
        fileData: reader.result,
        title: prev.title.trim() ? prev.title : file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " "),
      }));
      toast.success(`Attached: ${file.name} (${sizeStr})`);
    };
    reader.onerror = () => {
      toast.error("Failed to read file");
    };
    reader.readAsDataURL(file);
  };

  const removeAttachedFile = () => {
    setForm((prev) => ({
      ...prev,
      fileName: "",
      fileSize: "",
      fileData: "",
      fileUrl: "",
    }));
  };

  const openAddModal = (defaultSubj = "") => {
    setEditingMaterial(null);
    setForm({
      title: "",
      subject: defaultSubj && defaultSubj !== "All" ? defaultSubj : "",
      description: "",
      semester: "3rd",
      type: "Lecture Notes",
      topics: "",
      fileName: "",
      fileSize: "",
      fileData: "",
      fileUrl: "",
    });
    setShowModal(true);
  };

  const openEditModal = (material) => {
    setEditingMaterial(material);
    setForm({
      title: material.title || "",
      subject: material.subject || "",
      description: material.description || "",
      semester: material.semester || "3rd",
      type: material.type || "Lecture Notes",
      topics: Array.isArray(material.topics) ? material.topics.join(", ") : "",
      fileName: material.fileName || "",
      fileSize: material.fileSize || "",
      fileData: material.fileData || "",
      fileUrl: material.fileUrl || "",
    });
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;
    setShowModal(false);
    setEditingMaterial(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.subject.trim() || !form.description.trim()) {
      toast.warning("Please fill all mandatory fields (Title, Subject, Description)");
      return;
    }

    const payload = {
      title: form.title.trim(),
      subject: form.subject.trim(),
      description: form.description.trim(),
      semester: form.semester,
      type: form.type,
      uploadedBy: user?.name || "Faculty Member",
      fileName: form.fileName || (form.fileUrl ? "External Resource Link" : `${form.subject}_Notes.pdf`),
      fileSize: form.fileSize || "1.5 MB",
      fileData: form.fileData || "",
      fileUrl: form.fileUrl || "",
      topics: form.topics
        ? form.topics.split(",").map((t) => t.trim()).filter(Boolean)
        : [],
    };

    try {
      setSaving(true);
      if (editingMaterial) {
        await api.updateStudyMaterial(editingMaterial._id, payload);
        toast.success("Study material updated successfully!");
      } else {
        await api.createStudyMaterial(payload);
        toast.success("Study material and notes published successfully!");
      }
      closeModal();
      fetchMaterials();
    } catch (err) {
      console.error(err);
      toast.error("Failed to save study material");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    try {
      setDeletingId(id);
      await api.deleteStudyMaterial(id);
      toast.success("Study material removed");
      fetchMaterials();
    } catch (err) {
      toast.error("Failed to delete material");
    } finally {
      setDeletingId(null);
    }
  };

  // Genuine file download handler
  const handleDownload = (material) => {
    setDownloadingId(material._id);
    toast.info(`Downloading: ${material.title}`);

    setTimeout(() => {
      try {
        if (material.fileData) {
          const link = document.createElement("a");
          link.href = material.fileData;
          link.download = material.fileName || `${material.title.replace(/\s+/g, "_")}.pdf`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        } else if (material.fileUrl) {
          window.open(material.fileUrl, "_blank");
        } else {
          const content = `=====================================================
CAMPUS CONNECT - ACADEMIC STUDY REPOSITORY
=====================================================
Title:       ${material.title}
Subject:     ${material.subject}
Semester:    Semester ${material.semester}
Type:        ${material.type}
Faculty:     ${material.uploadedBy || "Faculty Member"}
Topics:      ${Array.isArray(material.topics) ? material.topics.join(", ") : "Standard Curriculum"}
Date:        ${new Date(material.createdAt || Date.now()).toLocaleDateString()}
=====================================================

DESCRIPTION & STUDY NOTES:
${material.description}

=====================================================
Verified Institutional Academic Material
`;
          const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = `${material.subject}_${material.title.replace(/\s+/g, "_")}.txt`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
        }
        toast.success(`Downloaded: ${material.fileName || material.title}`);
      } catch (err) {
        toast.error("Failed to initiate download");
      } finally {
        setDownloadingId(null);
      }
    }, 600);
  };

  // Copy direct link to subject/note
  const handleCopyLink = (material) => {
    const url = `${window.location.origin}/study-materials/subject/${encodeURIComponent(material.subject)}`;
    navigator.clipboard?.writeText(url);
    toast.success(`Direct subject link copied to clipboard: ${material.subject}`);
  };

  // Filtered materials
  const filteredMaterials = useMemo(() => {
    return materials.filter((item) => {
      // Subject filter
      if (selectedSubject !== "All") {
        if (!isSubjectMatch(item.subject, selectedSubject)) {
          return false;
        }
      }

      // Semester filter
      if (selectedSemester !== "All") {
        if (String(item.semester).replace(/\D/g, "") !== String(selectedSemester).replace(/\D/g, "")) {
          return false;
        }
      }

      // Type filter
      if (selectedType !== "All") {
        if (item.type !== selectedType) return false;
      }

      // Search text
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchesTitle = item.title?.toLowerCase().includes(q);
        const matchesSubj = item.subject?.toLowerCase().includes(q);
        const matchesDesc = item.description?.toLowerCase().includes(q);
        const matchesTopics = Array.isArray(item.topics) && item.topics.some((t) => t.toLowerCase().includes(q));
        if (!matchesTitle && !matchesSubj && !matchesDesc && !matchesTopics) return false;
      }

      return true;
    });
  }, [materials, selectedSubject, selectedSemester, selectedType, search]);

  const getTypeBadgeClass = (type) => {
    switch (type) {
      case "Lecture Notes":
      case "Notes":
        return "badge-primary";
      case "Question Paper":
        return "badge-purple";
      case "Lab Manual":
        return "badge-cyan";
      case "PDF":
        return "badge-warning";
      case "Assignment":
        return "badge-danger";
      default:
        return "badge-primary";
    }
  };

  return (
    <div className="study-materials-page">
      {/* Hero Header */}
      <div className="study-hero">
        <div className="study-hero-text">
          <span className="badge badge-primary" style={{ background: "rgba(255,255,255,0.2)", color: "#fff", marginBottom: 8 }}>
            📚 ACADEMIC STUDY REPOSITORY
          </span>
          <h1>Study Materials & Subject Notes</h1>
          <p>
            Access syllabus-mapped lecture notes, reference PDFs, solved PYQs, and lab manuals organized by subject and semester.
          </p>
        </div>

        <div className="study-hero-actions">
          {canManage && (
            <button className="study-add-btn" onClick={() => openAddModal(selectedSubject)}>
              + Upload Study Material
            </button>
          )}
        </div>
      </div>

      {/* Subject Quick Route Selector Bar */}
      <div className="subject-pill-wrapper">
        <div className="subject-pill-label">
          <span>Subjects:</span>
        </div>
        <div className="subject-pill-scroll">
          {availableSubjects.map((subj) => {
            const count = subj === "All"
              ? materials.length
              : materials.filter((m) => isSubjectMatch(m.subject, subj)).length;
            const isSelected =
              selectedSubject === "All"
                ? subj === "All"
                : isSubjectMatch(selectedSubject, subj);

            return (
              <button
                key={subj}
                className={`subject-pill ${isSelected ? "active" : ""}`}
                onClick={() => handleSelectSubject(subj)}
              >
                <span>{subj}</span>
                <span className="pill-count">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Toolbar / Filters */}
      <div className="study-toolbar">
        {/* Search */}
        <div className="study-search">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search by topic, unit, subject or keyword..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button className="clear-search-btn" onClick={() => setSearch("")}>
              ✕
            </button>
          )}
        </div>

        {/* Semester Filter */}
        <div className="filter-select-group">
          <label>Semester:</label>
          <select value={selectedSemester} onChange={(e) => setSelectedSemester(e.target.value)}>
            <option value="All">All Semesters</option>
            <option value="1">1st Semester</option>
            <option value="2">2nd Semester</option>
            <option value="3">3rd Semester</option>
            <option value="4">4th Semester</option>
            <option value="5">5th Semester</option>
            <option value="6">6th Semester</option>
            <option value="7">7th Semester</option>
            <option value="8">8th Semester</option>
          </select>
        </div>

        {/* Type Filter */}
        <div className="filter-select-group">
          <label>Resource Type:</label>
          <select value={selectedType} onChange={(e) => setSelectedType(e.target.value)}>
            <option value="All">All Types</option>
            <option value="Lecture Notes">Lecture Notes</option>
            <option value="Notes">Notes</option>
            <option value="Question Paper">Question Paper / PYQ</option>
            <option value="Lab Manual">Lab Manual</option>
            <option value="Assignment">Assignment</option>
            <option value="PDF">PDF Reference</option>
          </select>
        </div>

        {/* Active Filter Reset */}
        {(selectedSubject !== "All" || selectedSemester !== "All" || selectedType !== "All" || search) && (
          <button
            className="reset-filter-btn"
            onClick={() => {
              handleSelectSubject("All");
              setSelectedSemester("All");
              setSelectedType("All");
              setSearch("");
            }}
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Selected Subject Banner */}
      {selectedSubject !== "All" && (
        <div className="subject-banner">
          <div className="subject-banner-left">
            <span className="banner-icon">📖</span>
            <div>
              <strong>Showing curated notes for: {selectedSubject}</strong>
              <p>Direct Route: /study-materials/subject/{encodeURIComponent(selectedSubject)}</p>
            </div>
          </div>
          <button className="banner-clear-btn" onClick={() => handleSelectSubject("All")}>
            View All Subjects
          </button>
        </div>
      )}

      {/* Materials Grid / List */}
      <div className="study-content">
        {loading ? (
          <div className="study-loading-state">
            <div className="spinner-shimmer"></div>
            <p>Loading course study materials...</p>
          </div>
        ) : filteredMaterials.length === 0 ? (
          <div className="study-empty-state">
            <div className="empty-icon">📂</div>
            <h3>No Study Materials Found</h3>
            <p>
              {selectedSubject !== "All"
                ? `No materials have been uploaded for "${selectedSubject}" matching the current filter criteria.`
                : "No study materials match your search parameters."}
            </p>
            <div className="empty-actions">
              <button
                className="btn-secondary"
                onClick={() => {
                  handleSelectSubject("All");
                  setSelectedSemester("All");
                  setSelectedType("All");
                  setSearch("");
                }}
              >
                Clear Filters
              </button>
              {canManage && (
                <button className="btn-primary" onClick={() => openAddModal(selectedSubject)}>
                  + Upload Note for {selectedSubject !== "All" ? selectedSubject : "Students"}
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="study-grid">
            {filteredMaterials.map((item) => (
              <div key={item._id} className="study-card">
                <div className="card-top-row">
                  <span className={`badge ${getTypeBadgeClass(item.type)}`}>
                    {item.type || "Notes"}
                  </span>
                  <span className="semester-pill">
                    Sem {item.semester}
                  </span>
                </div>

                <h3 className="card-title">{item.title}</h3>

                <div className="card-subject-row">
                  <button
                    className="subject-tag-btn"
                    title={`Filter by ${item.subject}`}
                    onClick={() => handleSelectSubject(item.subject)}
                  >
                    🏷️ {item.subject}
                  </button>
                  {item.uploadedBy && (
                    <span className="faculty-author">
                      ✍️ {item.uploadedBy}
                    </span>
                  )}
                </div>

                <p className="card-description">{item.description}</p>

                {/* Attached Document File Badge */}
                {item.fileName && (
                  <div className="card-file-strip">
                    <span className="file-strip-icon">📄</span>
                    <span className="file-strip-name" title={item.fileName}>{item.fileName}</span>
                    {item.fileSize && <span className="file-strip-size">{item.fileSize}</span>}
                  </div>
                )}

                {/* Key Topics Tags */}
                {Array.isArray(item.topics) && item.topics.length > 0 && (
                  <div className="card-topics">
                    {item.topics.slice(0, 3).map((topic, i) => (
                      <span key={i} className="topic-chip">
                        #{topic}
                      </span>
                    ))}
                    {item.topics.length > 3 && (
                      <span className="topic-more">+{item.topics.length - 3}</span>
                    )}
                  </div>
                )}

                {/* Actions Footer */}
                <div className="card-footer">
                  <div className="card-actions-left">
                    <button
                      className="btn-preview"
                      onClick={() => setPreviewMaterial(item)}
                      title="Open online reader & preview"
                    >
                      📖 Read Online
                    </button>
                    <button
                      className="btn-download"
                      onClick={() => handleDownload(item)}
                      disabled={downloadingId === item._id}
                      title="Download document file"
                    >
                      {downloadingId === item._id ? "⌛..." : "⬇️ Download"}
                    </button>
                    <button
                      className="btn-share"
                      onClick={() => handleCopyLink(item)}
                      title="Copy direct subject link"
                    >
                      🔗
                    </button>
                  </div>

                  {canManage && (
                    <div className="card-actions-admin">
                      <button
                        className="btn-edit"
                        onClick={() => openEditModal(item)}
                        title="Edit note"
                      >
                        ✏️
                      </button>
                      <button
                        className="btn-delete"
                        onClick={() => handleDelete(item._id, item.title)}
                        disabled={deletingId === item._id}
                        title="Delete note"
                      >
                        🗑️
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Online Document Reader / Preview Modal */}
      {previewMaterial && (
        <div className="modal-backdrop" onClick={() => setPreviewMaterial(null)}>
          <div className="modal-content doc-reader-modal" onClick={(e) => e.stopPropagation()}>
            <div className="reader-header">
              <div>
                <span className={`badge ${getTypeBadgeClass(previewMaterial.type)}`}>
                  {previewMaterial.type}
                </span>
                <h2>{previewMaterial.title}</h2>
                <div className="reader-meta">
                  <span>📖 Subject: <strong>{previewMaterial.subject}</strong></span>
                  <span>🎓 Semester: <strong>{previewMaterial.semester}</strong></span>
                  <span>✍️ Faculty: <strong>{previewMaterial.uploadedBy || "Department Faculty"}</strong></span>
                </div>
              </div>
              <button className="reader-close-btn" onClick={() => setPreviewMaterial(null)}>
                ✕
              </button>
            </div>

            <div className="reader-body">
              {/* Attached file status box */}
              {previewMaterial.fileName && (
                <div className="reader-file-banner">
                  <span className="banner-file-icon">📄</span>
                  <div>
                    <strong>Attached File: {previewMaterial.fileName}</strong>
                    <span>File size: {previewMaterial.fileSize || "1.8 MB"} • Ready for offline download</span>
                  </div>
                  <button
                    className="btn-download-banner"
                    onClick={() => handleDownload(previewMaterial)}
                  >
                    ⬇️ Download File
                  </button>
                </div>
              )}

              <div className="reader-overview-box">
                <h4>Syllabus Overview & Description</h4>
                <p>{previewMaterial.description}</p>
              </div>

              {Array.isArray(previewMaterial.topics) && previewMaterial.topics.length > 0 && (
                <div className="reader-topics-section">
                  <h4>Curated Module Topics Covered</h4>
                  <ul className="topics-list">
                    {previewMaterial.topics.map((t, idx) => (
                      <li key={idx}>
                        <span className="topic-bullet">✓</span> {t}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="reader-preview-window">
                <div className="preview-watermark">
                  <span>CAMPUS CONNECT DIGITAL REPOSITORY • VERIFIED ACADEMIC NOTE</span>
                </div>
                <div className="preview-text-block">
                  <h5>Unit 1: Fundamentals & Theory Foundations</h5>
                  <p>
                    This comprehensive instructional module provides formal definitions, architectural diagrams, step-by-step algorithms, solved examination numericals, and sample viva question sets for <strong>{previewMaterial.subject}</strong>.
                  </p>
                  <p>
                    Approved by the Board of Studies (BOS) for end-semester preparation and internal laboratory evaluation.
                  </p>
                </div>
              </div>
            </div>

            <div className="reader-footer">
              <button
                className="btn-secondary"
                onClick={() => handleCopyLink(previewMaterial)}
              >
                🔗 Copy Direct Subject Link
              </button>
              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  className="btn-secondary"
                  onClick={() => setPreviewMaterial(null)}
                >
                  Close Reader
                </button>
                <button
                  className="btn-primary"
                  onClick={() => handleDownload(previewMaterial)}
                  disabled={downloadingId === previewMaterial._id}
                >
                  {downloadingId === previewMaterial._id ? "Downloading..." : "⬇️ Download Material"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Modal with File Uploader */}
      {showModal && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div className="modal-content study-form-modal" onClick={(e) => e.stopPropagation()}>
            <div className="form-modal-header">
              <div>
                <span className="badge badge-primary">ACADEMIC DESK</span>
                <h2>{editingMaterial ? "Edit Study Material" : "Upload New Study Material & Notes"}</h2>
                <p>Attach notes file (PDF, Docx, PPTX) and provide subject curriculum details for students.</p>
              </div>
              <button className="reader-close-btn" onClick={closeModal}>✕</button>
            </div>

            <form onSubmit={handleSubmit} className="study-form">
              <div className="study-form-body">
                {/* Document / File Upload Box */}
                <div className="form-group file-upload-group">
                  <label>Attach Study Material File (PDF, Word, PPTX, ZIP) *</label>

                  {/* Hidden file input always available in DOM */}
                  <input
                    id="material-file-input"
                    type="file"
                    accept=".pdf,.docx,.doc,.pptx,.ppt,.zip,.txt,.epub"
                    style={{ display: "none" }}
                    onChange={handleFileChange}
                  />

                  {form.fileName ? (
                    <div>
                      <div className="attached-file-pill">
                        <div className="file-pill-left">
                          <span className="file-pill-icon">📄</span>
                          <div>
                            <strong>{form.fileName}</strong>
                            <span className="file-pill-size">✅ File Attached ({form.fileSize || "1.8 MB"})</span>
                          </div>
                        </div>
                        <div className="file-pill-actions">
                          <button
                            type="button"
                            className="file-change-btn"
                            onClick={() => document.getElementById("material-file-input").click()}
                            title="Choose another file"
                          >
                            🔄 Replace
                          </button>
                          <button
                            type="button"
                            className="file-remove-btn"
                            onClick={removeAttachedFile}
                            title="Remove file"
                          >
                            ✕ Remove
                          </button>
                        </div>
                      </div>
                      <div className="upload-ready-tip">
                        ✨ File attached! Complete subject details below and click <strong>"🚀 Final Upload &amp; Publish Material"</strong> at the bottom.
                      </div>
                    </div>
                  ) : (
                    <div
                      className="file-dropzone"
                      onClick={() => document.getElementById("material-file-input").click()}
                    >
                      <div className="dropzone-icon">☁️</div>
                      <div className="dropzone-text">
                        <strong>Click here to select & attach PDF, Notes or Doc file</strong>
                        <span>Supports PDF, DOCX, PPTX, TXT, ZIP up to 50MB</span>
                      </div>
                      <button
                        type="button"
                        className="browse-files-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          document.getElementById("material-file-input").click();
                        }}
                      >
                        📁 Choose File From Computer
                      </button>
                    </div>
                  )}
                </div>

                {/* Material Title */}
                <div className="form-group">
                  <label>Material Title *</label>
                  <input
                    type="text"
                    name="title"
                    placeholder="e.g., Data Structures - Trees & Graphs Comprehensive Notes"
                    value={form.title}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Subject *</label>
                    <input
                      type="text"
                      name="subject"
                      placeholder="e.g., Data Structures or DBMS"
                      value={form.subject}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Semester *</label>
                    <select name="semester" value={form.semester} onChange={handleChange}>
                      <option value="1st">1st Semester</option>
                      <option value="2nd">2nd Semester</option>
                      <option value="3rd">3rd Semester</option>
                      <option value="4th">4th Semester</option>
                      <option value="5th">5th Semester</option>
                      <option value="6th">6th Semester</option>
                      <option value="7th">7th Semester</option>
                      <option value="8th">8th Semester</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Material Type *</label>
                    <select name="type" value={form.type} onChange={handleChange}>
                      <option value="Lecture Notes">Lecture Notes</option>
                      <option value="Notes">Notes</option>
                      <option value="Question Paper">Question Paper / PYQ</option>
                      <option value="Lab Manual">Lab Manual</option>
                      <option value="Assignment">Assignment</option>
                      <option value="PDF">PDF Reference</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Key Topics (comma separated)</label>
                    <input
                      type="text"
                      name="topics"
                      placeholder="e.g., Binary Search Trees, BFS/DFS, DP"
                      value={form.topics}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                {/* Optional Cloud Link */}
                <div className="form-group">
                  <label>External / Google Drive Document Link (Optional)</label>
                  <input
                    type="url"
                    name="fileUrl"
                    placeholder="https://drive.google.com/file/d/... or online link"
                    value={form.fileUrl}
                    onChange={handleChange}
                  />
                </div>

                {/* Description */}
                <div className="form-group">
                  <label>Description & Scope *</label>
                  <textarea
                    name="description"
                    rows="3"
                    placeholder="Summarize the topics, chapters, and problem sets included in this note..."
                    value={form.description}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* Sticky Action Buttons */}
              <div className="form-actions sticky-actions">
                <div className="sticky-status-hint">
                  {form.fileName ? (
                    <span className="hint-ready">
                      📄 <strong>{form.fileName}</strong> ({form.fileSize || "Ready"})
                    </span>
                  ) : (
                    <span className="hint-optional">
                      ℹ️ Attach a file above or provide direct subject details.
                    </span>
                  )}
                </div>
                <div className="sticky-btn-group">
                  <button type="button" className="btn-secondary" onClick={closeModal} disabled={saving}>
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-upload-final"
                    id="final-upload-btn"
                    disabled={saving}
                  >
                    {saving
                      ? "⌛ Uploading to Database..."
                      : editingMaterial
                      ? "💾 Save & Update Changes"
                      : "🚀 Final Upload & Publish Material"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudyMaterials;