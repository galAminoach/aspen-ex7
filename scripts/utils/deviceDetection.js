// ------------------------------------------------------------
// deviceDetection.js
// Mobile/tablet detection and touch capability
// Lines 1-31 from script-old.js
// ------------------------------------------------------------

// Mobile detection and responsive utilities
const isMobile = () => {
    return window.innerWidth <= 768;
};

// Tablet detection (769px - 1024px)
const isTablet = () => {
    return window.innerWidth >= 769 && window.innerWidth <= 1024;
};

// Check if should use mobile/tablet layout (touch device OR small screen)
const shouldUseMobileLayout = () => {
    return isMobile() || isTablet() || (hasTouchCapability() && window.innerWidth <= 1200);
};

// Check if device has touch capability
const hasTouchCapability = () => {
    return ('ontouchstart' in window) ||
           (navigator.maxTouchPoints > 0) ||
           (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
};

// Track if we're in a touch environment
let isTouchDevice = hasTouchCapability();

// Also set on first touch for certainty
window.addEventListener('touchstart', function onFirstTouch() {
    isTouchDevice = true;
    document.body.classList.add('touch-device');
    window.removeEventListener('touchstart', onFirstTouch);
}, { passive: true });

// Add touch-device class immediately if detected
if (isTouchDevice) {
    document.body.classList.add('touch-device');
}
