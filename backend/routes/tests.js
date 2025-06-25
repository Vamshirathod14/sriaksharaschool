module.exports = function(upload) {
  const express = require('express');
  const router = express.Router();
  const Image = require('../models/Images');
  const fs = require('fs');
  const path = require('path');

  // Get all images
  router.get('/', async (req, res) => {
    try {
      const images = await Image.find().sort({ createdAt: -1 });
      res.json(images);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  // Upload new image
  router.post('/', upload.single('image'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
      }

      const image = new Image({
        filename: req.file.filename,
        originalName: req.file.originalname
      });

      const savedImage = await image.save();
      res.status(201).json(savedImage);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  });

  // Delete an image
  router.delete('/:id', async (req, res) => {
    try {
      const image = await Image.findById(req.params.id);
      
      if (!image) {
        return res.status(404).json({ message: 'Image not found' });
      }

      // Delete file from uploads folder
      const filePath = path.join(__dirname, '../uploads', image.filename);
      
      fs.unlink(filePath, async (err) => {
        if (err) {
          console.error('Error deleting file:', err);
          return res.status(500).json({ message: 'Error deleting file' });
        }

        // Delete database record
        await Image.findByIdAndDelete(req.params.id);
        res.json({ message: 'Image deleted successfully' });
      });

    } catch (error) {
      console.error('Error deleting image:', error);
      res.status(500).json({ message: 'Server error' });
    }
  });

  return router;
};