const pool = require("../config/db");
const { successResponse, errorResponse } = require("../utils/response");
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

/**
 * ISSUE & GENERATE CERTIFICATE
 * 1. Checks if the course is 100% complete
 * 2. Saves the record to the 'certificates' table
 * 3. Generates a professional PDF file using PDFKit
 */
exports.issueCertificate = async (req, res) => {
  try {
    const { courseId } = req.body;
    const userId = req.user.id;

    if (!courseId) {
      return errorResponse(res, "Course ID is required", 400);
    }

    // 1. Get user and course details
    const userResult = await pool.query(`SELECT name FROM users WHERE id = $1`, [userId]);
    const courseResult = await pool.query(`SELECT title FROM courses WHERE id = $1`, [courseId]);

    if (userResult.rows.length === 0 || courseResult.rows.length === 0) {
      return errorResponse(res, "User or Course not found", 404);
    }

    const userName = userResult.rows[0].name;
    const courseTitle = courseResult.rows[0].title;

    // 2. Double check progress is actually 100% (Safety check)
    // ✅ FIX: Exclude 'Course Assessments' so backend matches frontend math
    const lessonsCount = await pool.query(
      `SELECT COUNT(l.id) FROM course_lessons l 
       JOIN course_sections s ON l.section_id = s.id 
       WHERE s.course_id = $1 AND s.title != 'Course Assessments'`, [courseId]
    );
    
    const completedCount = await pool.query(
      `SELECT COUNT(p.id) FROM progress p
       JOIN course_lessons l ON p.lesson_id = l.id
       JOIN course_sections s ON l.section_id = s.id
       WHERE s.course_id = $1 AND s.title != 'Course Assessments' AND p.user_id = $2 AND p.completed = true`,
      [courseId, userId]
    );

    // Convert counts to integers for comparison
    const totalLessons = parseInt(lessonsCount.rows[0].count);
    const totalCompleted = parseInt(completedCount.rows[0].count);

    if (totalCompleted < totalLessons || totalLessons === 0) {
      return errorResponse(res, "Course not fully completed yet.", 400);
    }

    // 3. Insert/Update certificates table
    const dbResult = await pool.query(
      `INSERT INTO certificates (user_id, course_id)
       VALUES ($1, $2)
       ON CONFLICT (user_id, course_id) DO UPDATE SET issued_at = NOW()
       RETURNING *`,
      [userId, courseId]
    );

    // 4. PDF GENERATION
    const fileName = `certificate_${userId}_${courseId}.pdf`;
    const uploadsDir = path.join(__dirname, '../uploads');
    
    // Ensure uploads directory exists
    if (!fs.existsSync(uploadsDir)){
        fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const filePath = path.join(uploadsDir, fileName);
    const doc = new PDFDocument({ layout: 'landscape', size: 'A4' });
    const stream = fs.createWriteStream(filePath);

    doc.pipe(stream);

    // --- Elegant PDF Styling ---
    // Background Border
    doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40).lineWidth(4).stroke('#B45309'); 

    doc.moveDown(3);
    doc.fontSize(36).fillColor('#1E1B4B').text('E-SHAMIC ACADEMY', { align: 'center' });
    
    doc.moveDown(1);
    doc.fontSize(20).fillColor('#475569').text('Certificate of Completion', { align: 'center' });
    
    doc.moveDown(2);
    doc.fontSize(16).fillColor('#64748b').text('This is to certify that', { align: 'center' });
    
    doc.moveDown(1);
    doc.fontSize(32).fillColor('#4F46E5').text(userName, { align: 'center' });
    
    doc.moveDown(1);
    doc.fontSize(16).fillColor('#64748b').text('has successfully completed the course', { align: 'center' });
    
    doc.moveDown(1);
    doc.fontSize(24).fillColor('#1E1B4B').text(courseTitle, { align: 'center' });

    doc.moveDown(3);
    const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    const certId = dbResult.rows[0].certificate_uuid || `ES-${dbResult.rows[0].id}`;
    doc.fontSize(12).fillColor('#94a3b8').text(`Certificate ID: ${certId}`, { align: 'center' });
    doc.text(`Issued on: ${today}`, { align: 'center' });

    doc.end();

    // Wait for file write to complete then respond
    stream.on('finish', () => {
      return successResponse(res, {
        ...dbResult.rows[0],
        pdf_url: `/uploads/${fileName}`
      }, "Certificate issued and PDF generated successfully");
    });

    stream.on('error', (err) => {
      console.error("Stream error:", err);
      return errorResponse(res, "Error saving PDF file", 500);
    });

  } catch (err) {
    console.error("Certificate Error:", err);
    return errorResponse(res, "Server error during certificate issuance");
  }
};

/**
 * GET USER CERTIFICATES
 * Retrieves all certificates earned by the logged-in user
 */
exports.getUserCertificates = async (req, res) => {
  try {
    const userId = req.user.id;
    const result = await pool.query(
      `SELECT cert.*, c.title as course_title, c.thumbnail
       FROM certificates cert
       JOIN courses c ON cert.course_id = c.id
       WHERE cert.user_id = $1
       ORDER BY cert.issued_at DESC`,
      [userId]
    );
    return successResponse(res, result.rows, "Certificates fetched");
  } catch (err) {
    console.error("Get Certificates Error:", err);
    return errorResponse(res, "Server error fetching certificates");
  }
};