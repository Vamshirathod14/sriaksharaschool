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
router.get('/:class', async (req, res) => {
  try {
    // Combine both approaches: find most recent document for the class
    const timetable = await ExamTimetable.findOne({ class: req.params.class })
      .sort({ createdAt: -1 }); // This ensures you get the most recent document
    
    if (!timetable) {
      return res.status(404).json({ message: 'Timetable not found' });
    }
    
    res.json(timetable);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE - Delete timetable
router.delete('/:id', async (req, res) => {
  try {
    const deletedTimetable = await ExamTimetable.findByIdAndDelete(req.params.id);
    if (!deletedTimetable) {
      return res.status(404).json({ message: 'Timetable not found' });
    }
    res.json({ message: 'Timetable deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;