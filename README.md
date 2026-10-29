# 🎓 Campus Connect - Unified College Academic & Management System

[![React](https://img.shields.io/badge/React-19.2-61dafb?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.2-646cff?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47a248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A modern, full-stack college management and academic collaboration portal built for universities, colleges, and educational institutes. **Campus Connect** unifies student workflows, faculty desks, academic course materials, campus circulars, placement drives, attendance tracking, and grievance redressal into a responsive, cohesive web application.

---

## 🌟 Key Modules & Features

### 1. 📚 Study Materials & Subject Notes
- **Subject-Specific Routing**: Direct URLs for subject notes (e.g. `/study-materials/subject/DBMS`, `/study-materials/subject/Data%20Structures`).
- **Interactive Subject Filter Pills**: Instant one-click filtering by active semester subjects.
- **Online Document Reader & Preview**: In-browser preview modal with syllabus breakdown, topics covered, and reading view.
- **Direct Link Sharing**: Copy shareable URLs for notes to share with classmates.
- **Faculty Publishing**: Faculty and Admin can upload, update, and categorize notes with custom tags.

### 2. 📊 Student Academic Dashboard
- **Welcome Hero**: Personalized greeting with quick metrics (Notices, Events, Attendance %, Subject Notes).
- **My Subjects Grid**: Instant shortcuts to syllabus notes for enrolled courses (Data Structures, DBMS, Compiler Design, Machine Learning, Computer Networks, Web Tech).
- **Portal Services**: Direct navigation tiles for all college modules without page reloads.

### 3. 💼 Training & Placement Cell
- **Corporate Recruitment Drives**: Verified listings from top recruiters (Microsoft, Amazon AWS, Zomato, etc.).
- **Eligibility & Package Details**: Clear salary packages (CTC), application deadlines, and job types.
- **One-Click Applications**: Students can apply directly; applications track student profiles.
- **Admin Placement Desk**: TPO can post drives, manage applicants, and export application lists.

### 4. 📢 College Notices & Circulars
- **Official Bulletin**: Filter circulars by category (*Examinations*, *Academics*, *Placements*, *Events*).
- **Searchable Archives**: Instant text search by exam timetable or department keyword.

### 5. 📅 Campus Events
- **Workshops, Hackathons & Fests**: Comprehensive schedule with dates, venues, and descriptions.
- **Category Tags & Search**: Filter technical, cultural, and sports events.

### 6. 📈 Attendance Register
- **Semester Subject Breakdown**: Visual attendance progress bars, class counts, and attendance status.
- **Faculty Attendance Marker**: Faculty can record classes and mark student attendance.

### 7. 💡 Projects Hub & Capstones
- **Student Showcase**: Showcase GitHub repositories, live demo links, and tech stacks.
- **Peer Likes & Community Upvotes**: Discover peer innovations in AI, Web, and Blockchain.

### 8. 🏛️ Syllabi Archive & Digital Library
- **Official University Syllabi**: PDF downloads organized by semester and degree code.
- **Previous Years Question Papers (PYQs)**: Solved papers for exam preparation.
- **Academic Calendar**: Important term milestones, examination shifts, and breaks.

### 9. 📝 Grievance Redressal Cell
- **Transparent Complaint Portal**: File academic, infrastructure, or laboratory issues.
- **Resolution Tracking**: Admin and Faculty can post official resolution remarks and mark tickets resolved.

### 10. 🛡️ Role-Based Portals & Dashboards
- **Student Portal** (`/dashboard`): Academic view, attendance, notes, applications.
- **Faculty Desk** (`/faculty`): Upload notes, mark attendance, review grievances.
- **Administrator Console** (`/admin`): Manage students, faculty, notices, events, and placements.

---

## 🚀 Quick Start Guide

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [npm](https://www.npmjs.com/) (v9 or higher)
- *(Optional)* [MongoDB Community Server](https://www.mongodb.com/try/download/community) (Campus Connect includes automatic resilient local cache fallback so the frontend works immediately even without MongoDB!).

---

### Step 1: Clone Repository
```bash
git clone https://github.com/your-username/campus-connect.git
cd campus-connect
```

---

### Step 2: Setup & Run Frontend
```bash
cd frontend
npm install
npm run dev
```
The application will launch at: **`http://localhost:5173`**

---

### Step 3: Setup & Run Backend (Optional)
```bash
cd ../Backend
npm install
npm run dev
```
The backend API server will run at: **`http://localhost:5000`**

---

## 🔑 Demo Login Credentials

You can test any role instantly:

| Role | Email | Password |
|---|---|---|
| 🎓 **Student** | `student@campusconnect.edu` | *(any password or demo)* |
| 👨‍🏫 **Faculty** | `faculty@campusconnect.edu` | *(any password or demo)* |
| 🛡️ **Administrator** | `admin@campusconnect.edu` | *(any password or demo)* |

---

## 🌐 Deploying to GitHub & Cloud

### Push to GitHub:
```bash
git init
git add .
git commit -m "feat: complete Campus Connect with unified design system and subject notes routing"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/campus-connect.git
git push -u origin main
```

### Deploy Frontend (Vercel / Netlify / Render):
- **Root Directory**: `frontend`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Environment Variables**:
  - `VITE_API_URL` = `https://your-backend-url.onrender.com` (or omit for automatic offline demonstration mode)

---

## 🛠️ Tech Stack & Architecture

- **Frontend**: React 19, React Router v7, Vite 8, React-Toastify, Vanilla CSS Design System.
- **Design Tokens**: Standardized CSS variables for harmonious HSL colors, responsive layouts, glassmorphism, and smooth micro-animations.
- **Backend**: Node.js, Express 5, MongoDB, Mongoose 9, Bcryptjs, CORS.
- **Resilience**: Universal API client with auto fallback storage (`cc_*`), ensuring 100% functionality in offline demos and live deployments.

---

## 📄 License
This project is licensed under the MIT License - feel free to customize and use for your university!
