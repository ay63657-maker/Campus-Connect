// API Client with automatic backend connection & resilient local cache fallback

const API_BASE_URL = import.meta.env?.VITE_API_URL || "http://localhost:5000";

// Default seed data for offline / fallback demonstration
const INITIAL_FALLBACK_DATA = {
  notices: [
    {
      _id: "not-1",
      title: "End Semester Examination Schedule Released (Dec 2026)",
      description: "All students are requested to check their examination timetable on the portal. Admit cards will be available from Monday.",
      date: "2026-11-15",
      createdAt: new Date().toISOString(),
    },
    {
      _id: "not-2",
      title: "Annual Tech Fest 'InnovateX 2026' Registrations Open",
      description: "Registrations are officially open for hackathons, robotics, coding sprints, and guest speaker lectures. Exciting prizes up to ₹2,00,000!",
      date: "2026-11-20",
      createdAt: new Date().toISOString(),
    },
    {
      _id: "not-3",
      title: "Campus Placement Drive: Google & Microsoft",
      description: "Pre-placement talks and coding assessments scheduled for eligible 7th and 8th semester students.",
      date: "2026-11-25",
      createdAt: new Date().toISOString(),
    },
  ],
  events: [
    {
      _id: "ev-1",
      title: "AI & Full Stack Bootcamp 2026",
      description: "Hands-on workshop on generative AI, modern full-stack architectures, and cloud deployments.",
      date: "2026-11-18",
      venue: "Auditorium Hall 2",
      createdAt: new Date().toISOString(),
    },
    {
      _id: "ev-2",
      title: "Inter-College Sports Olympiad",
      description: "Annual campus sports tournament featuring Cricket, Football, Basketball, Badminton, and Table Tennis.",
      date: "2026-11-28",
      venue: "University Sports Complex",
      createdAt: new Date().toISOString(),
    },
    {
      _id: "ev-3",
      title: "Alumni Mentorship & Career Summit",
      description: "Connect with notable alumni working at Tier-1 companies and learn interview strategies.",
      date: "2026-12-05",
      venue: "Convention Centre",
      createdAt: new Date().toISOString(),
    },
  ],
  placements: [
    {
      _id: "pl-1",
      title: "Software Development Engineer (SDE-1)",
      company: "Microsoft IDC",
      location: "Hyderabad / Bengaluru",
      package: "₹18.5 LPA",
      lastDate: "2026-11-30",
      applyLink: "https://careers.microsoft.com",
      type: "Full-Time",
      description: "Looking for skilled developers with solid foundations in algorithms, system design, and web stacks.",
      eligibility: "B.Tech CSE/IT/ECE (CGPA >= 7.5)",
      applicants: [],
      createdAt: new Date().toISOString(),
    },
    {
      _id: "pl-2",
      title: "Associate Cloud Engineer",
      company: "Amazon AWS",
      location: "Bengaluru",
      package: "₹16.0 LPA",
      lastDate: "2026-12-02",
      applyLink: "https://amazon.jobs",
      type: "Full-Time",
      description: "Work on cloud distributed systems, high availability services, and container orchestration.",
      eligibility: "B.Tech / MCA (CGPA >= 7.0)",
      applicants: [],
      createdAt: new Date().toISOString(),
    },
    {
      _id: "pl-3",
      title: "Full Stack Developer Intern",
      company: "Zomato",
      location: "Gurugram (Hybrid)",
      package: "₹45,000 / month Stipend",
      lastDate: "2026-11-22",
      applyLink: "https://zomato.com/careers",
      type: "Internship",
      description: "6 months internship with PPO opportunity. Work with React, Node.js, and high-throughput systems.",
      eligibility: "3rd & 4th Year Students",
      applicants: [],
      createdAt: new Date().toISOString(),
    },
  ],
  studyMaterials: [
    {
      _id: "sm-1",
      title: "Data Structures & Algorithms Comprehensive Notes",
      subject: "Data Structures",
      description: "Complete module notes covering Trees, Graphs, DP, Sorting algorithms, and practice problem sets.",
      semester: "3rd",
      type: "Lecture Notes",
      fileName: "DSA_Comprehensive_Trees_Graphs.pdf",
      fileSize: "2.4 MB",
      uploadedBy: "Dr. Rajesh Sharma",
      topics: ["Binary Search Trees", "Dijkstra Algorithm", "Dynamic Programming", "Graph Traversals"],
      createdAt: new Date().toISOString(),
    },
    {
      _id: "sm-2",
      title: "Database Management Systems (DBMS) - PYQ Solutions",
      subject: "DBMS",
      description: "Solved previous 5 years examination papers with SQL queries, Normalization proofs, and indexing questions.",
      semester: "4th",
      type: "Question Paper",
      fileName: "DBMS_PYQ_Solutions_2026.pdf",
      fileSize: "3.1 MB",
      uploadedBy: "Prof. Ananya Sen",
      topics: ["SQL Join Queries", "BCNF & 3NF Proofs", "Transaction ACID Properties", "B+ Tree Indexing"],
      createdAt: new Date().toISOString(),
    },
    {
      _id: "sm-3",
      title: "Compiler Design Complete Syllabus & Lab Manual",
      subject: "Compiler Design",
      description: "Lexical analysis, Yacc/Lex syntax analyzer examples, Code generation notes and syllabus roadmap.",
      semester: "6th",
      type: "Lab Manual",
      fileName: "Compiler_Design_Lab_Manual.pdf",
      fileSize: "1.9 MB",
      uploadedBy: "Dr. Rajesh Sharma",
      topics: ["Lexical Analyzer (Lex)", "LL(1) & LR Parsers", "Intermediate Code Generation", "Symbol Table"],
      createdAt: new Date().toISOString(),
    },
    {
      _id: "sm-4",
      title: "Computer Networks - Protocol Stack & Socket Programming",
      subject: "Computer Networks",
      description: "In-depth study notes on OSI and TCP/IP 5-layer models, IP subnetting, routing protocols (OSPF/BGP), and TCP handshake.",
      semester: "5th",
      type: "Lecture Notes",
      fileName: "Computer_Networks_Protocols.pdf",
      fileSize: "2.7 MB",
      uploadedBy: "Prof. Ananya Sen",
      topics: ["TCP vs UDP", "CIDR Subnetting", "Routing Algorithms", "HTTP/3 and WebSockets"],
      createdAt: new Date().toISOString(),
    },
    {
      _id: "sm-5",
      title: "Machine Learning & AI - Math Foundations & Model Handouts",
      subject: "Machine Learning",
      description: "Linear Algebra, Gradient Descent, Decision Trees, Random Forests, Neural Networks and CNN architectures with code snippets.",
      semester: "7th",
      type: "Notes",
      uploadedBy: "Dr. Vikram Seth",
      topics: ["Backpropagation Calculus", "SVM & Kernel Trick", "Deep Learning Fundamentals", "Scikit-Learn & PyTorch"],
      createdAt: new Date().toISOString(),
    },
    {
      _id: "sm-6",
      title: "Full Stack Web Technologies & Modern Frameworks",
      subject: "Web Technologies",
      description: "Modern JavaScript (ES6+), React 19 architecture, Node.js microservices, REST APIs, and responsive design patterns.",
      semester: "5th",
      type: "Lecture Notes",
      uploadedBy: "Prof. Ananya Sen",
      topics: ["React State & Hooks", "Async/Await & Promises", "JWT Authentication", "MongoDB Schema Design"],
      createdAt: new Date().toISOString(),
    },
    {
      _id: "sm-7",
      title: "Operating Systems - Process Scheduling & Memory Management",
      subject: "Operating Systems",
      description: "Virtual memory, Paging algorithms, Semaphores & Deadlock avoidance (Banker's Algorithm), and Linux shell scripting.",
      semester: "4th",
      type: "Notes",
      uploadedBy: "Dr. Rajesh Sharma",
      topics: ["Banker's Algorithm", "Virtual Memory Paging", "Thread Synchronization", "File System Architecture"],
      createdAt: new Date().toISOString(),
    },
  ],
  attendance: [
    {
      _id: "att-1",
      studentName: "Aman Verma",
      department: "B.Tech CSE",
      subject: "Compiler Design",
      totalClasses: 40,
      attendedClasses: 35,
      status: "Present",
      percentage: 87.5,
      createdAt: new Date().toISOString(),
    },
    {
      _id: "att-2",
      studentName: "Priya Sharma",
      department: "B.Tech IT",
      subject: "Compiler Design",
      totalClasses: 40,
      attendedClasses: 34,
      status: "Present",
      percentage: 85.0,
      createdAt: new Date().toISOString(),
    },
    {
      _id: "att-3",
      studentName: "Rahul Kumar",
      department: "BCA",
      subject: "Compiler Design",
      totalClasses: 40,
      attendedClasses: 25,
      status: "Absent",
      percentage: 62.5,
      createdAt: new Date().toISOString(),
    },
    {
      _id: "att-4",
      studentName: "Sneha Patel",
      department: "MCA",
      subject: "Compiler Design",
      totalClasses: 40,
      attendedClasses: 36,
      status: "Present",
      percentage: 90.0,
      createdAt: new Date().toISOString(),
    },
    {
      _id: "att-5",
      studentName: "Aman Verma",
      department: "B.Tech CSE",
      subject: "Operating Systems",
      totalClasses: 38,
      attendedClasses: 34,
      status: "Present",
      percentage: 89.47,
      createdAt: new Date().toISOString(),
    },
    {
      _id: "att-6",
      studentName: "Priya Sharma",
      department: "B.Tech IT",
      subject: "Operating Systems",
      totalClasses: 38,
      attendedClasses: 24,
      status: "Absent",
      percentage: 63.16,
      createdAt: new Date().toISOString(),
    },
    {
      _id: "att-7",
      studentName: "Aman Verma",
      department: "B.Tech CSE",
      subject: "Computer Networks",
      totalClasses: 36,
      attendedClasses: 31,
      status: "Present",
      percentage: 86.11,
      createdAt: new Date().toISOString(),
    },
    {
      _id: "att-8",
      studentName: "Aman Verma",
      department: "B.Tech CSE",
      subject: "Machine Learning",
      totalClasses: 42,
      attendedClasses: 38,
      status: "Present",
      percentage: 90.48,
      createdAt: new Date().toISOString(),
    },
    {
      _id: "att-9",
      studentName: "Aman Verma",
      department: "B.Tech CSE",
      subject: "Web Technologies",
      totalClasses: 35,
      attendedClasses: 32,
      status: "Present",
      percentage: 91.43,
      createdAt: new Date().toISOString(),
    },
  ],
  complaints: [
    {
      _id: "cmp-1",
      studentName: "Aman Verma",
      studentEmail: "student@campusconnect.edu",
      subject: "Lab 4 WiFi Connectivity Issue",
      message: "The high-speed WiFi router in Lab 4 frequently drops during lab sessions.",
      type: "Complaint",
      status: "Resolved",
      resolutionNotes: "New access point configured on 5GHz spectrum. Issue resolved.",
      resolvedBy: "Network Admin",
      createdAt: new Date().toISOString(),
    },
    {
      _id: "cmp-2",
      studentName: "Priya Sharma",
      studentEmail: "priya@campusconnect.edu",
      subject: "Library Air Conditioning Maintenance",
      message: "AC on the 2nd floor study section requires filter replacement.",
      type: "Feedback",
      status: "Pending",
      resolutionNotes: "",
      resolvedBy: "",
      createdAt: new Date().toISOString(),
    },
  ],
  projects: [
    {
      _id: "proj-1",
      title: "AI Smart Campus Attendance & Surveillance",
      studentName: "Aman Verma",
      studentEmail: "student@campusconnect.edu",
      description: "Real-time face recognition attendance tracking using OpenCV, Python FastAPI, and React frontend.",
      domain: "Artificial Intelligence",
      techStack: ["Python", "FastAPI", "React", "OpenCV"],
      githubUrl: "https://github.com",
      liveDemoUrl: "https://example.com",
      status: "Completed",
      likes: 24,
      createdAt: new Date().toISOString(),
    },
    {
      _id: "proj-2",
      title: "Decentralized Credential Verification System",
      studentName: "Priya Sharma",
      studentEmail: "priya@campusconnect.edu",
      description: "Blockchain-powered degree and certificate issuance portal preventing forged academic credentials.",
      domain: "Blockchain",
      techStack: ["Solidity", "Ethereum", "Ethers.js", "Next.js"],
      githubUrl: "https://github.com",
      liveDemoUrl: "",
      status: "Ongoing",
      likes: 18,
      createdAt: new Date().toISOString(),
    },
    {
      _id: "proj-3",
      title: "Campus IoT Energy Optimizer",
      studentName: "Rahul Kumar",
      studentEmail: "rahul@campusconnect.edu",
      description: "Automated smart classroom lighting and AC controller using ESP32, MQTT and Grafana dashboard.",
      domain: "IoT & Hardware",
      techStack: ["ESP32", "C++", "MQTT", "Node.js", "Grafana"],
      githubUrl: "https://github.com",
      liveDemoUrl: "",
      status: "Ongoing",
      likes: 15,
      createdAt: new Date().toISOString(),
    },
  ],
  students: [
    {
      _id: "st-1",
      name: "Aman Verma",
      email: "student@campusconnect.edu",
      course: "B.Tech CSE",
      semester: "6th",
      role: "student",
      createdAt: new Date().toISOString(),
    },
    {
      _id: "st-2",
      name: "Priya Sharma",
      email: "priya@campusconnect.edu",
      course: "B.Tech IT",
      semester: "6th",
      role: "student",
      createdAt: new Date().toISOString(),
    },
    {
      _id: "st-3",
      name: "Rahul Kumar",
      email: "rahul@campusconnect.edu",
      course: "BCA",
      semester: "4th",
      role: "student",
      createdAt: new Date().toISOString(),
    },
    {
      _id: "st-4",
      name: "Sneha Patel",
      email: "sneha@campusconnect.edu",
      course: "MCA",
      semester: "2nd",
      role: "student",
      createdAt: new Date().toISOString(),
    },
  ],
  faculty: [
    {
      _id: "fc-1",
      name: "Dr. Rajesh Sharma",
      email: "faculty@campusconnect.edu",
      course: "Computer Science & Engineering",
      semester: "Professor & HOD",
      subjects: ["Compiler Design", "Operating Systems"],
      role: "faculty",
      createdAt: new Date().toISOString(),
    },
    {
      _id: "fc-2",
      name: "Prof. Ananya Sen",
      email: "ananya@campusconnect.edu",
      course: "Information Technology",
      semester: "Associate Professor",
      subjects: ["Computer Networks", "Web Technologies"],
      role: "faculty",
      createdAt: new Date().toISOString(),
    },
    {
      _id: "fc-3",
      name: "Dr. Vikram Seth",
      email: "vikram@campusconnect.edu",
      course: "Data Science & AI",
      semester: "Assistant Professor",
      subjects: ["Machine Learning"],
      role: "faculty",
      createdAt: new Date().toISOString(),
    },
  ],
};

