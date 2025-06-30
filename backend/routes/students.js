const express = require('express');
const csvParser = require('csv-parser');
const fs = require('fs');
const router = express.Router();
const Student = require('../models/Student');
const multer = require('multer');

const upload = multer({ dest: 'uploads/' });

router.post('/upload', upload.single('file'), async (req, res) => {
  const results = [];
  fs.createReadStream(req.file.path)
    .pipe(csvParser())
    .on('data', (data) => {
      results.push({
        name: data.Name,
        fatherName: data.FatherName,
        className: data.Class,
        rollNumber: data.RollNumber,
        admissionNumber: data.AdmissionNumber,
      });
    })
    .on('end', async () => {
      try {
        await Student.insertMany(results);
        res.json({ success: true, message: 'Students uploaded successfully' });
      } catch (error) {
        res.status(500).json({ success: false, message: error.message });
      }
    });
});

router.get('/:className', async (req, res) => {
  try {
    const students = await Student.find({ className: req.params.className });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
