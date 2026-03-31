const express = require("express");
const router = express.Router();

// 1. Import your Multer configuration
const upload = require("../middleware/multer");

const {
  createCourse,
  getCourses,
  getCourseById,
  getInstructorDashboard
} = require("../controllers/courseController");

const { auth, requireInstructor } = require("../middleware/authMiddleware");

// 2. Add upload.single('thumbnail') before createCourse
router.post("/", auth, requireInstructor, upload.single('thumbnail'), createCourse);

router.get("/instructor", auth, requireInstructor, getInstructorDashboard);

// Get all courses
router.get("/", getCourses);

// Get single course
router.get("/:id", getCourseById);

module.exports = router;