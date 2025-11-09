/*
 * BetaMissing Link - Premium Business Website
 * Advanced JavaScript for Award-Winning Experience
 * Features: Smooth scrolling, lazy loading, animations, dark mode, and more
 */

// ===================================
// INITIALIZATION & CONFIGURATION
// ===================================

document.addEventListener('DOMContentLoaded', function() {
    initializeWebsite();
});

// Global configuration
const CONFIG = {
    animationDuration: 1000,
    scrollOffset: 100,
    lazyLoadOffset: 50,
    fleetAutoSlide: 5000,
    statsAnimationDuration: 2000,
    typewriterSpeed: 100,
    parallaxSpeed: 0.5,
    debounceDelay: 16 // ~60fps
};

// State management
const STATE = {
    isLoading: true,
    currentTheme: localStorage.getItem('theme') || 'light',
    currentFleetSlide: 0,
    currentGalleryFilter: 'all',
    isScrolling: false,
    isMobileMenuOpen: false,
    hasAnimated: new Set()
};

// ===================================
// MAIN INITIALIZATION
// ===================================

function initializeWebsite() {
    // Initialize loading screen
    initLoadingScreen();
    
    // Initialize theme
    initTheme();
    
    // Initialize navigation
    initNavigation();
    
    // Initialize smooth scrolling
    initSmoothScrolling();
    
    // Initialize animations
    initScrollAnimations();
    
    // Initialize interactive elements
    initInteractiveElements();
    
    // Initialize sections
    initHeroSection();
    initAboutSection();
    initServicesSection();
    initFleetSection();
    initGallerySection();
    initContactSection();
    
    // Initialize utilities
    initBackToTop();
    initParallax();
    initLazyLoading();
    
    // Initialize performance monitoring
    initPerformanceMonitoring();
    
    console.log('🚀 BetaMissing Link website initialized successfully!');
}

// ===================================
// LOADING SCREEN
// ===================================

function initLoadingScreen() {
    const loadingScreen = document.getElementById('loading-screen');
    
    // Simulate loading time for better UX
    setTimeout(() => {
        loadingScreen.classList.add('hidden');
        STATE.isLoading = false;
        
        // Remove loading screen from DOM after animation
        setTimeout(() => {
            loadingScreen.remove();
        }, 500);
    }, 2000);
    
    // Preload critical resources
    preloadResources();
}

function preloadResources() {
    const criticalImages = [
        'assets/logo.jpg',
        'assets/shop-building.jpg'
    ];
    
    criticalImages.forEach(src => {
        const img = new Image();
        img.src = src;
    });
}

// ===================================
// THEME SYSTEM
// ===================================

function initTheme() {
    const themeToggle = document.getElementById('theme-toggle');
    const root = document.documentElement;
    
    // Apply saved theme
    applyTheme(STATE.currentTheme);
    
    // Theme toggle event
    themeToggle.addEventListener('click', () => {
        STATE.currentTheme = STATE.currentTheme === 'light' ? 'dark' : 'light';
        applyTheme(STATE.currentTheme);
        localStorage.setItem('theme', STATE.currentTheme);
        
        // Animate theme change
        animateThemeChange();
    });
}

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const themeIcon = document.querySelector('#theme-toggle i');
    themeIcon.className = theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
}

function animateThemeChange() {
    const overlay = document.createElement('div');
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: ${STATE.currentTheme === 'dark' ? '#0f172a' : '#ffffff'};
        opacity: 0;
        z-index: 10000;
        pointer-events: none;
        transition: opacity 0.3s ease;
    `;
    
    document.body.appendChild(overlay);
    
    requestAnimationFrame(() => {
        overlay.style.opacity = '1';
        setTimeout(() => {
            overlay.style.opacity = '0';
            setTimeout(() => overlay.remove(), 300);
        }, 100);
    });
}

// ===================================
// NAVIGATION SYSTEM
// ===================================

function initNavigation() {
    const navbar = document.getElementById('navbar');
    const mobileMenu = document.getElementById('mobile-menu');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    
    // Scroll effect
    window.addEventListener('scroll', debounce(() => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        updateActiveNavLink();
    }, CONFIG.debounceDelay));
    
    // Mobile menu toggle
    mobileMenu.addEventListener('click', () => {
        toggleMobileMenu();
    });
    
    // Nav link clicks
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            scrollToSection(targetId);
            
            // Close mobile menu if open
            if (STATE.isMobileMenuOpen) {
                toggleMobileMenu();
            }
        });
    });
    
    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
        if (STATE.isMobileMenuOpen && !navbar.contains(e.target)) {
            toggleMobileMenu();
        }
    });
}

function toggleMobileMenu() {
    const mobileMenu = document.getElementById('mobile-menu');
    const navMenu = document.getElementById('nav-menu');
    
    STATE.isMobileMenuOpen = !STATE.isMobileMenuOpen;
    mobileMenu.classList.toggle('active');
    navMenu.classList.toggle('active');
    
    // Prevent body scroll when menu is open
    document.body.style.overflow = STATE.isMobileMenuOpen ? 'hidden' : '';
}

function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    
    let currentSection = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop - CONFIG.scrollOffset;
        const sectionHeight = section.offsetHeight;
        
        if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
            currentSection = section.id;
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${currentSection}`) {
            link.classList.add('active');
        }
    });
}

