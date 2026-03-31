const express = require("express");
const router = express.Router();

// Import the functions from your controller
const {
  createLesson,
  getLessonsByCourse
} = require("../controllers/lessonController");

// Import your auth middleware
const { auth, requireInstructor } = require("../middleware/authMiddleware");

// Create lesson (instructor only)
router.post("/", auth, requireInstructor, createLesson);

// Get lessons by course
router.get("/:courseId", getLessonsByCourse);

// Export the router so server.js can use it!
module.exports = router;