const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  date: String,
  subject: String,
  startTime: String,
  endTime: String,
  minMarks: Number,
  maxMarks: Number,
  endTime: String
 
});

const examTimetableSchema = new mongoose.Schema({
  class: String,
  examType: String,
  subjects: [subjectSchema]
}, {
  timestamps: true
});

 
module.exports = mongoose.model('ExamTimetable', examTimetableSchema);
 
module.exports = mongoose.model('ExamTimetable', examTimetableSchema);

