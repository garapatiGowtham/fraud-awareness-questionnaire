/**
 * Scoring Service for Fraud Risk Assessment
 * Implements the specified scoring algorithm
 */

/**
 * Map answer text to numeric value
 * @param {string} answer - Answer text in Telugu or English
 * @returns {number} Numeric value (0, 0.5, or 1)
 */
const mapAnswerToValue = (answer) => {
  const answerMappings = {
    // English answers
    'Yes': 1,
    'No': 0,
    "Don't Know": 0.5,
    // Telugu answers
    'అవును': 1,
    'కాదు': 0,
    'తెలియదు': 0.5
  };
  
  return answerMappings[answer] !== undefined ? answerMappings[answer] : 0;
};

/**
 * Calculate risk score based on answers and question weights
 * NEW LOGIC: If any fraud-related question is answered "Yes", mark as HIGH RISK
 * @param {Array} answers - Array of answer objects with questionId and answer
 * @param {Array} questions - Array of questions with weights
 * @returns {object} Score calculation result
 */
const calculateRiskScore = (answers, questions) => {
  // Define fraud-related questions (questions where "Yes" indicates fraud risk)
  // All questions except q10, q17, q19 are fraud indicators
  const fraudIndicatorQuestions = [
    'q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7', 'q8', 'q9', 
    'q11', 'q12', 'q13', 'q14', 'q15', 'q16', 'q18'
  ];
  
  // Check for any "Yes" answers to fraud indicator questions
  let hasYesAnswer = false;
  let fraudAnswers = [];
  
  answers.forEach(answerObj => {
    const isYesAnswer = answerObj.answer === 'Yes' || answerObj.answer === 'అవును';
    
    if (fraudIndicatorQuestions.includes(answerObj.questionId) && isYesAnswer) {
      hasYesAnswer = true;
      fraudAnswers.push(answerObj.questionId);
    }
  });
  
  // If any fraud indicator question was answered with "Yes", mark as HIGH RISK
  if (hasYesAnswer) {
    return {
      scoreSum: 100,
      maxPossible: 100,
      riskPercent: 100.0,
      processedAnswers: answers.length,
      totalQuestions: questions.length,
      isHighRisk: true,
      fraudIndicators: fraudAnswers,
      triggerReason: 'fraud_detected'
    };
  }
  
  // If no fraud indicators, calculate normally but cap at medium risk
  const weightMap = {};
  questions.forEach(q => {
    weightMap[q.id] = q.weight;
  });
  
  let scoreSum = 0;
  let maxPossible = 0;
  let processedAnswers = 0;
  
  // Calculate score for each answer
  answers.forEach(answerObj => {
    const weight = weightMap[answerObj.questionId];
    
    if (weight !== undefined) {
      const mappedValue = mapAnswerToValue(answerObj.answer);
      const contribution = weight * mappedValue;
      
      scoreSum += contribution;
      maxPossible += weight * 1; // Max possible is weight * 1
      processedAnswers++;
    }
  });
  
  // Calculate risk percentage - cap at 65% if no fraud indicators
  let riskPercent = maxPossible > 0 ? (scoreSum / maxPossible) * 100 : 0;
  if (riskPercent > 65) {
    riskPercent = 65; // Cap at medium risk level
  }
  
  // Round to one decimal place
  const roundedPercent = Math.round(riskPercent * 10) / 10;
  
  return {
    scoreSum,
    maxPossible,
    riskPercent: roundedPercent,
    processedAnswers,
    totalQuestions: questions.length,
    isHighRisk: false,
    fraudIndicators: [],
    triggerReason: 'normal_calculation'
  };
};

/**
 * Determine risk label based on percentage
 * @param {number} riskPercent - Risk percentage (0-100)
 * @param {string} language - Language for the label ('telugu' or 'english')
 * @returns {string} Risk label
 */
const getRiskLabel = (riskPercent, language = 'english') => {
  let level;
  
  if (riskPercent >= 0 && riskPercent <= 33.0) {
    level = 'Low';
  } else if (riskPercent >= 33.01 && riskPercent <= 66.0) {
    level = 'Medium';
  } else if (riskPercent >= 66.01 && riskPercent <= 100) {
    level = 'High';
  } else {
    level = 'Unknown';
  }
  
  // Return Telugu equivalent if requested
  if (language === 'telugu') {
    const teluguMappings = {
      'Low': 'తక్కువ',
      'Medium': 'మధ్యస్థ',
      'High': 'ఉన్నత',
      'Unknown': 'తెలియని'
    };
    return teluguMappings[level] || level;
  }
  
  return level;
};

/**
 * Process complete questionnaire submission
 * @param {Array} answers - User answers
 * @param {Array} questions - Questions with weights
 * @param {string} language - User's selected language
 * @returns {object} Complete scoring result
 */
const processQuestionnaireScore = (answers, questions, language = 'english') => {
  // Validate inputs
  if (!Array.isArray(answers) || !Array.isArray(questions)) {
    throw new Error('Answers and questions must be arrays');
  }
  
  if (answers.length === 0) {
    throw new Error('No answers provided');
  }
  
  if (questions.length === 0) {
    throw new Error('No questions provided');
  }
  
  // Calculate score
  const scoreResult = calculateRiskScore(answers, questions);
  
  // Get risk label
  const riskLabel = getRiskLabel(scoreResult.riskPercent, language);
  
  return {
    ...scoreResult,
    riskLabel,
    language,
    timestamp: new Date()
  };
};

/**
 * Validate answer format
 * @param {object} answer - Answer object to validate
 * @returns {boolean} True if valid
 */
