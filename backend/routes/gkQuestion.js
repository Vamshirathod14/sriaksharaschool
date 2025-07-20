const express = require('express');
const router = express.Router();
const GKQuestion = require('../models/gkQuestions');

// Get current GK question
router.get('/', async (req, res) => {
  try {
    const question = await GKQuestion.findOne().sort({ createdAt: -1 });
    res.json(question || { question: '', answer: '' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add new GK question
router.post('/', async (req, res) => {
  try {
    const { question, answer } = req.body;
    const newQuestion = new GKQuestion({ question, answer });
    await newQuestion.save();
    res.status(201).json(newQuestion);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;