import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(`API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('API Response Error:', error.response?.data || error.message);
    
    // Handle common error scenarios
    if (error.code === 'ECONNABORTED') {
      throw new Error('Request timeout. Please check your connection and try again.');
    }
    
    if (!error.response) {
      throw new Error('Network error. Please check your internet connection.');
    }
    
    const { status, data } = error.response;
    
    switch (status) {
      case 400:
        throw new Error(data.error || 'Invalid request data.');
      case 404:
        throw new Error(data.error || 'Resource not found.');
      case 409:
        throw new Error(data.error || 'Conflict - resource already exists.');
      case 429:
        throw new Error('Too many requests. Please wait and try again.');
      case 500:
        throw new Error('Server error. Please try again later.');
      default:
        throw new Error(data.error || `Request failed with status ${status}`);
    }
  }
);

/**
 * Session API functions
 */
export const sessionAPI = {
  /**
   * Create a new session
   * @param {Object} userData - User data
   * @param {string} userData.name - User's name
   * @param {string} userData.tokenNumber - Unique token number
   * @param {string} userData.language - Selected language ('telugu' or 'english')
   * @returns {Promise<Object>} Session data with tokenNumber
   */
  async createSession(userData) {
    try {
      const response = await api.post('/session/start', userData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

};

/**
 * Questions API functions
 */
export const questionsAPI = {
  /**
   * Get all questions for a language
   * @param {string} language - Language ('telugu' or 'english')
   * @returns {Promise<Object>} Questions data with answer options
   */
  async getQuestions(language = 'english') {
    try {
      const response = await api.get('/questions', {
        params: { lang: language }
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get questions metadata
   * @param {string} language - Language ('telugu' or 'english')
   * @returns {Promise<Object>} Questions metadata
   */
  async getMetadata(language = 'english') {
    try {
      const response = await api.get('/questions/metadata', {
        params: { lang: language }
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get a specific question by ID
   * @param {string} questionId - Question ID
   * @param {string} language - Language ('telugu' or 'english')
   * @returns {Promise<Object>} Question data
   */
  async getQuestion(questionId, language = 'english') {
    try {
      const response = await api.get(`/questions/${questionId}`, {
        params: { lang: language }
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Validate answers against questions
   * @param {Array} answers - Array of answer objects
   * @param {string} language - Language ('telugu' or 'english')
   * @returns {Promise<Object>} Validation result
   */
  async validateAnswers(answers, language = 'english') {
    try {
      const response = await api.post('/questions/validate', {
        answers,
        language
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};

/**
 * Answer API functions
 */
export const answerAPI = {
  /**
   * Save individual answer
   * @param {Object} answerData - Answer data
   * @param {string} answerData.tokenNumber - Token number
   * @param {number} answerData.questionId - Question ID (1-19)
   * @param {string} answerData.answer - Answer ('Yes', 'No', 'DoNotKnow')
   * @returns {Promise<Object>} Answer result with updated risk
   */
  async saveAnswer(answerData) {
    try {
      const response = await api.post('/answer', answerData);
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};

/**
 * Score API functions
 */
export const scoreAPI = {
  /**
   * Compute and save final score
   * @param {string} tokenNumber - Token number
   * @returns {Promise<Object>} Final score result
   */
  async computeFinalScore(tokenNumber) {
    try {
      const response = await api.post('/score/final', { tokenNumber });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get score by token
   * @param {string} token - Token number
   * @returns {Promise<Object>} Score result
   */
  async getScore(token) {
    try {
      const response = await api.get(`/score/${token}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};

/**
 * Submission API functions (deprecated - use scoreAPI)
 */
export const submissionAPI = {
  /**
   * Submit questionnaire answers
   * @param {Object} submissionData - Submission data
   * @param {string} submissionData.uid - Session UID
   * @param {string} submissionData.token - Session token
   * @param {string} submissionData.language - Language
   * @param {string} submissionData.questionsVersion - Questions version
   * @param {Array} submissionData.answers - Array of answers
   * @returns {Promise<Object>} Submission result with score
   */
  async submitAnswers(submissionData) {
    try {
      const response = await api.post('/submit', submissionData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Get submission result by UID
   * @param {string} uid - Session UID
   * @param {string} language - Language for result display
   * @returns {Promise<Object>} Submission result
   */
  async getSubmissionResult(uid, language = 'english') {
    try {
      const response = await api.get(`/submit/${uid}`, {
        params: { lang: language }
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};

/**
 * Results API functions
 */
export const resultsAPI = {
  /**
   * Get complete result data by UID
   * @param {string} uid - Session UID
   * @param {string} language - Language for result display
   * @param {boolean} includeAnswers - Whether to include answer details
   * @returns {Promise<Object>} Complete result data
   */
  async getResult(uid, language = 'english', includeAnswers = false) {
    try {
      const response = await api.get(`/result/result/${uid}`, {
        params: { 
          lang: language,
          includeAnswers: includeAnswers.toString()
        }
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};

/**
 * Health check function
 */
export const healthAPI = {
  /**
   * Check API health
   * @returns {Promise<Object>} Health status
   */
  async checkHealth() {
    try {
      const response = await api.get('/health');
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};

/**
 * Utility functions
 */
export const utils = {
  /**
   * Validate token number format
   * @param {string} tokenNumber - Token number
   * @returns {boolean} True if valid
   */
  validateTokenNumber(tokenNumber) {
    return tokenNumber && tokenNumber.trim().length > 0 && tokenNumber.trim().length <= 50;
  },

  /**
   * Validate name format
   * @param {string} name - Name
   * @returns {boolean} True if valid
   */
  validateName(name) {
    return name && name.trim().length > 0 && name.trim().length <= 100;
  },

  /**
   * Format mobile number for display
   * @param {string} mobile - Mobile number
   * @returns {string} Formatted mobile number
   */
  formatMobile(mobile) {
    if (!mobile || mobile.length !== 10) return mobile;
    return `${mobile.slice(0, 5)} ${mobile.slice(5)}`;
  },

  /**
   * Format risk percentage
   * @param {number} percentage - Risk percentage
   * @returns {string} Formatted percentage
   */
  formatRiskPercentage(percentage) {
    return `${percentage.toFixed(1)}%`;
  },

  /**
   * Get risk level color
   * @param {string|Object} riskLabel - Risk label (string or object with english/telugu properties)
   * @returns {string} CSS class name
   */
  getRiskLevelClass(riskLabel) {
    if (!riskLabel) return 'risk-medium';
    
    // Handle object with english/telugu properties
    let labelText = '';
    if (typeof riskLabel === 'object') {
      labelText = riskLabel.english || riskLabel.telugu || '';
    } else {
      labelText = riskLabel;
    }
    
    if (!labelText || typeof labelText !== 'string') {
      return 'risk-medium';
    }
    
    const normalizedLabel = labelText.toLowerCase();
    if (normalizedLabel.includes('low') || normalizedLabel.includes('తక్కువ')) {
      return 'risk-low';
    } else if (normalizedLabel.includes('medium') || normalizedLabel.includes('మధ్యస్థ')) {
      return 'risk-medium';
    } else if (normalizedLabel.includes('high') || normalizedLabel.includes('ఉన్నత') || normalizedLabel.includes('అధిక')) {
      return 'risk-high';
    }
    return 'risk-medium';
  }
};

export default api;