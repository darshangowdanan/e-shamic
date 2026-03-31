const db = require('../config/db');

// Create quiz (instructor)
const createQuiz = async (req, res) => {
  try {
    const { lesson_id, question, option_a, option_b, option_c, option_d, correct_answer } = req.body;

    const result = await db.query(
      `INSERT INTO quizzes (lesson_id, question, option_a, option_b, option_c, option_d, correct_answer)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING *`,
      [lesson_id, question, option_a, option_b, option_c, option_d, correct_answer]
    );

    res.status(201).json({
      message: "Quiz created",
      quiz: result.rows[0]
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Get quiz (no answers)
const getQuizByLesson = async (req, res) => {
  try {
    const { lessonId } = req.params;

    const result = await db.query(
      `SELECT id, question, option_a, option_b, option_c, option_d
       FROM quizzes WHERE lesson_id = $1`,
      [lessonId]
    );

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Submit quiz + SAVE SCORE
const submitQuiz = async (req, res) => {
  try {
    const userId = req.user.id;
    const { lesson_id, answers } = req.body;

    let score = 0;

    for (let ans of answers) {
      const result = await db.query(
        `SELECT correct_answer FROM quizzes WHERE id = $1`,
        [ans.quiz_id]
      );

      if (result.rows[0].correct_answer === ans.selected_option) {
        score++;
      }
    }

    const total = answers.length;

    // SAVE ATTEMPT
    await db.query(
      `INSERT INTO quiz_attempts (user_id, lesson_id, score, total)
       VALUES ($1, $2, $3, $4)`,
      [userId, lesson_id, score, total]
    );

    res.json({
      message: "Quiz submitted",
      score,
      total
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  createQuiz,
  getQuizByLesson,
  submitQuiz
};