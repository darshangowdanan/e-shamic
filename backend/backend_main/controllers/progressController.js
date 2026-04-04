const pool = require("../config/db");
const { successResponse, errorResponse } = require("../utils/response");

// ==========================================
// GET COURSE PROGRESS & LESSONS
// ==========================================
exports.getCourseProgress = async (req, res) => {
  try {
    const courseId = req.params.courseId;
    const userId = req.user.id;

    // 1. Verify that the user is actually enrolled in this course
    const enrollmentCheck = await pool.query(
      `SELECT id FROM enrollments WHERE course_id = $1 AND user_id = $2`,
      [courseId, userId]
    );

    if (enrollmentCheck.rows.length === 0) {
      return errorResponse(res, "You are not enrolled in this course.", 403);
    }

    // 2. Fetch Course Details
    const courseResult = await pool.query(
      `SELECT c.id, c.title, u.name as instructor_name
       FROM courses c
       JOIN users u ON c.instructor_id = u.id
       WHERE c.id = $1`,
      [courseId]
    );

    if (courseResult.rows.length === 0) {
      return errorResponse(res, "Course not found", 404);
    }

    const course = courseResult.rows[0];

    // 3. Fetch all Lessons for this course in the correct order
    const lessonsResult = await pool.query(
      `SELECT l.id, l.title, l.duration, l.video_url, l.content, s.order_index as section_order, l.order_index as lesson_order
       FROM course_lessons l
       JOIN course_sections s ON l.section_id = s.id
       WHERE s.course_id = $1 AND s.title != 'Course Assessments'
       ORDER BY s.order_index ASC, l.order_index ASC`,
      [courseId]
    );

    const lessons = lessonsResult.rows;

    // 4. Fetch the User's Progress for these lessons
    const progressResult = await pool.query(
      `SELECT lesson_id FROM progress WHERE user_id = $1 AND completed = true`,
      [userId]
    );
    
    // Store completed lesson IDs in a Set for quick lookup
    const completedLessonIds = new Set(progressResult.rows.map(p => p.lesson_id));

    // 5. Calculate Locking Logic & Format Lessons
    let isNextLocked = false;
    let completedCount = 0;

    const formattedLessons = lessons.map((lesson, index) => {
      const isCompleted = completedLessonIds.has(lesson.id);
      if (isCompleted) completedCount++;

      // A lesson is locked if the previous lesson was NOT completed.
      // The first lesson (index 0) is always unlocked.
      const isLocked = index === 0 ? false : isNextLocked;

      // If the current lesson is not completed, we must lock all the subsequent ones.
      if (!isCompleted) {
        isNextLocked = true;
      }

      return {
        id: lesson.id,
        title: lesson.title,
        duration: lesson.duration,
        video_url: lesson.video_url,
        content: lesson.content,
        is_completed: isCompleted,
        is_locked: isLocked
      };
    });

    // 6. Calculate Overall Progress Percentage
    const progressPercentage = lessons.length > 0 ? Math.round((completedCount / lessons.length) * 100) : 0;

    const data = {
      id: course.id,
      title: course.title,
      instructor_name: course.instructor_name,
      progress: progressPercentage,
      lessons: formattedLessons
    };

    return successResponse(res, data, "Course learning data fetched successfully");

  } catch (err) {
    console.error("Learn Fetch Error:", err);
    return errorResponse(res, "Server error while fetching course data");
  }
};

// ==========================================
// MARK LESSON AS COMPLETE
// ==========================================
exports.markProgress = async (req, res) => {
  try {
    const { courseId, lessonId } = req.params;
    const userId = req.user.id;

    // 1. Ensure user is enrolled
    const enrollmentCheck = await pool.query(
      `SELECT id FROM enrollments WHERE course_id = $1 AND user_id = $2`,
      [courseId, userId]
    );

    if (enrollmentCheck.rows.length === 0) {
      return errorResponse(res, "You are not enrolled in this course.", 403);
    }

    // 2. Check if progress already exists to avoid duplicates
    const existingProgress = await pool.query(
      `SELECT id FROM progress WHERE user_id = $1 AND lesson_id = $2`,
      [userId, lessonId]
    );

    // 3. Insert into progress table if it doesn't exist yet
    if (existingProgress.rows.length === 0) {
      await pool.query(
        `INSERT INTO progress (user_id, lesson_id, completed, completed_at)
         VALUES ($1, $2, true, NOW())`,
        [userId, lessonId]
      );
    }

    return successResponse(res, null, "Lesson marked as complete");
  } catch (err) {
    console.error("Mark Complete Error:", err);
    return errorResponse(res, "Server error while updating progress");
  }
};