const express = require('express');
const Joi = require('joi');
const UserSession = require('../models/UserSession');

const router = express.Router();

// Validation schema for answer submission
const answerSchema = Joi.object({
  tokenNumber: Joi.string().trim().required(),
  questionId: Joi.number().integer().min(1).max(19).required(),
  answer: Joi.string().valid('Yes', 'No', 'DoNotKnow').required()
});

/**
 * POST /api/answer
 * Save individual answer
 */
router.post('/', async (req, res) => {
  try {
    // Validate request body
    const { error, value } = answerSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.details.map(detail => detail.message)
      });
    }

    const { tokenNumber, questionId, answer } = value;

    // Find the session
    const session = await UserSession.findByToken(tokenNumber);
    if (!session) {
      return res.status(404).json({
        error: 'Session not found'
      });
    }

    // Load questions to get weight
    const questionsData = require('../../../docs/questions_fraud_awareness.json');
    const question = questionsData.questions.find(q => q.id === questionId);
    
    if (!question) {
      return res.status(400).json({
        error: 'Invalid question ID'
      });
    }

    // Calculate weight based on answer
    let weight = 0;
    if (answer === 'Yes') {
      weight = question.isFraudIndicator ? 10 : 0;
    } else if (answer === 'DoNotKnow') {
      weight = 5;
    }
    // 'No' always gets 0 points

    // Remove existing answer for this question if any
    session.answers = session.answers.filter(a => a.questionId !== questionId);
    
    // Add new answer
    session.answers.push({
      questionId,
      answer,
      weight,
      timestamp: new Date()
    });

    // Recalculate total risk
    session.totalRisk = session.answers.reduce((sum, ans) => sum + ans.weight, 0);
    session.calculateRisk();

    await session.save();

    res.json({
      success: true,
      questionId,
      answer,
      weight,
      totalRisk: session.totalRisk,
      riskPercentage: session.riskPercentage,
      answeredQuestions: session.answers.length,
      totalQuestions: 19
    });

  } catch (error) {
    console.error('Answer submission error:', error);
    res.status(500).json({
      error: 'Failed to save answer'
    });
  }
});

module.exports = router;