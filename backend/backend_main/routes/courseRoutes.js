const express = require("express");
const router = express.Router();

// 1. Import your Multer configuration
const upload = require("../middleware/multer");

const {
  createCourse,
  getCourses,
  getCourseById,
  getInstructorDashboard,
  getFullCourseById,  
  updateCourse,
  deleteCourse // ✅ ADDED DELETE COURSE EXPORT
} = require("../controllers/courseController");

const { auth, requireInstructor } = require("../middleware/authMiddleware");

// Create course
router.post("/", auth, requireInstructor, upload.single('thumbnail'), createCourse);

// Get instructor dashboard
router.get("/instructor", auth, requireInstructor, getInstructorDashboard);

// Get all courses
router.get("/", getCourses);

// Get FULL course details (including curriculum) for editing
router.get("/:id/full", auth, requireInstructor, getFullCourseById);

// Get single course
router.get("/:id", getCourseById);

// Update a course (PUT)
router.put("/:id", auth, requireInstructor, upload.single('thumbnail'), updateCourse);

// Delete a course (DELETE)
router.delete("/:id", auth, requireInstructor, deleteCourse); // ✅ ADDED DELETE ROUTE

module.exports = router;