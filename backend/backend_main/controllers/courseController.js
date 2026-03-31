const pool = require("../config/db");
const { successResponse, errorResponse } = require("../utils/response");
const { validateRequired } = require("../utils/validate");

// CREATE COURSE
exports.createCourse = async (req, res) => {
  // Grab a dedicated client from the pool for our transaction
  let client;
  
  try {
    client = await pool.connect();
    
    // 1. Grab all fields from the request body, including quizzes and price
    const { title, description, category, level, curriculum, quizzes, price } = req.body;
    const instructor_id = req.user.id;

    // 2. Validate all required fields
    const error = validateRequired(["title", "description", "category", "level"], req.body);
    if (error) return errorResponse(res, error, 400);

    // 3. Grab the local file path created by Multer (if an image was uploaded)
    const thumbnailPath = req.file ? `/uploads/${req.file.filename}` : null;

    // START TRANSACTION
    await client.query('BEGIN');

    // 4. Insert the main course into the database
    const courseResult = await client.query(
      `INSERT INTO courses (title, description, category, level, thumbnail, instructor_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [title, description, category, level, thumbnailPath, instructor_id]
    );

    const newCourse = courseResult.rows[0];

    // 4.5 Insert Pricing
    if (price !== undefined) {
      await client.query(
        `INSERT INTO course_pricing (course_id, price) VALUES ($1, $2)`,
        [newCourse.id, price || 0]
      );
    }

    // 5. Insert Nested Curriculum (Sections -> Lessons)
    if (curriculum) {
      const parsedCurriculum = JSON.parse(curriculum);

      // Loop through the SECTIONS
      for (let sIdx = 0; sIdx < parsedCurriculum.length; sIdx++) {
        const section = parsedCurriculum[sIdx];
        
        // Insert into course_sections
        const sectionResult = await client.query(
          `INSERT INTO course_sections (course_id, title, order_index)
           VALUES ($1, $2, $3) RETURNING id`,
          [newCourse.id, section.title, sIdx]
        );
        
        const sectionId = sectionResult.rows[0].id;

        // Loop through the LESSONS inside this specific section
        for (let lIdx = 0; lIdx < section.lessons.length; lIdx++) {
          const lesson = section.lessons[lIdx];
          
          // Insert into course_lessons using the sectionId
          await client.query(
            `INSERT INTO course_lessons (section_id, title, content, video_url, order_index)
             VALUES ($1, $2, $3, $4, $5)`,
            [sectionId, lesson.title, lesson.content || '', lesson.video_url || '', lIdx]
          );
        }
      }
    }

    // 6. Insert Quizzes
    if (quizzes) {
      const parsedQuizzes = JSON.parse(quizzes);
      
      if (parsedQuizzes.length > 0) {
        // Create a dedicated "Assessments" section at the end of the course
        const quizSectionResult = await client.query(
          `INSERT INTO course_sections (course_id, title, order_index)
           VALUES ($1, $2, $3) RETURNING id`,
          [newCourse.id, "Course Assessments", 999] // 999 puts it at the end
        );
        const quizSectionId = quizSectionResult.rows[0].id;

        for (let qIdx = 0; qIdx < parsedQuizzes.length; qIdx++) {
          const quiz = parsedQuizzes[qIdx];
          
          // A Quiz acts as a Lesson in your database
          const lessonResult = await client.query(
            `INSERT INTO course_lessons (section_id, title, content, video_url, order_index)
             VALUES ($1, $2, $3, $4, $5) RETURNING id`,
            [quizSectionId, quiz.title, 'Quiz Assessment', '', qIdx]
          );
          const lessonId = lessonResult.rows[0].id;

          // Insert all questions into the 'quizzes' table tied to this lessonId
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

    // COMMIT TRANSACTION (Save everything permanently!)
    await client.query('COMMIT');

    return successResponse(res, newCourse, "Course created successfully", 201);

  } catch (err) {
    // ROLLBACK TRANSACTION (If anything failed, undo the course creation)
    if (client) await client.query('ROLLBACK');
    console.error("Transaction failed, rolled back:", err);
    return errorResponse(res, "Server error");
  } finally {
    // Release the client back to the pool
    if (client) client.release();
  }
};

// GET ALL COURSES
exports.getCourses = async (req, res) => {
  try {
    const result = await pool.query(`SELECT * FROM courses`);
    return successResponse(res, result.rows, "Courses fetched");
  } catch (err) {
    console.error(err);
    return errorResponse(res, "Server error");
  }
};

// GET SINGLE COURSE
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

// GET INSTRUCTOR DASHBOARD
exports.getInstructorDashboard = async (req, res) => {
  try {
    const instructorId = req.user.id;

    //  Get courses + students + revenue + rating
    const result = await pool.query(`
      SELECT 
        c.id, c.title, c.thumbnail,
        COALESCE(cp.price, 0) as price,
        COUNT(DISTINCT e.user_id) as students,
        COALESCE(SUM(p.amount), 0) as revenue,
        COALESCE(AVG(r.rating), 0) as rating
      FROM courses c
      LEFT JOIN course_pricing cp ON c.id = cp.course_id
      LEFT JOIN enrollments e ON c.id = e.course_id
      LEFT JOIN payments p ON c.id = p.course_id
      LEFT JOIN reviews r ON c.id = r.course_id
      WHERE c.instructor_id = $1
      GROUP BY c.id, cp.price
    `, [instructorId]);

    // ✅ total stats
    const stats = await pool.query(`
      SELECT 
        COUNT(DISTINCT c.id) as total_courses,
        COUNT(DISTINCT e.user_id) as total_students,
        COALESCE(SUM(p.amount), 0) as total_revenue
      FROM courses c
      LEFT JOIN enrollments e ON c.id = e.course_id
      LEFT JOIN payments p ON c.id = p.course_id
      WHERE c.instructor_id = $1
    `, [instructorId]);

    return successResponse(res, {
      courses: result.rows,
      stats: stats.rows[0]
    }, "Instructor dashboard data");

  } catch (err) {
    console.error(err);
    return errorResponse(res, "Server error");
  }
};