const pool = require("../config/db");
const { successResponse, errorResponse } = require("../utils/response");

// CREATE INDIVIDUAL LESSON
exports.createLesson = async (req, res) => {
  try {
    // ✅ UPDATE 1: Extract type and duration from req.body
    const { section_id, title, content, video_url, type, duration, order_index } = req.body;

    if (!section_id || !title) {
      return errorResponse(res, "Section ID and Title are required", 400);
    }

    // ✅ UPDATE 2: Add type and duration to the INSERT query
    const result = await pool.query(
      `INSERT INTO course_lessons (section_id, title, content, video_url, type, duration, order_index)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        section_id, 
        title, 
        content || '', 
        video_url || '', 
        type || 'video', // NEW
        duration || '',  // NEW
        order_index || 0
      ]
    );

    return successResponse(res, result.rows[0], "Lesson created", 201);

  } catch (err) {
    console.error(err);
    return errorResponse(res, "Server error");
  }
};

// GET LESSONS BY COURSE
exports.getLessonsByCourse = async (req, res) => {
  try {
    const { courseId } = req.params;

    // Join the tables to get all lessons that belong to sections in this course
    const result = await pool.query(
      `SELECT cl.* FROM course_lessons cl
       JOIN course_sections cs ON cl.section_id = cs.id
       WHERE cs.course_id = $1
       ORDER BY cs.order_index ASC, cl.order_index ASC`,
      [courseId]
    );

    return successResponse(res, result.rows, "Lessons fetched");

  } catch (err) {
    console.error(err);
    return errorResponse(res, "Server error");
  }
};