// ===================================
// SMOOTH SCROLLING
// ===================================

function initSmoothScrolling() {
    // Enable smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            scrollToSection(targetId);
        });
    });
}

function scrollToSection(targetId) {
    const target = document.getElementById(targetId);
    if (!target) return;
    
    const targetPosition = target.offsetTop - 80;
    const startPosition = window.pageYOffset;
    const distance = targetPosition - startPosition;
    const duration = Math.min(Math.abs(distance) / 2, 800);
    
    let startTime = null;
    
    function animation(currentTime) {
        if (startTime === null) startTime = currentTime;
        const timeElapsed = currentTime - startTime;
        const run = easeInOutQuad(timeElapsed, startPosition, distance, duration);
        
        window.scrollTo(0, run);
        
        if (timeElapsed < duration) {
            requestAnimationFrame(animation);
        }
    }
    
    requestAnimationFrame(animation);
}

function easeInOutQuad(t, b, c, d) {
    t /= d / 2;
    if (t < 1) return c / 2 * t * t + b;
    t--;
    return -c / 2 * (t * (t - 2) - 1) + b;
}

// ===================================
// SCROLL ANIMATIONS
// ===================================

function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const element = entry.target;
                const animationType = element.dataset.animation || 'fadeInUp';
                
                element.style.animationName = animationType;
                element.style.animationDuration = '1s';
                element.style.animationFillMode = 'both';
                element.classList.add('animated');
                
                // Mark as animated to prevent re-animation
                STATE.hasAnimated.add(element);
                observer.unobserve(element);
            }
        });
    }, observerOptions);
    
    // Observe elements with animation attributes
    document.querySelectorAll('[data-aos], .service-card, .feature, .stat, .gallery-item').forEach(el => {
        observer.observe(el);
    });
}

// ===================================
// INTERACTIVE ELEMENTS
// ===================================

function initInteractiveElements() {
    // Add hover effects to cards
    addCardHoverEffects();
    
    // Initialize tooltips
    initTooltips();
    
    // Initialize form enhancements
    enhanceForms();
    
    // Add button ripple effects
    addRippleEffects();
}

function addCardHoverEffects() {
    const cards = document.querySelectorAll('.service-card, .fleet-card, .gallery-item');
    
    cards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px) scale(1.02)';
            this.style.boxShadow = '0 25px 50px -12px rgba(0, 0, 0, 0.25)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = '';
            this.style.boxShadow = '';
        });
    });
}

function initTooltips() {
    const tooltipElements = document.querySelectorAll('[data-tooltip]');
    
    tooltipElements.forEach(element => {
        const tooltip = createTooltip(element.dataset.tooltip);
        
        element.addEventListener('mouseenter', (e) => showTooltip(e, tooltip));
        element.addEventListener('mouseleave', () => hideTooltip(tooltip));
        element.addEventListener('mousemove', (e) => updateTooltipPosition(e, tooltip));
    });
}

function createTooltip(text) {
    const tooltip = document.createElement('div');
    tooltip.className = 'custom-tooltip';
    tooltip.textContent = text;
    tooltip.style.cssText = `
        position: absolute;
        background: rgba(0, 0, 0, 0.9);
        color: white;
        padding: 8px 12px;
        border-radius: 4px;
        font-size: 14px;
        pointer-events: none;
        z-index: 10000;
        opacity: 0;
        transition: opacity 0.3s ease;
    `;
    document.body.appendChild(tooltip);
    return tooltip;
}

