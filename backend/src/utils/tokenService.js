const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');

/**
 * Generate a unique UUID v4
 * @returns {string} UUID v4 string
 */
const generateUID = () => {
  return uuidv4();
};

/**
 * Generate a random 8-character alphanumeric token
 * @returns {string} 8-character token
 */
const generateToken = () => {
  // Use crypto for better randomness
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let token = '';
  
  for (let i = 0; i < 8; i++) {
    const randomIndex = crypto.randomInt(0, chars.length);
    token += chars[randomIndex];
  }
  
  return token;
};

/**
 * Validate if a token is properly formatted
 * @param {string} token - Token to validate
 * @returns {boolean} True if valid
 */
const validateToken = (token) => {
  if (!token || typeof token !== 'string') {
    return false;
  }
  
  // Should be exactly 8 characters, alphanumeric uppercase
  const tokenRegex = /^[A-Z0-9]{8}$/;
  return tokenRegex.test(token);
};

/**
 * Validate if a UID is properly formatted UUID v4
 * @param {string} uid - UID to validate
 * @returns {boolean} True if valid
 */
const validateUID = (uid) => {
  if (!uid || typeof uid !== 'string') {
    return false;
  }
  
  // UUID v4 regex
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uid);
};

/**
 * Generate session data with UID and token
 * @returns {object} Object containing uid and token
 */
const generateSessionData = () => {
  return {
    uid: generateUID(),
    token: generateToken()
  };
};

/**
 * Create a session expiry timestamp
 * @param {number} hours - Hours from now (default: 1 hour)
 * @returns {Date} Expiry date
 */
const createSessionExpiry = (hours = 1) => {
  const expiry = new Date();
  expiry.setHours(expiry.getHours() + hours);
  return expiry;
};

module.exports = {
  generateUID,
  generateToken,
  validateToken,
  validateUID,
  generateSessionData,
  createSessionExpiry
};