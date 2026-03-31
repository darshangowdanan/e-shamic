const express = require('express');
const router = express.Router();

const {
  createQuiz,
  getQuizByLesson,
  submitQuiz
} = require('../controllers/quizController');

const { auth, requireInstructor } = require('../middleware/authMiddleware');

// Create quiz
router.post('/', auth, requireInstructor, createQuiz);

// Get quiz
router.get('/:lessonId', auth, getQuizByLesson);

// Submit quiz
router.post('/submit', auth, submitQuiz);

module.exports = router;