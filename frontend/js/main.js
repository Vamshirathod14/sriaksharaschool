// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    e.preventDefault();
    
    const targetId = this.getAttribute('href');
    const targetElement = document.querySelector(targetId);
    
    if (targetElement) {
      window.scrollTo({
        top: targetElement.offsetTop - 80,
        behavior: 'smooth'
      });
      
      // Update active nav link
      document.querySelectorAll('.main-nav a').forEach(link => {
        link.classList.remove('active');
      });
      this.classList.add('active');
    }
  });
});

// Update active nav link on scroll
window.addEventListener('scroll', () => {
  const sections = document.querySelectorAll('section');
  let currentSection = '';
  
  sections.forEach(section => {
    const sectionTop = section.offsetTop;
    const sectionHeight = section.clientHeight;
    
    if (pageYOffset >= sectionTop - 100) {
      currentSection = section.getAttribute('id');
    }
  });
  
  document.querySelectorAll('.main-nav a').forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${currentSection}`) {
      link.classList.add('active');
    }
  });
});

// Form submission
const contactForm = document.querySelector('.contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', function(e) {
    e.preventDefault();
    alert('Thank you for your message! We will contact you soon.');
    this.reset();
  });
}

// Enroll Now button functionality
const enrollBtn = document.querySelector('.enroll-now');
if (enrollBtn) {
  enrollBtn.addEventListener('click', () => {
    window.location.href = '#contact';
  });
}

//topper js
 const modal = document.getElementById('topperModal');
  const btn = document.querySelector('.meet-toppers');
  const span = document.querySelector('.close');

  btn.onclick = () => {
    modal.style.display = "block";
  }

  span.onclick = () => {
    modal.style.display = "none";
  }

  window.onclick = function(event) {
    if (event.target === modal) {
      modal.style.display = "none";
    }
  }
 const toggleButton = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  const navLinkItems = document.querySelectorAll('#navLinks li a');

  toggleButton.addEventListener('click', () => {
    navLinks.classList.toggle('show');
  });

  // Close menu when any nav link is clicked
  navLinkItems.forEach(link => {
    link.addEventListener('click', () => {
      if (navLinks.classList.contains('show')) {
        navLinks.classList.remove('show');
      }
    });
  });
document.addEventListener('DOMContentLoaded', () => {
    const animateOnScroll = () => {
      const elements = document.querySelectorAll('[data-aos]');
      elements.forEach(el => {
        const rect = el.getBoundingClientRect();
        const isVisible = rect.top < window.innerHeight * 0.8;
        if (isVisible) {
          el.classList.add('aos-animate');
        }
      });
    };
    
    window.addEventListener('scroll', animateOnScroll);
    animateOnScroll(); // Run once on load
  });
function formatEventDate(dateStr) {
    const date = new Date(dateStr);
    if (isNaN(date)) return dateStr;
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  }

  function loadEvents() {
    fetch('https://sriakshara-backend-edkl.onrender.com/api/events')
      .then(res => res.json())
      .then(events => {
        const container = document.getElementById('eventsContainer');
        container.innerHTML = '';
        
        if (!events || events.length === 0) {
          container.innerHTML = '<p class="text-center">No upcoming events</p>';
          return;
        }

        events.slice(0, 2).forEach(event => {
          const eventHtml = `
            <div class="col-md-4 mb-4">
              <div class="card h-100">
                <div class="card-body">
                  <h5 class="card-title">${event.title || 'Event'}</h5>
                  <h6 class="card-subtitle mb-2 text-muted">
                    ${formatEventDate(event.date)}
                  </h6>
                  <p class="card-text">${event.description || 'Event details coming soon'}</p>
                </div>
              </div>
            </div>
          `;
          container.insertAdjacentHTML('beforeend', eventHtml);
        });
      })
      .catch(err => {
        console.error('Error loading events:', err);
        document.getElementById('eventsContainer').innerHTML = 
          '<p class="text-danger text-center">Failed to load events</p>';
      });
  }

  // Call this when page loads
  loadEvents();
document.addEventListener("DOMContentLoaded", () => {
    const revealItems = document.querySelectorAll(".reveal");

    const observer = new IntersectionObserver((entries, observer) => {
      let delay = 0;
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            entry.target.classList.add("show");
          }, delay);
          delay += 200; // Staggered effect
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.2
    });

    revealItems.forEach(item => observer.observe(item));
  });
  const sparkleContainer = document.querySelector(".events-container");
  const numberOfSparkles = 25;

  for (let i = 0; i < numberOfSparkles; i++) {
    const sparkle = document.createElement("div");
    sparkle.classList.add("sparkle-emoji");
    sparkle.textContent = "✨";
    sparkle.style.top = `${Math.random() * 100}%`;
    sparkle.style.left = `${Math.random() * 100}%`;
    sparkle.style.animationDelay = `${Math.random() * 3}s`;
    sparkleContainer.appendChild(sparkle);
  }
  // Fetch GK Question
async function fetchGKQuestion() {
  try {
    const response = await fetch('https://sriakshara-backend-edkl.onrender.com/api/gk-question');
    const data = await response.json();
    const questionContainer = document.getElementById('gkQuestionContainer');
    const answerElement = document.getElementById('gkAnswer');
    
    if (data.question) {
      questionContainer.querySelector('.question').textContent = data.question;
      answerElement.textContent = data.answer || 'No answer provided';
    } else {
      questionContainer.querySelector('.question').textContent = 'No question for today. Check back later!';
      document.getElementById('showAnswerBtn').style.display = 'none';
    }
  } catch (error) {
    console.error('Error fetching GK question:', error);
    document.getElementById('gkQuestionContainer').querySelector('.question').textContent = 
      'Failed to load question. Please try again later.';
  }
}

// Show answer button handler
document.getElementById('showAnswerBtn')?.addEventListener('click', function() {
  const answerElement = document.getElementById('gkAnswer');
  answerElement.classList.toggle('show');
  this.textContent = answerElement.classList.contains('show') ? 'Hide Answer' : 'Show Answer';
});

// Call this when page loads
document.addEventListener('DOMContentLoaded', () => {
  fetchGKQuestion();
  // ... your existing code
});
// Add sparkle animation
function animateSparkles() {
  const sparkles = document.querySelectorAll('.gk-sparkle');
  sparkles.forEach(sparkle => {
    // Random delay
    const delay = Math.random() * 3;
    sparkle.style.animationDelay = `${delay}s`;
    
    // Random duration
    const duration = 2 + Math.random() * 3;
    sparkle.style.animationDuration = `${duration}s`;
    
    // Random size
    const size = 3 + Math.random() * 5;
    sparkle.style.width = `${size}px`;
    sparkle.style.height = `${size}px`;
    
    // Add animation
    sparkle.style.animation = 'sparkleAnim 2s infinite alternate';
  });
}

// Add this CSS for sparkle animation
const style = document.createElement('style');
style.textContent = `
  @keyframes sparkleAnim {
    0% { opacity: 0; transform: scale(0.5); }
    50% { opacity: 1; transform: scale(1); }
    100% { opacity: 0; transform: scale(0.5); }
  }
`;
document.head.appendChild(style);

// Call when page loads
document.addEventListener('DOMContentLoaded', () => {
  animateSparkles();
  // ... your existing code
});
