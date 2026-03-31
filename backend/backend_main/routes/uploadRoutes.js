const express = require("express");
const router = express.Router();

const upload = require("../middleware/uploadMiddleware");

// Single file upload
router.post("/", upload.single("file"), (req, res) => {
  res.json({
    success: true,
    fileUrl: `/uploads/${req.file.filename}`
  });
});

module.exports = router;