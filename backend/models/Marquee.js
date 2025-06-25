const mongoose = require('mongoose');

const marqueeSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Marquee', marqueeSchema);