const validateAnswer = (answer) => {
  if (!answer || typeof answer !== 'object') {
    return false;
  }
  
  const requiredFields = ['questionId', 'answer', 'responseTimeMs'];
  const hasAllFields = requiredFields.every(field => answer.hasOwnProperty(field));
  
  if (!hasAllFields) {
    return false;
  }
  
  // Validate answer values
  const validAnswers = ['Yes', 'No', "Don't Know", 'అవును', 'కాదు', 'తెలియదు'];
  if (!validAnswers.includes(answer.answer)) {
    return false;
  }
  
  // Validate response time is a positive number
  if (typeof answer.responseTimeMs !== 'number' || answer.responseTimeMs < 0) {
    return false;
  }
  
  return true;
};

/**
 * Get score interpretation based on risk level
 * @param {string} riskLabel - Risk label
 * @param {string} language - Language for interpretation
 * @returns {object} Score interpretation
 */
const getScoreInterpretation = (riskLabel, language = 'english') => {
  const interpretations = {
    'Low': {
      english: {
        title: 'Low Risk',
        message: 'You appear to have good awareness about fraud prevention. Keep staying vigilant!',
        recommendation: 'Continue following safe banking practices and stay updated on new fraud techniques.'
      },
      telugu: {
        title: 'తక్కువ ప్రమాదం',
        message: 'మీకు మోసం నివారణ గురించి మంచి అవగాహన ఉన్నట్లు కనిపిస్తోంది. జాగ్రత్తగా ఉండటం కొనసాగించండి!',
        recommendation: 'సురక్షిత బ్యాంకింగ్ పద్ధతులను అనుసరించడం కొనసాగించండి మరియు కొత్త మోసపు పద్ధతుల గురించి తెలుసుకోండి.'
      }
    },
    'Medium': {
      english: {
        title: 'Medium Risk',
        message: 'You have some knowledge about fraud prevention, but there is room for improvement.',
        recommendation: 'Learn more about common fraud techniques and always verify before sharing personal information.'
      },
      telugu: {
        title: 'మధ్యస్థ ప్రమాదం',
        message: 'మీకు మోసం నివారణ గురించి కొంత జ్ఞానం ఉంది, కానీ మెరుగుపరుచుకోవాల్సిన అవసరం ఉంది.',
        recommendation: 'సాధారణ మోసపు పద్ధతుల గురించి మరింత తెలుసుకోండి మరియు వ్యక్తిగత సమాచారం పంచుకునే ముందు ఎల్లప్పుడూ ధృవీకరించండి.'
      }
    },
    'High': {
      english: {
        title: 'HIGH RISK - IMMEDIATE ACTION REQUIRED',
        message: '🚨 WARNING: Based on your responses, you may be currently targeted by fraudsters or have been exposed to fraud attempts.',
        recommendation: '⚠️ IMMEDIATE ACTIONS:\n\n1. 📞 CALL 1930 (Cyber Crime Helpline) RIGHT NOW\n2. 🏦 Contact your bank immediately and inform them\n3. 🚫 Do NOT share any personal information with unknown callers\n4. 💳 Monitor your bank accounts closely\n5. 📱 Block suspicious phone numbers\n6. 👮 Consider filing a police complaint if money was transferred\n\n🆘 Remember: Real government agencies, banks, or police will NEVER ask for money, passwords, or OTPs over phone or video call.',
        urgentHelp: 'Call 1930 immediately for cyber crime assistance'
      },
      telugu: {
        title: 'అధిక ప్రమాదం - తక్షణ చర్య అవసరం',
        message: '🚨 హెచ్చరిక: మీ సమాధానాల ఆధారంగా, మీరు ప్రస్తుతం మోసగాళ్ళచే లక్ష్యంగా చేయబడుతున్నారు లేదా మోసపు ప్రయత్నాలకు గురికావడం జరిగింది.',
        recommendation: '⚠️ తక్షణ చర్యలు:\n\n1. 📞 ఇప్పుడే 1930 (సైబర్ క్రైమ్ హెల్ప్‌లైన్) కు కాల్ చేయండి\n2. 🏦 మీ బ్యాంకును వెంటనే సంప్రదించి తెలియజేయండి\n3. 🚫 తెలియని కాలర్లతో వ్యక్తిగత సమాచారం పంచుకోవద్దు\n4. 💳 మీ బ్యాంక్ ఖాతాలను దగ్గరగా పర్యవేక్షించండి\n5. 📱 అనుమానాస్పద ఫోన్ నంబర్లను బ్లాక్ చేయండి\n6. 👮 డబ్బు బదిలీ అయ్యుంటే పోలీస్ కంప్లైంట్ ఇవ్వాలని పరిగణించండి\n\n🆘 గుర్తుంచుకోండి: నిజమైన ప్రభుత్వ సంస్థలు, బ్యాంకులు లేదా పోలీసులు ఫోన్ లేదా వీడియో కాల్ ద్వారా డబ్బు, పాస్‌వర్డ్‌లు లేదా OTPలను ఎప్పుడూ అడగరు.',
        urgentHelp: 'సైబర్ క్రైమ్ సహాయం కోసం వెంటనే 1930కు కాల్ చేయండి'
      }
    }
  };
  
  const riskKey = riskLabel === 'తక్కువ' ? 'Low' : 
                  riskLabel === 'మధ్యస్థ' ? 'Medium' : 
                  riskLabel === 'ఉన్నత' ? 'High' : riskLabel;
  
  return interpretations[riskKey] ? interpretations[riskKey][language] : null;
};

module.exports = {
  mapAnswerToValue,
  calculateRiskScore,
  getRiskLabel,
  processQuestionnaireScore,
  validateAnswer,
  getScoreInterpretation
};