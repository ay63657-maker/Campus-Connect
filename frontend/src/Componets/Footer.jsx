import React from "react";
import { Link } from "react-router-dom";
import "./Footer.css";

function Footer() {
  return (
    <footer className="cc-footer">
      <div className="cc-footer-container">
        <div className="cc-footer-brand">
          <h2>
            <span style={{
              background: "linear-gradient(135deg, #4f46e5, #06b6d4)",
              padding: "4px 10px",
              borderRadius: "8px",
              color: "#fff",
              fontSize: "1rem"
            }}>CC</span>
            Campus Connect
          </h2>
          <p>
            An integrated smart campus ecosystem connecting students, faculty, and administration. Empowering collaborative learning, career development, and real-time academic management.
          </p>
          <div style={{ marginTop: "16px", display: "flex", gap: "12px" }}>
            <span style={{ fontSize: "1.2rem", cursor: "pointer" }}>🌐</span>
            <span style={{ fontSize: "1.2rem", cursor: "pointer" }}>💼</span>
            <span style={{ fontSize: "1.2rem", cursor: "pointer" }}>📱</span>
            <span style={{ fontSize: "1.2rem", cursor: "pointer" }}>💬</span>
          </div>
        </div>

        <div className="cc-footer-col">
          <h4>Academic Portals</h4>
          <ul className="cc-footer-links">
            <li><Link to="/notices">Notice Board & Circulars</Link></li>
            <li><Link to="/study-materials">Study Materials & Notes</Link></li>
            <li><Link to="/attendance">Attendance Tracker</Link></li>
            <li><Link to="/resources">Syllabus & PYQ Archive</Link></li>
            <li><Link to="/projects">Student Projects Hub</Link></li>
          </ul>
        </div>

        <div className="cc-footer-col">
          <h4>Campus & Careers</h4>
          <ul className="cc-footer-links">
            <li><Link to="/events">Events & Hackathons</Link></li>
            <li><Link to="/placements">Placement Drives & Jobs</Link></li>
            <li><Link to="/complaints">Grievance & Redressal Cell</Link></li>
            <li><Link to="/profile">Student Account Settings</Link></li>
            <li><a href="#departments">Departments & Labs</a></li>
          </ul>
        </div>

        <div className="cc-footer-col">
          <h4>Helplines & Contact</h4>
          <ul className="cc-footer-links">
            <li>📍 University Campus, Knowledge Park</li>
            <li>📞 Exam Cell: +91 98765 43210</li>
            <li>✉️ support@campusconnect.edu</li>
            <li>🚨 Emergency Helpline: 1800-111-999</li>
            <li>🕒 Mon - Sat: 9:00 AM - 5:30 PM</li>
          </ul>
        </div>
      </div>

      <div className="cc-footer-bottom">
        <div>
          © {new Date().getFullYear()} Campus Connect. All rights reserved. Designed for Excellence.
        </div>
        <div style={{ display: "flex", gap: "20px" }}>
          <span>Privacy Policy</span>
          <span>Terms of Service</span>
          <span>Security Audit</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
