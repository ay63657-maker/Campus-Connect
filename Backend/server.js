require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");

// Models
const User = require("./models/User");
const Notice = require("./models/Notice");
const Event = require("./models/Event");
const StudyMaterial = require("./models/StudyMaterial");
const Attendance = require("./models/Attendance");
const Complaint = require("./models/Complaint");
const Placement = require("./models/Placement");
const Project = require("./models/Project");
const Department = require("./models/Department");

const app = express();

// ===============================
// MIDDLEWARE
// ===============================
app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Request logger
app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
  next();
});

// Helper: normalize subjects input (array or comma-separated string)
function parseSubjects(subjects) {
  if (Array.isArray(subjects)) {
    return subjects.map((s) => String(s).trim()).filter(Boolean);
  }
  if (typeof subjects === "string") {
    return subjects
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

// ===============================
// HOME API & HEALTH CHECK
// ===============================
app.get("/", (req, res) => {
  res.status(200).json({
    status: "online",
    message: "Campus Connect Backend API is fully active and running!",
    timestamp: new Date().toISOString(),
  });
});

// ===============================
// STATS / OVERVIEW API
// ===============================
app.get("/stats", async (req, res) => {
  try {
    const [
      studentCount,
      facultyCount,
      noticeCount,
      eventCount,
      materialCount,
      complaintCount,
      placementCount,
      projectCount,
    ] = await Promise.all([
      User.countDocuments({ role: "student" }),
      User.countDocuments({ role: "faculty" }),
      Notice.countDocuments(),
      Event.countDocuments(),
      StudyMaterial.countDocuments(),
      Complaint.countDocuments(),
      Placement.countDocuments(),
      Project.countDocuments(),
    ]);

    res.status(200).json({
      students: studentCount,
      faculty: facultyCount,
      notices: noticeCount,
      events: eventCount,
      materials: materialCount,
      complaints: complaintCount,
      placements: placementCount,
      projects: projectCount,
    });
  } catch (error) {
    console.log("STATS ERROR:", error);
    res.status(500).json({ message: "Server error getting stats" });
  }
});

// ===============================
// AUTH: REGISTER
// ===============================
app.post("/register", async (req, res) => {
  try {
    const { name, email, course, semester, password, subjects, rollNumber } = req.body;

    if (!name || !email || !course || !semester || !password) {
      return res.status(400).json({ message: "Please fill all required fields" });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const user = new User({
      name: name.trim(),
      email: normalizedEmail,
      course: course.trim(),
      semester: String(semester).trim(),
      rollNumber: rollNumber ? String(rollNumber).trim() : "",
      subjects: parseSubjects(subjects),
      password,
      role: "student",
    });

    await user.save();

    res.status(201).json({
      message: "Registration successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        course: user.course,
        semester: user.semester,
        rollNumber: user.rollNumber || "",
        subjects: user.subjects || [],
        role: user.role,
      },
    });
  } catch (error) {
    console.log("REGISTER ERROR:", error);
    res.status(500).json({ message: "Server error during registration" });
  }
});

// ===============================
// AUTH: LOGIN
// ===============================
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Please enter email and password" });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    res.status(200).json({
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        course: user.course,
        semester: user.semester,
        subjects: user.subjects || [],
        role: user.role,
      },
    });
  } catch (error) {
    console.log("LOGIN ERROR:", error);
    res.status(500).json({ message: "Server error during login" });
  }
});

// ===============================
// PROFILE UPDATE
// ===============================
app.put("/profile", async (req, res) => {
  try {
    const { email, name, course, semester, subjects } = req.body;

    if (!email || !name || !course || !semester) {
      return res.status(400).json({ message: "Please fill all fields" });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.name = name.trim();
    user.course = course.trim();
    user.semester = String(semester).trim();
    if (subjects !== undefined) {
      user.subjects = parseSubjects(subjects);
    }

    await user.save();

    res.status(200).json({
      message: "Profile updated successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        course: user.course,
        semester: user.semester,
        subjects: user.subjects || [],
        role: user.role,
      },
    });
  } catch (error) {
    console.log("PROFILE UPDATE ERROR:", error);
    res.status(500).json({ message: "Server error updating profile" });
  }
});

// ===============================
// STUDENTS MANAGEMENT
// ===============================
app.get("/students", async (req, res) => {
  try {
    const students = await User.find({ role: "student" })
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json(students);
  } catch (error) {
    console.log("STUDENTS GET ERROR:", error);
    res.status(500).json({ message: "Server error fetching students" });
  }
});

