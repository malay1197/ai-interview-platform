const InterviewSession = require('../models/InterviewSession');
const Resume = require('../models/Resume');
const User = require('../models/User');
const { generateJSON, generateContent } = require('../utils/gemini');

// POST /api/interview/generate
exports.generateInterview = async (req, res) => {
  try {
    const { type, company, role, difficulty = 'mixed' } = req.body;

    // Get active resume
    const resume = await Resume.findOne({ user: req.user._id, isActive: true });
    if (!resume) {
      return res.status(400).json({ error: 'Please upload your resume first before generating interview questions.' });
    }

    const resumeSummary = `
Skills: ${resume.analysis.skills?.join(', ')}
Projects: ${resume.analysis.projects?.join('; ')}
Experience: ${resume.analysis.experience?.join('; ')}
Education: ${resume.analysis.education?.join('; ')}
    `.trim();

    let prompt = '';

    if (type === 'technical') {
      prompt = `Generate 10 technical interview questions for a candidate with this background:
${resumeSummary}
Target Role: ${role || req.user.targetRole || 'Software Engineer'}
${company ? `Company: ${company}` : ''}

Return JSON array of questions:
[
  {
    "question": "Question text here",
    "type": "technical",
    "difficulty": "easy|medium|hard",
    "topic": "topic name",
    "expectedAnswer": "Brief expected answer or key points"
  }
]`;
    } else if (type === 'hr') {
      prompt = `Generate 8 HR/behavioral interview questions for a candidate applying for:
Role: ${role || req.user.targetRole || 'Software Engineer'}
${company ? `Company: ${company}` : ''}
Background: ${resumeSummary}

Return JSON array:
[
  {
    "question": "Question text here",
    "type": "hr",
    "difficulty": "easy|medium|hard",
    "topic": "Communication|Leadership|Teamwork|Problem-solving|etc",
    "expectedAnswer": "What to look for in the answer"
  }
]`;
    } else if (type === 'company-specific') {
      if (!company) return res.status(400).json({ error: 'Company name is required for company-specific questions' });
      prompt = `Generate 10 interview questions specifically tailored for ${company} for the role of ${role || 'Software Engineer'}.
Include questions about ${company}'s culture, values, technical stack, and role-specific scenarios.
Candidate background: ${resumeSummary}

Return JSON array:
[
  {
    "question": "Question text here",
    "type": "company",
    "difficulty": "easy|medium|hard",
    "topic": "Culture|Technical|Behavioral|Role-specific",
    "expectedAnswer": "Key points expected"
  }
]`;
    } else {
      // Mixed
      prompt = `Generate 12 comprehensive interview questions (mix of technical, HR, and behavioral) for:
Role: ${role || req.user.targetRole || 'Software Engineer'}
${company ? `Company: ${company}` : ''}
Candidate Background: ${resumeSummary}

Include: 5 technical questions, 4 HR/behavioral, 3 problem-solving questions.

Return JSON array:
[
  {
    "question": "Question text here",
    "type": "technical|hr|behavioral",
    "difficulty": "easy|medium|hard",
    "topic": "specific topic",
    "expectedAnswer": "Key expected points"
  }
]`;
    }

    const questions = await generateJSON(prompt);

    // Create session
    const session = await InterviewSession.create({
      user: req.user._id,
      resume: resume._id,
      type: type || 'mixed',
      company: company || '',
      role: role || req.user.targetRole || '',
      questions,
      totalQuestions: questions.length,
      messages: [{
        role: 'ai',
        content: `Welcome to your ${type || 'mixed'} interview${company ? ` for ${company}` : ''}! I'm your AI interviewer. I'll ask you ${questions.length} questions and provide feedback after each answer.\n\nLet's begin!\n\n**Question 1:** ${questions[0]?.question}`
      }]
    });

    res.status(201).json({ success: true, session });
  } catch (err) {
    console.error('Generate interview error:', err);
    res.status(500).json({ error: err.message });
  }
};

// GET /api/interview/sessions
exports.getSessions = async (req, res) => {
  try {
    const sessions = await InterviewSession.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .select('-messages -questions')
      .limit(20);
    res.json({ success: true, sessions });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /api/interview/session/:id
exports.getSession = async (req, res) => {
  try {
    const session = await InterviewSession.findOne({ _id: req.params.id, user: req.user._id });
    if (!session) return res.status(404).json({ error: 'Session not found' });
    res.json({ success: true, session });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE /api/interview/session/:id
exports.deleteSession = async (req, res) => {
  try {
    await InterviewSession.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ success: true, message: 'Session deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
