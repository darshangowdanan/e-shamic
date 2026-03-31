const multer = require("multer");
const path = require("path");

// This safely targets the uploads folder inside backend_main
// (__dirname is the middleware folder, so '../uploads' goes up one level)
const uploadDir = path.join(__dirname, '../uploads'); 

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir); 
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({ storage: storage });

module.exports = upload;