app.post("/students", async (req, res) => {
  try {
    const { name, email, course, semester, password } = req.body;
    if (!name || !email || !course || !semester) {
      return res.status(400).json({ message: "Please fill all fields" });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const student = new User({
      name: name.trim(),
      email: normalizedEmail,
      course: course.trim(),
      semester: String(semester).trim(),
      password: password || "password123",
      role: "student",
    });

    await student.save();

    res.status(201).json({
      message: "Student added successfully",
      student: {
        id: student._id,
        name: student.name,
        email: student.email,
        course: student.course,
        semester: student.semester,
        role: student.role,
      },
    });
  } catch (error) {
    console.log("ADD STUDENT ERROR:", error);
    res.status(500).json({ message: "Server error adding student" });
  }
});

app.put("/students/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, course, semester } = req.body;

    const updated = await User.findOneAndUpdate(
      { _id: id, role: "student" },
      { name, email: email?.toLowerCase()?.trim(), course, semester },
      { new: true, runValidators: true }
    ).select("-password");

    if (!updated) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.status(200).json({
      message: "Student updated successfully",
      student: updated,
    });
  } catch (error) {
    console.log("UPDATE STUDENT ERROR:", error);
    if (error.code === 11000) {
      return res.status(400).json({ message: "Email already registered" });
    }
    res.status(500).json({ message: "Server error updating student" });
  }
});

app.delete("/students/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await User.findOneAndDelete({ _id: id, role: "student" });

    if (!deleted) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.status(200).json({ message: "Student deleted successfully" });
  } catch (error) {
    console.log("DELETE STUDENT ERROR:", error);
    res.status(500).json({ message: "Server error deleting student" });
  }
});

// ===============================
// FACULTY MANAGEMENT
// ===============================
app.get("/faculty", async (req, res) => {
  try {
    const faculty = await User.find({ role: "faculty" })
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json(faculty);
  } catch (error) {
    console.log("FACULTY GET ERROR:", error);
    res.status(500).json({ message: "Server error fetching faculty" });
  }
});

app.post("/faculty", async (req, res) => {
  try {
    const { name, email, course, semester, subjects, password } = req.body;
    if (!name || !email || !course) {
      return res.status(400).json({ message: "Please fill all required fields" });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const faculty = new User({
      name: name.trim(),
      email: normalizedEmail,
      course: course.trim(),
      semester: semester || "Department Faculty",
      subjects: parseSubjects(subjects),
      password: password || "faculty123",
      role: "faculty",
    });

    await faculty.save();

    res.status(201).json({
      message: "Faculty created successfully",
      faculty: {
        id: faculty._id,
        name: faculty.name,
        email: faculty.email,
        course: faculty.course,
        semester: faculty.semester,
        subjects: faculty.subjects || [],
        role: faculty.role,
      },
    });
  } catch (error) {
    console.log("ADD FACULTY ERROR:", error);
    res.status(500).json({ message: "Server error adding faculty" });
  }
});

app.put("/faculty/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, course, semester, subjects } = req.body;

    const updateFields = {
      name,
      email: email?.toLowerCase()?.trim(),
      course,
      semester,
    };
    if (subjects !== undefined) {
      updateFields.subjects = parseSubjects(subjects);
    }

    const updated = await User.findOneAndUpdate(
      { _id: id, role: "faculty" },
      updateFields,
      { new: true, runValidators: true }
    ).select("-password");

    if (!updated) {
      return res.status(404).json({ message: "Faculty not found" });
    }

    res.status(200).json({
      message: "Faculty updated successfully",
      faculty: updated,
    });
  } catch (error) {
    console.log("UPDATE FACULTY ERROR:", error);
    if (error.code === 11000) {
      return res.status(400).json({ message: "Email already registered" });
    }
    res.status(500).json({ message: "Server error updating faculty" });
  }
});

app.delete("/faculty/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await User.findOneAndDelete({ _id: id, role: "faculty" });

    if (!deleted) {
      return res.status(404).json({ message: "Faculty not found" });
    }

    res.status(200).json({ message: "Faculty deleted successfully" });
  } catch (error) {
    console.log("DELETE FACULTY ERROR:", error);
    res.status(500).json({ message: "Server error deleting faculty" });
  }
});

// ===============================
// NOTICES MANAGEMENT
// ===============================
app.get("/notices", async (req, res) => {
  try {
    const notices = await Notice.find().sort({ createdAt: -1 });
    res.status(200).json(notices);
  } catch (error) {
    console.log("NOTICES GET ERROR:", error);
    res.status(500).json({ message: "Server error fetching notices" });
  }
});

