require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/schoolDB', {
   
})
.then(() => console.log('Connected to MongoDB'))
.catch(err => console.error('MongoDB connection error:', err));

// Models
const Announcement = require('./models/Announcement');
const GalleryImage = require('./models/GalleryImage');

// Configure Multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png/;
    const mimetype = filetypes.test(file.mimetype);
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    
    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Only JPEG, JPG, and PNG files are allowed!'));
  },
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ===== Announcement Routes =====
// Get all announcements (for admin panel)
app.get('/api/announcements', async (req, res) => {
  try {
    const announcements = await Announcement.find().sort({ createdAt: -1 });
    res.json(announcements);
  } catch (err) {
    console.error('Error fetching announcements:', err);
    res.status(500).json({ error: 'Failed to fetch announcements' });
  }
});

// Get only the latest active announcement (for marquee)
app.get('/api/announcements/latest', async (req, res) => {
  try {
    const latestAnnouncement = await Announcement.findOne()
      .sort({ createdAt: -1 })
      .select('text');
    
    if (latestAnnouncement) {
      res.json(latestAnnouncement);
    } else {
      res.json({ text: "Admissions Open! Call 8801919395 for details." });
    }
  } catch (err) {
    console.error('Error fetching latest announcement:', err);
    res.status(500).json({ error: 'Failed to fetch announcement' });
  }
});

// Create new announcement (and automatically makes it the latest)
app.post('/api/announcements', async (req, res) => {
  try {
    // First delete all existing announcements if you want only one active
    await Announcement.deleteMany({});
    
    // Create the new (and now only) announcement
    const announcement = new Announcement({ text: req.body.text });
    await announcement.save();
    
    res.status(201).json(announcement);
  } catch (err) {
    console.error('Error creating announcement:', err);
    res.status(400).json({ error: 'Failed to create announcement' });
  }
});

// ===== Gallery Routes =====
app.get('/api/gallery', async (req, res) => {
  try {
    const images = await GalleryImage.find().sort({ createdAt: -1 });
    const imagesWithUrls = images.map(image => ({
      ...image._doc,
      url: `${req.protocol}://${req.get('host')}${image.url}`
    }));
    res.json(imagesWithUrls);
  } catch (err) {
    console.error('Error fetching gallery images:', err);
    res.status(500).json({ error: 'Failed to fetch gallery images' });
  }
});

app.post('/api/gallery', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file uploaded' });
    }

    const newImage = new GalleryImage({
      url: `/uploads/${req.file.filename}`,
      caption: req.body.caption || ''
    });

    await newImage.save();
    
    res.status(201).json({
      ...newImage._doc,
      url: `${req.protocol}://${req.get('host')}${newImage.url}`
    });
  } catch (err) {
    console.error('Error uploading image:', err);
    res.status(500).json({ error: 'Failed to upload image' });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Uploads directory: ${path.join(__dirname, 'uploads')}`);
});