// models/Serial.js
const mongoose = require('mongoose');

const SerialSchema = new mongoose.Schema({
  name: {
    type: String,
    default: 'bonafide',
    unique: true
  },
  lastSerial: {
    type: Number,
    default: 1
  }
});

module.exports = mongoose.model('Serial', SerialSchema);