app.post("/notices", async (req, res) => {
  try {
    const { title, description, date } = req.body;
    if (!title || !description || !date) {
      return res.status(400).json({ message: "Please fill all fields" });
    }

    const notice = new Notice({ title, description, date });
    await notice.save();

    res.status(201).json({ message: "Notice added successfully", notice });
  } catch (error) {
    console.log("NOTICE POST ERROR:", error);
    res.status(500).json({ message: "Server error saving notice" });
  }
});

app.put("/notices/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, date } = req.body;

    const updated = await Notice.findByIdAndUpdate(
      id,
      { title, description, date },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Notice not found" });
    }

    res.status(200).json({ message: "Notice updated successfully", notice: updated });
  } catch (error) {
    console.log("NOTICE UPDATE ERROR:", error);
    res.status(500).json({ message: "Server error updating notice" });
  }
});

app.delete("/notices/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Notice.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: "Notice not found" });
    }

    res.status(200).json({ message: "Notice deleted successfully" });
  } catch (error) {
    console.log("NOTICE DELETE ERROR:", error);
    res.status(500).json({ message: "Server error deleting notice" });
  }
});

// ===============================
// EVENTS MANAGEMENT
// ===============================
app.get("/events", async (req, res) => {
  try {
    const events = await Event.find().sort({ createdAt: -1 });
    res.status(200).json(events);
  } catch (error) {
    console.log("EVENTS GET ERROR:", error);
    res.status(500).json({ message: "Server error fetching events" });
  }
});

app.post("/events", async (req, res) => {
  try {
    const { title, description, date, venue } = req.body;
    if (!title || !description || !date || !venue) {
      return res.status(400).json({ message: "Please fill all fields" });
    }

    const event = new Event({ title, description, date, venue });
    await event.save();

    res.status(201).json({ message: "Event added successfully", event });
  } catch (error) {
    console.log("EVENT POST ERROR:", error);
    res.status(500).json({ message: "Server error saving event" });
  }
});

app.put("/events/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, date, venue } = req.body;

    const updated = await Event.findByIdAndUpdate(
      id,
      { title, description, date, venue },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.status(200).json({ message: "Event updated successfully", event: updated });
  } catch (error) {
    console.log("EVENT UPDATE ERROR:", error);
    res.status(500).json({ message: "Server error updating event" });
  }
});

app.delete("/events/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Event.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.status(200).json({ message: "Event deleted successfully" });
  } catch (error) {
    console.log("EVENT DELETE ERROR:", error);
    res.status(500).json({ message: "Server error deleting event" });
  }
});

// ===============================
// STUDY MATERIALS MANAGEMENT
// ===============================
app.get("/study-materials", async (req, res) => {
  try {
    const { subject, semester } = req.query;
    const filter = {};
    if (subject && subject !== "All") {
      filter.subject = new RegExp(subject.replace(/[-_]/g, " "), "i");
    }
    if (semester && semester !== "All") {
      filter.semester = semester;
    }
    const materials = await StudyMaterial.find(filter).sort({ createdAt: -1 });
    res.status(200).json(materials);
  } catch (error) {
    console.log("STUDY MATERIALS GET ERROR:", error);
    res.status(500).json({ message: "Server error fetching study materials" });
  }
});

app.post("/study-materials", async (req, res) => {
  try {
    const {
      title,
      subject,
      description,
      semester,
      type,
      fileName,
      fileUrl,
      fileData,
      fileSize,
      uploadedBy,
      topics,
    } = req.body;

    if (!title || !subject || !description || !semester || !type) {
      return res.status(400).json({ message: "Please fill all fields" });
    }

    const material = new StudyMaterial({
      title: title.trim(),
      subject: subject.trim(),
      description: description.trim(),
      semester,
      type,
      fileName: fileName || "",
      fileUrl: fileUrl || "",
      fileData: fileData || "",
      fileSize: fileSize || "",
      uploadedBy: uploadedBy || "Faculty Member",
      topics: Array.isArray(topics) ? topics : [],
    });

    await material.save();

    res.status(201).json({ message: "Study material added successfully", material });
  } catch (error) {
    console.log("STUDY MATERIAL POST ERROR:", error);
    res.status(500).json({ message: "Server error saving study material" });
  }
});