// Helper: initialize local fallback store
function getLocalFallback(key) {
  try {
    const raw = localStorage.getItem(`cc_${key}`);
    if (raw) return JSON.parse(raw);
    const initial = INITIAL_FALLBACK_DATA[key] || [];
    localStorage.setItem(`cc_${key}`, JSON.stringify(initial));
    return initial;
  } catch {
    return INITIAL_FALLBACK_DATA[key] || [];
  }
}

function setLocalFallback(key, data) {
  try {
    localStorage.setItem(`cc_${key}`, JSON.stringify(data));
  } catch (e) {
    console.warn("LocalStorage save error:", e);
  }
}

// Universal fetch wrapper
async function request(endpoint, options = {}, fallbackKey = null) {
  const url = `${API_BASE_URL}${endpoint}`;
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    const res = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    const data = await res.json();
    if (!res.ok) {
      const httpErr = new Error(data.message || "Request failed");
      httpErr.isHttpError = true;
      throw httpErr;
    }

    // Cache successful GET data for offline readiness
    if ((!options.method || options.method === "GET") && fallbackKey) {
      setLocalFallback(fallbackKey, data);
    }
    return { success: true, data };
  } catch (err) {
    if (err.isHttpError) {
      throw err;
    }
    console.warn(`[API] Remote call to ${endpoint} failed, checking local state:`, err.message);

    // If GET and fallback available
    if ((!options.method || options.method === "GET") && fallbackKey) {
      const cached = getLocalFallback(fallbackKey);
      return { success: true, data: cached, isFallback: true };
    }

    // Emulate mutation in local storage for seamless experience
    if (fallbackKey && options.method) {
      const current = getLocalFallback(fallbackKey);
      const method = options.method.toUpperCase();
      let body = {};
      try {
        body = JSON.parse(options.body || "{}");
      } catch {}

      if (method === "POST") {
        const newItem = {
          _id: `mock_${Date.now()}`,
          ...body,
          createdAt: new Date().toISOString(),
        };
        const updated = [newItem, ...current];
        setLocalFallback(fallbackKey, updated);
        return { success: true, data: newItem, isFallback: true };
      }

      if (method === "PUT") {
        const parts = endpoint.split("/");
        const id = parts[parts.length - 1];
        const updated = current.map((item) =>
          item._id === id ? { ...item, ...body, updatedAt: new Date().toISOString() } : item
        );
        setLocalFallback(fallbackKey, updated);
        return { success: true, data: body, isFallback: true };
      }

      if (method === "DELETE") {
        const parts = endpoint.split("/");
        const id = parts[parts.length - 1];
        const updated = current.filter((item) => item._id !== id);
        setLocalFallback(fallbackKey, updated);
        return { success: true, data: { message: "Deleted locally" }, isFallback: true };
      }
    }

    return { success: false, error: err.message };
  }
}

