// databaseMigration.js
require('dotenv').config();
const mongoose = require('mongoose');
const GalleryImage = require('./models/GalleryImage'); // Path to your model

async function fixImageUrls() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/yourdbname');

    const images = await GalleryImage.find();
    const BASE_URL = process.env.BASE_URL || 'https://sriakshara-backend.onrender.com';
    let fixedCount = 0;

    for (const image of images) {
      if (image.url.includes('localhost')) {
        // Extract filename (e.g., "1750883296727-310245950.jpg")
        const filename = image.url.split('/').pop(); 
        
        // Update URL format
        image.url = `${BASE_URL}/uploads/${filename}`;
        await image.save();
        fixedCount++;
        
        console.log(`Updated: ${filename}`);
      }
    }

    console.log(`✅ Fixed ${fixedCount} image URLs`);
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

fixImageUrls();