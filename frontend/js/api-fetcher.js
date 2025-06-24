// Configuration
const API_URL = "https://sriakshara-backend.onrender.com/api"; // Change if your backend is hosted elsewhere

// 1. Fetch Marquee Announcements
async function loadLatestMarquee() {
  const marquee = document.getElementById("liveMarquee");
  
  try {
    // Show loading state
    marquee.textContent = "Loading announcement...";
    
    const response = await fetch(`${API_URL}/announcements/latest`); // Note new endpoint
    const data = await response.json();
    
    if (data.text) {
      marquee.textContent = data.text;
    } else {
      marquee.textContent = "Admissions Open! Call 8801919395 for details.";
    }
  } catch (error) {
    console.error("Failed to load announcement:", error);
    marquee.textContent = "Admissions Open! Call 8801919395 for details.";
  }
}

// Initialize when page loads
document.addEventListener("DOMContentLoaded", () => {
  loadLatestMarquee();
  
  // Optional: Refresh every 5 minutes
  setInterval(loadLatestMarquee, 5 * 60 * 1000);
});


// 2. Initialize when page loads
document.addEventListener("DOMContentLoaded", () => {
  loadMarquee();
  
  // Refresh announcements every 30 seconds
  setInterval(loadMarquee, 30000);
});
// 2. Fetch Gallery Images


// Function to display gallery images
async function loadGallery() {
  const galleryContainer = document.getElementById('galleryContainer');
  
  try {
    // Show loading state
    galleryContainer.innerHTML = '<div class="loading">Loading gallery...</div>';
    
    // Fetch images from API
    const response = await fetch(`${API_URL}/gallery`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const images = await response.json();
    
    if (!Array.isArray(images)) {
      throw new Error('Invalid data received from server');
    }
    
    // Clear previous content
    galleryContainer.innerHTML = '';
    
    if (images.length === 0) {
      galleryContainer.innerHTML = '<div class="empty">No images found in gallery</div>';
      return;
    }
    
    // Create and append image elements
    images.forEach(image => {
      const imgElement = document.createElement('div');
      imgElement.className = 'gallery-item';
      
      const imgTag = document.createElement('img');
      imgTag.src = image.url;
      imgTag.alt = image.caption || 'School activity';
      imgTag.loading = 'lazy';
      
      imgElement.appendChild(imgTag);
      
      if (image.caption) {
        const captionElement = document.createElement('p');
        captionElement.textContent = image.caption;
        imgElement.appendChild(captionElement);
      }
      
      galleryContainer.appendChild(imgElement);
    });
    
  } catch (error) {
    console.error('Failed to load gallery:', error);
    galleryContainer.innerHTML = `
      <div class="error">
        <p>Failed to load gallery. Please try again later.</p>
        <button onclick="loadGallery()">Retry</button>
      </div>
    `;
  }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
  loadGallery();
  
  // Refresh gallery every 30 seconds
  setInterval(loadGallery, 30000);
});
