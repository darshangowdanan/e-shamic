const express = require("express");
const router = express.Router();

const {
  enrollCourse,
  getUserEnrollments
} = require("../controllers/enrollmentController");

const { auth } = require("../middleware/authMiddleware");

// Enroll in course
router.post("/", auth, enrollCourse);

// Get user's enrolled courses
router.get("/", auth, getUserEnrollments);

module.exports = router;