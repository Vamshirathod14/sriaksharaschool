const express = require('express');
const router = express.Router();
const Student = require('../models/Pupils');
const twilio = require('twilio');
require('dotenv').config();

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;
const client = twilio(accountSid, authToken);

// Add single student
router.post('/students', async (req, res) => {
  try {
    const student = new Student(req.body);
    await student.save();
    res.status(201).json(student);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Bulk upload students
router.post('/students/bulk', async (req, res) => {
  try {
    const students = await Student.insertMany(req.body);
    res.status(201).json(students);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get students by class
router.get('/students/class/:className', async (req, res) => {
  try {
    const students = await Student.find({ className: req.params.className });
    res.json(students);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all unique classes
router.get('/students/classes', async (req, res) => {
  try {
    const classes = await Student.distinct('className');
    res.json(classes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
// Send bulk SMS to all students
router.post('/sms/bulk', async (req, res) => {
  try {
    const { message } = req.body;
    const students = await Student.find({});
    
    const sendPromises = students.map(student => {
      return client.messages.create({
        body: message,
        from: twilioPhoneNumber,
        to: `+91${student.phoneNumber}` // Assuming Indian numbers
      });
    });

    await Promise.all(sendPromises);
    res.json({ success: true, message: 'Bulk SMS sent successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
// Send individual SMS
router.post('/sms/send', async (req, res) => {
  try {
    const { phoneNumber, message } = req.body;
    
    await client.messages.create({
      body: message,
      from: twilioPhoneNumber,
      to: `+91${phoneNumber}`
    });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Send SMS to class
router.post('/sms/class', async (req, res) => {
  try {
    const { className, message } = req.body;
    const students = await Student.find({ className });
    
    const sendPromises = students.map(student => {
      return client.messages.create({
        body: message,
        from: twilioPhoneNumber,
        to: `+91${student.phoneNumber}` // Assuming Indian numbers
      });
    });

    await Promise.all(sendPromises);
    res.json({ success: true, message: `SMS sent to ${className} class successfully` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;