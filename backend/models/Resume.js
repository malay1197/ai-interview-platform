const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fileName: { type: String, required: true },
  rawText: { type: String, required: true },
  analysis: {
    skills: [{ type: String }],
    projects: [{ type: String }],
    experience: [{ type: String }],
    education: [{ type: String }],
    strengths: [{ type: String }],
    weaknesses: [{ type: String }],
    improvements: [{ type: String }],
    overallScore: { type: Number, default: 0 },
    summary: { type: String, default: '' }
  },
  isActive: { type: Boolean, default: true },
  uploadedAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Resume', resumeSchema);
