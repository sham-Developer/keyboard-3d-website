/**
 * AURA Interactive Experience v4
 * Refined for vibrant color schemes and high-performance immersion.
 */

const CONFIG = {
    frameCount: 192,
    imageFolder: 'webp-images',
    fileNamePadding: 5,
    easing: 0.05, // Slower easing for a more cinematic and deliberate feel
    zoomFactor: 0.05,
};

const canvas = document.getElementById('animation-canvas');
const context = canvas.getContext('2d');
const loader = document.getElementById('loader');
const progressBar = document.getElementById('progress-bar');
const loaderText = document.getElementById('loader-text');
const navbar = document.querySelector('.navbar');
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const canvasWrapper = document.querySelector('.canvas-wrapper');
const animationContainer = document.querySelector('.animation-scroll-container');
const backToTop = document.getElementById('back-to-top');

let images = [];
let animationState = {
    currentFrame: 0,
    targetFrame: 0,
    isLoaded: false,
    scrollProgress: 0,
    lastScrollTop: 0
};

/**
 * Preload Assets
 */
const preloadImages = async () => {
    let loadedCount = 0;
    const loadPromises = [];
    
    for (let i = 1; i <= CONFIG.frameCount; i++) {
        const fileName = i.toString().padStart(CONFIG.fileNamePadding, '0') + '.webp';
        const url = `${CONFIG.imageFolder}/${fileName}`;
        
        const promise = new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                images[i - 1] = img;
                loadedCount++;
                const progress = Math.round((loadedCount / CONFIG.frameCount) * 100);
                progressBar.style.width = `${progress}%`;
                loaderText.innerText = `Igniting Core... ${progress}%`;
                resolve();
            };
            img.onerror = () => resolve();
            img.src = url;
        });
        loadPromises.push(promise);
    }
    
    await Promise.all(loadPromises);
    animationState.isLoaded = true;
    resizeCanvas();
    setTimeout(() => {
        loader.classList.add('hidden');
        document.body.style.overflowY = 'auto'; // Re-enable scroll
    }, 1000);
};

/**
 * Rendering Logic
 */
const resizeCanvas = () => {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    
    // Reset smoothing every resize
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    
    context.scale(dpr, dpr);
    renderFrame(animationState.currentFrame);
};

const renderFrame = (frameIndex) => {
    const index = Math.floor(frameIndex);
    const img = images[Math.min(index, CONFIG.frameCount - 1)];
    if (!img) return;

    context.clearRect(0, 0, window.innerWidth, window.innerHeight);

    const windowRatio = window.innerWidth / window.innerHeight;
    const imgRatio = img.width / img.height;
    
    let drawWidth, drawHeight;
    
    // Intelligent Responsive Scaling
    // On mobile portrait, we want the keyboard to be prominent but not overly zoomed
    if (windowRatio < 1) { // Portrait (Mobile)
        // Adjust this factor to ensure the keyboard is fully visible
        // If it's too blurry, reducing this will help as it scales the image less
        drawWidth = window.innerWidth * 1.3; 
        drawHeight = drawWidth / imgRatio;
    } else if (windowRatio < 1.5) { // Tablet / Square screens
        drawWidth = window.innerWidth * 1.1;
        drawHeight = drawWidth / imgRatio;
        if (drawHeight < window.innerHeight) {
            drawHeight = window.innerHeight;
            drawWidth = drawHeight * imgRatio;
        }
    } else { // Desktop Landscape
        if (windowRatio > imgRatio) {
            drawWidth = window.innerWidth;
            drawHeight = window.innerWidth / imgRatio;
        } else {
            drawHeight = window.innerHeight;
            drawWidth = window.innerHeight * imgRatio;
        }
    }

    const zoom = 1 + (animationState.scrollProgress * CONFIG.zoomFactor);
    const w = drawWidth * zoom;
    const h = drawHeight * zoom;
    
    // Center horizontally
    const x = (window.innerWidth - w) / 2;
    
    // Vertical centering with a slight upward bias for mobile portrait
    // This often helps as browser bars can cut off the bottom
    let y = (window.innerHeight - h) / 2;
    if (windowRatio < 1) {
        y -= window.innerHeight * 0.05; 
    }

    context.drawImage(img, x, y, w, h);
};

/**
 * Interactive Effects
 */
