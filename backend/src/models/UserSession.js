const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  questionId: {
    type: Number,
    required: true
  },
  answer: {
    type: String,
    required: true,
    enum: ['Yes', 'No', 'DoNotKnow']
  },
  weight: {
    type: Number,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
}, { _id: false });

const userSessionSchema = new mongoose.Schema({
  tokenNumber: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  language: {
    type: String,
    required: true,
    enum: ['telugu', 'english']
  },
  answers: [answerSchema],
  totalRisk: {
    type: Number,
    default: 0
  },
  riskPercentage: {
    type: Number,
    min: 0,
    max: 100
  },
  isCompleted: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update timestamp on save
userSessionSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Static method to find by tokenNumber
userSessionSchema.statics.findByToken = function(tokenNumber) {
  return this.findOne({ tokenNumber });
};

// Instance method to calculate risk percentage
userSessionSchema.methods.calculateRisk = function() {
  const maxPossibleScore = 190; // 19 questions * 10 points each
  this.riskPercentage = (this.totalRisk / maxPossibleScore) * 100;
  return this.riskPercentage;
};

// Instance method to get risk level
userSessionSchema.methods.getRiskLevel = function() {
  if (!this.riskPercentage && this.riskPercentage !== 0) {
    this.calculateRisk();
  }
  
  if (this.riskPercentage < 30) return 'low';
  if (this.riskPercentage < 70) return 'medium';
  return 'high';
};

// Compound index for better query performance
userSessionSchema.index({ createdAt: -1, language: 1 });
userSessionSchema.index({ tokenNumber: 1 }, { unique: true });

module.exports = mongoose.model('UserSession', userSessionSchema);