// models/Token.js
const mongoose = require('mongoose');

const tokenSchema = new mongoose.Schema({
  token: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  mobile: { type: String, required: true },
  language: { type: String, default: 'english' }, // 'telugu' or 'english'
  scorePercent: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

// Optionally: a post-save hook to print automatically (but we'll call print from route to control errors)
module.exports = mongoose.model('Token', tokenSchema);