function showTooltip(e, tooltip) {
    tooltip.style.opacity = '1';
    updateTooltipPosition(e, tooltip);
}

function hideTooltip(tooltip) {
    tooltip.style.opacity = '0';
}

function updateTooltipPosition(e, tooltip) {
    tooltip.style.left = e.pageX + 10 + 'px';
    tooltip.style.top = e.pageY - 30 + 'px';
}

function enhanceForms() {
    const forms = document.querySelectorAll('form');
    
    forms.forEach(form => {
        const inputs = form.querySelectorAll('input, textarea, select');
        
        inputs.forEach(input => {
            // Add floating label effect
            input.addEventListener('focus', function() {
                this.parentElement.classList.add('focused');
            });
            
            input.addEventListener('blur', function() {
                if (!this.value) {
                    this.parentElement.classList.remove('focused');
                }
            });
            
            // Real-time validation
            input.addEventListener('input', function() {
                validateField(this);
            });
        });
    });
}

function validateField(field) {
    const isValid = field.checkValidity();
    const formGroup = field.parentElement;
    
    formGroup.classList.toggle('error', !isValid);
    formGroup.classList.toggle('success', isValid && field.value);
}

function addRippleEffects() {
    const buttons = document.querySelectorAll('.btn, .filter-btn, .social-link');
    
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                left: ${x}px;
                top: ${y}px;
                background: rgba(255, 255, 255, 0.5);
                border-radius: 50%;
                transform: scale(0);
                animation: ripple 0.6s linear;
                pointer-events: none;
            `;
            
            this.appendChild(ripple);
            
            setTimeout(() => ripple.remove(), 600);
        });
    });
    
    // Add ripple animation keyframes
    if (!document.getElementById('ripple-styles')) {
        const style = document.createElement('style');
        style.id = 'ripple-styles';
        style.textContent = `
            @keyframes ripple {
                to {
                    transform: scale(4);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// ===================================
// HERO SECTION
// ===================================

function initHeroSection() {
    animateHeroStats();
    initTypewriter();
    initHeroParticles();
}

function animateHeroStats() {
    const statNumbers = document.querySelectorAll('.stat-number');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = entry.target;
                const finalValue = parseFloat(target.dataset.target);
                animateCounter(target, finalValue);
                observer.unobserve(target);
            }
        });
    });
    
    statNumbers.forEach(stat => observer.observe(stat));
}

function animateCounter(element, target) {
    const duration = CONFIG.statsAnimationDuration;
    const startTime = performance.now();
    const isDecimal = target % 1 !== 0;
    
    function updateCounter(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const currentValue = target * easeOutQuart(progress);
        element.textContent = isDecimal ? currentValue.toFixed(1) : Math.floor(currentValue);
        
        if (progress < 1) {
            requestAnimationFrame(updateCounter);
        }
    }
    
    requestAnimationFrame(updateCounter);
}

function easeOutQuart(t) {
    return 1 - (--t) * t * t * t;
}

function initTypewriter() {
    const typewriterElement = document.querySelector('.hero-subtitle');
    if (!typewriterElement) return;
    
    const originalText = typewriterElement.textContent;
    typewriterElement.textContent = '';
    
    let i = 0;
    function typeWriter() {
        if (i < originalText.length) {
            typewriterElement.textContent += originalText.charAt(i);
            i++;
            setTimeout(typeWriter, CONFIG.typewriterSpeed);
        }
    }
    
    setTimeout(typeWriter, 1000);
}

