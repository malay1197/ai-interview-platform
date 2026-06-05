const multer = require('multer');
const pdfParse = require('pdf-parse');
const Resume = require('../models/Resume');
const User = require('../models/User');
const { generateJSON, generateContent } = require('../utils/gemini');

// Multer config - memory storage for PDF
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  }
});

exports.uploadMiddleware = upload.single('resume');

// POST /api/resume/upload
exports.uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No PDF file uploaded' });
    }

    // Extract text from PDF
    const pdfData = await pdfParse(req.file.buffer);
    const rawText = pdfData.text;

    if (!rawText || rawText.trim().length < 50) {
      return res.status(400).json({ error: 'Could not extract text from PDF. Please ensure the PDF is not scanned/image-based.' });
    }

    // AI Analysis prompt
    const analysisPrompt = `You are an expert resume analyzer and career coach. Analyze this resume thoroughly:

RESUME TEXT:
${rawText.substring(0, 4000)}

Provide a detailed analysis in this exact JSON format:
{
  "skills": ["skill1", "skill2", ...],
  "projects": ["Project 1: brief description", ...],
  "experience": ["Experience entry 1", ...],
  "education": ["Education entry 1", ...],
  "strengths": ["Strength 1", "Strength 2", ...],
  "weaknesses": ["Weakness 1", "Weakness 2", ...],
  "improvements": ["Improvement suggestion 1", "Improvement suggestion 2", ...],
  "overallScore": 75,
  "summary": "A concise 2-3 sentence summary of this candidate"
}

Be specific, actionable, and realistic. Score should be 0-100 based on completeness, clarity, and quality.`;

    const analysis = await generateJSON(analysisPrompt);

    // Mark old resumes as inactive
    await Resume.updateMany({ user: req.user._id }, { isActive: false });

    // Save new resume
    const resume = await Resume.create({
      user: req.user._id,
      fileName: req.file.originalname,
      rawText,
      analysis
    });

    // Update user skills
    await User.findByIdAndUpdate(req.user._id, { skills: analysis.skills || [] });

    res.status(201).json({ success: true, resume });
  } catch (err) {
    console.error('Resume upload error:', err);
    res.status(500).json({ error: err.message });
  }
};

// GET /api/resume/active
exports.getActiveResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({ user: req.user._id, isActive: true }).sort({ uploadedAt: -1 });
    if (!resume) {
      return res.status(404).json({ error: 'No resume found. Please upload your resume first.' });
    }
    res.json({ success: true, resume });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/resume/all
exports.getAllResumes = async (req, res) => {
  try {
    const resumes = await Resume.find({ user: req.user._id }).sort({ uploadedAt: -1 }).select('-rawText');
    res.json({ success: true, resumes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/resume/:id
exports.getResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
    if (!resume) return res.status(404).json({ error: 'Resume not found' });
    res.json({ success: true, resume });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE /api/resume/:id
exports.deleteResume = async (req, res) => {
  try {
    await Resume.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ success: true, message: 'Resume deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
