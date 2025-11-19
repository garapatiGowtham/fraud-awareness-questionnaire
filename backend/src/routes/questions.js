const express = require('express');
const path = require('path');
const fs = require('fs').promises;

const router = express.Router();

// Cache for questions data
let questionsCache = null;
let cacheTimestamp = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

/**
 * Load questions from JSON file
 */
const loadQuestions = async () => {
  try {
    // Check if cache is still valid
    if (questionsCache && cacheTimestamp && (Date.now() - cacheTimestamp < CACHE_DURATION)) {
      return questionsCache;
    }

    const questionsPath = path.join(__dirname, '../../../docs/questions_fraud_awareness.json');
    const questionsData = await fs.readFile(questionsPath, 'utf8');
    const parsedData = JSON.parse(questionsData);

    // Update cache
    questionsCache = parsedData;
    cacheTimestamp = Date.now();

    return parsedData;
  } catch (error) {
    console.error('Error loading questions:', error);
    throw new Error('Failed to load questions');
  }
};

/**
 * GET /api/questions
 * Get questions based on language parameter
 * Query params: lang (telugu|english), format (simple|detailed)
 */
router.get('/', async (req, res) => {
  try {
    const { lang = 'english', format = 'simple' } = req.query;

    // Validate language parameter
    if (!['telugu', 'english'].includes(lang)) {
      return res.status(400).json({
        error: 'Invalid language parameter. Use "telugu" or "english"'
      });
    }

    // Load questions data
    const questionsData = await loadQuestions();

    if (format === 'detailed') {
      // Return full questions data with metadata
      res.json({
        version: questionsData.version,
        title: questionsData.title,
        description: questionsData.description,
        lastUpdated: questionsData.lastUpdated,
        language: lang,
        totalQuestions: questionsData.questions.length,
        questions: questionsData.questions.map(q => ({
          id: q.id,
          text: q.text,
          weight: q.weight,
          category: q.category
        })),
        answerOptions: questionsData.answerOptions[lang],
        riskLevels: questionsData.riskLevels
      });
    } else {
      // Return simple format for frontend consumption
      res.json({
        questions: questionsData.questions.map(q => ({
          id: q.id,
          text: q.text,
          weight: q.weight,
          isFraudIndicator: q.isFraudIndicator || false
        })),
        answerOptions: questionsData.answerOptions[lang],
        messages: questionsData.messages
      });
    }

  } catch (error) {
    console.error('Questions retrieval error:', error);
    res.status(500).json({
      error: 'Failed to retrieve questions'
    });
  }
});

/**
 * GET /api/questions/metadata
 * Get questions metadata and answer options
 */
router.get('/metadata', async (req, res) => {
  try {
    const { lang = 'english' } = req.query;

    // Validate language parameter
    if (!['telugu', 'english'].includes(lang)) {
      return res.status(400).json({
        error: 'Invalid language parameter. Use "telugu" or "english"'
      });
    }

    const questionsData = await loadQuestions();

    res.json({
      version: questionsData.version,
      title: questionsData.title,
      description: questionsData.description,
      lastUpdated: questionsData.lastUpdated,
      totalQuestions: questionsData.questions.length,
      answerOptions: questionsData.answerOptions[lang],
      riskLevels: Object.keys(questionsData.riskLevels).map(level => ({
        level: level,
        range: questionsData.riskLevels[level].range,
        label: questionsData.riskLevels[level][lang]
      })),
      categories: [...new Set(questionsData.questions.map(q => q.category))]
    });

  } catch (error) {
    console.error('Metadata retrieval error:', error);
    res.status(500).json({
      error: 'Failed to retrieve metadata'
    });
  }
});

/**
 * GET /api/questions/:id
 * Get a specific question by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { lang = 'english' } = req.query;

    // Validate language parameter
    if (!['telugu', 'english'].includes(lang)) {
      return res.status(400).json({
        error: 'Invalid language parameter. Use "telugu" or "english"'
      });
    }

    const questionsData = await loadQuestions();
    const question = questionsData.questions.find(q => q.id === id);

    if (!question) {
      return res.status(404).json({
        error: 'Question not found'
      });
    }

    res.json({
      id: question.id,
      text: question.text,
      weight: question.weight,
      category: question.category,
      answerOptions: questionsData.answerOptions[lang]
    });

  } catch (error) {
    console.error('Question retrieval error:', error);
    res.status(500).json({
      error: 'Failed to retrieve question'
    });
  }
});

/**
 * POST /api/questions/validate
 * Validate a set of answers against questions
 */
router.post('/validate', async (req, res) => {
  try {
    const { answers, language = 'english' } = req.body;

    if (!Array.isArray(answers)) {
      return res.status(400).json({
        error: 'Answers must be an array'
      });
    }

    const questionsData = await loadQuestions();
    const validQuestionIds = new Set(questionsData.questions.map(q => q.id));
    const validAnswers = Object.values(questionsData.answerOptions[language]);

    const validation = {
      totalQuestions: questionsData.questions.length,
      providedAnswers: answers.length,
      validAnswers: [],
      invalidAnswers: [],
      missingQuestions: []
    };

    // Validate each answer
    answers.forEach(answer => {
      if (!validQuestionIds.has(answer.questionId)) {
        validation.invalidAnswers.push({
          questionId: answer.questionId,
          reason: 'Question ID not found'
        });
      } else if (!validAnswers.includes(answer.answer)) {
        validation.invalidAnswers.push({
          questionId: answer.questionId,
          reason: 'Invalid answer value'
        });
      } else if (typeof answer.responseTimeMs !== 'number' || answer.responseTimeMs < 0) {
        validation.invalidAnswers.push({
          questionId: answer.questionId,
          reason: 'Invalid response time'
        });
      } else {
        validation.validAnswers.push(answer.questionId);
      }
    });

    // Check for missing questions
    const answeredQuestionIds = new Set(answers.map(a => a.questionId));
    questionsData.questions.forEach(q => {
      if (!answeredQuestionIds.has(q.id)) {
        validation.missingQuestions.push(q.id);
      }
    });

    res.json({
      isValid: validation.invalidAnswers.length === 0 && validation.missingQuestions.length === 0,
      validation
    });

  } catch (error) {
    console.error('Answer validation error:', error);
    res.status(500).json({
      error: 'Failed to validate answers'
    });
  }
});

module.exports = router;