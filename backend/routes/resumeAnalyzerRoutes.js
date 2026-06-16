const express = require('express');
const router = express.Router();
const multer = require('multer');
const { verifyToken, checkRole } = require('../middleware/auth');
const { analyzeResume } = require('../controllers/resumeAnalyzerController');

// Store PDF in memory buffer (no disk write needed)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  },
});

// POST /api/resume-analyzer/analyze/:internshipId
router.post(
  '/analyze/:internshipId',
  verifyToken,
  checkRole(['student']),
  upload.single('resume'),
  analyzeResume
);

module.exports = router;
