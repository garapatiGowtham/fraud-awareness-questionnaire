const express = require('express');
const Joi = require('joi');
const UserSession = require('../models/UserSession');

const router = express.Router();

// Validation schema for final score computation
const finalScoreSchema = Joi.object({
  tokenNumber: Joi.string().trim().required()
});

/**
 * POST /api/score/final
 * Compute and save final risk score
 */
router.post('/final', async (req, res) => {
  try {
    // Validate request body
    const { error, value } = finalScoreSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.details.map(detail => detail.message)
      });
    }

    const { tokenNumber } = value;

    // Find the session
    const session = await UserSession.findByToken(tokenNumber);
    if (!session) {
      return res.status(404).json({
        error: 'Session not found'
      });
    }

    // Ensure all 19 questions are answered
    if (session.answers.length !== 19) {
      return res.status(400).json({
        error: 'All questions must be answered before computing final score',
        answeredQuestions: session.answers.length,
        requiredQuestions: 19
      });
    }

    // Calculate final risk percentage
    session.calculateRisk();
    session.isCompleted = true;
    
    await session.save();

    // Get risk level and color
    const riskLevel = session.getRiskLevel();
    const questionsData = require('../../../docs/questions_fraud_awareness.json');
    const riskInfo = questionsData.scoring.riskLevels[riskLevel];

    res.json({
      tokenNumber: session.tokenNumber,
      name: session.name,
      language: session.language,
      totalRisk: session.totalRisk,
      riskPercentage: Math.round(session.riskPercentage * 100) / 100,
      riskLevel,
      riskColor: riskInfo.color,
      riskLabel: {
        english: riskInfo.english,
        telugu: riskInfo.telugu
      },
      fraudHelplineMessage: questionsData.messages.fraudHelpline,
      completedAt: new Date(),
      answers: session.answers.map(a => ({
        questionId: a.questionId,
        answer: a.answer,
        weight: a.weight
      }))
    });

  } catch (error) {
    console.error('Final score computation error:', error);
    res.status(500).json({
      error: 'Failed to compute final score'
    });
  }
});

/**
 * GET /api/score/:token
 * Retrieve user results by token
 */
router.get('/:token', async (req, res) => {
  try {
    const { token } = req.params;

    // Find the session
    const session = await UserSession.findByToken(token);
    if (!session) {
      return res.status(404).json({
        error: 'Results not found for this token'
      });
    }

    if (!session.isCompleted) {
      return res.status(400).json({
        error: 'Assessment not completed yet',
        answeredQuestions: session.answers.length,
        requiredQuestions: 19
      });
    }

    // Get risk level and color
    const riskLevel = session.getRiskLevel();
    const questionsData = require('../../../docs/questions_fraud_awareness.json');
    const riskInfo = questionsData.scoring.riskLevels[riskLevel];

    res.json({
      tokenNumber: session.tokenNumber,
      name: session.name,
      language: session.language,
      totalRisk: session.totalRisk,
      riskPercentage: Math.round(session.riskPercentage * 100) / 100,
      riskLevel,
      riskColor: riskInfo.color,
      riskLabel: {
        english: riskInfo.english,
        telugu: riskInfo.telugu
      },
      fraudHelplineMessage: questionsData.messages.fraudHelpline,
      createdAt: session.createdAt,
      completedAt: session.updatedAt,
      totalQuestions: session.answers.length,
      answers: session.answers.map(a => ({
        questionId: a.questionId,
        answer: a.answer,
        weight: a.weight,
        timestamp: a.timestamp
      }))
    });

  } catch (error) {
    console.error('Score retrieval error:', error);
    res.status(500).json({
      error: 'Failed to retrieve results'
    });
  }
});

module.exports = router;