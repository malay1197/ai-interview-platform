const InterviewSession = require('../models/InterviewSession');
const Resume = require('../models/Resume');
const User = require('../models/User');

// GET /api/dashboard/stats
exports.getDashboardStats = async (req, res) => {
  try {
    const userId = req.user._id;

    const [sessions, resume, user] = await Promise.all([
      InterviewSession.find({ user: userId }).sort({ createdAt: -1 }),
      Resume.findOne({ user: userId, isActive: true }),
      User.findById(userId)
    ]);

    const completedSessions = sessions.filter(s => s.status === 'completed');
    const totalInterviews = completedSessions.length;
    const averageScore = totalInterviews > 0
      ? Math.round(completedSessions.reduce((acc, s) => acc + (s.overallScore || 0), 0) / totalInterviews * 10) / 10
      : 0;

    // Collect all weak topics
    const weakTopicsMap = {};
    const strongTopicsMap = {};
    completedSessions.forEach(s => {
      s.weakTopics?.forEach(t => { weakTopicsMap[t] = (weakTopicsMap[t] || 0) + 1; });
      s.strongTopics?.forEach(t => { strongTopicsMap[t] = (strongTopicsMap[t] || 0) + 1; });
    });

    const weakTopics = Object.entries(weakTopicsMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([topic, count]) => ({ topic, count }));

    const strongTopics = Object.entries(strongTopicsMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([topic, count]) => ({ topic, count }));

    // Score trend (last 7 sessions)
    const scoreTrend = completedSessions.slice(-7).map((s, i) => ({
      session: i + 1,
      score: s.overallScore,
      type: s.type,
      date: s.completedAt || s.createdAt
    }));

    // Interview type distribution
    const typeDistribution = {
      technical: completedSessions.filter(s => s.type === 'technical').length,
      hr: completedSessions.filter(s => s.type === 'hr').length,
      mixed: completedSessions.filter(s => s.type === 'mixed').length,
      'company-specific': completedSessions.filter(s => s.type === 'company-specific').length
    };

    // Recent sessions
    const recentSessions = sessions.slice(0, 5).map(s => ({
      _id: s._id,
      type: s.type,
      company: s.company,
      role: s.role,
      status: s.status,
      overallScore: s.overallScore,
      totalQuestions: s.totalQuestions,
      answeredQuestions: s.answeredQuestions,
      duration: s.duration,
      createdAt: s.createdAt
    }));

    res.json({
      success: true,
      stats: {
        totalInterviews,
        averageScore,
        totalResumes: resume ? 1 : 0,
        resumeScore: resume?.analysis?.overallScore || 0,
        weakTopics,
        strongTopics,
        scoreTrend,
        typeDistribution,
        recentSessions,
        user: {
          name: user.name,
          email: user.email,
          college: user.college,
          targetRole: user.targetRole,
          skills: user.skills || []
        },
        improvements: resume?.analysis?.improvements || []
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
