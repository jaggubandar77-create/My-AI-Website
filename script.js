// Mobile Navigation Toggle
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
});

// Close mobile menu when clicking on a link
document.querySelectorAll('.nav-menu a').forEach(link => {
    link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
    });
});

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Navbar background change on scroll
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 100) {
        navbar.style.background = 'rgba(0,0,0,0.9)';
    } else {
        navbar.style.background = 'linear-gradient(135deg, #ff6b6b, #4ecdc4, #45b7d1, #96ceb4)';
    }
});

// Intersection Observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for scroll animations
document.querySelectorAll('.ride-card, .event-card, .ticket-card, .visit-card').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
});

// Ticket button interactions
document.querySelectorAll('.ticket-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        
        // Add click animation
        btn.style.transform = 'scale(0.95)';
        setTimeout(() => {
            btn.style.transform = 'translateY(-2px)';
        }, 150);
        
        // Show alert (in a real app, this would redirect to payment)
        setTimeout(() => {
            alert('🎢 Redirecting to ticket purchase! Get ready for the adventure of a lifetime!');
        }, 300);
    });
});

// Add floating animation to hero elements
function addFloatingAnimation() {
    const heroImage = document.querySelector('.hero-image img');
    if (heroImage) {
        setInterval(() => {
            heroImage.style.transform = 'translateY(-10px)';
            setTimeout(() => {
                heroImage.style.transform = 'translateY(0px)';
            }, 2000);
        }, 4000);
    }
}

// Initialize floating animation when page loads
window.addEventListener('load', addFloatingAnimation);

// Add hover effects to food images
document.querySelectorAll('.food-grid img').forEach(img => {
    img.addEventListener('mouseenter', () => {
        img.style.filter = 'brightness(1.1) saturate(1.2)';
    });
    
    img.addEventListener('mouseleave', () => {
        img.style.filter = 'brightness(1) saturate(1)';
    });
});

// Add click effects to ride cards
document.querySelectorAll('.ride-card').forEach(card => {
    card.addEventListener('click', () => {
        card.style.transform = 'translateY(-15px) scale(1.02)';
        setTimeout(() => {
            card.style.transform = 'translateY(-10px) scale(1)';
        }, 200);
    });
});

// Parallax effect for hero section
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const heroImage = document.querySelector('.hero-image img');
    if (heroImage) {
        heroImage.style.transform = `translateY(${scrolled * 0.2}px)`;
    }
});

// Add sparkle effect to CTA button
function addSparkleEffect() {
    const ctaButton = document.querySelector('.cta-button');
    if (ctaButton) {
        ctaButton.addEventListener('mouseenter', () => {
            ctaButton.style.boxShadow = '0 6px 20px rgba(255, 107, 107, 0.4), 0 0 20px rgba(254, 202, 87, 0.3)';
        });
        
        ctaButton.addEventListener('mouseleave', () => {
            ctaButton.style.boxShadow = '0 4px 15px rgba(0,0,0,0.2)';
        });
    }
}

// Initialize sparkle effect
addSparkleEffect();

// Console welcome message
console.log('🎢 Welcome to WonderWhirl Amusement Park! 🎡');
console.log('Where Joy Takes the Driver\'s Seat!');