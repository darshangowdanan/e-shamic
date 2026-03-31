const express = require('express');
const router = express.Router();

const {
  markProgress,
  getCourseProgress
} = require('../controllers/progressController');

const { auth } = require('../middleware/authMiddleware');

// Mark lesson complete
router.post('/', auth, markProgress);

// Get course progress
router.get('/:courseId', auth, getCourseProgress);

module.exports = router;