function initHeroParticles() {
    // Create animated background particles
    const hero = document.querySelector('.hero');
    const particleContainer = document.createElement('div');
    particleContainer.className = 'hero-particles';
    particleContainer.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 1;
    `;
    
    // Create particles
    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.cssText = `
            position: absolute;
            width: 4px;
            height: 4px;
            background: rgba(255, 255, 255, 0.3);
            border-radius: 50%;
            animation: float ${6 + Math.random() * 4}s ease-in-out infinite;
            animation-delay: ${Math.random() * 2}s;
        `;
        
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        
        particleContainer.appendChild(particle);
    }
    
    hero.appendChild(particleContainer);
}

// ===================================
// ABOUT SECTION
// ===================================

function initAboutSection() {
    const playButton = document.querySelector('.play-button');
    
    if (playButton) {
        playButton.addEventListener('click', () => {
            // Simulate video modal opening
            showVideoModal();
        });
    }
}

function showVideoModal() {
    const modal = document.createElement('div');
    modal.className = 'video-modal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.9);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        opacity: 0;
        transition: opacity 0.3s ease;
    `;
    
    const modalContent = document.createElement('div');
    modalContent.innerHTML = `
        <div style="position: relative; max-width: 800px; width: 90%;">
            <button onclick="this.closest('.video-modal').remove()" 
                    style="position: absolute; top: -40px; right: 0; background: none; border: none; color: white; font-size: 30px; cursor: pointer;">
                &times;
            </button>
            <iframe width="100%" height="450" 
                    src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1" 
                    frameborder="0" allowfullscreen></iframe>
        </div>
    `;
    
    modal.appendChild(modalContent);
    document.body.appendChild(modal);
    
    requestAnimationFrame(() => {
        modal.style.opacity = '1';
    });
    
    // Close on backdrop click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

// ===================================
// SERVICES SECTION
// ===================================

function initServicesSection() {
    const serviceCards = document.querySelectorAll('.service-card');
    
    serviceCards.forEach((card, index) => {
        // Stagger animations
        card.style.animationDelay = `${index * 0.1}s`;
        
        // Add tilt effect on mouse move
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = (y - centerY) / 10;
            const rotateY = (centerX - x) / 10;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-10px)`;
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });
}

// ===================================
// FLEET SECTION
// ===================================

function initFleetSection() {
    const fleetTrack = document.getElementById('fleet-track');
    const prevBtn = document.querySelector('.fleet-prev');
    const nextBtn = document.querySelector('.fleet-next');
    const cards = document.querySelectorAll('.fleet-card');
    
    if (!fleetTrack || cards.length === 0) return;
    
    let currentSlide = 0;
    const maxSlides = cards.length - 1;
    
    // Auto slide functionality
    let autoSlideInterval = setInterval(nextSlide, CONFIG.fleetAutoSlide);
    
    function updateSlider() {
        const cardWidth = cards[0].offsetWidth + 32; // Include gap
        fleetTrack.style.transform = `translateX(-${currentSlide * cardWidth}px)`;
    }
    
    function nextSlide() {
        currentSlide = currentSlide >= maxSlides ? 0 : currentSlide + 1;
        updateSlider();
    }
    
    function prevSlide() {
        currentSlide = currentSlide <= 0 ? maxSlides : currentSlide - 1;
        updateSlider();
    }
    
    // Event listeners
    if (nextBtn) nextBtn.addEventListener('click', nextSlide);
    if (prevBtn) prevBtn.addEventListener('click', prevSlide);
    
    // Pause auto-slide on hover
    const fleetSection = document.querySelector('.fleet-slider');
    if (fleetSection) {
        fleetSection.addEventListener('mouseenter', () => {
            clearInterval(autoSlideInterval);
        });
        
        fleetSection.addEventListener('mouseleave', () => {
            autoSlideInterval = setInterval(nextSlide, CONFIG.fleetAutoSlide);
        });
    }
    
    // Touch/swipe support
    initFleetSwipe(fleetTrack, nextSlide, prevSlide);
}

function initFleetSwipe(element, nextCallback, prevCallback) {
    let startX = 0;
    let currentX = 0;
    let isDragging = false;
    
    element.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
        isDragging = true;
    });
    
    element.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        currentX = e.touches[0].clientX;
        e.preventDefault();
    });
    
    element.addEventListener('touchend', () => {
        if (!isDragging) return;
        
        const diffX = startX - currentX;
        const threshold = 50;
        
        if (Math.abs(diffX) > threshold) {
            if (diffX > 0) {
                nextCallback();
            } else {
                prevCallback();
            }
        }
        
        isDragging = false;
    });
}

// ===================================
// GALLERY SECTION
// ===================================

function initGallerySection() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const galleryGrid = document.getElementById('gallery-grid');
    
    // Initialize gallery with sample images
    loadGalleryImages();
    
    // Filter functionality
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            const filter = button.dataset.filter;
            
            // Update active button
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            // Filter gallery items
            filterGalleryItems(filter);
        });
    });
    
    // Initialize lightbox
    initLightbox();
}

function loadGalleryImages() {
    const galleryGrid = document.getElementById('gallery-grid');
    if (!galleryGrid) return;
    
    // Sample gallery data (you'll replace with your actual images)
    const galleryData = [
        { src: 'SAMPLE IMAGES/WhatsApp Image 2025-08-24 at 12.27.01_9e3442cd.jpg', category: 'operations', title: 'Operations Hub', description: 'Our state-of-the-art operations center' },
        { src: 'TRUCK IMAGES/WhatsApp Image 2025-08-24 at 12.39.40_63a12e6a.jpg', category: 'trucks', title: 'Heavy Duty Truck', description: 'Our powerful freight trucks' },
        { src: 'SHOP BUILDING VIEW/WhatsApp Image 2025-08-24 at 12.39.59_d420454a.jpg', category: 'facility', title: 'Main Facility', description: 'Our headquarters and storage facility' },
        { src: 'TRUCK IMAGES/WhatsApp Image 2025-08-24 at 12.39.41_ebddb2c8.jpg', category: 'trucks', title: 'Fleet Vehicle', description: 'Modern delivery trucks' },
        { src: 'SAMPLE IMAGES/WhatsApp Image 2025-08-24 at 12.27.02_79bd89d0.jpg', category: 'operations', title: 'Loading Bay', description: 'Efficient cargo handling' },
        { src: 'SAMPLE IMAGES/WhatsApp Image 2025-08-24 at 12.27.04_907b2087.jpg', category: 'operations', title: 'Warehouse Operations', description: 'Advanced inventory management' }
    ];
    
    galleryGrid.innerHTML = galleryData.map((item, index) => `
        <div class="gallery-item" data-category="${item.category}" data-aos="fade-up" data-aos-delay="${index * 100}">
            <img src="${item.src}" alt="${item.title}" loading="lazy">
            <div class="gallery-item-overlay">
                <div class="gallery-item-info">
                    <h3>${item.title}</h3>
                    <p>${item.description}</p>
                </div>
            </div>
        </div>
    `).join('');
}

function filterGalleryItems(filter) {
    const items = document.querySelectorAll('.gallery-item');
    
    items.forEach((item, index) => {
        const category = item.dataset.category;
        const shouldShow = filter === 'all' || category === filter;
        
        if (shouldShow) {
            item.style.display = 'block';
            item.style.animation = `fadeInUp 0.6s ease forwards ${index * 0.1}s`;
        } else {
            item.style.display = 'none';
        }
    });
}

function initLightbox() {
    const galleryItems = document.querySelectorAll('.gallery-item');
    
    galleryItems.forEach(item => {
        item.addEventListener('click', () => {
            const img = item.querySelector('img');
            const title = item.querySelector('h3').textContent;
            const description = item.querySelector('p').textContent;
            
            showLightbox(img.src, title, description);
        });
    });
}

function showLightbox(src, title, description) {
    const lightbox = document.createElement('div');
    lightbox.className = 'lightbox';
    lightbox.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.9);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        opacity: 0;
        transition: opacity 0.3s ease;
    `;
    
    lightbox.innerHTML = `
        <div class="lightbox-content" style="position: relative; max-width: 90%; max-height: 90%; text-align: center;">
            <button class="lightbox-close" onclick="this.closest('.lightbox').remove()" 
                    style="position: absolute; top: -40px; right: 0; background: none; border: none; color: white; font-size: 30px; cursor: pointer;">
                &times;
            </button>
            <img src="${src}" alt="${title}" style="max-width: 100%; max-height: 70vh; object-fit: contain;">
            <div style="color: white; margin-top: 20px;">
                <h3 style="margin-bottom: 10px;">${title}</h3>
                <p style="opacity: 0.8;">${description}</p>
            </div>
        </div>
    `;
    
    document.body.appendChild(lightbox);
    
    requestAnimationFrame(() => {
        lightbox.style.opacity = '1';
    });
    
    // Close on backdrop click
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            lightbox.remove();
        }
    });
    
    // Close on escape key
    document.addEventListener('keydown', function escapeHandler(e) {
        if (e.key === 'Escape') {
            lightbox.remove();
            document.removeEventListener('keydown', escapeHandler);
        }
    });
}

