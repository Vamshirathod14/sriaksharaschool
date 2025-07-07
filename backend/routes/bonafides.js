const express = require('express');
const router = express.Router();
const multer = require('multer');
const csv = require('csv-parser');
const fs = require('fs');
const Bonafide = require('../models/Bonafide');

// ✅ Add Single Bonafide Student
router.post('/add', async (req, res) => {
  try {
    const newStudent = new Bonafide(req.body);
    await newStudent.save();
    res.status(201).json({ message: 'Student added successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to add student' });
  }
});

// ✅ Upload CSV
const upload = multer({ dest: 'uploads/' });

router.post('/upload-csv', upload.single('file'), async (req, res) => {
  const results = [];

  fs.createReadStream(req.file.path)
    .pipe(csv())
    .on('data', (data) => results.push(data))
    .on('end', async () => {
      try {
        await Bonafide.insertMany(results);
        fs.unlinkSync(req.file.path); // delete temp file
        res.json({ message: 'CSV uploaded successfully' });
      } catch (error) {
        res.status(500).json({ error: 'Error uploading CSV', detail: error.message });
      }
    });
});


// ✅ Get Bonafide Student by Admission Number
router.get('/:admissionNumber', async (req, res) => {
  try {
    const student = await Bonafide.findOne({ admissionNumber: req.params.admissionNumber });
    if (!student) return res.status(404).json({ error: 'Student not found' });
    res.json(student);
  } catch (err) {
    res.status(500).json({ error: 'Error fetching student' });
  }
});

module.exports = router;
