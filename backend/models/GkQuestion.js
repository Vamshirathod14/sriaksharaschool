const mongoose = require('mongoose');

const gkQuestionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true,
    trim: true
  },
  answer: {
    type: String,
    trim: true
  },
  date: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

const GKQuestion = mongoose.model('GKQuestion', gkQuestionSchema);

module.exports = GKQuestion;