// ===================================
// CONTACT SECTION
// ===================================

function initContactSection() {
    const contactForm = document.getElementById('contact-form');
    
    if (contactForm) {
        contactForm.addEventListener('submit', handleFormSubmission);
    }
    
    // Add map integration (placeholder)
    initContactMap();
}

function handleFormSubmission(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    // Show loading state
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    submitBtn.disabled = true;
    
    // Simulate API call
    setTimeout(() => {
        // Show success message
        showNotification('Message sent successfully! We\'ll get back to you soon.', 'success');
        
        // Reset form
        e.target.reset();
        
        // Reset button
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        
        // Remove form validation classes
        e.target.querySelectorAll('.form-group').forEach(group => {
            group.classList.remove('error', 'success');
        });
    }, 2000);
}

function initContactMap() {
    // Placeholder for map integration
    // You would integrate with Google Maps, Mapbox, or similar service here
    const mapContainer = document.createElement('div');
    mapContainer.id = 'contact-map';
    mapContainer.style.cssText = `
        height: 300px;
        background: #f0f0f0;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #666;
        margin-top: 2rem;
    `;
    mapContainer.innerHTML = '<p>Interactive Map Coming Soon</p>';
    
    const contactSection = document.querySelector('.contact .container');
    if (contactSection) {
        contactSection.appendChild(mapContainer);
    }
}

