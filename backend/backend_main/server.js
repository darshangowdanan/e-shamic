const express = require("express");
const cors = require("cors");
require("dotenv").config();
const path = require("path");

const pool = require("./config/db");

// Routes
const authRoutes = require("./routes/authRoutes");
const courseRoutes = require("./routes/courseRoutes");
const lessonRoutes = require("./routes/lessonRoutes");
const enrollmentRoutes = require("./routes/enrollmentRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const progressRoutes = require("./routes/progressRoutes");
const quizRoutes = require("./routes/quizRoutes");
const certificateRoutes = require("./routes/certificateRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Serve uploaded files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/lessons", lessonRoutes);
app.use("/api/enrollments", enrollmentRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/quiz", quizRoutes);

// ✅ FIX 1: Changed to plural 'certificates'
app.use("/api/certificates", certificateRoutes);

// Root
app.get("/", (req, res) => {
  res.send("API Running");
});

// DB connection
pool.connect()
  .then(() => console.log("Database connected"))
  .catch(err => console.error("DB connection error:", err));

// ✅ FIX 2: Changed to port 5001 so the frontend can talk to it
const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});