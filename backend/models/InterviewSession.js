const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  role: { type: String, enum: ['ai', 'user'], required: true },
  content: { type: String, required: true },
  feedback: { type: String, default: '' },
  score: { type: Number, default: null },
  timestamp: { type: Date, default: Date.now }
});

const interviewSessionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  resume: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Resume',
    default: null
  },
  type: {
    type: String,
    enum: ['technical', 'hr', 'company-specific', 'mixed'],
    default: 'mixed'
  },
  company: { type: String, default: '' },
  role: { type: String, default: '' },
  status: {
    type: String,
    enum: ['active', 'completed', 'abandoned'],
    default: 'active'
  },
  questions: [{
    question: String,
    type: { type: String, enum: ['technical', 'hr', 'behavioral', 'company'] },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'] }
  }],
  messages: [messageSchema],
  scores: [{
    questionIndex: Number,
    score: Number,
    feedback: String
  }],
  overallScore: { type: Number, default: 0 },
  totalQuestions: { type: Number, default: 0 },
  answeredQuestions: { type: Number, default: 0 },
  weakTopics: [{ type: String }],
  strongTopics: [{ type: String }],
  finalFeedback: { type: String, default: '' },
  duration: { type: Number, default: 0 },
  startedAt: { type: Date, default: Date.now },
  completedAt: { type: Date, default: null }
}, { timestamps: true });

module.exports = mongoose.model('InterviewSession', interviewSessionSchema);
