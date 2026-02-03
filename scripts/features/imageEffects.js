/* ========================================
   IMAGE EFFECTS
   Applies subtle, tasteful filters to images
   based on the current issue theme
   ======================================== */

// Effect configurations per issue - subtle and refined
const issueImageEffects = {
    1: {
        // Ski/Culture - Classic black & white photography feel
        name: 'Classic B&W',
        css: 'grayscale(100%) contrast(1.1)',
        grain: 0.03,
        warmth: 0
    },
    2: {
        // Minimal - Clean, slightly desaturated
        name: 'Minimal',
        css: 'saturate(0.85) contrast(1.05)',
        grain: 0.02,
        warmth: 0
    },
    3: {
        // Pop Art - Slightly boosted colors
        name: 'Pop',
        css: 'saturate(1.2) contrast(1.1)',
        grain: 0.02,
        warmth: 0
    },
    4: {
        // McLuhan/Media - Newspaper/print feel
        name: 'Print',
        css: 'grayscale(30%) contrast(1.15)',
        grain: 0.04,
        warmth: 0
    },
    5: {
        // Psychedelic - Warm, vibrant
        name: 'Vibrant',
        css: 'saturate(1.15) brightness(1.02)',
        grain: 0.02,
        warmth: 10
    },
    '5-6': {
        // Stephane Mallarme - Elegant, aged paper feel
        name: 'Aged',
        css: 'sepia(15%) contrast(1.05)',
        grain: 0.03,
        warmth: 5
    },
    6: {
        // Performance - Warm documentary feel
        name: 'Documentary',
        css: 'sepia(10%) contrast(1.08)',
        grain: 0.03,
        warmth: 5
    },
    '6A': {
        // Performance supplement
        name: 'Documentary',
        css: 'sepia(10%) contrast(1.08)',
        grain: 0.03,
        warmth: 5
    },
    7: {
        // British - Muted, vintage
        name: 'Vintage',
        css: 'saturate(0.9) sepia(8%) contrast(1.05)',
        grain: 0.03,
        warmth: 3
    },
    8: {
        // Fluxus - High contrast, stark
        name: 'Stark',
        css: 'contrast(1.15) saturate(0.9)',
        grain: 0.04,
        warmth: 0
    },
    9: {
        // Salazar - Earthy, warm tones
        name: 'Earthy',
        css: 'sepia(12%) saturate(0.95) contrast(1.05)',
        grain: 0.03,
        warmth: 8
    },
    10: {
        // Asia - Soft, ink-like quality
        name: 'Ink',
        css: 'contrast(1.1) saturate(0.85)',
        grain: 0.02,
        warmth: 0
    }
};

// Track which images have been processed
const processedImages = new WeakSet();

// Get current issue number from body class
function getCurrentIssue() {
    const body = document.body;
    const classes = body.className.split(' ');
    for (const cls of classes) {
        const match = cls.match(/^issue-(.+)-active$/);
        if (match) {
            return match[1]; // Returns '1', '2', '5-6', '6A', etc.
        }
    }
    return null;
}

// Apply CSS filter to an image
function applyCSSFilter(img, effect) {
    if (!effect || !effect.css) return;
    img.style.filter = effect.css;
}

