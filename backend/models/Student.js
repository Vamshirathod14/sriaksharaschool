const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  name: String,
  fatherName: String,
  className: String,
  rollNumber: String,
  admissionNumber: String,
});

module.exports = mongoose.model('Student', studentSchema);
