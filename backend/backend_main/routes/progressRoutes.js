const express = require('express');
const router = express.Router();

const {
  markProgress,
  getCourseProgress
} = require('../controllers/progressController');

const { auth } = require('../middleware/authMiddleware');

// Get course details, lessons, and progress for the learning page
router.get('/:courseId', auth, getCourseProgress);

// Mark a specific lesson as complete
router.post('/:courseId/lessons/:lessonId/complete', auth, markProgress);

module.exports = router;