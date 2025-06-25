const express = require('express');
const router = express.Router();
const Marquee = require('../models/Marquee');

// Get current marquee text
router.get('/', async (req, res) => {
  try {
    let marquee = await Marquee.findOne().sort({ updatedAt: -1 });
    if (!marquee) {
      marquee = await Marquee.create({ text: 'Welcome to Sri Akshara High School' });
    }
    res.json(marquee);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update marquee text
router.post('/', async (req, res) => {
  try {
    const { text } = req.body;
    const marquee = await Marquee.create({ text });
    res.status(201).json(marquee);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;