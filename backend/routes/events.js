const express = require('express');
const router = express.Router();
const Event = require('../models/Events');

// Get all events
router.get('/', async (req, res) => {
  try {
    const events = await Event.find().sort({ date: 1 }).limit(3);
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Save events
router.post('/', async (req, res) => {
  try {
    // Clear existing events
    await Event.deleteMany({});
    
    // Save new events (max 3)
    const eventsToSave = req.body.events.slice(0, 3);
    const savedEvents = await Event.insertMany(eventsToSave);
    res.json(savedEvents);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;