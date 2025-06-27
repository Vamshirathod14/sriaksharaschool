const express = require('express');
const router = express.Router();
const ExamTimetable = require('../models/ExamTimetable');

// POST - Save/Update timetable
router.post('/', async (req, res) => {
  const { class: className, examType, subjects } = req.body;

  try {
    let existing = await ExamTimetable.findOne({ class: className, examType });

    if (existing) {
      existing.subjects = subjects;
      await existing.save();
    } else {
      await ExamTimetable.create({ class: className, examType, subjects });
    }

    res.status(200).json({ message: 'Timetable saved' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET - All timetables
router.get('/', async (req, res) => {
  try {
    const timetables = await ExamTimetable.find();
    res.json(timetables);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET - By class
router.get('/:className', async (req, res) => {
  try {
    const data = await ExamTimetable.find({ class: req.params.className });
    res.json(data[0] || null); // Return first matching record or null
  } catch (err) {
    res.status(404).json({ message: 'Timetable not found' });
  }
});

// DELETE - Delete timetable
router.delete('/:className/:examType', async (req, res) => {
  try {
    await ExamTimetable.deleteOne({ class: req.params.className, examType: req.params.examType });
    res.json({ message: 'Timetable deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
