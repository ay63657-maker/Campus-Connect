import React from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";

// Shared Components
import Navbar from "./Componets/Navbar";
import Sidebar from "./Componets/Sidebar";
import Footer from "./Componets/Footer";

// Public Pages
import Home from "./Pages/Home";
import Login from "./Pages/Login";
import Register from "./Pages/Register";

// Portals & Dashboards
import Dashboard from "./Pages/Dashboard";
import FacultyDashboard from "./Pages/FacultyDashboard";
import AdminDashboard from "./Admin/AdminDashboard";

// Shared Academic Modules
import Notices from "./Pages/Notices";
import Events from "./Pages/Events";
import StudyMaterials from "./Pages/StudyMaterials";
import Attendance from "./Pages/Attendance";
import Placements from "./Pages/Placements";
import Projects from "./Pages/Projects";
import Resources from "./Pages/Resources";
import Complaints from "./Pages/Complaints";
import Profile from "./Pages/Profile";
import Students from "./Pages/Students";
import Faculty from "./Pages/Faculty";

// Admin Management Modules
import ManageStudents from "./Admin/ManageStudents";
import ManageNotices from "./Admin/ManageNotices";
import ManageEvents from "./Admin/ManageEvents";
import ManagePlacements from "./Admin/ManagePlacements";
import AddFaculty from "./Admin/AddFaculty";

// Protected Route Component with Role Checking
function ProtectedRoute({ children, allowedRoles }) {
  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    toast.error("Access denied for your role");
    if (user.role === "admin") return <Navigate to="/admin" replace />;
    if (user.role === "faculty") return <Navigate to="/faculty" replace />;
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

// Layout Wrapper
function Layout({ children, showSidebar = true }) {
  const location = useLocation();
  const isAuthPage = location.pathname === "/login" || location.pathname === "/register";
  const isHomePage = location.pathname === "/";

  if (isAuthPage) {
    return <>{children}</>;
  }

  if (isHomePage) {
    return (
      <div className="app-shell">
        <Navbar />
        <main style={{ flex: 1 }}>{children}</main>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <Navbar />
      <div className="portal-layout">
        {showSidebar && <Sidebar />}
        <main className="portal-content">{children}</main>
      </div>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route
          path="/"
          element={
            <Layout showSidebar={false}>
              <Home />
            </Layout>
          }
        />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Student Dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={["student"]}>
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Faculty Dashboard */}
        <Route
          path="/faculty"
          element={
            <ProtectedRoute allowedRoles={["faculty"]}>
              <Layout>
                <FacultyDashboard />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Admin Dashboard */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <Layout>
                <AdminDashboard />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Shared Modules (Accessible to Authenticated Users) */}
        <Route
          path="/notices"
          element={
            <ProtectedRoute>
              <Layout>
                <Notices />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/events"
          element={
            <ProtectedRoute>
              <Layout>
                <Events />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/study-materials"
          element={
            <ProtectedRoute>
              <Layout>
                <StudyMaterials />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/study-materials/:subject"
          element={
            <ProtectedRoute>
              <Layout>
                <StudyMaterials />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/study-materials/subject/:subject"
          element={
            <ProtectedRoute>
              <Layout>
                <StudyMaterials />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/attendance"
          element={
            <ProtectedRoute>
              <Layout>
                <Attendance />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/placements"
          element={
            <ProtectedRoute>
              <Layout>
                <Placements />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/projects"
          element={
            <ProtectedRoute>
              <Layout>
                <Projects />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/resources"
          element={
            <ProtectedRoute>
              <Layout>
                <Resources />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/complaints"
          element={
            <ProtectedRoute>
              <Layout>
                <Complaints />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Layout>
                <Profile />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Student Directory (Faculty and Admin) */}
        <Route
          path="/students"
          element={
            <ProtectedRoute allowedRoles={["faculty", "admin"]}>
              <Layout>
                <Students />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Admin Management Routes */}
        <Route
          path="/admin/students"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <Layout>
                <ManageStudents />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/faculty"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <Layout>
                <Faculty />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/faculty/add"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <Layout>
                <AddFaculty />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/notices"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <Layout>
                <ManageNotices />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/events"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <Layout>
                <ManageEvents />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/placements"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <Layout>
                <ManagePlacements />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;