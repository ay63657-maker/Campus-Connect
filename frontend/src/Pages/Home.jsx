import { useNavigate } from "react-router-dom";
import "./Home.css";

function Home() {
  const navigate = useNavigate();

  const goToLogin = () => {
    navigate("/login");
  };

  const goToRegister = () => {
    navigate("/register");
  };

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const handleFeatureClick = (path) => {
    if (user) {
      navigate(path);
    } else {
      navigate("/login");
    }
  };

  const features = [
    {
      icon: "📢",
      title: "Smart Notices",
      text: "Stay updated with important college announcements and information.",
      className: "blue",
      path: "/notices",
    },
    {
      icon: "📅",
      title: "Campus Events",
      text: "Discover upcoming college events, activities and programs.",
      className: "purple",
      path: "/events",
    },
    {
      icon: "📚",
      title: "Study Materials",
      text: "Access notes, learning resources and academic materials.",
      className: "orange",
      path: "/study-materials",
    },
    {
      icon: "📊",
      title: "Attendance",
      text: "Keep track of your attendance and academic progress.",
      className: "green",
      path: "/attendance",
    },
    {
      icon: "💼",
      title: "Career & Placements",
      text: "Explore internships, jobs and placement opportunities.",
      className: "cyan",
      path: "/placements",
    },
    {
      icon: "💡",
      title: "Projects Showcase",
      text: "Explore student innovations, web apps, AI models and code repos.",
      className: "pink",
      path: "/projects",
    },
    {
      icon: "🏛️",
      title: "Syllabi & PYQs",
      text: "Download approved course curricula, past exam papers, and calendar.",
      className: "green",
      path: "/resources",
    },
    {
      icon: "💬",
      title: "Grievances & Feedback",
      text: "Share concerns directly with department heads and get official resolutions.",
      className: "blue",
      path: "/complaints",
    },
  ];

  return (
    <div className="home-page">


      {/* =====================================================
          HERO
      ===================================================== */}

      <section
        className="home-hero"
        id="home"
      >

        <div className="home-hero-bg-circle hero-circle-one"></div>
        <div className="home-hero-bg-circle hero-circle-two"></div>


        <div className="home-hero-content">

          {/* LEFT */}

          <div className="home-hero-text">

            <div className="home-hero-badge">
              <span>✦</span>
              The smarter way to connect your campus
            </div>


            <h1>
              Your entire
              <br />

              <span>campus, connected.</span>
            </h1>


            <p>
              Campus Connect brings students, faculty and
              administrators together on one powerful platform.
              Stay informed, learn better and build your future
              from one connected campus experience.
            </p>


            <div className="home-hero-buttons">

              <button
                className="hero-primary-btn"
                onClick={goToRegister}
              >
                Get Started
                <span>→</span>
              </button>

              <button
                className="hero-secondary-btn"
                onClick={goToLogin}
              >
                Login to Portal
              </button>

            </div>


            <div className="hero-trust">

              <div className="trust-avatars">

                <span>A</span>
                <span>R</span>
                <span>S</span>
                <span>+</span>

              </div>

              <div>
                <strong>One connected campus</strong>
                <small>
                  Students • Faculty • Administration
                </small>
              </div>

            </div>

          </div>


          {/* RIGHT DASHBOARD PREVIEW */}

          <div className="home-hero-visual">

            <div className="visual-glow"></div>


            <div className="dashboard-preview">

              {/* Preview Header */}

              <div className="preview-header">

                <div className="preview-brand">

                  <div className="preview-logo">
                    CC
                  </div>

                  <div>
                    <strong>Campus Connect</strong>
                    <span>Student Portal</span>
                  </div>

                </div>

                <div className="preview-notification">
                  🔔
                </div>

              </div>


              {/* Welcome */}

              <div className="preview-welcome">

                <span>Good morning 👋</span>

                <h3>
                  Welcome back, Ankit
                </h3>

                <p>
                  Here's what's happening on your campus.
                </p>

              </div>


              {/* Preview Cards */}

              <div className="preview-grid">

                <div className="preview-card notice-preview">

                  <div className="preview-card-icon">
                    📢
                  </div>

                  <div>
                    <strong>Notices</strong>
                    <span>Latest updates</span>
                  </div>

                  <b>12</b>

                </div>


                <div className="preview-card event-preview">

                  <div className="preview-card-icon">
                    📅
                  </div>

                  <div>
                    <strong>Events</strong>
                    <span>Upcoming events</span>
                  </div>

                  <b>05</b>

                </div>


                <div className="preview-card study-preview">

                  <div className="preview-card-icon">
                    📚
                  </div>

                  <div>
                    <strong>Resources</strong>
                    <span>Study materials</span>
                  </div>

                  <b>24</b>

                </div>


                <div className="preview-card career-preview">

                  <div className="preview-card-icon">
                    💼
                  </div>

                  <div>
                    <strong>Placements</strong>
                    <span>Opportunities</span>
                  </div>

                  <b>08</b>

                </div>

              </div>


              {/* Preview Bottom */}

              <div className="preview-bottom">

                <div className="preview-progress">

                  <div className="progress-title">
                    <span>Attendance</span>
                    <strong>82%</strong>
                  </div>

                  <div className="progress-bar">
                    <span></span>
                  </div>

                </div>

                <div className="preview-profile">
                  A
                </div>

              </div>

            </div>


            {/* Floating Elements */}

            <div className="floating-preview-card floating-one">
              <span>✓</span>
              <div>
                <strong>Notice Updated</strong>
                <small>Just now</small>
              </div>
            </div>


            <div className="floating-preview-card floating-two">
              <span>💼</span>
              <div>
                <strong>New Opportunity</strong>
                <small>8 placements available</small>
              </div>
            </div>

          </div>

        </div>

      </section>


      {/* =====================================================
          STATS
      ===================================================== */}

      <section className="home-stats">

        <div className="stats-container">

          <div className="stat-item">

            <strong>6+</strong>

            <span>
              Campus Modules
            </span>

          </div>


          <div className="stat-divider"></div>


          <div className="stat-item">

            <strong>3</strong>

            <span>
              User Roles
            </span>

          </div>


          <div className="stat-divider"></div>


          <div className="stat-item">

            <strong>24/7</strong>

            <span>
              Access
            </span>

          </div>


          <div className="stat-divider"></div>


          <div className="stat-item">

            <strong>1</strong>

            <span>
              Connected Platform
            </span>

          </div>

        </div>

      </section>


      {/* =====================================================
          FEATURES
      ===================================================== */}

      <section
        className="home-features"
        id="features"
      >

        <div className="section-top">

          <span>
            EVERYTHING IN ONE PLACE
          </span>

          <h2>
            Everything your campus needs.
          </h2>

          <p>
            Powerful tools designed to make college life
            simpler, smarter and more connected.
          </p>

        </div>


        <div className="features-grid">

          {features.map((feature) => (

            <div
              className="feature-card"
              key={feature.title}
              onClick={() => handleFeatureClick(feature.path)}
              style={{ cursor: "pointer" }}
            >

              <div
                className={`feature-card-icon ${feature.className}`}
              >
                {feature.icon}
              </div>

              <h3>
                {feature.title}
              </h3>

              <p>
                {feature.text}
              </p>

              <span className="feature-arrow">
                Explore →
              </span>

            </div>

          ))}

        </div>

      </section>


      {/* =====================================================
          HOW IT WORKS
      ===================================================== */}

      <section
        className="home-how"
        id="about"
      >

        <div className="how-content">

          <div className="how-text">

            <span className="section-mini-label">
              SIMPLE & CONNECTED
            </span>

            <h2>
              One platform.
              <br />
              <span>Many possibilities.</span>
            </h2>

            <p>
              Campus Connect creates a single digital
              environment where students, faculty and
              administrators can communicate and manage
              campus activities efficiently.
            </p>


            <div className="how-steps">

              <div className="how-step">

                <div className="step-number">
                  01
                </div>

                <div>
                  <h3>
                    Create your account
                  </h3>

                  <p>
                    Register and access your personalized
                    campus portal.
                  </p>
                </div>

              </div>


              <div className="how-step">

                <div className="step-number">
                  02
                </div>

                <div>
                  <h3>
                    Explore campus services
                  </h3>

                  <p>
                    Access notices, events, resources,
                    attendance and more.
                  </p>
                </div>

              </div>


              <div className="how-step">

                <div className="step-number">
                  03
                </div>

                <div>
                  <h3>
                    Stay connected
                  </h3>

                  <p>
                    Keep up with your campus and
                    discover new opportunities.
                  </p>
                </div>

              </div>

            </div>

          </div>


          <div className="how-visual">

            <div className="connection-card">

              <div className="connection-center">
                CC
              </div>


              <div className="connection-node node-student">
                <span>🎓</span>
                <small>Students</small>
              </div>


              <div className="connection-node node-faculty">
                <span>👨‍🏫</span>
                <small>Faculty</small>
              </div>


              <div className="connection-node node-admin">
                <span>⚙️</span>
                <small>Admin</small>
              </div>


              <div className="connection-line line-one"></div>
              <div className="connection-line line-two"></div>
              <div className="connection-line line-three"></div>

            </div>

          </div>

        </div>

      </section>


      {/* =====================================================
          CTA
      ===================================================== */}

      <section className="home-cta">

        <div className="cta-inner">

          <div className="cta-icon">
            🚀
          </div>

          <div className="cta-content">

            <span>
              READY TO GET STARTED?
            </span>

            <h2>
              Your campus is waiting.
            </h2>

            <p>
              Join Campus Connect and experience a
              smarter, more connected college life.
            </p>

          </div>

          <button
            onClick={goToRegister}
          >
            Create Account
            <span>→</span>
          </button>

        </div>

      </section>


      {/* =====================================================
          FOOTER
      ===================================================== */}

      <footer className="home-footer">

        <div className="footer-main">

          <div className="footer-brand">

            <div className="footer-logo">
              CC
            </div>

            <div>
              <h3>Campus Connect</h3>

              <p>
                Connecting your campus,
                empowering your future.
              </p>
            </div>

          </div>


          <div className="footer-links">

            <a href="#home">
              Home
            </a>

            <a href="#features">
              Features
            </a>

            <a href="#about">
              About
            </a>

            <a href="/login">
              Login
            </a>

            <a href="/register">
              Register
            </a>

          </div>

        </div>


        <div className="footer-bottom">

          <span>
            © 2026 Campus Connect. All rights reserved.
          </span>

          <span>
            Built for a smarter campus.
          </span>

        </div>

      </footer>

    </div>
  );
}

export default Home;