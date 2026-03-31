const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const db = require('../config/db');

const generateCertificate = async (req, res) => {
  try {
    const userId = req.user.id;
    const { course_id } = req.body;

    // Get user name
    const userResult = await db.query(
      `SELECT name FROM users WHERE id = $1`,
      [userId]
    );

    // Get course title
    const courseResult = await db.query(
      `SELECT title FROM courses WHERE id = $1`,
      [course_id]
    );

    const userName = userResult.rows[0].name;
    const courseTitle = courseResult.rows[0].title;

    // File name
    const fileName = `certificate_${userId}_${course_id}.pdf`;
    const filePath = path.join(__dirname, '../uploads', fileName);

    // Create PDF
    const doc = new PDFDocument();

    doc.pipe(fs.createWriteStream(filePath));

    doc.fontSize(26).text('Certificate of Completion', { align: 'center' });
    doc.moveDown();

    doc.fontSize(18).text(`This is to certify that`, { align: 'center' });
    doc.moveDown();

    doc.fontSize(22).text(userName, { align: 'center' });
    doc.moveDown();

    doc.fontSize(18).text(`has successfully completed the course`, { align: 'center' });
    doc.moveDown();

    doc.fontSize(20).text(courseTitle, { align: 'center' });

    doc.end();

    res.json({
      message: "Certificate generated",
      url: `/uploads/${fileName}`
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { generateCertificate };