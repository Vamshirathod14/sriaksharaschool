 require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const multer = require('multer');
const csv = require('csv-parser');
// Add after other routes
const examTimetableRoutes = require('./routes/examTimetable');
const studentRoutes = require('./routes/students');
const eventRoutes = require('./routes/events');
const bonafideRoutes = require('./routes/bonafides');
const serialRoutes = require('./routes/serialRoutes');
const smsRoutes = require('./routes/smsRoutes');
const authRoutes = require('./routes/authRoutes');
const gkQuestionRoutes = require('./routes/gkQuestion');

const app = express();
app.use(cors());
app.use(express.json());

// Middleware
app.use('/api/gk-question', gkQuestionRoutes);
app.use('/api/auth', authRoutes);
app.use('/api', smsRoutes);
app.use('/api/serial', serialRoutes);
app.use('/api/bonafides', bonafideRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/exam-timetable', examTimetableRoutes);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use(cors());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
 

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI, {
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
})
.then(() => console.log('✅ Connected to MongoDB Atlas'))
.catch(err => {
  console.error('❌ MongoDB connection error:', err.message);
  process.exit(1);
});

// File upload configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

// Routes
const marqueeRoutes = require('./routes/marquee');
const imageRoutes = require('./routes/tests')(upload);

app.use('/api/marquee', marqueeRoutes);
app.use('/api/images', imageRoutes);

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