app.put("/study-materials/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      subject,
      description,
      semester,
      type,
      fileName,
      fileUrl,
      fileData,
      fileSize,
      uploadedBy,
      topics,
    } = req.body;

    const updateData = {
      semester,
      type,
      fileName,
      fileUrl,
      fileData,
      fileSize,
      uploadedBy,
    };
    if (title !== undefined) updateData.title = title.trim();
    if (subject !== undefined) updateData.subject = subject.trim();
    if (description !== undefined) updateData.description = description.trim();
    if (topics !== undefined) {
      updateData.topics = Array.isArray(topics) ? topics : [];
    }

    const updated = await StudyMaterial.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Study material not found" });
    }

    res.status(200).json({ message: "Study material updated successfully", material: updated });
  } catch (error) {
    console.log("STUDY MATERIAL UPDATE ERROR:", error);
    res.status(500).json({ message: "Server error updating study material" });
  }
});

app.delete("/study-materials/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await StudyMaterial.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: "Study material not found" });
    }

    res.status(200).json({ message: "Study material deleted successfully" });
  } catch (error) {
    console.log("STUDY MATERIAL DELETE ERROR:", error);
    res.status(500).json({ message: "Server error deleting study material" });
  }
});

// ===============================
// ATTENDANCE MANAGEMENT
// ===============================
app.get("/attendance", async (req, res) => {
  try {
    const { studentName, subject, subjects, department } = req.query;
    let query = {};
    if (studentName) {
      query.studentName = { $regex: new RegExp(studentName, "i") };
    }
    if (subject) {
      query.subject = { $regex: new RegExp(`^${subject.trim()}$`, "i") };
    } else if (subjects) {
      const subjectList = parseSubjects(subjects);
      if (subjectList.length > 0) {
        query.subject = {
          $in: subjectList.map((s) => new RegExp(`^${s}$`, "i")),
        };
      }
    }
    if (department && department !== "All") {
      query.department = { $regex: new RegExp(department, "i") };
    }

    const attendance = await Attendance.find(query).sort({ createdAt: -1 });
    res.status(200).json(attendance);
  } catch (error) {
    console.log("ATTENDANCE GET ERROR:", error);
    res.status(500).json({ message: "Server error fetching attendance" });
  }
});

app.post("/attendance", async (req, res) => {
  try {
    const { studentName, department, subject, totalClasses, attendedClasses, status, markedBy } = req.body;

    if (!studentName || !subject || totalClasses === undefined || attendedClasses === undefined) {
      return res.status(400).json({ message: "Please fill all fields" });
    }

    if (Number(attendedClasses) > Number(totalClasses)) {
      return res.status(400).json({ message: "Attended classes cannot exceed total classes" });
    }

    let resolvedDepartment = department ? department.trim() : "";
    if (!resolvedDepartment) {
      const matchedStudent = await User.findOne({
        name: { $regex: new RegExp(`^${studentName.trim()}$`, "i") },
        role: "student",
      });
      resolvedDepartment = matchedStudent?.course || "General";
    }

    const attendance = new Attendance({
      studentName: studentName.trim(),
      department: resolvedDepartment,
      subject: subject.trim(),
      totalClasses: Number(totalClasses),
      attendedClasses: Number(attendedClasses),
      status: status === "Absent" ? "Absent" : "Present",
      markedBy: markedBy ? markedBy.trim() : "",
    });

    await attendance.save();

    res.status(201).json({ message: "Attendance marked successfully", attendance });
  } catch (error) {
    console.log("ATTENDANCE POST ERROR:", error);
    res.status(500).json({ message: "Server error marking attendance" });
  }
});

app.put("/attendance/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { studentName, department, subject, totalClasses, attendedClasses, status, markedBy } = req.body;

    const record = await Attendance.findById(id);
    if (!record) {
      return res.status(404).json({ message: "Attendance record not found" });
    }

    if (studentName !== undefined) record.studentName = studentName.trim();
    if (department !== undefined) record.department = department.trim() || "General";
    if (subject !== undefined) record.subject = subject.trim();
    if (totalClasses !== undefined) record.totalClasses = Number(totalClasses);
    if (attendedClasses !== undefined) record.attendedClasses = Number(attendedClasses);
    if (status === "Present" || status === "Absent") record.status = status;
    if (markedBy !== undefined) record.markedBy = markedBy.trim();

    if (record.attendedClasses > record.totalClasses) {
      return res.status(400).json({ message: "Attended classes cannot exceed total classes" });
    }

    await record.save();

    res.status(200).json({ message: "Attendance updated successfully", attendance: record });
  } catch (error) {
    console.log("ATTENDANCE UPDATE ERROR:", error);
    res.status(500).json({ message: "Server error updating attendance" });
  }
});

