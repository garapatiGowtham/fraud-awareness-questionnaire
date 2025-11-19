const express = require('express');
const Joi = require('joi');
const QuestionnaireResponse = require('../models/QuestionnaireResponse');
const { validateUID, validateToken } = require('../utils/tokenService');
const { processQuestionnaireScore, validateAnswer, getScoreInterpretation } = require('../services/scoringService');
const path = require('path');
const fs = require('fs').promises;
const { printToken } = require('../services/printService');
const router = express.Router();

// Validation schema for submission
const submitSchema = Joi.object({
  uid: Joi.string().required(),
  token: Joi.string().required(),
  language: Joi.string().valid('telugu', 'english').required(),
  questionsVersion: Joi.string().default('v1.0'),
  answers: Joi.array().items(
    Joi.object({
      questionId: Joi.string().required(),
      questionText: Joi.string().required(),
      answer: Joi.string().valid('Yes', 'No', "Don't Know", 'అవును', 'కాదు', 'తెలియదు').required(),
      responseTimeMs: Joi.number().min(0).required()
    })
  ).min(1).required()
});

/**
 * Load questions data for scoring
 */
const loadQuestionsForScoring = async () => {
  try {
    const questionsPath = path.join(__dirname, '../../../docs/questions_v1.json');
    const questionsData = await fs.readFile(questionsPath, 'utf8');
    return JSON.parse(questionsData);
  } catch (error) {
    console.error('Error loading questions for scoring:', error);
    throw new Error('Failed to load questions data');
  }
};

/**
 * POST /api/submit
 * Submit questionnaire answers and calculate risk score
 */
// router.post('/', async (req, res) => {
//   try {
//     // Validate request body
//     const { error, value } = submitSchema.validate(req.body);
//     if (error) {
//       return res.status(400).json({
//         error: 'Validation failed',
//         details: error.details.map(detail => detail.message)
//       });
//     }

//     const { uid, token, language, questionsVersion, answers } = value;

//     // Validate UID and token format
//     if (!validateUID(uid)) {
//       return res.status(400).json({
//         error: 'Invalid UID format'
//       });
//     }

//     if (!validateToken(token)) {
//       return res.status(400).json({
//         error: 'Invalid token format'
//       });
//     }

//     // Find existing session
//     const existingResponse = await QuestionnaireResponse.findOne({ uid, token });
    
//     if (!existingResponse) {
//       return res.status(404).json({
//         error: 'Session not found. Please create a new session.'
//       });
//     }

//     // Check if already completed
//     if (existingResponse.answers.length > 0 && existingResponse.scorePercent > 0) {
//       return res.status(409).json({
//         error: 'Questionnaire already completed for this session',
//         result: {
//           uid: existingResponse.uid,
//           scorePercent: existingResponse.scorePercent,
//           riskLabel: existingResponse.getRiskLabelInLanguage(language),
//           recordId: existingResponse._id
//         }
//       });
//     }

//     // Validate individual answers
//     for (const answer of answers) {
//       if (!validateAnswer(answer)) {
//         return res.status(400).json({
//           error: `Invalid answer format for question ${answer.questionId}`
//         });
//       }
//     }

//     // Load questions data for scoring
//     const questionsData = await loadQuestionsForScoring();
//     const questions = questionsData.questions;

//     // Verify all questions are answered
//     const questionIds = new Set(questions.map(q => q.id));
//     const answeredIds = new Set(answers.map(a => a.questionId));
    
//     const missingQuestions = [...questionIds].filter(id => !answeredIds.has(id));
//     if (missingQuestions.length > 0) {
//       return res.status(400).json({
//         error: 'Missing answers for questions',
//         missingQuestions
//       });
//     }

//     // Calculate risk score
//     const scoreResult = processQuestionnaireScore(answers, questions, language);

//     // Update the existing record
//     existingResponse.language = language;
//     existingResponse.questionsVersion = questionsVersion;
//     existingResponse.answers = answers;
//     existingResponse.scorePercent = scoreResult.riskPercent;
//     existingResponse.riskLabel = scoreResult.riskLabel;
//     existingResponse.updatedAt = new Date();

