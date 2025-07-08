// routes/serialRoutes.js
const express = require('express');
const router = express.Router();
const Serial = require('../models/Serial');

// Get next serial number
router.get('/next-serial', async (req, res) => {
  try {
    let serialDoc = await Serial.findOne({ name: 'bonafide' });

    if (!serialDoc) {
      serialDoc = new Serial();
      await serialDoc.save();
    }

    serialDoc.lastSerial += 1;
    await serialDoc.save();

    res.json({ serial: serialDoc.lastSerial });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to get serial' });
  }
});

module.exports = router;
