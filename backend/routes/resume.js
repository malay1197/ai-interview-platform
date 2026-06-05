const express = require('express');
const router = express.Router();
const { uploadResume, getActiveResume, getAllResumes, getResume, deleteResume, uploadMiddleware } = require('../controllers/resumeController');
const { protect } = require('../middleware/auth');

router.post('/upload', protect, uploadMiddleware, uploadResume);
router.get('/active', protect, getActiveResume);
router.get('/all', protect, getAllResumes);
router.get('/:id', protect, getResume);
router.delete('/:id', protect, deleteResume);

module.exports = router;
