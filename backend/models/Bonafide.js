const mongoose = require('mongoose');

const bonafideSchema = new mongoose.Schema({
  name: { type: String, required: true },
  fatherName: { type: String, required: true },
  dob: { type: String, required: true },
  admissionNumber: { type: String, required: true, unique: true },
  className: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Bonafide', bonafideSchema);
