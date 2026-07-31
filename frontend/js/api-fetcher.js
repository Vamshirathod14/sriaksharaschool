// api-fetcher.js - Updated to work with the admin panel backend

// Base API URL - Update this to your production URL when deploying
const API_BASE_URL = 'https://sriakshara-backend-edkl.onrender.com/api';

/**
 * Fetches and updates the marquee text from the backend
 */
async function fetchAndUpdateMarquee() {
  try {
    const response = await fetch(`${API_BASE_URL}/marquee`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    const marqueeElement = document.getElementById('liveMarquee');
    
    if (data.text && data.text.trim() !== '') {
      marqueeElement.textContent = data.text;
    } else {
      // Fallback marquee text if empty response
      marqueeElement.textContent = 'Admissions Open for 2024-25 Academic Year | Call 8801919395 for details';
    }
  } catch (error) {
    console.error('Error fetching marquee text:', error);
    // Fallback marquee text if API fails
    document.getElementById('liveMarquee').textContent = 'Admissions Open for 2024-25 Academic Year | Call 8801919395 for details';
  }
}

/**
 * Fetches and displays gallery images from the backend
 */
async function fetchAndDisplayGallery() {
  const galleryContainer = document.getElementById('galleryContainer');
  
  try {
    // Show loading state
    galleryContainer.innerHTML = `
      <div class="loading-spinner">
        <img src="assets/loading.gif" alt="Loading gallery content" class="spinner-img">
        <p>Loading gallery...</p>
      </div>
    `;
    
    const response = await fetch(`${API_BASE_URL}/images`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const images = await response.json();
    
    // Clear loading spinner
    galleryContainer.innerHTML = '';
    
    if (images.length > 0) {
      // Create gallery items for each image
      images.forEach(image => {
        const imgElement = document.createElement('div');
        imgElement.className = 'gallery-item';
        imgElement.innerHTML = `
          <img src="${API_BASE_URL}/uploads/${image.filename}" alt="School activity" loading="lazy">
        `;
        galleryContainer.appendChild(imgElement);
      });
    } else {
      // Show default images if no images are returned
      showDefaultGallery();
    }
  } catch (error) {
    console.error('Error fetching gallery images:', error);
    showDefaultGallery();
  }
}

/**
 * Displays default gallery images when API fails or returns empty
 */
function showDefaultGallery() {
  const galleryContainer = document.getElementById('galleryContainer');
  galleryContainer.innerHTML = `
    <div class="gallery-item">
      <img src="assets/childrens.JPG" alt="Students in classroom">
    </div>
    <div class="gallery-item">
      <img src="assets/playground.jpg" alt="School playground">
    </div>
    <div class="gallery-item">
      <img src="assets/building.jpg" alt="School building">
    </div>
    <div class="gallery-item">
      <img src="assets/calssroom.jpeg" alt="Classroom facility">
    </div>
  `;
}

/**
 * Initializes all dynamic content
 */
function initializeDynamicContent() {
  // Fetch and update marquee text immediately
  fetchAndUpdateMarquee();
  
  // Then refresh every 5 minutes
  setInterval(fetchAndUpdateMarquee, 300000);
  
  // Fetch and display gallery images
  fetchAndDisplayGallery();
  
  // You can add more dynamic content initializers here as needed
}

// Initialize when DOM is fully loaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeDynamicContent);
} else {
  initializeDynamicContent();
}

// Export functions for testing/modular use (if needed)
export {
  fetchAndUpdateMarquee,
  fetchAndDisplayGallery,
  initializeDynamicContent
};
