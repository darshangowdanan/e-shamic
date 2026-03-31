const pool = require("../config/db");

// ENROLL USER
exports.enrollCourse = async (req, res) => {
  try {
    const user_id = req.user.id;
    const { course_id } = req.body;

    const result = await pool.query(
      `INSERT INTO enrollments (user_id, course_id)
       VALUES ($1, $2)
       RETURNING *`,
      [user_id, course_id]
    );

    res.status(201).json({
      success: true,
      data: result.rows[0]
    });

  } catch (err) {
    // Handle duplicate enrollment
    if (err.code === "23505") {
      return res.status(400).json({
        success: false,
        message: "Already enrolled in this course"
      });
    }

    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};


// GET USER ENROLLMENTS
exports.getUserEnrollments = async (req, res) => {
  try {
    const user_id = req.user.id;

    const result = await pool.query(
      `SELECT c.*
       FROM enrollments e
       JOIN courses c ON e.course_id = c.id
       WHERE e.user_id = $1`,
      [user_id]
    );

    res.json({
      success: true,
      data: result.rows
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};


// OPTIONAL: CLEAR ALL ENROLLMENTS (for testing only)
exports.clearEnrollments = async (req, res) => {
  try {
    await pool.query(`DELETE FROM enrollments`);

    res.json({
      success: true,
      message: "All enrollments cleared"
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};