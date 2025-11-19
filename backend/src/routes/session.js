const express = require('express');
const Joi = require('joi');
const UserSession = require('../models/UserSession');

const router = express.Router();

// Validation schema for session creation
const sessionSchema = Joi.object({
  name: Joi.string().trim().min(1).max(100).required(),
  tokenNumber: Joi.string().trim().min(1).max(50).required(),
  language: Joi.string().valid('telugu', 'english').required()
});

/**
 * POST /api/session/start
 * Create a new user session with name & token
 */
router.post('/start', async (req, res) => {
  try {
    // Validate request body
    const { error, value } = sessionSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.details.map(detail => detail.message)
      });
    }

    const { name, tokenNumber, language } = value;

    // Check if token already exists
    const existingSession = await UserSession.findByToken(tokenNumber);
    if (existingSession) {
      return res.status(400).json({
        error: 'Token number already exists. Please use a different token number.',
        code: 'TOKEN_EXISTS'
      });
    }

    // Create new user session
    const newSession = new UserSession({
      tokenNumber,
      name,
      language,
      answers: [],
      totalRisk: 0,
      isCompleted: false
    });

    await newSession.save();

    res.status(201).json({
      tokenNumber: newSession.tokenNumber,
      name: newSession.name,
      language: newSession.language,
      createdAt: newSession.createdAt,
      message: 'Session created successfully'
    });

  } catch (error) {
    console.error('Session creation error:', error);
    
    // Handle duplicate key errors
    if (error.code === 11000) {
      return res.status(400).json({
        error: 'Token number already exists. Please use a different token number.',
        code: 'TOKEN_EXISTS'
      });
    }

    res.status(500).json({
      error: 'Failed to create session'
    });
  }
});

module.exports = router;