export const api = {
  // Auth
  login: async (email, password) => {
    // If backend is up:
    const res = await request("/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    if (res.success) return res.data;

    // Local demo fallback authentication (only reached when backend is offline)
    const localFaculty = getLocalFallback("faculty");
    const localStudents = getLocalFallback("students");
    const users = [
      { email: "admin@campusconnect.edu", role: "admin", name: "Campus Administrator", course: "Admin Office", semester: "Staff", subjects: [] },
      { email: "faculty@campusconnect.edu", role: "faculty", name: "Dr. Rajesh Sharma", course: "Computer Science", semester: "HOD", subjects: ["Compiler Design", "Operating Systems"] },
      { email: "student@campusconnect.edu", role: "student", name: "Aman Verma", course: "B.Tech CSE", semester: "6th", subjects: [] },
      ...localFaculty,
      ...localStudents,
    ];
    const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (found) {
      return { message: "Demo Login Success", user: { id: found._id || `demo_${found.role}`, ...found } };
    }
    // Generic fallback for any email
    return {
      message: "Logged in (Offline Mode)",
      user: {
        id: "demo_usr",
        name: email.split("@")[0].toUpperCase(),
        email,
        course: "Engineering",
        semester: "Current",
        subjects: [],
        role: email.includes("admin") ? "admin" : email.includes("faculty") ? "faculty" : "student",
      },
    };
  },

  register: async (userData) => {
    const res = await request("/register", {
      method: "POST",
      body: JSON.stringify(userData),
    });
    if (res.success) return res.data;

    const newUser = {
      _id: `usr_${Date.now()}`,
      id: `usr_${Date.now()}`,
      ...userData,
      role: "student",
      createdAt: new Date().toISOString(),
    };
    const students = getLocalFallback("students");
    if (!students.some((s) => s.email?.toLowerCase() === userData.email?.toLowerCase())) {
      setLocalFallback("students", [newUser, ...students]);
    }
    return {
      message: "Registration successful (Local Mode)",
      user: newUser,
    };
  },

  updateProfile: async (profileData) => {
    const res = await request("/profile", {
      method: "PUT",
      body: JSON.stringify(profileData),
    });
    if (res.success) return res.data;
    return { message: "Profile updated locally", user: profileData };
  },

  // Stats
  getStats: async () => {
    const res = await request("/stats");
    if (res.success) return res.data;
    return {
      students: getLocalFallback("students").length,
      faculty: getLocalFallback("faculty").length,
      notices: getLocalFallback("notices").length,
      events: getLocalFallback("events").length,
      materials: getLocalFallback("studyMaterials").length,
      complaints: getLocalFallback("complaints").length,
      placements: getLocalFallback("placements").length,
      projects: getLocalFallback("projects").length,
    };
  },

  // Notices
  getNotices: async () => {
    const res = await request("/notices", {}, "notices");
    return res.data || [];
  },
  createNotice: async (notice) => {
    const res = await request("/notices", { method: "POST", body: JSON.stringify(notice) }, "notices");
    return res.data;
  },
  updateNotice: async (id, notice) => {
    const res = await request(`/notices/${id}`, { method: "PUT", body: JSON.stringify(notice) }, "notices");
    return res.data;
  },
  deleteNotice: async (id) => {
    const res = await request(`/notices/${id}`, { method: "DELETE" }, "notices");
    return res.data;
  },

  // Events
  getEvents: async () => {
    const res = await request("/events", {}, "events");
    return res.data || [];
  },
  createEvent: async (event) => {
    const res = await request("/events", { method: "POST", body: JSON.stringify(event) }, "events");
    return res.data;
  },
  updateEvent: async (id, event) => {
    const res = await request(`/events/${id}`, { method: "PUT", body: JSON.stringify(event) }, "events");
    return res.data;
  },
  deleteEvent: async (id) => {
    const res = await request(`/events/${id}`, { method: "DELETE" }, "events");
    return res.data;
  },

  // Study Materials
  getStudyMaterials: async (subject = "", semester = "") => {
    let endpoint = "/study-materials";
    const params = new URLSearchParams();
    if (subject && subject !== "All") params.append("subject", subject);
    if (semester && semester !== "All") params.append("semester", semester);
    const queryString = params.toString();
    if (queryString) endpoint += `?${queryString}`;

    const res = await request(endpoint, {}, "studyMaterials");
    let list = res.data || [];
    if (subject && subject !== "All") {
      const cleanSubj = subject.toLowerCase().replace(/[-_]/g, " ");
      list = list.filter(
        (m) =>
          m.subject?.toLowerCase().includes(cleanSubj) ||
          cleanSubj.includes(m.subject?.toLowerCase())
      );
    }
    if (semester && semester !== "All") {
      list = list.filter((m) => String(m.semester) === String(semester));
    }
    return list;
  },
  createStudyMaterial: async (material) => {
    const res = await request("/study-materials", { method: "POST", body: JSON.stringify(material) }, "studyMaterials");
    return res.data;
  },
  updateStudyMaterial: async (id, material) => {
    const res = await request(`/study-materials/${id}`, { method: "PUT", body: JSON.stringify(material) }, "studyMaterials");
    return res.data;
  },
  deleteStudyMaterial: async (id) => {
    const res = await request(`/study-materials/${id}`, { method: "DELETE" }, "studyMaterials");
    return res.data;
  },

  // Attendance
  getAttendance: async (filter = "") => {
    const params = new URLSearchParams();
    let studentName = "";
    let subjects = [];

    if (typeof filter === "string") {
      studentName = filter;
    } else if (filter && typeof filter === "object") {
      studentName = filter.studentName || "";
      subjects = Array.isArray(filter.subjects) ? filter.subjects : [];
    }

    if (studentName) params.append("studentName", studentName);
    if (subjects.length > 0) params.append("subjects", subjects.join(","));

    const qs = params.toString();
    const endpoint = qs ? `/attendance?${qs}` : "/attendance";
    const res = await request(endpoint, {}, "attendance");
    let list = res.data || [];

    if (studentName) {
      list = list.filter((a) => a.studentName?.toLowerCase().includes(studentName.toLowerCase()));
    }
    if (subjects.length > 0) {
      const normalized = subjects.map((s) => s.trim().toLowerCase()).filter(Boolean);
      list = list.filter((a) => normalized.includes(a.subject?.trim().toLowerCase()));
    }
    return list;
  },
  markAttendance: async (attendanceData) => {
    const res = await request("/attendance", { method: "POST", body: JSON.stringify(attendanceData) }, "attendance");
    return res.data;
  },
  updateAttendance: async (id, attendanceData) => {
    const res = await request(`/attendance/${id}`, { method: "PUT", body: JSON.stringify(attendanceData) }, "attendance");
    return res.data;
  },
  deleteAttendance: async (id) => {
    const res = await request(`/attendance/${id}`, { method: "DELETE" }, "attendance");
    return res.data;
  },

  // Complaints
  getComplaints: async (email = "") => {
    const endpoint = email ? `/complaints?email=${encodeURIComponent(email)}` : "/complaints";
    const res = await request(endpoint, {}, "complaints");
    let list = res.data || [];
    if (email) {
      list = list.filter((c) => c.studentEmail?.toLowerCase() === email.toLowerCase());
    }
    return list;
  },
  submitComplaint: async (complaint) => {
    const res = await request("/complaints", { method: "POST", body: JSON.stringify(complaint) }, "complaints");
    return res.data;
  },
  updateComplaintStatus: async (id, updateData) => {
    const res = await request(`/complaints/${id}`, { method: "PUT", body: JSON.stringify(updateData) }, "complaints");
    return res.data;
  },
  deleteComplaint: async (id) => {
    const res = await request(`/complaints/${id}`, { method: "DELETE" }, "complaints");
    return res.data;
  },

  // Placements
  getPlacements: async () => {
    const res = await request("/placements", {}, "placements");
    return res.data || [];
  },
  createPlacement: async (placement) => {
    const res = await request("/placements", { method: "POST", body: JSON.stringify(placement) }, "placements");
    return res.data;
  },
  updatePlacement: async (id, placement) => {
    const res = await request(`/placements/${id}`, { method: "PUT", body: JSON.stringify(placement) }, "placements");
    return res.data;
  },
  deletePlacement: async (id) => {
    const res = await request(`/placements/${id}`, { method: "DELETE" }, "placements");
    return res.data;
  },
  applyToPlacement: async (id, studentName, studentEmail) => {
    const res = await request(`/placements/${id}/apply`, {
      method: "POST",
      body: JSON.stringify({ studentName, studentEmail }),
    });
    if (res.success) return res.data;

    // Local fallback update
    const placements = getLocalFallback("placements");
    const updated = placements.map((p) => {
      if (p._id === id) {
        const apps = p.applicants || [];
        if (!apps.some((a) => a.studentEmail === studentEmail)) {
          return { ...p, applicants: [...apps, { studentName, studentEmail, appliedAt: new Date().toISOString() }] };
        }
      }
      return p;
    });
    setLocalFallback("placements", updated);
    return { message: "Application submitted successfully!" };
  },

  // Projects
  getProjects: async () => {
    const res = await request("/projects", {}, "projects");
    return res.data || [];
  },
  createProject: async (project) => {
    const res = await request("/projects", { method: "POST", body: JSON.stringify(project) }, "projects");
    return res.data;
  },
  updateProject: async (id, project) => {
    const res = await request(`/projects/${id}`, { method: "PUT", body: JSON.stringify(project) }, "projects");
    return res.data;
  },
  deleteProject: async (id) => {
    const res = await request(`/projects/${id}`, { method: "DELETE" }, "projects");
    return res.data;
  },
  likeProject: async (id) => {
    const res = await request(`/projects/${id}/like`, { method: "POST" });
    if (res.success) return res.data;

    const list = getLocalFallback("projects");
    let newLikes = 0;
    const updated = list.map((p) => {
      if (p._id === id) {
        newLikes = (p.likes || 0) + 1;
        return { ...p, likes: newLikes };
      }
      return p;
    });
    setLocalFallback("projects", updated);
    return { likes: newLikes };
  },

  // Students
  getStudents: async () => {
    const res = await request("/students", {}, "students");
    return res.data || [];
  },
  createStudent: async (student) => {
    const res = await request("/students", { method: "POST", body: JSON.stringify(student) }, "students");
    return res.data;
  },
  updateStudent: async (id, student) => {
    const res = await request(`/students/${id}`, { method: "PUT", body: JSON.stringify(student) }, "students");
    return res.data;
  },
  deleteStudent: async (id) => {
    const res = await request(`/students/${id}`, { method: "DELETE" }, "students");
    return res.data;
  },

  // Faculty
  getFaculty: async () => {
    const res = await request("/faculty", {}, "faculty");
    return res.data || [];
  },
  createFaculty: async (faculty) => {
    const res = await request("/faculty", { method: "POST", body: JSON.stringify(faculty) }, "faculty");
    return res.data;
  },
  updateFaculty: async (id, faculty) => {
    const res = await request(`/faculty/${id}`, { method: "PUT", body: JSON.stringify(faculty) }, "faculty");
    return res.data;
  },
  deleteFaculty: async (id) => {
    const res = await request(`/faculty/${id}`, { method: "DELETE" }, "faculty");
    return res.data;
  },
};

export default api;