// Add subtle grain using canvas overlay
function addGrainOverlay(img, intensity) {
    if (intensity <= 0) return;

    // Create a canvas overlay for grain
    const wrapper = img.parentElement;
    if (!wrapper || wrapper.classList.contains('grain-wrapper')) return;

    // Skip if image is too small
    if (img.naturalWidth < 50 || img.naturalHeight < 50) return;

    // Create wrapper if needed
    const newWrapper = document.createElement('div');
    newWrapper.className = 'grain-wrapper';
    newWrapper.style.cssText = `
        position: relative;
        display: inline-block;
        width: ${img.width ? img.width + 'px' : 'auto'};
        height: ${img.height ? img.height + 'px' : 'auto'};
    `;

    // Insert wrapper
    img.parentNode.insertBefore(newWrapper, img);
    newWrapper.appendChild(img);

    // Create grain overlay
    const grainOverlay = document.createElement('div');
    grainOverlay.className = 'grain-overlay';
    grainOverlay.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        opacity: ${intensity};
        mix-blend-mode: overlay;
        background-image: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><filter id="noise"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="4" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(%23noise)"/></svg>');
    `;
    newWrapper.appendChild(grainOverlay);
}

// Apply warmth adjustment (slight sepia/warm tone)
function applyWarmth(img, amount) {
    if (amount <= 0) return;

    const currentFilter = img.style.filter || '';
    const sepiaAmount = amount / 100;
    img.style.filter = `${currentFilter} sepia(${sepiaAmount})`;
}

// Process a single image
function processImage(img, effect) {
    if (!img || !effect) return;
    if (processedImages.has(img)) return;

    // Wait for image to load if needed
    if (!img.complete) {
        img.addEventListener('load', () => processImage(img, effect), { once: true });
        return;
    }

    // Skip tiny images (icons, etc.)
    if (img.naturalWidth < 30 || img.naturalHeight < 30) return;

    // Apply CSS filter
    applyCSSFilter(img, effect);

    // Apply warmth if specified
    if (effect.warmth > 0) {
        applyWarmth(img, effect.warmth);
    }

    // Note: Grain overlay disabled by default as it can be heavy
    // Uncomment to enable: addGrainOverlay(img, effect.grain);

    processedImages.add(img);
}

// Process all images in a container
function processImagesInContainer(container, issueNumber) {
    const effect = issueImageEffects[issueNumber];
    if (!effect) return;

    const images = container.querySelectorAll('img');
    images.forEach(img => processImage(img, effect));
}

// Process images when panels are opened
function initImageEffects() {
    // Process images when file panels are created
    const observer = new MutationObserver((mutations) => {
        const issueNumber = getCurrentIssue();
        if (!issueNumber) return;

        mutations.forEach(mutation => {
            mutation.addedNodes.forEach(node => {
                if (node.nodeType === Node.ELEMENT_NODE) {
                    // Check if it's a panel or contains images
                    if (node.classList && node.classList.contains('file-panel')) {
                        processImagesInContainer(node, issueNumber);
                    }
                    // Also check for images added directly
                    if (node.tagName === 'IMG') {
                        const effect = issueImageEffects[issueNumber];
                        if (effect) processImage(node, effect);
                    }
                    // Check children
                    const images = node.querySelectorAll ? node.querySelectorAll('img') : [];
                    const effect = issueImageEffects[issueNumber];
                    if (effect) {
                        images.forEach(img => processImage(img, effect));
                    }
                }
            });
        });
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });

    // Also process existing images when issue changes
    document.body.addEventListener('click', () => {
        // Small delay to let issue class update
        setTimeout(() => {
            const issueNumber = getCurrentIssue();
            if (issueNumber) {
                const issuePane = document.querySelector('.issue-pane');
                if (issuePane) {
                    processImagesInContainer(issuePane, issueNumber);
                }
            }
        }, 100);
    });
}

// Clear effects when issue pane closes (so they can be reapplied fresh)
function clearImageEffects() {
    // Remove grain wrappers
    document.querySelectorAll('.grain-wrapper').forEach(wrapper => {
        const img = wrapper.querySelector('img');
        if (img) {
            img.style.filter = '';
            wrapper.parentNode.insertBefore(img, wrapper);
            wrapper.remove();
        }
    });
}

// Make functions available globally
window.initImageEffects = initImageEffects;
window.clearImageEffects = clearImageEffects;
window.issueImageEffects = issueImageEffects;
window.processImagesInContainer = processImagesInContainer;
window.getCurrentIssue = getCurrentIssue;