app.delete("/attendance/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Attendance.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: "Attendance record not found" });
    }
    res.status(200).json({ message: "Attendance record deleted successfully" });
  } catch (error) {
    console.log("ATTENDANCE DELETE ERROR:", error);
    res.status(500).json({ message: "Server error deleting attendance" });
  }
});

// ===============================
// COMPLAINTS & GRIEVANCES
// ===============================
app.get("/complaints", async (req, res) => {
  try {
    const { email } = req.query;
    let query = {};
    if (email) {
      query.studentEmail = email.toLowerCase().trim();
    }

    const complaints = await Complaint.find(query).sort({ createdAt: -1 });
    res.status(200).json(complaints);
  } catch (error) {
    console.log("COMPLAINTS GET ERROR:", error);
    res.status(500).json({ message: "Server error fetching complaints" });
  }
});

app.post("/complaints", async (req, res) => {
  try {
    const { studentName, studentEmail, subject, message, type } = req.body;

    if (!studentName || !studentEmail || !subject || !message) {
      return res.status(400).json({ message: "Please fill all fields" });
    }

    const complaint = new Complaint({
      studentName: studentName.trim(),
      studentEmail: studentEmail.toLowerCase().trim(),
      subject: subject.trim(),
      message: message.trim(),
      type: type || "Complaint",
      status: "Pending",
    });

    await complaint.save();

    res.status(201).json({ message: "Complaint submitted successfully", complaint });
  } catch (error) {
    console.log("COMPLAINT POST ERROR:", error);
    res.status(500).json({ message: "Server error submitting complaint" });
  }
});

app.put("/complaints/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { status, resolutionNotes, resolvedBy } = req.body;

    const updateData = {};
    if (status) updateData.status = status;
    if (resolutionNotes !== undefined) updateData.resolutionNotes = resolutionNotes;
    if (resolvedBy) updateData.resolvedBy = resolvedBy;

    const updated = await Complaint.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    res.status(200).json({ message: "Complaint updated successfully", complaint: updated });
  } catch (error) {
    console.log("COMPLAINT UPDATE ERROR:", error);
    res.status(500).json({ message: "Server error updating complaint" });
  }
});

app.delete("/complaints/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Complaint.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: "Complaint not found" });
    }
    res.status(200).json({ message: "Complaint deleted successfully" });
  } catch (error) {
    console.log("COMPLAINT DELETE ERROR:", error);
    res.status(500).json({ message: "Server error deleting complaint" });
  }
});

// ===============================
// PLACEMENTS & OPPORTUNITIES
// ===============================
app.get("/placements", async (req, res) => {
  try {
    const placements = await Placement.find().sort({ createdAt: -1 });
    res.status(200).json(placements);
  } catch (error) {
    console.log("PLACEMENTS GET ERROR:", error);
    res.status(500).json({ message: "Server error fetching placements" });
  }
});

app.post("/placements", async (req, res) => {
  try {
    const { title, company, location, package: pkg, lastDate, applyLink, type, description, eligibility } = req.body;

    if (!title || !company || !location || !pkg || !lastDate) {
      return res.status(400).json({ message: "Please fill all required fields" });
    }

    const placement = new Placement({
      title,
      company,
      location,
      package: pkg,
      lastDate,
      applyLink: applyLink || "#",
      type: type || "Full-Time",
      description: description || "",
      eligibility: eligibility || "All Final/Pre-Final Year Students",
    });

    await placement.save();

    res.status(201).json({ message: "Placement drive added successfully", placement });
  } catch (error) {
    console.log("PLACEMENT POST ERROR:", error);
    res.status(500).json({ message: "Server error creating placement" });
  }
});

app.put("/placements/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await Placement.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ message: "Placement opportunity not found" });
    }

    res.status(200).json({ message: "Placement updated successfully", placement: updated });
  } catch (error) {
    console.log("PLACEMENT UPDATE ERROR:", error);
    res.status(500).json({ message: "Server error updating placement" });
  }
});

app.delete("/placements/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Placement.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: "Placement not found" });
    }

    res.status(200).json({ message: "Placement drive deleted successfully" });
  } catch (error) {
    console.log("PLACEMENT DELETE ERROR:", error);
    res.status(500).json({ message: "Server error deleting placement" });
  }
});

