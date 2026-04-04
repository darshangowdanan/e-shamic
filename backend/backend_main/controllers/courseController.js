const pool = require("../config/db");
const { successResponse, errorResponse } = require("../utils/response");
const { validateRequired } = require("../utils/validate");

// ==========================================
// CREATE COURSE
// ==========================================
exports.createCourse = async (req, res) => {
  let client;
  
  try {
    client = await pool.connect();
    const { title, description, category, level, curriculum, quizzes, price } = req.body;
    const instructor_id = req.user.id;

    const error = validateRequired(["title", "description", "category", "level"], req.body);
    if (error) return errorResponse(res, error, 400);

    const thumbnailPath = req.file ? `/uploads/${req.file.filename}` : null;

    await client.query('BEGIN');

    // 1. Insert main course
    const courseResult = await client.query(
      `INSERT INTO courses (title, description, category, level, thumbnail, instructor_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [title, description, category, level, thumbnailPath, instructor_id]
    );

    const newCourse = courseResult.rows[0];

    // 2. Insert Pricing
    if (price !== undefined) {
      await client.query(
        `INSERT INTO course_pricing (course_id, price) VALUES ($1, $2)`,
        [newCourse.id, price || 0]
      );
    }

    // 3. Insert Curriculum
    if (curriculum) {
      const parsedCurriculum = JSON.parse(curriculum);

      for (let sIdx = 0; sIdx < parsedCurriculum.length; sIdx++) {
        const section = parsedCurriculum[sIdx];
        
        const sectionResult = await client.query(
          `INSERT INTO course_sections (course_id, title, order_index)
           VALUES ($1, $2, $3) RETURNING id`,
          [newCourse.id, section.title, sIdx]
        );
        
        const sectionId = sectionResult.rows[0].id;

        for (let lIdx = 0; lIdx < section.lessons.length; lIdx++) {
          const lesson = section.lessons[lIdx];
          
          await client.query(
            `INSERT INTO course_lessons (section_id, title, content, video_url, type, duration, order_index)
             VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [
              sectionId, 
              lesson.title, 
              lesson.content || '', 
              lesson.video_url || '', 
              lesson.type || 'video',
              lesson.duration || '',
              lIdx
            ]
          );
        }
      }
    }

    // 4. Insert Quizzes
    if (quizzes) {
      const parsedQuizzes = JSON.parse(quizzes);
      
      if (parsedQuizzes.length > 0) {
        const quizSectionResult = await client.query(
          `INSERT INTO course_sections (course_id, title, order_index)
           VALUES ($1, $2, $3) RETURNING id`,
          [newCourse.id, "Course Assessments", 999] 
        );
        const quizSectionId = quizSectionResult.rows[0].id;

        for (let qIdx = 0; qIdx < parsedQuizzes.length; qIdx++) {
          const quiz = parsedQuizzes[qIdx];
          
          const lessonResult = await client.query(
            `INSERT INTO course_lessons (section_id, title, content, video_url, type, duration, order_index)
             VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
            [
              quizSectionId, 
              quiz.title, 
              'Quiz Assessment', 
              '', 
              'quiz',
              '',
              qIdx
            ]
          );
          const lessonId = lessonResult.rows[0].id;

          for (let i = 0; i < quiz.questions.length; i++) {
            const q = quiz.questions[i];
            await client.query(
              `INSERT INTO quizzes (lesson_id, question, option_a, option_b, option_c, option_d, correct_answer)
               VALUES ($1, $2, $3, $4, $5, $6, $7)`,
              [lessonId, q.question, q.option_a, q.option_b, q.option_c, q.option_d, q.correct_answer]
            );
          }
        }
      }
    }

    await client.query('COMMIT');
    return successResponse(res, newCourse, "Course created successfully", 201);

  } catch (err) {
    if (client) await client.query('ROLLBACK');
    console.error("Transaction failed, rolled back:", err);
    return errorResponse(res, "Server error");
  } finally {
    if (client) client.release();
  }
};

// ==========================================
// GET ALL COURSES
// ==========================================
exports.getCourses = async (req, res) => {
  try {
    const result = await pool.query(`SELECT * FROM courses`);
    return successResponse(res, result.rows, "Courses fetched");
  } catch (err) {
    console.error(err);
    return errorResponse(res, "Server error");
  }
};

// ==========================================
// GET SINGLE COURSE
// ==========================================
exports.getCourseById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`SELECT * FROM courses WHERE id = $1`, [id]);

    if (result.rows.length === 0) {
      return errorResponse(res, "Course not found", 404);
    }

    return successResponse(res, result.rows[0], "Course fetched");
  } catch (err) {
    console.error(err);
    return errorResponse(res, "Server error");
  }
};

// ==========================================
// GET INSTRUCTOR DASHBOARD (DYNAMIC REVENUE CALCULATION)
// ==========================================
exports.getInstructorDashboard = async (req, res) => {
  try {
    const instructorId = req.user.id;

    // 1. Get courses list with aggregated stats
    // Revenue is calculated dynamically: count(enrollments) * price
    const result = await pool.query(`
      SELECT 
        c.id, c.title, c.thumbnail,
        COALESCE(cp.price, 0) as price,
        COUNT(DISTINCT e.user_id) as students,
        (COUNT(DISTINCT e.user_id) * COALESCE(cp.price, 0)) as revenue,
        COALESCE(AVG(r.rating), 0) as rating
      FROM courses c
      LEFT JOIN course_pricing cp ON c.id = cp.course_id
      LEFT JOIN enrollments e ON c.id = e.course_id
      LEFT JOIN reviews r ON c.id = r.course_id
      WHERE c.instructor_id = $1
      GROUP BY c.id, cp.price
    `, [instructorId]);

    // 2. Get top-level dashboard stats
    // We use safe subqueries to prevent duplication issues from joins
    const stats = await pool.query(`
      SELECT 
        (SELECT COUNT(id) FROM courses WHERE instructor_id = $1) as total_courses,
        (SELECT COUNT(DISTINCT user_id) FROM enrollments e JOIN courses c ON e.course_id = c.id WHERE c.instructor_id = $1) as total_students,
        (SELECT COALESCE(SUM(cp.price), 0) FROM enrollments e JOIN courses c ON e.course_id = c.id LEFT JOIN course_pricing cp ON c.id = cp.course_id WHERE c.instructor_id = $1) as total_revenue
    `, [instructorId]);

    // 3. GET MONTHLY ENROLLMENTS
    const monthlyEnrollments = await pool.query(`
      SELECT EXTRACT(MONTH FROM e.enrolled_at) as month, COUNT(DISTINCT e.user_id) as count
      FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      WHERE c.instructor_id = $1 AND EXTRACT(YEAR FROM e.enrolled_at) = EXTRACT(YEAR FROM CURRENT_DATE)
      GROUP BY month
      ORDER BY month
    `, [instructorId]);

    // 4. GET MONTHLY REVENUE (Dynamically summing course price at time of enrollment)
    const monthlyRevenue = await pool.query(`
      SELECT EXTRACT(MONTH FROM e.enrolled_at) as month, COALESCE(SUM(cp.price), 0) as revenue
      FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      LEFT JOIN course_pricing cp ON c.id = cp.course_id
      WHERE c.instructor_id = $1 AND EXTRACT(YEAR FROM e.enrolled_at) = EXTRACT(YEAR FROM CURRENT_DATE)
      GROUP BY month
      ORDER BY month
    `, [instructorId]);

    // 5. GET RECENT SALES (Joining enrollment with course price)
    const recentSales = await pool.query(`
      SELECT c.title as course, COALESCE(cp.price, 0) as amount, e.enrolled_at as time
      FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      LEFT JOIN course_pricing cp ON c.id = cp.course_id
      WHERE c.instructor_id = $1
      ORDER BY e.enrolled_at DESC
      LIMIT 5
    `, [instructorId]);

    return successResponse(res, {
      courses: result.rows,
      stats: stats.rows[0],
      analytics: {
        monthlyEnrollments: monthlyEnrollments.rows,
        monthlyRevenue: monthlyRevenue.rows,
        recentSales: recentSales.rows
      }
    }, "Instructor dashboard data");

  } catch (err) {
    console.error(err);
    return errorResponse(res, "Server error");
  }
};

// ==========================================
// GET FULL COURSE DETAILS (FOR EDITING)
// ==========================================
exports.getFullCourseById = async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`[EDIT GET] Fetching full details for Course ID: ${id}`);
    
    // 1. Get Base Course
    const courseResult = await pool.query(`SELECT * FROM courses WHERE id = $1`, [id]);
    if (courseResult.rows.length === 0) return errorResponse(res, "Course not found", 404);
    const course = courseResult.rows[0];

    // 2. Get Price
    const priceResult = await pool.query(`SELECT price FROM course_pricing WHERE course_id = $1`, [id]);
    course.price = priceResult.rows.length > 0 ? priceResult.rows[0].price : 0;

    // 3. Get Curriculum (Sections and Lessons)
    const sectionsResult = await pool.query(
      `SELECT * FROM course_sections WHERE course_id = $1 AND title != 'Course Assessments' ORDER BY order_index ASC`, 
      [id]
    );
    console.log(`[EDIT GET] Found ${sectionsResult.rows.length} Curriculum Sections`);
    
    const curriculum = [];
    for (let section of sectionsResult.rows) {
      const lessonsResult = await pool.query(
        `SELECT * FROM course_lessons WHERE section_id = $1 ORDER BY order_index ASC`,
        [section.id]
      );
      curriculum.push({
        id: section.id,
        title: section.title,
        lessons: lessonsResult.rows
      });
    }
    course.curriculum = curriculum;

    // 4. Get Quizzes
    const quizSectionResult = await pool.query(
      `SELECT * FROM course_sections WHERE course_id = $1 AND title = 'Course Assessments'`, 
      [id]
    );
    
    const quizzes = [];
    if (quizSectionResult.rows.length > 0) {
      const quizSectionId = quizSectionResult.rows[0].id;
      const quizLessonsResult = await pool.query(
        `SELECT * FROM course_lessons WHERE section_id = $1 ORDER BY order_index ASC`,
        [quizSectionId]
      );

      for (let quizLesson of quizLessonsResult.rows) {
        const questionsResult = await pool.query(
          `SELECT * FROM quizzes WHERE lesson_id = $1`,
          [quizLesson.id]
        );
        quizzes.push({
          id: quizLesson.id,
          title: quizLesson.title,
          questions: questionsResult.rows
        });
      }
    }
    course.quizzes = quizzes;
    console.log(`[EDIT GET] Found ${quizzes.length} Quizzes`);

    return successResponse(res, course, "Full course fetched successfully");
  } catch (err) {
    console.error("[EDIT GET ERROR]:", err);
    return errorResponse(res, "Server error");
  }
};


// ==========================================
// UPDATE EXISTING COURSE (PUT)
// ==========================================
exports.updateCourse = async (req, res) => {
  let client;
  try {
    client = await pool.connect();
    const courseId = req.params.id;
    const { title, description, category, level, curriculum, quizzes, price } = req.body;
    const instructor_id = req.user.id;

    // Ensure instructor actually owns this course
    const ownerCheck = await client.query(`SELECT id FROM courses WHERE id = $1 AND instructor_id = $2`, [courseId, instructor_id]);
    if (ownerCheck.rows.length === 0) return errorResponse(res, "Unauthorized or Course not found", 403);

    const error = validateRequired(["title", "description", "category", "level"], req.body);
    if (error) return errorResponse(res, error, 400);

    await client.query('BEGIN');

    // 1. Update Basic Info
    if (req.file) {
      const thumbnailPath = `/uploads/${req.file.filename}`;
      await client.query(
        `UPDATE courses SET title = $1, description = $2, category = $3, level = $4, thumbnail = $5 WHERE id = $6`,
        [title, description, category, level, thumbnailPath, courseId]
      );
    } else {
      await client.query(
        `UPDATE courses SET title = $1, description = $2, category = $3, level = $4 WHERE id = $5`,
        [title, description, category, level, courseId]
      );
    }

    // 2. Update Pricing
    if (price !== undefined) {
      const priceCheck = await client.query(`SELECT id FROM course_pricing WHERE course_id = $1`, [courseId]);
      if (priceCheck.rows.length > 0) {
        await client.query(`UPDATE course_pricing SET price = $1 WHERE course_id = $2`, [price, courseId]);
      } else {
        await client.query(`INSERT INTO course_pricing (course_id, price) VALUES ($1, $2)`, [courseId, price]);
      }
    }

    // 3. BULLETPROOF WIPE: Delete related data safely to avoid foreign key constraints
    await client.query(`
      DELETE FROM progress WHERE lesson_id IN (
        SELECT id FROM course_lessons WHERE section_id IN (
          SELECT id FROM course_sections WHERE course_id = $1
        )
      )
    `, [courseId]);

    await client.query(`
      DELETE FROM quiz_attempts WHERE lesson_id IN (
        SELECT id FROM course_lessons WHERE section_id IN (
          SELECT id FROM course_sections WHERE course_id = $1
        )
      )
    `, [courseId]);

    await client.query(`
      DELETE FROM quizzes WHERE lesson_id IN (
        SELECT id FROM course_lessons WHERE section_id IN (
          SELECT id FROM course_sections WHERE course_id = $1
        )
      )
    `, [courseId]);

    await client.query(`
      DELETE FROM course_lessons WHERE section_id IN (
        SELECT id FROM course_sections WHERE course_id = $1
      )
    `, [courseId]);

    await client.query(`DELETE FROM course_sections WHERE course_id = $1`, [courseId]);

    // 4. RE-INSERT CURRICULUM
    if (curriculum) {
      const parsedCurriculum = JSON.parse(curriculum);
      for (let sIdx = 0; sIdx < parsedCurriculum.length; sIdx++) {
        const section = parsedCurriculum[sIdx];
        const sectionResult = await client.query(
          `INSERT INTO course_sections (course_id, title, order_index) VALUES ($1, $2, $3) RETURNING id`,
          [courseId, section.title, sIdx]
        );
        const sectionId = sectionResult.rows[0].id;

        for (let lIdx = 0; lIdx < section.lessons.length; lIdx++) {
          const lesson = section.lessons[lIdx];
          await client.query(
            `INSERT INTO course_lessons (section_id, title, content, video_url, type, duration, order_index)
             VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [sectionId, lesson.title, lesson.content || '', lesson.video_url || '', lesson.type || 'video', lesson.duration || '', lIdx]
          );
        }
      }
    }

    // 5. RE-INSERT QUIZZES
    if (quizzes) {
      const parsedQuizzes = JSON.parse(quizzes);
      if (parsedQuizzes.length > 0) {
        const quizSectionResult = await client.query(
          `INSERT INTO course_sections (course_id, title, order_index) VALUES ($1, $2, $3) RETURNING id`,
          [courseId, "Course Assessments", 999]
        );
        const quizSectionId = quizSectionResult.rows[0].id;

        for (let qIdx = 0; qIdx < parsedQuizzes.length; qIdx++) {
          const quiz = parsedQuizzes[qIdx];
          const lessonResult = await client.query(
            `INSERT INTO course_lessons (section_id, title, content, video_url, type, duration, order_index)
             VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
            [quizSectionId, quiz.title, 'Quiz Assessment', '', 'quiz', '', qIdx]
          );
          const lessonId = lessonResult.rows[0].id;

          for (let i = 0; i < quiz.questions.length; i++) {
            const q = quiz.questions[i];
            await client.query(
              `INSERT INTO quizzes (lesson_id, question, option_a, option_b, option_c, option_d, correct_answer)
               VALUES ($1, $2, $3, $4, $5, $6, $7)`,
              [lessonId, q.question, q.option_a, q.option_b, q.option_c, q.option_d, q.correct_answer]
            );
          }
        }
      }
    }

    await client.query('COMMIT');
    return successResponse(res, null, "Course updated successfully", 200);

  } catch (err) {
    if (client) await client.query('ROLLBACK');
    console.error("Update failed:", err);
    return errorResponse(res, "Server error");
  } finally {
    if (client) client.release();
  }
};


// ==========================================
// DELETE EXISTING COURSE
// ==========================================
exports.deleteCourse = async (req, res) => {
  let client;
  try {
    client = await pool.connect();
    const courseId = req.params.id;
    const instructor_id = req.user.id;

    // 1. Ensure instructor actually owns this course before allowing deletion
    const ownerCheck = await client.query(`SELECT id FROM courses WHERE id = $1 AND instructor_id = $2`, [courseId, instructor_id]);
    if (ownerCheck.rows.length === 0) {
      return errorResponse(res, "Unauthorized or Course not found", 403);
    }

    await client.query('BEGIN');

    // 2. Safely wipe associated nested table data (Cascading effect)

    // Clear Answers and Questions
    await client.query(`DELETE FROM answers WHERE question_id IN (SELECT id FROM questions WHERE course_id = $1)`, [courseId]);
    await client.query(`DELETE FROM questions WHERE course_id = $1`, [courseId]);

    // Clear Progress & Quiz Attempts attached to Course Lessons
    await client.query(`
      DELETE FROM progress WHERE lesson_id IN (
        SELECT id FROM course_lessons WHERE section_id IN (
          SELECT id FROM course_sections WHERE course_id = $1
        )
      )
    `, [courseId]);

    await client.query(`
      DELETE FROM quiz_attempts WHERE lesson_id IN (
        SELECT id FROM course_lessons WHERE section_id IN (
          SELECT id FROM course_sections WHERE course_id = $1
        )
      )
    `, [courseId]);

    // Clear Enrollments & Reviews & Payments
    await client.query(`DELETE FROM reviews WHERE course_id = $1`, [courseId]);
    await client.query(`DELETE FROM enrollments WHERE course_id = $1`, [courseId]);
    await client.query(`DELETE FROM payments WHERE course_id = $1`, [courseId]);
    
    // Clear Curriculum Data
    await client.query(`
      DELETE FROM quizzes WHERE lesson_id IN (
        SELECT id FROM course_lessons WHERE section_id IN (
          SELECT id FROM course_sections WHERE course_id = $1
        )
      )
    `, [courseId]);

    await client.query(`
      DELETE FROM course_lessons WHERE section_id IN (
        SELECT id FROM course_sections WHERE course_id = $1
      )
    `, [courseId]);

    await client.query(`DELETE FROM course_sections WHERE course_id = $1`, [courseId]);
    await client.query(`DELETE FROM course_pricing WHERE course_id = $1`, [courseId]);
    
    // Finally, delete the actual course
    await client.query(`DELETE FROM courses WHERE id = $1`, [courseId]);

    await client.query('COMMIT');
    return successResponse(res, null, "Course deleted successfully", 200);

  } catch (err) {
    if (client) await client.query('ROLLBACK');
    console.error("Delete failed:", err);
    return errorResponse(res, "Server error during deletion");
  } finally {
    if (client) client.release();
  }
};