const handleMouseMove = (e) => {
    // Subtle background parallax based on mouse
    if (window.scrollY < window.innerHeight) {
        const x = (e.clientX / window.innerWidth - 0.5) * 20;
        const y = (e.clientY / window.innerHeight - 0.5) * 20;
        const hero = document.querySelector('.hero-content');
        if (hero) hero.style.transform = `translate(${x}px, ${y}px)`;
    }
};

const applyParallax = (scrollTop) => {
    const parallaxItems = document.querySelectorAll('.parallax-item');
    parallaxItems.forEach(item => {
        const speed = parseFloat(item.getAttribute('data-speed')) || 0.1;
        const rect = item.getBoundingClientRect();
        // Only apply if visible
        if (rect.top < window.innerHeight && rect.bottom > 0) {
            const offset = (window.innerHeight / 2 - (rect.top + rect.height / 2)) * speed;
            item.style.transform = `translateY(${offset}px)`;
        }
    });
};

/**
 * Scroll Management
 */
const handleScroll = () => {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    
    // 1. Navbar State
    const isMobileMenuOpen = navbar.classList.contains('mobile-active');
    
    if (!isMobileMenuOpen) {
        if (scrollTop > animationState.lastScrollTop && scrollTop > 100) {
            navbar.style.transform = 'translateY(-100%)';
        } else {
            navbar.style.transform = 'translateY(0)';
        }
    }
    navbar.style.background = scrollTop > 50 ? 'rgba(3, 0, 8, 0.8)' : 'rgba(3, 0, 8, 0.4)';
    animationState.lastScrollTop = scrollTop;

    // 1.1 Back to Top
    if (scrollTop > 500) {
        backToTop.classList.add('visible');
    } else {
        backToTop.classList.remove('visible');
    }

    // 2. Animation Phase
    const containerTop = animationContainer.offsetTop;
    const containerHeight = animationContainer.offsetHeight;
    const scrollRange = containerHeight - window.innerHeight;
    
    const isInsideZone = scrollTop >= containerTop - window.innerHeight && 
                         scrollTop <= containerTop + containerHeight;

    if (isInsideZone) {
        let progress = (scrollTop - containerTop) / scrollRange;
        progress = Math.max(0, Math.min(1, progress));
        
        animationState.scrollProgress = progress;
        animationState.targetFrame = progress * (CONFIG.frameCount - 1);
        
        canvasWrapper.style.opacity = '1';
        
        // Dynamic Fade at Boundaries
        if (scrollTop < containerTop) {
            const edgeProgress = (scrollTop - (containerTop - window.innerHeight)) / window.innerHeight;
            canvasWrapper.style.opacity = Math.max(0, edgeProgress);
        } else if (scrollTop > containerTop + scrollRange) {
            const edgeProgress = 1 - (scrollTop - (containerTop + scrollRange)) / (window.innerHeight * 0.5);
            canvasWrapper.style.opacity = Math.max(0, edgeProgress);
        }
    } else {
        canvasWrapper.style.opacity = '0';
    }

    // 3. Effects
    applyParallax(scrollTop);

    // 4. Content Visibility
    const boxes = document.querySelectorAll('.content-box');
    boxes.forEach(box => {
        const rect = box.parentElement.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.6 && rect.bottom > window.innerHeight * 0.4) {
            box.classList.add('visible');
        } else {
            box.classList.remove('visible');
        }
    });
};

const animate = () => {
    if (animationState.isLoaded) {
        const delta = animationState.targetFrame - animationState.currentFrame;
        animationState.currentFrame += delta * CONFIG.easing;
        if (Math.abs(delta) > 0.001) {
            renderFrame(animationState.currentFrame);
        }
    }
    requestAnimationFrame(animate);
};

// Listeners
menuToggle.addEventListener('click', () => {
    navbar.classList.toggle('mobile-active');
    menuToggle.classList.toggle('active');
    document.body.style.overflow = navbar.classList.contains('mobile-active') ? 'hidden' : '';
});

// Close menu when clicking links
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        navbar.classList.remove('mobile-active');
        menuToggle.classList.remove('active');
        document.body.style.overflow = '';
    });
});

backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

// Scroll Reveal Observer
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
        }
    });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

window.addEventListener('scroll', handleScroll, { passive: true });
window.addEventListener('resize', resizeCanvas);
window.addEventListener('mousemove', handleMouseMove);

// Initial State
document.body.style.overflowY = 'hidden'; // Lock until loaded
preloadImages();
animate();
handleScroll();
