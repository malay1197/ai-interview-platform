const express = require('express');
const router = express.Router();
const { generateInterview, getSessions, getSession, deleteSession } = require('../controllers/interviewController');
const { protect } = require('../middleware/auth');

router.post('/generate', protect, generateInterview);
router.get('/sessions', protect, getSessions);
router.get('/session/:id', protect, getSession);
router.delete('/session/:id', protect, deleteSession);

module.exports = router;