app.post("/placements/:id/apply", async (req, res) => {
  try {
    const { id } = req.params;
    const { studentName, studentEmail } = req.body;

    if (!studentName || !studentEmail) {
      return res.status(400).json({ message: "Student details required to apply" });
    }

    const placement = await Placement.findById(id);
    if (!placement) {
      return res.status(404).json({ message: "Placement drive not found" });
    }

    const alreadyApplied = placement.applicants.some(
      (a) => a.studentEmail.toLowerCase() === studentEmail.toLowerCase()
    );

    if (alreadyApplied) {
      return res.status(400).json({ message: "You have already applied for this opportunity" });
    }

    placement.applicants.push({ studentName, studentEmail });
    await placement.save();

    res.status(200).json({ message: "Application submitted successfully!", placement });
  } catch (error) {
    console.log("PLACEMENT APPLY ERROR:", error);
    res.status(500).json({ message: "Server error applying to placement" });
  }
});

// ===============================
// PROJECTS HUB
// ===============================
app.get("/projects", async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });
    res.status(200).json(projects);
  } catch (error) {
    console.log("PROJECTS GET ERROR:", error);
    res.status(500).json({ message: "Server error fetching projects" });
  }
});

app.post("/projects", async (req, res) => {
  try {
    const { title, studentName, studentEmail, description, domain, techStack, githubUrl, liveDemoUrl } = req.body;

    if (!title || !studentName || !studentEmail || !description) {
      return res.status(400).json({ message: "Please fill all required project fields" });
    }

    const project = new Project({
      title,
      studentName,
      studentEmail: studentEmail.toLowerCase(),
      description,
      domain: domain || "Web Development",
      techStack: Array.isArray(techStack) ? techStack : (techStack ? techStack.split(",").map(s => s.trim()) : []),
      githubUrl: githubUrl || "",
      liveDemoUrl: liveDemoUrl || "",
    });

    await project.save();

    res.status(201).json({ message: "Project published successfully", project });
  } catch (error) {
    console.log("PROJECT POST ERROR:", error);
    res.status(500).json({ message: "Server error publishing project" });
  }
});

app.put("/projects/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await Project.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.status(200).json({ message: "Project updated successfully", project: updated });
  } catch (error) {
    console.log("PROJECT UPDATE ERROR:", error);
    res.status(500).json({ message: "Server error updating project" });
  }
});

app.delete("/projects/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Project.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.status(200).json({ message: "Project deleted successfully" });
  } catch (error) {
    console.log("PROJECT DELETE ERROR:", error);
    res.status(500).json({ message: "Server error deleting project" });
  }
});

app.post("/projects/:id/like", async (req, res) => {
  try {
    const { id } = req.params;
    const project = await Project.findByIdAndUpdate(
      id,
      { $inc: { likes: 1 } },
      { new: true }
    );

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.status(200).json({ message: "Liked!", likes: project.likes });
  } catch (error) {
    console.log("PROJECT LIKE ERROR:", error);
    res.status(500).json({ message: "Server error liking project" });
  }
});

// ===============================
// DEPARTMENTS MANAGEMENT
// ===============================
app.get("/departments", async (req, res) => {
  try {
    const departments = await Department.find().sort({ name: 1 });
    res.status(200).json(departments);
  } catch (error) {
    console.log("DEPARTMENTS GET ERROR:", error);
    res.status(500).json({ message: "Server error fetching departments" });
  }
});

app.post("/departments", async (req, res) => {
  try {
    const { name, code, description, status } = req.body;
    if (!name || !code) {
      return res.status(400).json({ message: "Department name and code are required" });
    }

    const department = new Department({
      name: name.trim(),
      code: code.trim().toUpperCase(),
      description: description ? description.trim() : "",
      status: status || "Active",
    });

    await department.save();
    res.status(201).json({ message: "Department created successfully", department });
  } catch (error) {
    console.log("DEPARTMENT POST ERROR:", error);
    if (error.code === 11000) {
      return res.status(400).json({ message: "Department name or code already exists" });
    }
    res.status(500).json({ message: "Server error creating department" });
  }
});

app.delete("/departments/:id", async (req, res) => {
  try {
    const deleted = await Department.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Department not found" });
    }
    res.status(200).json({ message: "Department deleted successfully" });
  } catch (error) {
    console.log("DEPARTMENT DELETE ERROR:", error);
    res.status(500).json({ message: "Server error deleting department" });
  }
});