// ===================================
// UTILITY FUNCTIONS
// ===================================

function initBackToTop() {
    const backToTopBtn = document.getElementById('back-to-top');
    
    window.addEventListener('scroll', debounce(() => {
        if (window.scrollY > 300) {
            backToTopBtn.classList.add('visible');
        } else {
            backToTopBtn.classList.remove('visible');
        }
    }, CONFIG.debounceDelay));
    
    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

function initParallax() {
    const parallaxElements = document.querySelectorAll('[data-parallax]');
    
    window.addEventListener('scroll', debounce(() => {
        const scrolled = window.pageYOffset;
        
        parallaxElements.forEach(element => {
            const speed = element.dataset.parallax || CONFIG.parallaxSpeed;
            const yPos = -(scrolled * speed);
            element.style.transform = `translate3d(0, ${yPos}px, 0)`;
        });
    }, CONFIG.debounceDelay));
}

function initLazyLoading() {
    const lazyImages = document.querySelectorAll('img[loading="lazy"]');
    
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.src;
                    img.classList.remove('lazy');
                    imageObserver.unobserve(img);
                }
            });
        }, {
            rootMargin: `${CONFIG.lazyLoadOffset}px`
        });
        
        lazyImages.forEach(img => {
            img.classList.add('lazy');
            imageObserver.observe(img);
        });
    }
}

function initPerformanceMonitoring() {
    // Monitor page load performance
    window.addEventListener('load', () => {
        const perfData = performance.timing;
        const loadTime = perfData.loadEventEnd - perfData.navigationStart;
        
        console.log(`⚡ Page loaded in ${loadTime}ms`);
        
        // Monitor largest contentful paint
        if ('LargestContentfulPaint' in window) {
            new PerformanceObserver((entryList) => {
                const entries = entryList.getEntries();
                const lastEntry = entries[entries.length - 1];
                console.log(`🎨 LCP: ${lastEntry.startTime}ms`);
            }).observe({entryTypes: ['largest-contentful-paint']});
        }
    });
}

// ===================================
// NOTIFICATION SYSTEM
// ===================================

function showNotification(message, type = 'info', duration = 5000) {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
        z-index: 10000;
        opacity: 0;
        transform: translateX(100%);
        transition: all 0.3s ease;
        max-width: 300px;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    requestAnimationFrame(() => {
        notification.style.opacity = '1';
        notification.style.transform = 'translateX(0)';
    });
    
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => notification.remove(), 300);
    }, duration);
}

// ===================================
// HELPER FUNCTIONS
// ===================================

function debounce(func, wait, immediate) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            timeout = null;
            if (!immediate) func(...args);
        };
        const callNow = immediate && !timeout;
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
        if (callNow) func(...args);
    };
}

function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    }
}

// ===================================
// GLOBAL FUNCTIONS (for HTML events)
// ===================================

window.scrollToSection = scrollToSection;
window.playVideo = showVideoModal;

// ===================================
// ERROR HANDLING
// ===================================

window.addEventListener('error', (e) => {
    console.error('Script error:', e.error);
});

window.addEventListener('unhandledrejection', (e) => {
    console.error('Unhandled promise rejection:', e.reason);
});

// ===================================
// CLEANUP
// ===================================

window.addEventListener('beforeunload', () => {
    // Clean up any running intervals or animations
    clearInterval(autoSlideInterval);
});