//     await existingResponse.save();

//     // Get score interpretation
//     const interpretation = getScoreInterpretation(scoreResult.riskLabel, language);

//     // Prepare response
//     const response = {
//       uid: existingResponse.uid,
//       scorePercent: scoreResult.riskPercent,
//       riskLabel: scoreResult.riskLabel,
//       recordId: existingResponse._id,
//       submittedAt: existingResponse.updatedAt,
//       interpretation: interpretation,
//       statistics: {
//         totalQuestions: scoreResult.totalQuestions,
//         processedAnswers: scoreResult.processedAnswers,
//         averageResponseTime: Math.round(
//           answers.reduce((sum, a) => sum + a.responseTimeMs, 0) / answers.length
//         )
//       }
//     };

//     res.status(200).json(response);

//   } catch (error) {
//     console.error('Submission error:', error);
//     res.status(500).json({
//       error: 'Failed to process submission'
//     });
//   }
// });
router.post('/', async (req, res) => {
  try {
    // Validate request body
    const { error, value } = submitSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.details.map(detail => detail.message)
      });
    }

    const { uid, token, language, questionsVersion, answers } = value;

    // Validate UID and token format
    if (!validateUID(uid)) {
      return res.status(400).json({ error: 'Invalid UID format' });
    }

    if (!validateToken(token)) {
      return res.status(400).json({ error: 'Invalid token format' });
    }

    // Find existing session
    const existingResponse = await QuestionnaireResponse.findOne({ uid, token });
    if (!existingResponse) {
      return res.status(404).json({
        error: 'Session not found. Please create a new session.'
      });
    }

    // Check if already completed
    if (existingResponse.answers.length > 0 && existingResponse.scorePercent > 0) {
      return res.status(409).json({
        error: 'Questionnaire already completed for this session',
        result: {
          uid: existingResponse.uid,
          scorePercent: existingResponse.scorePercent,
          riskLabel: existingResponse.getRiskLabelInLanguage(language),
          recordId: existingResponse._id
        }
      });
    }

    // Validate individual answers
    for (const answer of answers) {
      if (!validateAnswer(answer)) {
        return res.status(400).json({
          error: `Invalid answer format for question ${answer.questionId}`
        });
      }
    }

    // Load questions data for scoring
    const questionsData = await loadQuestionsForScoring();
    const questions = questionsData.questions;

    // Verify all questions are answered
    const questionIds = new Set(questions.map(q => q.id));
    const answeredIds = new Set(answers.map(a => a.questionId));
    const missingQuestions = [...questionIds].filter(id => !answeredIds.has(id));
    if (missingQuestions.length > 0) {
      return res.status(400).json({
        error: 'Missing answers for questions',
        missingQuestions
      });
    }

    // Calculate risk score
    const scoreResult = processQuestionnaireScore(answers, questions, language);

    // Update the existing record
    existingResponse.language = language;
    existingResponse.questionsVersion = questionsVersion;
    existingResponse.answers = answers;
    existingResponse.scorePercent = scoreResult.riskPercent;
    existingResponse.riskLabel = scoreResult.riskLabel;
    existingResponse.updatedAt = new Date();

    // Save to DB (will persist before printing)
    await existingResponse.save();

    // Attempt to print immediately (await so we know printing status)
    let printStatus = { printed: false };
    try {
      // printToken expects the DB doc (it reads token, name, mobile, language, scorePercent)
      await printToken(existingResponse);
      printStatus.printed = true;
    } catch (printErr) {
      // Log and attach printable error to response
      console.error('Print error:', printErr);
      printStatus.printed = false;
      printStatus.printError = (printErr && printErr.message) ? printErr.message : String(printErr);
    }

    // Get score interpretation
    const interpretation = getScoreInterpretation(scoreResult.riskLabel, language);

    // Prepare response
    const responseBody = {
      uid: existingResponse.uid,
      scorePercent: scoreResult.riskPercent,
      riskLabel: scoreResult.riskLabel,
      recordId: existingResponse._id,
      submittedAt: existingResponse.updatedAt,
      interpretation: interpretation,
      printed: printStatus.printed,
      printError: printStatus.printError || null,
      statistics: {
        totalQuestions: scoreResult.totalQuestions,
        processedAnswers: scoreResult.processedAnswers,
        averageResponseTime: Math.round(
          answers.reduce((sum, a) => sum + a.responseTimeMs, 0) / answers.length
        )
      }
    };

    return res.status(200).json(responseBody);

  } catch (error) {
    console.error('Submission error:', error);
    return res.status(500).json({
      error: 'Failed to process submission'
    });
  }
});