// ===============================
// SEED INITIAL DATA FUNCTION
// ===============================
async function seedDefaultData() {
  try {
    const adminExists = await User.findOne({ role: "admin" });
    if (!adminExists) {
      console.log("🌱 Seeding default administrator account...");
      const admin = new User({
        name: "Campus Administrator",
        email: "admin@campusconnect.edu",
        course: "Administration",
        semester: "Staff",
        role: "admin",
        password: "admin",
      });
      await admin.save();
      console.log("✅ Admin created: admin@campusconnect.edu / admin");
    }

    const facultyExists = await User.findOne({ role: "faculty" });
    if (!facultyExists) {
      console.log("🌱 Seeding default faculty account...");
      const faculty = new User({
        name: "Dr. Rajesh Sharma",
        email: "faculty@campusconnect.edu",
        course: "Computer Science",
        semester: "HOD",
        subjects: ["Compiler Design", "Operating Systems"],
        role: "faculty",
        password: "faculty",
      });
      await faculty.save();
      console.log("✅ Faculty created: faculty@campusconnect.edu / faculty");
    } else if (!facultyExists.subjects || facultyExists.subjects.length === 0) {
      facultyExists.subjects = ["Compiler Design", "Operating Systems"];
      await facultyExists.save();
    }

    const studentExists = await User.findOne({ role: "student" });
    if (!studentExists) {
      console.log("🌱 Seeding default student account...");
      const student = new User({
        name: "Aman Verma",
        email: "student@campusconnect.edu",
        course: "B.Tech CSE",
        semester: "6th",
        role: "student",
        password: "student",
      });
      await student.save();
      console.log("✅ Student created: student@campusconnect.edu / student");
    }

    const noticeCount = await Notice.countDocuments();
    if (noticeCount === 0) {
      console.log("🌱 Seeding sample notices...");
      await Notice.insertMany([
        {
          title: "End Semester Examination Schedule Released (Dec 2026)",
          description: "All students are requested to check their examination timetable on the portal. Admit cards will be available from Monday.",
          date: "2026-11-15",
        },
        {
          title: "Annual Tech Fest 'InnovateX 2026' Registrations Open",
          description: "Registrations are officially open for hackathons, robotics, coding sprints, and guest speaker lectures. Exciting prizes up to ₹2,00,000!",
          date: "2026-11-20",
        },
        {
          title: "Campus Placement Drive: Google & Microsoft",
          description: "Pre-placement talks and coding assessments scheduled for eligible 7th and 8th semester students.",
          date: "2026-11-25",
        },
      ]);
    }

    const eventCount = await Event.countDocuments();
    if (eventCount === 0) {
      console.log("🌱 Seeding sample events...");
      await Event.insertMany([
        {
          title: "AI & Full Stack Bootcamp 2026",
          description: "Hands-on workshop on generative AI, modern full-stack architectures, and cloud deployments.",
          date: "2026-11-18",
          venue: "Auditorium Hall 2",
        },
        {
          title: "Inter-College Sports Olympiad",
          description: "Annual campus sports tournament featuring Cricket, Football, Basketball, Badminton, and Table Tennis.",
          date: "2026-11-28",
          venue: "University Sports Complex",
        },
        {
          title: "Alumni Mentorship & Career Summit",
          description: "Connect with notable alumni working at Tier-1 companies and learn interview strategies.",
          date: "2026-12-05",
          venue: "Convention Centre",
        },
      ]);
    }

    const placementCount = await Placement.countDocuments();
    if (placementCount === 0) {
      console.log("🌱 Seeding sample placement drives...");
      await Placement.insertMany([
        {
          title: "Software Development Engineer (SDE-1)",
          company: "Microsoft IDC",
          location: "Hyderabad / Bengaluru",
          package: "₹18.5 LPA",
          lastDate: "2026-11-30",
          applyLink: "https://careers.microsoft.com",
          type: "Full-Time",
          description: "Looking for skilled developers with solid foundations in algorithms, system design, and web stacks.",
          eligibility: "B.Tech CSE/IT/ECE (CGPA >= 7.5)",
        },
        {
          title: "Associate Cloud Engineer",
          company: "Amazon AWS",
          location: "Bengaluru",
          package: "₹16.0 LPA",
          lastDate: "2026-12-02",
          applyLink: "https://amazon.jobs",
          type: "Full-Time",
          description: "Work on cloud distributed systems, high availability services, and container orchestration.",
          eligibility: "B.Tech / MCA (CGPA >= 7.0)",
        },
        {
          title: "Full Stack Developer Intern",
          company: "Zomato",
          location: "Gurugram (Hybrid)",
          package: "₹45,000 / month Stipend",
          lastDate: "2026-11-22",
          applyLink: "https://zomato.com/careers",
          type: "Internship",
          description: "6 months internship with PPO opportunity. Work with React, Node.js, and high-throughput systems.",
          eligibility: "3rd & 4th Year Students",
        },
      ]);
    }

    const materialCount = await StudyMaterial.countDocuments();
    if (materialCount === 0) {
      console.log("🌱 Seeding study materials...");
      await StudyMaterial.insertMany([
        {
          title: "Data Structures & Algorithms Comprehensive Notes",
          subject: "Data Structures",
          description: "Complete module notes covering Trees, Graphs, DP, Sorting algorithms, and practice problem sets.",
          semester: "3rd",
          type: "Lecture Notes",
        },
        {
          title: "Database Management Systems (DBMS) - PYQ Solutions",
          subject: "DBMS",
          description: "Solved previous 5 years examination papers with SQL queries, Normalization proofs, and indexing questions.",
          semester: "4th",
          type: "Question Paper",
        },
        {
          title: "Compiler Design Complete Syllabus & Lab Manual",
          subject: "Compiler Design",
          description: "Lexical analysis, Yacc/Lex syntax analyzer examples, Code generation notes and syllabus roadmap.",
          semester: "6th",
          type: "Lab Manual",
        },
      ]);
    }

    const attendanceCount = await Attendance.countDocuments();
    if (attendanceCount === 0) {
      console.log("🌱 Seeding sample attendance records...");
      await Attendance.insertMany([
        {
          studentName: "Aman Verma",
          department: "B.Tech CSE",
          subject: "Compiler Design",
          totalClasses: 40,
          attendedClasses: 35,
          status: "Present",
        },
        {
          studentName: "Priya Sharma",
          department: "B.Tech IT",
          subject: "Compiler Design",
          totalClasses: 40,
          attendedClasses: 34,
          status: "Present",
        },
        {
          studentName: "Rahul Kumar",
          department: "BCA",
          subject: "Compiler Design",
          totalClasses: 40,
          attendedClasses: 25,
          status: "Absent",
        },
        {
          studentName: "Sneha Patel",
          department: "MCA",
          subject: "Compiler Design",
          totalClasses: 40,
          attendedClasses: 36,
          status: "Present",
        },
        {
          studentName: "Aman Verma",
          department: "B.Tech CSE",
          subject: "Operating Systems",
          totalClasses: 38,
          attendedClasses: 34,
          status: "Present",
        },
        {
          studentName: "Priya Sharma",
          department: "B.Tech IT",
          subject: "Operating Systems",
          totalClasses: 38,
          attendedClasses: 24,
          status: "Absent",
        },
        {
          studentName: "Aman Verma",
          department: "B.Tech CSE",
          subject: "Computer Networks",
          totalClasses: 36,
          attendedClasses: 31,
          status: "Present",
        },
        {
          studentName: "Aman Verma",
          department: "B.Tech CSE",
          subject: "Machine Learning",
          totalClasses: 42,
          attendedClasses: 38,
          status: "Present",
        },
        {
          studentName: "Aman Verma",
          department: "B.Tech CSE",
          subject: "Web Technologies",
          totalClasses: 35,
          attendedClasses: 32,
          status: "Present",
        },
      ]);
    }

    const projectCount = await Project.countDocuments();
    if (projectCount === 0) {
      console.log("🌱 Seeding sample student projects...");
      await Project.insertMany([
        {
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
        },
        {
          title: "Decentralized Credential Verification System",
          studentName: "Priya Sharma",
          studentEmail: "priya@campusconnect.edu",
          description: "Blockchain-powered degree and certificate issuance portal preventing forged academic credentials.",
          domain: "Blockchain",
          techStack: ["Ethereum", "Solidity", "Ethers.js", "Next.js"],
          githubUrl: "https://github.com",
          liveDemoUrl: "",
          status: "Ongoing",
          likes: 18,
        },
      ]);
    }
  } catch (err) {
    console.log("Seed Data Error:", err);
  }
}

// ===============================
// SERVER INITIALIZATION
// ===============================
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/CampusConnect";

mongoose
  .connect(MONGO_URI)
  .then(async () => {
    console.log("✅ MongoDB Connected Successfully to:", MONGO_URI);
    await seedDefaultData();
  })
  .catch((err) => {
    console.log("⚠️ MongoDB Connection Error (Running in fallback mode):", err.message);
  });

app.listen(PORT, () => {
  console.log(`🚀 Campus Connect Server running on http://localhost:${PORT}`);
});