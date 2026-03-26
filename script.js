const canvas = document.getElementById('chair-canvas');
const context = canvas.getContext('2d');

const frameCount = 240;
// Note: We use the directory name given in the prompt, which is images-pack
const currentFrame = index => (
  `images-pack/ezgif-frame-${index.toString().padStart(3, '0')}.jpg`
);

let images = [];
let loadedImages = 0;
let isInitialized = false;

// Preload standard images (with priority on first few)
const preloadImages = () => {
    for (let i = 1; i <= frameCount; i++) {
        const img = new Image();
        img.onload = () => {
            loadedImages++;
            // Show first frame as early as possible
            if (i === 1 && !isInitialized) {
                isInitialized = true;
                resizeCanvas();
                updateCanvasAndText();
            }
            // Once all loaded, do a final render to ensure highest quality
            if (loadedImages === frameCount) {
                updateCanvasAndText();
            }
        };
        img.src = currentFrame(i);
        images[i - 1] = img;
    }
};

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    updateCanvasAndText(); // Rerender on resize
}
window.addEventListener('resize', resizeCanvas);

const html = document.documentElement;
const navbar = document.getElementById('navbar');

// Define text steps and their exact trigger points
const steps = [
    { el: document.getElementById('step-1'), start: 0, end: 0.15 },
    { el: document.getElementById('step-2'), start: 0.15, end: 0.40 },
    { el: document.getElementById('step-3'), start: 0.40, end: 0.65 },
    { el: document.getElementById('step-4'), start: 0.65, end: 0.85 },
    { el: document.getElementById('step-5'), start: 0.85, end: 1.0 }
];

let lastScrollTop = -1;

function updateCanvasAndText() {
    const scrollTop = html.scrollTop;
    
    // Optimization: Skip rendering if scroll hasn't changed
    if (scrollTop === lastScrollTop) return;
    lastScrollTop = scrollTop;

    const maxScrollTop = html.scrollHeight - window.innerHeight;
    const scrollFraction = maxScrollTop > 0 ? scrollTop / maxScrollTop : 0;
    
    // Safety boundaries for frame index (0-based array)
    const frameIndex = Math.min(
        frameCount - 1,
        Math.max(0, Math.floor(scrollFraction * frameCount))
    );

    // Use requestAnimationFrame for smooth 60fps rendering
    window.requestAnimationFrame(() => renderFrame(frameIndex));
    
    // Navbar blurred background toggle
    if (scrollTop > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }

    // Update Text Steps
    // Add small buffer so user holds on text slightly longer
    const buffer = 0.05; 
    steps.forEach(step => {
        if (scrollFraction >= step.start - (step.start > 0 ? buffer : 0) &&
            scrollFraction < step.end + (step.end < 1 ? buffer : 0)) {
            step.el.classList.add('active');
        } else {
            step.el.classList.remove('active');
        }
    });
}

function renderFrame(index) {
    const img = images[index];
    if(!img || !img.complete) return; // Wait until loaded
    
    // Set deep black background to match exact design
    context.fillStyle = '#050505';
    context.fillRect(0, 0, canvas.width, canvas.height);
    
    // Maintain aspect ratio while ensuring the image fits within canvas
    // Or if images are 16:9, we should use 'cover' logic if we want no black bars,
    // but the prompt said "chair must visually blend perfectly with the background".
    // If the image bg is perfectly #050505 matching ours, we can use Math.max to cover or Math.min to contain.
    // 'CONTAIN' prevents clipping the chair parts during explosion animation.
    
    const hRatio = canvas.width / img.width;
    const vRatio = canvas.height / img.height;
    
    // Use Math.max for cover, Math.min for contain.
    // We'll use Math.min to contain so the chair parts don't get cut off on small screens.
    // The background is solid #050505 anyway, so it will blend perfectly.
    const ratio = Math.min(hRatio, vRatio) * 1.05; // Slightly zoom in to feel premium
    
    const renderWidth = img.width * ratio;
    const renderHeight = img.height * ratio;
    const centerShift_x = (canvas.width - renderWidth) / 2;
    const centerShift_y = (canvas.height - renderHeight) / 2;  
    
    context.drawImage(
        img, 
        0, 0, img.width, img.height,
        centerShift_x, centerShift_y, renderWidth, renderHeight
    );
}

// Optimized scroll event listener
window.addEventListener('scroll', () => {
    window.requestAnimationFrame(updateCanvasAndText);
}, { passive: true });

// Start preloading
preloadImages();