/**
 * GET /api/submit/:uid
 * Get submission result by UID (alias for /api/result/:uid)
 */
router.get('/:uid', async (req, res) => {
  try {
    const { uid } = req.params;
    const { lang = 'english' } = req.query;

    // Validate UID format
    if (!validateUID(uid)) {
      return res.status(400).json({
        error: 'Invalid UID format'
      });
    }

    const response = await QuestionnaireResponse.findByUid(uid);
    
    if (!response) {
      return res.status(404).json({
        error: 'Submission not found'
      });
    }

    // Check if questionnaire was completed
    if (response.answers.length === 0 || response.scorePercent === 0) {
      return res.status(404).json({
        error: 'Questionnaire not completed yet'
      });
    }

    // Get score interpretation
    const interpretation = getScoreInterpretation(response.riskLabel, lang);

    // Return submission result
    res.json({
      uid: response.uid,
      name: response.name,
      language: response.language,
      scorePercent: response.scorePercent,
      riskLabel: response.getRiskLabelInLanguage(lang),
      submittedAt: response.updatedAt,
      createdAt: response.createdAt,
      interpretation: interpretation,
      statistics: {
        totalQuestions: response.answers.length,
        averageResponseTime: response.answers.length > 0 
          ? Math.round(response.answers.reduce((sum, a) => sum + a.responseTimeMs, 0) / response.answers.length)
          : 0
      }
    });

  } catch (error) {
    console.error('Submission retrieval error:', error);
    res.status(500).json({
      error: 'Failed to retrieve submission'
    });
  }
});

/**
 * GET /api/result/:uid
 * Get complete result data by UID
 */
router.get('/result/:uid', async (req, res) => {
  try {
    const { uid } = req.params;
    const { includeAnswers = 'false', lang = 'english' } = req.query;

    // Validate UID format
    if (!validateUID(uid)) {
      return res.status(400).json({
        error: 'Invalid UID format'
      });
    }

    const response = await QuestionnaireResponse.findByUid(uid);
    
    if (!response) {
      return res.status(404).json({
        error: 'Result not found'
      });
    }

    // Prepare result data
    const result = {
      uid: response.uid,
      token: response.token,
      name: response.name,
      mobile: response.mobile,
      language: response.language,
      questionsVersion: response.questionsVersion,
      scorePercent: response.scorePercent,
      riskLabel: response.getRiskLabelInLanguage(lang),
      createdAt: response.createdAt,
      updatedAt: response.updatedAt,
      isCompleted: response.answers.length > 0 && response.scorePercent > 0
    };

    // Include answers if requested
    if (includeAnswers === 'true' && response.answers.length > 0) {
      result.answers = response.answers;
      result.statistics = {
        totalQuestions: response.answers.length,
        averageResponseTime: Math.round(
          response.answers.reduce((sum, a) => sum + a.responseTimeMs, 0) / response.answers.length
        ),
        quickestResponse: Math.min(...response.answers.map(a => a.responseTimeMs)),
        slowestResponse: Math.max(...response.answers.map(a => a.responseTimeMs))
      };
    }

    // Include interpretation if completed
    if (result.isCompleted) {
      result.interpretation = getScoreInterpretation(response.riskLabel, lang);
    }

    res.json(result);

  } catch (error) {
    console.error('Result retrieval error:', error);
    res.status(500).json({
      error: 'Failed to retrieve result'
    });
  }
});

module.exports = router;