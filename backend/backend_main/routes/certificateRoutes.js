const express = require('express');
const router = express.Router();

// ✅ IMPORT THE CORRECT FUNCTION NAMES from your controller
const { issueCertificate, getUserCertificates } = require('../controllers/certificateController');
const { auth } = require('../middleware/authMiddleware');

// ✅ Match the route path the frontend is calling ("/issue")
router.post('/issue', auth, issueCertificate);

// ✅ Add the route to get all certificates for the dashboard
router.get('/user', auth, getUserCertificates);

module.exports = router;