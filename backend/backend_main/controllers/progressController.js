const db = require('../config/db');

// Mark lesson as completed
const markProgress = async (req, res) => {
  try {
    const userId = req.user.id;
    const { lesson_id } = req.body;

    if (!lesson_id) {
      return res.status(400).json({ message: 'lesson_id is required' });
    }

    const result = await db.query(
      `INSERT INTO progress (user_id, lesson_id)
       VALUES ($1, $2)
       ON CONFLICT (user_id, lesson_id) DO NOTHING
       RETURNING *`,
      [userId, lesson_id]
    );

    if (result.rows.length === 0) {
      return res.status(200).json({ message: 'Already completed' });
    }

    res.status(201).json({
      message: 'Progress marked',
      progress: result.rows[0],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get course progress
const getCourseProgress = async (req, res) => {
  try {
    const userId = req.user.id;
    const { courseId } = req.params;

    const totalLessons = await db.query(
      `SELECT COUNT(*) FROM lessons WHERE course_id = $1`,
      [courseId]
    );

    const completedLessons = await db.query(
      `SELECT COUNT(*) 
       FROM progress p
       JOIN lessons l ON p.lesson_id = l.id
       WHERE p.user_id = $1 AND l.course_id = $2`,
      [userId, courseId]
    );

    res.json({
      total_lessons: parseInt(totalLessons.rows[0].count),
      completed_lessons: parseInt(completedLessons.rows[0].count),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  markProgress,
  getCourseProgress,
};