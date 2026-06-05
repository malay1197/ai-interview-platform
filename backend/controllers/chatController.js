const InterviewSession = require('../models/InterviewSession');
const User = require('../models/User');
const { generateJSON, generateContent } = require('../utils/gemini');

// POST /api/chat/message
exports.sendMessage = async (req, res) => {
  try {
    const { sessionId, message } = req.body;

    if (!sessionId || !message) {
      return res.status(400).json({ error: 'Session ID and message are required' });
    }

    const session = await InterviewSession.findOne({ _id: sessionId, user: req.user._id });
    if (!session) return res.status(404).json({ error: 'Interview session not found' });

    if (session.status === 'completed') {
      return res.status(400).json({ error: 'This interview session is already completed' });
    }

    // Add user message
    session.messages.push({ role: 'user', content: message });

    const currentQuestionIndex = session.answeredQuestions;
    const currentQuestion = session.questions[currentQuestionIndex];

    if (!currentQuestion) {
      // All questions answered - generate final feedback
      const allScores = session.scores.map(s => s.score).filter(Boolean);
      const avgScore = allScores.length > 0 ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length) : 0;

      const finalFeedbackPrompt = `You are an expert interviewer. The candidate just completed a ${session.type} interview.

Interview Scores: ${JSON.stringify(session.scores)}
Questions: ${session.questions.map((q, i) => `Q${i+1}: ${q.question}`).join('\n')}
Overall Average Score: ${avgScore}/10

Provide a comprehensive final feedback in JSON:
{
  "overallFeedback": "Detailed 2-3 paragraph assessment",
  "overallScore": ${avgScore},
  "strongTopics": ["topic1", "topic2"],
  "weakTopics": ["topic1", "topic2"],
  "improvements": ["specific improvement 1", "specific improvement 2", "specific improvement 3"],
  "nextSteps": "What they should focus on to improve"
}`;

      const finalFeedback = await generateJSON(finalFeedbackPrompt);

      session.status = 'completed';
      session.completedAt = new Date();
      session.overallScore = finalFeedback.overallScore || avgScore;
      session.finalFeedback = finalFeedback.overallFeedback || '';
      session.weakTopics = finalFeedback.weakTopics || [];
      session.strongTopics = finalFeedback.strongTopics || [];
      session.duration = Math.round((new Date() - session.startedAt) / 60000);

      const completionMessage = `🎉 **Interview Complete!**

**Overall Score: ${session.overallScore}/10**

${finalFeedback.overallFeedback}

**Strong Topics:** ${finalFeedback.strongTopics?.join(', ') || 'N/A'}
**Areas to Improve:** ${finalFeedback.weakTopics?.join(', ') || 'N/A'}

**Next Steps:** ${finalFeedback.nextSteps || 'Keep practicing!'}

Great job completing the interview! Check your dashboard for detailed analytics.`;

      session.messages.push({ role: 'ai', content: completionMessage });
      await session.save();

      // Update user stats
      const user = await User.findById(req.user._id);
      const totalInterviews = user.totalInterviews + 1;
      const newAvg = ((user.averageScore * user.totalInterviews) + session.overallScore) / totalInterviews;
      await User.findByIdAndUpdate(req.user._id, {
        totalInterviews,
        averageScore: Math.round(newAvg * 10) / 10
      });

      return res.json({
        success: true,
        aiMessage: completionMessage,
        session,
        isCompleted: true
      });
    }

    // Evaluate current answer with AI
    const feedbackPrompt = `You are a strict but encouraging interview evaluator.

Question: "${currentQuestion.question}"
Question Type: ${currentQuestion.type}
Difficulty: ${currentQuestion.difficulty}
Expected Answer Points: ${currentQuestion.expectedAnswer || 'N/A'}

Candidate's Answer: "${message}"

Evaluate this answer and respond in JSON:
{
  "score": 7,
  "feedback": "Specific 2-3 sentence feedback on what was good and what was missing",
  "keyPointsCovered": ["point1", "point2"],
  "missedPoints": ["point1", "point2"],
  "improvedAnswer": "A brief example of a stronger answer"
}

Score 1-10: 1-3=Poor, 4-5=Below Average, 6-7=Average, 8-9=Good, 10=Excellent`;

    const evaluation = await generateJSON(feedbackPrompt);

    // Add score to session
    session.scores.push({
      questionIndex: currentQuestionIndex,
      score: evaluation.score,
      feedback: evaluation.feedback
    });
    session.answeredQuestions += 1;

    // Prepare next question or wrap up
    const nextQuestionIndex = session.answeredQuestions;
    const nextQuestion = session.questions[nextQuestionIndex];

    let aiResponse = `**Score: ${evaluation.score}/10**\n\n${evaluation.feedback}`;

    if (evaluation.missedPoints?.length > 0) {
      aiResponse += `\n\n**Key points you missed:** ${evaluation.missedPoints.join(', ')}`;
    }

    if (nextQuestion) {
      aiResponse += `\n\n---\n\n**Question ${nextQuestionIndex + 1} of ${session.totalQuestions}:** ${nextQuestion.question}`;
    } else {
      aiResponse += '\n\n---\n\nThat was your last question! Type anything to see your final results.';
    }

    session.messages.push({
      role: 'ai',
      content: aiResponse,
      feedback: evaluation.feedback,
      score: evaluation.score
    });

    await session.save();

    res.json({
      success: true,
      aiMessage: aiResponse,
      evaluation,
      session,
      isCompleted: false,
      questionsRemaining: session.totalQuestions - session.answeredQuestions
    });
  } catch (err) {
    console.error('Chat error:', err);
    res.status(500).json({ error: err.message });
  }
};

// GET /api/chat/session/:id/history
exports.getChatHistory = async (req, res) => {
  try {
    const session = await InterviewSession.findOne({ _id: req.params.id, user: req.user._id });
    if (!session) return res.status(404).json({ error: 'Session not found' });
    res.json({ success: true, messages: session.messages, session });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
