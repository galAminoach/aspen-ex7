// Device detection utilities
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

// Free-form mobile dragging


let mobileGridState = {
    isActive: false,
    draggedItem: null,
    startX: 0,
    startY: 0,
    originalLeft: 0,
    originalTop: 0
};

// Initialize Dragging System (called when entering drag mode)
function initMobileGrid(container) {
    if (!container) return;

    // Get all folder items
    const items = Array.from(container.querySelectorAll('.folder-item'));
    if (items.length === 0) return;

    mobileGridState.isActive = true;

    // We must ensure every item has absolute positioning locked in
    // so they don't jump when we start moving one.
    items.forEach((item) => {
        // Read current visual position
        const x = item.offsetLeft;
        const y = item.offsetTop;

        // Enforce absolute positioning
        item.style.position = 'absolute';
        item.style.left = `${x}px`;
        item.style.top = `${y}px`;

        // Add transition for smooth movement (optional, maybe remove for raw feel)
        // For free dragging, usually we want 1:1 movement, so no transition on left/top during drag
        item.style.transition = 'transform 0.2s';
    });
}


// Called when a drag starts
function startMobileDrag(item, x, y) {
    if (!mobileGridState.isActive) return;

    mobileGridState.draggedItem = item;
    mobileGridState.startX = x;
    mobileGridState.startY = y;
    mobileGridState.originalLeft = item.offsetLeft;
    mobileGridState.originalTop = item.offsetTop;

    item.classList.add('sorting-drag');
    item.style.zIndex = 9999;

    // Disable transition for direct 1:1 follow
    item.style.transition = 'none';
}

// Called during drag move
function handleMobileDragMove(item, deltaX, deltaY, absoluteX, absoluteY) {
    if (!mobileGridState.isActive || !mobileGridState.draggedItem) return;

    // Simple free move
    const newLeft = mobileGridState.originalLeft + deltaX;
    const newTop = mobileGridState.originalTop + deltaY;

    item.style.left = `${newLeft}px`;
    item.style.top = `${newTop}px`;
}

// Called when drag ends
function endMobileDrag(item) {
    if (!mobileGridState.isActive || !mobileGridState.draggedItem) return;

    item.classList.remove('sorting-drag');
    item.style.zIndex = '';

    // Re-enable smooth transitions for other interactions (like hover)
    // but we leave it at the new position
    item.style.transition = 'left 0.3s cubic-bezier(0.2, 1, 0.3, 1), top 0.3s cubic-bezier(0.2, 1, 0.3, 1), transform 0.2s';

    mobileGridState.draggedItem = null;
}

// Global drag mode for mobile
let isGlobalDragMode = false;
let globalLongPressTimer = null;
const GLOBAL_LONG_PRESS_DURATION = 500;

function enterGlobalDragMode() {
    if (isGlobalDragMode) return;
    isGlobalDragMode = true;
    document.body.classList.add('drag-mode');

    // Initialize grid for sorting
    // Determine active container (desktop or issue pane)
    const desktopContainer = document.getElementById('foldersContainer');
    const paneContainer = document.getElementById('paneFoldersContainer');
    const issuePane = document.getElementById('issuePane');

    // Check if issue pane is active
    if (issuePane && issuePane.classList.contains('active') && paneContainer) {
        initMobileGrid(paneContainer);
    } else if (desktopContainer) {
        initMobileGrid(desktopContainer);
    }

    // Add wiggle to ALL draggable items
    document.querySelectorAll('.folder-item').forEach(item => {
        item.classList.add('wiggle');
    });
    document.querySelectorAll('.file-panel').forEach(panel => {
        panel.classList.add('wiggle');
    });

    // Haptic feedback
    if (navigator.vibrate) navigator.vibrate(50);
}

function exitGlobalDragMode() {
    if (!isGlobalDragMode) return;
    isGlobalDragMode = false;
    document.body.classList.remove('drag-mode');

    // Remove wiggle from ALL items
    document.querySelectorAll('.folder-item').forEach(item => {
        item.classList.remove('wiggle', 'dragging', 'sorting-drag');
        // Reset z-index from potential drag
        item.style.zIndex = '';
    });
    document.querySelectorAll('.file-panel').forEach(panel => {
        panel.classList.remove('wiggle', 'dragging');
    });

    mobileGridState.isActive = false;
}

// Exit drag mode when tapping on empty space
document.addEventListener('touchstart', (e) => {
    if (!isGlobalDragMode) return;

    const target = e.target;
    // Check if tapping on a folder or something inside it
    const isOnDraggable = target.closest('.folder-item') || target.closest('.file-panel');

    if (!isOnDraggable) {
        // Tapped outside - exit drag mode
        exitGlobalDragMode();
    }
}, { passive: true });

// Also exit on click for desktop testing (if simulation triggers it)
document.addEventListener('click', (e) => {
    if (!isGlobalDragMode) return;

    const target = e.target;
    const isOnDraggable = target.closest('.folder-item') || target.closest('.file-panel');

    if (!isOnDraggable) {
        exitGlobalDragMode();
    }
});

// mobileSorting.js

// Position storage
const iconPositions = {};

function savePosition(type, id, left, top) {
    // Save position in memory for this session
    const key = `${type}-${id}`;
    iconPositions[key] = { left, top };
}

function getSavedPosition(type, id) {
    // Get saved position from memory
    const key = `${type}-${id}`;
    return iconPositions[key] || null;
}

// Save all current desktop icon positions
function saveAllDesktopPositions() {
    const container = document.getElementById('foldersContainer');
    if (!container) return;

    const items = container.querySelectorAll('.folder-item');
    items.forEach(item => {
        const id = item.dataset.number;
        if (id) {
            const left = item.offsetLeft;
            const top = item.offsetTop;
            savePosition('desktop-icon', id, left, top);
        }
    });
}

// Apply saved positions to desktop icons
function applySavedDesktopPositions() {
    const container = document.getElementById('foldersContainer');
    if (!container) return;

    const items = container.querySelectorAll('.folder-item');
    items.forEach(item => {
        const id = item.dataset.number;
        if (id) {
            const saved = getSavedPosition('desktop-icon', id);
            if (saved) {
                item.style.left = `${saved.left}px`;
                item.style.top = `${saved.top}px`;
            }
        }
    });
}

// Apply saved positions to issue icons
function applySavedIssuePositions(issueNumber) {
    const container = document.querySelector('.pane-folders-container');
    if (!container) return;

    const items = container.querySelectorAll('.folder-item');
    items.forEach(item => {
        const id = item.dataset.number;
        if (id) {
            const saved = getSavedPosition(`issue-${issueNumber}-icon`, id);
            if (saved) {
                item.style.left = `${saved.left}px`;
                item.style.top = `${saved.top}px`;
            }
        }
    });
}


// Issue contents data
const issueContents = {
    1: [
        // GROUNDBREAKERS - Clean iPhone-like grid: uniform sizes, neat arrangement
        { number: 1, title: 'Box', imageUrl: 'images/desktop/issue1.gif', size: 100, aspectRatio: 1.0 },
        { number: 2, title: 'Jazz: A Cool Duel', imageUrl: 'https://www.ubu.com/aspen/aspen1/images/jazz1.jpg', size: 100, aspectRatio: 1.0 },
        { number: 3, title: 'Two Sides of Jazz', imageUrl: 'https://ubu.com/aspen/aspen1/images/index1illo3.gif', size: 100, aspectRatio: 1.0 },
        { number: 4, title: 'Ski-Roaming,<br>Lift-Shunning', imageUrl: 'https://www.ubu.com/aspen/aspen1/images/skiRoaming3.jpg', size: 100, aspectRatio: 1.0 },
        { number: 5, title: 'A Sanctuary for Deer,<br>Peacocks, and People', imageUrl: 'https://www.ubu.com/aspen/aspen1/images/sanctuary1.jpg', size: 100, aspectRatio: 1.0 },
        { number: 6, title: 'The Hide-and-Seek<br>Bird of the Timberline', imageUrl: 'https://www.ubu.com/aspen/aspen1/images/ptarmiganWhite.jpg', size: 100, aspectRatio: 1.0 },
        { number: 7, title: 'Configurations of<br>the New World', imageUrl: 'https://www.ubu.com/aspen/aspen1/images/configurations1.jpg', size: 100, aspectRatio: 1.0 },
        { number: 8, title: 'A Letter from<br>Phyllis Johnson', imageUrl: 'https://ubu.com/aspen/aspen1/images/index1illo2.gif', size: 100, aspectRatio: 1.0 },
        { number: 9, title: 'Our Ad Gallery', imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Crect width="100" height="100" fill="%23000000"/%3E%3C/svg%3E', size: 100, aspectRatio: 1.0 }
    ],
    2: [
        // WHITE BOX - Minimalist, clean: small uniform sizes, gallery-like
        { number: 1, title: 'The White Box', imageUrl: 'https://ubu.com/aspen/aspen2/images/index2illo1.gif', size: 75, aspectRatio: 0.8 },
        { number: 2, title: 'Scriabin: Again<br>and Again', imageUrl: 'https://www.ubu.com/aspen/aspen2/images/scriabin1.jpg', size: 75, aspectRatio: 0.8 },
        { number: 3, title: 'Works by Alexander<br>Scriabin', imageUrl: 'https://www.ubu.com/aspen/aspen2/images/index2illo2.gif', size: 75, aspectRatio: 0.8 },
        { number: 4, title: 'Ski Racing:<br>Edging the Possible', imageUrl: 'https://www.ubu.com/aspen/aspen2/images/skiRacing1.jpg', size: 75, aspectRatio: 0.8 },
        { number: 5, title: 'The Robert Murrays', imageUrl: 'https://www.ubu.com/aspen/aspen2/images/adaptable4.jpg', size: 75, aspectRatio: 0.8 },
        { number: 6, title: 'Farewell to<br>a Canyon', imageUrl: 'https://www.ubu.com/aspen/aspen2/images/canyon1.jpg', size: 75, aspectRatio: 0.8 },
        { number: 7, title: 'The Young Outs vs.<br>The Establishment', imageUrl: 'https://www.ubu.com/aspen/aspen2/images/youngOuts8.jpg', size: 75, aspectRatio: 0.8 }
    ],
    3: [
        // POP ART - Bold geometric composition: 3 size tiers (large/medium/small) with square aspect ratios
        { number: 1, title: 'Box', imageUrl: 'images/desktop/issue3.gif', size: 200, aspectRatio: 1.25 },
        { number: 2, title: 'Music, Man,<br>That\'s Where It\'s At', imageUrl: 'images/issue3/aspen-letter-item2.png?v=2', size: 80, aspectRatio: 1.0 },
        { number: 3, title: 'The View from<br>the Bandstand', imageUrl: 'images/issue3/aspen-letter-item3.png?v=3', size: 110, aspectRatio: 1.0 },
        { number: 4, title: 'The View from<br>the Critic\'s Desk', imageUrl: 'images/issue3/aspen-letter-item4.png?v=4', size: 95, aspectRatio: 1.0 },
        { number: 5, title: 'The View from<br>the Dance Floor', imageUrl: 'images/issue3/aspen-letter-item5.png?v=5', size: 130, aspectRatio: 1.0 },
        { number: 6, title: 'Peter Walker &<br>John Cale Recording', imageUrl: 'images/issue3/aspen-audio-item6.png?v=100', size: 85, aspectRatio: 1.0 },
        { number: 7, title: 'Homeward Bound:<br>The Rand House', imageUrl: 'https://www.ubu.com/aspen/aspen3/images/randHouse1.jpg', size: 120, aspectRatio: 1.0 },
        { number: 8, title: "12 Paintings from<br>the Powers' Collection", mobileTitle: "Powers' Collection", imageUrl: 'https://www.ubu.com/aspen/aspen3/images/powersLichtenstein.gif', size: 160, aspectRatio: 1.0 },
        { number: 9, title: 'Underground Film<br>Flip Book', imageUrl: 'https://www.ubu.com/aspen/aspen3/images/flipbookImages/kiss02.gif', size: 90, aspectRatio: 1.0 },
        { number: 10, title: 'Ten Trip<br>Ticket Book', imageUrl: 'images/issue3/aspen-ticket-item10.png', size: 105, aspectRatio: 1.0 },
        { number: 11, title: 'The Plastic Exploding<br>Inevitable', imageUrl: 'https://www.ubu.com/aspen/aspen3/images/index3illo5.gif', size: 145, aspectRatio: 1.0 },
        { number: 12, title: 'Advertisements', imageUrl: 'https://www.ubu.com/aspen/advertisements/images/aspen4Ad_01.jpg', size: 75, aspectRatio: 1.0 }
    ],
    4: [
        // MCLUHAN - Media/technology focus: medium-large with emphasis on key media works
        { number: 1, title: 'Box Container', imageUrl: 'https://ubu.com/aspen/aspen4/images/index4illo1.gif', size: 120, aspectRatio: 0.8 },
        { number: 2, title: 'The Medium Is<br>the Massage', imageUrl: 'https://www.ubu.com/aspen/aspen4/images/massage1.gif', size: 90, aspectRatio: 1.3 },
        { number: 3, title: 'The TV Generation', imageUrl: 'https://www.ubu.com/aspen/aspen4/images/tvGeneration.jpg', size: 140, aspectRatio: 0.95 },
        { number: 4, title: 'Diary', imageUrl: 'https://ubu.com/aspen/aspen4/images/index4illo3.gif', size: 100, aspectRatio: 1.1 },
        { number: 5, title: 'The Electronics<br>of Music', imageUrl: ' https://www.ubu.com/aspen/aspen4/images/electronics2.jpg', size: 130, aspectRatio: 0.9 },
        { number: 6, title: 'A Recorded Sampler<br>of Electronic Music', imageUrl: 'images/issue3/aspen-audio-item6.png?v=100', size: 150, aspectRatio: 1.0 },
        { number: 7, title: 'The Braille Trail', imageUrl: 'https://www.ubu.com/aspen/aspen4/images/brailleCover.jpg', size: 180, aspectRatio: 1.15 },
        { number: 8, title: 'Psycles', imageUrl: 'https://www.ubu.com/aspen/aspen4/images/psycles1a.gif', size: 160, aspectRatio: 0.85 },
        { number: 9, title: 'Advertisements<br>Folder', imageUrl: 'https://www.ubu.com/aspen/advertisements/images/aspen5and6Ad.gif', size: 85, aspectRatio: 1.25 }
    ],
    5: [
        // MINIMALISM - Strict uniform squares, maximum white space, mathematical precision
        { number: 1, title: 'White Two-Piece Box', imageUrl: 'images/desktop/issue5.gif', size: 50, aspectRatio: 1.0 },
        { number: 2, title: 'Contents', imageUrl: 'images/issue5+6/item2.gif', size: 50, aspectRatio: 1.0 },
        { number: 3, title: 'Three Essays', imageUrl: 'images/issue5+6/item3.gif', size: 50, aspectRatio: 1.0 },
        { number: 4, title: 'Beckett/Gabo &<br>Pevsner Recording', imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Ccircle cx="50" cy="50" r="48" fill="%23000"/%3E%3Ccircle cx="50" cy="50" r="4" fill="%23fff"/%3E%3C/svg%3E', size: 50, aspectRatio: 1.0 },
        { number: 5, title: 'Burroughs/Robbe-<br>Grillet Recording', imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Ccircle cx="50" cy="50" r="48" fill="%23000"/%3E%3Ccircle cx="50" cy="50" r="4" fill="%23fff"/%3E%3C/svg%3E', size: 50, aspectRatio: 1.0 },
        { number: 6, title: 'Feldman/Cage<br>Recording', imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Ccircle cx="50" cy="50" r="48" fill="%23000"/%3E%3Ccircle cx="50" cy="50" r="4" fill="%23fff"/%3E%3C/svg%3E', size: 50, aspectRatio: 1.0 },
        { number: 7, title: 'Maze Model Parts', imageUrl: 'images/issue5+6/item7.gif', size: 50, aspectRatio: 1.0 },
        { number: 8, title: 'Merce Cunningham<br>Recording', imageUrl: 'images/issue5+6/item8.gif', size: 50, aspectRatio: 1.0 },
        { number: 9, title: 'Duchamp and<br>Huelsenbeck Recording', imageUrl: 'images/issue5+6/item9.gif', size: 50, aspectRatio: 1.0 },
        { number: 10, title: 'The Russian Desert', imageUrl: 'images/issue5+6/item10.gif', size: 50, aspectRatio: 1.0 },
        { number: 11, title: 'Visual/Conceptual<br>Works', imageUrl: 'images/issue5+6/item11.gif', size: 50, aspectRatio: 1.0 },
        { number: 12, title: 'Musical Scores', imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Ccircle cx="50" cy="50" r="48" fill="%23000"/%3E%3Ccircle cx="50" cy="50" r="4" fill="%23fff"/%3E%3C/svg%3E', size: 50, aspectRatio: 1.0 },
        { number: 13, title: 'Drawings', imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Ccircle cx="50" cy="50" r="48" fill="%23000"/%3E%3Ccircle cx="50" cy="50" r="4" fill="%23fff"/%3E%3C/svg%3E', size: 50, aspectRatio: 1.0 },
        { number: 14, title: 'Translation', imageUrl: 'images/issue5+6/item14.gif', size: 50, aspectRatio: 1.0 },
        { number: 15, title: 'Film Reel', imageUrl: 'images/issue5+6/item15.gif', size: 50, aspectRatio: 1.0 },
        { number: 16, title: 'Conditionnement /<br>Repair', imageUrl: 'images/issue5+6/item16.gif', size: 50, aspectRatio: 1.0 },
        { number: 17, title: 'Serial Project #1', iconType: 'series', size: 50, aspectRatio: 1.0 },
        { number: 18, title: 'Seven Translucent<br>Tiers', imageUrl: 'images/issue5+6/item18.gif', size: 50, aspectRatio: 1.0 },
        { number: 19, title: 'Structural Play #3', imageUrl: 'images/issue5+6/item19.gif', size: 50, aspectRatio: 1.0 },
        { number: 20, title: 'The King of<br>Denmark', imageUrl: 'images/issue5+6/item20.gif', size: 50, aspectRatio: 1.0 },
        { number: 21, title: 'Fontana Mix', imageUrl: 'images/issue5+6/item21.gif', size: 50, aspectRatio: 1.0 },
        { number: 22, title: 'Maze Model<br>Part 1', imageUrl: 'images/issue5+6/item22.gif', size: 50, aspectRatio: 1.0 },
        { number: 23, title: 'Maze Model<br>Part 2', imageUrl: 'images/issue5+6/item23.gif', size: 50, aspectRatio: 1.0 },
        { number: 24, title: 'Maze Model<br>Part 3', imageUrl: 'images/issue5+6/item24.jpg', size: 50, aspectRatio: 1.0 },
        { number: 25, title: 'Maze Model<br>Part 4', imageUrl: 'images/issue5+6/item11.gif', size: 50, aspectRatio: 1.0 },
        { number: 26, title: 'Maze Model<br>Part 5', imageUrl: 'images/issue5+6/item10.gif', size: 50, aspectRatio: 1.0 },
        { number: 27, title: 'Maze Model<br>Part 6', imageUrl: 'images/issue5+6/item7.gif', size: 50, aspectRatio: 1.0 },
        { number: 28, title: 'Advertisements<br>Folder', imageUrl: 'images/issue5+6/item15.gif', size: 50, aspectRatio: 1.0 }
    ],
    6: [
        // PERFORMANCE ART - Energetic, dynamic: varied sizes reflecting performance energy
        { number: 1, title: 'Envelope', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 130, aspectRatio: 0.75 },
        { number: 2, title: 'Peace Object', imageUrl: 'https://ubu.com/aspen/aspen6A/images/peace1.gif', size: 85, aspectRatio: 1.0 },
        { number: 3, title: 'Sky/Change', imageUrl: 'https://ubu.com/aspen/aspen6A/images/sky.jpg', size: 145, aspectRatio: 1.2 },
        { number: 4, title: 'No', imageUrl: 'https://ubu.com/aspen/aspen6A/images/no.gif', size: 75, aspectRatio: 0.9 },
        { number: 5, title: 'Push and Pull:<br>A Furniture Comedy', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 165, aspectRatio: 1.1 },
        { number: 6, title: 'Program Notes<br>for "Soft Transformations"', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 155, aspectRatio: 0.85 },
        { number: 7, title: 'The Diagram of<br>Projection', imageUrl: 'https://ubu.com/aspen/aspen6A/images/calligraphy.gif', size: 90, aspectRatio: 1.0 },
        { number: 8, title: 'Summer in<br>Easthampton Letter', imageUrl: 'https://ubu.com/aspen/aspen6A/images/easthamptonStamps.gif', size: 100, aspectRatio: 1.15 },
        { number: 9, title: 'Viking Dada', imageUrl: 'https://ubu.com/aspen/aspen6A/images/vikingDada1.gif', size: 140, aspectRatio: 0.95 },
        { number: 10, title: 'Divisions and Rubble', imageUrl: 'https://ubu.com/aspen/aspen6A/images/divisions1.gif', size: 120, aspectRatio: 1.2 },
        { number: 11, title: 'Heavy Yoga', imageUrl: 'https://ubu.com/aspen/aspen6A/images/heavyYoga_01.gif', size: 95, aspectRatio: 0.85 },
        { number: 12, title: 'Destruction Theater<br>Manifesto', imageUrl: 'https://ubu.com/aspen/aspen6A/images/destruction1.gif', size: 170, aspectRatio: 1.0 },
        { number: 13, title: 'Labyrinths and<br>Psychological Stress', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 110, aspectRatio: 1.1 },
        { number: 14, title: 'Deteriorations', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 80, aspectRatio: 0.9 },
        { number: 15, title: 'Some Notes', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 105, aspectRatio: 1.25 }
    ],
    7: [
        // BRITISH - Elegant, refined: medium sizes with subtle variation, sophisticated
        { number: 1, title: 'Box', imageUrl: 'images/desktop/issue7.gif', size: 110, aspectRatio: 1.3 },
        { number: 2, title: 'British Knickers', imageUrl: 'https://ubu.com/aspen/aspen7/images/knickers.gif', size: 100, aspectRatio: 1.3 },
        { number: 3, title: 'Order Form', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo3.gif', size: 85, aspectRatio: 1.0 },
        { number: 4, title: 'The Gay Atomic<br>Coloring Book', imageUrl: 'https://ubu.com/aspen/aspen7/images/gayAtomic1.gif', size: 130, aspectRatio: 1.2 },
        { number: 5, title: 'Five Essays and<br>One Fiction', iconType: 'essays', size: 115, aspectRatio: 0.9 },
        { number: 6, title: 'Souvenirs 1', imageUrl: 'https://ubu.com/aspen/aspen7/images/souv1postcard.jpg', size: 105, aspectRatio: 1.1 },
        { number: 7, title: 'Souvenirs 2', imageUrl: 'https://ubu.com/aspen/aspen7/images/souv2woman.jpg', size: 95, aspectRatio: 1.15 },
        { number: 8, title: 'The Lennon<br>Diary 1969', imageUrl: 'https://ubu.com/aspen/aspen7/images/diary/diary1.gif', size: 140, aspectRatio: 1 },
        { number: 9, title: 'Lyrics Folder', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo4.gif', size: 90, aspectRatio: 0.85 },
        { number: 10, title: 'Phonograph<br>Recording 1', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo2.gif', size: 110, aspectRatio: 1.25 },
        { number: 11, title: 'Phonograph<br>Recording 2', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo2.gif', size: 110, aspectRatio: 1.25 },
        { number: 12, title: 'Europa & Her Bull', imageUrl: 'https://ubu.com/aspen/aspen7/images/europaTower.gif', size: 100, aspectRatio: 1.3 },
        { number: 13, title: 'Wave/rock', imageUrl: 'https://ubu.com/aspen/aspen6A/images/labyrinths2.gif', size: 85, aspectRatio: 1.1 },
        { number: 14, title: 'Notes on<br>Rumpelstiltskin', imageUrl: 'https://ubu.com/aspen/aspen6A/images/deteriorations2.gif', size: 120, aspectRatio: 0.9 }
    ],
    8: [
        // CONCEPTUAL ART - Large uniform squares: bold, monumental, anti-aesthetic uniformity
        { number: 1, title: 'Folder', imageUrl: 'https://ubu.com/aspen/aspen8/images/folderMandala.gif', size: 140, aspectRatio: 1.0 },
        { number: 2, title: 'In Place of a Lecture', imageUrl: 'https://ubu.com/aspen/aspen8/images/threeMusics.gif', size: 140, aspectRatio: 1.0 },
        { number: 3, title: 'Hot/Cold Book', imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo1.gif', size: 140, aspectRatio: 1.0 },
        { number: 4, title: 'Musical Score', imageUrl: 'https://ubu.com/aspen/aspen8/images/onePlusOne.gif', size: 140, aspectRatio: 1.0 },
        { number: 5, title: 'Phonograph<br>Recording', imageUrl: 'images/issue3/aspen-audio-item6.png?v=100', size: 140, aspectRatio: 1.0 },
        { number: 6, title: 'Sculptures/Audio', imageUrl: 'https://ubu.com/aspen/aspen8/images/leadShot.gif', size: 140, aspectRatio: 1.0 },
        { number: 7, title: 'Notes', imageUrl: 'https://ubu.com/aspen/aspen8/images/waveform.gif', size: 140, aspectRatio: 1.0 },
        { number: 8, title: 'Three Distributions', imageUrl: 'https://ubu.com/aspen/aspen8/images/slides/2b.gif', size: 140, aspectRatio: 1.0 },
        { number: 9, title: 'Art & Vision', imageUrl: 'https://ubu.com/aspen/aspen8/images/machBands1.gif', size: 140, aspectRatio: 1.0 },
        { number: 10, title: 'Poetry Instructions', imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo2.gif', size: 140, aspectRatio: 1.0 },
        { number: 11, title: 'Environmental Works', imageUrl: 'https://ubu.com/aspen/aspen8/images/cropA.gif', size: 140, aspectRatio: 1.0 },
        { number: 12, title: 'Narrative Text', imageUrl: 'https://ubu.com/aspen/aspen8/images/strataIllo1.gif', size: 140, aspectRatio: 1.0 },
        { number: 13, title: 'Photography', imageUrl: 'https://ubu.com/aspen/aspen8/images/parking3.jpg', size: 140, aspectRatio: 1.0 },
        { number: 14, title: 'Subscription Form', imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo2.gif', size: 140, aspectRatio: 1.0 }
    ],
    9: [
        // PSYCHEDELIC - Organic, flowing: varied sizes with natural, dreamy variation
        { number: 1, title: 'Dream of<br>Goeralegan', imageUrl: 'images/issue9/item1.gif', size: 165, aspectRatio: 1.1, noContent: true },
        { number: 2, title: 'From The Invasion of<br>Thunderbolt Pagoda', mobileTitle: 'Thunderbolt Pagoda', imageUrl: 'https://ubu.com/aspen/aspen9/images/invasion1.jpg', size: 100, aspectRatio: 1.4 },
        { number: 3, title: 'Musical Scores<br>and Glyphs', imageUrl: 'images/issue9/item3.png', size: 145, aspectRatio: 0.75, noContent: true },
        { number: 4, title: 'Triptych', imageUrl: 'https://ubu.com/aspen/aspen9/images/triptych1.jpg', size: 120, aspectRatio: 1.4, noContent: true },
        { number: 5, title: 'Lumagraphs', imageUrl: 'images/issue9/item5.jpg', size: 90, aspectRatio: 1.1, noContent: true },
        { number: 6, title: 'Benno<br>Friedman\'s Westerns', imageUrl: 'https://ubu.com/aspen/aspen9/images/benno_02.jpg', size: 110, aspectRatio: 1.15, noContent: true },
        { number: 7, title: 'Letter to<br>Diane and Shelley', imageUrl: 'https://ubu.com/aspen/aspen9/images/vali3.jpg', size: 155, aspectRatio: 0.7, noContent: true },
        { number: 8, title: 'Poetry Sheet', imageUrl: 'https://ubu.com/aspen/aspen9/images/poetryMalanga_02.jpg', size: 85, aspectRatio: 1.3, noContent: true },
        { number: 9, title: 'The Soul of the Word', imageUrl: 'https://ubu.com/aspen/aspen9/images/soul1.gif', size: 175, aspectRatio: 0.9, noContent: true },
        { number: 10, title: 'Dream Music', imageUrl: 'https://ubu.com/aspen/aspen9/images/riley.gif', size: 105, aspectRatio: 1, noContent: true },
        { number: 11, title: 'Audio: Joyous Lake', imageUrl: 'https://ubu.com/aspen/aspen9/images/audio9a.gif', size: 150, aspectRatio: 0.9, noContent: true },
        { number: 12, title: 'Sentimental<br>Metaphrastic', imageUrl: 'https://ubu.com/aspen/aspen9/images/sentimental1.jpg', size: 75, aspectRatio: 1.1, noContent: true }
    ],
    10: [
        // JAPANESE - Small, harmonious: zen-like consistency, tranquil uniform sizes
        { number: 1, title: 'Clearing Autumn Skies', imageUrl: 'https://ubu.com/aspen/aspen10/images/autumn_3000w.jpg', size: 90, aspectRatio: 0.95 },
        { number: 2, title: 'Thou Art That', imageUrl: 'https://ubu.com/aspen/aspen10/images/thou_2.jpg', size: 85, aspectRatio: 1.3 },
        { number: 3, title: 'The Yama Tanka', imageUrl: 'https://ubu.com/aspen/aspen10/images/yama.jpg', size: 85, aspectRatio: 1.3 },
        { number: 4, title: 'Indian Miniature<br>Paintings', imageUrl: 'https://ubu.com/aspen/aspen10/images/mini_01.jpg', size: 95, aspectRatio: 1.2 },
        { number: 5, title: 'First Time Round', imageUrl: 'https://ubu.com/aspen/aspen10/images/box_10.jpg', size: 85, aspectRatio: 0.85 },
        { number: 6, title: 'Monkeys', imageUrl: 'https://ubu.com/aspen/aspen10/images/monkeys_detail.jpg', size: 80, aspectRatio: 1.4 },
        { number: 7, title: 'Waves', imageUrl: 'https://ubu.com/aspen/aspen10/images/waves.jpg', size: 80, aspectRatio: 1 },
        { number: 8, title: 'The Idea In the<br>Brush', imageUrl: 'https://ubu.com/aspen/aspen10/images/brush_1.jpg', size: 85, aspectRatio: 1.25 },
        { number: 9, title: 'A Mountain Village<br>in Clearing Mist', imageUrl: 'https://ubu.com/aspen/aspen10/images/mountain.jpg', size: 95, aspectRatio: 0.5 },
        { number: 10, title: 'Tagasode<br>(Whose Sleeves?)', imageUrl: 'https://ubu.com/aspen/aspen10/images/tagasode.jpg', size: 80, aspectRatio: 1.1 },
        { number: 11, title: 'Noh and<br>Kyogen Plays', imageUrl: 'https://ubu.com/aspen/aspen10/images/noh.jpg', size: 90, aspectRatio: 0.95 },
        { number: 12, title: 'Treatise on<br>Understanding', imageUrl: 'https://ubu.com/aspen/aspen10/images/treatise.jpg', size: 85, aspectRatio: 1.0 },
        { number: 14, title: 'Subscription Form', iconType: 'form', noContent: true, size: 100, aspectRatio: 1.0 }
    ]
};

// Define items that should not open panels
// Format: { issueNumber: { itemNumber: 'never' | 'icons-only' | 'not-gallery' } }
const restrictedItems = {
    1: {
        3: 'never',  // Issue 1, Item 3 - never opens
        4: 'not-gallery'  // Issue 1, Item 4 - opens in all views except gallery
    },
    2: {
        // Items 1 and 2 open in all views (default behavior - not listed)
        // Item 3 - opens only in icons view
        3: 'icons-only',
        // Items 4-7 never open
        4: 'never',
        5: 'never',
        6: 'never',
        7: 'never'
    },
    3: {
        3: 'not-gallery', // Item 3 - opens in all views except gallery
        4: 'not-gallery', // Item 4 - opens in all views except gallery
        5: 'not-gallery', // Item 5 - opens in all views except gallery
        6: 'icons-only',  // Item 6 - opens only in icons view
        7: 'never',       // Item 7 - never opens
        9: 'never',       // Item 9 - never opens
        10: 'never',      // Item 10 - never opens
        11: 'never'       // Item 11 - never opens
    },
    4: {
        // Only items 1, 2, 7, 12 open in all views
        2: 'icons-only',  
        3: 'never',
        4: 'never',
        5: 'never',
        6: 'never',
        8: 'never',
        9: 'never'
    },
    5: {
        // Only items 1, 16 open in all views; item 17 opens except gallery
        2: 'never',
        3: 'never',
        4: 'never',
        5: 'never',
        6: 'never',
        7: 'never',
        8: 'never',
        9: 'never',
        10: 'never',
        11: 'never',
        12: 'never',
        13: 'never',
        14: 'never',
        15: 'never',
        17: 'not-gallery',
        18: 'never',
        19: 'never',
        20: 'never',
        21: 'never',
        22: 'never',
        23: 'never',
        24: 'never',
        25: 'never',
        26: 'never',
        27: 'never',
        28: 'never'
    },
    6: {
        // Only items 1, 16, 17 open in all views (but issue 6 only has 15 items)
        // So only item 1 opens
        2: 'never',
        3: 'never',
        4: 'never',
        5: 'never',
        6: 'never',
        7: 'never',
        8: 'never',
        9: 'never',
        10: 'never',
        11: 'never',
        12: 'never',
        13: 'never',
        14: 'never',
        15: 'never'
    },
    7: {
        // Items 1, 3, 4 open in all views
        // Item 2 opens only in icons and gallery views (not list/columns)
        // Item 10 opens only in icons view
        2: 'icons-and-gallery',
        5: 'never',
        6: 'never',
        7: 'never',
        8: 'never',
        9: 'never',
        10: 'icons-only',
        11: 'never',
        12: 'never',
        13: 'never',
        14: 'never'
    },
    9: {
        // Only item 2 opens, in icons and gallery views
        1: 'never',
        2: 'icons-and-gallery',
        3: 'never',
        4: 'never',
        5: 'never',
        6: 'never',
        7: 'never',
        8: 'never',
        9: 'never',
        10: 'never',
        11: 'never',
        12: 'never'
    },
    10: {
        // Nothing opens in any view
        1: 'never',
        2: 'never',
        3: 'never',
        4: 'never',
        5: 'never',
        6: 'never',
        7: 'never',
        8: 'never',
        9: 'never',
        10: 'never',
        11: 'never',
        12: 'never',
        14: 'never'
    },
    8: {
        // Only item 14 opens, and only in icons view
        1: 'never',
        2: 'never',
        3: 'never',
        4: 'never',
        5: 'never',
        6: 'never',
        7: 'never',
        8: 'never',
        9: 'never',
        10: 'never',
        11: 'never',
        12: 'never',
        13: 'never',
        14: 'icons-only'
    }
};

// Check if an item is restricted from opening
function isItemRestricted(issueNumber, itemNumber) {
    // Convert to numbers to ensure proper matching
    const issueNum = parseInt(issueNumber, 10);
    const itemNum = parseInt(itemNumber, 10);

    const issueRestrictions = restrictedItems[issueNum];
    if (!issueRestrictions) return false;

    const restriction = issueRestrictions[itemNum];
    if (!restriction) return false;

    if (restriction === 'never') return true;

    if (restriction === 'icons-only') {
        // Check current view mode - only allow in icons view
        const viewMode = typeof currentViewMode !== 'undefined' ? currentViewMode : 'icons';
        return viewMode !== 'icons';
    }

    if (restriction === 'icons-and-gallery') {
        // Check current view mode - only allow in icons and gallery views
        const viewMode = typeof currentViewMode !== 'undefined' ? currentViewMode : 'icons';
        return viewMode !== 'icons' && viewMode !== 'gallery';
    }

    if (restriction === 'not-gallery') {
        // Check current view mode - allow in all views except gallery
        const viewMode = typeof currentViewMode !== 'undefined' ? currentViewMode : 'icons';
        return viewMode === 'gallery';
    }

    return false;
}


// Desktop items data
const items = [
    { number: 1, title: 'The Black Box', subtitle: 'Fall 1965', imageUrl: 'images/desktop/issue1.gif', size: 150, aspectRatio: 1.3 },
    { number: 2, title: 'The White Box', subtitle: 'Winter 1966', imageUrl: 'images/desktop/issue2.gif', size: 180, aspectRatio: 0.9 },
    { number: 3, title: 'The Pop Art Issue', subtitle: 'Fall 1966', imageUrl: 'images/desktop/issue3.gif', size: 250, aspectRatio: 1.25 },
    { number: 4, title: 'The McLuhan Issue', subtitle: 'Fall 1966', imageUrl: 'images/desktop/issue4.gif', size: 180, aspectRatio: 0.8 },
    { number: 5, title: 'The Minimalism Issue', subtitle: 'Fall 1967', imageUrl: 'images/desktop/issue5.gif', size:140, aspectRatio: 1.5 },
    { number: 6, title: 'The Performance Art Issue', subtitle: 'Fall 1967', imageUrl: 'images/desktop/issue6.gif', size: 120, aspectRatio: 0.75 },
    { number: 7, title: 'The British Issue', subtitle: 'Fall 1970', imageUrl: 'images/desktop/issue7.gif', size: 240, aspectRatio: 1.3 },
    { number: 8, title: 'The Fluxus Issue', subtitle: 'Fall 1970', imageUrl: 'images/desktop/issue8.gif', size: 150, aspectRatio: 0.85 },
    { number: 9, title: 'The Psychedelic Issue', subtitle: 'Fall 1970', imageUrl: 'images/desktop/issue9.gif', size: 180, aspectRatio: 1.25 },
    { number: 10, title: 'The Asia Issue', subtitle: 'Fall 1970', imageUrl: 'images/desktop/issue10.jpg', size: 170, aspectRatio: 1.4 },
    { number: 'doc1', title: 'About ASPEN', subtitle: '', imageUrl: 'ℹ', size: 85, aspectRatio: 1.0 },
    { number: 'doc2', title: 'About The<br>Phonograph<br>Recordings', subtitle: '', imageUrl: '♫', size: 85, aspectRatio: 1.0 },
    { number: 'doc3', title: 'About The<br>Films', subtitle: '', imageUrl: '▶', size: 85, aspectRatio: 1.0 }
];


// Item files database
const itemFiles = {

    // ========================================
    // ISSUE 1: THE BLACK BOX
    // ========================================
    '1-1': [
        {
            id: 'box-1-description',
            name: 'Box',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 400, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>Box.</strong> Black hinged box (9-1/2 by 12-1/2 by 3/4 inches) printed with a large letter A on both sides. The first issue's container established ASPEN's distinctive multimedia format.</p>
            </div>`,
            size: 'small'
        }
    ],
    '1-2': [
        {
            id: 'jazz-fisher',
            name: 'Freddie Fisher',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 680, height: 800 },
            content: `<div class="panel-text" style="font-size: 0.92em; line-height: 1.65;">
                <h2 style="font-size: 1.4em; font-weight: normal; font-style: italic; margin-bottom: 20px;">Give me the happy sounds of Dixieland,<br>not those morbid laments<br>and clichés of Progressive,<br>says Freddie Fisher</h2>

                <div style="display: flex; gap: 20px;">
                    <div style="flex: 1;">
                        <p>I doubt if any word in the English language is more capable of saying less about as many different subjects than the word "jazz."</p>

                        <p>The word seems to have been originally used in referring to the peccadillos of procreation. It was spelled "jass" at that time and one would think of it as an entirely different word, except that the first jazz band ever to record used it thusly on their first recordings: "The Dixieland Jass Band."</p>

                                                                <img src="images/issue1/item2/jazz2.jpg" alt="Jazz musician" style="width: 100%; margin: 1.5em 0;">

                 <p>The Victor Recording Company by using the language of love in identifying their product extended the usage of the word to denote peccadillos of music.
                After the first few records, the word was changed to jazz and since then it has been used indiscriminately in referring to anything and everything, no longer confining itself to the coverage of biology and music. The term "all that jazz," meaning something on the order of "stuff and nonsense," illustrates pretty well the latitude of potential involved.
                However, it must be granted that in its employ as pertains to music, usage of the word is stretched to its utter dimension.</p>

                <p>The word "pole" is used in alluding to opposite ends of the earth, for instance, and depending on which end one has reference to at the time, that end is properly and gracefully classified with a proper prefix, such as north or south, as the predicament calls for. This is done to somewhat relieve anonymity.</p>
                <p>Not so in music. Jazz is Jazz.</p>
                
                <p>The happy sounds of Dixie and the morbid laments and cliches of progressive (?) jazz (?) are lumped as one.</p>

                <p>Couldn't we at least have a north jazz and a south jazz?</p>
                <p>It seems that contemporary music, having become the antithesis of what the term "jazz" originally implied, would deserve some definite category.
                First, they called it bebop, then they called it rebop and then bop and then, either to give the mutilation meaning or to further the confusion, they called it jazz. But it's like I say, jazz is jazz.
                On occasion, writers will refer to the product as "sound." These cats are getting close — one step farther and they'd have made it.
                It has always seemed to me that instinct should be the criterion of jazz, in its rendition, as well as in the listening.</p>
                <p>Today, analysis, strategy and science have become everything. Two and two is four, man. Don't Juilliard and Berklee say so!</p>
                <p>The old-time jazz man didn't know that two and two was four, this being true because he was instinctively aware of the fact that no two was ever equal to another two because no ones were ever alike.</p>
                <p>Sure enough, you can travel in space, using mathematics as a springboard, and you can produce music with an I.B.M. machine, but in my book, the boys in the Model Ts didn't do too bad by ear.</p>
                <p>I've seen a performer under this contemporary approach virtually wear out a trumpet in one chorus, playing everything from a bass part to a piccolo part on the same instrument.</p>
                <p>Man, was I amazed! However, I'd much rather hear a guy like Beiderbecke play just one note, within the staff, or anywhere else for that matter. Jazz is Jazz. Mostly, I guess it's what people think it is. Some think it's taking a horn apart and putting it back together in one chorus of sixteen measures and some think it's holding a long, high note (preferably a little flat and without vibrato) for thirtytwo measures—and the longer you hold it the sooner it'll fit.</p>

                <p>MY FAVORITE WAY OF listening to most of today's output is with a pair of tight-fitting earplugs and a pair of dark glasses, so you can't see anything much either, and then proceed to get loaded.
                Rock and Roll has something, though— namely, the dancers—and one can get his kicks out of trying to think up some practical use for the twist.</p>

                <p>It wasn't too long ago I attended a jazz (?) session in the modern idiom and had forgotten my dark glasses.
                Here are these cats, black glasses by the square foot, and wall-to-wall beards and they're playing the blues in B flat in the key of A. That is, they're playing it in B sharp and A at the same time. This is jazz, man, but only half as good as when they get all screwed up.</p>

                <p>How they can tell when they're all screwed up, I don't know, but they can tell somehow and even through the beards and dark glasses you can tell they're all cheered up — soul music avant garde!</p>

                <p>Now that they're completely fouled up and nobody knows where the hell they're at (except the audience) they really get crackin' and things get better all the time as anything fits anywhere and everything sounds the same as it did in the first place, except more so, and louder, which is really impossible, so the saxophone player evidently gets to feeling rather hopeless and casually drops out and one of the other guys, seeing this, figures it's the end and also drops out.</p>

                <p>This is a hell of a good chance for the piano player, who hasn't been heard so far, and he bats his brains out for an indefinite period whilst the dropouts sit there growing beards.</p>

                <p>Suddenly, but not too soon, the boys find out where they're at and figure it's a good time to have an intermission—while they're ahead. So this is what they try to do and in trying to stop they get so really fouled up it sounds like a special ending and this inspires the drummer to a fifteen minute solo.</p>

                <p>The rest of the band sits there and pick their noses, etc. for a quarter of an hour. Now the trumpet man takes off on a cadenza as a signal that the drummer is through with his solo, which everybody accepts except the drummer, so now the only thing left to do is to try to drown out the drummer, which they finally do, and now after another ten minutes of trying to find out who's got the ball, they finally get the ducks back in the pond and an intermission is had.</p>

                <p>They all meander over to a table where sits a chick (with dark glasses) who looks like an offspring of Lady Macbeth by Dracula. A round of introductions takes place wherein all the boys smile, thereby showing their teeth and giving their faces a much needed biological identity, and become seated, which offers another clue.</p>

                <p>Nothing much happens now for awhile and they just sit looking as if they'd just gotten through with inventing a tea kettle with a whistle on it, or something, until one heads for the powder room, another toward the bar and another for the cigarette machine, whilst the fourth one remains at the table with this Charles Addams weirdo and gazes into her eyes through two thicknesses of dark glasses — his and hers.</p>

                <div class="section-divider">
                    <p class="label-small"><strong>FREDDIE FISHER:</strong> The author has this to say about himself:</p>
                    <p class="text-small">"I was born in 1904. Heard my first jazz music on a Mississippi riverboat named the Capitol. Decided then and there that I had to have a clarinet and have been trying to learn to play it ever since.</p>
                    <p class="text-small">"Many bands later and smarter, I took up comedy and corn and wound up as Freddie "Schnickel-Fritz" Fisher and his band, making many records for Decca and quite a few movies. Got tired of the rat race known as Hollywood about 15 years ago and somehow found Aspen and stopped looking. Nowadays, I play mostly for kicks and manufacture jewelry. That's it."</p>
                </div>
            </div>`,
            size: 'large'
        },
        {
            id: 'jazz-hendricks',
            name: 'Jon Hendricks',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 950, height: 850 },
            content: `<div class="panel-text" style="font-size: 0.92em; line-height: 1.65;">
                <h2 style="font-size: 1.4em; font-weight: normal; font-style: italic; margin-bottom: 20px;">Now wait a minute, Dad;<br>those young cats ain't all bad,<br>answers Jon Hendricks</h2>

                <div class="images-row" style="margin: 0 0 20px 0;">
                    <figure>
                        <img src="images/issue1/item2/jazz3.1.jpg" alt="John Coltrane">
                        <figcaption><strong>JOHN COLTRANE</strong></figcaption>
                    </figure>
                    <figure>
                        <img src="images/issue1/item2/jazz3.2.jpg" alt="Miles Davis">
                        <figcaption><strong>MILES DAVIS</strong></figcaption>
                    </figure>
                    <figure>
                        <img src="images/issue1/item2/jazz3.3.jpg" alt="Horace Silver">
                        <figcaption><strong>HORACE SILVER</strong></figcaption>
                    </figure>
                </div>

                <p>When Freddie Fisher says, "I doubt if any word in the English language is more capable of saying less about as many different subjects than the word "jazz", he speaks more intelligently on the subject than many a so-called "jazz critic" has. I don't know about you, but that's my view. I take the position that the only critic of music is the musician.</p>

                <p>Continues Freddie: "The word seems to have been originally used in referring to the peccadillos of procreation." This statement contains a great and important revelation and I would like to delve into it in more depth, by way of explanation. In a work called "Evolution of The Blues," in which I had my say, I said it this way:</p>

                <p style="margin-bottom: 1em;">"Now, in New Orleans when the French flag was unfurled, the Crescent City was known as 'The Paris of The New World,' a city wherein right from the start there was plenty of culture music, and art.

                <p>"And in the evenin' when the work was done, the French let the slaves have a little fun. They blew a castoff horn and played a broken drum and let the rhythm cut loose some. And they always sang. They sang in the fields in the heat of the day. They sang in the evenin' when the day went away. They sang of work and earth and sod. In a brand new language they sang the praises of God. 'Though the church was new and the language was too the feelin' of children is always true, so the spirituals became the way of expressing the hope of a better day. 'Steal Away' could be taken differently if three or four of the children turned up missin' the very next day, and 'Swing Low, Sweet Chariot' made many a sad eye gleam when it meant that the Underground Railroad was runnin' full steam. Through spirituals the children could send messages while workin' with their shovels and hoes right under the master's nose.</p>

                <p>"Now, cities are sinful. There ain't no more to it. If you ever get a chance to move outa one, do it, 'cause when the children got to the cities they still sang the music of the church, but the words they was singin' left the church in the lurch. In the church, women are called 'Sister' and the music had no hues, but out side the church women became 'Baby' and the music became the Blues. Or, as the scholars would say: Spirituals are the music of earth and sod expressing the slaves' belief in God. Blues are the music of suffering and strife expressing the secular side of life."</p>

                <p>This is what Freddie Fisher means when he speaks of "peccadillos of procreation." The chicks involved were not interested in procreation, but sensation. No one can refute the fact that the music which had been born in church had been systematically relegated to houses of ill repute. And the word "jass" or "jazz" didn't—and still doesn't, refer to the music at all, but to the sexual activity engaged in by the girls on call. American musicians— older and newer, still have to labor under the onerous connotation of a word that is less descriptive of music than of a sewer. In every American city it's still the norm to erect expensive opera houses glorifying a European art form.</p>

                <p>Yet, the young cats are the spiritual children of the old cats, and if the old cats don't like what the young cats do they really can blame no one but themselves, and I sincerely believe this to be true. It's comparable to the careless, immoral parents of today who do anything they care to, then refer to their children as "juvenile delinquents" when they do the things their parents do. The father is supposed to guide the child, but some of the old cats cut up pretty wild. Okay, so the only places where they could play the music was in joints where whiskey was sold by the cup, but did the old cats have to try their best to drink it all up? If a man is alotted 70 years in the Bible before he draws his last breath, how come so many older cats used to drink themselves to death? Just what is the difference between an old cat who takes a drink wherever and whenever he can grab it and the young cat with a heroin habit? Everything's faster these days, and heroin's quicker than liquor. Both seem, to me, a crime. Perhaps the difference is one of time.</p>

                <p>Still, I agree with Freddie that the average old cat is more musical and mellow than the average young fellow. At least in the old days the only experts were the musicians alone. Nowadays "critics" are crawling out of the woodwork and many of them have become widely known. And the service these "critics" have rendered to the art form they pretend to criticize is that they have cut it up more ways than two boardinghouse pies. Just what does the term "progressive" mean? Does it mean Stan Kenton playing atonally and dissonantly loud enough to draw a crowd, then, when everybody got hip to what was goin' on in his head, quittin' the scene declaring, "Jazz is dead"? But he met his Waterloo and time was his Wellington. Long live Duke Ellington!</p>

                <p>And what about the young cat who is advised by critics that he should attend schools to learn where he's at? There's an old saying: "If you don't like it, you can lump it," but to me it's downright silly of a young cat to walk past Louis' and Dizzy's and Bobby Hackett's house on his way to learn how to play the trumpet, or to pass Coleman Hawkins with his axe on his way to learn how to play sax. When it comes to this music we unfortunately call jazz, these men and others are the only schools, and students of this music who learn in any other are fools.</p>

                <p>However, blanket condemnations of "modernists" are dangerous, 'cause you might overlook the contributions of the cats who have attained high position because they have carried forward an old and honorable tradition. I refer, in the main, to Miles Davis, Horace Silver and John Coltrane. About Miles we need not waste word. He is out of Diz via Bird. His playing sometimes attains a poignancy that moves one to tears. He is the most individual trumpet stylist in years. One could not refute this if he tried. It cannot be denied.</p>

                <div style="margin: 20px 0;">
                    <img src="images/issue1/item2/jazz4.jpg" alt="Jazz illustration" style="width: 100%; display: block;">
                </div>

                <p>Less well-known is the contribution of Horace Silver, whose groups have always created a sensation and who is the Duke Ellington of this generation, since it is wellknown that virtually all the compositions his groups perform are his own. The sound Horace created with the original Jazz Messengers was so down that both Horace and Art Blakey work successfully using what is basically the same sound.</p>

                <p>About John Coltrane let me make myself clear. Like him or not, he is playing faster than most of us can hear. I have a theory, and some may call me a fool, but I think that inept and unartistic imitators trying to play like 'Trane started the whole avant-garde school.</p>

                <p>So, let's keep the best of the new ways and put it with the warmth and feeling of the old days and have a ball, 'cause I'd rather have bad music than no music at all.</p>

                <div class="section-divider">
                    <p style="font-size: 0.85em; text-transform: uppercase; letter-spacing: 0.5px;"><strong>JON HENDRICKS:</strong> Singer, drummer, shortstory writer and poet, Jon Hendricks is one of the top jazz lyricists. Everything he writes (including this article) has a strong jazz beat—or as Jon says, "Take a little time and you'll find a little rhyme." As middleman in the trios of Lambert, Hendricks & Ross and Lambert, Hendricks & Pavan, he became sort of the James Joyce of Jive.</p>
                </div>
            </div>`,
            size: 'large'
        },
        {
            id: 'jazz-israels',
            name: 'Chuck Israels',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 720, height: 900 },
            content: `<div class="panel-text" style="font-size: 0.92em; line-height: 1.65;">
                <h2 style="font-size: 1.4em; font-weight: normal; font-style: italic; margin-bottom: 20px;">Just what is this thing called jazz?<br>Note by note,<br>Chuck Israels takes it apart</h2>

                <div class="images-grid-2x2" style="margin: 0 0 20px 0;">
                    <figure>
                        <img src="images/issue1/item2/jazz5.1.jpg" alt="Louis Armstrong">
                        <figcaption><strong>LOUIS ARMSTRONG</strong></figcaption>
                    </figure>
                    <figure>
                        <img src="images/issue1/item2/jazz5.2.jpg" alt="Jack Teagarden">
                        <figcaption><strong>JACK TEAGARDEN</strong></figcaption>
                    </figure>
                    <figure>
                        <img src="images/issue1/item2/jazz5.3.jpg" alt="Barney Bigard">
                        <figcaption><strong>BARNEY BIGARD</strong></figcaption>
                    </figure>
                    <figure>
                        <img src="images/issue1/item2/jazz5.4.jpg" alt="Dizzy Gillespie">
                        <figcaption><strong>DIZZY GILLESPIE</strong></figcaption>
                    </figure>
                </div>

                <p>Freddie Fisher and Jon Hendricks have attempted some definition of what is apparently a confusing word. Mr. Fisher tries an etymological analysis of the word "jazz" and Mr. Hendricks tries to pin things down by some history and naming of names. Here is the most concise working definition of the word "jazz" that I can come up with (it is far from the most complete):</p>

                <p>Jazz is a method of making music. It is a method which produces a music with a characteristic highly syncopated rhythmic feeling. It usually has room for improvisation within the framework of the harmonic structure of the piece as laid down by the bass, piano, and/or guitar, which, together, provide a kind of contemporary basso-continuo foundation for the music.</p>

                <p>While this may seem to be a broad definition, at least it excludes what is not jazz. Anything contained within the boundaries of this description is jazz of one sort or another. This definition excludes evaluations. It does not tell you whether the music is good or bad.</p>

                <p>Dixieland and progressive jazz both fall within this definition, along with all the other myriad kinds of jazz music. Discussions of these particular musical differences are questions of style.</p>

                <p>The characteristics of any good music fall into two general categories: those which convey emotional qualities, and those which convey a sense of form, giving the emotional content a shape to ride on and helping to make the feelings understandable to someone besides the person who is playing.</p>

                <p>The most important thing about the emotional qualities is that they must be there. The artist must be in intimate contact with those spontaneous elements of his personality in order to give a creative and meaningful performance.</p>

                <div class="images-grid-2x2" style="margin: 20px 0;">
                    <figure>
                        <img src="images/issue1/item2/jazz6.1.jpg" alt="Clifford Brown">
                        <figcaption><strong>CLIFFORD BROWN</strong></figcaption>
                    </figure>
                    <figure>
                        <img src="images/issue1/item2/jazz6.2.jpg" alt="Stan Getz">
                        <figcaption><strong>STAN GETZ</strong></figcaption>
                    </figure>
                    <figure>
                        <img src="images/issue1/item2/jazz6.3.jpg" alt="Duke Ellington">
                        <figcaption><strong>DUKE ELLINGTON</strong></figcaption>
                    </figure>
                    <figure>
                        <img src="images/issue1/item2/jazz6.4.jpg" alt="Bill Evans">
                        <figcaption><strong>BILL EVANS</strong></figcaption>
                    </figure>
                </div>

                <p>The formal elements of music are the structure through which the artist makes his feelings understandable to other people. Form is not always necessary for expression. There is a great range of human feeling that can be expressed without language or any kind of intellectual knowledge.</p>

                <p>In the end, it is not the color of the socks that Lester Young wore at some historic record date, or the personal habits and problems of some troubled musicians, or the eccentric and sometimes anti-social behavior of one or another group of musicians, that make jazz history. Those are the things which require no expense of energy on the part of the listener to understand.</p>

                <p>It is the artistic content of the music, which requires dedicated digging on the part of the listener, which remains to make a permanent impression on the music of the world.</p>

                <div class="section-divider">
                    <p style="font-size: 0.85em; text-transform: uppercase; letter-spacing: 0.5px;"><strong>CHUCK ISRAELS:</strong> Born into a musical family (his parents run the Indian Hill Music Workshop at Stockbridge, Mass.), Chuck studied cello, guitar, sang in choral and madrigal groups before switching to the bass. While getting his bachelor of music at Brandeis University, he started composing and playing with jazz groups. Among them: Billie Holiday, George Russell, J. J. Johnson, Benny Goodman, John Coltrane, Stan Getz. Now he's part of the Bill Evans trio, thinking of starting his own group.</p>
                </div>
            </div>`,
            size: 'large'
        },
        {
            id: 'jazz-record-link',
            name: 'Play the Record',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 400, height: 300 },
            content: `<div class="panel-text";">
                <h2 style="font-size: 1.4em; font-weight: normal; font-style: italic;">With whom do you agree?<br><a href="#" onclick="openItemByNumber(1, 3, event); return false;" style="color: var(--issue-accent, #9370DB);">Play our record</a> and see.<br>One side is Dixieland;<br>The other is wayoutland.</h2>
            </div>`,
            size: 'small'
        }
    ],
    '1-3': [
        {
            id: 'audio-1-track1',
            name: 'St. James Infirmary Blues',
            type: 'text',
            extension: 'txt',
            panelType: 'audio-panel',
            panelSize: { width: 300, height: 340 },
            panelTitle: { left: '♫ Audio', right: 'SIDE A' },
            content: `<div class="audio-panel">
<div class="audio-body">
<section class="audio-artist-section">
<div class="artist-header">
<div class="album-art-container">
<img src="https://ubu.com/aspen/aspen1/images/index1illo3.gif" alt="Vinyl Record" class="audio-album-art">
<div class="audio-vinyl-deco"></div>
</div>
<div class="artist-info">
<h2 class="artist-name">St. James Infirmary Blues</h2>
<p class="album-credits">Yank Lawson, trumpet; Clancy Hayes, vocals; Peanuts Hucko, clarinet; Lou Stein, piano; Lou McGarrity, bass; Morey Field, drums.</p>
</div>
</div>
<div class="track-list">
<div class="track-item" data-audio-url="https://www.ubu.com/media/sound/aspen/mp3/stJames.mp3" data-track-title="St. James Infirmary Blues" data-track-duration="6:10">
<div class="track-info">
<span class="track-title"><strong>St. James Infirmary Blues</strong></span>
<span class="track-subtitle">6:10</span>
</div>
<span class="track-play-icon">▶</span>
</div>
</div>
</section>
</div>
</div>`,
            size: 'medium'
        },
        {
            id: 'audio-1-track2',
            name: 'Israel (Bill Evans Trio)',
            type: 'text',
            extension: 'txt',
            panelType: 'audio-panel',
            panelSize: { width: 300, height: 340 },
            panelTitle: { left: '♫ Audio', right: 'SIDE B' },
            content: `<div class="audio-panel">
<div class="audio-body">
<section class="audio-artist-section">
<div class="artist-header">
<div class="album-art-container">
<img src="https://ubu.com/aspen/aspen1/images/index1illo3.gif" alt="Vinyl Record" class="audio-album-art">
<div class="audio-vinyl-deco"></div>
</div>
<div class="artist-info">
<h2 class="artist-name">Bill Evans Trio</h2>
<p class="album-title"><strong>Israel</strong></p>
<p class="album-credits">Bill Evans, piano; Chuck Israels, bass; Larry Bunker, drums.<br>Originally released on "Bill Evans Trio '65" (Verve 8613).</p>
</div>
</div>
<div class="track-list">
<div class="track-item" data-audio-url="https://www.ubu.com/media/sound/aspen/mp3/israel.mp3" data-track-title="Israel" data-track-duration="4:47">
<div class="track-info">
<span class="track-title"><strong>Israel</strong></span>
<span class="track-subtitle">4:47</span>
</div>
<span class="track-play-icon">▶</span>
</div>
</div>
</section>
</div>
</div>`,
            size: 'medium'
        }
    ],
    '1-4': [
        {
            id: 'ski-roaming',
            name: 'Ski-Roaming',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 680, height: 850 },
            content: `<div class="panel-text">
                <h2>Ski Roaming</h2>
                <p class="byline">by Denis Higgins and John Henry Auran</p>
                <p class="byline"><em>Original format: 12-page booklet, 9 inches by 12 inches.</em></p>

                <img src="images/issue1/item4/skiRoaming1.gif" alt="Ski-Roaming title">

                <p class="lead">Ski-roaming, lift-shunning, mountain touring whatever you call it, it's the reviving sport.</p>

                <p>It's like hiking, only with skis on.</p>

                <p>Its appeal is to the dedicated purists, the anti-social swingers, the mavericks who eschew the companionship of the long string of bored enthusiasts at the bottom of the ski lift, to return to the mode of the fathers.</p>

                <p>We refer, of course, to that growing group of hardy primitives who seek in the unpeopled passes and icy highlands the isolation of the long-distance skier.</p>

                <p>Sure, they're perverse. Now that the ski entrepreneurs have spent millions manicuring the slopes and planting ski lifts up every available mountain, the crosscountry skier has decided he'd rather set a course of his own. And more often than not, the course is uphill, the conditions unpredictable.</p>

                <p>In a world where one expects to find an empty beer can on Everest, the sight of smooth and untrammeled stretches of shining snow is increasingly rare. It takes more effort and time to climb the heights and see what the pioneers saw, but there are few sights to equal it.</p>

                <p>There have been few refinements in the sport since the 1880's when crosscountry skiing was Aspen's sole method of transportation at times. Those were the days when a man skied the 70 miles from Aspen to Leadville in one day, setting a record that still stands. And the days when the transplanted Norwegian and Swedish miners of the Little Annie Mine exchanged picks for poles and skied in the basin after work just for the sport and the hell of it.</p>

                <img src="images/issue1/item4/skiRoaming2.jpg" alt="Cross-country skiing">

                <p>Modern times have brought a few innovations to ease some of the drudgery out of it. Mechanical transports will get the cross-countryman away from the people and up to the high country. Instead of doing a pioneer-style herringbone up to the starting point, today's adventurer has the choice of helicopters, snowcats, jeeps, and even teams of yapping and authentic Huskies. But the hardy connoisseur still prefers to pack in on snowshoes, skis strapped to back, relishing the slow trudge to the highlands.</p>

                <p>The cross-country haul is not for the habitue of the boutique. The equipment must be simple, rugged, and lightweight. Oxygen is energy, and there just isn't that much oxygen up there.</p>

                <p>Part of the beauty of lift-shunning is that fashions don't count. Nobody cares if you're wearing an army parka or a belted anorak, so long as it's light and warm enough to keep you moving. In fact, the touring buffs, shun sartorial competition, and late in the season, it's not uncommon to see skiers scraping across a high meadow in various stages of déshabillé as they shed their clothes in the high noon of the spring sun.</p>

                <p>The few skiers you do meet on a crosscountry traverse usually are of five different breeds:</p>

                <p>There is the <strong>cross-country racer</strong>. A grim and serious type whose skiing life is dedicated to lopping off a few seconds from his previous time over such forbidding distances as 15, 30, 50 kilometers. He is occasionally seen in Aspen, seemingly defying all natural laws by going against the stream of traffic on Aspen Mountain.</p>

                <p>Then there are the <strong>tourers</strong>, the philosophers of the ski-trail, poured in the mold of John Muir. Somebody has said, when you ride up a mountain on a lift you think, isn't it pretty and promptly forget it. But a tourer never forgets. He has been on and in the mountain, not over it; he has rattled over the rocks and rested under the trees. He never forgets.</p>

                <p>To him each mountain is a different skiing world, and his "must" equipment is a sleeping bag and rucksack of supplies so he can do without the conveniences of civilization for days on end.</p>

                <p>To the tourer, nature is the cake. The fast and short and occasional downhill run, the frosting.</p>

                <p>Then the <strong>powder hound</strong>. He doesn't care about the scenery or the physical challenge of the cross-country run. What he wants is snow virginal, freshly fallen, untouched by man and preferably untracked by so much as a rabbit. Give the powder hound a long, sloping meadow of this and he will herringbone up Little Annie Basin backwards to get to it.</p>

                <p>Then there's the <strong>ski-nut</strong>. The fanatic. A combination of all three preceding types. He loves the cold, the danger of a lonely cross-country run with all its stumps, crevasses and hidden rocks. He revels in the scenic beauty of the high country, particularly when he can view it moving at high speed down deep powder. The ski-nut is easily distinguished from his fellow nonlift skiers by the sheer tonnage of equipment he owns and his frequent references to his "rock skis."</p>

                <img src="images/issue1/item4/skiRoaming3.jpg" alt="Deep powder skiing">

                <p>Then there are <strong>the rest of us</strong>, the bumbling sometime skiers, who can't handle crust, soggy snow. or even deep powder who are absolutely exhausted after five minutes of uphill trudging let alone five miles of it but who can't resist the challenge of a trip to the roof of the world. The scenic beauty, the satisfaction of being self-sustaining in diffcult country, the adventure, and the physical effort involved, all combine to make ski-roaming irresistible to us and suddenly we find ourselves babbling about this, "the purest form of skiing."</p>

                <p>One of us should be included on every touring party. We become the court jester, provide the comic relief that turns even the grim moments into slapstick. And as we pant to a halt, we give all the stalwarts an excuse to stop and surreptitiously catch their own breath. And probably we love it more than any of the others.</p>

                <p>The ski-nut is virtually a year-round phenomenon at Aspen, for the determined ones can almost always find a spot on which to exercise their skis "in the back of Aspen." When the snow corns up in midApril just about when the lifts close until early June or July, you can spot jeep parties of them bumping their way up Ashcroft road to the snowline, then working their way on skis to the snowfields of their choice.</p>

                <p>The tourers are there in full force too, adventuring into Montezuma and Pearl Basins, Mt. Hayden, into the Snowmass Wilderness and Taylor Pass, over to Cooper, Star and Italian Basins, bedding down at night in the Tagert and Lindley Memorial Huts or Stuart Mace's chalet which serves as his Huskie trip headquarters.</p>

                <p>Summer playground for the ski-nut is vast and rugged Montezuma Basin. Those prepared for a jouncy jeep trip can ski there in the July sun on a snowfield "big enough for a good slalom run." The ski-nut makes his winter debut at Independence Pass. Closed throughout the winter, it is the place to go before the lifts open and after they close. Come October, as many as a hundred skiers from as far away as California somehow know when a cap of snow appears on the pass. Almost as if by magic, cars prickly with skis find their way to the 12,000-foot level and slalom poles spring up on a small snowfield to the west of the pass.</p>

                <p>In spring, as the snowplows work their way to the top, they are followed by a small army of skiers, intent on getting in a few more runs on deep, but somewhat soggy snow with a minimum of climbing.</p>

                <p>But whatever the type, and wherever the snowfield, the non-lift skier enjoys a sport that has as much in common to the clean shaven mountain variety of skiing as motor-boating to sailing. Long-distance, crosscountry skiing can be dangerous and exhausting and not much downhill. Gravity is the enemy, not the skier's friend. But ask a tourer of a powder hound or a ski-nut coming dead tired off the trail, and he'll tell you that's just the way he wants it.</p>

                <img src="images/issue1/item4/skiRoaming4.jpg" alt="Mountain touring">

                <figcaption>For the ultimate ease in lift-shunning, Snowmass skiers board ten-passenger snowcats which lumber up the mountains like some red monster left over from the Ice Age.</figcaption>

                <figcaption>With the whole world spread out below, you start down, carving your own trail through deep powder, soft as a featherbed to fall in and just as hard to get out of.</figcaption>

                <figcaption>Once you've gotten past the first frightened, floundering moments of off-trail, deep-powder skiing, it's the nearest thing to flying.</figcaption>
            </div>`,
            size: 'large'
        }
    ],
    '1-5': [
        {
            id: 'sanctuary',
            name: 'The Benedict House',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 680, height: 900 },
            content: `<div class="panel-text">
                <h2>The Benedict House</h2>
                <p class="byline">by Peggy Clifford</p>
                <p class="byline"><em>Original format: 14-page booklet, 9 inches by 12 inches, fold-out cover. Photo credit: Ferenc Berko.</em></p>

                <img src="images/issue1/item5/sanctuary1.jpg" alt="The Benedict House exterior">

                <p>An elk grazing peacefully on the sod roof at Stillwater Ranch one morning was a bit of a shock—but it also was indisputable testimony that the architect had proven his theory: "Good architecture can only complement nature and need not destroy it."</p>

                <p>The house admirably lives up to the challenge, possibly because it was designed by the architect strictly for himself and his family. It's the home of Fredric and Fabienne Benedict, their four children, and a profusion of pets—a magnificent Belgian sheepdog, a comical Great Pyrenees, ten ducks, four finches, a peacock, two kittens, four horses, and a pony.</p>

                <p>A conservationist concerned about the destruction of the natural landscape by haphazard urban sprawl, Benedict planned his house to intrude as little as possible on the beauty of the site—an aspen-covered knoll sloping down to a trout stream, deep in a 150-acre oasis just outside Aspen's town line. Rimmed by the surging Roaring Fork River, it has rolling meadows punctuated by thick stands of aspen trees, a small lake, and mountains on every horizon. It's an incredibly beautiful natural setting for a uniquely natural house.</p>

                <img src="images/issue1/item5/sanctuary2.png" alt="The grass and clover roof">
                <p class="caption">The grass and clover roof—green and luxuriant in summer, white as a snowbank in winter—glistens in the sun as the family sets out for a ride, by carriage or by sleigh, depending on the season.</p>

                <p>Low and lean-lined, the house settles totally into the landscape. The sod roof—equipped with its own sprinkler system which fills the air with watery rainbows—literally extends the natural ground cover. In places, the roof actually joins the hillside to create an organic unity which Frank Lloyd Wright, Benedict's mentor, would approve. The rambling floor plan conforms so completely to the contour of the site that there is no one spot from which the entire house can be seen.</p>

                <p>To further unify the house with the land, a waterfall pours off the roof into a rock-ringed pool. The water then flows in a stone trough around the house—a sophisticated irrigation ditch which cools the air in summer, waters the gardens, and ultimately irrigates the horse pasture.</p>

                <p>Nature is at home inside, too, in a two-story conservatory with a glass roof, stone walls, and a capricious fountain. The Benedicts are gardening enthusiasts who have risen to the greenthumb challenge of a short growing season at an 8,000-foot altitude. Thus, the tropical garden is an essential part of the house, sunk into the ground on the theory that the heat absorbed from the winter sun by day helps carry the load at night.</p>

                <p>It is lush and green year-round and, depending on the strange calendar of the plants, filled at times with incredible color. More than 50 kinds of flowers flourish there—camellias, jasmine, bougainvillea, orchids, angel's trumpet, passion flowers, orange trees. On one side, a deck is suspended above the foliage, like a child's tree house in a strange and beautiful wonderland.</p>

                <img src="images/issue1/item5/sanctuary3.jpg" alt="Aspen trees on deck">
                <p class="caption">Aspen trees sprout through the floor, the rugged peaks of Independence Pass loom in the distance beyond the airy deck.</p>

                <img src="images/issue1/item5/sanctuary4.jpg" alt="The peacock">
                <p class="caption">The Benedict's peacock gazes imperiously at his realm.</p>

                <p>Beyond the upper story of the conservatory is an outside deck with aspen trees sprouting through the floor. It provides a awesome view of the river and the rugged natural sculptures of Independence Pass, and gives one the sense of sailing up the Rockies. This is the view from the living-dining room also, and is all the more dramatic because it is not seen as you approach the house, but is revealed only after you are inside.</p>

                <p>The house is planned for such visual surprises. The ranch road winds through shimmering aspen groves and then, unexpectedly, there is the house. The front door, at the end of a short tunnel-like hall through the ground, opens into the opulence of the conservatory bursting with flowers; stone steps lead you through this lushness into a cozy, comfortable living area where the river view is suddenly revealed. When approaching from the rear entry—which is more frequently used, in good country tradition—you arrive at a parking court which is set into the ground to give a sense of shelter and to screen the river view until you are in the house.</p>

                <p>The living, dining and kitchen areas overlook the conservatory and are designed as one large room, reminiscent of a country kitchen. Although as functional as a can-opener, the kitchen is almost an ornament. The refrigerator is hidden behind a wooden wall and a waist-high brick wall wraps around the stove. Cupboards and decks are mellow wood.</p>

                <p>Most of the walls and lodge pole ceilings are painted white. Other walls and fireplaces are natural stone found on the site. Floors are brick. Color and contrast are provided by the vivid reds and pinks in the upholstery and the objects d'art which are everywhere, ranging from baroque carvings to pre-Columbia pottery to antique kitchen utensils. There are, in fact, many more "things" than pictures hanging on the walls. Victorian doors, collected in the area by the Benedicts, with colored glass panels and ornate carving, add a sense of irony.</p>

                <p>Much of the furniture is primitive early 18th century, some of which was found in Europe by Mrs. Benedict. When they were married, Benedict had no interest in antiques, while Mrs. Benedict was a seasoned aficionada. Now he says that he has been "educated" by his wife and has a tremendous "appreciation and respect" for old things. Believing one can happily blend the old and the new, he often uses old glass and railings in utterly contemporary buildings.</p>

                <img src="images/issue1/item5/sanctuary5.png" alt="Sun and moon faces">
                <p class="caption caption-narrow">These beautiful round wooden faces of the moon and the sun were found in France by Mrs. Benedict's mother, poetess Mina Loy.</p>

                <p>The children's wing—with large playroom, small kitchen, bathroom, and two bedrooms—is organized, neat, and practically arranged to survive the tumult of four children, their friends and pets. Here, the housekeeper and younger children sleep. Originally, the Benedicts planned to have all the children sleep in the wing, but this "sensible" plan was abandoned when they found it terribly lonely in the main wing by themselves.</p>

                <p>With Aspen's long snow of a winter, the wide roof overhangs not only provide a visually pleasing sense of shelter, but also give protection against snow and rain in moving from one area to another. In the dead of winter, you can feed the peacock in bedroom slippers. In summer, the wide overhangs serve as an umbrella to keep the house cool.</p>

                <p>Long before he began designing his house, Benedict had decided to use a sod roof because he felt it would make the "most organic kind of house." As it was his own house, he was free to try a number of other experiments. Several enabled him to use a variety of materials native to the Aspen area which were not only appropriate and pleasing to the eye, but practical in this climate.</p>

                <p>A "prefabricated" system was developed, using relatively inexpensive solid timbers of native Engleman spruce for the outside walls—planed on the inside, rough-sawn on the outside. Spruce mullions, jambs, and sills were milled to fit into the walls. The result: a house of surprisingly few component parts, a house in the tradition of the log cabin, but done in a modern way. The exterior is unfinished and slowly weathering to the rich brown characteristic of high mountains.</p>

                <p>A second experiment proved that inexpensive, native materials could be combined to make a striking, handsome house, while the money saved on materials could be invested in highly skilled carpenters and masons. Pine poles for the ceiling were picked up free from a ski trail being cleared. Granite stone for the walls came from the building site itself during excavation. Bricks for the floor came out of an abandoned mine. Spruce timber for walls, window and door frames, and trim was bought from a small local mill at $70 per 1,000 feet. The house was built by the best masons and carpenters Benedict could find. The result was a beautiful and original house which has become a landmark in its own time.</p>

                <img src="images/issue1/item5/sanctuary6.jpg" alt="Interior deck">
                <p class="caption">Interior deck seems suspended above the conservatory foliage like a tree house. Bright pinks and purples of the upholstery echo brilliant colors of the flowers.</p>

                <p>The house is no more unique than its owners. One of Aspen's first modern pioneers, Fritz Benedict is a tall, handsome, agile man with a modest voice, a relaxed manner, and a quiet singlemindedness. A native of Medford, Wisconsin, he first came across the remote little town of Aspen during World War II when he was stationed at nearby Camp Hale with the famed 10th Mountain Division. While serving with the division in Italy he kept thinking about Aspen and when he returned to this country in 1945, he sped straight back to Aspen and sold his car to make a deposit on a 1,000-acre ranch on Red Mountain, north of town. In those days, there was only one other house, an empty relic from the mining heyday, on the mountain. A rough trail wound down to town.</p>

                <p>His first years in Aspen were colorful and chaotic. He had studied architecture with Wright for three years before the war, but in 1946 there was little work for an architect in Aspen, so he tried a variety of vocations. He ran a dudeless dude ranch. He raised pigs. One summer Richard Dyer-Bennett took over the ranch for his music school which climaxed its season in comic disaster when the ill-fed pigs attacked the students. In 1948, Benedict sold the first piece of his ranch and designed and built a house for the new owners. That was the beginning of the development of Red Mountain, which has since become Aspen's most prestigious residential area.</p>

                <p>Since then, Benedict as much as anyone, has shaped the look of contemporary Aspen. His mark is everywhere—in the twentyfive lodges and business buildings he has designed; the five residential areas he's developed; the Aspen Meadows and Seminar Building on which he collaborated with Herbert Bayer, a Bauhaus leader; the new campus for the Aspen Music School. Nobody knows how many houses he's designed. A member of Aspen's zoning boards for years, he has helped develop a stringent code which, among other things, has barred neon signs and billboards.</p>

                <p>As interested in conservation and planning as in architecture, he is an exponent of the new concepts of density zoning. In this approach to land use, buildings are arranged compactly in certain areas, while meadowlands, stream banks and the like are dedicated to non-use. Thus, urban sprawl is minimized and beautiful natural areas are preserved for the enjoyment of everyone.</p>

                <p>"The entire country has an increasingly metropolitan character," Benedict notes. "There is no longer any definition between city and country. Urban sprawl is spreading everywhere in the U.S., while in Europe, the towns and villages are compactly arranged and the country remains green and unscarred. I have become much more interested in designing villages than individual houses or buildings."</p>

                <p>At one time, Frank Lloyd Wright designed a mythical city Broadacre City—in which every resident had a minimum of one acre of property. Actually, many visionaries dreamed at one point of lots of land for each family to enjoy exclusively. While admiring their aims, Benedict feels this concept is no longer possible since it "uses up land too fast."</p>

                <p>He believes that the same end—air and green space for all—can be much more completely achieved with cluster planning. "It doesn't matter that your neighbor is 25 feet away, if you can look out on a vast rolling meadow," Benedict says. "We have to stop wasting land. We have to preserve the countryside."</p>

                <img src="images/issue1/item5/sanctuary7.jpg" alt="Waterfall and ducks">
                <p class="caption">A man-made waterfall cascades off the roof into a pond where ducks conspire.</p>

                <p>At the moment, Benedict, in collaboration with Edward Beall, director of planning for the Janss Corporation, is busy planning and designing the first of eight villages in the gigantic Snowmass-at-Aspen area. Eight miles west of Aspen, encompassing 3,300 acres of private land and 6,200 acres of National Forest land, Snowmass is being developed carefully and thoughtfully to intrude as little as possible on the landscape. "We're not trying to devour the land at Snowmass, but to use it intelligently," Benedict says, pointing out that the first village will cover only about eight acres although it will accommodate about 600 people in 15 different hotels. There will be underground parking and only pedestrian traffic in the streets.</p>

                <p>Each building will have a look and flavor of its own, but all will harmonize with each other. "Harmony without monotony," Benedict says, "is my idea of what architecture should be... harmony with the natural surroundings, harmony with the adjacent buildings, harmony within itself."</p>

                <p>The buildings will be of pre-stressed concrete, but Benedict is trying to avoid a boxy, cubistic look. "We are working for a pleasing play of volumes. We plan to have the buildings pyramid toward the center of the cluster to avoid a squared-off urban look. We will use lots of wood on the exteriors for a warm, rural look."</p>

                <p>Denying that he has consciously aimed at developing a Rocky Mountain style of architecture, he admits his preference for warm, textured materials in this cold climate, and feels he can avoid the normal "industrial, antiseptic look" of concrete by texturing it and by artfully arranging the masses in an organic way.</p>

                <p>If Benedict is excited about Snowmass and the opportunity for proving his theories about intelligent land use, he is also enthusiastic about another project, called Roaring Fork Inventory, in which he's involved along with Robert W. Craig, a former Institute official and Woody Creek rancher, and Jack Snobble, of the Colorado Rocky Mountain School at Carbondale. In conjunction with state and federal agencies, they are cataloging the resources of the Roaring Fork, Crystal, and Frying Pan River drainage systems and planning ways to save these unusual natural resources from misuse and destruction.</p>

                <img src="images/issue1/item5/sanctuary8.jpg" alt="Vegetable garden">
                <p class="caption">The peacock shares a French-inspired vegetable garden with the ducks.</p>

                <img src="images/issue1/item5/sanctuary9.jpg" alt="Front deck and conservatory">
                <p class="caption">Deck and conservatory are all the approaching visitor sees from the front.</p>

                <p>As Benedict put it, "When a highway department decides to build a highway, they just proceed with their plans without consulting anyone. This often leads to ugly scars on the' landscape. We feel that everyone—residents, state and federal agencies—must work together to save the countryside."</p>

                <p>1948 marked the beginning of Benedict's architectural impact on Aspen; it was also the year Fabienne Lloyd came to Aspen to visit her sister and brother-in-law, Joella and Herbert Bayer.</p>

                <p>Born in Paris, she was the daughter of Mina Loy, celebrated poetess of the twenties, and Arthur Cravan, proto-Dadaist and nephew of Oscar Wilde. Her father once boxed four rounds with heavyweight champion Jack Johnson as a Dadaist experiment and had big posters printed announcing the event. Mrs. Benedict has the same puckish enthusiasm for the original and unusual. Fond of intricate practical jokes, aimed principally at deflating the pompous and pretentious, she is totally irreverent one minute and deadly serious the next. Even her friends have trouble separating the serious from the surreal.</p>

                <p>In Paris, by the time she was 14, she had sold a painting to the Queen of England. Three years later, she was studying at the Art Students League and the Parsons School of Design in New York, developing into a free-lance designer, specializing in packaging and jewelry. Talented and precocious and still in her teens, she could count among her customers Helena Rubinstein, Lucius Beebe, Shirley Temple, Eddy Duchin, Rosalind Russell.</p>

                <p>She and Benedict were married in March, 1949, and lived in the brick Victorian house on his ranch until 1952 when they moved into the Bowman Block, a ramshackle building which Benedict was restoring. He still maintains his office there, with a staff of 12, including Mrs. Benedict who describes her office role as "pottering about, feeling martyred and indispensable."</p>

                <p>In contrast to her husband who is a mountain climber and expert skier with many trophies, Mrs. Benedict is disinterested in most sports. She keeps trying skiing... and giving it up forever. But she enjoys horseback riding with her family. She plainly loves the land, works hard in her gardens and conservatory, and devotes much time to her children and the animals. The stable wing of the house was built because the Benedicts planned to breed horses. However, they found it much too time-consuming and reluctantly gave the project up.</p>

                <p>The four children—Charlotte, 14, Emilie, 13, Jessie, 9, and Nicolas, 3—are active and enthusiastic, like their parents. Emilie enjoys the concerts at the Aspen Music Festival, likes to cook, and when asked about hobbies, said thoughtfully, "Well, I loved children." Charlotte is the best rider and most interested in the outdoors. Jessie's great interest is dancing, and already is described as "the world's greatest living dancer" by her mother. Nicolas is interested and into everything. The older girls embroider beautifully, make beaded flowers, and paint rocks in fanciful designs. They all have a curious old-fashioned elegance and impeccable manners.</p>

                <p>With their pond, the river, their horses and plenty of space to roam around in, the Benedicts lead an independent and selfsustained life. The ranch is lovely and serene. The house is original and distinguished. The people are aristocrats in the best sense of the word—attuned to the world, private, possessing style, wit, intelligence, and imagination—sharing their delights with each other and their talents with the community. The atmosphere is comfortable yet cosmopolitan, relaxed yet exhilerating. Indeed, here are the ingredients of the beautiful life. One envies the peacock.</p>

                <img src="images/issue1/item5/sanctuary10.jpg" alt="Finches">
                <p class="caption">Brightly colored finches dart about their cage outside the kitchen window.</p>

                <img src="images/issue1/item5/sanctuary11.jpg" alt="Ranch view">

                <hr>

                <h3 class="centered">A BENEDICT BUFFET:</h3>
                <p class="centered subtitle">The beautiful meal in one soup.</p>

                <p>Although one of the best cooks in Aspen, Fabie Benedict maintains she hates to cook and her idea of a perfect party is an alfresco luncheon on the terrace. However, a wintry Benedict menu is apt to be this one, cooked entirely the day ahead so the hostess can swoop home from a horseback expedition, the office or whatever and serve supper for twelve—and scarcely enter the kitchen. Mrs. Benedict rarely serves canapes because they "spoil appetites for the real repast."</p>

                <p class="centered"><strong>Pot-au-feu Aspen</strong><br>French bread with marrow butter<br>Horseradish sauce<br>Tossed green salad<br>Fruit, cheese, crackers<br>Red Burgundy wine</p>

                <p>The kitchen is deserted. The guests are in the conservatory. The hostess doesn't stir from the cocktail conversation. The beautiful soup is in the pot. Pot-au-feu isn't quite that easy but looks it.</p>

                <p>Prepare the day before in five hours time. An hour before serving, put back on stove to heat. Keep piping hot until ready to serve. The steaming broth ladled from a tureen. The meat sliced, chicken in pieces with the vegetables on a great platter. Have everything hot, hot. Platter, plates, et al. With it, a creamed horseradish sauce.</p>

                <p>To complete the meal, fill the bread basket with crisp hot French or Italian bread, spread inside with marrow butter. A beautiful French mixed green salad. Loose and full with fine tarragon wine vinegar, real French olive oil, coarse salt, and ground fresh pepper, fresh herbs hopefully. Bring on tough Finnish crackers and English water crackers with a dessert cheese, like Danica or a good goat cheese, and fresh fruit. Pears, apples, grapes. A superb red Burgundy wine flowing right through to the end. What more.</p>

                <br>
                <br>
                <h4>POT-AU-FEU ASPEN</h4>
                <p><em>(For 12 hungry people—or adjust the recipe to fit the crowd.)</em></p>

                <p>Into the pot, a huge covered kettle, iron or heavy ware, go:</p>
                <ul>
                    <li>1 T. coarse salt, sprinkled over</li>
                    <li>1 knuckle of veal, sawed in pieces</li>
                    <li>8 marrow bones, 2-3 inches long, tied up in a cheesecloth</li>
                    <li>6 lb. rump beef. Solid meat. No bones. No fat. Tied to hold shape.</li>
                </ul>

                <p>And these soup vegetables cut up:</p>
                <ul>
                    <li>4 carrots</li>
                    <li>Several stalks of celery</li>
                    <li>4 white onions peeled, whole, stuck with a whole clove</li>
                    <li>2 leeks, if available</li>
                </ul>

                <p>With a bouquet of herbs, tied in cheesecloth, made up of:</p>
                <ul>
                    <li>8 peppercorns</li>
                    <li>4 garlic cloves</li>
                    <li>4 bay leaves</li>
                    <li>A handful of fresh parsley</li>
                </ul>

                <p>Pour over it all:</p>
                <ul>
                    <li>3 cans of beef bouillon</li>
                    <li>4 cans of clear chicken broth</li>
                    <li>Enough water to cover contents</li>
                </ul>

                <p>Bring slowly to a boil over medium heat. Stir occasionally, remove gray scum as it rises to the surface. Simmer covered for 2 full hours. If you are making marrow butter (see recipe at end), scoop the marrow out of the bones after pot has simmered only 15 minutes, then return bones to pot.</p>

                <p>Then add: 1 plump stewing hen, 5-6 lb. whole, trussed</p>

                <p>Check for taste, add salt. Add more water as needed to keep the level up. Cover and simmer for 1-1/2 or 2 more hours, until meat and chicken are done.</p>

                <p>Remove meat, chicken. Discard veal and marrow bones, soup vegetables, bouquet of herbs, chicken skin (bones too, if you're feeling energetic). Put meat, chicken back in soup. Refrigerate.</p>

                <p>Prepare the following vegetables separately. For twelve, allowing 2 of each vegetable per person:</p>
                <ul>
                    <li>24 carrots, long and skinny, scraped and halved longwise (if parsnips are available, make it half carrots and half parsnips)</li>
                    <li>24 white onions, peeled, whole</li>
                    <li>24 leeks, green ends cut off halfway</li>
                </ul>

                <p>Cook all together briskly in a little salted water until tender. Don't overcook. Cool, refrigerate.</p>

                <p>On the day of the Pot-au-feu, remove the grease now solid on the top. Reheat slowly. Heat vegetables separately. Keep hot until ready to serve.</p>

                <h4>FRENCH BREAD WITH MARROW BUTTER</h4>
                <p>To make marrow butter for your hot French bread, scoop the marrow out of the bones after pot has simmered only 15 minutes, then return bones to pot. Work marrow into soft butter with grated shallots and spread between 1-1/2-inch slices of long French bread, (don't slice clear through). Wrap bread in foil, leaving the top exposed. Heat in 350-degree oven 'til hot (about 15 minutes).</p>

                <h4>HORSERADISH SAUCE</h4>
                <p>Into the double boiler cooking constantly go:</p>
                <ul>
                    <li>3 tbs. butter</li>
                    <li>3 tbs. flour</li>
                    <li>1 cup Pot-au-feu broth, hot</li>
                    <li>1/2 cup milk</li>
                </ul>
                <p>Melt butter, stir in flour until smooth. Then the broth, slowly, and milk. Stir onward. Cook covered for 20 minutes. Strain if not entirely smooth and set aside until just before serving.</p>
                <p>Reheat in double boiler and add: Salt, pepper, pinch of sugar, 1 cup bottled horseradish (few can detect it from the fresh)</p>
                <p>Serve hot. This sauce also is beautiful with fish. Just substitute fish stock for Pot-au-feu broth and proceed ahead.</p>

                <h4>TOSSED GREEN SALAD</h4>
                <p>The best salad is still the simple, classic French tossed salad, a combination of whatever greens are available that day—Boston, romaine or Bibb lettuce, watercress, young spinach, chicory, endive, even dandelion greens—with a dressing made of three parts olive oil to one part wine vinegar and/or lemon juice, coarse salt, and freshly ground pepper. Coarse salt has the advantage of not wilting the salad, since its coarse crystals do not dissolve on the leaves. A sprinkling of fresh chopped herbs—tarragon, chives, chervil, parsley, lemon balm—is preferred, but if the garden is bare, a pinch of curry or dry mustard added to the dressing will give zest. Serve after the Pot-au-feu to "refresh the palate."</p>
            </div>`,
            size: 'large'
        }
    ],
    '1-6': [
        {
            id: 'ptarmigan',
            name: 'The Ptarmigan',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 700, height: 900 },
            content: `<div class="panel-text">
                <h2>The White-Tailed Ptarmigan: The Hide-and-Seek Bird of the Timberline</h2>
                <p class="byline">by Timothy Thomas and Tony Gauba</p>
                <p class="byline"><em>Original format: 12-page booklet, 9 inches by 12 inches. Photo credits: O.S. Pettingill Jr., Allen Cruickshank from the National Audubon Society, Loey Ringquist, Bob Terrell.</em></p>

                <img src="images/issue1/item6/ptarmiganWhite.jpg" alt="White-tailed Ptarmigan in winter">

                <p>If you see one in the winter, and at 11,000 feet it's unlikely you will, you'll probably first perceive it as an ordered pattern of eyes, beak and claws, black against a white field, like sumi strokes on rice paper.</p>

                <p>It virtually vanishes into its snowbound habitat on the timberline. White on white: snow-white against snow, fog-white against winter fog and clouds as it flies in long, skipping glides like a flat stone scaled across water.</p>

                <p>In the spring as the snow melts, it disappears into another color scheme. One naturalist spent nine seasons searching for a nesting hen and never saw one, although he knew they were on the ground all about him, more earthlike than the earth. Mottled sepia and sienna blending into patches of white. Wyeth color.</p>

                <p>The white-tailed ptarmigan or "snow quail" as the miners used to call them. The hide-and-seek bird that has perfected the art of protective coloration. A species of grouse in habiting the barren high country, the vertebrae of the Rockies from northern New Mexico up through Aspen country to southern Alaska.</p>

                <p>You have to climb high to see it. In summer it lives in the peaks and ridges above the tree line, up to 14,000 feet. In winter it descends to the sheltered lower basins and timberline areas in search of food. In captivity, it dies.</p>

                <p>It's roughly the size of a pigeon—12 to 13 sleek inches from beak to tail—and in winter plumage it takes on the grace and beauty of Picasso's peace dove. It's the only ptarmigan (pronounced tar-muh-gun) found in the U.S., its white-tipped tail distinguishing it from the willow and rock ptarmigan of Canada, Alaska and Europe.</p>

                <p>The ptarmigan feels so secure in its camouflaged plumage, it is remarkably unafraid. It is commonplace for hunters to stand a few feet from a ptarmigan crouching silently on the rocky tundra and not see it. Hikers have almost stepped on it. Some call it "courageous." Some "foolish." Depends how you look at it.</p>

                <p>When approached, the ptarmigan usually crouches unmoving and close to the ground as long as the object of danger is moving. But let the pursuer stop, the bird tries to steal away, revealing itself to the gunsight or wolf jaws. This stealthful movement almost succeeds in combining action with rigidity of pose as with painful slowness one foot is advanced ahead of the other, sometimes as little as three steps to the minute. If the pursuer starts to move, the bird "freezes" again.</p>

                <img src="images/issue1/item6/ptarmiganColor.jpg" alt="Ptarmigan in summer plumage">

                <p>The miners claimed they used to kill them with sticks. However, if hunted persistently, the ptarmigan will soon become spooky and wild and depend more on hasty escape than on motionless camouflage.</p>

                <p>Nature provides protective coloration to many species but the ptarmigan seems to have developed a dual personality to capitalize on it. In mottled summer plumage, the ptarmigan will scurry fearfully across patches of snow, but when strutting indistinguishably among lichen-covered rock matching its plumage, the bird is tame and unperturbable. In winter white, its behavior is reversed. It avoids bare soil and rocks, and frantically runs over snowless patches as though realizing how vulnerable it is in its white plumage. But in snow, the ptarmigan feels so protected you almost have to touch it to make it move.</p>

                <p>In another remarkable adaptation to its alpine environment, the white-tail grows its own snowshoes. Its legs are feathered to the claws. Long, hairlike feathers enabling the bird to move quickly across soft, powdery snow without sinking in—like a water spider on a mill pond. In fact, the ptarmigan's plumed legs give the bird its scientific name: Lagopus—from the Greek Lagopous, or foot of the hare. The analogy becomes more striking in summer as the rocky terrain wears down the feathers, giving the claws the look and texture of a rabbit's foot on a key ring.</p>

                <img src="images/issue1/item6/ptarmigan3.jpg" alt="Ptarmigan landscape">
                <figcaption>For grandeur of outlook, ptarmigan-land is hard to equal, but it's a harsh environment where few birds can survive. The ptarmigan does it by matching its plumage to the seasons. It's a disappearing act so successful that many naturalists tell the same story: almost stepping on the bird—particularly a nesting hen—right while searching the ground for one.</figcaption>

                <img src="images/issue1/item6/ptarmigan4.jpg" alt="Ptarmigan camouflage">

                <p>A ground-dwelling bird, the white-tail is more agile on foot than in the air. If stalked from above, its tendency is to fly away from the trouble, but if approached from below, it will run uphill, like most mountain game, leaping nimbly from rock to rock, stopping frequently to check on its pursuer. The bird seems amazingly agile to a two-footed tracker who is soon gasping and weak-legged in the thin high-altitude air.</p>

                <p>After a short pursuit, he usually is happy to sit on a rock and admire the panorama of this ptarmigan paradise—long, sunny slopes of tundra, broken by alpine meadows patchworked with flowers, 40 or more varieties, all trimmed low by the constant winds. A few sorry conifers, stunted and twisted in their unequal struggle with the elements. Off on the horizon rises the jagged spine of the nation, the Continental Divide. Down below lies an alpine lake tucked in the fold of a mountain, and everywhere, a blissful silence broken only by wind voices. It's one of the most magnificent environments of any living creature—and one of the harshest. Here, few can survive.</p>

                <p>Bleak as is the world that high up, the ptarmigan manages to find a varied diet: grass seeds, insects, berries, small leaves and buds of the arctic willow, flower buds, even lichen. In winter, the choice narrows down to knotted buds and naked twigs of the willow.</p>

                <p>Probably because there are no trees in its highland habitat, the ptarmigan flies in a straight series of long, low glides, with no dodging or swerving. It seldom flies far, usually settling down within a couple hundred yards, perhaps aware that safety remains on the ground, since in flight it is as conspicuous as a low-flying blimp.</p>

                <p>Protection from weather is another matter. In the high country where the wind blows long and hard, the white-tailed ptarmigan has learned to nestle behind rocks, beak to the wind, protected by the insulation of its dense feathers as the wind slipstreams over its smooth body. In really bad weather it burrows into the snow, plummeting into the bank on the fly, like a snowball, thus leaving no telltale trail for a predator to follow. And predators it has many, from hawks to mountain lions. The game of life and death is never ending in the high country, with the weak ever hiding and the strong ever searching in the baffling ice-bound white.</p>

                <p>Its protective coloration is especially essential at nesting time, since it enables the whitetail to nest on the ground in an environment so barren it has scarcely a shrub for cover. The nest itself is a pathetic thing—a shallow saucer-like depression in loose, rocky soil, some five inches in diameter and an inch deep. It is lined with whatever is handy—grass stems, twigs and leaves, perhaps some feathers.</p>

                <p>The hen usually lays from four to ten beige eggs, brown-speckled, although as many as sixteen in a nest have been reported. The nesting hen develops a plucky, persistent disposition as she determinedly stays on her nest no matter what man and nature may devise. She lays her eggs from mid-June to mid-July so a late snowstorm frequently covers the nest. No matter, she gamely persists in incubating those eggs. One hen stoicly stayed on her nest for three days, although covered with 18 inches of snow, igloo fashion.</p>

                <p>The nesting hen displays similar fortitude even with two-footed intruders. One ornithologist reported a nesting hen so immovable he actually patted her on the head. Her only response was subdued clucking!</p>

                <p>A monogamous pair, the hen does all the incubating while the male remains protectively nearby, clucking and hooting so loudly he frequently gives the nest away. When the young hatch, the male helps feed and rear them, then goes his own way.</p>

                <p>For their part, the precocious chicks need little parental help. Clumsy, downy fluffs, they run in an hour and fly within two weeks of hatching; hence the old sourdough's tale that they fly with bits of eggshell clinging to them.</p>

                <p>Although it is virtually impossible to flush a hen from her nest, she develops a more bellicose personality after her brood hatches. Bob Terrell, wildlife conservation officer for the Aspen area, relates how extremely aggressive the hen can be. Furious females have knocked his glasses off by flying directly into his face. The cocks are combative, too, and a willow bush will fairly explode as a ptarmigan male flies out with a clattering racket of harsh notes and whir of wings to protect his family.</p>

                <p>Sometimes a ptarmigan, like other grouse, will "feign" a broken wing to distract attention from its brood. However, ethologists now suspect that this "broken wing decoy behavior" is not just a clever and gallant act, but results from confusion between a parental urge to stay with the offspring and an equally strong urge to escape by flying.</p>

                <p>Although no songbird, the ptarmigan is a talkative species with a variety of call notes ranging from the soft cluck of the brooding mother to the shrill crowing of the male. The female also cackles like a barnyard hen. When undisturbed, parent and young converse almost continually, with mother doing most of the talking.</p>

                <p>In May or June, courtship cackles are heard on every peak as the ptarmigan separate into pairs and the cycle begins again. Courtship antics lack the booming and strutting and fancy footwork of the other grouse—the male white-tail preferring simply to flap his wings pompously and cackle and puff up the brilliant comb which curves over each eye like a red eyebrow. The female acts merely bored by the proceedings.</p>

                <p>In September, with the smell of snow in the air, molting into winter white begins and the birds assemble in small flocks to spend the winter together.</p>

                <p>To the sharp-eyed Aspenite, a glimpse of the white-tailed ptarmigan in the fall provides a look into the future: If the ptarmigan takes on its pure white plumage early—a phenomenon occurring this fall and last—the Aspenite knows he's in for an early, long and hard winter. And as Aspenites will testify, last year at least the white-tailed ptarmigan wasn't wrong.</p>

                <img src="images/issue1/item6/ptarmigan5.jpg" alt="Ptarmigan in summer">
                <figcaption>Hey, what's going on here? A ptarmigan in summer plumage scurries fearfully across a snow field to reach some lichen-covered rocks which will match his patchwork plumage. Conversely, a winter ptarmigan, which has wandered below the snowline in search of food, looks about in alarm as though aware of how he is limelighted against the rocks.</figcaption>
                <img src="images/issue1/item6/ptarmigan6.jpg" alt="Ptarmigan in winter">
            </div>`,
            size: 'large'
        }
    ],
    '1-7': [
        {
            id: 'configurations-intro',
            name: 'Configurations',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 620, height: 700 },
            content: `<div class="panel-text">
                <h2>Configurations of the New&nbsp;World</h2>
                <p class="byline">13 excerpts from the 15th International Design Conference in Aspen</p>
                <p class="byline">June 20-25, 1965</p>

                <img src="images/issue1/item7/configurations1.jpg" alt="IDCA Conference">

                <p>The 15th International Design Conference in Aspen, held June 20-25, 1965, brought together designers, architects, philosophers, economists, and public servants to examine the contradictions of modern life. The theme, "Configurations of the New World," addressed the growing tension between technical capability and human values.</p>

                <p>Conference chairman George Nelson framed the challenge: "We live in a world of contradictions—between reality and fantasy, technique and content, between our heightened visual awareness and the ugliness of much that we have built."</p>

                <p>The speakers approached these contradictions from diverse perspectives. Sociologists examined population pressures; economists questioned the meaning of work in an age of automation; theologians explored the place of imagination in mass society; architects debated whether buildings should adapt to nature or transform it.</p>

                <p>What emerged was not consensus but dialogue—a recognition that the configurations of the new world would be shaped by choices not yet made, by a generation that would have to decide whether technical progress would serve human ends or overwhelm them.</p>

                <p><em>The following excerpts preserve key passages from each presentation, offering a window into the intellectual ferment of a pivotal moment in design thinking.</em></p>

                <br>
                <br>
                <h4 style="font-weight: bold;">Featured Speakers:</h4>
                <ul>
                    <li>Philip M. Hauser — Sociology, University of Chicago</li>
                    <li>Robert G.W. Theobald — British Socio-Economist</li>
                    <li>Rev. William F. Lynch, S.J. — Theologian, St. Peter's College</li>
                    <li>Konrad Wachsmann — Architect-Planner, USC</li>
                    <li>James W. Rouse — Community Research & Development</li>
                    <li>Jan C. Rowan — Architect, Progressive Architecture</li>
                    <li>Stewart L. Udall — Secretary of the Interior</li>
                    <li>Arthur Drexler — MoMA Architecture Director</li>
                    <li>Peter Blake — Architect, Architectural Forum</li>
                    <li>David Finn — Ruder & Finn Public Relations</li>
                    <li>Philip Rosenthal — Rosenthal China Corporation</li>
                    <li>George Nelson — Conference Chairman</li>
                    <li>Martin Wohl — Harvard Transport Research Program</li>
                </ul>
            </div>`,
            size: 'large'
        },
        {
            id: 'configurations-hauser',
            name: 'Philip M. Hauser',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 580, height: 650 },
            content: `<div class="panel-text">
                <h3>Philip M. Hauser</h3>
                <p class="byline">Sociology, University of Chicago</p>
                <p class="byline">"Implications of Population Changes"</p>

                <img src="images/issue1/item7/configurations2.jpg" alt="Philip M. Hauser" style="width:120px; float:right; margin-left: 3rem; margin-bottom: 1rem;">

                <p>The transformation from small-scale to mass society is the fundamental fact of our time. For most of human history, people lived in communities where they knew their neighbors, understood their roles, and could grasp the workings of their world. Now we live among strangers, in cities of millions, governed by institutions too large to comprehend.</p>

                <p>"The problems of physical structure, of personal behavior, of social organization, of government, of economic order—all may be observed as frictions generated by the transition from a small-scale to a mass society."</p>

                <p>This transition affects everything designers do. The buildings we create house people who have been uprooted from traditional communities. The products we make are sold to consumers who have no relationship with their makers. The cities we plan must accommodate flows of population that would have been unimaginable a century ago.</p>

                <p>The question is not whether mass society will continue to grow—that is certain—but whether we can shape it in ways that preserve some measure of human scale and human connection. The designer's task is to create environments where people can still feel at home, even in a world of strangers.</p>
            </div>`,
            size: 'medium'
        },
        {
            id: 'configurations-theobald',
            name: 'Robert Theobald',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 580, height: 650 },
            content: `<div class="panel-text">
                <h3>Robert G.W. Theobald</h3>
                <p class="byline">British Socio-Economist</p>
                <p class="byline">"New Technologies and Institutional Change"</p>

                <img src="images/issue1/item7/configurations3.jpg" alt="Robert G.W. Theobald" style="width:120px; float:right; margin-left: 3rem; margin-bottom: 1rem;">

                <p>We are entering an age when machines can do most of the work that humans have done throughout history. This is not a threat but an opportunity—the greatest opportunity in human history. For the first time, we can free people from toil and allow them to pursue work that is meaningful to them.</p>

                <p>But to seize this opportunity, we must rethink our most basic assumptions about work and income. We have assumed that people must work to earn the right to live. In an age of abundance, this assumption becomes not only unnecessary but cruel. We must develop new institutions that allow people to share in the wealth that technology creates, whether or not they hold traditional jobs.</p>

                <p>"The purpose of the economy should not be to keep people employed, but to free them from drudgery so they can pursue their own purposes."</p>

                <p>The designer of the future will not design products for mass consumption but tools for individual expression. The goal will not be efficiency but meaning. The measure of success will not be output but satisfaction.</p>
            </div>`,
            size: 'medium'
        },
        {
            id: 'configurations-lynch',
            name: 'Rev. William F. Lynch',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 580, height: 650 },
            content: `<div class="panel-text">
                <h3>Rev. William F. Lynch, S.J.</h3>
                <p class="byline">Theologian, St. Peter's College</p>
                <p class="byline">"The Human Imagination in the New Age"</p>

                <img src="images/issue1/item7/configurations4.jpg" alt="Rev. William F. Lynch" style="width:120px; float:right; margin-left: 3rem; margin-bottom: 1rem;">

                <p>There is a tendency in our time to think that only the large is significant—that meaning resides in great systems, great organizations, great movements. This is a dangerous illusion. The imagination flourishes not in the large but in the particular, not in the system but in the detail.</p>

                <p>We must be wary of what I call "totalistic thinking"—the urge to subsume everything under a single grand idea or plan. The human imagination requires diversity, particularity, the freedom to explore byways that lead nowhere in particular.</p>

                <p>"We must not sacrifice the small, the human, the detailed, to the demands of vast cultural enterprises. The diversifying element within any larger system is what keeps that system alive and human."</p>

                <p>The designer who succumbs to totalistic thinking will create environments that oppress the spirit. The designer who remembers the importance of the small, the unexpected, the irregular, will create spaces where the imagination can breathe.</p>
            </div>`,
            size: 'medium'
        },
        {
            id: 'configurations-wachsmann',
            name: 'Konrad Wachsmann',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 580, height: 650 },
            content: `<div class="panel-text">
                <h3>Konrad Wachsmann</h3>
                <p class="byline">Architect-Planner, USC</p>
                <p class="byline">"To Build Is Everything or Nothing Is Built"</p>

                <img src="images/issue1/item7/configurations5.jpg" alt="Konrad Wachsmann" style="width:120px; float:right; margin-left: 3rem; margin-bottom: 1rem;">

                <p>Building is not an individual act but a collective one. The architect who thinks of himself as a solitary genius, imposing his vision on passive materials, misunderstands the nature of his work. Every building is the product of countless decisions by countless people—engineers, craftsmen, suppliers, clients, regulators.</p>

                <p>"The difference between the good and the bad is quite along the razor's edge. It is a question of the right joint, the right detail, the right relationship of part to part. And this requires not genius but attention—the willingness to care about things that others dismiss as unimportant."</p>

                <p>We are entering an age of industrialized building, when components will be manufactured in factories and assembled on site. This is not a threat to architecture but an opportunity—if we can bring the same attention to detail to industrial production that craftsmen brought to handwork.</p>

                <p>The challenge is coordination. To build is everything, but to build well requires that everyone involved—from the designer to the worker on the site—understand and commit to the same vision of quality.</p>
            </div>`,
            size: 'medium'
        },
        {
            id: 'configurations-rouse',
            name: 'James W. Rouse',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 580, height: 650 },
            content: `<div class="panel-text">
                <h3>James W. Rouse</h3>
                <p class="byline">Community Research & Development</p>
                <p class="byline">"Columbia—A Garden to Grow People"</p>

                <img src="images/issue1/item7/configurations6.jpg" alt="James W. Rouse" style="width:120px; float:right; margin-left: 3rem; margin-bottom: 1rem;">

                <p>We are building a new city called Columbia, between Baltimore and Washington, designed from the beginning to be a garden in which people can grow. It will eventually house 110,000 people, but it is not being designed by architects and planners alone. We have assembled a team of behavioral scientists—psychologists, sociologists, educators—to help us understand what people need from their environment.</p>

                <p>Columbia will be organized around neighborhoods of about 1,000 families, each with its own elementary school, swimming pool, and community center. Several neighborhoods will form a village of about 3,000 families, with its own middle school, shops, and gathering places. The entire city will be connected by a system of pathways separated from automobile traffic.</p>

                <p>"A city should be a garden in which to grow people. Every decision we make should be tested against this standard: Does it help people grow, or does it stunt them?"</p>

                <p>We believe that nature is essential to human wellbeing, so we are preserving stream valleys, woodlands, and open spaces throughout the development. The goal is not just to build houses but to create a community—a place where people know their neighbors and feel connected to something larger than themselves.</p>
            </div>`,
            size: 'medium'
        },
        {
            id: 'configurations-rowan',
            name: 'Jan C. Rowan',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 580, height: 650 },
            content: `<div class="panel-text">
                <h3>Jan C. Rowan</h3>
                <p class="byline">Architect, Progressive Architecture</p>
                <p class="byline">"The Victory of Technique over Content"</p>

                <img src="images/issue1/item7/configurations7.jpg" alt="Jan C. Rowan" style="width:120px; float:right; margin-left: 3rem; margin-bottom: 1rem;">

                <p>I have just returned from the New York World's Fair, that great celebration of American progress, and I am depressed. Not because the Fair lacks technical achievement—it has plenty of that—but because it reveals the emptiness at the heart of our civilization.</p>

                <p>We have mastered technique. We can build anything, move anything, communicate anything. But we have nothing to say. The Fair is a monument to our ability to create "ugly, inconvenient, depressing environment" on a grand scale. Every building screams for attention; none deserves it.</p>

                <p>"Technique without content is mere spectacle. We have learned how to build; we have forgotten why."</p>

                <p>The World's Fair shows us the future if we continue on our present course—a future of glittering surfaces and hollow interiors, of technological marvels that serve no human purpose. The designer's task is not to add more technique to a world already suffocating in it, but to rediscover content—to ask again what buildings are for, what cities are for, what human life is for.</p>
            </div>`,
            size: 'medium'
        },
        {
            id: 'configurations-udall',
            name: 'Stewart L. Udall',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 580, height: 650 },
            content: `<div class="panel-text">
                <h3>Stewart L. Udall</h3>
                <p class="byline">Secretary of the Interior</p>
                <p class="byline">"The New Conservation Can Succeed"</p>

                <img src="images/issue1/item7/configurations8.jpg" alt="Stewart L. Udall" style="width:120px; float:right; margin-left: 3rem; margin-bottom: 1rem;">

                <p>The old conservation was about setting aside wilderness—keeping nature separate from human activity. The new conservation recognizes that we cannot separate ourselves from nature. We live in it, we depend on it, and what we do to it we do to ourselves.</p>

                <p>The new conservation is therefore about integration—about designing human settlements that respect and enhance the natural environment, rather than destroying it. It is about recognizing that beauty is not a luxury but a necessity, not an afterthought but a first principle.</p>

                <p>"In a world as complex, as crowded, as technological, as ugly, as demanding as ours, we need all of the beauty and balance and proportion that nature and the best of human design can give us."</p>

                <p>I believe the new conservation can succeed because I see a new generation rising that understands these things. They will not accept the false choice between development and preservation. They will demand both—and they will get it, if designers and planners and builders rise to the challenge.</p>
            </div>`,
            size: 'medium'
        },
        {
            id: 'configurations-drexler',
            name: 'Arthur Drexler',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 580, height: 550 },
            content: `<div class="panel-text">
                <h3>Arthur Drexler</h3>
                <p class="byline">Director of Architecture, Museum of Modern Art</p>
                <p class="byline">"The New Scale"</p>

                <img src="images/issue1/item7/configurations9.jpg" alt="Arthur Drexler" style="width:120px; float:right; margin-left: 3rem; margin-bottom: 1rem;">

                <p>Architecture has always been about making dreams visible. The difference now is scale. We can build larger than ever before, span greater distances, house more people. But size alone does not make architecture.</p>

                <p>"Dreams are the true end of man. We build in order to externalize the dream, to give it material form, to make it shareable."</p>

                <p>The new scale offers new opportunities for dreaming. Structures that span rivers, buildings that touch the sky, cities that shelter millions—these were once the fantasies of visionaries. Now they are achievable realities. The question is: what dreams shall we build?</p>

                <p>The danger of the new scale is that it overwhelms the dreamer. When buildings become too large, too complex, too impersonal, they cease to embody dreams and become mere containers. The architect's challenge is to maintain the human scale within the technological scale—to build dreams, not warehouses.</p>
            </div>`,
            size: 'medium'
        },
        {
            id: 'configurations-blake',
            name: 'Peter Blake',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 580, height: 650 },
            content: `<div class="panel-text">
                <h3>Peter Blake</h3>
                <p class="byline">Architect, Architectural Forum</p>
                <p class="byline">"Lausanne 1964 Exposition"</p>

                <img src="images/issue1/item7/configurations10.jpg" alt="Peter Blake" style="width:120px; float:right; margin-left: 3rem; margin-bottom: 1rem;">

                <p>I want to propose a different way of thinking about cities. We have been trained to think of cities as collections of individual buildings, each designed by its own architect to express its own character. This approach has given us our present chaos—streets that are visual battlegrounds, where every building shouts to be heard above the others.</p>

                <p>At the Lausanne Exposition of 1964, I saw a different approach. The architects worked together to create a unified environment. Individual buildings did not compete for attention; they contributed to a larger whole. The result was a kind of urban harmony that we rarely achieve.</p>

                <p>"We must learn to think of cities as organisms rather than collections. Venice is an organism. Tokyo, in its own chaotic way, is an organism. Our American cities are collections—and ugly ones at that."</p>

                <p>The implications for design are profound. The architect must learn to subordinate ego to ensemble. The planner must learn to orchestrate rather than dictate. The result might be cities worth living in.</p>
            </div>`,
            size: 'medium'
        },
        {
            id: 'configurations-finn',
            name: 'David Finn',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 580, height: 650 },
            content: `<div class="panel-text">
                <h3>David Finn</h3>
                <p class="byline">Ruder & Finn Public Relations</p>
                <p class="byline">"The New Motivations of Leadership"</p>

                <img src="images/issue1/item7/configurations11.jpg" alt="David Finn" style="width:120px; float:right; margin-left: 3rem; margin-bottom: 1rem;">

                <p>Something is changing in the boardrooms of America. Businessmen who have spent their lives pursuing profit are beginning to ask different questions. They have achieved wealth; now they want meaning. They have built corporations; now they want to build legacies.</p>

                <p>I see this in my work every day. Executives who once measured success only in dollars are now asking what their companies contribute to culture, to community, to the quality of life. They are not becoming philanthropists—they remain hard-headed businessmen—but they are expanding their definition of success.</p>

                <p>"The successful businessman of the future will be judged not only by his balance sheet but by his cultural contribution. He will seek status not through consumption but through creation."</p>

                <p>This is good news for designers. A business community that values cultural contribution will support good design, not because it is profitable but because it is right. The new motivations of leadership may be the most important development for design since the Bauhaus.</p>
            </div>`,
            size: 'medium'
        },
        {
            id: 'configurations-rosenthal',
            name: 'Philip Rosenthal',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 580, height: 650 },
            content: `<div class="panel-text">
                <h3>Philip Rosenthal</h3>
                <p class="byline">Rosenthal China Corporation</p>
                <p class="byline">"Ethics and Power in Design"</p>

                <img src="images/issue1/item7/configurations12.jpg" alt="Philip Rosenthal" style="width:120px; float:right; margin-left: 3rem; margin-bottom: 1rem;">

                <p>We need a new kind of snobbery. The old snobbery was about birth, about knowing the right people, about belonging to the right clubs. The new snobbery should be about beauty, about fitness, about doing things well.</p>

                <p>In my business—fine china—I have seen what happens when industrial leaders compete to produce the most beautiful objects rather than merely the cheapest. Standards rise. Innovation flourishes. Workers take pride in their craft. Consumers develop taste.</p>

                <p>"We must develop a new type of snobbery, in which industrial leaders achieve status not through wealth alone but through advancing beauty and fitness in everything they make."</p>

                <p>The ethical dimension is important. When a manufacturer cuts corners to save money, he degrades not only his product but his workers and his customers. When he invests in quality, he elevates everyone involved. The power of design is ultimately an ethical power—the power to make things better or worse for human beings.</p>
            </div>`,
            size: 'medium'
        },
        {
            id: 'configurations-nelson',
            name: 'George Nelson',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 580, height: 650 },
            content: `<div class="panel-text">
                <h3>George Nelson</h3>
                <p class="byline">Architect, Conference Chairman</p>
                <p class="byline">"U.S. — Us"</p>

                <img src="images/issue1/item7/configurations13.jpg" alt="George Nelson" style="width:120px; float:right; margin-left: 3rem; margin-bottom: 1rem;">

                <p>I want to show you a film—or rather, an excerpt from a film I am making about America. It is a film about junk.</p>

                <p>Junk is the symbol of our age. We produce it in unprecedented quantities. We export it around the world. We surround ourselves with it. Drive through any American city and what do you see? Junk. Signs, wires, parking lots, strip malls, billboards—junk as far as the eye can see.</p>

                <p>"Junk is the symbol of the dying years of our civilization. It is the landscape of the future—unless we do something about it now."</p>

                <p>The challenge for designers is not just to create beautiful objects but to fight the tide of ugliness that threatens to engulf us. This is a political challenge as much as an aesthetic one. It requires changing not just what we make but what we value, not just our products but our priorities.</p>

                <p>The configurations of the new world will be shaped by the choices we make today. We can continue to drown in junk, or we can begin the long work of creating environments worthy of human habitation. The choice is ours.</p>
            </div>`,
            size: 'medium'
        },
        {
            id: 'configurations-wohl',
            name: 'Martin Wohl',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 580, height: 650 },
            content: `<div class="panel-text">
                <h3>Martin Wohl</h3>
                <p class="byline">Harvard Transport Research Program</p>
                <p class="byline">"Urban Transportation in Perspective"</p>

                <img src="images/issue1/item7/configurations14.jpg" alt="Martin Wohl" style="width:120px; float:right; margin-left: 3rem; margin-bottom: 1rem;">

                <p>There is much talk these days about mass transit—about subways and commuter rails and the need to reduce our dependence on the automobile. I want to offer a dissenting view.</p>

                <p>The automobile is not the problem; it is the solution. It offers something that fixed-rail systems cannot: flexibility. It goes where you want to go, when you want to go, without waiting for schedules or transferring between lines. For the American lifestyle—dispersed, mobile, individualistic—the automobile is perfectly suited.</p>

                <p>"The automobile will remain the dominant mode of American transportation because it serves American needs better than any alternative. Fixed-rail systems belong to another era, another culture, another way of life."</p>

                <p>This does not mean we should ignore the problems caused by automobiles—congestion, pollution, the destruction of urban neighborhoods. But the solution is not to abandon the automobile; it is to design cities that accommodate it better. Wider roads, more parking, better traffic management—these are the investments that will pay off in the long run.</p>

                <p>The designers of the new world must design for the automobile, not against it.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '1-8': [
        {
            id: 'letter-phyllis',
            name: 'Letter from Phyllis',
            type: 'text',
            extension: 'txt',
            panelType: 'letterprint-panel',
            panelSize: { width: 700, height: 800 },
            content: `<div class="letterprint-panel">
                <div class="panel-content">
                    <header class="letterprint-letterhead">
                        <img src="images/issue1/item8/letterhead.png" alt="ASPEN Letterhead"><br>
                        <div class="letterprint-title-block">
                            <h1 class="letterprint-title">A Letter from Phyllis Johnson</h1>
                            <p class="letterprint-byline"><em>Original format: Single letter-size sheet.</em></p>
                        </div>
                    </header>
                    <article class="letterprint-body">
                        <p>This is the first issue of Aspen, the Magazine in a Box. In calling it a "magazine," we are harking back to the original meaning of the word as "a storehouse, a cache, a ship laden with stores." That's what we want each issue to be.</p>

                        <p>Since it comes in a box, our magazine need not be restricted to a bunch of pages stapled together. We can do what editors have wanted to do since Benjamin gave his name to Franklin Gothic — we can put in all sorts of objects and things to illustrate our articles. And each article can be designed as a separate booklet with the size, format and paper dictated by the article itself.</p>

                        <p>For this first issue, we've started out with a rather dignified format, but who knows what the next issue will be! Perhaps the booklets will be done in the manner of illuminated manuscripts or Japanese scrolls. Perhaps each will be a different size and color. Perhaps they'll include blueprints, a bit of rock, wildflower seeds, tea samples, an opera libretti, old newspapers, jigsaw puzzles. In short, "Aspen" is the first three-dimensional magazine.</p>

                        <p>Our advertisers are going 3-D too, and planning to put in samples and swatches — even the product itself. For example, in forthcoming issues, you'll find a ski lipstick, a tiny salt spoon, a new perfume.</p>

                        <p>The articles will be as surprising as the format, ranging from beautiful picture stories on nature and sports to the more esoteric subjects of art, humanistic studies, design, underground movies, music (always with a record), poetry, dance, architecture, gourmet dining. In other words, all the civilized pleasures of modern living, based on the Greek idea of the "whole man" as exemplified by what goes on in Aspen, Colorado, one of the few places in America where you can lead a well-rounded, eclectic life of visual, physical and mental splendor.</p>

                        <p>We hope you like our idea. We're enclosing a subscription envelope in case you know someone who might make good use of it.</p>

                        <div class="letterprint-signature">
                            Sincerely,<br>
                            <img src="images/issue1/item8/sig.png" alt="Phyllis Johnson signature" class="signature"><br>
                        </div>
                    </article>
                </div>
            </div>`,
            size: 'large'
        }
    ],
    '1-9': [
        {
            id: 'ad-gallery-1',
            name: 'Our Ad Gallery',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 520, height: 360 },
            content: `<div class="panel-text small">
                <p><strong>Our Ad Gallery,</strong> A black folder, 9-1/8 by 12 inches.
                Encloses a color booklet, 36pp, 7-7/8 by 8-3/8 inches, about IBM's pavillion at the New York World's Fair; a color booklet, 26pp, 3-7/8 by 8-5/8 inches, for Fabergé "Make-Op" cosmetics; a color sheet for Grant's scotch, 9 by 12 inches; a folded color sheet for Xerox, 17 by 11 inches; a black and white sheet for Adele Simpson, 8-3/4 by 10-5/8 inches; a green and white sheet for the Seven Arts Book Society, 8-7/8 by 10-1/2 inches.</p>
            </div>`,
            size: 'small'
        }
    ],

    // ========================================
    // ISSUE 2: THE WHITE BOX
    // ========================================
    '2-1': [
        {
            id: 'box-2-description',
            name: 'Box',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 400, height: 180 },
            content: `<div class="panel-text small">
                <p><strong>Box.</strong> A white hinged box (9-1/2 by 12-1/2 by 3/4 inches) serving as the container. Contains sections 2 through 7, with no advertisements.</p>
            </div>`,
            size: 'small'
        }
    ],
    '2-2': [
        {
            id: 'scriabin-essay',
            name: 'Scriabin Again and Again',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 800, height: 700 },
            maxPanelWidth: 2400,
            content: `<div class="panel-text" style="font-size: 0.92em; line-height: 1.65;">
                <h2>Scriabin Again and Again</h2>
                <p class="byline">by Faubion Bowers</p>
                <p class="byline" style="margin-bottom: 20px;">For <a href="#" onclick="openItemByNumber(2, 3, event); return false;" style="color: var(--issue-accent, #9370DB);">accompanying audio</a>, listen to item 3</p>

                <img src="images/issue2/item2/scriabin1.jpg" alt="Portrait of Scriabin" style="width: 280px; display: block; margin: 0 auto;">

                <p>For so long now — in fact until very recently — Alexander Scriabin has lived under the haze of public amnesia. Cloudily, he has existed in the memory as a series of half-remembered questions. Didn't he write a color symphony? Wasn't he Koussevitsky's friend? Didn't he invent the piano "poem," as Chopin the piano "nocturne" and Liszt the orchestral "poem"? Didn't he plan to destroy the world with his final piece of music, and didn't he believe World War I was a prelude to this magnum opus?</p>

                <p>Didn't he strain his right hand and write for the left hand alone, long before it became the fashion? Wasn't he the one who first wrote musical directions, such as "poisonously," "satanically," or "with a chaste ardor"? What happened to his symphony of glances, perfumes, and caresses? Wasn't he the one who put "sex," as opposed to "ardor," "passion," or "love" in music? Didn't Strauss copy his "sex-in-sound" when he wrote that opening bedroom event in "Rosenkavalier"? Or was all this experimentation merely in the 19th century or <em>fin de siècle</em> air?</p>

                <img src="images/issue2/item2/scriabin2.jpg" alt="Scriabin at piano">
                <figcaption>Every time Scriabin played a composition, he played it differently, depending on the mood of the day. The cover photo shows him emerging from his "trance" of composition, after putting the last trill on the "Poem of Fire."</figcaption>

                <p>Yes, all this was so. But lately, the world hears anew from Scriabin. His interpreters have sprouted like crocuses on a snowy spring morning. Sviatoslav Richter toured all America last year with Scriabin's Seventh Sonata, the "White Mass," the only Scriabin Stravinsky can stand. "It needed to be heard," Richter said.</p>

                <p>Vladimir Horowitz made his comeback with Scriabin's Ninth Sonata, the "Black Mass," last year at Carnegie Hall. His next long-awaited recital will feature Scriabin's supreme masterpiece the Tenth Sonata. Lorin Maazel conducted the New York Philharmonic in the salacious "Poem of Ecstasy" (originally called "Orgiastic Poem") and critics scurried to give the piece belated encomia. Boston's Erich Leinsdorf revived the "Divine Poem" and carloads of auditors drove from all over to attend.</p>

                <p>Meanwhile, dozens of YAPs (young American pianists) now include major Scriabin in their programs — Kunin, Hymovitz, Hammerman. And Van Cliburn encores his concerts with Scriabin showpieces — the Patetico in D Minor, the Left-Hand Nocturne, a mazurka, a prelude, an etude.</p>

                <p>Scriabin was the most unusual composer ever nurtured by Russia, and for good or for ill, he still stands as one of the rarest of musical innovators and the most controversial. The Great Soviet Encyclopaedia says of him, "No composer has had more scorn heaped or greater love bestowed..." Vyacheslav Karatygin, the musicologist, stated that, "No name in Russian music awakened more passionate or more critical interest during a lifetime. For some, the word Scriabin smacks of fearsome madness. For others, and each year our number increases, he signifies the daring innovations of genius... yet he was a man bayoneted for his novelty."</p>

                <p>Just what was Scriabin's newness in those Tsarist days? For one, he put "fire," "color," and "light" into his piano and orchestral music. He titled pieces "Dark Flames," "Towards the Flame," and his Fifth Symphony, "The Poem of Fire," was performed with a clavier of colored lights. The theme was inspired by Prometheus, who gave the flame of wisdom to man. Irving Kolodin once analyzed Scriabin's musical process as "rubbing tones together until they give off musical sparks."</p>

                <p>Scriabin also incorporated the concept of "flight" in music... gusts of upsurge or <em>vzlyot</em> in Russian. He actually believed man could fly, could sail through the air unrestricted by gravity, and one of his page-long piano preludes is titled, "Winged Poem." He even contemplated incorporating an airplane machine into the orchestra for a symphonic poem, "Icarus." This was long before Honegger's "train" symphonic piece.</p>

                <p>As for introducing sex into music, Scriabin went beyond the romanticism of Brahms and the magical gardens of female temptation in Wagner. He wrote erotically orgasmic music, titled, "Desire," "Danced Caress," and "Sensual Delights."</p>

                <p>Scriabin searched ceaselessly for expressions of love in his music. His mistress, Tatiana Fyodorovna Schloezer, was as much tool to his work as object of passion. He wrote her in 1905 about the "Poem of Ecstasy":</p>

                <blockquote style="font-style: italic; margin: 20px 0; padding-left: 20px; border-left: 2px solid #666;">"How you will envy me. You bemoan the fact that you cannot find new words for love and caresses. I have, though, and oh, what words they are! When I see you, I will speak them to you, which means I will play them for you. I have never made such love before."</blockquote>

                <img src="images/issue2/item2/scriabin3.jpg" alt="Scriabin and Tatiana">
                <figcaption>Tatiana, Scriabin's wife during his last 11 years, was truly his muse. They were never legally married since his first wife refused a divorce. During Scriabin's tour of America (1906-07), he and Tatiana, like the Maxim Gorkys a few months earlier, were expelled from the U.S. for their unlegalized marital status.</figcaption>

                <p>Scriabin also poured a philosophical world-view and world-feelings into music. In 1905, he came across Blavatsky's "The Secret Doctrine," but its Theosophy came as no surprise. He had discovered much of the idea for himself, intuitively. Later, he branched into his own breed of mysticism based on a doctrine of the Will, the limitless ability of man to be God.</p>

                <p>His words were often mystical and megalomaniacal:</p>

                <blockquote style="font-style: italic; margin: 20px 0; text-align: center;">
                    I am come to tell you the secret of life<br>
                    The secret of death<br>
                    The secret of heaven and earth.
                </blockquote>

                <p>After 1903, he abandoned the traditional tonal system and boldly explored modernistic paths which prefigured some of Schoenberg, and which years later, Stravinsky copied. Scriabin was, in fact, the first serialist or composer to base a composition on a "set."</p>

                <p>At times, Scriabin exposes some of the profoundest, most complex harmonies ever written — chords of ten tones, exquisitely distributed as in the first two pages of the Eighth Sonata, which also have a counterpoint of six strands going at once.</p>

                <p>Some of the most sad-sweet, romantic melodies ever dreamed belong to Scriabin. Artur Rubinstein explains Scriabin's decline because of this very romance. "People," he said to me several years ago, "didn't want Scriabin because they didn't want romance or melody in music... they hadn't it in their lives."</p>

                <p>Scriabin also started the fashion for music for the left hand. One summer, after Joseph Lhevinne had astonished the Moscow Conservatory with a virtuoso performance of Liszt's "Don Juan Fantasy," Scriabin competitively overpracticed. He strained his right hand so severely that doctors pronounced his career at an end. Scriabin continued to practice with his left hand, and the result was the well-known solo music for the left hand. After long rest and the gentle cure of Mozart's light music, he resumed his concert and composing career. The power of the left hand pervaded Scriabin's music from then on, adding a texture of complexity and subtlety, and unfortunately considerable difficulties for an interpreter.</p>

                <p>And last among his innovations, there is no doubt that Scriabin introduced madness into music. His last work, conceived but never finished, was the "Mysterium" (in the Greek meaning of the Eleusinian mysteries, or religious service), and it was to shatter the earth with its suppurating vibrations. It would begin with bells suspended from the clouds, and they would play ringing notes to summon the spectators.</p>

                <p>Much has been written about mystical experiences deriving from Scriabin's music. High priestesses of the Scriabin cult have described visions of waves of light, of golden ships on violet oceans, and bolts of fire seen during performances of his music. Many of these reports come from mystics and Theosophists who are well-disposed to the suggestion. However, even the rationalist and positivist critic, Leonid Sabaneeff, was led to write:</p>

                <blockquote style="font-style: italic; margin: 20px 0; padding-left: 20px; border-left: 2px solid #666;">"As Scriabin, the thaumaturge, played his secret and liturgical acts of compositions, even the passive listener began to feel currents. They stretched out and touched his psyche. This was not simply an artistic experience, but something more irrational, something that battered at the frontiers of art..."</blockquote>

                <p>The esteemed London critic, Ernest Newman, also saw Scriabin's light, and wrote of it in the London Times.</p>

                <p>What others say they experience is one thing. What one experiences for oneself, of course, is more pertinent. In my own case, on two occasions, I have seen radiant flashes of blinding colored lights during performances of Scriabin's music. I neither expected them, nor was I able to repeat them when I tried. It was totally different from the "thrill" of sensation or "tears" of pleasure, those emotions more commonly associated with conventional music. They happened. I saw them for no explicable reason. I was more surprised than delighted. The experience has never come again but I have not forgotten it.</p>

                <p>This experience convinces me that Scriabin's music adjusts or negotiates human sensibilities in a mysterious and intuitive manner. He tapped sources as yet poorly documented or understood. My detached and disinterested opinion, resulting from a study of Scriabin's life and its crystallization into a music of unique sounds and incredible conceptions, affirms this strangeness... and delight.</p>

                <p>Like Christ, Alexander Nikolaevich Scriabin was born on Christmas Day and died at Easter. Scriabinists make much of this coincidence. During his lifespan of forty-three years, from 1871 to 1915, Scriabin himself did nothing to discourage the homology with the Messiah, although he could hardly foresee the final seal of Easter.</p>

                <p>Scriabin was a small, elegant, beautifully handsome man, frail, always pale, a little greenish even, it is said, behind luxuriant, officerlike, trained moustaches. His beard was sparse but it hid the Scriabin cleft. He sported these hirsute displays from his early twenties, and they seemed not so much to express the Slavic custom and conviction as to conceal his feminine softness. Everyone noticed his politeness and mannered tenderness, his modest and apologetic air.</p>

                <p>But beneath it all, Scriabin was a nest of nervous gestures and idiosyncrasies. He lived in fear of infection and contamination. He would don an overcoat to open a window. If someone wore a fur coat, he wouldn't breathe its air or go near the person. He washed his hands constantly, even after shaking hands, and often wore gloves inside the house. He never dressed casually, even at home, but always in elegant high fashion.</p>

                <p>But all of this existed under a covering of total charm and the sweetest of manners. Sabaneeff, his greatest biographer, describes him, as he appeared in 1910: "How elegantly polite and delicate he was! And in those very qualities, the people who surrounded him with friendship were placed at a distance. It always struck me how through politeness he could put a million kilometers between himself and his conversational partner. Everyone was sweet to his face when they were with him — even those who minutes earlier had made the most appalling allegations... He was now very much a man à la mode. Clusters of people swarmed around him, like rings around Saturn..."</p>

                <p>Rare exhibitions of temper occurred invariably, however, when the status of art or the position of the artist was imperiled. On this subject Scriabin was adamant:</p>

                <blockquote style="font-style: italic; margin: 20px 0; text-align: center;">
                    Ruling omnipotently over the earth<br>
                    Come all peoples everywhere<br>
                    To Art.<br>
                    Let us sing its praises
                </blockquote>

                <p>chorused his First Symphony. He repeatedly said to friends, students, the press, and biographers: "Tsars must kneel to art," "Art can change the face of the whole world," "The artist is higher than the Tsar, so kings must bow before him."</p>

                <p>Anyone reviewing Scriabin's life can not help but be dazzled by the host of golden, shining personalities glittering around him. Today, the events read like a celebrity roster. Scriabin had a capacity for extraordinary friendships, despite his distance and psychic remoteness.</p>

                <p>Brilliance surrounded him from the very beginning. His mother had been a Gold Medalist pupil of Theodore Leschetizsky. Then at seven, Scriabin's aunt took the boy to Anton Rubinstein, head of the St. Petersburg Conservatory, who advised her "not to push... everything will come to him of its own accord." His student years in the 1880's at the Moscow Conservatory were spent with fellow students such as Joseph Hofmann, Sergei Rachmaninoff, Joseph Lhevinne, Bronislaw Huberman, Modest Altschuler, all of whom were pianists, composers, violinists, conductors, who would later become, like Scriabin, world-famous.</p>

                <p>Vassily Safonoff, known to Americans as conductor of the New York Philharmonic from 1903 to 1919, was Scriabin's piano teacher and mentor. "He is very, very great... a great pianist and a great composer," he often said of Scriabin. When Safonoff conducted Scriabin's Second Symphony for the first time, he waved the score at the orchestra and said, "Here is the new Bible, gentlemen..."</p>

                <p>The young student Scriabin came to the notice of Leo Tolstoi, writer-idol of all the Russias. "How sincere he is, and sincerity above all else is precious," exclaimed Tolstoi after hearing Scriabin play one short prelude. "From this single piece, you can tell he is a great artist..."</p>

                <img src="images/issue2/item2/scriabin6.jpg" alt="Zverev and his students">
                <figcaption>Nikolai Zverev, the finest music teacher in Moscow was also the most notorious homosexual of his day (despite the Russian axiom, "Everything in private, nothing in public"). The greatest talents of the generation attended his school. In this class photo, left to right: Samuelson, Scriabin, Maximov, Rachmaninoff, Chernyaev, Keneman, Pressman.</figcaption>

                <p>With Rachmaninoff, two years Scriabin's junior, a lifelong relationship developed which sparked with real and imagined antagonisms. It was always a "friendship," despite the insidious efforts of cliques surrounding the two.</p>

                <p>In 1901, a rumor spread through musical Moscow and St. Petersburg that Rachmaninoff had made a public jibe at Scriabin. The occasion was the first performance of the First Symphony conducted by Safonoff. Rachmaninoff was heard to have said, "I had thought Scriabin a simple swine, but it seems he's gone and turned himself into a composer after all." Rachmaninoff disclaimed the remark, but a quarrel between their two factions spread.</p>

                <p>On one side were the nationalists, with Rachmaninoff espousing Russian themes and folk music as a source of inspiration. On the other, Scriabin and the cosmopolitans, universalists, and internationalists in music. Once in a bilious moment and with pointed reference to Rachmaninoff, Scriabin wrote his publisher, "Is it possible that I am not a Russian composer, just because I don't write overtures and capriccios on Russian themes?"</p>

                <p>Years later, Scriabin even attacked his youthful god, Chopin, for being nationalistic. "Not even the tragic break with Georges Sand," he wrote, "could precipitate a new note in Chopin's creations... He was overpowered by nationalism; it was too deeply rooted in him..."</p>

                <p>Trying to quiet the scandal between Scriabin and Rachmaninoff, the two men appeared together on the same platform in 1911. Rachmaninoff conducted the Moscow Philharmonic in Scriabin's First Symphony (the "swine" one) and accompanied him in his Concerto. The rest of the program was Rachmaninoff music conducted by himself. But only with Scriabin's death did the gossip end. Then Rachmaninoff made a grand tour of Russia in a series of all-Scriabin programs. It was the first time he ever played music other than his own in public, and was the beginning of his spectacular concert career so famous in its day. The money from these concerts was given to Tatiana and her three children.</p>

                <img src="images/issue2/item2/scriabin7.jpg" alt="Koussevitsky leads the Moscow symphony with Scriabin">
                <figcaption>In this famous Pasternak drawing, Koussevitsky leads the Moscow symphony, with Scriabin as soloist.</figcaption>

                <p>One of the most glowingly documented adorations of Scriabin was given by the Pasternak family. Leonid Pasternak, then Moscow's most fashionable portrait painter — Tolstoi, Rachmaninoff, Rilke, Verhaeren, Scriabin, and later, Lenin — was the father of the now celebrated Boris Pasternak. In both autobiography and poems, Boris refers to Scriabin: "My god and idol... I loved him to distraction... charming elegance, the air of fine breeding... lucidly serene and restfully calm... not only a composer, but an occasion for perpetual congratulation, a personified festival and triumph of Russian culture."</p>

                <p>An even more important and devastating friendship was with Sergei Koussevitsky, later conductor of the Boston Symphony. From 1909, the two men provided food for several years for Moscow's voracious musical gossip-mongers.</p>

                <p>"I would not have perished without Koussevitsky," Scriabin said after the relationship was broken, "but he surely would have without me."</p>

                <p>Koussevitsky had built his career on Scriabin's then glistening reputation. By 1909 Scriabin was a god of sorts, and Koussevitsky a much disliked man. He had married, for the second time, an heiress to a fairyland fortune of tea, chemicals, and ordnance factories. He was disliked by the Moscow bourgeoisie because he was a parvenu; yet was spurned by musical circles because he was a representative of that bourgeoisie.</p>

                <p>Koussevitsky used his incredible supply of money widely and wisely for the purpose of establishing himself. His salary as a double-bass player in the Bolshoi orchestra during his first marriage had been the equivalent of $50 a month. Now, he announced plans of building a Koussevitsky Symphony Hall, and one summer he hired the entire Bolshoi Symphony for a trip down the Volga.</p>

                <p>Koussevitsky believed in Scriabin's "Mysterium," that great final cataclysm, and bought the rights to publish, perform, and possess it when it would be completed, at 5,000 rubles a year for five years. It was to synthesize all the arts of sound, sight, scent, and touch, and be performed with orchestra, voice, shafts and columns of constantly changing lights, miming, fragrances, and intoxicating smokes!</p>

                <p>"Others were afraid to play much Scriabin," Sabaneeff wrote of the time, "the piano music was too difficult and the orchestral pieces too complicated... But Koussevitsky gambled and his lucky number came up."</p>

                <p>The combination of the two great artists electrified Moscow, and helped dissolve somewhat the hostility towards Koussevitsky. His ability had an outlet through Scriabin's creativity, and he communicated, superlatively, the magic and mystery of the Scriabinic scores. He gave "Prometheus" an unprecedentedly expensive hearing — nine rehearsals. For it, he introduced to Russia the custom of program notes. For the "Poem of Ecstasy," he hung garlands of little electric light bulbs from the proscenium. "Frightfully vulgar," Scriabin murmured, "but never mind..."</p>

                <p>Then came a financial misunderstanding. Koussevitsky paid Scriabin a thousand rubles ($500) for ten concerts during the famous Volga trip. "A scandal... I received more when I was student," Scriabin protested. Koussevitsky in a fit of rage sent Scriabin a bill for 13,000 rubles to recover his advances on the "Mysterium." Sabaneeff relates the Scriabin version of the altercation vividly:</p>

                <blockquote style="font-style: italic; margin: 20px 0; padding-left: 20px; border-left: 2px solid #666;">"I said to Koussevitsky when he asked for so much money back, 'Who are you? And now compare it with who I am.'<br><br>
                "And do you know what he said? 'I've done a lot for you.' He... had done a lot?!<br><br>
                "I said to him that he and all like him ought to rejoice at the chance to work with creative artists such as myself and not carry on in this disgraceful fashion. Ludwig of Bavaria would have endured anything from Wagner. That pricked him. He answered, 'Ludwig was only a king, and I am an artist.' Those were my words that he spoke, my very words that I had said to him long ago. He threw them back at me, all to serve his own purpose."</blockquote>

                <p>After the break, Koussevitsky still continued to perform Scriabin. The reputation of both men grew. Koussevitsky worked for a while under the Bolsheviks, then finally resigned. He came to America, after an exile in France, and in his debut program performed, successfully and sensationally, the "Poem of Ecstasy."</p>

                <p>The composer Anatol Liadov was another jewel in Scriabin's necklace of celebrities. His charming fragment, "The Enchanted Lake," so well-known here, gives little notion of the autocratic musical power he wielded in Russia. His letters to Scriabin began, "Ever dear and sweet..." and ended "...I kiss you warmly..." But this affection ran rough at times. Once in 1909, during an evening party in St. Petersburg, the usual high-flown discussion had been about the ultimate meaning of art and its new esthetic directions.</p>

                <p>Scriabin was carried away and became incautious of his megalomania. He cried out, "I am the creator of a new art world... I am God!" Liadov, the gentle and loving, tapped him on the shoulder. "And quite, my dear," he said, "but just which kind of a god are you? A cock-of-the-walk, that's what!" Scriabin was dumbstruck with embarrassment, but smiled that famous smile which melted opponents. The other guests laughed nervously. The Liadov-Scriabin friendship survived. "...Ever dear... I miss you..."</p>

                <p>Scriabin's self-elected mission of bending the world to his artistic purpose was no secret. As Sabaneeff wrote, "...in this frightening, luxuriant, spiritual hothouse of Scriabin's private life, the heady atmosphere was poisonously sweet like an opium den. The most infectious and dangerous flower of all was the idea of Scriabin's own self-deification. This thought was never expressed en toutes lettres. But it always hovered about us, and we were always vaguely conscious of it."</p>

                <p>Serge Diaghilev, that dedicated propagandist of Russian ballet and music and art, also was once the butt of Scriabin's wrath. The place was Paris, and the year 1907. The occasion was the famous six concerts of "Great Russian Historical Music (from Glinka to Scriabin)". It was Diaghilev's custom, since he was the patron of the concerts, to send complimentary tickets to the stars. And every star of all Russia was there. "If a bomb exploded," someone said, "there would be no more Russian music."</p>

                <p>For one concert, Scriabin's tickets arrived late at the hotel. During the intermission, according to Yuri Engel, yet another Scriabin biographer, Scriabin "delicately and diffidently" mentioned this inconvenience. "How late you sent the tickets... I almost missed them."</p>

                <p>"Say 'thank you' that I sent them at all," snapped the massive, fleshy Diaghilev towering over diminutive Scriabin. "I could just as easily have not sent them at all." Engel details the ensuing scene:</p>

                <p>What had become of our gentle Alexander Nikolaevich? He threw himself at Diaghilev, screamed almost hysterically, but somehow held onto his dignity. "You allow yourself to talk this way to me! You forget art. We are artists. We create it, and you, you merely fidget and strut about its edges selling it. Without us who would want even to know you? You would be less than... than nothing on earth!"</p>

                <p>Diaghilev was mortified. He bowed his head, saying, "Yes, Alexander Nikolaevich. Yes, it is you. I... I am nothing."</p>

                <p>Diaghilev's quick yielding was as extraordinary to his friends as polite Scriabin's outburst was to his.</p>

                <img src="images/issue2/item2/scriabin8.jpg" alt="Scriabin's desk">
                <figcaption>Scriabin's Moscow apartment is now a national museum. He often composed standing at the lectern-work table. The rocking chair was his favorite. He, not guests, occupied it.</figcaption>

                <img src="images/issue2/item2/scriabin9.jpg" alt="Scriabin's dining room">
                <figcaption>After music and high-flown philosophy, guests gathered in the dining room for dry cake, pirozhki (pastry stuffed with meat), tea out of glasses, and Georgian wines.</figcaption>

                <p>Scriabin's last years belonged to Moscow, Petersburg, and the provinces on concert tours. He was more than a curiosity. Veneration had set in. "The proud idea of Scriabin as man-god places the human soul in the center of the universe like the sun," wrote B. V. Asafiev, the musicologist. Scriabin's seven-room apartment was a mecca for foreign visitors — Gordon Craig, Albert Coates, Emil Cooper, Pablo Casals, Ferruccio Busoni — but it was also a center for Russians. These contrasted from the old aristocracy with its pitterpat of princes and princesses, to the people of the theatre, to the symbolist poets.</p>

                <p>Poets formed a special part of Scriabin's life. He was, after all, himself a poet. The whole literary temperament of the period revolved around these symbolists — Ivanov, Blok, Baltrushaitis, Bryussov, Biely. And they all wrote and spoke about Scriabin. Balmont, the giant redheaded leader of the movement, sang in a pamphlet called "Light and Sound in Nature and the Color Symphony of Scriabin":</p>

                <blockquote style="font-style: italic; margin: 20px 0; padding-left: 20px; border-left: 2px solid #666;">"Scriabin is the singing of a falling moon. Starlight in music. A flame's movement. A burst of sunlight. The cry of soul to soul... a singing illumination of the air itself, in which he himself is a captive child of the gods... All his music is light itself."</blockquote>

                <p>The intelligentsia also all knew Balmont's often quoted description of Scriabin's playing: "It is not a piano he plays, but a beautiful woman, and he caresses her."</p>

                <p>Scriabin by then was truly renowned, musically famous the world over. Pianists were brought to him for approbation. Artur Rubinstein was presented at 17. He wanted to be a "Scriabinist," as the term then went fashionably. So was Vladimir Horowitz, who in actual fact has become something of a Scriabinist with several magnificent recordings of the music to his credit.</p>

                <p>Works by other composers were brought to Scriabin's desk for comment, approval, or help. Behind his facade of politeness, his judgments of others were harsh and contemptuous. He called Prokofiev "trash," Rachmaninoff "boiled ham" (his music, that is), and he detested Stravinsky. "Minimum tvorchestva," a minimum of creativity, he said of him, implying a maximum of fabrication. "How busy Petrushka is. It's a toy, a plaything. What a mass of insolence... minimum tvorchestva."</p>

                <p>Suddenly Scriabin's life had run its course at the height of his powers. On his deathbed, when a pimple on his lip had turned into a furuncle and this in turn led to blood poisoning, Scriabin called out "eto katastrofa" (this is a catastrophe). He meant simply he had not finished his "Mysterium."</p>

                <p>Easter week of 1915 was blazingly sunlit. The bells rang all day. And Scriabin's funeral was a social affair. Mountains of flowers covered the coffin. All Moscow attended. Jams of people lined up outside the apartment and the church. For Scriabin's friends, the intimate circle, his death was tragic. As Sabaneeff wrote, "Our sun had gone out. We the satellites had no planet."</p>

                <img src="images/issue2/item2/scriabin10.jpg" alt="Scriabin's grave">
                <figcaption>A cloud of followers and friends (and enemies) trooped after Scriabin's coffin to the fashionable Novodevichy cemetery (where the first scene of "Boris Godunov" is set) high in the Sparrow Hills, where Napoleon first saw "Moscou, cité Asiatique..."</figcaption>

                <p>After the October Revolution of 1917, a violent reaction set in in Russia against Scriabin. He was denounced as an "enemy of socialism" and Shostakovich called him "our bitterest musical enemy." By 1932 however, Scriabin's ghost was reprieved from its prison of hate. Today in Soviet Russia you can hear all-Scriabin recitals, and they will be completely sold out. Several musical schools carry his name, and his melodies are incorporated copiously in sound tracks of Soviet movies.</p>

                <p>Now in the U.S., after an interlude in public performances of his music, to quote Horowitz, "the time has come for a re-hearing of Scriabin's music which has so vastly enriched our piano literature."</p>

                <p>To today's listener, Scriabin still touches nerves of esthetic beauty. Both consciously and unconsciously he explored the furtherest reaches of musical possibility. He was one of the strangest phenomena that ever existed in music, and he returns to us again and again.</p>

                <hr style="margin: 25px 0; border: none; border-top: 1px solid #666;">

                <p style="font-size: 1.1em; text-align: center;"><strong>Now <a href="#" onclick="openItemByNumber(2, 3, event); return false;" style="color: var(--issue-accent, #9370DB);">listen to Scriabin's music</a> on the enclosed record, as played especially for Aspen Magazine by Daniel Kunin.</strong></p>

                <p style="font-size: 0.85em; margin-top: 20px; padding-top: 15px; border-top: 1px solid #444;">Original format: Twenty-four page booklet, 4-3/4 by 6-1/8 inches.</p>
            </div>`,
            size: 'large'
        }
    ],
    '2-3': [
        {
            id: 'scriabin-recording-side-a',
            name: 'Side A: Preludes',
            type: 'text',
            extension: 'txt',
            panelType: 'audio-panel',
            panelSize: { width: 380, height: 520 },
            panelTitle: { left: '♫ Audio', right: 'SIDE A' },
            content: `<div class="audio-panel"><div class="audio-body"><section class="audio-artist-section"><div class="artist-header"><div class="album-art-container"><img src="https://ubu.com/aspen/aspen2/images/audio2a.gif" alt="Vinyl Record" class="audio-album-art"><div class="audio-vinyl-deco"></div></div><div class="artist-info"><h2 class="artist-name">Daniel Kunin</h2><p class="album-title"><em>performs</em> <strong>Works by Alexander Scriabin</strong></p><p class="album-credits">8" 33⅓ rpm Stereophonic Flexi-Disc<br>Recorded March 23, 1966 at Steinway Hall</p></div></div><div class="track-list"><div class="track-item" data-audio-url="https://ubu.com/media/sound/aspen/mp3/scriabinPrelIntro.mp3" data-track-title="Introduction (narration by Faubion Bowers)" data-track-duration="0:54"><div class="track-info"><span class="track-title"><em>Introduction (narration by Faubion Bowers)</em></span><span class="track-subtitle">0:54</span></div><span class="track-play-icon">▶</span></div><div class="track-item" data-audio-url="https://ubu.com/media/sound/aspen/mp3/scriabinPrel1.mp3" data-track-title="Prelude E Major, Op. 11, No. 9" data-track-duration="1:32"><div class="track-info"><span class="track-title"><em>Prelude E Major, Op. 11, No. 9</em></span><span class="track-subtitle">1:32</span></div><span class="track-play-icon">▶</span></div><div class="track-item" data-audio-url="https://ubu.com/media/sound/aspen/mp3/scriabinPrel2.mp3" data-track-title="Prelude G♭ Major, Op. 11, No. 13" data-track-duration="1:10"><div class="track-info"><span class="track-title"><em>Prelude G♭ Major, Op. 11, No. 13</em></span><span class="track-subtitle">1:10</span></div><span class="track-play-icon">▶</span></div><div class="track-item" data-audio-url="https://ubu.com/media/sound/aspen/mp3/scriabinPrel3.mp3" data-track-title="Prelude D♭ Major, Op. 11, No. 15" data-track-duration="1:37"><div class="track-info"><span class="track-title"><em>Prelude D♭ Major, Op. 11, No. 15</em></span><span class="track-subtitle">1:37</span></div><span class="track-play-icon">▶</span></div><div class="track-item" data-audio-url="https://ubu.com/media/sound/aspen/mp3/scriabinPrelAfter.mp3" data-track-title="Afterword (narration by Faubion Bowers)" data-track-duration="0:31"><div class="track-info"><span class="track-title"><em>Afterword (narration by Faubion Bowers)</em></span><span class="track-subtitle">0:31</span></div><span class="track-play-icon">▶</span></div></div></section></div></div>`,
            size: 'medium'
        },
        {
            id: 'scriabin-recording-side-b',
            name: 'Side B: Tenth Sonata',
            type: 'text',
            extension: 'txt',
            panelType: 'audio-panel',
            panelSize: { width: 380, height: 400 },
            panelTitle: { left: '♫ Audio', right: 'SIDE B' },
            content: `<div class="audio-panel"><div class="audio-body"><section class="audio-artist-section"><div class="artist-header"><div class="album-art-container"><img src="https://ubu.com/aspen/aspen2/images/audio2b.gif" alt="Vinyl Record" class="audio-album-art"><div class="audio-vinyl-deco"></div></div><div class="artist-info"><h2 class="artist-name">Daniel Kunin</h2><p class="album-title"><em>performs</em> <strong>Works by Alexander Scriabin</strong></p><p class="album-credits">Recorded March 23, 1966 at Steinway Hall</p></div></div><div class="track-list"><div class="track-item" data-audio-url="https://ubu.com/media/sound/aspen/mp3/scriabinSonataIntro.mp3" data-track-title="Introduction (narration by Faubion Bowers)" data-track-duration="1:00"><div class="track-info"><span class="track-title"><em>Introduction (narration by Faubion Bowers)</em></span><span class="track-subtitle">1:00</span></div><span class="track-play-icon">▶</span></div><div class="track-item" data-audio-url="https://ubu.com/media/sound/aspen/mp3/scriabinSonata.mp3" data-track-title="Tenth Sonata, Op. 70" data-track-duration="12:35"><div class="track-info"><span class="track-title"><em>Tenth Sonata, Op. 70</em></span><span class="track-subtitle">12:35</span></div><span class="track-play-icon">▶</span></div></div></section></div></div>`,
            size: 'medium'
        }
    ],
    '2-4': [
        {
            id: 'ski-racing-essay',
            name: 'Ski Racing',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 560, height: 780 },
            content: `<div class="panel-text">
                <h2>Ski Racing: Edging the Possible</h2>
                <p class="byline">by Martin Luray</p>

                <p>This piece explores the psychology and motivations behind competitive ski racing, examining why athletes pursue such a dangerous sport and what drives their obsessive dedication.</p>

                <p>Ski racing centers on one concept: <em>challenge</em>. Athletes constantly pursue "staying on the edge of what is possible," pushing physical and mental boundaries to discover their own limits. The margin between victory and disaster is measured in hundredths of a second, in centimeters of edge angle, in the split-second decision to commit fully to a turn.</p>

                <p>What it takes: Intense, solitary training over years. Summers spent on glaciers in Chile and New Zealand, chasing snow while their peers vacation. Thousands of runs through the same gates, building muscle memory until technique becomes instinct. Absolute concentration during races. Mental dexterity as much as physical strength. Exceptional willpower and will to win.</p>

                <blockquote>"The only moment I really love is during a race, and afterwards I fall into a sort of a hole." — Francois Bonlieu</blockquote>

                <p>Luray interviews several top racers about their motivations. They speak of addiction to speed, to the feeling of being completely present in the moment, to the strange peace that comes at the edge of control. They describe the anticlimax that follows competition—the emptiness that sets in when the adrenaline fades.</p>

                <p>The article draws parallels between ski racing and mountain climbing, noting both demand total absorption and personal limit-testing. Both attract people for whom ordinary life feels insufficient.</p>
            </div>`,
            size: 'large'
        }
    ],
    '2-5': [
        {
            id: 'robert-murrays',
            name: 'The Robert Murrays',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 560, height: 780 },
            content: `<div class="panel-text">
                <h2>The Robert Murrays: The Adaptable House</h2>
                <p class="byline">by Peggy Clifford • Photos by John Macauley Smith</p>

                <p>This article profiles the Aspen home of Robert and Erika Murray and their three children. The house serves as both residence and creative workspace for the playwright and designer-weaver couple.</p>

                <p>The Murray residence exemplifies organic, livable architecture. Situated among sagebrush and aspen trees, it features rough board-and-batten exterior with angular design. Interiors blend contemporary and Victorian elements, prioritizing comfort and personality over formal arrangement. The home "adapts to the ebb and flow of living, instead of imposing itself on its inhabitants."</p>

                <p>Key spaces include a studio filled with creative materials, a compact but functional kitchen, and a dining room doubling as playroom. A rear deck provides the most significant living area, oriented for winter sun.</p>

                <p><strong>Robert Murray</strong> is a playwright-in-residence at Yale University. His philosophical approach emphasizes moral complexity in drama, exploring how "the bad guys" and "good guys" constantly exchange roles. He's developing a play about the Donner Party tragedy.</p>

                <p><strong>Erika Murray</strong> is a skilled weaver and designer who creates everything from textiles to innovative mixed-media art. Her work balances practicality with inventiveness.</p>

                <p>The article concludes with recipes for an elegant dinner party, featuring Cold Plum Soup, Boeuf Braise with Spätzle, and Mousse au Chocolat.</p>
            </div>`,
            size: 'large'
        }
    ],
    '2-6': [
        {
            id: 'farewell-canyon-intro',
            name: 'Introduction',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 520, height: 440 },
            content: `<div class="panel-text">
                <h2>Farewell to a Canyon</h2>
                <p class="byline">Anonymous</p>
                <p>This article documents the planned destruction of Glenwood Canyon in Colorado to make way for an Interstate highway.</p>
                <p>Glenwood Canyon is a spectacular twelve-mile gorge carved by the Colorado River near Glenwood Springs. Its beauty once inspired the state legislature to ban billboards there, and even inspired the Vista Dome train design.</p>
                <p><em>Open the sections below for the full argument.</em></p>
            </div>`,
            size: 'medium'
        },
        {
            id: 'farewell-canyon-plan',
            name: 'The Highway Plan',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 500, height: 400 },
            content: `<div class="panel-text">
                <h3>The Highway Plan</h3>
                <p>Highway officials planned to convert the narrow, winding canyon road into a four-lane interstate expressway, requiring blasting through cliffs and removing riverside vegetation.</p>
                <p>The project would require moving millions of cubic yards of rock, destroying cottonwoods, Russian olives, and other native vegetation that shade the river.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'farewell-canyon-beauty',
            name: 'What Will Be Lost',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 500, height: 420 },
            content: `<div class="panel-text">
                <h3>What Will Be Lost</h3>
                <p>The author argues that the existing road's curves provide "surprise views at every curve"—a journey of revelation as each bend opens new vistas of river, cliff, and sky.</p>
                <blockquote>"We'd rather ruin a beautiful canyon" for minor savings per motorist.</blockquote>
                <p>Progress measured in minutes saved cannot account for beauty destroyed.</p>
            </div>`,
            size: 'small'
        }
    ],
    '2-7': [
        {
            id: 'young-outs-intro',
            name: 'Introduction',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 540, height: 440 },
            content: `<div class="panel-text">
                <h2>The Young Outs vs. The Establishment</h2>
                <p class="byline">17 excerpts from Aspen Film Conference papers</p>
                <p>This collection presents 17 voices from a pivotal 1960s debate about cinema's future, examining tensions between established Hollywood and emerging young filmmakers.</p>
                <p>Contributors include Lionel Trilling, Stanley Hirsin, Abby Mann, Norman Corwin, Robert Blumofe, James Blue, Arthur Knight, John Burchard, David T. Bazelon, Robert Osborn, Albert & David Maysles, Jean Renoir, Carroll Baker, Eva Marie Saint, Dr. Karl Menninger, Jack Garfein, and Richard Dyer MacCann.</p>
                <p><em>Open individual contributor panels below to read each perspective.</em></p>
            </div>`,
            size: 'medium'
        },
        {
            id: 'young-outs-trilling',
            name: 'Lionel Trilling',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 360 },
            content: `<div class="panel-text">
                <h3>Lionel Trilling</h3>
                <p class="byline">Author, Critic</p>
                <p>Argues that cinema remains uniquely constrained despite technical advancement, comparing it to the mythological figure Andromeda—potentially great but in chains due to commercial pressures.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'young-outs-hirsin',
            name: 'Stanley Hirsin',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 360 },
            content: `<div class="panel-text">
                <h3>Stanley Hirsin</h3>
                <p class="byline">Filmmaker</p>
                <p>"The only progress that's going to come is when the old film makers realize that the young film makers just want to make good films."</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'young-outs-mann',
            name: 'Abby Mann',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 360 },
            content: `<div class="panel-text">
                <h3>Abby Mann</h3>
                <p class="byline">Screenwriter</p>
                <p>"Do the things that you feel most deeply, because I think that's the best chance of it being done."</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'young-outs-corwin',
            name: 'Norman Corwin',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 360 },
            content: `<div class="panel-text">
                <h3>Norman Corwin</h3>
                <p class="byline">Author, Dramatist</p>
                <p>Contrasts the Establishment's financial security with creative timidity against young filmmakers' resourcefulness and willingness to experiment despite limited budgets.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'young-outs-blumofe',
            name: 'Robert Blumofe',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 360 },
            content: `<div class="panel-text">
                <h3>Robert Blumofe</h3>
                <p class="byline">United Artists VP</p>
                <p>Defends industry practices, explaining banking constraints and fiduciary obligations while acknowledging the need for emerging talent.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'young-outs-blue',
            name: 'James Blue',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 360 },
            content: `<div class="panel-text">
                <h3>James Blue</h3>
                <p class="byline">Filmmaker</p>
                <p>Emphasizes that emerging creators need "a growing awareness on the part of the audience of what is being done and what is possible to be done in the film."</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'young-outs-knight',
            name: 'Arthur Knight',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 360 },
            content: `<div class="panel-text">
                <h3>Arthur Knight</h3>
                <p class="byline">Hollywood Museum Curator</p>
                <p>Traces artistic evolution across mediums, noting that film provokes passionate responses, suggesting vitality in the medium's development.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'young-outs-burchard',
            name: 'John Burchard',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 360 },
            content: `<div class="panel-text">
                <h3>John Burchard</h3>
                <p class="byline">MIT Dean</p>
                <p>Stresses that "art is a dialogue, not a monologue" and warns against innovation pursued merely for novelty's sake.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'young-outs-maysles',
            name: 'Albert & David Maysles',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 380 },
            content: `<div class="panel-text">
                <h3>Albert & David Maysles</h3>
                <p class="byline">Producer-Filmmakers</p>
                <p><strong>Albert:</strong> "Without this kind of independence, you might just as well be selling insurance."</p>
                <p><strong>David:</strong> Champions "Direct Cinema" as superior to traditional documentary, allowing audiences to draw their own conclusions.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'young-outs-renoir',
            name: 'Jean Renoir',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 360 },
            content: `<div class="panel-text">
                <h3>Jean Renoir</h3>
                <p class="byline">Director</p>
                <p>Emphasizes flexibility within structure, cautioning about the psychological fragility of actors who "must be loved or die."</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'young-outs-baker',
            name: 'Carroll Baker',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 360 },
            content: `<div class="panel-text">
                <h3>Carroll Baker</h3>
                <p class="byline">Actress</p>
                <p>Challenges assumptions about stars, highlighting the intensive work female performers undertake despite shorter career spans.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'young-outs-menninger',
            name: 'Dr. Karl Menninger',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 360 },
            content: `<div class="panel-text">
                <h3>Dr. Karl Menninger</h3>
                <p class="byline">Psychiatrist</p>
                <p>"I think movies educate people, inform people, enlighten people, correct people's prejudices."</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'young-outs-garfein',
            name: 'Jack Garfein',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 360 },
            content: `<div class="panel-text">
                <h3>Jack Garfein</h3>
                <p class="byline">Producer-Director</p>
                <p>Argues that beyond documentary realism, cinema requires poetic expression to convey profound human experiences.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'young-outs-maccann',
            name: 'Richard Dyer MacCann',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 360 },
            content: `<div class="panel-text">
                <h3>Richard Dyer MacCann</h3>
                <p class="byline">Critic, Teacher</p>
                <p>Suggests film's frontier lies in poetry and revelation rather than additional information, serving humanity's highest aspirations.</p>
            </div>`,
            size: 'small'
        }
    ],

    // ========================================
    // ISSUE 3: THE POP ART ISSUE
    // ========================================
    '3-1': [
        {
            id: 'box-description',
            name: 'Box',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 560, height: 260 },
            content: `<div class="panel-text small">
                <p><strong>Box.</strong> Hinged box, 9-1/2 by 12-1/2 by 3/4 inches. Imitates a brand-name detergent box on front and back. An ad for Verve Records is printed inside the bottom. Contains sections 2 through 11, and ads.</p>
            </div>`,
            size: 'small'
        }
    ],
    '3-3': [
        {
            id: 'bandstand-page-1',
            name: 'Page 1',
            type: 'text',
            extension: 'txt',
            panelType: 'letterprint-panel',
            panelSize: { width: 700, height: 650 },
            content: `<div class="letterprint-panel">
                <div class="panel-content">
                    <header class="letterprint-letterhead">
                     <div class="letterprint-title-block">
                        <h1 class="letterprint-title">The View from the Bandstand</h1>
                        <p class="letterprint-byline">by <span class="autor">Lou Reed</span></p>
                    </div>
                    </header>

                   

                    <article class="letterprint-body">
                    <div class="letterhead-tagline">Sheet 1 of 4</div>

                     <div class="letterprint-verse">
                            <p>Life among the Poobahs or ""I love you Eddie, but so does Betty, 'cause you're such a handsome guy.... "</p>   
                    </div>

                        <p>Of course it had to happen, it really had to happen, it was the natural end to Beethoven's Ninth. Everyone was getting sicker and looking like a wolverine while the people pushed colleges. Dirty buildings with lawns for people to lie on blankets. Well-groomed wasps or purposefully disheveled sensitives reading Spengler. But meanwhile everything was dead. Writing was dead, movies were dead. Everybody sat like an unpeeled orange. But the music was so beautiful.</p>

                        <p>All the bastards that you were supposed to feel sorry for and fight wars for were screaming, "Look at the freaks in Central Park with transistors up their heads. " Tom Wolfe drew clever cartoons and people admired his vocabulary, forgetting he was dead and sucking blood. William B. Williams, circa 1400, appeared on David Susskind, benevolent, genial ("Please don't hate me, I must play the devil's advocate") trying to put down Phil Spector, maker of the beautiful music with those beautiful drum tag endings, Phillie's drummers reaching at the end of each chorus for the moment. And William B. wanted to tell Phil about coloured music, with his slick parted hair and tie pins and Nat King Cole mumblings.</p>

                        <p>And through all those years were those beautiful rock groups, tweeting and chirping like mesmerized sparrows, and if you weren't dead, you psyched in now, because it was now and no one had made a good book, a good movie, just bullshit over and over. Only the music, and now Robert Lowell, up for a poetry prize without a decent word ever written. The only decent poetry of this century was that recorded on rock-and-roll records. Everybody knew that. Who you going to rap with. Little Bobby Lowell or Richard Penniman alias Little Richard, our thrice-retired preacher. The incomparable E. McDaniels, otherwise known as Bo Diddley.</p>

                        <p>Giving Robert Lowell any kind of poetry prize is obscene. Ditto worrying about Ezra Pound. And the Yale Poetry series. The colleges are meant to kill. Four years in which to kill you. And if you don't extend your stay, the draft, by and for old people, waits to kill you. Kill your instincts, your love, the music. The music is the only live, living thing. Draft only those over forty. It's their war, let them kill each other.</p>

                        <p>The music going on and on. When Johnny Ace died, everyone was sad. Black arm bands in school. The early fifties, the first race music to make it to N. Y. white station. Alan Freed, the great father, clipped, fast speech and table pounding. The Jesters, Diablos, Coney Island Kids, Elica and the Rockaways. Old people in Hollywood rock-and-roll movies wearing their pants around their nipples.</p>
                    
                        <div class="letterprint-verse">
                            <p>	""OOOOooooooohhhh wwwwhhhheeeeeee oooohhh, it's later for you baby. "</p> 
                            <p>	""Fred you can't go to N.Y. and expect to live on $75 a week. "</p>     
                    </div>
                       
                    </article>

                    <div class="letterprint-page-number">— 1 —</div>
                </div>
            </div>`,
            size: 'medium'
        },
          {
            id: 'bandstand-image-1',
            name: 'Bandstand Image 1',
            type: 'image',
            extension: 'gif',
            url: 'https://www.ubu.com/aspen/aspen3/images/bandstand1.gif',
            // caption: 'The View from the Bandstand - Image 1',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 200, height: 260 }
        },
        {
            id: 'bandstand-page-2',
            name: 'Page 2',
            type: 'text',
            extension: 'txt',
            panelType: 'letterprint-panel',
            panelSize: { width: 700, height: 650 },
            content: `<div class="letterprint-panel">
                <div class="panel-content">
                    <div class="letterhead-tagline">Sheet 2 of 4</div>

                    <article class="letterprint-body">
                    <p> The dead way of doing it, it, the word it, no talking, titillation, but no coming across. And William B. Williams knows coloured music. The only poetry of the last 20 years was and is in the music on the radio. The colleges have to be destroyed. They're dangerous. Music appreciation courses. Metaphysical poetry. Theology. Playboy jazz polls. Tests. Papers. Psychological tests. Doctors trying to "cure" the freaks while they gulp pills. Rushing with the music. It's the music that kept us all intact. It's the music that kept us from going crazy. Folk music. That's music on the radio. You should have two radios. In case one gets broken. Live music is bad these days because records are better. Life in a speaker. </p>

                    <p>Rock-and-roll gobbled up all influences. Better blues musicians than the folk blues people. Better electronic music than the electronic people (i.e. England's the Who; N.Y. 's Velvet Underground.) Classical music's so simple. Really, anyone can write it. Anyone. It's a phase like teething. If you tie a contact mike to a new-born baby and spin it by the umbilical cord, think of the sound. The freaks are winning, there's no doubt about it, everyone better empty their pockets.</p>

                    <p>In the fifties there was the four chord school, C, Am, F, G. If you knew these you could play 400 songs and the top 20 - "Blanche, " "Why Don't You Write Me, " "In the Still of the Night. " Elvis was three chords, E, A, B. 7 billion groups, the music was inescapable, it sank into everyone's blood and Fender was the guitar. Then for awhile bullshit music. Pat Boone. Pat Boone imitating, covering every Fats Domino and Little Richard Record, putting down the freaks. White bucks and Columbia Teachers College ("I'd rather see my children dead than live under communism"). Balding Pat.</p>

                        <div class="letterprint-verse">
                        <p>woke up this morning with a feeling of despair
looking for my baby and she wasn't there
heard someone knockin and much to my surprise
there stood my baby lookin in my eyes
crazy little momma come knock knock knockin
just like she did before
ya ya ya ya ya
ya ya ya ya ya yae yi yayayayayaya
eeeeeeeeeeeeeeeeeeeeeeeeeiaeeeee</p>  
                      </div>

                      <p> How can they give Robert Lowell a poetry prize. Richard Wilbur. It's a joke. What about the EXCELLENTS, Martha end the Vandellas (Holland, Dozier, Holland; Jeff Barry, Wile Greenwich; Bachrach and David; Carol King and Gerry Goffin, the best song-writing teams in America. ) Will none of the powers that be realize what Brian Wilson did with THE CHORDS. Phil Spector being made out to be some kind of aberration when he put out the best record ever made, "You've Lost that Lovin Feeling. "</p>

                      <p>We all made love to the music. And the word love was used and used and used in all the music. Over used, again and again, because that's where it was at. Still lingering idiots over Cole Porter, cheap cocktail sentiment and wit, Julie Styne, Irving Berlin, Rodgers and Hammerstein.</p>

                        
                            <p>Rock-and-roll is honest. It's the only honest thing left. When a kid stands up and sings, he means it. There's no pretense, no academic garbage, no grant money. Just the truth.</p>
                    <div class="letterprint-quote">
                    <p> ""Shake it up baby."</p>
                    </div>
                                                                 

                      </article>

                    <div class="letterprint-page-number">— 2 —</div>
                </div>
            </div>`,
            size: 'medium'
        },
         {
            id: 'bandstand-image-2',
            name: 'Bandstand Image 2',
            type: 'image',
            extension: 'gif',
            url: 'https://www.ubu.com/aspen/aspen3/images/bandstand2.gif',
            // caption: 'The View from the Bandstand - Image 2',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 260, height: 200 }
        },
        {
            id: 'bandstand-page-3',
            name: 'Page 3',
            type: 'text',
            extension: 'txt',
            panelType: 'letterprint-panel',
            panelSize: { width: 700, height: 650 },
            content: `<div class="letterprint-panel">
                <div class="panel-content">
                    <div class="letterhead-tagline">Sheet 3 of 4</div>

                    <article class="letterprint-body">
                    <p>Bo Diddley, unheralded genius of our time, who developed guitar techniques and sounds that just now are being appropriated.</p>
                    <p>Today you know music when you play. But there'd be nothing now without then. And there was a reaction against the Broadway music, middle of the road radio cretin music. How sad Richie Valens died. Give him a prize.</p>
                        
                    <div class="letterprint-verse">
                            <p>	""ooohhhhhh Donna '/br'ooohhhhhh Donna"</p>
                        </div>

                        <p>Have you ever listened to "You've Lost That Lovin Feeling, " where the girls are saying oohhhh and suddenly, naturally, just right, come in with "Baby, " against Bill Medley's building vocal line. Repetition. Every head in America must know the last three drum choruses of "Dawn" by the Four Seasons. Paradiddles. Repetition.</p>

                        <p>Repetition is so fantastic, anti-glop. Listening to a dial tone in Bb, until American Tel & Tel messed and turned it into a mediocre whistle, was fine. Short waves minus an antenna give off various noises, band wave pops and drones, hums, that can be tuned at will and which are very beautiful. Eastern music is allowed to have repetition. That's ok for glops with strawhats and dulcimers between their blue legs... they don't listen to it, or see it, but they sanction it. Andy Warhol's movies are so repetitious sometimes, so so beautiful. Probably the only interesting films made in the U. S. Rock-and-roll films. Over and over and over. Reducing things to their final joke. Which is so pretty.</p>

                        <div class="letterprint-verse">
                            <p>	""Sally go 'round the roses '/br'roses they won't hurt you"</p>
                        </div>

                      
                        <p>The glops don't understand any of this. The glops are the people who run things. The professors and the critics and the people who give out awards. They don't understand that something important is happening. They can't hear it. Their ears are full of their own importance.</p>

                        <p>Pat Boone is a criminal. He took "Tutti Frutti" and made it safe for white people. He took the soul out of it and left nothing. That's what happens when the glops get hold of something real. They bleach it. They neuter it. They kill it.</p>
                    </article>

                    <div class="letterprint-page-number">— 3 —</div>
                </div>
            </div>`,
            size: 'medium'
        },
        {
            id: 'bandstand-image-3',
            name: 'Bandstand Image 3',
            type: 'image',
            extension: 'gif',
            url: 'https://www.ubu.com/aspen/aspen3/images/bandstand3.gif',
            // caption: 'The View from the Bandstand - Image 3',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 260, height: 340 }
        },
        {
            id: 'bandstand-page-4',
            name: 'Page 4',
            type: 'text',
            extension: 'txt',
            panelType: 'letterprint-panel',
            panelSize: { width: 700, height: 750 },
            content: `<div class="letterprint-panel">
                <div class="panel-content">
                    <div class="letterhead-tagline">Sheet 4 of 4</div>

                    <article class="letterprint-body">
                        <p>Andy Warhol understands repetition. His movies are about repetition. Eight hours of the Empire State Building. That's beautiful. That's what rock-and-roll does too—it repeats. It hypnotizes. It takes you somewhere else through the sheer power of repetition.</p>

                        <p>The colleges are useless. They don't teach anything worth knowing. They're just day care for grown-ups. If you want to learn something, go to a club. Listen to a band. That's where the education is. That's where the truth is being told.</p>

                        <div class="letterprint-divider line"></div>

                        <p>The tradition is breaking. All those old forms—poetry readings, gallery openings, academic journals—they're dead. Nobody cares anymore. The only thing that matters is what's happening right now, in the music, on the streets.</p>

                        <p>The Velvet Underground plays truth. Every note is true. There's no compromise, no selling out, no making it safe. Just the raw thing itself. That's what matters. That's all that matters.</p>

                        <div class="letterprint-quote">
                            <p>The sensory experience of rock-and-roll is more important than all the poetry ever written. When you feel that beat, when you hear that sound—that's when you know you're alive.</p>
                        </div>

                        <div class="letterprint-signature">Lou Reed</div>
                    </article>

                    <footer class="letterprint-colophon">
                        <strong>ASPEN No. 3 — Section 3</strong>
                        <p>Four sheets, 8½ × 11 inches, stapled at corner</p>
                        <p>The Pop Art Issue • Designed by Andy Warhol & David Dalton</p>
                    </footer>
                </div>
            </div>`,
            size: 'medium'
        },
        {
            id: 'bandstand-image-4',
            name: 'Bandstand Image 4',
            type: 'image',
            extension: 'jpg',
            url: 'https://www.ubu.com/aspen/aspen3/images/bandstand4.jpg',
            // caption: 'The View from the Bandstand - Image 4',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 260, height: 340 }
        }

    ],
    '3-2': [
        {
            id: 'music-man-folder',
            name: 'Music, Man',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>Music, Man, That's Where It's At.</strong> Folder, enclosing items 3 through 6; resembles a contemporary press kit for a rock and roll band.</p>
            </div>`,
            size: 'small'
        }
    ],
    '3-4': [
        {
            id: 'critics-desk-page-1',
            name: 'Page 1',
            type: 'text',
            extension: 'txt',
            panelType: 'letterprint-panel',
            panelSize: { width: 700, height: 650 },
            content: `<div class="letterprint-panel">
                <div class="panel-content">
                    <header class="letterprint-letterhead">
                     <div class="letterprint-title-block">
                        <h1 class="letterprint-title">The View from the Critic's Desk</h1>
                        <p class="letterprint-byline">by <span class="autor">Robert Shelton</span></p>
                    </div>
                    </header>

                    <article class="letterprint-body">
                    <div class="letterhead-tagline">Sheet 1 of 3</div>

                        <p>Shelton's essay celebrates the emergence of poet-musicians revolutionizing popular music in the mid-1960s. He argues that genuine avant-garde artistry now flourishes in pop music rather than academia, as serious poets like Bob Dylan reach mass audiences through rock and folk compositions.</p>

                        <p>The author documents a cultural shift where artists blur traditional boundaries—poets perform with rock bands, painters use cameras, and musicians write illustrated books. He describes 1966 rock concerts as "total art forms" combining music, poetry, dance, lighting, and film projections.</p>

                        <div class="letterprint-verse">
                            <p>"More people are listening to poetry at the moment than have in the history of mankind."</p>
                        </div>

                        <p>The essay argues that the place to find new poetry is on a pop record, as artists like Dylan bring modern poetry to the largest audience in history. This represents a fundamental transformation of cultural consciousness.</p>

                    </article>

                    <div class="letterprint-page-number">— 1 —</div>
                </div>
            </div>`,
            size: 'medium'
        },
        {
             id: 'critics-desk-image-1',
            name: 'Critics Desk Image 1',
            type: 'image',
            extension: 'gif',
            url: 'https://www.ubu.com/aspen/aspen3/images/criticsDesk1.gif',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 300, height: 340 }
        },
        {
            id: 'critics-desk-page-2',
            name: 'Page 2',
            type: 'text',
            extension: 'txt',
            panelType: 'letterprint-panel',
            panelSize: { width: 700, height: 650 },
            content: `<div class="letterprint-panel">
                <div class="panel-content">
                    <div class="letterhead-tagline">Sheet 2 of 3</div>

                    <article class="letterprint-body">
                        <p><strong>Bob Dylan</strong> receives extensive analysis as the voice bringing modern poetry to the largest audience. Shelton traces Dylan's evolution from protest songs to more personal, introspective material, noting his linguistic sophistication:</p>

                        <div class="letterprint-quote">
                            <p>"Woody Guthrie was a genius, but he wrote on only one level."</p>
                        </div>

                        <p>Dylan's work operates on multiple levels simultaneously, combining social commentary with deeply personal imagery. His influence has transformed what's possible in popular music.</p>

                        <p><strong>Eric Andersen</strong> emerges as a romantic lyricist addressing social phoniness and the search for authenticity in a conformist world.</p>

                        <p><strong>The Fugs</strong> represent the avant-garde shock poetry set to rock—direct descendants of Beat poetry translated into musical form, challenging bourgeois sensibilities.</p>

                        <p><strong>Simon & Garfunkel</strong> explore themes of alienation with sophisticated harmonies and literary lyrics that bridge folk and rock traditions.</p>

                    </article>

                    <div class="letterprint-page-number">— 2 —</div>
                </div>
            </div>`,
            size: 'medium'
        },
        {
            id: 'critics-desk-image-2',
            name: 'Critics Desk Image 2',
            type: 'image',
            extension: 'gif',
            url: 'https://www.ubu.com/aspen/aspen3/images/criticsDesk2.gif',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 300, height: 340 }
        },
        {
            id: 'critics-desk-page-3',
            name: 'Page 3',
            type: 'text',
            extension: 'txt',
            panelType: 'letterprint-panel',
            panelSize: { width: 700, height: 650 },
            content: `<div class="letterprint-panel">
                <div class="panel-content">
                    <div class="letterhead-tagline">Sheet 3 of 3</div>

                    <article class="letterprint-body">
                        <p><strong>Allen Ginsberg</strong> provides the crucial link between poetry, music, and raga rock fusion—the Beat generation's greatest poet now chanting mantras alongside rock musicians.</p>

                        <p>Other significant figures include <strong>Leonard Cohen</strong>, the Canadian poet-novelist turned singer; <strong>Rod McKuen</strong>, bridging popular and serious poetry; <strong>Phil Ochs</strong>, the political songster; and <strong>Richard Farina</strong>, whose early death cut short a brilliant career.</p>

                        <div class="letterprint-divider line"> </div>

                        <p>The essay concludes that we are witnessing an unprecedented moment in cultural history. The barriers between high and low art have collapsed. Poetry is no longer the province of little magazines and university quarterlies but thunders from transistor radios and fills concert halls.</p>

                        <div class="letterprint-verse">
                            <p>"Rock concerts have become total art forms—combining music, poetry, dance, lights, and film into multimedia celebrations."</p>
                        </div>

                        <p>This is the democratization of poetry through technology and popular culture. The revolution will be broadcast.</p>

                    </article>

                    <div class="letterprint-page-number">— 3 —</div>
                </div>
            </div>`,
            size: 'medium'
        },
        {
            id: 'critics-desk-image-3',
            name: 'Critics Desk Image 3',
            type: 'image',
            extension: 'gif',
            url: 'https://www.ubu.com/aspen/aspen3/images/criticsDesk3.gif',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 300, height: 340 }
        },
        
        {
            id: 'critics-desk-image-4',
            name: 'Critics Desk Image 4',
            type: 'image',
            extension: 'gif',
            url: 'https://www.ubu.com/aspen/aspen3/images/criticsDesk4.gif',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 300, height: 340 }
        }
    ],
    '3-5': [
        {
            id: 'dance-floor-page-1',
            name: 'Page 1',
            type: 'text',
            extension: 'txt',
            panelType: 'letterprint-panel',
            panelSize: { width: 700, height: 650 },
            content: `<div class="letterprint-panel">
                <div class="panel-content">
                    <header class="letterprint-letterhead">
                     <div class="letterprint-title-block">
                        <h1 class="letterprint-title">The View from the Dance Floor</h1>
                        <p class="letterprint-byline">by <span class="autor">Bob Chamberlain</span></p>
                    </div>
                    </header>

                    <article class="letterprint-body">
                    <div class="letterhead-tagline">Sheet 1 of 3</div>

                        <p>Chamberlain's piece captures an evening at San Francisco's Avalon Ballroom, describing the sensory and communal experience of a psychedelic dance event. The narrative follows the author from arrival through various performances, primarily focusing on The Blues Project.</p>

                        <div class="letterprint-verse">
                            <p>"IT'S ALL OKAY"</p>
                        </div>

                        <p>The author describes the venue's physical features—mirrors, chandeliers, spring dance floor, and elaborate light shows with strobe effects and ultraviolet installations. The atmosphere is electric, transformative.</p>

                        <p>A recurring message emphasizes that everyone belongs in this space. The environment is inclusive, non-judgmental—people of all backgrounds dance together in the pulsing light.</p>

                    </article>

                    <div class="letterprint-page-number">— 1 —</div>
                </div>
            </div>`,
            size: 'medium'
        },
         {
            id: 'dance-floor-image-1',
            name: 'Dance Floor Image 1',
            type: 'image',
            extension: 'gif',
            url: 'https://www.ubu.com/aspen/aspen3/images/danceFloor1.gif',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 260, height: 340 }
        },
        {
            id: 'dance-floor-page-2',
            name: 'Page 2',
            type: 'text',
            extension: 'txt',
            panelType: 'letterprint-panel',
            panelSize: { width: 700, height: 650 },
            content: `<div class="letterprint-panel">
                <div class="panel-content">
                    <div class="letterhead-tagline">Sheet 2 of 3</div>

                    <article class="letterprint-body">
                        <p>The piece features vivid sketches of various attendees—a young child who mirrors dancers' movements, learning the vocabulary of the body. A girl discovering her own body's potential for movement, transcending self-consciousness.</p>

                        <p>An African student dances to what Chamberlain calls "some interminable tribal epic"—the music triggering deep ancestral memories, connecting present to past.</p>

                        <div class="letterprint-divider line"> </div>

                        <p>The author explores how strobelight effects create sequential imagery—motion decomposed into frames, reality flickering between presence and absence. The light show synchronizes with the music, creating what he calls a shared artistic experience.</p>

                        <div class="letterprint-quote">
                            <p>"The boundaries between performer and audience dissolve in the pulsing light."</p>
                        </div>

                        <p>People sketch, paint faces with fluorescent paint, and play instruments alongside the band. The distinction between artist and spectator becomes meaningless.</p>

                    </article>

                    <div class="letterprint-page-number">— 2 —</div>
                </div>
            </div>`,
            size: 'medium'
        },
        {
            id: 'dance-floor-image-2',
            name: 'Dance Floor Image 2',
            type: 'image',
            extension: 'gif',
            url: 'https://www.ubu.com/aspen/aspen3/images/danceFloor2.gif',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 260, height: 340 }
        },
        {
            id: 'dance-floor-page-3',
            name: 'Page 3',
            type: 'text',
            extension: 'txt',
            panelType: 'letterprint-panel',
            panelSize: { width: 700, height: 650 },
            content: `<div class="letterprint-panel">
                <div class="panel-content">
                    <div class="letterhead-tagline">Sheet 3 of 3</div>

                    <article class="letterprint-body">
                        <p>Even the private security and police become absorbed into the scene, normalized through exposure rather than confrontation. The venue serves non-alcoholic refreshments—this is not about escape through substances but transformation through sensation.</p>

                        <p>Despite initial hesitation, dancers discover collective experience, forming human chains and moving as one organism. Individual identity merges with the crowd.</p>

                        <div class="letterprint-verse">
                            <p>"We are all dancing the same dance, breathing the same breath, feeling the same pulse."</p>
                        </div>

                        <p>The essay concludes with the author's observation that this event represents an emerging cultural shift toward outdoor, multi-band gatherings and community-centered celebration.</p>

                        <div class="letterprint-divider line"> </div>

                        <p>This is the future being born on the dance floor—not revolution through rhetoric but transformation through rhythm. The body knows what the mind cannot articulate.</p>

                    </article>

                    <div class="letterprint-page-number">— 3 —</div>
                </div>
            </div>`,
            size: 'medium'
        },
       
        
        {
            id: 'dance-floor-image-3',
            name: 'Dance Floor Image 3',
            type: 'image',
            extension: 'gif',
            url: 'https://www.ubu.com/aspen/aspen3/images/danceFloor3.gif',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 400, height: 300 }
        },
        {
            id: 'dance-floor-image-4',
            name: 'Dance Floor Image 4',
            type: 'image',
            extension: 'gif',
            url: 'https://www.ubu.com/aspen/aspen3/images/danceFloor4.gif',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 300, height: 400 }
        }
    ],
    '3-6': [
        {
            id: 'audio-peter-walker',
            name: 'Peter Walker - White Wind',
            type: 'text',
            extension: 'txt',
            panelType: 'audio-panel',
            panelSize: { width: 400, height: 480 },
            panelTitle: { left: '♫ Audio Walker', right: 'SIDE A' },
            content: `<div class="audio-panel">
<div class="audio-body">
<section class="audio-artist-section">
<div class="artist-header">
<div class="album-art-container">
<img src="https://ubu.com/aspen/aspen3/images/index3illo1.gif" alt="Vinyl Record" class="audio-album-art">
<div class="audio-vinyl-deco"></div>
</div>
<div class="artist-info">
<h2 class="artist-name">Peter Walker</h2>
<p class="album-title"><strong>White Wind</strong></p>
<p class="album-credits">Peter Walker, Guitar; Monty Dunn, Drums;<br>Bruce Longhorne, Bass Tambourine; Alex Lukeman, 12-String Drone</p>
</div>
</div>
<div class="track-list">
<div class="track-item" data-audio-url="https://ubu.com/aspen/aspen3/audio/walker.mp3" data-track-title="White Wind" data-track-duration="6:18">
<div class="track-info">
<span class="track-title"><strong>White Wind</strong></span>
<span class="track-subtitle">6:18</span>
</div>
<span class="track-play-icon">▶</span>
</div>
</div>
</section>
</div>
</div>`,
            size: 'medium'
        },
        {
            id: 'audio-john-cale',
            name: 'Velvet Underground - Loop',
            type: 'text',
            extension: 'txt',
            panelType: 'audio-panel',
            panelSize: { width: 400, height: 480 },
            panelTitle: { left: '♫ Audio Cale', right: 'SIDE B' },
            content: `<div class="audio-panel">
<div class="audio-body">
<section class="audio-artist-section">
<div class="artist-header">
<div class="album-art-container">
<img src="https://ubu.com/aspen/aspen3/images/index3illo1.gif" alt="Vinyl Record" class="audio-album-art">
<div class="audio-vinyl-deco"></div>
</div>
<div class="artist-info">
<h2 class="artist-name">Velvet Underground</h2>
<p class="album-title"><strong>Loop</strong></p>
<p class="album-credits">John Cale, Guitar and Feedback</p>
</div>
</div>
<div class="track-list">
<div class="track-item" data-audio-url="https://ubu.com/aspen/aspen3/audio/cale.mp3" data-track-title="Loop" data-track-duration="7:14">
<div class="track-info">
<span class="track-title"><strong>Loop</strong></span>
<span class="track-subtitle">7:14</span>
</div>
<span class="track-play-icon">▶</span>
</div>
</div>
</section>
</div>
</div>`,
            size: 'medium'
        }
    ],
    '3-7': [
        {
            id: 'rand-house-intro',
            name: 'Introduction',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 260, height: 200 },
            content: `<div class="panel-text">
                <h2>Homeward Bound: The Rand House</h2>
                <p class="byline">by Bob Chamberlain</p>
                <p>An interview with Chuck (32) and his Parisian wife Lydia (26) about building their own home near Aspen, Colorado, at the junction of Conundrum and Castle Creeks.</p>
                <p>Neither had prior building experience when they began. What they built became a testament to the counterculture's back-to-the-land dreams.</p>
                <p><em>Open the sections below for the full story.</em></p>
            </div>`,
            size: 'medium'
        },
        {
            id: 'rand-house-construction',
            name: 'The Building Process',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 500, height: 420 },
            content: `<div class="panel-text">
                <h3>The Building Process</h3>
                <p>They used lodge pole pine beams from nearby forests and stones from local rock slides. Their philosophy emphasized natural materials—wood, glass, and stone—while avoiding plaster, paint, and plywood.</p>
                <p>One summer for the foundation and stone walls (over 7 feet tall). Another getting the roof installed. Years of finishing work between.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'rand-house-interior',
            name: 'The Interior',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 500, height: 420 },
            content: `<div class="panel-text">
                <h3>The Interior</h3>
                <p>The house includes a redwood bathroom, an unplanned sun porch, and a circular stairway. They furnished it with artifacts collected during world travels—Indian statuary, Moroccan brass, Afghan rugs.</p>
                <p>Every object tells a story; together they create a home unlike any other in the valley.</p>
            </div>`,
            size: 'small'
        }
    ],
    '3-8': [
        {
            id: 'powers-collection-intro',
            name: "12 Paintings from the Powers' Collection",
            type: 'text',
            extension: 'txt',
            panelSize: { width: 440, height: 480 },
            content: `<div class="panel-text">
                <p class="byline">Annotated by Thomas Powers</p>
                <p>Twelve cards reproducing artworks in the collection of Thomas Powers, with artist statements and collector's annotations on the reverse of each card.</p>
                <p>This collection represents the cutting edge of 1960s art: Pop Art, Op Art, Abstract Expressionism, and Minimalism—all represented through high-quality reproductions.</p>
            </div>`,
            size: 'medium'
        },
        {
            id: 'powers-rosenquist',
            name: '1. James Rosenquist - Lanai',
            type: 'image',
            extension: 'jpg',
            url: 'https://ubu.com/aspen/aspen3/images/powersRosenquist.jpg',
            panelSize: { width: 460, height: 620 },
            content: `<div class="panel-text">
                <h3>LANAI by James Rosenquist</h3>
                <div class="artist-quote">
                    <p>"First of all, most of my pictures are about nonobjective art, although that does not mean they look non-objective. I use objects for the benefit of the viewer, to relate space and color.</p>
                    <p>Since 1960, I have been concerned with the space that falls forward, out of the picture. This follows after the abstract-expressionist idea of an all-over-surface painting, as a wall.</p>
                    <p>I am not interested in purity; I am interested in clarity. The objects in the painting are used to sustain a color and space idea, so that I am able to finish the painting instead of being guided by a passion at a particular moment.</p>
                    <p>'Lanai' is Hawaiian for front porch." — Rosenquist</p>
                </div>
                <div class="section-divider"></div>
                <div class="curator-note">
                    <p>If you look for identifiable objects in this huge painting (it's 18 feet by 5 feet), you will find peaches, a spoon, an upside-down car, wallpaper, a nude girl by a swimming pool ladder, and part of a pencil. Art is not nature, and Rosenquist has not painted nature. This is not a painting of things. Once painted on the canvas, a peach becomes an artistic form.</p>
                    <p>The peaches are warm and luscious at one end; the girl, for all her shapely curves, is cold, metallic, faceless—thus impersonal. In Rosenquist's work, the viewer is always a co-participant. The longer you look at this painting, the more layers of personal meaning it takes on. — Powers</p>
                </div>
            </div>`
        },
        {
            id: 'powers-riley',
            name: '2. Bridget Riley - Intake',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/powersRiley.gif',
            panelSize: { width: 460, height: 580 },
            content: `<div class="panel-text">
                <h3>INTAKE by Bridget Riley</h3>
                <div class="artist-quote">
                    <p>"Straight or curved, horizontal or vertical, parallel or divergent, all lines have a secret relation to emotion." — from a statement by Charles Blanc, quoted by Riley</p>
                </div>
                <div class="section-divider"></div>
                <div class="curator-note">
                    <p>Optical art is very much in vogue since Bill Seitz collected a show called "The Responsive Eye" at the Museum of Modern Art in New York. For my taste, the best artists of this school are limited to Vasarely, the father of it all, Larry Poons, Soto, and Bridget Riley.</p>
                    <p>Riley is a tiny, bright, intense young woman with a passion for perfection in her work. She often makes many drawings of a planned work before she starts on her main structure.</p>
                    <p>"Intake" speaks for itself. Since it is executed in black and white, it reproduces well. What one cannot feel in reproduction are its large size and the stark whiteness of the stretcher against the very black image. This painting moves constantly. The effect you see results from the image thrown on the retina of your eyes, and partly from parallax (the placing of our eyes by nature about two inches apart, so they do not see the same image at exactly the same moment).</p>
                    <p>Some people ask, "Doesn't it make you dizzy? How can you live with it?" No, it doesn't make me dizzy, but it is always fascinating because it never gets lost on a wall, as many classical paintings do. — Powers</p>
                </div>
            </div>`
        },
        {
            id: 'powers-laing',
            name: '3. Gerald Laing - AA-D',
            type: 'image',
            extension: 'jpg',
            url: 'https://ubu.com/aspen/aspen3/images/powersLaing.jpg',
            panelSize: { width: 460, height: 600 },
            content: `<div class="panel-text">
                <h3>AA-D by Gerald Laing</h3>
                <div class="artist-quote">
                    <p>"AA-D is an example of the very formal figurative painting with which I was involved in 1962-5. A painter whose work has always excited me is Paolo Uccello whose flat formal depiction yet strong concern with objective fact influenced my work strongly. AA-D is a painting of a drag racing car, and while a naive comparison can be made between the drag racer and Uccello's mounted knight, it is more pertinent to note that the compositional possibilities are similar. Organic anonymity coupled with mechanical identity are common to both.</p>
                    <p>AA-D was painted in London, at a time when most of my contemporaries were entranced by a Utopian dream of an America they had never visited, but which we all envisaged, with Hollywood's help, as a classless (boon to the English) bright society full of an optimistic naivete which made all things possible and was typified by the gleaming exotic and extravagant playthings which were heavily propagandized in Europe. Of these, drag racing was the wildest." — Laing</p>
                </div>
                <div class="section-divider"></div>
                <div class="curator-note">
                    <p>Gerald Laing uses an image that we see many times a day, but usually are unaware of—the image of the Benday dot. If you look at any newspaper photo with a magnifying glass, you will find that what you see as a picture is actually an optical illusion, created by a varying density of dots. Laing uses this image, but not the screen. He draws in each dot, and varies the size. By this combination of size and placement variation, he gets a feeling of intense activity and speed. — Powers</p>
                </div>
            </div>`
        },
        {
            id: 'powers-lichtenstein',
            name: '4. Roy Lichtenstein - Varoom',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/powersLichtenstein.gif',
            panelSize: { width: 460, height: 600 },
            content: `<div class="panel-text">
                <h3>VAROOM by Roy Lichtenstein</h3>
                <div class="artist-quote">
                    <p>"One of the things that interests me is solidifying an action, like an explosion—something that is ephemeral—formalizing or symbolizing it in concrete terms.</p>
                    <p>Another interest is the visual representation of sound such as 'Varoom!!' Some call it 'audio-scription.'</p>
                    <p>Explosions give me a perfect opportunity to do a completely abstract painting which seems, on the surface, to be realistic." — Lichtenstein</p>
                </div>
                <div class="section-divider"></div>
                <div class="curator-note">
                    <p>Lichtenstein also employs the dot image of the Benday screen. Unlike Laing, he does not vary the sizes of the dots, but spreads them uniformly; and unlike Laing does not paint in each dot but uses a uniform screen to produce them. Thus Laing uses dots to produce motion; Lichtenstein uses different dots to produce rest.</p>
                    <p>In "Varoom!" there is certainly a great punch of big action, but notice that the static dots provide the stationary background. The painting's action, its suddenness, and its violence are produced by a variety of elements—all the straight lines stretch out at wide angles from the action center. This creates a feeling of expansion in a 360-degree area that seems sudden and unexpected. The curving lines alongside the straight ones give the feeling that the still space (created by the static dots) is being shoved aside. The jagged center lines are shattered and explosive; the word VAROOM! in its visual image, its unstable placement of letters, its onomatopoeic quality, all combine to produce action. — Powers</p>
                </div>
            </div>`
        },
        {
            id: 'powers-noland',
            name: '5. Kenneth Noland - Mach II',
            type: 'image',
            extension: 'jpg',
            url: 'https://ubu.com/aspen/aspen3/images/powersNoland.jpg',
            panelSize: { width: 460, height: 540 },
            content: `<div class="panel-text">
                <h3>MACH II by Kenneth Noland</h3>
                <div class="artist-quote">
                    <p>"I do not like to comment on my paintings, except to answer technical questions. To talk about my work just takes me into another realm of expression and gives me another problem to think about. I really can't think of anything to say that would interest me and I can't imagine that it would interest anyone else." — Noland</p>
                </div>
                <div class="section-divider"></div>
                <div class="curator-note">
                    <p>Here is a giant painting, 17 feet on the horizontal axis of the triangle, 9 feet on the vertical. To hang it on a wall required the assistance of the builder of the house, who had to saw four inches from a beam. But it looks sensational!</p>
                    <p>Noland, a colorist who worked with Morris Louis, has gone on to new dimensions of color and shape relations, both in the images he paints and the shape of his canvases. His arrangement of color in tone, shade, and quantity, as well as inter-relationships within his canvas, are continually exciting.</p>
                    <p>Size alone works for the painting, but if the shape or color or image were wrong, size would be equally emphatic in making the work a woeful failure. — Powers</p>
                </div>
            </div>`
        },
        {
            id: 'powers-warhol',
            name: '6. Andy Warhol - 200 Campbell Soup Cans',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/powersWarhol.gif',
            panelSize: { width: 460, height: 640 },
            content: `<div class="panel-text">
                <h3>200 CAMPBELL SOUP CANS by Andy Warhol</h3>
                <div class="artist-quote">
                    <p>Malanga: But what is the truth about automation?<br>
                    Warhol: You don't have to think a lot.<br>
                    Malanga: Would you like to replace human effort?<br>
                    Warhol: Yes.<br>
                    Malanga: Why?<br>
                    Warhol: Because human effort is too hard.<br>
                    Malanga: What does human judgment mean to you?<br>
                    Warhol: Human judgment doesn't mean anything to me. Human judgment cannot exist in the world of automation. "Problems" must be "solved." Without judgment there can be no problems.<br>
                    Malanga: Dissect the meaning of automation.<br>
                    Warhol: Automation is a way of making things easy. Automation just gives you something to do.</p>
                </div>
                <div class="section-divider"></div>
                <div class="curator-note">
                    <p>Who wants to look at 200 Campbell Soup cans, 100 inches wide and 72 inches high—unless he is Mr. Dorrence or a Campbell stockholder? Of all the paintings I own, this is one of the most controversial.</p>
                    <p>The repetition, for example, has a rhythmic effect, and if you respond to rhythm and music at all, you simply can't ignore the power of this work. As you look, you become aware of a continuity that would not be possible in a smaller painting. There is also a variation that keeps your eye moving and comparing.</p>
                    <p>It is true that you can go to a supermarket and see a similar image, but it is even clearer that one who owned a John Constable landscape had only to look out his window to see such a scene. Art is not nature; it has a fully independent existence, and its success depends not on whether it pictures something else, but whether it makes a forceful artistic statement. — Powers</p>
                </div>
            </div>`
        },
        {
            id: 'powers-oldenburg',
            name: '7. Claes Oldenburg - Ghost Telephone',
            type: 'image',
            extension: 'jpg',
            url: 'https://ubu.com/aspen/aspen3/images/powersOldenburg.jpg',
            panelSize: { width: 460, height: 620 },
            content: `<div class="panel-text">
                <h3>GHOST TELEPHONE by Claes Oldenburg</h3>
                <div class="artist-quote">
                    <p>"The 'Ghost Telephone' was a canvas sketch made for a vinyl piece (December, 1962). Some of the best things about a piece are never seen by the spectators and collectors, like the insides, the sewing, and the sketches. I felt this way about the telephone sketch in canvas, and went ahead and showed it.</p>
                    <p>Since then, I have shown all-white, or 'ghost' objects, which have become a class of objects in themselves. Associations have fastened to them: they represent, f.ex., the invisible proletarian effort that lies behind each glossy industrial object. They're of the realm of shades; they're skeletal, they're history to the vinyl present; they're ideal to the vinyl fleshy. Doubles—they haunt the Home.</p>
                    <p>Like all my objects, this telephone is a fragment of the body. Like all the softies, a metaphor of the body, with insides and skin, and parts of the body lying just the other side of identification.</p>
                    <p>Myself, I think of the piece as a variation on a girl's torso, something left in my mind after looking at Brancusi's stuffed drainpipes." — Oldenburg</p>
                </div>
                <div class="section-divider"></div>
                <div class="curator-note">
                    <p>This is more a sculpture than a painting, although it has some painterly qualities about it. Oldenburg has used an object with nostalgic quality. It looks worn out. It looks beaten by those who did not have their coins returned; tired of conveying meaningless conversation and quarrelsome words. It is lifeless and carries the message of our society's continual obsolescence of objects. — Powers</p>
                </div>
            </div>`
        },
        {
            id: 'powers-poons',
            name: '8. Larry Poons - Reuben',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/powersPoons.gif',
            panelSize: { width: 460, height: 600 },
            content: `<div class="panel-text">
                <h3>REUBEN (as the Mississippi flows down to the sea) by Larry Poons</h3>
                <div class="artist-quote">
                    <p>"I can't think of anything right now, but if I do, I'll let you know." — Poons</p>
                </div>
                <div class="section-divider"></div>
                <div class="curator-note">
                    <p>Imagine an "optical" painting, 13 feet high and 8 feet wide. It can surely be called a monumental work of art! This is an unusual work for me, because I watched its gestation.</p>
                    <p>It started the way an architect starts a house—as a detailed plan on graph paper. Each ellipse or oval spot was placed on graph paper and given a number to establish the color relationships. Poons spent two months rearranging his plan and pattern on the large canvas. Sometimes I would walk into his studio to find him half-sitting on the arm of a wood bench, studying the unfinished work.</p>
                    <p>Toward the end of the second month, Poons phoned me and said, "I think it's finished." When I arrived at his studio, his attitude was entirely different—he was clearly interested. He liked the painting. And so did I.</p>
                    <p>"Reuben" is an optical painting, and so it dances before your eyes. The movement is caused by the relationship between the background color and the colors of the ovals and dots. But it is also active because of the variations in the colors of the ovals and dots, and their relative placement on the canvas. This is really a "jumping" painting. — Powers</p>
                </div>
            </div>`
        },
        {
            id: 'powers-johns',
            name: '9. Jasper Johns - Black Map',
            type: 'image',
            extension: 'jpg',
            url: 'https://ubu.com/aspen/aspen3/images/powersJohns.jpg',
            panelSize: { width: 460, height: 580 },
            content: `<div class="panel-text">
                <h3>BLACK MAP by Jasper Johns</h3>
                <div class="artist-quote">
                    <p>"I just made it like I make things. I really have nothing to say about it." — Johns</p>
                </div>
                <div class="section-divider"></div>
                <div class="curator-note">
                    <p>Johns is one of the founders of the Pop Art movement. The use of so commonplace a subject as a map emphasizes the popular image involved. The map, 44 inches high by 70 inches wide, is executed as a charcoal drawing except for the southeastern states that are done in black oils. It is necessary to look sharply to make out the names of these southern states. They seem condemned to anonymity as if their names were unspeakable.</p>
                    <p>The names of the other states are clearly identified, but executed in a variety of lettering styles that are different in size, form, placement, and shading, a characteristic of Johns' treatment of letters and numbers.</p>
                    <p>In the West, the faint form of a hand is seen, as though California has been touched by a divine hand—or perhaps a commentary on those who think this is so.</p>
                    <p>The drawing area is sensitively shaded and textured with painterly strokes that often seem calligraphic. An Oriental feeling is created by Johns' use of variation in the shades of black reminiscent of the Sumi ink painters of China and Japan, who recognize eight distinct shades of black. — Powers</p>
                </div>
            </div>`
        },
        {
            id: 'powers-dekooning',
            name: '10. Willem de Kooning - Woman',
            type: 'image',
            extension: 'jpg',
            url: 'https://ubu.com/aspen/aspen3/images/powersDekooning.jpg',
            panelSize: { width: 580, height: 780 },
            content: `<div class="panel-text">
                <h3>WOMAN by Willem de Kooning</h3>
                <div class="artist-quote">
                    <p>"The Woman has to do with the female painted through all the ages, all those idols. It did one thing for me: it eliminated composition, arrangement, relationships, light—all this silly talk about line, color and form... I think it had to do with the idea of the idol, the oracle, and above all the hilariousness of it." — de Kooning in an interview in Location Magazine</p>
                </div>
                <div class="section-divider"></div>
                <div class="curator-note">
                    <p>The title "Woman" is descriptive of many of de Kooning's paintings of the last 15 years. Although they vary widely in size, texture, shape, color, and feeling, all his work concerns different aspects of woman, chiefly the sensuous. Some critics find a violence in these paintings; I see a lightheartedness and something bordering on both humor and joy.</p>
                    <p>Bill once told me, "For hundreds of years, painters have been posing woman and painting her in the same way. A nude is posed barefooted, standing flat-footed and heavy on the ground, her hand on her hip and one knee bent. They did a wonderful job of that pose, and I don't want to paint it again. I think of a woman as being light, soaring upward, instead of attached heavily to the ground. I pose a nude in the highest heels made so she has an upward movement—then when I paint her, I leave out the shoes."</p>
                    <p>This painting is painted on newspaper. A one-column headline, "Big Gains Scored by Carolina Clan," and an adjoining civil rights article seem to have aroused a feeling of violence and the colors are bloody. The Births column shows through near the center of "Woman"; and the Deaths column ties in the violence and the inevitable end of man and woman. — Powers</p>
                </div>
            </div>`
        },
        {
            id: 'powers-hinman',
            name: '11. Charles Hinman - Vertical Waves',
            type: 'image',
            extension: 'jpg',
            url: 'https://ubu.com/aspen/aspen3/images/powersHinman.jpg',
            panelSize: { width: 460, height: 600 },
            content: `<div class="panel-text">
                <h3>VERTICAL WAVES by Charles Hinman</h3>
                <div class="artist-quote">
                    <p>"The painting, 'Vertical Waves,' is a key painting of a series that attempts to amalgamate the object-making tradition of the painter. I tried to make an object with a strong three-dimensional character that would relate meaningfully to the wall or the plane of the painter. Conversely, the painted illusory spaces, or bands of color, were to have a meaningful relationship to the object.</p>
                    <p>There is also an attempt to relate two separate color systems in the same painting. The acid-like green, violet, and red range at the left of the painting has a certain emotional completeness in contrast to the more stable red, yellow, and blue range at the right." — Hinman</p>
                </div>
                <div class="section-divider"></div>
                <div class="curator-note">
                    <p>This work is a large shaped canvas, about 7 feet high. An angular section on the right side is attached to the main section by a long piano hinge, and held in place at the bottom by a piano wire.</p>
                    <p>Hinman derives from the Colorist school of Josef Albers and Morris Louis, and seems, to me, to relate also to Ellsworth Kelly. But he brings a new dimension by working on firmly constructed, beautifully undulating, shaped canvas.</p>
                    <p>"Vertical Waves" can be classified as a painted sculpture. The colors alternate—red on the left; yellow, right; green, left; blue, right; violet, left—the alternate grouping separated by a white field. As the observer moves from side to side, both the amount of any color he sees and the shape of the space it inhabits are constantly changing. Hinman therefore has a many-sided problem of presentation, much as a sculptor does. — Powers</p>
                </div>
            </div>`
        },
        {
            id: 'powers-trova',
            name: '12. Ernest Trova - Wheel Men',
            type: 'image',
            extension: 'jpg',
            url: 'https://ubu.com/aspen/aspen3/images/powersTrova.jpg',
            panelSize: { width: 460, height: 620 },
            content: `<div class="panel-text">
                <h3>WHEEL MEN by Ernest Trova</h3>
                <div class="artist-quote">
                    <p>"No comment." — Trova</p>
                </div>
                <div class="section-divider"></div>
                <div class="curator-note">
                    <p>Trova's anonymous figures reflect our times and our attitudes. By contrast with the shaggy figures of Rodin and the nervous, emaciated men and women of Giacometti, Trova's smooth, highly polished, faceless men belong to a scientific age of streamlining, space, and technology. I disagree with two of my friends, both deeply involved in the contemporary art world, who see Trova's work as too antiseptic, too facile.</p>
                    <p>In a great book, "An Untitled Epic Poem on the History of Industrialization," one of the leading men of our time, R. Buckminster Fuller, identifies man's tools as extensions of his arms, and man's automobiles and thus his highways as extensions of his legs. The concept of wheels as part of man conveys a sense of man's advance—or of his end. The literary message is part of Trova's imagery, but by no means all of it.</p>
                    <p>The spatial relation between the lines of the figures weaves an interesting pattern against the circles and straight spokes of the wheels. The reflecting surfaces of the bodies bring the environment and the viewer of the moment into the work itself. This gives constant motion and a feeling of the immediacy of the figures existing here, in this place. And at night, when the figures are lighted, they throw fantastic shadows. The bodily attachments of anonymous devices are both sculptural and psychological in the feelings they invoke. — Powers</p>
                </div>
            </div>`
        }
    ],
    '3-9': [
        {
            id: 'flipbook-intro',
            name: 'Flip Book',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 320 },
            content: `<div class="panel-text">
                <h2>Underground Movie Flip Book</h2>
                <p>A reversible 36-page booklet (6 by 3 inches) featuring snippets from two experimental films:</p>
                <p><strong>Jack Smith</strong> — "Buzzards Over Bagdad"</p>
                <p><strong>Andy Warhol</strong> — "Kiss"</p>
                <p>Flip the pages to animate scenes from these avant-garde films. A tactile, interactive engagement with underground cinema.</p>
            </div>`,
            size: 'medium'
        },
        {
            id: 'flipbook-jacksmith-1',
            name: 'Buzzards Over Bagdad 1',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/flip01.gif',
            panelType: 'image-panel',
            panelSize: { width: 300, height: 400 }
        },
        {
            id: 'flipbook-jacksmith-2',
            name: 'Buzzards Over Bagdad 2',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/flip02.gif',
            panelType: 'image-panel',
            panelSize: { width: 300, height: 400 }
        },
        {
            id: 'flipbook-jacksmith-3',
            name: 'Buzzards Over Bagdad 3',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/flip03.gif',
            panelType: 'image-panel',
            panelSize: { width: 300, height: 400 }
        },
        {
            id: 'flipbook-warhol-1',
            name: 'Warhol Kiss 1',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/flip04.gif',
            panelType: 'image-panel',
            panelSize: { width: 300, height: 400 }
        },
        {
            id: 'flipbook-warhol-2',
            name: 'Warhol Kiss 2',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/flip05.gif',
            panelType: 'image-panel',
            panelSize: { width: 300, height: 400 }
        },
        {
            id: 'flipbook-warhol-3',
            name: 'Warhol Kiss 3',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/flip06.gif',
            panelType: 'image-panel',
            panelSize: { width: 300, height: 400 }
        },
        {
            id: 'flipbook-warhol-4',
            name: 'Warhol Kiss 4',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/flip07.gif',
            panelType: 'image-panel',
            panelSize: { width: 300, height: 400 }
        },
        {
            id: 'flipbook-warhol-5',
            name: 'Warhol Kiss 5',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/flip08.gif',
            panelType: 'image-panel',
            panelSize: { width: 300, height: 400 }
        }
    ],
    '3-10': [
        {
            id: 'ten-trips-intro',
            name: 'Ten Trip Ticket Book',
            type: 'text',
            extension: 'txt',
            panelType: 'ticket-panel-type',
            panelSize: { width: 480, height: 420 },
            content: `<div class="ticket-panel">
                <div class="ticket-header">
                    <span class="ticket-number">Admit One</span>
                    <span class="ticket-series">Berkeley LSD Conference</span>
                </div>
                <div class="ticket-title-block">
                    <h1 class="ticket-title">Ten Trip Ticket Book</h1>
                    <p class="ticket-byline">14 papers on the psychedelic experience</p>
                </div>
                <div class="ticket-body">
                    <p>Resembling a book of tickets, this publication presents excerpts from fourteen papers presented at the Berkeley Conference on LSD.</p>
                    <p>The "ticket book" format frames discussions about psychedelic experiences from scientific, therapeutic, anthropological, and philosophical perspectives.</p>
                    <p><em>Tear off individual tickets below to read each presentation.</em></p>
                </div>
                <div class="ticket-footer">
                    <span>No. 001-014</span>
                    <span>Non-transferable</span>
                </div>
            </div>`,
            size: 'medium'
        },
        {
            id: 'trip-blum',
            name: 'Ticket 01: Richard Blum',
            type: 'text',
            extension: 'txt',
            panelType: 'ticket-panel-type',
            panelSize: { width: 420, height: 360 },
            content: `<div class="ticket-panel">
                <div class="ticket-header">
                    <span class="ticket-number">Ticket 01</span>
                    <span class="ticket-series">Sociology</span>
                </div>
                <div class="ticket-title-block">
                    <h1 class="ticket-title">Users and Abusers of LSD</h1>
                    <p class="ticket-byline">Richard Blum</p>
                </div>
                <div class="ticket-body">
                    <p>A sociological examination of LSD use patterns, distinguishing between therapeutic, spiritual, and recreational contexts.</p>
                </div>
            </div>`,
            size: 'small'
        },
        {
            id: 'trip-usco',
            name: 'Ticket 02: USCO',
            type: 'text',
            extension: 'txt',
            panelType: 'ticket-panel-type',
            panelSize: { width: 420, height: 360 },
            content: `<div class="ticket-panel">
                <div class="ticket-header">
                    <span class="ticket-number">Ticket 02</span>
                    <span class="ticket-series">Art Collective</span>
                </div>
                <div class="ticket-title-block">
                    <h1 class="ticket-title">We Are All One</h1>
                    <p class="ticket-byline">USCO</p>
                </div>
                <div class="ticket-body">
                    <p>The artist collective USCO presents their vision of psychedelic consciousness as a path to universal unity and expanded awareness.</p>
                </div>
            </div>`,
            size: 'small'
        },
        {
            id: 'trip-frosch',
            name: 'Ticket 03: William Frosch',
            type: 'text',
            extension: 'txt',
            panelType: 'ticket-panel-type',
            panelSize: { width: 420, height: 360 },
            content: `<div class="ticket-panel">
                <div class="ticket-header">
                    <span class="ticket-number">Ticket 03</span>
                    <span class="ticket-series">Medicine</span>
                </div>
                <div class="ticket-title-block">
                    <h1 class="ticket-title">Adverse Reactions to LSD</h1>
                    <p class="ticket-byline">William Frosch</p>
                </div>
                <div class="ticket-body">
                    <p>Medical analysis of negative psychological responses to LSD, including anxiety reactions and prolonged psychotic episodes.</p>
                </div>
            </div>`,
            size: 'small'
        },
        {
            id: 'trip-eckartsberg',
            name: 'Ticket 04: Rolf von Eckartsberg',
            type: 'text',
            extension: 'txt',
            panelType: 'ticket-panel-type',
            panelSize: { width: 420, height: 360 },
            content: `<div class="ticket-panel">
                <div class="ticket-header">
                    <span class="ticket-number">Ticket 04</span>
                    <span class="ticket-series">Phenomenology</span>
                </div>
                <div class="ticket-title-block">
                    <h1 class="ticket-title">A Descriptive Approach</h1>
                    <p class="ticket-byline">Rolf von Eckartsberg</p>
                </div>
                <div class="ticket-body">
                    <p>Phenomenological methodology for documenting and understanding altered states of consciousness.</p>
                </div>
            </div>`,
            size: 'small'
        },
        {
            id: 'trip-barron',
            name: 'Ticket 05: Frank Barron',
            type: 'text',
            extension: 'txt',
            panelType: 'ticket-panel-type',
            panelSize: { width: 420, height: 360 },
            content: `<div class="ticket-panel">
                <div class="ticket-header">
                    <span class="ticket-number">Ticket 05</span>
                    <span class="ticket-series">Psychology</span>
                </div>
                <div class="ticket-title-block">
                    <h1 class="ticket-title">Stability and Change</h1>
                    <p class="ticket-byline">Frank Barron</p>
                </div>
                <div class="ticket-body">
                    <p>Psychological research on how psychedelics might affect cognitive function and creative potential.</p>
                </div>
            </div>`,
            size: 'small'
        },
        {
            id: 'trip-lohman',
            name: 'Ticket 06: Joseph Lohman',
            type: 'text',
            extension: 'txt',
            panelType: 'ticket-panel-type',
            panelSize: { width: 420, height: 360 },
            content: `<div class="ticket-panel">
                <div class="ticket-header">
                    <span class="ticket-number">Ticket 06</span>
                    <span class="ticket-series">Law</span>
                </div>
                <div class="ticket-title-block">
                    <h1 class="ticket-title">Implications for Law Enforcement</h1>
                    <p class="ticket-byline">Joseph D. Lohman</p>
                </div>
                <div class="ticket-body">
                    <p>Analysis of the legal and policing challenges posed by psychedelic substances.</p>
                </div>
            </div>`,
            size: 'small'
        },
        {
            id: 'trip-harner',
            name: 'Ticket 07: Michael Harner',
            type: 'text',
            extension: 'txt',
            panelType: 'ticket-panel-type',
            panelSize: { width: 420, height: 360 },
            content: `<div class="ticket-panel">
                <div class="ticket-header">
                    <span class="ticket-number">Ticket 07</span>
                    <span class="ticket-series">Anthropology</span>
                </div>
                <div class="ticket-title-block">
                    <h1 class="ticket-title">Shamanism & Vision Quest</h1>
                    <p class="ticket-byline">Michael Harner</p>
                </div>
                <div class="ticket-body">
                    <p>Anthropological perspective on traditional use of consciousness-altering substances in indigenous cultures.</p>
                </div>
            </div>`,
            size: 'small'
        },
        {
            id: 'trip-alpert',
            name: 'Ticket 08: Richard Alpert',
            type: 'text',
            extension: 'txt',
            panelType: 'ticket-panel-type',
            panelSize: { width: 420, height: 360 },
            content: `<div class="ticket-panel">
                <div class="ticket-header">
                    <span class="ticket-number">Ticket 08</span>
                    <span class="ticket-series">Spirituality</span>
                </div>
                <div class="ticket-title-block">
                    <h1 class="ticket-title">The Art of Conscious Living</h1>
                    <p class="ticket-byline">Richard Alpert</p>
                </div>
                <div class="ticket-body">
                    <p>Alpert (later Ram Dass) on integrating psychedelic insights into everyday spiritual practice.</p>
                </div>
            </div>`,
            size: 'small'
        },
        {
            id: 'trip-kast',
            name: 'Ticket 09: Eric Kast',
            type: 'text',
            extension: 'txt',
            panelType: 'ticket-panel-type',
            panelSize: { width: 420, height: 360 },
            content: `<div class="ticket-panel">
                <div class="ticket-header">
                    <span class="ticket-number">Ticket 09</span>
                    <span class="ticket-series">Palliative Care</span>
                </div>
                <div class="ticket-title-block">
                    <h1 class="ticket-title">LSD and the Dying Patient</h1>
                    <p class="ticket-byline">Eric Kast</p>
                </div>
                <div class="ticket-body">
                    <p>Medical research on using LSD to help terminal patients overcome fear and find peace with mortality.</p>
                </div>
            </div>`,
            size: 'small'
        },
        {
            id: 'trip-hoffer',
            name: 'Ticket 10: Abram Hoffer',
            type: 'text',
            extension: 'txt',
            panelType: 'ticket-panel-type',
            panelSize: { width: 420, height: 360 },
            content: `<div class="ticket-panel">
                <div class="ticket-header">
                    <span class="ticket-number">Ticket 10</span>
                    <span class="ticket-series">Addiction</span>
                </div>
                <div class="ticket-title-block">
                    <h1 class="ticket-title">LSD Therapy of Alcoholism</h1>
                    <p class="ticket-byline">Abram Hoffer</p>
                </div>
                <div class="ticket-body">
                    <p>Clinical research on psychedelic-assisted treatment for alcohol addiction.</p>
                </div>
            </div>`,
            size: 'small'
        },
        {
            id: 'trip-smith',
            name: 'Ticket 11: Huston Smith',
            type: 'text',
            extension: 'txt',
            panelType: 'ticket-panel-type',
            panelSize: { width: 420, height: 360 },
            content: `<div class="ticket-panel">
                <div class="ticket-header">
                    <span class="ticket-number">Ticket 11</span>
                    <span class="ticket-series">Philosophy</span>
                </div>
                <div class="ticket-title-block">
                    <h1 class="ticket-title">Artificially Induced Religious Experience</h1>
                    <p class="ticket-byline">Huston Smith</p>
                </div>
                <div class="ticket-body">
                    <p>Philosopher of religion examines whether chemically induced mystical states have genuine spiritual validity.</p>
                </div>
            </div>`,
            size: 'small'
        },
        {
            id: 'trip-naranjo',
            name: 'Ticket 12: Claudio Naranjo',
            type: 'text',
            extension: 'txt',
            panelType: 'ticket-panel-type',
            panelSize: { width: 420, height: 360 },
            content: `<div class="ticket-panel">
                <div class="ticket-header">
                    <span class="ticket-number">Ticket 12</span>
                    <span class="ticket-series">Ethnobotany</span>
                </div>
                <div class="ticket-title-block">
                    <h1 class="ticket-title">Therapeutic Uses of Ibogaine</h1>
                    <p class="ticket-byline">Claudio Naranjo</p>
                </div>
                <div class="ticket-body">
                    <p>Research on ibogaine, an African psychedelic with potential therapeutic applications.</p>
                </div>
            </div>`,
            size: 'small'
        },
        {
            id: 'trip-lee',
            name: 'Ticket 13: Paul Lee',
            type: 'text',
            extension: 'txt',
            panelType: 'ticket-panel-type',
            panelSize: { width: 420, height: 360 },
            content: `<div class="ticket-panel">
                <div class="ticket-header">
                    <span class="ticket-number">Ticket 13</span>
                    <span class="ticket-series">Mythology</span>
                </div>
                <div class="ticket-title-block">
                    <h1 class="ticket-title">The Myth About Psychedelic Drugs</h1>
                    <p class="ticket-byline">Paul Lee</p>
                </div>
                <div class="ticket-body">
                    <p>Philosophical critique of misconceptions surrounding psychedelics, using Homer's Odyssey as metaphor.</p>
                </div>
            </div>`,
            size: 'small'
        },
        {
            id: 'trip-leary',
            name: 'Ticket 14: Timothy Leary',
            type: 'text',
            extension: 'txt',
            panelType: 'ticket-panel-type',
            panelSize: { width: 420, height: 360 },
            content: `<div class="ticket-panel">
                <div class="ticket-header">
                    <span class="ticket-number">Ticket 14</span>
                    <span class="ticket-series">Revolution</span>
                </div>
                <div class="ticket-title-block">
                    <h1 class="ticket-title">The Molecular Revolution</h1>
                    <p class="ticket-byline">Timothy Leary</p>
                </div>
                <div class="ticket-body">
                    <p>Leary's vision of psychedelics as catalysts for social and spiritual transformation at the molecular level.</p>
                </div>
            </div>`,
            size: 'small'
        }
    ],
    '3-11': [
        {
            id: 'plastic-exploding-intro',
            name: 'Plastic Exploding Inevitable',
            type: 'text',
            extension: 'txt',
            panelType: 'newspaper-panel-type',
            panelSize: { width: 500, height: 520 },
            content: `<div class="newspaper-panel">
                <div class="newspaper-masthead">
                    <h1 class="newspaper-title">The Plastic Exploding Inevitable</h1>
                    <p class="newspaper-subtitle">A Warhol Factory Underground Newspaper</p>
                    <p class="newspaper-dateline">New York City • 1966</p>
                </div>
                <div class="newspaper-body">
                    <p>A one-shot underground newspaper featuring curated writings on underground cinema, poetry, and avant-garde culture from the mid-1960s.</p>
                    <p>Contributors include <strong>Ron Tavel</strong> on underground filmmakers (Kenneth Anger, Gregory Markopoulos, Stan Brakhage, Jack Smith, Bill Vehr, Andy Warhol), <strong>Jonas Mekas</strong> defending "Chelsea Girls," <strong>Allen Ginsberg</strong> on political engagement, <strong>Gerard Malanga</strong> surveying American poetry post-1960, and <strong>Patricia Oberhaus</strong> on a Bob Dylan performance.</p>
                    <p>Features contributions from the <em>East Village Other</em> and <em>Berkeley Barb</em>, plus <strong>John Wilcock</strong> on underground aesthetics.</p>
                    <p><em>Read individual articles below.</em></p>
                </div>
            </div>`,
            size: 'medium'
        },
        {
            id: 'plastic-tavel',
            name: 'Ronald Tavel - The Silver Scum',
            type: 'text',
            extension: 'txt',
            panelType: 'newspaper-panel-type',
            panelSize: { width: 460, height: 400 },
            content: `<div class="newspaper-panel">
                <h2 class="newspaper-headline">The Silver Scum</h2>
                <p class="newspaper-byline">by Ronald Tavel</p>
                <div class="newspaper-body">
                    <p>Tavel's essay on underground cinema, analyzing the work of independent filmmakers including Kenneth Anger, Andy Warhol, Stan Brakhage, and Jack Smith.</p>
                    <p>The underground exists precisely because the mainstream cannot contain it—and does not wish to.</p>
                </div>
            </div>`,
            size: 'medium'
        },
        {
            id: 'plastic-mekas',
            name: 'Jonas Mekas - Terror and Desperation',
            type: 'text',
            extension: 'txt',
            panelType: 'newspaper-panel-type',
            panelSize: { width: 460, height: 420 },
            content: `<div class="newspaper-panel">
                <h2 class="newspaper-headline">The Terror and Desperation of Chelsea Girls Is a Holy Terror</h2>
                <p class="newspaper-byline">by Jonas Mekas</p>
                <div class="newspaper-body">
                    <p>Film critic and avant-garde filmmaker Mekas defends Warhol's controversial "Chelsea Girls" as a groundbreaking work of underground cinema.</p>
                    <p>The film terrifies because it shows us ourselves—unedited, unscripted, unbearable.</p>
                </div>
            </div>`,
            size: 'medium'
        },
        {
            id: 'plastic-evo-slum',
            name: 'East Village Other - Slum Goddess',
            type: 'text',
            extension: 'txt',
            panelType: 'newspaper-panel-type',
            panelSize: { width: 440, height: 360 },
            content: `<div class="newspaper-panel">
                <h2 class="newspaper-headline">Slum Goddess</h2>
                <p class="newspaper-byline">from East Village Other</p>
                <div class="newspaper-body">
                    <p>A feature from the underground newspaper documenting the counterculture scene in New York's Lower East Side.</p>
                </div>
            </div>`,
            size: 'small'
        },
        {
            id: 'plastic-malanga',
            name: 'Gerard Malanga - Hustling for Army',
            type: 'text',
            extension: 'txt',
            panelType: 'newspaper-panel-type',
            panelSize: { width: 460, height: 420 },
            content: `<div class="newspaper-panel">
                <h2 class="newspaper-headline">Hustling for Army Health Razor Blades & Bomb Drop Yuk Yuk</h2>
                <p class="newspaper-byline">by Gerard Malanga</p>
                <div class="newspaper-body">
                    <p>Warhol's assistant and Factory regular surveys modern American poetry from 1945 onward, discussing the Black Mountain School, San Francisco poets, and the New York School.</p>
                </div>
            </div>`,
            size: 'medium'
        },
        {
            id: 'plastic-ginsberg',
            name: 'Allen Ginsberg - Political Action',
            type: 'text',
            extension: 'txt',
            panelType: 'newspaper-panel-type',
            panelSize: { width: 440, height: 360 },
            content: `<div class="newspaper-panel">
                <h2 class="newspaper-headline">Allen Ginsberg on Political Action</h2>
                <p class="newspaper-byline">from East Village Other</p>
                <div class="newspaper-body">
                    <p>The Beat poet's thoughts on activism, poetry, and the role of art in social change.</p>
                </div>
            </div>`,
            size: 'small'
        },
        {
            id: 'plastic-oberhaus',
            name: 'Patricia Oberhaus - Bobby, Barbie and Ken',
            type: 'text',
            extension: 'txt',
            panelType: 'newspaper-panel-type',
            panelSize: { width: 460, height: 400 },
            content: `<div class="newspaper-panel">
                <h2 class="newspaper-headline">Bobby, and Barbie and Ken in the Cat's Pink Mouth</h2>
                <p class="newspaper-byline">by Patricia Oberhaus</p>
                <div class="newspaper-body">
                    <p>A surrealist prose piece exploring consumer culture and American identity through iconic toy figures.</p>
                </div>
            </div>`,
            size: 'medium'
        },
        {
            id: 'plastic-wilcock',
            name: 'John Wilcock - EVO Freakout',
            type: 'text',
            extension: 'txt',
            panelType: 'newspaper-panel-type',
            panelSize: { width: 440, height: 360 },
            content: `<div class="newspaper-panel">
                <h2 class="newspaper-headline">EVO Freakout</h2>
                <p class="newspaper-byline">by John Wilcock</p>
                <div class="newspaper-body">
                    <p>A report on the East Village Other's counterculture happenings and the underground press movement.</p>
                </div>
            </div>`,
            size: 'small'
        },
        {
            id: 'plastic-joint-art',
            name: 'LA Free Press - What Is Joint Art?',
            type: 'text',
            extension: 'txt',
            panelType: 'newspaper-panel-type',
            panelSize: { width: 440, height: 360 },
            content: `<div class="newspaper-panel">
                <h2 class="newspaper-headline">What Is Joint Art?</h2>
                <p class="newspaper-byline">from LA Free Press</p>
                <div class="newspaper-body">
                    <p>A manifesto on collaborative artistic creation from the Los Angeles underground press.</p>
                </div>
            </div>`,
            size: 'small'
        }
    ],
    '3-12': [
        {
            id: 'advertisements-3',
            name: 'Advertisements',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 220 },
            content: `<div class="panel-text small">
                <p><strong>Advertisements.</strong> Loose sheets featuring promotional materials from Paraphernalia, Guild Musical Instruments, Vanguard Records, and other contemporary brands and organizations.</p>
            </div>`,
            size: 'small'
        }
    ],

    // ========================================
    // ISSUE 4: THE MCLUHAN ISSUE
    // ========================================
    '4-1': [
        {
            id: 'box-4',
            name: 'Box',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>Box.</strong> Hinged container (9-1/2 × 12-1/2 × 3/4 inches) with circuit board illustration. Contains sections 2 through 9.</p>
            </div>`,
            size: 'small'
        }
    ],
    '4-2': [
        {
            id: 'medium-massage',
            name: 'The Medium Is the Massage',
            type: 'text',
            extension: 'gif',
            panelType: 'massage-poster-panel',
            panelSize: { width: 550, height: 950 },
            url: 'https://ubu.com/aspen/aspen4/images/massage1.gif',
            content: `<div class="massage-poster-wrap">
                <img class="massage-poster-img" src="https://ubu.com/aspen/aspen4/images/massage1.gif" data-front="https://ubu.com/aspen/aspen4/images/massage1.gif" data-back="https://ubu.com/aspen/aspen4/images/massage2.gif" data-side="front" alt="The Medium Is the Massage">
                <button class="massage-flip-btn" onclick="var img=this.parentElement.querySelector('.massage-poster-img');var side=img.dataset.side==='front'?'back':'front';img.dataset.side=side;img.style.opacity='0';setTimeout(function(){img.src=img.dataset[side];img.style.opacity='1';},300);">&#x21bb; Flip Poster</button>
            </div>`
        }
    ],
    '4-3': [
        {
            id: 'tv-generation',
            name: 'TV Generation',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 560, height: 640 },
            content: `<div class="panel-text">
                <h2>The TV Generation</h2>
                <p>This publication explores countercultural communities emerging in response to mass society, featuring three case studies:</p>
                <h3>USCO/Solux Project:</h3>
                <p>A McLuhan-inspired collective of artists and engineers planned a spiritual commune near Taos, New Mexico, designed around Buckminster Fuller's geodesic domes.</p>
                <h3>Haight-Ashbury Scene:</h3>
                <p>San Francisco Oracle editor Allen Cohen describes how the neighborhood organically developed tribal living—multiple residents sharing Victorian flats, raising children communally.</p>
                <h3>Drop City, Colorado:</h3>
                <p>An anarchistic artist community of 14 people living in geodesic domes built from salvaged materials, embracing the "pleasure principle."</p>
                <p>All three communities rejected mainstream society's structures, seeking authentic human connection through tribe-like living.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '4-4': [
        {
            id: 'cage-diary',
            name: 'Cage Diary',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 520, height: 520 },
            content: `<div class="panel-text">
                <h2>Diary: How to Improve the World (You Will Only Make Matters Worse)</h2>
                <p class="byline">by John Cage</p>
                <p>A conceptual diary presented in an unusual physical format—an accordion-folded single sheet (8-7/8 by 35-1/4 inches).</p>
                <p>The title embodies Cage's characteristic irony and paradox. Drawing on an epigraph from "The Medium Is the Massage," Cage explores the tension between good intentions and unintended consequences.</p>
                <p>The work reflects Cage's broader philosophical interests in chance operations, indeterminacy, and the complex interconnectedness of systems where simple interventions yield complex outcomes.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '4-5': [
        {
            id: 'electronics-music',
            name: 'Electronics of Music',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 560, height: 620 },
            content: `<div class="panel-text">
                <h2>The Electronics of Music</h2>
                <p class="byline">by Faubion Bowers and Daniel Kunin</p>
                <p>This article explores how electronic technology fundamentally transformed musical composition in the mid-20th century.</p>
                <p>Traditional composers faced an impasse—orchestral possibilities were exhausted. Schoenberg developed serial composition, while John Cage liberated composers to use any sound.</p>
                <h3>Key Technologies:</h3>
                <p>• <strong>Musique concrète</strong> (French): Recording and manipulating everyday sounds</p>
                <p>• <strong>Electronic synthesis</strong> (German): Building sounds from sine tones</p>
                <p>• <strong>RCA Sound Synthesizer</strong>: Massive machine at Columbia-Princeton</p>
                <p>• <strong>Computer music</strong>: The future frontier</p>
                <p>A tone's eight elements (pitch, length, loudness, reverberation, harmonics, vibrato, attack, decay) became individually manipulable, enabling entirely new sounds.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '4-6': [
        {
            id: 'electronic-sampler',
            name: 'Electronic Sampler',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 300, height: 340 },
            content: `<div class="audio-panel">
                <div class="audio-body">
                    <section class="audio-artist-section">
                        <div class="artist-header">
                            <div class="album-art-container">
                                <img src="https://ubu.com/aspen/aspen4/images/index4illo1.gif" alt="Vinyl Record" class="audio-album-art">
                                <div class="audio-vinyl-deco"></div>
                            </div>
                            <div class="artist-info">
                                <h2 class="artist-name">Electronic Music Sampler</h2>
                                <p class="album-title"><strong>Phonograph Recording</strong></p>
                            </div>
                        </div>
                        <div class="track-list">
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title"><strong>Side A:</strong> Mario Davidovsky</span>
                                </div>
                            </div>
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title"><strong>Side B:</strong> Gordon Mumma</span>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>`,
            size: 'medium'
        }
    ],
    '4-7': [
        {
            id: 'braille-trail-walk',
            name: 'Walk the Trail',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 320, height: 600 },
            content: `<div class="panel-text braille-trail-walk" data-station="0">
                <div class="trail-intro">
                    <h2>The Braille Trail</h2>
                    <p class="byline">Trail Markers by Dr. Alfred Etter</p>
                    <img src="https://www.ubu.com/aspen/aspen4/images/brailleCover.jpg" alt="Braille Trail" style="width: 100%; max-width: 160px; display: block; margin: 12px 0;">
                    <p>A self-guiding nature trail for the blind—both seeing and non-seeing. Close your eyes and discover the forest anew.</p>
                    <p style="font-style: italic; border-left: 2px solid #999; padding-left: 10px; margin: 12px 0; font-size: 0.9em;">"What would happen if there were a glad acceptance of the sensuous in all forms?"<br>— Ben Thompson</p>
                    <p style="margin-top: 15px;"><a href="#" onclick="brailleTrailGo(1); return false;">Begin the Trail →</a></p>
                </div>
                <div class="trail-station-display" style="display: none;"></div>
                <div class="trail-nav" style="display: none; margin-top: 15px; padding-top: 12px; border-top: 1px solid #ddd; font-size: 0.9em;">
                    <a href="#" class="trail-nav-prev" onclick="brailleTrailPrev(); return false;">← Back</a>
                    <span class="trail-nav-count" style="margin: 0 12px; color: #888;"></span>
                    <a href="#" class="trail-nav-next" onclick="brailleTrailNext(); return false;">Next →</a>
                </div>
            </div>`,
            size: 'medium'
        },
        {
            id: 'braille-trail-mcluhan',
            name: 'The Medium is the Massage',
             type: 'text',
            extension: 'txt',
            panelSize: { width: 340, height: 360 },
            content: `<div class="panel-text mcluhan-quote">
                <p style="color: #1a237e;"><em>It may very well be that in our conscious inner lives, the interplay among our senses is what constitutes the sense of touch. Perhaps touch is not just skin contact with things, but the very life of things in the mind.</em></p>
                <p style="color: #1a237e;"><em>It begins to be evident that "touch" is not skin but the interplay of the senses, and "keeping in touch" or "getting in touch" is a matter of a fruitful meeting of the senses, of sight translated into sound and sound into movement, and taste and smell. The "common sense" was for many centuries held to be the peculiar human power of translating one kind of experience of one sense into all the senses, and presenting the result continuously as a unified image to the mind. In fact, this image of a unified ratio among the senses was long held to be the mark of our rationality, and may in the computer age easily become so again.</em></p>
                <p style="color: #1a237e;"><em>Fragmentation by means of visual stress occurs in that isolation of moment in time, or aspect in space, that is beyond the power of touch, or hearing, or smell, or movement. By imposing unvisualizable relationships that are the result of instant speed, electric technology dethrones the visual sense and restores us to the dominion of synesthesia, and the close interinvolvement of the other senses.</em></p>
                <p style="text-align: right; font-size: 0.85em; color: #1a237e;"><em>— The Medium is the Massage</em></p>
            </div>`,
            size: 'medium'
        },
        {
            id: 'braille-trail-lewis',
            name: 'Robert B. Lewis',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 380, height: 500 },
            content: `<div class="panel-text">
                <h3>The Braille Trail</h3>
                <p class="byline">by Robert B. Lewis</p>
                <p>The subtle impact of the natural environment upon the human mind was understood by the great California naturalist John Muir when he wrote, "The influence of pure nature permeates one's very flesh and bones... the mind is fertilized and stimulated and developed like sun-fed plants. All that we have seen here enables us to see with surer vision." What about those who cannot see? Must they be denied those experiences that an unspoiled natural environment can yield to each of us who would seek them out? One of the answers to this question might lie in a self-guiding nature trail.</p>
                <p>No one can ever know how much they are inspired by contact with nature. This is one of the unmeasurable influences that impinge on everyone's life to some degree or another. If it is valid for sighted people to receive such inspiration and stimulation, it is equally valid for the nearly half million blind people in the United States to participate in such an experience. A self-guiding nature trail may be the link between the blind and a meaningful experience in natural history. The same trail should be equally valuable in teaching sighted people to "see" nature through all their senses.</p>
                <p>Aspen has such a trail. It was built by several citizens of Aspen, high school teachers and students. The trail is on Forest Service land, and was made possible by the enthusiastic cooperation of the rangers in Aspen—Harry Taylor, Mike Penfold and their hardworking crews. It has taken about two years to complete the trail, as it was necessary to be sure the trail would be a meaningful experience.</p>
                <p>Those who have lost their sight prefer, quite naturally, to be as independent of others as possible. Blind persons reject the idea that there should be special facilities designed for their use. Such facilities tend to segregate the blind from their fellow men. With this in mind, the trail was designed to appeal and instruct all of those who would like to know more about a typical mountain environment. Everyone is invited to use the trail. Printed cards are found side by side with the Braille messages on the 23 signs that are placed along the trail.</p>
                <p>For those blind persons who wish to use it, there is a nylon cord stretched between the trees and sign posts that parallel the trail. The cord helps in orientation, especially when the trail climbs or descends the wooded glacial moraine and crosses the boggy area. Every attempt was made to take advantage of the natural geological and biotic features of the landscape.</p>
                <p>If the trail is to reflect nature then it must above all be a pathway through all of the natural micro-environments that can be found in the area. The trail winds for nearly a quarter of a mile through a dense spruce and fir forest, over a lateral glacial moraine, down to the edge of a shallow rushing stream and across a small alpine meadow.</p>
                <p>Every effort was made to keep the trail as natural as possible; hence only hazardous objects were removed. The terrain was chosen to provide variety underfoot—stony ground, pine-needled carpeted paths, inclines, and even a small portion of a sphagnum bog. Here the ground is quite spongy and when one jumps upon it the matted moss quivers under one's feet. Wet feet are a quite natural by-product of such an experience.</p>
                <p>Our observation of blind adults and blind children to date confirms our judgment in including such a phenomenon as a bog and a wet meadow. They are thrilled by the opportunity to get their feet wet and put our more fastidious sighted brethren to shame by their total disregard of a little water in the shoe.</p>
                <p>For most of us the three senses—touch, hearing, and smell—are generally subordinated to the sense of sight. It is only when the sense of sight is lost that we grasp at contact with the outside world through our other senses. What was once an auxiliary sense now becomes a vital link with reality, with life itself. If tomorrow we were to lose our sight, we would listen as never before to sounds we have never heard. We would search out textures, shapes, and even become aware of the subtle differences in temperature of objects that we have never noticed before.</p>
                <p>The tactile sense can be most useful to all of us when attempting to explore the mysteries of nature. The smoothness of a stream-washed granite boulder contrasted with the rough weathered texture of a granite outcrop tells us much about the forces that have been at work on these rocks. The plant kingdom yields many secrets to the touch—bark, leaves, flowers, ferns, mosses, lichens.</p>
                <p>Likewise, our sense of smell gives us further clues to our environment. For example, many common plants can be identified by the average person with the help of his nose. We have all experienced the thrill of recalling some object or event, buried in the past, when our nostrils are assailed by an odor that we associate with that object or event. We can only guess at the importance the sense of smell plays in learning and recall.</p>
                <p>The stream which bounds the trail on one side pervades the region with an ever varying background of sound; sound that is heard by most of us but not really listened to. The blind are acutely aware of the modulations of sound. The character of the stream alternates between placid stretches and small rock-strewn rapids, each adding its characteristic accompaniment to the other sounds of the forest. The wind in the spruces, firs and pines, and chirping of birds is always remarked upon by those who use the trail.</p>
                <p>At one place the trail actually winds down to the water's edge and a sign invites the visitor to inspect the stream at close range. The gradation in the river-deposited material is pointed out at this point. Fine sand has been washed in among the roots of the grasses growing on a layer of loam which covers the meadow. The fine sand grades into a band of coarse sand which in turn grades into several bands of gravel, each larger in diameter than the previous one. By this time, hands and feet are in the shallow water and larger stream-worn boulders are encountered.</p>
                <p>At certain times of the year, algae can be discovered growing on many of the boulders, providing an interesting tactile sensation for all. Such words as slimy that conjure up a host of sensations for most of us seem to be conspicuously absent from the vocabulary of most blind persons.</p>
                <p>Beginning in June, a multitude of aquatic insect larvae can be found clinging on the bottom surface of many of the rocks along the shore. May Fly, Stone Fly nymphs, and Caddis Fly larvae are common here. The latter builds tubular-shaped houses of sand, and sometimes leaves and tiny sticks, familiar to trout and trout fishermen alike. It is usually at this point that a blind person suggests that a fishing rod would be an appropriate addition to the trail. This brings up a question that must be faced eventually, the possibility that vandalism may occur.</p>
                <p>The trail is too new for the Forest Service to have had any experience with this problem as yet. We have anticipated the placement of mounted animals and birds, at appropriate places along the trail. They would be protected from the elements by being housed in small boxes, nailed to the trees. It is planned that a few of these might be tried this summer as an experiment. It is hoped that a careless person or potential vandal would be on his good behavior on such a trail.</p>
                <p>One will not always be fortunate to hear birds at a given time of day along the trail, since birds are most active at dawn and dusk. This fact has prompted the development of a tape with prerecorded bird calls and brief descriptions of the birds and their habits. Complete tapes are to be developed describing each of the stations for those who cannot read Braille. The small battery-powered tape recorders will be supplied by the National Forest Service, and can be checked out from the Forest Ranger.</p>
                <p>There are 23 stations along the trail at which a person may pause and read in print, or in Braille, about the plant and animal life inhabiting that region. The text at these stations was written by Dr. Alfred Etter, nationally known naturalist and conservationist. No one likes to be told everything, even on a nature trail. This is why the Braille cards and printed messages leave something to the imagination, and often pose questions.</p>
                <p>No one can estimate how much creativity is lost to society when a man loses contact with the inspirations of nature. Perhaps individuals, organizations, and communities should consider the possibility of developing a self-guiding nature trail in their own communities.</p>
                <p>The Aspen trail is regarded as a prototype or experimental trail and it is hoped that the lessons learned here can be applied to other trails in other regions. It is not beyond the realm of possibility that there may some day be a network of such trails across the country in woodlands, along streams, in the mountains and even the deserts.</p>
            </div>`,
            size: 'large'
        },
        {
            id: 'braille-trail-mcluhan-2',
            name: 'The Class of 1989',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 340, height: 360 },
            content: `<div class="panel-text mcluhan-quote">
                <p style="color: #1a237e;"><em>"The total environment is now the great teacher."</em></p>
                <p style="color: #1a237e;"><em>"We are only beginning to realize what a tiny slice of human possibilities we now educate."</em></p>
                <p style="color: #1a237e;"><em>"Training will be more concerned with training the senses and perceptions than with stuffing brains. Studies show a high correlation between sensory, bodily development—now largely neglected—and intelligence."</em></p>
                <p style="text-align: right; font-size: 0.85em; color: #1a237e;"><em>— McLuhan and G. B. Leonard, "The Class of 1989"</em></p>
            </div>`,
            size: 'small'
        },
        {
            id: 'braille-trail-map',
            name: 'Trail Map',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 260, height: 600 },
            content: `<div class="panel-text braille-trail-map-panel">
                <p class="byline" style="margin-bottom: 8px;">Trail Map · Click a station</p>
                <svg viewBox="0 0 322 292" class="trail-map-svg" style="width: 100%; height: auto;">
                    <path d="M0,280 Q80,270 120,240 Q160,210 180,180 Q200,150 240,140 Q280,130 322,120" fill="none" stroke="#b8d4e8" stroke-width="14" opacity="0.5"/>
                    <path d="M280,270 L260,250 L220,240 L180,230 L160,200 L140,170 L120,150 L140,130 L160,110 L180,90 L200,70 L220,60 L240,70 L260,90 L270,110 L260,130 L240,150 L220,170 L200,190 L180,210 L160,230 L140,250 L120,270" fill="none" stroke="#2d5016" stroke-width="2.5" stroke-dasharray="5,3"/>
                    <g class="trail-stations">
                        <circle class="trail-station" data-station="1" cx="280" cy="270" r="8" onclick="brailleTrailGo(1)"/>
                        <circle class="trail-station" data-station="2" cx="260" cy="250" r="6" onclick="brailleTrailGo(2)"/>
                        <circle class="trail-station" data-station="3" cx="240" cy="240" r="6" onclick="brailleTrailGo(3)"/>
                        <circle class="trail-station" data-station="4" cx="220" cy="235" r="6" onclick="brailleTrailGo(4)"/>
                        <circle class="trail-station" data-station="5" cx="195" cy="225" r="6" onclick="brailleTrailGo(5)"/>
                        <circle class="trail-station" data-station="6" cx="170" cy="210" r="6" onclick="brailleTrailGo(6)"/>
                        <circle class="trail-station" data-station="7" cx="150" cy="190" r="6" onclick="brailleTrailGo(7)"/>
                        <circle class="trail-station" data-station="8" cx="140" cy="165" r="6" onclick="brailleTrailGo(8)"/>
                        <circle class="trail-station" data-station="9" cx="135" cy="140" r="6" onclick="brailleTrailGo(9)"/>
                        <circle class="trail-station" data-station="10" cx="145" cy="115" r="6" onclick="brailleTrailGo(10)"/>
                        <circle class="trail-station" data-station="11" cx="165" cy="95" r="6" onclick="brailleTrailGo(11)"/>
                        <circle class="trail-station" data-station="12" cx="190" cy="80" r="6" onclick="brailleTrailGo(12)"/>
                        <circle class="trail-station" data-station="13" cx="215" cy="70" r="6" onclick="brailleTrailGo(13)"/>
                        <circle class="trail-station" data-station="14" cx="235" cy="65" r="6" onclick="brailleTrailGo(14)"/>
                        <circle class="trail-station" data-station="15" cx="255" cy="75" r="6" onclick="brailleTrailGo(15)"/>
                        <circle class="trail-station" data-station="16" cx="265" cy="95" r="6" onclick="brailleTrailGo(16)"/>
                        <circle class="trail-station" data-station="17" cx="260" cy="118" r="6" onclick="brailleTrailGo(17)"/>
                        <circle class="trail-station" data-station="18" cx="245" cy="140" r="6" onclick="brailleTrailGo(18)"/>
                        <circle class="trail-station" data-station="19" cx="225" cy="158" r="6" onclick="brailleTrailGo(19)"/>
                        <circle class="trail-station" data-station="20" cx="200" cy="175" r="6" onclick="brailleTrailGo(20)"/>
                        <circle class="trail-station" data-station="21" cx="175" cy="195" r="6" onclick="brailleTrailGo(21)"/>
                        <circle class="trail-station" data-station="22" cx="150" cy="220" r="6" onclick="brailleTrailGo(22)"/>
                        <circle class="trail-station" data-station="23" cx="125" cy="250" r="8" onclick="brailleTrailGo(23)"/>
                    </g>
                    <text x="280" y="257" style="font-size: 8px; fill: #2d5016; font-weight: 600;">1</text>
                    <text x="125" y="267" style="font-size: 8px; fill: #2d5016; font-weight: 600;">23</text>
                </svg>
                <p style="font-size: 0.75em; color: #888; text-align: center; margin-top: 5px;">Roaring Fork · 10,400 ft</p>
            </div>`,
            size: 'small'
        }
    ],
    '4-8': [
        {
            id: 'psycles',
            name: 'Psycles',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 540, height: 580 },
            content: `<div class="panel-text">
                <h2>Psycles</h2>
                <p class="byline">by Danny Lyon, prefaced by Bob Chamberlain</p>
                <p>A photo essay documenting outlaw motorcycle culture in 1960s America, particularly the Chicago Outlaws.</p>
                <p>Lyon argues that published coverage of outlaw bikers has "long ago surpassed the reality it claimed to deal with." The 1947 Hollister incident, immortalized in <em>The Wild One</em>, became the blueprint for public perception.</p>
                <p>Rather than a unified "gang," these riders represent diverse personalities bound by passion for motorcycles. Members held jobs, owned homes, or lived transient lives—defying easy categorization.</p>
                <p>The piece includes taped interviews with club members (Cal, Eddie, Sonny, Cockroach, Kid, Kathy, Johnny), revealing perspectives on freedom, belonging, and societal rejection.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '4-9': [
        {
            id: 'advertisements-4',
            name: 'Advertisements',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>Advertisements Folder.</strong> Magenta folder containing various branded materials and promotional items from contemporary organizations.</p>
            </div>`,
            size: 'small'
        }
    ],

    // ========================================
    // ISSUE 5+6: THE MINIMALISM ISSUE
    // ========================================
    '5-1': [
        {
            id: 'box-5',
            name: 'Box',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>White Two-Piece Box.</strong> Contains sections 2 through 28. Edited and designed by Brian O'Doherty, with art direction by David Dalton and Lynn Letterman.</p>
            </div>`,
            size: 'small'
        }
    ],
    '5-2': [
        {
            id: 'contents-5',
            name: 'Contents',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>Contents.</strong> Editor's descriptions of all items in this double issue. A comprehensive guide to the 28 sections contained within.</p>
            </div>`,
            size: 'small'
        }
    ],
    '5-3': [
        {
            id: 'three-essays',
            name: 'Three Essays',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 540, height: 500 },
            content: `<div class="panel-text">
                <h2>Three Essays</h2>
                <p>Essays on post-modern perspectives by three influential thinkers:</p>
                <p><strong>Roland Barthes</strong> — "The Death of the Author"</p>
                <p><strong>George Kubler</strong> — On the shape of time and visual art history</p>
                <p><strong>Susan Sontag</strong> — "The Aesthetics of Silence"</p>
                <p>These texts formed the theoretical foundation for understanding minimalist and conceptual art movements.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '5-4': [
        {
            id: 'audio-5a',
            name: 'Beckett/Gabo Recording',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 420, height: 400 },
            content: `<div class="audio-panel">
                <div class="audio-body">
                    <section class="audio-artist-section">
                        <div class="artist-header">
                            <div class="artist-info">
                                <h2 class="artist-name">Beckett / Gabo & Pevsner</h2>
                                <p class="album-title"><strong>Phonograph Recording</strong></p>
                            </div>
                        </div>
                        <div class="track-list">
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title"><strong>Side A:</strong> Samuel Beckett</span>
                                </div>
                            </div>
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title"><strong>Side B:</strong> Naum Gabo & Antoine Pevsner</span>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>`,
            size: 'medium'
        }
    ],
    '5-5': [
        {
            id: 'audio-5b',
            name: 'Burroughs/Robbe-Grillet',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 420, height: 400 },
            content: `<div class="audio-panel">
                <div class="audio-body">
                    <section class="audio-artist-section">
                        <div class="artist-header">
                            <div class="artist-info">
                                <h2 class="artist-name">Burroughs / Robbe-Grillet</h2>
                                <p class="album-title"><strong>Phonograph Recording</strong></p>
                            </div>
                        </div>
                        <div class="track-list">
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title"><strong>Side A:</strong> William S. Burroughs</span>
                                </div>
                            </div>
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title"><strong>Side B:</strong> Alain Robbe-Grillet</span>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>`,
            size: 'medium'
        }
    ],
    '5-6': [
        {
            id: 'audio-5c',
            name: 'Feldman/Cage Recording',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 420, height: 400 },
            content: `<div class="audio-panel">
                <div class="audio-body">
                    <section class="audio-artist-section">
                        <div class="artist-header">
                            <div class="artist-info">
                                <h2 class="artist-name">Feldman / Cage</h2>
                                <p class="album-title"><strong>Musical recordings realized by Max Neuhaus</strong></p>
                            </div>
                        </div>
                        <div class="track-list">
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title"><strong>Side A:</strong> Morton Feldman</span>
                                </div>
                            </div>
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title"><strong>Side B:</strong> John Cage</span>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>`,
            size: 'medium'
        }
    ],
    '5-7': [
        {
            id: 'maze-model',
            name: 'Maze Model',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 440, height: 260 },
            content: `<div class="panel-text small">
                <p><strong>Maze Model Parts.</strong> Eight cardboard model components designed by Tony Smith. Cut out and assemble to construct a three-dimensional maze sculpture based on Smith's monumental work.</p>
            </div>`,
            size: 'small'
        }
    ],
    '5-8': [
        {
            id: 'audio-5d',
            name: 'Merce Cunningham',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 420, height: 380 },
            content: `<div class="audio-panel">
                <div class="audio-body">
                    <section class="audio-artist-section">
                        <div class="artist-header">
                            <div class="artist-info">
                                <h2 class="artist-name">Merce Cunningham</h2>
                                <p class="album-title"><strong>Phonograph recording about dance</strong></p>
                            </div>
                        </div>
                    </section>
                </div>
            </div>`,
            size: 'medium'
        }
    ],
    '5-9': [
        {
            id: 'audio-5e',
            name: 'Duchamp/Huelsenbeck',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 420, height: 400 },
            content: `<div class="audio-panel">
                <div class="audio-body">
                    <section class="audio-artist-section">
                        <div class="artist-header">
                            <div class="artist-info">
                                <h2 class="artist-name">Duchamp / Huelsenbeck</h2>
                                <p class="album-title"><strong>Phonograph Recording</strong></p>
                            </div>
                        </div>
                        <div class="track-list">
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title"><strong>Side A:</strong> Marcel Duchamp</span>
                                </div>
                            </div>
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title"><strong>Side B:</strong> Richard Huelsenbeck</span>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>`,
            size: 'medium'
        }
    ],
    '5-10': [
        {
            id: 'russian-desert',
            name: 'Russian Desert',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 520, height: 500 },
            content: `<div class="panel-text">
                <h2>The Russian Desert</h2>
                <p class="byline">by Douglas MacAgy</p>
                <p>An essay on Russian art history examining the suppression of avant-garde movements under Soviet rule.</p>
                <p>MacAgy traces the vibrant Russian avant-garde of the early 20th century—Suprematism, Constructivism, and related movements—and their subsequent erasure from official Soviet culture.</p>
                <p>The essay contextualizes how artists like Malevich and Rodchenko influenced Western minimalism despite being virtually unknown in their own country for decades.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '5-11': [
        {
            id: 'visual-conceptual',
            name: 'Visual/Conceptual Works',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 320 },
            content: `<div class="panel-text small">
                <p><strong>Visual/Conceptual Works.</strong> A collection including:</p>
                <p>• <em>Conditionnement/Repair</em> — Poem by Michael Butor translated by Michael Benedikt</p>
                <p>• <em>Poem, March 1966</em> — Conceptual poetry by Dan Graham</p>
                <p>• <em>Serial Project #1</em> — Sol Lewitt installation description</p>
                <p>• <em>Seven Translucent Tiers</em> — 3D grid study by Mel Bochner</p>
                <p>• <em>Structural Play #3</em> — Performance piece by Brian O'Doherty</p>
            </div>`,
            size: 'small'
        }
    ],
    '5-12': [
        {
            id: 'musical-scores',
            name: 'Musical Scores',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 440, height: 260 },
            content: `<div class="panel-text small">
                <p><strong>Musical Scores.</strong></p>
                <p>• <em>The King of Denmark</em> — Score by Morton Feldman</p>
                <p>• <em>Fontana Mix</em> — Score by John Cage</p>
            </div>`,
            size: 'small'
        }
    ],
    '5-13': [
        {
            id: 'maze-drawings-intro',
            name: 'The Maze - Tony Smith',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 620, height: 700 },
            content: `<div class="panel-text">
                <h2>THE MAZE / TONY SMITH</h2>
                <p class="byline">Drawings and Model Instructions</p>
                <img src="https://ubu.com/aspen/aspen5and6/images/mazeStatic.jpg" alt="The Maze" style="width: 100%; max-width: 400px; margin: 15px auto; display: block;">
                <p>As is clear from the drawings, "The Maze" was originally designed for a particular space. Thus the pathways around the pieces as well as through it are an integral part of the design. For this reason it is a labyrinth rather than a monument.</p>
                <p>I did not think of the symmetry of the piece as I was doing it, but I happened to notice when making the drawing that the central part is a five-foot square; the part including all the passages is a ten-foot square; then if you take the extension along the room, it is a fifteen-foot square. So it is a lot of expanding squares.</p>
                <p>On the other hand if you take different divisions, for instance if you take all these squares and carry them through, they make a grid which interpenetrates—the two sets of grids interpenetrate one another. In a certain sense it is a labyrinth of the mind. You can see that it becomes quite complex, but at the same time everything falls in very, very simply.</p>
                <p style="text-align: right;"><em>— Tony Smith</em></p>
                <hr style="margin: 15px 0; border: none; border-top: 1px solid #666;">
                <p><em>The Maze</em> was designed for the exhibition <em>Schemata 7</em>, at Finch College Museum, May 1957. The actual dimensions of the modules were 6'8" by 10' by 30" (two modules) and 6'8" by 5' by 30" (two modules).</p>
                <p><em>Original format: Single sheet, 24 by 8 inches, folded into thirds.</em></p>
            </div>`,
            size: 'medium'
        },
        {
            id: 'maze-grid-1',
            name: 'Grid Drawing 1',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen5and6/images/mazeGrid1.gif',
            panelSize: { width: 450, height: 420 },
            content: `<div class="panel-text small">
                <p><strong>Grid Drawing 1</strong> — Plan view showing the expanding square structure of The Maze.</p>
            </div>`
        },
        {
            id: 'maze-grid-2',
            name: 'Grid Drawing 2',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen5and6/images/mazeGrid2.gif',
            panelSize: { width: 450, height: 420 },
            content: `<div class="panel-text small">
                <p><strong>Grid Drawing 2</strong> — Interpenetrating grid pattern demonstrating the mathematical relationships within the sculpture.</p>
            </div>`
        },
        {
            id: 'maze-grid-3',
            name: 'Grid Drawing 3',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen5and6/images/mazeGrid3.gif',
            panelSize: { width: 450, height: 420 },
            content: `<div class="panel-text small">
                <p><strong>Grid Drawing 3</strong> — Complete overlay showing how the two grid systems interpenetrate one another.</p>
            </div>`
        },
        {
            id: 'maze-model-instructions',
            name: 'Model Instructions',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 560, height: 600 },
            content: `<div class="panel-text" style="font-size: 0.92em;">
                <h3>Model Assembly Instructions</h3>
                <img src="https://ubu.com/aspen/aspen5and6/images/guide.gif" alt="Assembly Guide" style="width: 100%; max-width: 180px; margin: 15px auto; display: block;">
                <p>The models have been scaled down to fit in this box. The models may be set up standing free on neutral ground. They should be set up in accordance with the plan indicated in the drawing.</p>
                <p>Those who wish to reproduce the work in its original dimensions (in metal or wood) may do so.</p>
                <h4>Instructions:</h4>
                <p>The individual pieces may be cut from the enclosed cardboards by a matte-knife (e.g. the General 850 available at any art supply store) guided by a metal ruler.</p>
                <p>The parts should be attached as indicated—i.e. the appropriate edges should be opposed to the grey areas. (Elmer's Glue All may be used).</p>
                <p>"White" edges should be darkened with ink or water color.</p>
                <p>The drawing above may serve as a guide for assembly.</p>
                <hr style="margin: 15px 0; border: none; border-top: 1px solid #666;">
                <p><em>To make a model of the sculpture, see items 7, 8, 9, 10, 11, 25, 26, and 27 for the cardboard model components.</em></p>
            </div>`,
            size: 'medium'
        }
    ],
    '5-14': [
        {
            id: 'translation',
            name: 'Translation',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 440, height: 220 },
            content: `<div class="panel-text small">
                <p><strong>Translation of Jealousy.</strong> Translation by Richard Howard of recorded excerpt from Robbe-Grillet's work.</p>
            </div>`,
            size: 'small'
        }
    ],
    '5-15': [
        {
            id: 'film-reel',
            name: 'Film Reel',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 440, height: 260 },
            content: `<div class="panel-text small">
                <p><strong>Four Films by Four Artists.</strong> Super-8 film reel containing four clips by experimental filmmakers. Part of ASPEN's commitment to multimedia publishing.</p>
            </div>`,
            size: 'small'
        }
    ],
    '5-16': [
        {
            id: 'Poem, March 1966',
            name: 'Poem, March 1966',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 520, height: 850 },
            content: `<div class="panel-text">
                <h2>Poem, March 1966</h2>
                <p class="byline" style="margin-bottom: 2em;">Conceptual poetry by Dan Graham.</p>
                <p>Schema for a set of poems whose component pages are specifically published as individual poems in various magazines. Each poem-page is to be set in its final form by the editor of the publication where it is to appear, the exact data in each particular instance to correspond to the fact(s) of its published appearance.</p>
                <p>1 Using any arbitrary schematic (such as the example published here) produces a large, finite permutation of specific, discrete poems.</p>
                <p>2 If a given variant-poem is attempted to be set up by the editor following the logic step-by-step (linearly), it would be found impossible to compose a completed version of the poem as each of the component lines of exact data requiring completion (in terms of specific numbers and percentages) would be contingently determined by every other number and percentage which itself in turn would be determined by the other numbers or percentages, ad infinitum.</p>
                <p>3 It would be possible to 'compose' the entire set of permutationally possible poems and to select the applicable variant(s) with the aid of a computer which could 'see' the ensemble instantly.</p>

                <h3 class="schema-poem-header" style="margin-top: 2.5em; margin-bottom: 0.8em; text-transform: uppercase; letter-spacing: 0.1em; text-align: center; font-size: 0.9em;">SCHEMA:</h3>
                <div class="schema-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.4em 2em; font-size: 0.95em; line-height: 1.5; max-width: fit-content; margin: 0 auto;">
                    <span style="text-align: right;">(number of)</span><span>adjectives</span>
                    <span style="text-align: right;">(number of)</span><span>adverbs</span>
                    <span style="text-align: right;">(percentage of)</span><span>area not occupied by type</span>
                    <span style="text-align: right;">(percentage of)</span><span>area occupied by type</span>
                    <span style="text-align: right;">(number of)</span><span>columns</span>
                    <span style="text-align: right;">(number of)</span><span>conjunctions</span>
                    <span style="text-align: right;">(depth of)</span><span>depression of type into surface of page</span>
                    <span style="text-align: right;">(number of)</span><span>gerunds</span>
                    <span style="text-align: right;">(number of)</span><span>infinitives</span>
                    <span style="text-align: right;">(number of)</span><span>letters of alphabet</span>
                    <span style="text-align: right;">(number of)</span><span>lines</span>
                    <span style="text-align: right;">(number of)</span><span>mathematical symbols</span>
                    <span style="text-align: right;">(name of)</span><span>paper stock</span>
                    <span style="text-align: right;">(name of)</span><span>typeface</span>
                    <span style="text-align: right;">(number of)</span><span>nouns</span>
                    <span style="text-align: right;">(number of)</span><span>numbers</span>
                    <span style="text-align: right;">(perimeter of)</span><span>page</span>
                    <span style="text-align: right;">(weight of)</span><span>page</span>
                    <span style="text-align: right;">(number of)</span><span>participles</span>
                    <span style="text-align: right;">(number of)</span><span>prepositions</span>
                    <span style="text-align: right;">(number of)</span><span>pronouns</span>
                    <span style="text-align: right;">(number of)</span><span>punctuation marks</span>
                    <span style="text-align: right;">(number of)</span><span>sentences</span>
                    <span style="text-align: right;">(number of)</span><span>verbs</span>
                    <span style="text-align: right;">(number of)</span><span>words</span>
                    <span style="text-align: right;">(number of)</span><span>words capitalized</span>
                    <span style="text-align: right;">(number of)</span><span>words italicized</span>
                    <span style="text-align: right;">(number of)</span><span>words not capitalized</span>
                    <span style="text-align: right;">(number of)</span><span>words not italicized</span>
                </div>

                <h3 class="schema-poem-header" style="margin-top: 2.5em; margin-bottom: 0.8em; text-transform: uppercase; letter-spacing: 0.1em; text-align: center; font-size: 0.9em;">POEM:</h3>
                <div class="poem-values" style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.4em 2em; font-size: 0.95em; line-height: 1.5; max-width: fit-content; margin: 0 auto;">
                    <span style="text-align: right;">35</span><span>adjectives</span>
                    <span style="text-align: right;">7</span><span>adverbs</span>
                    <span style="text-align: right;">35.52%</span><span>area not occupied by type</span>
                    <span style="text-align: right;">64.48%</span><span>area occupied by type</span>
                    <span style="text-align: right;">1</span><span>column</span>
                    <span style="text-align: right;">5</span><span>conjunctions</span>
                    <span style="text-align: right;">.0025 cm.</span><span>depression of type into surface of page</span>
                    <span style="text-align: right;">0</span><span>gerunds</span>
                    <span style="text-align: right;">4</span><span>infinitives</span>
                    <span style="text-align: right;">1512</span><span>letters of alphabet</span>
                    <span style="text-align: right;">46</span><span>lines</span>
                    <span style="text-align: right;">0</span><span>mathematical symbols</span>
                    <span style="text-align: right;">Warren's Olde Style</span><span>paper stock</span>
                    <span style="text-align: right;">Universal Medium Extended</span><span>typeface</span>
                    <span style="text-align: right;">63</span><span>nouns</span>
                    <span style="text-align: right;">35</span><span>numbers</span>
                    <span style="text-align: right;">99 cm.</span><span>perimeter of page</span>
                    <span style="text-align: right;">9.9 grams</span><span>weight of page</span>
                    <span style="text-align: right;">2</span><span>participles</span>
                    <span style="text-align: right;">44</span><span>prepositions</span>
                    <span style="text-align: right;">4</span><span>pronouns</span>
                    <span style="text-align: right;">45</span><span>punctuation marks</span>
                    <span style="text-align: right;">0</span><span>sentences</span>
                    <span style="text-align: right;">1</span><span>verb</span>
                    <span style="text-align: right;">299</span><span>words</span>
                    <span style="text-align: right;">35</span><span>words capitalized</span>
                    <span style="text-align: right;">0</span><span>words italicized</span>
                    <span style="text-align: right;">264</span><span>words not capitalized</span>
                    <span style="text-align: right;">299</span><span>words not italicized</span>
                </div>
            </div>`,
            size: 'large'
        }
    ],
    '5-17': [
        // Page 6: Diagram - Set A (235x273)
        {
            id: 'serial-project-seta',
            name: 'Serial Project #1',
            listName: 'Set A Diagram',
            type: 'image',
            extension: 'gif',
            url: 'images/issue5+6/item17/serialProj1.gif',
            panelType: 'series-panel',
            panelSize: { width: 258, height: 330 },
            content: ``
        },
        // Page 1: Text Block 1 (with title)
        {
            id: 'serial-project-text1',
            name: 'Serial Project #1',
            listName: 'Text 1',
            type: 'text',
            extension: 'txt',
            panelType: 'series-panel',
            panelSize: { width: 450, height: 500 },
            content: `<div class="panel-text series-text" style="font-size:0.85em;line-height:1.6;padding:15px;">
                <h2 style="font-size:1.1em;letter-spacing:0.2em;margin-bottom:0.3em;text-align:center;">SERIAL PROJECT #1, 1966</h2>
                <p class="centered" style="font-size:0.9em;letter-spacing:0.15em;margin:0 0 1.5em 0;">SOL LEWITT</p>
                <p>The premise governing this series is: to place one form within another and include all major variations in two and three dimensions. This is to be done in the most succinct manner, using the fewest measurements. It would be a finite series using the square and cube as its syntax. A more complex form would be too interesting in itself and obstruct the meaning of the whole. There is no need to invent new forms. The square and cube are efficient and symmetrical. In order to free a square within a larger square, the larger square is divided into nine equal parts. The center square would be equally distant from the outer square and exactly centered. A single measurement is used as the basis for the series. There is a large version and a small version. In the larger, the basic measure is 28" (A 28" tube can be made in one piece to fit through the smallest door—30"). The outer measure was formed by multiplying 28" by 3 and subtracting the width of the material (1-1/2"—the pieces were constructed of 1-1/2" square aluminum tubing) 28"x3 = 84 - (1-1/2 + 1-1/2) = 81". The two measurements for the large set are 28" and 81". All of the pieces in the series contain these measurements (The flat pieces are 1-1/2" high because that is the height of the metal. The two measurements used in the smaller set are 13-3/8"and 4-3/8".</p>
            </div>`
        },
        // Page 2: Text Block 2
        {
            id: 'serial-project-text2',
            name: 'Serial Project #1',
            listName: 'Text 2',
            type: 'text',
            extension: 'txt',
            panelType: 'series-panel',
            panelSize: { width: 450, height: 500 },
            content: `<div class="panel-text series-text" style="font-size:0.85em;line-height:1.6;padding:15px;">
                <p>The premise, "A', could be stated: 'A work that uses the form of a square and the form of a cube in as many ways as possible within a given number of variations." </p>
                <p style="margin-top:1em;">The premise would imply that only these forms would be used and that the work would be finished when all variations were completed. The artist would deviate from the premise at the risk of losing the logic of the whole.</p>
            </div>`
        },
         // Page 5: Diagram - Set B (270x310)
        {
            id: 'serial-project-setb',
            name: 'Serial Project #1',
            listName: 'Set B Diagram',
            type: 'image',
            extension: 'gif',
            url: 'images/issue5+6/item17/serialProj2.gif',
            panelType: 'series-panel',
            panelSize: { width: 261, height: 330 },
            content: ``
        },
        // Page 3: Text Block 3
        {
            id: 'serial-project-text3',
            name: 'Serial Project #1',
            listName: 'Text 3',
            type: 'text',
            extension: 'txt',
            panelType: 'series-panel',
            panelSize: { width: 450, height: 500 },
            content: `<div class="panel-text series-text" style="font-size:0.85em;line-height:1.6;padding:15px;">
                <p>The set contains nine pieces. They are all of the variations within the scope of the first premise. The first variation is a square within a square. The other variations follow: a cube within a square, a square within a cube, an outer form raised to the height of the inner cube, the inner cube raised to the height of the outer, larger cube, a cube within a cube and all crossmatching of these forms. The first set contains nine pieces. These pieces are laid out on a grid. The grid equalizes the spacing and makes all of the pieces and spaces between of equal importance. The individual pieces are arranged in three rows of three forms each. In each row there are three different parts and three parts that are the same. The inner forms of one row of three are read in sequence as are the outer forms. The possible permutations of these rows are: 123, 456, 789, 147, 258, 369, 159, 357.</p>
                <p style="margin-top:1.2em;">The measurements for the large set are:</p>
                <div style="display:grid; grid-template-columns: 1fr 1fr 1fr; gap: 0.8em 1em; margin: 1em 0; font-size: 0.9em;">
                    <div>1. Inside 28" x 28"<br>&nbsp;&nbsp;&nbsp;Outside 81" x 81"</div>
                    <div>2. Inside 28" x 28" x 28"<br>&nbsp;&nbsp;&nbsp;Outside 81" x 81"</div>
                    <div>3. Inside 28" x 28" x 81"<br>&nbsp;&nbsp;&nbsp;Outside 81" x 81"</div>
                    <div>4. Inside 28" x 28"<br>&nbsp;&nbsp;&nbsp;Outside 81" x 81" x 28"</div>
                    <div>5. Inside 28" x 28" x 28"<br>&nbsp;&nbsp;&nbsp;Outside 81" x 81" x 28"</div>
                    <div>6. Inside 28" x 28" x 81"<br>&nbsp;&nbsp;&nbsp;Outside 81" x 81" x 28"</div>
                    <div>7. Inside 28" x 28"<br>&nbsp;&nbsp;&nbsp;Outside 81" x 81" x 81"</div>
                    <div>8. Inside 28" x 28" x 28"<br>&nbsp;&nbsp;&nbsp;Outside 81" x 81" x 81"</div>
                    <div>9. Inside 28" x 28" x 81"<br>&nbsp;&nbsp;&nbsp;Outside 81" x 81" x 81"</div>
                </div>
                <p>For the small set substitute 13-3/8" for 81" and 4-5/8" for 28".</p>
            </div>`
        },
         // Page 6: Diagram - Set C (273x273)
        {
            id: 'serial-project-setc',
            name: 'Serial Project #1',
            listName: 'Set C Diagram',
            type: 'image',
            extension: 'gif',
            url: 'images/issue5+6/item17/serialProj3.gif',
            panelType: 'series-panel',
            panelSize: { width: 300, height: 330 },
            content: ``
        },
        // Page 4: Text Block 4
        {
            id: 'serial-project-text4',
            name: 'Serial Project #1',
            listName: 'Text 4',
            type: 'text',
            extension: 'txt',
            panelType: 'series-panel',
            panelSize: { width: 600, height: 600 },
            content: `<div class="panel-text series-text" style="font-size:0.85em;line-height:1.6;padding:15px;">
                <p>The sets of nine are placed in four groups. Each group comprises variations on open or closed forms.</p>
                <div style="display: flex; align-items: center; justify-content: center; gap: 1em; margin: 1.5em 0;">
                    <div style="text-align: right; font-size: 0.9em;">
                        <div>closed inside</div>
                        <div>closed outside</div>
                        <div style="margin-top: 1em;">open inside</div>
                        <div>open outside</div>
                    </div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; border: 1px solid #0A0A0A; width: 60px; height: 60px;">
                        <div style="border: 1px solid #0A0A0A; display: flex; align-items: center; justify-content: center;">D</div>
                        <div style="border: 1px solid #0A0A0A; display: flex; align-items: center; justify-content: center;">C</div>
                        <div style="border: 1px solid #0A0A0A; display: flex; align-items: center; justify-content: center;">A</div>
                        <div style="border: 1px solid #0A0A0A; display: flex; align-items: center; justify-content: center;">B</div>
                    </div>
                    <div style="text-align: left; font-size: 0.9em;">
                        <div>open outside</div>
                        <div>closed outside</div>
                        <div style="margin-top: 1em;">closed inside</div>
                        <div>open outside</div>
                    </div>
                </div>
                <p>In cases in which the same plane is occupied by both the inside and outside forms, the inside plane takes precedence. This is done so that there is more information given the viewer. If it were the obverse more forms would be invisible, impeding the viewer's understanding of the whole set. When the larger form is closed and the top of the smaller form is not on the same plane as the larger— but lower— the smaller form is placed inside. If the viewer cannot see the interior form he may believe it is there or not but he knows which form he believes is there or not there. The evidence given him by the other pieces in the set, and by reference to other sets will inform him as to what should be there. The sets are grouped in the most symmetrical way possible. Each set mirrors the others, with the higher pieces concentrated in the center. The grouping of sets allows additional sets to become obvious such as: A9, B9, C9, D9, or A258B258.</p>
            </div>`
        },       
        // Page 7: Diagram - Set D (61x61)
        {
            id: 'serial-project-setd',
            name: 'Serial Project #1',
            listName: 'Set D Diagram',
            type: 'image',
            extension: 'gif',
            url: 'images/issue5+6/item17/serialProj5.gif',
            panelType: 'series-panel',
            panelSize: { width: 300, height: 330 },
            content: ``
        },
        // Page 10: Diagram - Set E (271x326)
        {
            id: 'serial-project-sete',
            name: 'Serial Project #1',
            listName: 'Set E Diagram',
            type: 'image',
            extension: 'jpg',
            url: 'images/issue5+6/item17/serialProj6.jpg',
            panelType: 'series-panel',
            panelSize: { width: 249, height: 330 },
            content: ``
        },
        // Page 11: Installation Photo 1 (270x271)
        {
            id: 'serial-project-photo1',
            name: 'Serial Project #1',
            listName: 'Installation 1',
            type: 'image',
            extension: 'jpg',
            url: 'images/issue5+6/item17/serialProj7.jpg',
            panelType: 'series-panel',
            panelSize: { width: 50, height: 330 },
            content: ``
        },
        // Page 12: Installation Photo 2 (270x269)
        {
            id: 'serial-project-photo2',
            name: 'Serial Project #1',
            listName: 'Installation 2',
            type: 'image',
            extension: 'jpg',
            url: 'images/issue5+6/item17/serialProj8.jpg',
            panelType: 'series-panel',
            panelSize: { width: 301, height: 330 },
            content: ``
        },
        // Page 13: Installation Photo 3 (270x272)
        {
            id: 'serial-project-photo3',
            name: 'Serial Project #1',
            listName: 'Installation 3',
            type: 'image',
            extension: 'jpg',
            url: 'images/issue5+6/item17/serialProj9.jpg',
            panelType: 'series-panel',
            panelSize: { width: 270, height: 302 },
            content: ``
        },
        // Page 14: Installation Photo 4 (270x269)
        {
            id: 'serial-project-photo4',
            name: 'Serial Project #1',
            listName: 'Installation 4',
            type: 'image',
            extension: 'jpg',
            url: 'images/issue5+6/item17/serialProj10.jpg',
            panelType: 'series-panel',
            panelSize: { width: 301, height: 330 },
            content: ``
        }
    ],
    '5-18': [
        {
            id: 'seven-tiers',
            name: 'Seven Translucent Tiers',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 360 },
            content: `<div class="panel-text">
                <h2>Seven Translucent Tiers</h2>
                <p class="byline">by Mel Bochner</p>
                <p>A work consisting of seven translucent sheets enclosed within a 16 by 8 inch outer sheet.</p>
                <p>Each layer reveals and conceals the layers beneath, creating a meditation on depth, transparency, and the accumulation of visual information.</p>
                <p>The piece exemplifies Bochner's interest in seriality, measurement, and the phenomenology of perception.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '5-19': [
        {
            id: 'structural-play-game',
            name: 'Structural Play #3',
            type: 'interactive',
            extension: 'game',
            panelType: 'game-panel',
            panelSize: { width: 560, height: 640 },
            content: `<div class="game-panel-content">
                <div class="game-header">
                    <h2>STRUCTURAL PLAY #3</h2>
                    <p class="byline">Brian O'Doherty</p>
                </div>
                <div class="game-stage">
                    <div class="game-grid" id="structuralPlayGrid">
                        <div class="grid-cell" data-pos="0"></div>
                        <div class="grid-cell" data-pos="1"></div>
                        <div class="grid-cell" data-pos="2"></div>
                        <div class="grid-cell" data-pos="3"></div>
                        <div class="grid-cell" data-pos="4"></div>
                        <div class="grid-cell" data-pos="5"></div>
                        <div class="grid-cell" data-pos="6"></div>
                        <div class="grid-cell" data-pos="7"></div>
                        <div class="grid-cell" data-pos="8"></div>
                    </div>
                    <div class="game-performers">
                        <div class="performer performer-a" id="performerA" draggable="true">A</div>
                        <div class="performer performer-b" id="performerB" draggable="true">B</div>
                    </div>
                </div>
                <div class="game-dialogue" id="gameDialogue">
                    <p class="dialogue-line">"Do you know who I am?"</p>
                </div>
                <div class="game-controls">
                    <button class="game-btn" onclick="resetStructuralPlay()">RESET</button>
                    <button class="game-btn" onclick="advanceDialogue()">NEXT LINE</button>
                </div>
                <div class="game-instructions">
                    <p>Drag performers A and B onto the grid. Click NEXT LINE to advance the dialogue.</p>
                </div>
            </div>`,
            size: 'large'
        }
    ],
    '5-20': [
        {
            id: 'king-of-denmark',
            name: 'The King of Denmark',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 500, height: 460 },
            content: `<div class="panel-text">
                <h2>The King of Denmark</h2>
                <p class="byline">Score by Morton Feldman</p>
                <p>A graphic score for solo percussion, composed in 1964.</p>
                <p>The score consists of a grid of symbols indicating relative dynamics and density of attacks. All sounds are to be produced by skin contact only—fingers, palms, and arms touching the instruments.</p>
                <p>The piece represents Feldman's radical approach to notation, where precise pitches give way to textures and gestures, allowing the performer interpretive freedom within a controlled framework.</p>
                <p><em>Duration: approximately 6 minutes</em></p>
            </div>`,
            size: 'medium'
        }
    ],
    '5-21': [
        {
            id: 'fontana-mix',
            name: 'Fontana Mix',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 520, height: 500 },
            content: `<div class="panel-text">
                <h2>Fontana Mix</h2>
                <p class="byline">Score by John Cage, 1958</p>
                <p>A graphic score consisting of ten transparent sheets with points, and ten drawings of six curved lines. The sheets can be superimposed in any way to produce a realization.</p>
                <p>The work can be performed as tape music, or as music for any instrument or combination of instruments, or as a score for the actions of a performer.</p>
                <p>Cage created the piece at the Studio di Fonologia in Milan, using the random procedures of the I Ching to determine the parameters of the sounds.</p>
                <p><em>Duration: indeterminate</em></p>
            </div>`,
            size: 'medium'
        }
    ],
    '5-22': [
        {
            id: 'maze-part-1',
            name: 'Maze Model Part 1',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 400, height: 280 },
            content: `<div class="panel-text small">
                <p><strong>Maze Model Part 1.</strong> Cardboard model component designed by Tony Smith. Cut out and assemble with other parts to construct a three-dimensional maze sculpture.</p>
                <p><em>See Items 7, 22-27 for complete model.</em></p>
            </div>`,
            size: 'small'
        }
    ],
    '5-23': [
        {
            id: 'maze-part-2',
            name: 'Maze Model Part 2',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 400, height: 280 },
            content: `<div class="panel-text small">
                <p><strong>Maze Model Part 2.</strong> Second cardboard component of Tony Smith's Maze. Each piece interlocks with others according to the assembly diagram.</p>
            </div>`,
            size: 'small'
        }
    ],
    '5-24': [
        {
            id: 'maze-part-3',
            name: 'Maze Model Part 3',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 400, height: 280 },
            content: `<div class="panel-text small">
                <p><strong>Maze Model Part 3.</strong> Third cardboard component. The assembled maze creates pathways that "are an integral part of the design."</p>
            </div>`,
            size: 'small'
        }
    ],
    '5-25': [
        {
            id: 'maze-part-4',
            name: 'Maze Model Part 4',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 400, height: 280 },
            content: `<div class="panel-text small">
                <p><strong>Maze Model Part 4.</strong> Fourth cardboard component. The central part forms a five-foot square; the complete piece expands to ten, then fifteen-foot squares.</p>
            </div>`,
            size: 'small'
        }
    ],
    '5-26': [
        {
            id: 'maze-part-5',
            name: 'Maze Model Part 5',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 400, height: 280 },
            content: `<div class="panel-text small">
                <p><strong>Maze Model Part 5.</strong> Fifth cardboard component. The interpenetrating grids create "a labyrinth of the mind."</p>
            </div>`,
            size: 'small'
        }
    ],
    '5-27': [
        {
            id: 'maze-part-6',
            name: 'Maze Model Part 6',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 400, height: 280 },
            content: `<div class="panel-text small">
                <p><strong>Maze Model Part 6.</strong> Final cardboard component. "It becomes quite complex, but at the same time everything falls in very, very simply." — Tony Smith</p>
            </div>`,
            size: 'small'
        }
    ],
    '5-28': [
        {
            id: 'advertisements-5',
            name: 'Advertisements',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>Advertisements Folder.</strong> Various promotional materials from contemporary organizations and brands.</p>
            </div>`,
            size: 'small'
        }
    ],

    // ========================================
    // ISSUE 6A: THE PERFORMANCE ART ISSUE
    // ========================================
    '6-1': [
        {
            id: 'envelope-6',
            name: 'Envelope',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>Envelope.</strong> Mailing envelope designed by Ralph Ortiz. Published Winter 1968-69, edited by Jon Hendricks.</p>
            </div>`,
            size: 'small'
        }
    ],
    '6-2': [
        {
            id: 'peace-object',
            name: 'Peace Object',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>Peace Object.</strong> Collage by Lil Picard. A mixed-media work reflecting the counterculture's antiwar sentiments.</p>
            </div>`,
            size: 'small'
        }
    ],
    '6-3': [
        {
            id: 'sky-change',
            name: 'Sky/Change',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 440, height: 240 },
            content: `<div class="panel-text small">
                <p><strong>Sky/Change.</strong> Notes on projected sky environment by Geoffrey Hendricks. A conceptual piece exploring the sky as an artistic medium and site for intervention.</p>
            </div>`,
            size: 'small'
        }
    ],
    '6-4': [
        {
            id: 'no-event',
            name: 'No',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>No.</strong> Event notes arranged by Kate Millett. Performance instructions for a participatory event.</p>
            </div>`,
            size: 'small'
        }
    ],
    '6-5': [
        {
            id: 'push-pull',
            name: 'Push and Pull',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 500, height: 440 },
            content: `<div class="panel-text">
                <h2>Push and Pull: A Furniture Comedy for Hans Hoffman</h2>
                <p class="byline">by Allan Kaprow</p>
                <p>Performance description for a Happening—one of Kaprow's signature participatory art events. Participants rearrange furniture according to instructions, creating unexpected spatial configurations.</p>
                <p>The piece pays homage to painter Hans Hofmann's "push and pull" theory of pictorial space, translating it into three-dimensional action.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '6-6': [
        {
            id: 'soft-transformations',
            name: 'Soft Transformations',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 500, height: 420 },
            content: `<div class="panel-text">
                <h2>Program Notes for "Soft Transformations"</h2>
                <p>Performance notes featuring Nam June Paik and others. Documents an intermedia event combining video, music, and live performance.</p>
                <p>Paik's pioneering video art challenged conventional boundaries between electronic media and live performance.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '6-7': [
        {
            id: 'diagram-projection',
            name: 'Diagram of Projection',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 440, height: 240 },
            content: `<div class="panel-text small">
                <p><strong>The Diagram of Projection of "White Calligraphy".</strong> Performance notes by Takahiko Iimura. Documents the conceptual framework for a projected visual piece.</p>
            </div>`,
            size: 'small'
        }
    ],
    '6-8': [
        {
            id: 'easthampton-letter',
            name: 'Easthampton Letter',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 500, height: 420 },
            content: `<div class="panel-text">
                <h2>Descriptive Letter of Our Summer in Easthampton</h2>
                <p class="byline">by Ken Jacobs</p>
                <p>A letter describing a film experiment conducted over the summer. Jacobs documents his process and reflections on experimental filmmaking.</p>
                <p>The personal, epistolary format reflects the intimate, process-oriented nature of avant-garde art making in the 1960s.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '6-9': [
        {
            id: 'viking-dada',
            name: 'Viking Dada',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 440, height: 240 },
            content: `<div class="panel-text small">
                <p><strong>Viking Dada.</strong> Collage and memos by Al Hansen. A playful yet serious engagement with Dada traditions, combining visual and textual elements.</p>
            </div>`,
            size: 'small'
        }
    ],
    '6-10': [
        {
            id: 'divisions-rubble',
            name: 'Divisions and Rubble',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 500, height: 420 },
            content: `<div class="panel-text">
                <h2>Divisions and Rubble</h2>
                <p class="byline">by Carolee Schneemann</p>
                <p>Performance notes documenting one of Schneemann's visceral, body-centered works. Her performances challenged conventions of the female body in art.</p>
                <p>The piece explores themes of fragmentation, destruction, and transformation.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '6-11': [
        {
            id: 'heavy-yoga',
            name: 'Heavy Yoga',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 220 },
            content: `<div class="panel-text small">
                <p><strong>Heavy Yoga.</strong> Performance description by Steve Rose. Documents a physical performance exploring bodily limits and meditative practice.</p>
            </div>`,
            size: 'small'
        }
    ],
    '6-12': [
        {
            id: 'destruction-theater',
            name: 'Destruction Theater',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 520, height: 480 },
            content: `<div class="panel-text">
                <h2>Destruction Theater Manifesto</h2>
                <p class="byline">by Ralph Ortiz</p>
                <p>Notes outlining Ortiz's philosophy of destruction as creative act. Drawing on Antonin Artaud's Theater of Cruelty, Ortiz advocated for art that confronted audiences viscerally.</p>
                <p>The manifesto articulates how destruction can be a form of renewal and transformation, challenging bourgeois art conventions.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '6-13': [
        {
            id: 'labyrinths',
            name: 'Labyrinths',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 500, height: 420 },
            content: `<div class="panel-text">
                <h2>Labyrinths and Psychological Stress</h2>
                <p class="byline">by Jean Toche</p>
                <p>Performance notes exploring the labyrinth as both physical structure and psychological metaphor. The piece investigates how spatial disorientation produces emotional and cognitive effects.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '6-14': [
        {
            id: 'deteriorations',
            name: 'Deteriorations',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 220 },
            content: `<div class="panel-text small">
                <p><strong>Deteriorations.</strong> Notes by Bici Hendricks. Documents processes of decay and transformation in materials and concepts.</p>
            </div>`,
            size: 'small'
        }
    ],
    '6-15': [
        {
            id: 'some-notes',
            name: 'Some Notes',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 440, height: 260 },
            content: `<div class="panel-text small">
                <p><strong>Some Notes.</strong> Notes by Jon Hendricks with publication details. Contains editor's reflections and information about the issue's production.</p>
            </div>`,
            size: 'small'
        }
    ],

    // ========================================
    // ISSUE 7: THE BRITISH ISSUE
    // ========================================
    '7-3': [
        {
            id: 'order-form',
            name: 'Order Form',
            type: 'text',
            extension: 'txt',
            panelType: 'long-form-panel',
            panelSize: { width: 440, height: 720 },
            panelTitle: { left: 'Order Form', right: '' },
            content: `<div class="form-panel">
<div class="form-body">

<!-- LEFT COLUMN: Title + info -->
<div class="form-title-block">
<div class="form-logo-stack">ASPEN<br>SPEN<br>PEN<br>EN<br>N</div>
<div class="form-title">ORDER FORM</div>
<div class="form-rates-section">
<span class="form-rates-label">U.S. Subscription rates:</span>
<span class="form-rate-row"><span>1 year</span> <span>$12.95</span></span>
<span class="form-rate-row"><span>2 years</span> <span>$23.95</span></span>
</div>
<div class="form-note-row">
<span>Canadian and foreign orders</span>
<span class="form-note-sub">(Payable in U.S. funds)</span>
<span>Add $2 to above</span>
</div>
<p class="form-info-text">Single copies and back issues are $4 each. All back issues are out of print, except for Issue 2 and 3.</p>
</div>

<!-- RIGHT COLUMN: All form fields -->
<div class="form-inline-check-row">
<span>Send ASPEN for</span>
<label><input type="checkbox" name="duration-1yr"> one year</label>
<label><input type="checkbox" name="duration-2yr"> two years to</label>
</div>

<!-- SUBSCRIBER INFO -->
<div class="form-fields-group">
<div class="form-field">
<div class="form-field-label">Name</div>
<input type="text" name="subscriber-name" class="form-fill-input">
</div>
<div class="form-field">
<div class="form-field-label">Address</div>
<input type="text" name="subscriber-address" class="form-fill-input">
</div>
<div class="form-field">
<div class="form-field-label">City</div>
<input type="text" name="subscriber-city" class="form-fill-input">
</div>
<div class="form-field">
<div class="form-field-label">State</div>
<input type="text" name="subscriber-state" class="form-fill-input">
</div>
<div class="form-field">
<div class="form-field-label">Zipcode</div>
<input type="text" name="subscriber-zip" class="form-fill-input">
</div>
</div>

<!-- SUBSCRIPTION TYPE -->
<div class="form-inline-check-row">
<span>Above is a new subscription</span>
<label><input type="checkbox" name="type-new"></label>
<span class="form-spacer"></span>
<span>Renewal</span>
<label><input type="checkbox" name="type-renewal"></label>
</div>

<!-- GIFT SECTION -->
<div class="form-gift-box">
<div class="form-gift-label">If above is a GIFT, it is from:</div>
<div class="form-field">
<div class="form-field-label">Name</div>
<input type="text" name="gift-name" class="form-fill-input">
</div>
<div class="form-field">
<div class="form-field-label">Address</div>
<input type="text" name="gift-address" class="form-fill-input">
</div>
<div class="form-field">
<div class="form-field-label">City</div>
<input type="text" name="gift-city" class="form-fill-input">
</div>
<div class="form-field">
<div class="form-field-label">State</div>
<input type="text" name="gift-state" class="form-fill-input">
</div>
<div class="form-field">
<div class="form-field-label">Zipcode</div>
<input type="text" name="gift-zip" class="form-fill-input">
</div>
<!-- CARD OPTIONS -->
<div class="form-inline-check-row">
<span>Please send card:</span>
<label>Birthday <input type="checkbox" name="card-birthday"></label>
<label>Gift <input type="checkbox" name="card-gift"></label>
<label>Xmas <input type="checkbox" name="card-xmas"></label>
</div>
</div>

<!-- PAYMENT -->
<div class="form-payment-row">
<span>I enclose $</span>
<input type="text" name="payment-amount" class="form-fill-input form-input-short" placeholder="0.00">
<span class="form-note-italic">(All orders payable in advance)</span>
</div>

<!-- FOOTER -->
<div class="form-footer">
Mail to: ASPEN, 333 Sixth Avenue, New York, N.Y. 10014
</div>


<div class="form-save-status"></div>

</div>
</div>`,
            size: 'medium'
        }
    ],
    '7-10': [
        {
            id: 'audio-tavener',
            name: 'John Tavener',
            type: 'text',
            extension: 'txt',
            panelType: 'audio-panel',
            panelSize: { width: 400, height: 400 },
            panelTitle: { left: '♫ Audio Tavener', right: 'SIDE A' },
            content: `<div class="audio-panel">
<div class="audio-body">
<section class="audio-artist-section">
<div class="artist-header">
<div class="album-art-container">
<img src="https://ubu.com/aspen/aspen7/images/audio7Aa.gif" alt="Vinyl Record" class="audio-album-art">
<div class="audio-vinyl-deco"></div>
</div>
<div class="artist-info">
<h2 class="artist-name">John Tavener</h2>
<p class="album-title"><strong>Three Songs for Surrealists</strong></p>
<p class="album-credits">Lyrics by Edward Lucie-Smith<br>For <a href="#" class="lyrics-link" onclick="navigateToItem(9); return false;">lyrics</a>, read item 9</p>
</div>
</div>
<div class="track-list">
<div class="track-item" data-audio-url="https://ubu.com/media/sound/aspen/mp3/tavener1.mp3" data-track-title="For Rene Magritte" data-track-duration="2:09">
<div class="track-info">
<span class="track-title"><strong>For Rene Magritte</strong></span>
<span class="track-subtitle">2:09</span>
</div>
<span class="track-play-icon">▶</span>
</div>
<div class="track-item" data-audio-url="https://ubu.com/media/sound/aspen/mp3/tavener2.mp3" data-track-title="For Max Ernst" data-track-duration="3:27">
<div class="track-info">
<span class="track-title"><strong>For Max Ernst</strong></span>
<span class="track-subtitle">3:27</span>
</div>
<span class="track-play-icon">▶</span>
</div>
<div class="track-item" data-audio-url="https://ubu.com/media/sound/aspen/mp3/tavener3.mp3" data-track-title="For Salvador Dali" data-track-duration="3:08">
<div class="track-info">
<span class="track-title"><strong>For Salvador Dali</strong></span>
<span class="track-subtitle">3:08</span>
</div>
<span class="track-play-icon">▶</span>
</div>
</div>
</section>
</div>
<div class="audio-waveform">
<span></span><span></span><span></span><span></span><span></span>
<span></span><span></span><span></span><span></span><span></span>
</div>
</div>`,
            size: 'medium'
        },
        {
            id: 'audio-logue',
            name: 'Christopher Logue',
            type: 'text',
            extension: 'txt',
            panelType: 'audio-panel',
            panelSize: { width: 400, height: 400 },
            panelTitle: { left: '♫ Audio Logue', right: 'SIDE B' },
            content: `<div class="audio-panel">
<div class="audio-body">
<section class="audio-artist-section">
<div class="artist-header">
<div class="album-art-container">
<img src="https://ubu.com/aspen/aspen7/images/audio7Aa.gif" alt="Album Art" class="audio-album-art">
<div class="audio-vinyl-deco"></div>
</div>
<div class="artist-info">
<h2 class="artist-name">Christopher Logue</h2>
<p class="album-title">reads <strong>New Numbers</strong></p>
</div>
</div>
<div class="track-list">
<div class="track-item" data-audio-url="https://ubu.com/media/sound/aspen/mp3/logue1.mp3" data-track-title="This is the final statement..." data-track-duration="2:39">
<div class="track-info">
<span class="track-title">"This is the final statement..."</span>
<span class="track-subtitle">2:39</span>
</div>
<span class="track-play-icon">▶</span>
</div>
<div class="track-item" data-audio-url="https://ubu.com/media/sound/aspen/mp3/logue2.mp3" data-track-title="A policeman is walking..." data-track-duration="1:07">
<div class="track-info">
<span class="track-title">"A policeman is walking..."</span>
<span class="track-subtitle">1:07</span>
</div>
<span class="track-play-icon">▶</span>
</div>
<div class="track-item" data-audio-url="https://ubu.com/media/sound/aspen/mp3/logue3.mp3" data-track-title="He was a youth from the suburbs..." data-track-duration="4:56">
<div class="track-info">
<span class="track-title">"He was a youth from the suburbs..."</span>
<span class="track-subtitle">4:56</span>
</div>
<span class="track-play-icon">▶</span>
</div>
</div>
</section>
</div>
<div class="audio-waveform">
<span></span><span></span><span></span><span></span><span></span>
<span></span><span></span><span></span><span></span><span></span>
</div>
</div>`,
            size: 'medium'
        }
    ],
    '8-14': [
        {
            id: 'educational-kits-form',
            name: 'Educational Kits Form',
            type: 'text',
            extension: 'txt',
            panelType: 'long-form-panel',
            panelSize: { width: 700, height: 900 },
            panelTitle: { left: 'Subscription form', right: 'FORM 8-A · 1971' },
            content: `<div class="form-panel">
<div class="form-body">

<!-- TITLE BLOCK -->
<div class="form-title-block">
<div class="form-logo-stack">ASPEN<br>SPEN<br>PEN<br>EN<br>N</div>
<div class="form-title">EDUCATIONAL KITS INQUIRY</div>
</div>

<!-- INTRO TEXT -->
<div class="form-warning-box">
<div class="form-warning-title">WOULD LIKE TO KNOW:</div>
<p>Aspen is developing multi-media kits for schools and colleges. If this is something you or an associate are interested in, please let us know.</p>
</div>

<!-- CHECKBOX OPTIONS -->
<div class="form-checkbox-option">
<label>
<input type="checkbox">
<span>Yes, I am very intrigued by the educational possibilities of multi-media text kits, especially for courses in <input type="text" class="form-fill-input medium"> for <input type="text" class="form-fill-input medium">. Please keep me informed of developments.</span>
</label>
</div>

<div class="form-checkbox-option">
<label>
<input type="checkbox">
<span>Yes, I have some definite ideas for multi-media text kits for courses in <input type="text" class="form-fill-input medium"> for <input type="text" class="form-fill-input medium"> and would like to discuss them with you. Maybe we can do something together.</span>
</label>
</div>

<!-- FORM FIELDS -->
<div class="form-field">
<div class="form-field-label">NAME</div>
<input type="text" class="form-fill-input">
</div>

<div class="form-field">
<div class="form-field-label">POSITION</div>
<input type="text" class="form-fill-input">
</div>

<div class="form-field">
<div class="form-field-label">SCHOOL OR COMPANY</div>
<input type="text" class="form-fill-input">
</div>

<div class="form-field">
<div class="form-field-label">ADDRESS</div>
<input type="text" class="form-fill-input">
</div>

<div class="form-row">
<div class="form-field flex-2">
<div class="form-field-label">CITY</div>
<input type="text" class="form-fill-input">
</div>
<div class="form-field flex-1">
<div class="form-field-label">STATE</div>
<input type="text" class="form-fill-input">
</div>
<div class="form-field flex-1">
<div class="form-field-label">ZIP</div>
<input type="text" class="form-fill-input">
</div>
</div>

<!-- FOOTER -->
<div class="form-footer">
<div class="form-mail-label">MAIL TO:</div>
<div class="form-address">ASPEN Magazine · 333 Sixth Avenue · New York, N.Y. 10014</div>
<div class="form-tagline">The Multi-Media Magazine · Aspen Records · Aspen Film Library</div>
</div>

</div>
</div>`,
            size: 'medium'
        },
        {
            id: 'special-order-form',
            name: 'Special Order Form',
            type: 'text',
            extension: 'txt',
            panelType: 'long-form-panel',
            panelSize: { width: 700, height: 900 },
            panelStyle: { border: '3px dashed #1a1a1a' },
            panelTitle: { left: 'Special Order Form', right: 'FORM 8-B · 1971' },
            content: `<div class="form-panel">
<div class="form-body">

<!-- TITLE BLOCK -->
<div class="form-title-block">
<div class="form-logo-stack">ASPEN<br>SPEN<br>PEN<br>EN<br>N</div>
<div class="form-title">SPECIAL ORDER FORM</div>
</div>



<!-- SUBSCRIPTION OPTIONS -->
<div class="form-section">
<div class="form-section-title">Yes, send an ASPEN subscription at the special money-saving rate:</div>

<div class="form-checkbox-option">
<label>
<input type="checkbox">
<span><strong>1 year</strong> (reg $16.00 at single-copy rates) for only <strong class="form-text-red">$12.95</strong> — you save $2.95</span>
</label>
</div>

<div class="form-checkbox-option">
<label>
<input type="checkbox">
<span><strong>2 years</strong> (reg $32.00 at single-copy rates) for only <strong class="form-text-red">$23.90</strong> — you save $8.10</span>
</label>
</div>
</div>

<!-- SUBSCRIBER ID -->
<div class="form-field">
<div class="form-field-label">YOUR NAME</div>
<input type="text" class="form-fill-input">
</div>

<div class="form-field">
<div class="form-field-label">ADDRESS</div>
<input type="text" class="form-fill-input">
</div>

<div class="form-row">
<div class="form-field flex-2">
<div class="form-field-label">CITY</div>
<input type="text" class="form-fill-input">
</div>
<div class="form-field flex-1">
<div class="form-field-label">STATE</div>
<input type="text" class="form-fill-input">
</div>
<div class="form-field flex-1">
<div class="form-field-label">ZIP</div>
<input type="text" class="form-fill-input">
</div>
</div>

<!-- SUBSCRIPTION TYPE -->
<div class="form-checkbox-grid" style="margin-bottom: 20px;">
<label><input type="checkbox"> NEW SUBSCRIPTION</label>
<label><input type="checkbox"> RENEWAL</label>
</div>

<!-- GIFT SECTION -->
<div class="form-gift-box">
<div class="form-gift-label">ASPEN MAKES A WONDERFUL GIFT!</div>
<p>— and you can save even more! Once you subscribe you are entitled to give ASPEN gift subscriptions at only $10.95. Enclose name(s) and address(es) of recipients on back of this form with remittance for each. We will send a handsome gift card in your name to announce your thoughtful gift.</p>
<p>I wish to send <input type="text" class="form-fill-input small"> gift subscriptions.</p>
</div>

<!-- FOOTER -->
<div class="form-footer">
<div class="form-mail-label">MAIL THIS SPECIAL FORM WITH REMITTANCE TO:</div>
<div class="form-address">ASPEN, 333 Sixth Avenue, New York, N.Y. 10014</div>
</div>

</div>
</div>`,
            size: 'medium'
        }
    ],
    // Issue 7 remaining items
    '7-1': [
        {
            id: 'box-7',
            name: 'Box',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>Box.</strong> Hinged container designed by Richard Smith, housing all sections of the British Issue.</p>
            </div>`,
            size: 'small'
        }
    ],
    '7-2': [
        {
            id: 'british-knickers',
            name: 'British Knickers',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen7/images/knickers.gif',
            panelType: 'artwork-panel',
            panelSize: { width: 800, height: 1000 },
            content: `<div class="panel-text">
                <h3>British Knickers</h3>
                <p class="byline">Ossie Clark</p>
            </div>`
        }
    ],
    '7-4': [   
        {
            id: 'gay-atomic-page-1',
            name: 'Gay Atomic Coloring Book',
            listName: 'Page 1',
            type: 'image',
            extension: 'png',
            url: 'images/issue7/item4/gayAtomic1.png',
            panelType: 'coloring-book-panel',
            panelSize: { width: 380, height: 440 },
            content: ``

        },
        {
            id: 'gay-atomic-page-2',
            name: 'Gay Atomic Coloring Book',
            listName: 'Page 2',
            type: 'image',
            extension: 'png',
            url: 'images/issue7/item4/gayAtomic2.png',
            panelType: 'coloring-book-panel',
            panelSize: { width: 380, height: 460 },
            content: ``
        },
        {
            id: 'gay-atomic-page-3',
            name: 'Gay Atomic Coloring Book',
            listName: 'Page 3',
            type: 'image',
            extension: 'png',
            url: 'images/issue7/item4/gayAtomic3.png',
            panelType: 'coloring-book-panel',
            panelSize: { width: 380, height: 440 },
            content: ``
        },
        {
            id: 'gay-atomic-page-4',
            name: 'Gay Atomic Coloring Book',
            listName: 'Page 4',
            type: 'image',
            extension: 'png',
            url: 'images/issue7/item4/gayAtomic4.png',
            panelType: 'coloring-book-panel',
            panelSize: { width: 380, height: 440 },
            content: ``
        },
        {
            id: 'gay-atomic-page-5',
            name: 'Gay Atomic Coloring Book',
            listName: 'Page 5',
            type: 'image',
            extension: 'png',
            url: 'images/issue7/item4/gayAtomic5.png',
            panelType: 'coloring-book-panel',
            panelSize: { width: 380, height: 500 },
            content: ``
        },
        {
            id: 'gay-atomic-page-6',
            name: 'Gay Atomic Coloring Book',
            listName: 'Page 6',
            type: 'image',
            extension: 'png',
            url: 'images/issue7/item4/gayAtomic6.png',
            panelType: 'coloring-book-panel',
            panelSize: { width: 380, height: 470 },
            content: ``
        }
    ],
    '7-5': [
        {
            id: 'five-essays',
            name: 'Five Essays',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 540, height: 540 },
            content: `<div class="panel-text">
                <h2>Five Essays and One Fiction</h2>
                <p>A 24-page book containing critical essays about British culture and a fictional excerpt.</p>
                <h3>Contributors:</h3>
                <p>• <strong>Mario Amaya</strong> — Essay on British arts</p>
                <p>• <strong>Michael Instone</strong> — Cultural criticism</p>
                <p>• <strong>Christopher Finch</strong> — Art commentary</p>
                <p>• <strong>David Robinson</strong> — Cultural analysis</p>
                <p>• <strong>Edward Lucie-Smith</strong> — Art criticism</p>
                <p>• <strong>J.G. Ballard</strong> — Fictional excerpt</p>
            </div>`,
            size: 'medium'
        }
    ],
    '7-6': [
        {
            id: 'souvenir-1',
            name: 'Souvenir No. 1',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>Souvenir No. 1.</strong> Kitsch collectible curated by Peter Blake, celebrating British popular culture and its artifacts.</p>
            </div>`,
            size: 'small'
        }
    ],
    '7-7': [
        {
            id: 'souvenir-2',
            name: 'Souvenir No. 2',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>Souvenir No. 2.</strong> Additional kitsch item curated by Peter Blake, continuing the exploration of British popular culture.</p>
            </div>`,
            size: 'small'
        }
    ],
    '7-8': [
        {
            id: 'lennon-diary',
            name: 'Lennon Diary',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 500, height: 480 },
            content: `<div class="panel-text">
                <h2>The Lennon Diary 1969</h2>
                <p class="byline">by John Lennon</p>
                <p>A facsimile pocket diary written by John Lennon in November 1968, presenting his predictions and reflections for 1969.</p>
                <p>This intimate document offers a glimpse into Lennon's mind during a pivotal period—between the White Album and the Abbey Road sessions, during the intensification of his relationship with Yoko Ono.</p>
                <p>The diary format combines personal musings with artistic observations in Lennon's distinctive voice.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '7-9': [
        {
            id: 'lyrics-7',
            name: 'Lyrics',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 440, height: 260 },
            content: `<div class="panel-text small">
                <p><strong>Lyrics.</strong> Folder containing text from phonograph recordings by Yoko Ono, John Lennon, and John Tavener. Includes lyrics for "Three Songs for Surrealists" and spoken word pieces.</p>
            </div>`,
            size: 'small'
        }
    ],
    '7-11': [
        {
            id: 'audio-7b',
            name: 'Phonograph B',
            type: 'text',
            extension: 'txt',
            panelType: 'audio-panel',
            panelSize: { width: 420, height: 420 },
            content: `<div class="audio-panel">
                <div class="audio-body">
                    <section class="audio-artist-section">
                        <div class="artist-header">
                            <div class="artist-info">
                                <h2 class="artist-name">Yoko Ono & John Lennon</h2>
                                <p class="album-title"><strong>Phonograph Recording B</strong></p>
                            </div>
                        </div>
                        <div class="track-list">
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title">Musical and spoken-word compositions</span>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>`,
            size: 'medium'
        }
    ],
    '7-12': [
        {
            id: 'europa-bull',
            name: 'Europa & Her Bull',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 440, height: 240 },
            content: `<div class="panel-text small">
                <p><strong>Europa & Her Bull.</strong> Typographical artwork by John Furnival. A visual poem exploring classical mythology through experimental typography.</p>
            </div>`,
            size: 'small'
        }
    ],
    '7-13': [
        {
            id: 'wave-rock',
            name: 'Wave/rock',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 220 },
            content: `<div class="panel-text small">
                <p><strong>Wave/rock.</strong> Concrete poetry by Ian Hamilton Finlay. A minimalist visual poem exploring natural forms through typography.</p>
            </div>`,
            size: 'small'
        }
    ],
    '7-14': [
        {
            id: 'rumpelstiltskin',
            name: 'Rumpelstiltskin',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 460, height: 260 },
            content: `<div class="panel-text small">
                <p><strong>Notes on Rumpelstiltskin.</strong> Illustrated work with drawings by David Hockney. A visual reinterpretation of the classic fairy tale.</p>
            </div>`,
            size: 'small'
        }
    ],

    // ========================================
    // ISSUE 8: THE FLUXUS ISSUE - remaining items
    // ========================================
    '8-1': [
        {
            id: 'folder-8',
            name: 'Folder',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 440, height: 260 },
            content: `<div class="panel-text small">
                <p><strong>Folder.</strong> Editorial wrapper with table of contents and artist biographies. Features cover art by Jo Baer and contains all subsequent sections. Designed by George Maciunas, edited by Dan Graham.</p>
            </div>`,
            size: 'small'
        }
    ],
    '8-2': [
        {
            id: 'three-musics',
            name: 'Three Musics',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 500, height: 440 },
            content: `<div class="panel-text">
                <h2>In Place of a Lecture. Three Musics for Two Voices</h2>
                <p class="byline">by Eleanor Antin and David Antin</p>
                <p>A text collaboration exploring musical performance through language. The Antins create a conceptual piece that blurs boundaries between speech, music, and poetry.</p>
                <p>The work reflects the interdisciplinary spirit of Fluxus, treating ordinary language as musical material.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '8-3': [
        {
            id: 'hot-cold-book',
            name: 'Hot/Cold Book',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 520, height: 460 },
            content: `<div class="panel-text">
                <h2>Hot / Cold Book</h2>
                <p class="byline">by Terry Atkinson and Michael Baldwin</p>
                <p>A conceptual work organizing "terms describing similar and opposite physical properties, and hierarchies among them."</p>
                <p>This piece exemplifies the language-based conceptual art emerging from Art & Language group, investigating how words create systems of meaning and opposition.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '8-4': [
        {
            id: 'philip-glass-score',
            name: 'Philip Glass Score',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 460, height: 280 },
            content: `<div class="panel-text small">
                <p><strong>1 + 1 for One Player and Amplified Table-Top.</strong> Musical composition by Philip Glass presenting a notated score for solo performance with amplified percussion elements. An early example of Glass's minimalist approach.</p>
            </div>`,
            size: 'small'
        }
    ],
    '8-5': [
        {
            id: 'audio-8',
            name: 'Phonograph Recording',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 420, height: 420 },
            content: `<div class="audio-panel">
                <div class="audio-body">
                    <section class="audio-artist-section">
                        <div class="artist-header">
                            <div class="artist-info">
                                <h2 class="artist-name">MacLow / Young</h2>
                                <p class="album-title"><strong>Phonograph Recording</strong></p>
                            </div>
                        </div>
                        <div class="track-list">
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title"><strong>Side A:</strong> Jackson MacLow</span>
                                </div>
                            </div>
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title"><strong>Side B:</strong> La Monte Young</span>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>`,
            size: 'medium'
        }
    ],
    '8-6': [
        {
            id: 'lead-shot-pendulum',
            name: 'Lead Shot / Pendulum Music',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 280 },
            content: `<div class="panel-text small">
                <p><strong>Lead Shot / Pendulum Music.</strong> Richard Serra's sculptural project description on one side, paired with Steve Reich's "Pendulum Music" audio study on the reverse. Two minimalist investigations of gravity and time.</p>
            </div>`,
            size: 'small'
        }
    ],
    '8-7': [
        {
            id: 'la-monte-notes',
            name: 'La Monte Young Notes',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 520, height: 480 },
            content: `<div class="panel-text">
                <h2>Notes on Continuous Periodic Composite Sound Waveform Environment Realizations</h2>
                <p class="byline">by La Monte Young</p>
                <p>Theoretical notes on oscillating drone compositions. Young elaborates his philosophy of sustained tones and harmonic relationships.</p>
                <p>This text accompanies the phonograph recording and provides conceptual grounding for his groundbreaking minimalist sound work.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '8-8': [
        {
            id: 'three-distributions',
            name: 'Three Distributions',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 500, height: 440 },
            content: `<div class="panel-text">
                <h2>Three Distributions</h2>
                <p class="byline">by Yvonne Rainer</p>
                <p>A multifaceted work combining schematic drawings, movement documentation, and photographic selections. Rainer documents and analyzes her choreographic practice.</p>
                <p>The piece reflects Rainer's influential approach to postmodern dance, treating movement as information to be distributed and analyzed.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '8-9': [
        {
            id: 'art-vision-mach',
            name: 'Art & Vision',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 520, height: 460 },
            content: `<div class="panel-text">
                <h2>Art & Vision: Mach Bands</h2>
                <p class="byline">by Jo Baer</p>
                <p>An essay examining "physiological rules of perception" through visual phenomena. Baer investigates how the eye and brain process edges and contrast.</p>
                <p>This theoretical text grounds Baer's minimalist painting practice in perceptual science, demonstrating the intellectual rigor underlying her apparently simple canvases.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '8-10': [
        {
            id: 'young-turtle',
            name: 'Young Turtle Asymmetries',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 280 },
            content: `<div class="panel-text small">
                <p><strong>Introduction to the Young Turtle Asymmetries.</strong> Jackson MacLow's guide to chance-based simultaneous performance poetry with detachable instruction cards. A systematic approach to aleatory composition.</p>
            </div>`,
            size: 'small'
        }
    ],
    '8-11': [
        {
            id: 'ecologic-projects',
            name: 'Ecologic Projects',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 520, height: 460 },
            content: `<div class="panel-text">
                <h2>Ecologic Projects</h2>
                <p class="byline">by Dennis Oppenheim and Robert Morris</p>
                <p>Large-scale environmental works exploring landscape intervention. Both artists document earthwork projects that engage directly with natural terrain.</p>
                <p>These pieces represent the emergence of Land Art, moving sculpture beyond the gallery into the environment itself.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '8-12': [
        {
            id: 'strata',
            name: 'Strata',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 500, height: 420 },
            content: `<div class="panel-text">
                <h2>Strata: A Geophotographic Fiction</h2>
                <p class="byline">by Robert Smithson</p>
                <p>A text-based conceptual work examining geological time and photographic documentation. Smithson layers language and image to explore entropy and deep time.</p>
                <p>This piece anticipates Smithson's later earthworks, particularly his interest in sedimentation and crystalline structures.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '8-13': [
        {
            id: 'parking-lot',
            name: 'Parking Lot',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 460, height: 260 },
            content: `<div class="panel-text small">
                <p><strong>Parking Lot.</strong> Edward Ruscha's photographic series from "Thirtyfour Parking Lots" (1967). Aerial photographs document the geometry and emptiness of Los Angeles parking infrastructure.</p>
            </div>`,
            size: 'small'
        }
    ],

    // ========================================
    // ISSUE 9: THE PSYCHEDELIC ISSUE
    // ========================================
    '9-1': [
        {
            id: 'dream-goeralegan',
            name: 'Dream of Goeralegan',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 460, height: 260 },
            content: `<div class="panel-text small">
                <p><strong>Dream of Goeralegan.</strong> Text and illustration by Don Snyder exploring dreamlike imagery. A visionary piece combining prose and visual art.</p>
            </div>`,
            size: 'small'
        }
    ],
    '9-2': [
        {
            id: 'thunderbolt-pagoda',
            name: 'From The Invasion of Thunderbolt Pagoda',
            type: 'text',
            extension: 'html',
            panelSize: { width: 550, height: 750 },
            resizable: true,
            content: `<div class="panel-text thunderbolt-pagoda">
                <div class="thunderbolt-header">
                    <img src="https://ubu.com/aspen/aspen9/images/invasionTitle.gif" alt="from The Invasion of Thunderbolt Pagoda" class="thunderbolt-title-img">
                </div>
                <p class="thunderbolt-byline">by Ira Cohen & Bill DeVore</p>
                <p class="thunderbolt-cast-title">Cast</p>
                <table class="thunderbolt-cast">
                    <tr><td>Pedro Arbol de Pera</td><td>Rosalind</td></tr>
                    <tr><td>Hakim Kahn</td><td>Fun Fan Sheba</td></tr>
                    <tr><td>Jack Smith</td><td>Robert LaVigne</td></tr>
                    <tr><td>Kirk Wood</td><td>Joanne Montpetit</td></tr>
                </table>
                <div class="thunderbolt-gallery">
                    <div class="thunderbolt-img-wrap"><img src="https://ubu.com/aspen/aspen9/images/invasion1.jpg"><span class="thunderbolt-caption">At the court of the Yellow Emperor, the Magoon Traveler & Lady Firefly appear in the Hall of Unconscious Magnetism.</span></div>
                    <div class="thunderbolt-img-wrap"><img src="https://ubu.com/aspen/aspen9/images/invasion2.jpg"><span class="thunderbolt-caption">Acupuncture having failed, the Imperial Wizard sends his Astral Body to another dimension.</span></div>
                    <div class="thunderbolt-img-wrap"><img src="https://ubu.com/aspen/aspen9/images/invasion3.jpg"><span class="thunderbolt-caption">In the Second Void ancient sorcerers tend the emanations of dreaming animals & plants that creep</span></div>
                    <div class="thunderbolt-img-wrap"><img src="https://ubu.com/aspen/aspen9/images/invasion4.jpg"><span class="thunderbolt-caption">Queen Bone and The White Cobra are drawn by Magnetic Graphite into the Matrix of Destiny.</span></div>
                    <div class="thunderbolt-img-wrap"><img src="https://ubu.com/aspen/aspen9/images/invasion5.jpg"><span class="thunderbolt-caption">The Spirits of the Black Stone separate Matter from Form dreaming of invisibility.</span></div>
                    <div class="thunderbolt-img-wrap"><img src="https://ubu.com/aspen/aspen9/images/invasion6.jpg"><span class="thunderbolt-caption">Maya wakes to papayas in a ghostly light.</span></div>
                </div>
            </div>`,
            size: 'large'
        }
    ],
    '9-3': [
        {
            id: 'musical-scores-glyphs',
            name: 'Musical Scores and Glyphs',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 460, height: 260 },
            content: `<div class="panel-text small">
                <p><strong>Musical Scores and Glyphs.</strong> Mayan-style drawing by Aymon de Sales accompanied by poetic text. Ancient visual language reimagined for psychedelic consciousness.</p>
            </div>`,
            size: 'small'
        }
    ],
    '9-4': [
        {
            id: 'triptych-9',
            name: 'Triptych',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>Triptych.</strong> A three-panel drawing composition by Dale Wilbourn exploring spiritual and visionary imagery.</p>
            </div>`,
            size: 'small'
        }
    ],
    '9-5': [
        {
            id: 'lumagraphs',
            name: 'Lumagraphs',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 460, height: 260 },
            content: `<div class="panel-text small">
                <p><strong>Lumagraphs.</strong> Perforated gummed stamps featuring color photographs of female nudes by Don Snyder. Collectible erotic art in stamp form.</p>
            </div>`,
            size: 'small'
        }
    ],
    '9-6': [
        {
            id: 'friedman-westerns',
            name: 'Friedman Westerns',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 280 },
            content: `<div class="panel-text small">
                <p><strong>Benno Friedman's Westerns.</strong> Classic Western film frames chemically altered by Benno Friedman for artistic effect. Found footage transformed into psychedelic visions.</p>
            </div>`,
            size: 'small'
        }
    ],
    '9-7': [
        {
            id: 'letter-vali',
            name: 'Letter from Vali',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 460, height: 260 },
            content: `<div class="panel-text small">
                <p><strong>Letter to Diane and Shelley from Vali.</strong> Correspondence with text and drawings by Vali, including photographs by Diane Rochlin. An intimate document from the counterculture.</p>
            </div>`,
            size: 'small'
        }
    ],
    '9-8': [
        {
            id: 'poetry-sheet-9',
            name: 'Poetry Sheet',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 500, height: 440 },
            content: `<div class="panel-text">
                <h2>Poetry Sheet</h2>
                <p>Verse by Gerard Malanga, Paolo Lionni, Nikki Grand, Harvey Cohen, and John Cale.</p>
                <p>The reverse side features photograph transformations. Poetry from the Warhol Factory circle and beyond, exploring consciousness expansion through language.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '9-9': [
        {
            id: 'soul-of-word',
            name: 'Soul of the Word',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 460, height: 260 },
            content: `<div class="panel-text small">
                <p><strong>The Soul of the Word.</strong> Calligraphic designs and text by Marian Zazeela. Visual poetry exploring the mystical dimensions of language and form.</p>
            </div>`,
            size: 'small'
        }
    ],
    '9-10': [
        {
            id: 'dream-music',
            name: 'Dream Music',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 500, height: 460 },
            content: `<div class="panel-text">
                <h2>Dream Music</h2>
                <p class="byline">by La Monte Young</p>
                <p>An essay on oneiric music with a circular musical score by Terry Riley on reverse. Young explores the relationship between sustained sound and dream states.</p>
                <p>This theoretical text complements Young's drone compositions, articulating a philosophy of music as consciousness transformation.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '9-11': [
        {
            id: 'audio-9',
            name: 'Phonograph Recording',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 420, height: 380 },
            content: `<div class="audio-panel">
                <div class="audio-body">
                    <section class="audio-artist-section">
                        <div class="artist-header">
                            <div class="artist-info">
                                <h2 class="artist-name">Spontaneous Sound</h2>
                                <p class="album-title"><strong>Phonograph Recording</strong></p>
                                <p class="album-credits">Improvised psychedelic performances</p>
                            </div>
                        </div>
                    </section>
                </div>
            </div>`,
            size: 'medium'
        }
    ],
    '9-12': [
        {
            id: 'sentential-metaphrastic',
            name: 'Sentential Metaphrastic',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 460, height: 260 },
            content: `<div class="panel-text small">
                <p><strong>Sentential Metaphrastic.</strong> Poem by Lionel Ziprin with photograph by Tom Carroll. Mystical poetry engaging Kabbalistic traditions.</p>
            </div>`,
            size: 'small'
        }
    ],
    '9-13': [
        {
            id: 'printed-folder-9',
            name: 'Printed Folder',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>Printed Folder.</strong> 9-3/8 by 12-5/8 inch folder designed by Hetty MacLise enclosing sections 2–13.</p>
            </div>`,
            size: 'small'
        }
    ],
    '9-14': [
        {
            id: 'subscription-9',
            name: 'Subscription Form',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>Subscription Form.</strong> Perforated advertisement for magazine subscriptions.</p>
            </div>`,
            size: 'small'
        }
    ],

    // ========================================
    // ISSUE 10: THE ASIA ISSUE
    // ========================================
    '10-1': [
        {
            id: 'clearing-autumn',
            name: 'Clearing Autumn Skies',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 520, height: 480 },
            content: `<div class="panel-text">
                <h2>Clearing Autumn Skies Over Mountains and Valleys</h2>
                <p class="byline">Commentary by Allen Atwell</p>
                <p>A painting by Kuo Hsi (1020-1090) paired with analytical commentary. This Song Dynasty masterwork exemplifies Chinese landscape painting traditions.</p>
                <p>Atwell's analysis explores the philosophical and aesthetic principles underlying Chinese brush painting.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '10-2': [
        {
            id: 'thou-art-that',
            name: 'Thou Art That',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 520, height: 480 },
            content: `<div class="panel-text">
                <h2>Thou Art That</h2>
                <p class="byline">by Michael Thomas, photographs by Kenneth Metzner</p>
                <p>An exploration of Hindu philosophy accompanied by photographic documentation of Indian temple sculpture.</p>
                <p>The title references the Vedantic concept "Tat Tvam Asi" (Thou Art That), expressing the identity of individual self with cosmic consciousness.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '10-3': [
        {
            id: 'yama-tanka',
            name: 'Yama Tanka',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 500, height: 440 },
            content: `<div class="panel-text">
                <h2>The Yama Tanka</h2>
                <p class="byline">by Allen Atwell</p>
                <p>An examination of a Tibetan hanging scroll depicting Yama, the Lord of Death. Atwell analyzes the iconography and spiritual significance of this thangka painting.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '10-4': [
        {
            id: 'indian-miniatures',
            name: 'Indian Miniatures',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 500, height: 440 },
            content: `<div class="panel-text">
                <h2>Indian Miniature Paintings</h2>
                <p class="byline">by Allen Atwell</p>
                <p>Written analysis and visual documentation of the Indian miniature painting tradition. Atwell explores the techniques, themes, and cultural context of this refined art form.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '10-5': [
        {
            id: 'first-time-round',
            name: 'First Time Round',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 520, height: 500 },
            content: `<div class="panel-text">
                <h2>First Time Round</h2>
                <p class="byline">by Gary Snyder</p>
                <p>Personal journal entries documenting a Zen meditation retreat experience. Snyder—poet, essayist, and environmental activist—shares intimate reflections on practice.</p>
                <p>The piece reflects Snyder's lifelong engagement with Buddhism and Japanese culture, bridging Eastern spirituality and American letters.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '10-6': [
        {
            id: 'monkeys',
            name: 'Monkeys',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 460, height: 260 },
            content: `<div class="panel-text small">
                <p><strong>Monkeys.</strong> A 16th-century screen painting by Hasegawa Tokaku with accompanying notes. This Japanese masterwork depicts monkeys in a natural setting with characteristic Momoyama period style.</p>
            </div>`,
            size: 'small'
        }
    ],
    '10-7': [
        {
            id: 'waves',
            name: 'Waves',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 280 },
            content: `<div class="panel-text small">
                <p><strong>Waves.</strong> A screen artwork by Ogata Korin (1658-1716) with contextual information from the Metropolitan Museum of Art. Korin's stylized waves exemplify Rinpa school aesthetics.</p>
            </div>`,
            size: 'small'
        }
    ],
    '10-8': [
        {
            id: 'idea-brush',
            name: 'Idea in the Brush',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 500, height: 440 },
            content: `<div class="panel-text">
                <h2>The Idea In the Brush and the Brush In the Idea</h2>
                <p class="byline">by Ching Ying</p>
                <p>Calligraphy examples paired with an essay exploring the philosophy of Chinese brushwork. The interplay between concept and execution in traditional calligraphy.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '10-9': [
        {
            id: 'mountain-village',
            name: 'Mountain Village',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 500, height: 440 },
            content: `<div class="panel-text">
                <h2>A Mountain Village in Clearing Mist</h2>
                <p class="byline">Analysis by Osvald Siren</p>
                <p>A painting by Ying Yu-Chien with scholarly analysis. This atmospheric work demonstrates Chinese landscape painting's mastery of empty space and suggestion.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '10-10': [
        {
            id: 'tagasode',
            name: 'Tagasode',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 280 },
            content: `<div class="panel-text small">
                <p><strong>Tagasode (Whose Sleeves?).</strong> An anonymous 17th-century screen painting with explanatory notes. This traditional Japanese subject depicts kimono draped over a rack, suggesting absent presence.</p>
            </div>`,
            size: 'small'
        }
    ],
    '10-11': [
        {
            id: 'noh-kyogen',
            name: 'Noh and Kyogen',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 280 },
            content: `<div class="panel-text small">
                <p><strong>Noh and Kyogen Plays.</strong> An anonymous 17th-century screen artwork with accompanying text. Documents traditional Japanese theatrical forms through visual art.</p>
            </div>`,
            size: 'small'
        }
    ],
    '10-12': [
        {
            id: 'treatise-understanding',
            name: 'Treatise on Understanding',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 500, height: 460 },
            content: `<div class="panel-text">
                <h2>Treatise on Understanding</h2>
                <p class="byline">Calligraphy by Tung Ch'i-ch'ang</p>
                <p>A philosophical text presented in calligraphic form. Includes instructions for kite-making, blending contemplative philosophy with practical craft.</p>
                <p>Tung Ch'i-ch'ang (1555-1636) was one of the most influential Chinese calligraphers and painting theorists.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '10-14': [
        {
            id: 'order-form-10',
            name: 'Order Form',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>Order Form.</strong> Subscription and ordering information for ASPEN magazine.</p>
            </div>`,
            size: 'small'
        }
    ],
    '10-15': [
        {
            id: 'box-10',
            name: 'Box',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>Box.</strong> Container designed by Nori Sinoto housing all sections of the Asia Issue.</p>
            </div>`,
            size: 'small'
        }
    ]
};


// Issue descriptions data
const issueDescriptions = {
    1: {
        label: 'NO.1',
        title: 'The Ski/Culture Issue',
        date: '1965',
        description: 'Nine unnumbered items, including advertisements folder. Designed by George Lois, Tom Courtos, and Ralph Tuzzo. Published 1965 by Roaring Fork Press, NYC. A black hinged box (9-1/2 by 12-1/2 by 3/4 inches) containing diverse topics—from jazz perspectives and winter sports to wildlife and design.'
    },
    2: {
        label: 'NO.2',
        title: 'The White Box',
        date: '1966',
        description: 'Seven unnumbered items; no advertisements. Designed by Frank Kirk, with Tony Angotti. Published 1966 by Roaring Fork Press, NYC. A white hinged box containing essays on Scriabin, phonograph recordings, articles about skiing and mountain life, and excerpts from the Aspen Film Conference.'
    },
    3: {
        label: 'NO.3',
        title: 'The Pop Art Issue',
        date: 'December 1966',
        description: 'Eleven items, all but two of them numbered (items 9 and 10 unnumbered in the original), plus loose advertisements. Designed by Andy Warhol and David Dalton. Published December 1966 by Roaring Fork Press, NYC.'
    },
    4: {
        label: 'NO.4',
        title: 'The McLuhan Issue',
        date: 'Spring 1967',
        description: 'Nine numbered components. Designed by Quentin Fiore. A hinged box illustrated with circuit board imagery, centering on Marshall McLuhan\'s media theory: "All media work us over completely."'
    },
    5: {
        label: 'NO.5+6',
        title: 'The Minimalism Issue',
        date: 'Fall-Winter 1967',
        description: 'Twenty-eight numbered items. Edited and designed by Brian O\'Doherty. A two-piece white box (8-1/4 by 8-1/4 by 2-1/8 inches) containing essays, recordings, cardboard models, and a super-8 film reel.'
    },
    6: {
        label: 'NO.6A',
        title: 'The Performance Art Issue',
        date: 'Winter 1968-69',
        description: 'Fifteen items; no advertisements. Edited by Jon Hendricks. Focused on performance art with contributions documenting experimental performances at the Judson Gallery, October 1967.'
    },
    7: {
        label: 'NO.7',
        title: 'The British Issue',
        date: 'Spring-Summer 1970',
        description: 'Fourteen numbered items. Edited by Mario Amaya, designed by John Kosh. Box designed by Richard Smith. British-focused edition including sewing patterns, essays, a coloring book, vinyl recordings, and works by John Lennon, Yoko Ono, and David Hockney.'
    },
    8: {
        label: 'NO.8',
        title: 'The Fluxus Issue',
        date: 'Fall-Winter 1970-71',
        description: 'Fourteen numbered items; no advertisements. Edited by Dan Graham, designed by George Maciunas. A unified collection of Fluxus and experimental art featuring Philip Glass, La Monte Young, Jackson MacLow, and Robert Smithson.'
    },
    9: {
        label: 'NO.9',
        title: 'The Psychedelic Issue',
        date: 'Winter-Spring 1971',
        description: 'Thirteen numbered items. Edited by Angus MacLise and Hetty MacLise. Multimedia content including visual art, photography, musical scores, poetry, and phonograph recordings.'
    },
    10: {
        label: 'NO.10',
        title: 'The Asia Issue',
        date: '1971',
        description: 'Fifteen numbered items; no advertisements. Themed around Asian art and culture with Chinese landscape paintings, Indian and Tibetan art, Japanese screens, and Zen philosophical texts.'
    }
};

// Helper function to get the display label for an issue number
function getIssueLabel(issueNumber) {
    const issueData = issueDescriptions[issueNumber];
    return issueData ? issueData.label : `Issue ${issueNumber}`;
}


// Issue themes and visual identity

// Open item
function openItem(itemNumber) {
    // Handle document files separately - open as floating panels
    if (itemNumber === 'doc1' || itemNumber === 'doc2' || itemNumber === 'doc3') {
        const docFiles = {
            'doc1': {
                name: 'About ASPEN.txt',
                type: 'text',
                content: `<h1>About ASPEN</h1>

<p>Aspen was conceived by Phyllis Johnson, a former editor for Women's Wear Daily and Advertising Age. While wintering in Aspen, Colorado, she got the idea for a multimedia magazine, designed by artists, that would showcase "culture along with play." So in the winter of 1965, she published her first issue. "We wanted to get away from the bound magazine format, which is really quite restrictive," said Johnson.</p>
<p>Each issue had a new designer and editor. "Aspen," Johnson said, "should be a time capsule of a certain period, point of view, or person." The subject matter of <a href="#" class="issue-link" data-issue="1" onclick="openIssueFromLink(event, 1)"><span class="issue-link-icon issue-1-icon"></span>issue number 1</a> and <a href="#" class="issue-link" data-issue="2" onclick="openIssueFromLink(event, 2)"><span class="issue-link-icon issue-2-icon"></span>issue number 2</a> stayed close to the magazine's namesake ski spa.</p>

<p>Andy Warhol and David Dalton broke that mold with <a href="#" class="issue-link" data-issue="3" onclick="openIssueFromLink(event, 3)"><span class="issue-link-icon issue-3-icon"></span>issue number 3</a>, the superb Pop Art issue. Quentin Fiore designed <a href="#" class="issue-link" data-issue="4" onclick="openIssueFromLink(event, 4)"><span class="issue-link-icon issue-4-icon"></span>issue number 4</a>, a McLuhanesque look at our media-made society. The next issue, a double <a href="#" class="issue-link" data-issue="5" onclick="openIssueFromLink(event, 5)"><span class="issue-link-icon issue-5-icon"></span>issue number 5+6</a>, was an imaginative, wide-ranging look at conceptual art, minimalist art, and postmodern critical theory.</p>

<p><a href="#" class="issue-link" data-issue="6" onclick="openIssueFromLink(event, 6)"><span class="issue-link-icon issue-6-icon"></span>Issue number 6A</a> was a review of the performance art scene centered at New York's Judson Gallery. <a href="#" class="issue-link" data-issue="7" onclick="openIssueFromLink(event, 7)"><span class="issue-link-icon issue-7-icon"></span>Issue number 7</a> explored new voices in British arts and culture. <a href="#" class="issue-link" data-issue="8" onclick="openIssueFromLink(event, 8)"><span class="issue-link-icon issue-8-icon"></span>Issue number 8</a>, designed by George Maciunas and edited by Dan Graham, was dominated by artists of the Fluxus group. <a href="#" class="issue-link" data-issue="9" onclick="openIssueFromLink(event, 9)"><span class="issue-link-icon issue-9-icon"></span>Issue number 9</a> plumbed the art and literature of the psychedelic drug movement. The last Aspen, <a href="#" class="issue-link" data-issue="10" onclick="openIssueFromLink(event, 10)"><span class="issue-link-icon issue-10-icon"></span>issue number 10</a>, was devoted to Asian art and philosophy.</p>

<p>Perhaps Aspen was a folly, but it was a vastly pleasurable one, with a significant place in art history. Its contents are all but lost: few copies of Aspen have survived. The aim of this web site is to make these contents accessible again.</p>`
            },
            'doc2': {
                name: 'About the Recordings.txt',
                type: 'text',
                content: `<h1>About the Phonograph Recordings</h1>
<h3>What's in the Audio Exhibits</h3>

<p>One of the most distinctive features of ASPEN Magazine was its inclusion of "flexidisc" phonograph recordings. Nearly every issue contained at least one recording, making ASPEN a pioneering multimedia publication that integrated sound into the reading experience.</p>

<h2>| The Format</h2>
<p>Flexidiscs were thin, flexible vinyl records that could fit into a magazine box without taking up much space. ASPEN used 8-inch flexidiscs as the primary format, though some issues also included standard 7-inch records. The format allowed for experimental recording and was perfect for the magazine's avant-garde aesthetic.</p>

<h2>| The Recordings</h2>
<p>ASPEN published 13 flexidiscs featuring 24 different artists. All recordings were created specifically for ASPEN, except for two: a jazz performance by the Bill Evans Trio and a reading by William S. Burroughs. The collection included:</p>

<h2>| Experimental Music</h2>
<p>John Cage: "Fontana Mix - Feed" (November 6, 1967) • Morton Feldman: "The King of Denmark" • La Monte Young: Multiple experimental compositions • Philip Glass: Minimalist compositions • John Tavener: "Three Songs for Surrealists" • Jackson MacLow: Chance-based compositions</p>

<h2>| Jazz and Popular Music</h2>
<p>Bill Evans Trio: Live jazz performance • John Cale (Velvet Underground): Guitar flexidisc with locked-groove experimental piece • Jazz performances from the Aspen Jazz Party</p>

<h2>| Spoken Word and Literature</h2>
<p>William S. Burroughs: Readings • Christopher Logue: Poetry readings • Various experimental poets and performers</p>

<h2>| Electronic and Avant-Garde</h2>
<p>La Monte Young: Pure electronic experimentation • Fluxus artists: Chance operations and sonic exploration • Experimental sound and performance pieces</p>

<h2>| Psychedelic and Contemporary</h2>
<p>Yoko Ono: Previously unreleased songs (Issue 7) • John Lennon: Contributions (Issue 7) • Spontaneous Sound: Improvised psychedelic recordings (Issue 9) • Musical scores and experimental pieces by various artists</p>

<h2>| The Listening Experience</h2>
<p>Each recording was carefully integrated with the visual and textual content of its issue. Some came with printed scores and instructions for listening. Others were meant to be experienced as standalone sonic events. The recordings transformed ASPEN from a visual publication into a truly multimedia experience.</p>

<h2>| The Artists</h2>
<p>The roster of artists who created recordings for ASPEN reads like a who's who of avant-garde and experimental music: John Cage, one of the century's most influential composers; La Monte Young, a pioneering minimalist; Morton Feldman, the serialist master; and many others who were pushing the boundaries of what music and sound could be.</p>

<h2>| Historical Significance</h2>
<p>ASPEN's phonograph recordings are historically important documents of 1960s experimental music and performance art. Many recordings were never released commercially and exist only in ASPEN issues. The collection represents a crucial moment in the history of sound art, when artists were discovering new ways to integrate audio into the broader art world.</p>

<h2>| Where They Are Now</h2>
<p>The complete audio archive of ASPEN is available at UbuWeb, presented in both RealAudio and MP3 formats. A total of forty audio exhibits preserve these groundbreaking recordings for contemporary audiences.</p>`
            },
            'doc3': {
                name: 'About the Films.txt',
                type: 'text',
                content: `<h1>About the Films</h1>
<h3>What's in the Movie Exhibits</h3>

<p>ASPEN Magazine pioneered the inclusion of actual movie film in a magazine format. Each issue containing films included reels of Super-8 movie film that readers could project in their homes, transforming ASPEN into an immersive visual and cinematic experience.</p>

<h2>The Format</h2>
<p>ASPEN used Super-8 format, the popular home movie standard of the era. The films came as separate reels packed in the magazine box, ready to be projected. This was revolutionary—for the first time, a magazine could deliver actual moving images that the reader could experience as a complete film.</p>

<h2>The Filmmakers and Films</h2>
<p>ASPEN featured films by some of the most important avant-garde filmmakers of the 1960s:</p>

<h3>Andy Warhol</h3>
<p>"Kiss" (Issue 3): A flip-book version was also included • Other experimental films captured Warhol's radical approach to cinema</p>

<h3>Jack Smith</h3>
<p>"Buzzards Over Bagdad" (Issue 3): An avant-garde film examining surrealism and visual excess • Influential work in experimental cinema</p>

<h3>Robert Rauschenberg</h3>
<p>Experimental films exploring visual art and cinema • Works that challenged traditional film narrative</p>

<h3>Hans Richter</h3>
<p>Abstract and experimental cinema • Pioneer of visual music in film</p>

<h3>Robert Morris</h3>
<p>Conceptual and minimalist films • "Los Angeles Project" and other environmental works</p>

<h3>Various Experimental Filmmakers</h3>
<p>Nam June Paik: Video art and experimental cinema • Other avant-garde directors working in performance and experimental film</p>

<h2>The Film Experiences</h2>
<p>Each film was a complete artistic statement. Some were abstract, some were documentations of performances, some explored the very nature of film itself. By including actual films, ASPEN created a multimedia experience that couldn't be replicated in print.</p>

<h2>Thematic Connections</h2>
<p>The films in each ASPEN issue were carefully selected to complement the overall theme and vision of that edition. In the Pop Art issue (Issue 3), Warhol's films reflected the magazine's focus on visual culture and repetition. In the Fluxus issue, the films documented performance and conceptual art practices.</p>

<h2>The Visual Language</h2>
<p>These films represent a crucial moment in avant-garde cinema when filmmakers were moving away from narrative toward pure visual experimentation. Artists like Warhol, Rauschenberg, and others were using film as a medium for exploring time, repetition, and the nature of the image itself.</p>

<h2>Preservation and Legacy</h2>
<p>Super-8 film is fragile and degrades over time. Many ASPEN films survive in archives and museums, though some are at risk of being lost. The Whitechapel Gallery, MACBA in Barcelona, and other institutions preserve complete sets of ASPEN issues, ensuring that future generations can access these cinematic works.</p>

<h2>Broader Impact</h2>
<p>ASPEN's inclusion of films demonstrated that a magazine could be a multi-sensory experience integrating vision, sound, and 
time. This concept influenced how we think about art 
publications, multimedia experiences, and the integration of 
different media formats. The magazine became a prototype for 
multimedia art and publishing that continues to inspire 
contemporary artists and designers.

ACCESSING THE FILMS:
While the original Super-8 reels are rare and valuable, many 
ASPEN films have been digitized and can be viewed at UbuWeb, 
the comprehensive online archive of ASPEN Magazine's complete 
contents.`
            }
        };
        
        const doc = docFiles[itemNumber];
        if (doc) {
            createFloatingPanelForDocument(doc, itemNumber);
        }
        return;
    }
    
    currentItem = items.find(i => i.number === itemNumber);
    if (!currentItem) return;

    // Open the issue pane with content
    openIssuePane(itemNumber);
}

function createFloatingPanelForDocument(doc, docId) {
    // Check if panel for this doc is already open
    const existingPanel = document.querySelector(`[id^="panel-${docId}-"]`);
    if (existingPanel) {
        return;
    }

    const container = document.getElementById('floatingPanelsContainer');

    // Define the files to open based on docId
    const filesMap = {
        'doc1': [
            { name: 'About ASPEN', type: 'text', content: doc.content },
        ],
        'doc2': [
            { name: 'Audio Exhibits', type: 'text', content: doc.content },
        ],
        'doc3': [
            { name: 'Film Exhibits', type: 'text', content: doc.content },
        ]
    };
    
    const files = filesMap[docId] || [{ name: doc.name, type: 'text', content: doc.content }];

    // Get colors based on current issue theme (use default for desktop documents)
    const colors = getPanelColorsForIssue(currentIssueNumber);
    
    // Open all files
    files.forEach((file, index) => {
        setTimeout(() => {
            const panel = document.createElement('div');
            // Add panel-animated class for issue-specific opening animations
            // Add about-panel class for distinct styling (larger, bolder text)
            panel.className = 'file-panel panel-animated about-panel';
            panel.id = `panel-${docId}-${index}`;
            panel.dataset.groupId = docId;

            // Fixed size for About panels - consistent every time
            const size = { w: 600, h: 480 };

            // On mobile, don't set any sizing - CSS handles full width and auto height
            if (!isMobile()) {
                panel.style.width = size.w + 'px';
                panel.style.maxHeight = size.h + 'px';
                // Check for saved position, otherwise center on screen
                const savedPos = getSavedPosition('panel', panel.id);
                if (savedPos) {
                    panel.style.left = savedPos.left;
                    panel.style.top = savedPos.top;
                } else {
                    const centerX = (window.innerWidth - size.w) / 2;
                    const centerY = (window.innerHeight - size.h) / 2;
                    panel.style.left = centerX + 'px';
                    panel.style.top = centerY + 'px';
                }
                panel.style.overflow = 'auto';
            }
            panel.style.zIndex = 10000 + index;

            panel.style.setProperty('--panel-border-color', colors.border);
            panel.style.setProperty('--panel-glow-color-1', colors.glow1);
            panel.style.setProperty('--panel-glow-color-2', colors.glow2);
            panel.style.setProperty('--panel-bg-gradient', colors.bg);
            panel.style.setProperty('--panel-shadow-color', colors.shadow);
            
            // Extract first line as heading
            const lines = file.content.split('\n');
            const heading = lines[0];
            const bodyContent = lines.slice(2).join('\n');
            
            panel.innerHTML = `
                <div class="panel-header">
                    <div class="panel-controls">
                        <button class="panel-control-btn close" title="Close"></button>
                    </div>
                </div>
                <div class="panel-content">
                    <div class="panel-text" style="white-space: normal;">
                        <div class="panel-text-heading">${heading}</div>
                        ${bodyContent}
                    </div>
                </div>
                <div class="resize-handle right"></div>
                <div class="resize-handle bottom"></div>
                <div class="resize-handle corner"><svg class="resize-grip-svg" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 1L1 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M15 6L6 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M15 11L11 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M15 15L15 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></div>
            `;

            container.appendChild(panel);

            const closeBtn = panel.querySelector('.panel-control-btn.close');

            closeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                closeFilePanel(panel.id);
            });

            makeElementDraggable(panel);
        }, index * 100);
    });
}

// Open issue pane
let currentIssueItems = [];
let currentIssueNumber = null;

// ============================================
// ISSUE THEMES - Complete visual identity for each issue
// ============================================
// Each issue has TWO types of properties:
//
// 1. VISUAL IDENTITY (colors, particles, etc.)
//    - These define what the issue LOOKS like
//
// 2. BEHAVIORAL IDENTITY (movement, rhythm, personality)
//    - These define how the issue FEELS/MOVES
//    - Implemented in ambientBehaviors.js
// ============================================

const issueThemes = {
    // ════════════════════════════════════════════════════════════
    // ISSUE 1: BLACK BOX
    // ════════════════════════════════════════════════════════════
    // Visual: Bold monochrome, hard edges, brutalist
    // Behavior: Mechanical precision - like a machine
    // Movement feels: Sharp, deliberate, controlled, no randomness
    1: {
        name: 'Black Box',
        // Visual Identity
        primaryColor: '#FAFAFA',
        secondaryColor: '#0A0A0A',
        accentColor: '#126DFF',
        backgroundColor: '#0A0A0A',
        statusBarBg: 'rgba(0, 0, 0, 0.95)',
        hoverGlow: 'rgba(255, 255, 255, 0.9)',
        selectedGlow: 'rgba(18, 109, 255, 1)',
        particleColors: ['rgba(255, 255, 255, 0.08)', 'rgba(18, 109, 255, 0.1)', 'rgba(255, 255, 255, 0.06)'],
        // Behavioral Identity
        animationSpeed: 'slow',
        animationStyle: 'sharp',
        behaviorDescription: 'Mechanical precision - sharp, deliberate, no randomness',
        movementCharacter: 'machine'
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 2: WHITE BOX
    // ════════════════════════════════════════════════════════════
    // Visual: Paper whites, warm gray, archival aesthetic
    // Behavior: Scholarly stillness - like pages settling
    // Movement feels: Gentle, quiet, contemplative, paper-like
    2: {
        name: 'White Box',
        // Visual Identity
        primaryColor: '#4A4A4A',
        secondaryColor: '#FAFAF8',
        accentColor: '#B8B8B0',
        backgroundColor: '#FAFAF8',
        statusBarBg: 'rgba(250, 250, 248, 0.95)',
        hoverGlow: 'rgba(74, 74, 74, 0.15)',
        selectedGlow: 'rgba(184, 184, 176, 0.4)',
        particleColors: ['rgba(184, 184, 176, 0.06)', 'rgba(74, 74, 74, 0.04)', 'rgba(200, 200, 196, 0.05)'],
        // Behavioral Identity
        animationSpeed: 'gentle',
        animationStyle: 'soft',
        behaviorDescription: 'Scholarly stillness - gentle settling, paper-like quiet',
        movementCharacter: 'paper'
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 3: POP ART
    // ════════════════════════════════════════════════════════════
    // Visual: Saturated CMYK, comic book explosions
    // Behavior: Comic energy - like a comic book panel
    // Movement feels: Snappy, explosive, POW! BAM!, attention-grabbing
    3: {
        name: 'Pop Art',
        // Visual Identity
        primaryColor: '#FFED00',
        secondaryColor: '#00D9FF',
        accentColor: '#FFED00',
        backgroundColor: '#FF1493',
        statusBarBg: 'rgba(255, 20, 147, 0.95)',
        hoverGlow: 'rgba(255, 0, 110, 0.9)',
        selectedGlow: 'rgba(255, 237, 0, 0.9)',
        particleColors: ['rgba(0, 217, 255, 0.2)', 'rgba(255, 0, 110, 0.2)', 'rgba(255, 237, 0, 0.18)'],
        // Behavioral Identity
        animationSpeed: 'fast',
        animationStyle: 'pop',
        behaviorDescription: 'Comic energy - snappy, explosive, attention-grabbing',
        movementCharacter: 'comic'
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 4: McLUHAN
    // ════════════════════════════════════════════════════════════
    // Visual: Terminal green, phosphor glow, circuit board
    // Behavior: Digital glitch - like a CRT monitor
    // Movement feels: Glitchy, scanlines, digital artifacts, stuttering
    4: {
        name: 'McLuhan',
        // Visual Identity
        primaryColor: '#00FF41',
        secondaryColor: '#0047AB',
        accentColor: '#FFED00',
        backgroundColor: '#FAFAFA',
        statusBarBg: 'rgba(255, 255, 255, 0.95)',
        hoverGlow: 'rgba(0, 255, 65, 0.7)',
        selectedGlow: 'rgba(0, 71, 171, 0.8)',
        particleColors: ['rgba(0, 255, 65, 0.12)', 'rgba(0, 71, 171, 0.1)', 'rgba(255, 237, 0, 0.1)'],
        // Behavioral Identity
        animationSpeed: 'glitchy',
        animationStyle: 'digital',
        behaviorDescription: 'Digital glitch - terminal aesthetics, scan line artifacts',
        movementCharacter: 'terminal'
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 5: MINIMALISM
    // ════════════════════════════════════════════════════════════
    // Visual: Pure white, hairline black, mathematical grid
    // Behavior: Grid precision - like a blueprint
    // Movement feels: Mathematical, aligned, measured, intentional
    5: {
        name: 'Minimalism',
        // Visual Identity
        primaryColor: '#0A0A0A',
        secondaryColor: '#A8A8A8',
        accentColor: '#FAFAFA',
        backgroundColor: '#FAFAFA',
        statusBarBg: 'rgba(255, 255, 255, 0.95)',
        hoverGlow: 'rgba(0, 0, 0, 0.15)',
        selectedGlow: 'rgba(168, 168, 168, 0.3)',
        particleColors: ['rgba(0, 0, 0, 0.03)', 'rgba(168, 168, 168, 0.04)', 'rgba(230, 230, 230, 0.05)'],
        // Behavioral Identity
        animationSpeed: 'precise',
        animationStyle: 'geometric',
        behaviorDescription: 'Grid precision - mathematical, aligned, measured',
        movementCharacter: 'blueprint'
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 6: PERFORMANCE ART
    // ════════════════════════════════════════════════════════════
    // Visual: Off-white kraft, red/blue stamps, photocopy gray
    // Behavior: Theatrical presence - like a stage performance
    // Movement feels: Dramatic, expressive, spotlight moments
    6: {
        name: 'Performance Art',
        // Visual Identity
        primaryColor: '#D93025',
        secondaryColor: '#4285F4',
        accentColor: '#665544',
        backgroundColor: '#F5F2E8',
        statusBarBg: 'rgba(245, 242, 232, 0.95)',
        hoverGlow: 'rgba(217, 48, 37, 0.6)',
        selectedGlow: 'rgba(66, 133, 244, 0.7)',
        particleColors: ['rgba(217, 48, 37, 0.1)', 'rgba(66, 133, 244, 0.08)', 'rgba(102, 85, 68, 0.06)'],
        // Behavioral Identity
        animationSpeed: 'dramatic',
        animationStyle: 'theatrical',
        behaviorDescription: 'Theatrical presence - dramatic, expressive, spotlight moments',
        movementCharacter: 'stage'
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 7: BRITISH
    // ════════════════════════════════════════════════════════════
    // Visual: Mod brights, muted print-era tones, dog-ear fold
    // Behavior: Refined floating - like paper in gentle wind
    // Movement feels: Elegant, dignified, effortless lift
    7: {
        name: 'British',
        // Visual Identity
        primaryColor: '#E6332A',
        secondaryColor: '#0072CE',
        accentColor: '#FFD300',
        backgroundColor: '#F0EDE5',
        statusBarBg: 'rgba(240, 237, 229, 0.95)',
        hoverGlow: 'rgba(230, 51, 42, 0.5)',
        selectedGlow: 'rgba(0, 114, 206, 0.6)',
        particleColors: ['rgba(230, 51, 42, 0.08)', 'rgba(0, 114, 206, 0.1)', 'rgba(255, 211, 0, 0.08)'],
        // Behavioral Identity
        animationSpeed: 'refined',
        animationStyle: 'elegant',
        behaviorDescription: 'Refined floating - elegant, dignified, effortless lift',
        movementCharacter: 'wind'
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 8: FLUXUS
    // ════════════════════════════════════════════════════════════
    // Visual: Manila tan, black ink, rubber-stamp aesthetic
    // Behavior: Playful chaos - like a xerox machine gone wild
    // Movement feels: Random, wobbling, copy errors, playful
    8: {
        name: 'Fluxus',
        // Visual Identity
        primaryColor: '#0A0A0A',
        secondaryColor: '#D93025',
        accentColor: '#4285F4',
        backgroundColor: '#E8D5B7',
        statusBarBg: 'rgba(232, 213, 183, 0.95)',
        hoverGlow: 'rgba(0, 0, 0, 0.5)',
        selectedGlow: 'rgba(217, 48, 37, 0.7)',
        particleColors: ['rgba(0, 0, 0, 0.12)', 'rgba(217, 48, 37, 0.15)', 'rgba(66, 133, 244, 0.12)'],
        // Behavioral Identity
        animationSpeed: 'chaotic',
        animationStyle: 'playful',
        behaviorDescription: 'Playful chaos - xerox wobble, random stamps, copy errors',
        movementCharacter: 'xerox'
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 9: PSYCHEDELIC
    // ════════════════════════════════════════════════════════════
    // Visual: Neon colors on blue, liquid blob shapes
    // Behavior: Liquid flow - like lava lamp blobs
    // Movement feels: Swimming, morphing, pulsing, hypnotic waves
    9: {
        name: 'Psychedelic',
        // Visual Identity
        primaryColor: '#00FF00',
        secondaryColor: '#FF00FF',
        accentColor: '#00FFFF',
        backgroundColor: '#0066FF',
        statusBarBg: 'rgba(0, 102, 255, 0.95)',
        hoverGlow: 'rgba(0, 255, 0, 0.8)',
        selectedGlow: 'rgba(0, 255, 255, 0.8)',
        particleColors: ['rgba(0, 255, 0, 0.25)', 'rgba(0, 255, 255, 0.2)', 'rgba(255, 0, 255, 0.25)', 'rgba(255, 100, 0, 0.2)'],
        // Behavioral Identity
        animationSpeed: 'psychedelic',
        animationStyle: 'fluid',
        behaviorDescription: 'Liquid flow - morphing, pulsing, hypnotic waves',
        movementCharacter: 'lava'
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 10: JAPANESE / ZEN
    // ════════════════════════════════════════════════════════════
    // Visual: Paper beige, ink black, vermilion seal
    // Behavior: Zen balance - like leaves on water
    // Movement feels: Meditative, gentle, purposeful, accepting imperfection
    10: {
        name: 'Japanese',
        // Visual Identity
        primaryColor: '#1A1A1A',
        secondaryColor: '#CC3333',
        accentColor: '#e80000',
        backgroundColor: '#E8DCC8',
        statusBarBg: 'rgba(232, 220, 200, 0.95)',
        hoverGlow: 'rgba(204, 51, 51, 0.5)',
        selectedGlow: 'rgba(177, 29, 0, 0.6)',
        particleColors: ['rgba(26, 26, 26, 0.08)', 'rgba(204, 51, 51, 0.12)', 'rgba(74, 85, 104, 0.08)'],
        // Behavioral Identity
        animationSpeed: 'zen',
        animationStyle: 'balanced',
        behaviorDescription: 'Zen balance - meditative, gentle, purposeful stillness',
        movementCharacter: 'water'
    }
};

// Get panel colors based on current issue theme
function getPanelColorsForIssue(issueNumber) {
    // Define panel color schemes that match each issue's visual language
    const panelSchemes = {
        1: { // Black Box - White on black
            border: 'rgba(255, 255, 255, 0.95)',
            glow1: 'rgba(255, 255, 255, 0.9)',
            glow2: 'rgba(255, 255, 255, 0.5)',
            bg: '#1a1a1a',
            shadow: 'rgba(255, 255, 255, 0.6)'
        },
        2: { // White Box - Dark text on white/cream, warm gray tones
            border: 'rgba(51, 51, 51, 0.95)',
            glow1: 'rgba(51, 51, 51, 0.3)',
            glow2: 'rgba(100, 100, 100, 0.2)',
            bg: '#f5f5f5',
            shadow: 'rgba(51, 51, 51, 0.4)'
        },
        3: { // Pop Art - Hot pink/magenta
            border: 'rgba(255, 0, 102, 0.95)',
            glow1: 'rgba(255, 0, 102, 0.9)',
            glow2: 'rgba(255, 0, 102, 0.5)',
            bg: '#FF1493',
            shadow: 'rgba(255, 0, 102, 0.6)'
        },
        4: { // McLuhan - Terminal green on dark
            border: 'rgba(0, 255, 0, 0.95)',
            glow1: 'rgba(0, 255, 0, 0.9)',
            glow2: 'rgba(0, 255, 0, 0.5)',
            bg: '#001a00',
            shadow: 'rgba(0, 255, 0, 0.6)'
        },
        5: { // British - Royal blue/gold
            border: 'rgba(0, 51, 153, 0.95)',
            glow1: 'rgba(0, 51, 153, 0.9)',
            glow2: 'rgba(218, 165, 32, 0.5)',
            bg: '#000033',
            shadow: 'rgba(0, 51, 153, 0.6)'
        },
        6: { // American - Red, white, blue
            border: 'rgba(178, 34, 52, 0.95)',
            glow1: 'rgba(178, 34, 52, 0.9)',
            glow2: 'rgba(60, 59, 110, 0.5)',
            bg: '#1a1a33',
            shadow: 'rgba(178, 34, 52, 0.6)'
        },
        7: { // Italian - Green/white/red
            border: 'rgba(0, 146, 70, 0.95)',
            glow1: 'rgba(0, 146, 70, 0.9)',
            glow2: 'rgba(206, 43, 55, 0.5)',
            bg: '#001a0d',
            shadow: 'rgba(0, 146, 70, 0.6)'
        },
        8: { // French - Tricolor blue
            border: 'rgba(0, 35, 149, 0.95)',
            glow1: 'rgba(0, 35, 149, 0.9)',
            glow2: 'rgba(237, 41, 57, 0.5)',
            bg: '#00112a',
            shadow: 'rgba(0, 35, 149, 0.6)'
        },
        9: { // Psychedelic - Neon green on blue
            border: 'rgba(0, 255, 0, 0.95)',
            glow1: 'rgba(0, 255, 0, 0.9)',
            glow2: 'rgba(0, 255, 255, 0.5)',
            bg: '#0066FF',
            shadow: 'rgba(0, 255, 0, 0.6)'
        },
        10: { // Letters - Red/orange
            border: 'rgba(255, 69, 0, 0.95)',
            glow1: 'rgba(255, 69, 0, 0.9)',
            glow2: 'rgba(255, 140, 0, 0.5)',
            bg: '#1a0a00',
            shadow: 'rgba(255, 69, 0, 0.6)'
        }
    };

    // Return the scheme for this issue, or default to amber
    return panelSchemes[issueNumber] || {
        border: 'rgba(255, 140, 0, 0.95)',
        glow1: 'rgba(255, 140, 0, 0.9)',
        glow2: 'rgba(255, 140, 0, 0.5)',
        bg: '#0055FF',
        // shadow: 'rgba(255, 140, 0, 0.6)'
    };
}

// Apply issue theme - Complete visual transformation
function applyIssueTheme(issueNumber) {
    const theme = issueThemes[issueNumber];
    if (!theme) return;

    const issuePane = document.getElementById('issuePane');
    const paneWindow = document.querySelector('.pane-window');
    const paneHeader = document.querySelector('.pane-header');
    const paneTitle = document.getElementById('paneTitle');
    const paneContent = document.getElementById('paneContent');
    const statusBar = document.querySelector('.status-bar');
    const body = document.body;

    // Remove all previous issue classes from body and issuePane
    if (body) {
        for (let i = 1; i <= 10; i++) {
            body.classList.remove(`issue-${i}-active`);
        }
    }
    if (issuePane) {
        for (let i = 1; i <= 10; i++) {
            issuePane.classList.remove(`issue-${i}-active`);
        }
    }

    // Add current issue class to body and issue pane
    if (body) {
        body.classList.add(`issue-${issueNumber}-active`);
        // No transition - instant theme change
        body.style.transition = 'none';
    }

    // Apply theme to issue pane
    if (issuePane) {
        issuePane.classList.add(`issue-${issueNumber}-active`);
    }

    // Apply theme to pane window
    if (paneWindow) {
        paneWindow.style.background = 'transparent';
    }

    // Apply theme to pane content area
    if (paneContent) {
        paneContent.style.background = 'transparent';
    }

    // Apply status bar theme - transparent overlay that blends with background
    if (statusBar) {
        statusBar.style.background = 'rgba(0, 0, 0, 0.3)';
        statusBar.style.borderBottomColor = `${theme.primaryColor}33`; // 20% opacity
    }

    // Apply pane header theme - transparent overlay that blends with background
    if (paneHeader) {
        paneHeader.style.background = 'rgba(0, 0, 0, 0.3)';
        paneHeader.style.borderBottomColor = `${theme.primaryColor}33`;
    }

    if (paneTitle) {
        paneTitle.style.color = theme.primaryColor;
    }

    // Apply theme CSS variables
    document.documentElement.style.setProperty('--theme-primary', theme.primaryColor);
    document.documentElement.style.setProperty('--theme-secondary', theme.secondaryColor);
    document.documentElement.style.setProperty('--theme-accent', theme.accentColor);
    document.documentElement.style.setProperty('--theme-bg', theme.backgroundColor);
    document.documentElement.style.setProperty('--theme-hover-glow', theme.hoverGlow);
    document.documentElement.style.setProperty('--theme-selected-glow', theme.selectedGlow);

    // Update desktop particles with theme colors
    updateParticlesForTheme(theme);
}

// Update particle colors based on theme
function updateParticlesForTheme(theme) {
    const particles = document.querySelectorAll('.particle');
    if (theme.particleColors && particles.length > 0) {
        particles.forEach((particle, index) => {
            const colorIndex = index % theme.particleColors.length;
            particle.style.background = `radial-gradient(circle, ${theme.particleColors[colorIndex]} 0%, transparent 70%)`;
        });
    }
}


// Issue description panel functions

// Define which items are "small text panel" type items
// These items will show their content in the description panel instead of opening a floating panel
const smallTextPanelItems = {
    1: [1, 9],           // Issue 1: Box, Our Ad Gallery
    2: [1],              // Issue 2: Box
    3: [1, 2, 12],       // Issue 3: Box, Music Man folder, Advertisements
    4: [1, 9],           // Issue 4: Box, Advertisements Folder
    5: [1, 28],          // Issue 5+6: White Two-Piece Box, (item 28)
    '5+6': [1, 28],      // Issue 5+6 alias
    '6A': [1],           // Issue 6A: Envelope
    6: [1],              // Issue 6: Envelope (fallback)
    7: [1],              // Issue 7: Box
    10: [15, '15a']      // Issue 10: Box items 15, 15a
};

// Check if an item is a small text panel type
function isSmallTextPanelItem(issueNumber, itemNumber) {
    // Handle string issue numbers like "5+6" or "6A"
    const issueKey = String(issueNumber);
    const items = smallTextPanelItems[issueKey] || smallTextPanelItems[parseInt(issueNumber)] || [];

    // Check if itemNumber matches (handle both number and string comparisons)
    return items.some(item => String(item) === String(itemNumber) || item === itemNumber);
}

// Store the current issue number for restoring the description panel
let currentDescriptionIssueNumber = null;
// Store whether the panel was minimized before showing item content
let wasDescriptionPanelMinimized = false;

// Show item content in the description panel (replaces issue description)
function showItemInDescriptionPanel(issueNumber, itemNumber) {
    const panel = document.querySelector('.issue-description-panel');
    if (!panel) return;

    // Store current issue number and minimized state for later restoration
    currentDescriptionIssueNumber = issueNumber;
    wasDescriptionPanelMinimized = panel.classList.contains('minimized');

    // Get the item data
    const key = `${issueNumber}-${itemNumber}`;
    const files = itemFiles[key];
    if (!files || files.length === 0) return;

    // Get the first file (the main content for small text panels)
    const file = files[0];

    // Extract the content - strip the wrapper div if present
    let content = file.content || '';

    // Check if there's an image associated with this item
    let imageHTML = '';
    if (file.imageUrl) {
        imageHTML = `<div class="item-description-image"><img src="${file.imageUrl}" alt="${file.name}"></div>`;
    }

    // Add class to indicate this is showing item content
    panel.classList.add('showing-item-content');

    // Update the panel content
    const header = panel.querySelector('.panel-header');
    const body = panel.querySelector('.panel-body');

    if (header) {
        // Change toggle button to X for closing
        const toggleBtn = header.querySelector('.panel-toggle-btn');
        if (toggleBtn) {
            toggleBtn.textContent = '×';
            toggleBtn.title = 'Back to Issue Description';
            toggleBtn.classList.add('close-item-btn');

            // Remove old click listener and add new one for returning to issue description
            const newToggleBtn = toggleBtn.cloneNode(true);
            toggleBtn.parentNode.replaceChild(newToggleBtn, toggleBtn);

            newToggleBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                restoreIssueDescription();
            });
        }

        // Update panel title to show item name
        const titleSpan = header.querySelector('.panel-title');
        if (titleSpan) {
            titleSpan.textContent = file.name || `Item ${itemNumber}`;
        }
    }

    if (body) {
        // Extract just the text content from the panel-text wrapper
        // Strip the outer div wrapper to use the panel's native styling
        let cleanContent = content;

        // Remove the panel-text wrapper divs to use native panel body styling
        cleanContent = cleanContent.replace(/<div class="panel-text[^"]*">/gi, '');
        cleanContent = cleanContent.replace(/<\/div>\s*$/gi, '');

        // Create content with optional image
        body.innerHTML = `
            ${imageHTML}
            <div class="item-description-text">${cleanContent}</div>
        `;
    }

    // Make sure panel is visible (not minimized)
    panel.classList.remove('minimized');

    // Update the pane title breadcrumb to show item
    updatePaneTitleBreadcrumb(issueNumber, itemNumber, file.name);

    // Constrain panel position after content change (panel size may have changed)
    setTimeout(() => constrainPanelPosition(panel), 0);
}

// Update the main pane title breadcrumb
function updatePaneTitleBreadcrumb(issueNumber, itemNumber, itemName) {
    const paneTitle = document.getElementById('paneTitle');
    if (!paneTitle) return;

    const issueData = issueDescriptions[issueNumber];
    const issueTitle = issueData ? issueData.title.toUpperCase() : `ISSUE ${issueNumber}`;

    // Check for mobileTitle on mobile devices
    let finalItemName = itemName;
    if (isMobile && typeof issueContents !== 'undefined' && issueContents[issueNumber]) {
        const itemData = issueContents[issueNumber].find(item => item.number === itemNumber);
        if (itemData && itemData.mobileTitle) {
            finalItemName = itemData.mobileTitle;
        }
    }
    const displayItemName = finalItemName ? `${itemNumber}. ${finalItemName}` : `Item ${itemNumber}`;

    paneTitle.innerHTML = `
        <span class="pane-breadcrumb">
            <span class="pane-breadcrumb-item pane-breadcrumb-aspen" title="Return to Desktop">ASPEN</span>
            <span class="pane-breadcrumb-separator">›</span>
            <span class="pane-breadcrumb-item pane-breadcrumb-issue" title="Return to Issue">${getIssueLabel(issueNumber).toUpperCase()}<span class="pane-breadcrumb-issue-title"> [${issueTitle}]</span></span>
            <span class="pane-breadcrumb-separator">›</span>
            <span class="pane-breadcrumb-item pane-breadcrumb-item-name active">${displayItemName}</span>
        </span>
    `;

    // Add click handlers (click + touch for mobile)
    const aspenBreadcrumb = paneTitle.querySelector('.pane-breadcrumb-aspen');
    if (aspenBreadcrumb) {
        const handleAspenClick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (typeof closeIssuePane === 'function') {
                closeIssuePane();
            }
        };
        aspenBreadcrumb.addEventListener('click', handleAspenClick);
        aspenBreadcrumb.addEventListener('touchend', handleAspenClick);
    }

    const issueBreadcrumb = paneTitle.querySelector('.pane-breadcrumb-issue');
    if (issueBreadcrumb) {
        const handleIssueClick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            // Close all panels for the current item
            closeAllItemPanels(issueNumber, itemNumber);
            // Restore issue description if showing item content
            restoreIssueDescription();
            // Restore breadcrumb to issue level
            restorePaneTitleToIssue(issueNumber);
        };
        issueBreadcrumb.addEventListener('click', handleIssueClick);
        issueBreadcrumb.addEventListener('touchend', handleIssueClick);
    }
}

// Close all floating panels for a specific item
function closeAllItemPanels(issueNumber, itemNumber) {
    // Find all panels that match the issue and item
    const panelSelector = `[id^="panel-issue${issueNumber}-item${itemNumber}-"]`;
    const panels = document.querySelectorAll(panelSelector);

    panels.forEach(panel => {
        panel.remove();
    });

    // Reset the current open item number
    if (typeof currentOpenItemNumber !== 'undefined') {
        currentOpenItemNumber = null;
    }
}

// Restore the pane title to issue level (no item)
function restorePaneTitleToIssue(issueNumber) {
    const paneTitle = document.getElementById('paneTitle');
    if (!paneTitle) return;

    const issueData = issueDescriptions[issueNumber];
    const issueTitle = issueData ? issueData.title.toUpperCase() : `ISSUE ${issueNumber}`;

    paneTitle.innerHTML = `
        <span class="pane-breadcrumb">
            <span class="pane-breadcrumb-item pane-breadcrumb-aspen" title="Return to Desktop">ASPEN</span>
            <span class="pane-breadcrumb-separator">›</span>
            <span class="pane-breadcrumb-item pane-breadcrumb-issue active">${getIssueLabel(issueNumber).toUpperCase()} [${issueTitle}]</span>
        </span>
    `;

    // Add click handler for ASPEN (click + touch for mobile)
    const aspenBreadcrumb = paneTitle.querySelector('.pane-breadcrumb-aspen');
    if (aspenBreadcrumb) {
        const handleAspenClick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (typeof closeIssuePane === 'function') {
                closeIssuePane();
            }
        };
        aspenBreadcrumb.addEventListener('click', handleAspenClick);
        aspenBreadcrumb.addEventListener('touchend', handleAspenClick);
    }
}

// Restore the issue description panel to its original content
function restoreIssueDescription() {
    const panel = document.querySelector('.issue-description-panel');
    if (!panel) return;

    const issueNumber = currentDescriptionIssueNumber || currentIssueNumber;
    const issueData = issueDescriptions[issueNumber];
    if (!issueData) return;

    // Remove the item content class
    panel.classList.remove('showing-item-content');

    // Restore the pane title breadcrumb
    restorePaneTitleToIssue(issueNumber);

    // Restore the header
    const header = panel.querySelector('.panel-header');
    if (header) {
        const toggleBtn = header.querySelector('.panel-toggle-btn');
        if (toggleBtn) {
            toggleBtn.textContent = '−';
            toggleBtn.title = 'Minimize';
            toggleBtn.classList.remove('close-item-btn');

            // Restore toggle functionality
            const newToggleBtn = toggleBtn.cloneNode(true);
            toggleBtn.parentNode.replaceChild(newToggleBtn, toggleBtn);

            newToggleBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                toggleIssueDescriptionPanel(panel, newToggleBtn);
            });
        }

        // Restore panel title to issue title
        const titleSpan = header.querySelector('.panel-title');
        if (titleSpan) {
            titleSpan.textContent = issueData.title;
        }
    }

    // Restore the body
    const body = panel.querySelector('.panel-body');
    if (body) {
        body.innerHTML = `<p>${issueData.description}</p>`;
    }

    // Restore minimized state if it was minimized before
    if (wasDescriptionPanelMinimized) {
        panel.classList.add('minimized');
        const toggleBtn = panel.querySelector('.panel-toggle-btn');
        if (toggleBtn) {
            toggleBtn.textContent = '+';
            toggleBtn.title = 'Expand';
        }
    }
}

// Calculate optimal position for description panel based on icon positions
// Returns { left, top } for the panel position that avoids overlapping icons and views panel
// Panel should be in a prominent, visible location with padding from all edges
function calculateDescriptionPanelPosition(iconPositions, containerWidth, containerHeight, panelWidth = 480, panelHeight = 200) {
    // Views panel is at top-right (right: 20px, top: 60px, approximately 180px wide)
    const viewsPanelRight = 20;
    const viewsPanelTop = 60;
    const viewsPanelWidth = 180;
    const viewsPanelHeight = 50;

    // Generous padding from all edges for prominent placement
    const edgePadding = 40;
    const topPadding = 80; // Extra top padding to account for header

    // Define candidate positions to try (in order of preference - prominent positions first)
    const candidates = [
        // Top-left (most prominent, default position)
        { left: edgePadding, top: topPadding },
        // Upper-middle-left (slightly lower but still prominent)
        { left: edgePadding, top: topPadding + 60 },
        // Middle-left (vertically centered on left side)
        { left: edgePadding, top: Math.max(topPadding, (containerHeight - panelHeight) / 2 - 50) },
        // Top-center (if there's space between left icons and views panel)
        { left: (containerWidth - panelWidth) / 2, top: topPadding },
        // Upper-right below views panel (still visible)
        { left: containerWidth - panelWidth - edgePadding, top: viewsPanelTop + viewsPanelHeight + 30 },
        // Lower-middle-left (last resort but still with padding)
        { left: edgePadding, top: containerHeight - panelHeight - edgePadding - 60 },
    ];

    // Helper function to check if two rectangles overlap
    function rectOverlap(r1, r2) {
        return !(r1.right < r2.left ||
                 r1.left > r2.right ||
                 r1.bottom < r2.top ||
                 r1.top > r2.bottom);
    }

    // Count how many icons overlap with a given panel position
    function countOverlaps(panelPos) {
        const panelRect = {
            left: panelPos.left,
            top: panelPos.top,
            right: panelPos.left + panelWidth,
            bottom: panelPos.top + panelHeight
        };

        // Check overlap with views panel (top-right)
        const viewsRect = {
            left: containerWidth - viewsPanelRight - viewsPanelWidth,
            top: viewsPanelTop,
            right: containerWidth - viewsPanelRight,
            bottom: viewsPanelTop + viewsPanelHeight
        };

        let overlapCount = 0;

        if (rectOverlap(panelRect, viewsRect)) {
            overlapCount += 100; // Heavy penalty for overlapping views panel
        }

        // Check overlap with each icon
        for (const icon of iconPositions) {
            const iconRect = {
                left: icon.left,
                top: icon.top,
                right: icon.left + icon.width,
                bottom: icon.top + icon.height + 60 // Include label height
            };

            if (rectOverlap(panelRect, iconRect)) {
                overlapCount += 1;
            }
        }

        return overlapCount;
    }

    // Try each candidate position, prefer ones with no overlaps
    let bestCandidate = candidates[0];
    let bestOverlapCount = countOverlaps(candidates[0]);

    for (const candidate of candidates) {
        const overlapCount = countOverlaps(candidate);

        // If we find a position with no overlaps, use it immediately
        if (overlapCount === 0) {
            return candidate;
        }

        // Otherwise track the best (least overlapping) position
        if (overlapCount < bestOverlapCount) {
            bestOverlapCount = overlapCount;
            bestCandidate = candidate;
        }
    }

    // Return the best candidate (least overlaps), prioritizing prominent positions
    return bestCandidate;
}

// Issue Description Panel Functions
// positionConfig: { left, top } - optional custom position
function createIssueDescriptionPanel(issueNumber, positionConfig = null) {
    // Remove existing panel if any
    const existingPanel = document.querySelector('.issue-description-panel');
    if (existingPanel) {
        existingPanel.remove();
    }

    const issueData = issueDescriptions[issueNumber];
    if (!issueData) return;

    const panel = document.createElement('div');
    panel.className = 'description-panel issue-description-panel';
    panel.id = 'issue-description-panel';

    panel.innerHTML = `
        <div class="panel-header">
            <button class="panel-toggle-btn" title="Minimize">−</button>
            <span class="panel-title">${issueData.title}</span>
        </div>
        <div class="panel-body">
            <p>${issueData.description}</p>
        </div>
        <div class="resize-handle right"></div>
        <div class="resize-handle bottom"></div>
        <div class="resize-handle corner"><svg class="resize-grip-svg" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 1L1 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M15 6L6 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M15 11L11 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M15 15L15 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></div>
    `;

    // Apply custom position if provided (only on desktop, not mobile/tablet)
    if (!shouldUseMobileLayout() && positionConfig && positionConfig.left !== undefined && positionConfig.top !== undefined) {
        panel.style.left = positionConfig.left + 'px';
        panel.style.top = positionConfig.top + 'px';
    }

    // Add to floating panels container
    const container = document.getElementById('floatingPanelsContainer');
    if (container) {
        container.appendChild(panel);
    } else {
        document.body.appendChild(panel);
    }

    // Toggle button functionality
    const toggleBtn = panel.querySelector('.panel-toggle-btn');
    toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleIssueDescriptionPanel(panel, toggleBtn);
    });

    // Make draggable
    makeElementDraggable(panel);

    // Constrain position within viewport bounds after panel is added to DOM
    setTimeout(() => constrainPanelPosition(panel), 0);

    return panel;
}

function toggleIssueDescriptionPanel(panel, toggleBtn) {
    const isMinimized = panel.classList.toggle('minimized');
    toggleBtn.textContent = isMinimized ? '+' : '−';
    toggleBtn.title = isMinimized ? 'Expand' : 'Minimize';
}

function closeIssueDescriptionPanel() {
    const panel = document.querySelector('.issue-description-panel');
    if (panel) {
        panel.remove();
    }
}

// Main Desktop Description Panel
// positionConfig: { left, top } - optional custom position
function createMainDescriptionPanel(positionConfig = null) {
    // Remove existing panel if any
    const existingPanel = document.querySelector('.main-description-panel');
    if (existingPanel) {
        existingPanel.remove();
    }

    const panel = document.createElement('div');
    panel.className = 'description-panel main-description-panel';
    panel.id = 'main-description-panel';

    panel.innerHTML = `
        <div class="panel-header">
            <button class="panel-toggle-btn" title="Minimize">−</button>
            <span class="panel-title">Welcome to Aspen</span>
        </div>
        <div class="panel-body">
            <p>This is a web version of Aspen, a multimedia magazine of the arts published by Phyllis Johnson from 1965 to 1971. Each issue came in a customized box filled with booklets, phonograph recordings, posters, postcards — one issue even included a spool of Super-8 movie film. It's all here.</p>
        </div>
        <div class="resize-handle right"></div>
        <div class="resize-handle bottom"></div>
        <div class="resize-handle corner"><svg class="resize-grip-svg" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 1L1 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M15 6L6 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M15 11L11 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M15 15L15 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></div>
    `;

    // Apply custom position if provided (only on desktop, not mobile/tablet)
    if (!shouldUseMobileLayout() && positionConfig && positionConfig.left !== undefined && positionConfig.top !== undefined) {
        panel.style.left = positionConfig.left + 'px';
        panel.style.top = positionConfig.top + 'px';
    }

    // Add to floating panels container
    const container = document.getElementById('floatingPanelsContainer');
    if (container) {
        container.appendChild(panel);
    } else {
        document.body.appendChild(panel);
    }

    // Toggle button functionality
    const toggleBtn = panel.querySelector('.panel-toggle-btn');
    toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleMainDescriptionPanel(panel, toggleBtn);
    });

    // Make draggable
    makeElementDraggable(panel);

    // Constrain position within viewport bounds after panel is added to DOM
    setTimeout(() => constrainPanelPosition(panel), 0);

    return panel;
}

function toggleMainDescriptionPanel(panel, toggleBtn) {
    const isMinimized = panel.classList.toggle('minimized');
    toggleBtn.textContent = isMinimized ? '+' : '−';
    toggleBtn.title = isMinimized ? 'Expand' : 'Minimize';
}

function closeMainDescriptionPanel() {
    const panel = document.querySelector('.main-description-panel');
    if (panel) {
        panel.remove();
    }
}

// Constrain a panel's position within viewport bounds
function constrainPanelPosition(panel) {
    if (!panel) return;

    // On mobile/tablet, clear any inline position styles to let CSS centering work
    if (shouldUseMobileLayout()) {
        panel.style.left = '';
        panel.style.top = '';
        return;
    }

    const padding = 100; // Minimum distance from edges

    // Get current position
    const currentLeft = parseInt(panel.style.left) || 0;
    const currentTop = parseInt(panel.style.top) || 0;

    // Get panel dimensions
    const rect = panel.getBoundingClientRect();
    const panelWidth = rect.width;
    const panelHeight = rect.height;

    // Calculate max positions
    const maxX = window.innerWidth - panelWidth - padding;
    const maxY = window.innerHeight - panelHeight - padding;

    // Constrain position
    const constrainedLeft = Math.max(padding, Math.min(currentLeft, maxX));
    const constrainedTop = Math.max(padding, Math.min(currentTop, maxY));

    // Apply constrained position
    panel.style.left = constrainedLeft + 'px';
    panel.style.top = constrainedTop + 'px';
}

// Constrain all description panels within viewport bounds
function constrainAllDescriptionPanels() {
    const issuePanel = document.querySelector('.issue-description-panel');
    const mainPanel = document.querySelector('.main-description-panel');

    if (issuePanel) {
        constrainPanelPosition(issuePanel);
    }
    if (mainPanel) {
        constrainPanelPosition(mainPanel);
    }
}

// Add window resize listener to keep panels within bounds
window.addEventListener('resize', () => {
    constrainAllDescriptionPanels();
});


// Views panel (view mode selector)
function createViewsPanel() {
    // Remove any existing floating panel (legacy cleanup)
    const existingPanel = document.querySelector('.views-panel');
    if (existingPanel) {
        existingPanel.remove();
    }
    document.body.classList.remove('views-panel-active');

    // View buttons are now in the header - just update their active state
    updateHeaderViewButtons();

    return null;
}

// Update the active state of header view buttons
function updateHeaderViewButtons() {
    const container = document.querySelector('.view-mode-container');
    if (!container) return;

    container.querySelectorAll('.view-icon-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.mode === currentViewMode) {
            btn.classList.add('active');
        }
    });
}

function closeViewsPanel() {
    // Legacy function - just removes body class if it exists
    document.body.classList.remove('views-panel-active');
}


// Desktop initialization, folder positioning, selection

let currentItem = null;
let selectedFolderNumber = null;

// Generate positions for small screens (≤768px) - clean grid layout
// Uses a responsive grid that adapts to screen size
function generateMobileGridPositions(items) {
    const positions = new Array(items.length).fill(null);

    // Separate about files and issue folders
    const aboutItems = [];
    const issueItems = [];
    items.forEach((item, index) => {
        if (item.number === 'doc1' || item.number === 'doc2' || item.number === 'doc3') {
            aboutItems.push({ item, index });
        } else {
            issueItems.push({ item, index });
        }
    });

    // Responsive grid: 3 columns for wider screens, 3 columns for all mobile
    const cols = 3;
    // Calculate rows needed: 10 issues + 3 docs = 13 items, need 5 rows for 3 cols
    const totalItems = items.length;
    const rows = Math.ceil(totalItems / cols);

    // Define usable area with padding that accounts for header
    const paddingTop = 0.12;    // Space for header
    const paddingBottom = 0.08;
    const paddingLeft = 0.06;
    const paddingRight = 0.06;

    const usableWidth = 1 - paddingLeft - paddingRight;
    const usableHeight = 1 - paddingTop - paddingBottom;

    const cellWidth = usableWidth / cols;
    const cellHeight = usableHeight / rows;

    // Helper to get cell position - centered in cell, minimal jitter for clean look
    function getCellPosition(row, col) {
        // Very small jitter for slight organic feel without messiness
        const jitterX = (Math.random() - 0.5) * cellWidth * 0.1;
        const jitterY = (Math.random() - 0.5) * cellHeight * 0.1;
        return {
            x: paddingLeft + (col + 0.5) * cellWidth + jitterX,
            y: paddingTop + (row + 0.5) * cellHeight + jitterY
        };
    }

    // Create all grid cells
    const allCells = [];
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            allCells.push({ row: r, col: c });
        }
    }

    // Sort issues by number to maintain order (Issue 1 at top-left, etc.)
    issueItems.sort((a, b) => a.item.number - b.item.number);

    // Place issues first (1-10) in order from top-left
    issueItems.forEach((issueItem, i) => {
        if (i < allCells.length) {
            const cell = allCells[i];
            positions[issueItem.index] = getCellPosition(cell.row, cell.col);
        }
    });

    // Place about files after the issues
    const startIndex = issueItems.length;
    aboutItems.forEach((aboutItem, i) => {
        const cellIndex = startIndex + i;
        if (cellIndex < allCells.length) {
            const cell = allCells[cellIndex];
            positions[aboutItem.index] = getCellPosition(cell.row, cell.col);
        }
    });

    return positions;
}

// Generate random positions for folders - same messy layout on all screen sizes
// Rules:
// 1. About files (doc1, doc2, doc3) are placed in the center region
// 2. Issue folders (1-10) are distributed around them in zones with random positions
// 3. Overlapping is prevented but positions look organic/messy
function generateRandomFolderPositions(items, containerWidth, containerHeight, scaleFactor) {
    const positions = [];
    const isMobileView = isMobile();

    // Padding values - adjust for mobile
    // paddingTop accounts for header AND description panel (positioned at top: 80px, ~200px tall)
    const paddingTop = isMobileView ? 0.08 : 0.32;    // Less top padding on mobile (no desc panel)
    const paddingBottom = isMobileView ? 0.08 : 0.18;
    const paddingLeft = isMobileView ? 0.06 : 0.08;
    const paddingRight = isMobileView ? 0.06 : 0.08;

    // Define zones for issue folders - distributed around the about files
    // On mobile, use a more vertical distribution with more rows
    let issueZones;

    if (isMobileView) {
        // Mobile zones: 3 columns x 5 rows to spread items vertically
        issueZones = [
            // Row 1
            { minX: paddingLeft, maxX: 0.35, minY: paddingTop, maxY: 0.22 },
            { minX: 0.35, maxX: 0.65, minY: paddingTop, maxY: 0.22 },
            { minX: 0.65, maxX: 1 - paddingRight, minY: paddingTop, maxY: 0.22 },
            // Row 2
            { minX: paddingLeft, maxX: 0.35, minY: 0.22, maxY: 0.38 },
            { minX: 0.35, maxX: 0.65, minY: 0.22, maxY: 0.38 },
            { minX: 0.65, maxX: 1 - paddingRight, minY: 0.22, maxY: 0.38 },
            // Row 3
            { minX: paddingLeft, maxX: 0.35, minY: 0.38, maxY: 0.54 },
            { minX: 0.35, maxX: 0.65, minY: 0.38, maxY: 0.54 },
            { minX: 0.65, maxX: 1 - paddingRight, minY: 0.38, maxY: 0.54 },
            // Row 4
            { minX: paddingLeft, maxX: 0.35, minY: 0.54, maxY: 0.70 },
            { minX: 0.35, maxX: 0.65, minY: 0.54, maxY: 0.70 },
            { minX: 0.65, maxX: 1 - paddingRight, minY: 0.54, maxY: 0.70 },
            // Row 5
            { minX: paddingLeft, maxX: 0.35, minY: 0.70, maxY: 1 - paddingBottom },
            { minX: 0.35, maxX: 0.65, minY: 0.70, maxY: 1 - paddingBottom },
            { minX: 0.65, maxX: 1 - paddingRight, minY: 0.70, maxY: 1 - paddingBottom }
        ];
    } else {
        // Desktop zones - original layout
        // Zones overlap slightly to allow folders to cluster naturally
        // About files are at x: 0.32-0.68, y: 0.50-0.65 - zones keep large distance from them
        issueZones = [
            // Top row - 3 overlapping zones (below the description panel, stay above about files)
            { minX: paddingLeft, maxX: 0.35, minY: paddingTop, maxY: 0.42 },        // Top-left
            { minX: 0.25, maxX: 0.75, minY: paddingTop, maxY: 0.40 },               // Top-center
            { minX: 0.65, maxX: 1 - paddingRight, minY: paddingTop, maxY: 0.42 },   // Top-right
            // Middle row - 2 side zones (keep far from center horizontally)
            { minX: paddingLeft, maxX: 0.18, minY: 0.38, maxY: 0.76 },              // Middle-left
            { minX: 0.82, maxX: 1 - paddingRight, minY: 0.38, maxY: 0.76 },         // Middle-right
            // Bottom row - 3 overlapping zones (stay well below about files)
            { minX: paddingLeft, maxX: 0.35, minY: 0.74, maxY: 1 - paddingBottom }, // Bottom-left
            { minX: 0.25, maxX: 0.75, minY: 0.78, maxY: 1 - paddingBottom },        // Bottom-center
            { minX: 0.65, maxX: 1 - paddingRight, minY: 0.74, maxY: 1 - paddingBottom }, // Bottom-right
            // Corner zones (diagonal from about files)
            { minX: 0.12, maxX: 0.26, minY: 0.36, maxY: 0.48 },                     // Upper-inner-left
            { minX: 0.74, maxX: 0.88, minY: 0.66, maxY: 0.78 }                      // Lower-inner-right
        ];
    }

    // Shuffle zones for randomness
    const shuffledZones = [...issueZones].sort(() => Math.random() - 0.5);

    // Track all placed positions with their sizes
    const placedFolders = []; // { pos: {x, y}, size: number }
    // Increase minimum distance on mobile to prevent overlap
    const minFolderDistance = isMobileView ? 0.08 : 0.03;

    // Separate items into about files and issue folders
    const aboutItems = [];
    const issueItems = [];

    items.forEach((item, index) => {
        if (item.number === 'doc1' || item.number === 'doc2' || item.number === 'doc3') {
            aboutItems.push({ item, index });
        } else {
            issueItems.push({ item, index });
        }
    });

    // Initialize positions array with nulls
    for (let i = 0; i < items.length; i++) {
        positions[i] = null;
    }

    // Helper: Generate random position within a zone
    function randomInZone(zone) {
        return {
            x: zone.minX + Math.random() * (zone.maxX - zone.minX),
            y: zone.minY + Math.random() * (zone.maxY - zone.minY)
        };
    }

    // Helper: Check if a large folder would hide a small folder
    // Returns true if placement is problematic
    function wouldHideSmallFolder(pos, newSize) {
        for (const placed of placedFolders) {
            const dx = pos.x - placed.pos.x;
            const dy = pos.y - placed.pos.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            // Calculate size difference - if one is much larger than other
            const sizeDiff = Math.abs(newSize - placed.size);
            const largerSize = Math.max(newSize, placed.size);
            const smallerSize = Math.min(newSize, placed.size);

            // If there's a significant size difference (ratio > 1.4)
            // require more distance to prevent hiding
            if (largerSize / smallerSize > 1.4) {
                // Require distance proportional to size difference
                const requiredDistance = 0.06 + (sizeDiff / 1500);
                if (distance < requiredDistance) {
                    return true;
                }
            } else {
                // Similar sizes can overlap more
                if (distance < minFolderDistance) {
                    return true;
                }
            }
        }
        return false;
    }

    // Place about files in center region with random positions
    // On mobile, place them in the bottom rows; on desktop, in center area
    const aboutPositionsTemp = [];
    const aboutBounds = isMobileView ? {
        // Mobile: place about files in bottom area
        minX: 0.15,
        maxX: 0.85,
        minY: 0.78,
        maxY: 0.92
    } : {
        // Desktop: centered roughly in x: 0.30-0.70, y: 0.50-0.65
        minX: 0.32,
        maxX: 0.68,
        minY: 0.50,
        maxY: 0.65
    };
    const aboutMinDistance = isMobileView ? 0.25 : 0.12; // More distance on mobile

    // Helper to check distance from other about files
    function isTooCloseToAbout(pos, placedAbout) {
        for (const other of placedAbout) {
            const dx = pos.x - other.x;
            const dy = pos.y - other.y;
            if (Math.sqrt(dx * dx + dy * dy) < aboutMinDistance) {
                return true;
            }
        }
        return false;
    }

    // Generate random positions for about files
    const aboutPlacedPositions = [];
    const aboutSize = 85; // About files have size 85
    aboutItems.forEach((aboutItem) => {
        let pos;
        let attempts = 0;
        do {
            pos = {
                x: aboutBounds.minX + Math.random() * (aboutBounds.maxX - aboutBounds.minX),
                y: aboutBounds.minY + Math.random() * (aboutBounds.maxY - aboutBounds.minY)
            };
            attempts++;
        } while (isTooCloseToAbout(pos, aboutPlacedPositions) && attempts < 50);

        aboutPositionsTemp.push({ aboutItem, pos });
        aboutPlacedPositions.push(pos);
        placedFolders.push({ pos, size: aboutSize });
    });

    // Sort by x position and ensure doc1 gets leftmost
    aboutPositionsTemp.sort((a, b) => a.pos.x - b.pos.x);
    const doc1Entry = aboutPositionsTemp.find(e => e.aboutItem.item.number === 'doc1');

    if (doc1Entry && doc1Entry !== aboutPositionsTemp[0]) {
        const leftmostPos = aboutPositionsTemp[0].pos;
        const doc1Pos = doc1Entry.pos;
        aboutPositionsTemp[0].pos = doc1Pos;
        doc1Entry.pos = leftmostPos;
    }

    aboutPositionsTemp.forEach(({ aboutItem, pos }) => {
        positions[aboutItem.index] = pos;
    });

    // Place issue folders in zones - one folder per zone with random position within
    // Check for size differences to prevent large folders hiding small ones
    issueItems.forEach((issueItem, i) => {
        const zone = shuffledZones[i % shuffledZones.length];
        const folderSize = issueItem.item.size;
        let pos;
        let attempts = 0;

        do {
            pos = randomInZone(zone);
            attempts++;
        } while (wouldHideSmallFolder(pos, folderSize) && attempts < 50);

        positions[issueItem.index] = pos;
        placedFolders.push({ pos, size: folderSize });
    });

    return positions;
}

// Initialize desktop
function initDesktop() {
    const container = document.getElementById('foldersContainer');

    // Clear existing folders to prevent duplicates
    container.innerHTML = '';

    const containerWidth = container.offsetWidth;
    const containerHeight = container.offsetHeight;

    // Calculate responsive scale factor based on viewport width
    // Base scale is for 1920px width
    const baseWidth = 1920;
    const currentWidth = window.innerWidth;
    let scaleFactor = currentWidth / baseWidth;

    // Apply scaling limits to prevent folders from being too small or too large
    scaleFactor = Math.max(0.4, Math.min(scaleFactor, 1.2));

    // Further adjust for very small screens
    if (currentWidth <= 768) {
        scaleFactor = Math.max(0.5, currentWidth / 1200);
    }
    if (currentWidth <= 480) {
        scaleFactor = Math.max(0.35, currentWidth / 1400);
    }

    // Generate positions for folders on each page load
    // On mobile: use clean grid layout for better usability
    // On desktop: use messy organic layout
    let positions;
    if (isMobile()) {
        positions = generateMobileGridPositions(items);
    } else {
        positions = generateRandomFolderPositions(items, containerWidth, containerHeight, scaleFactor);
    }

    // Pre-calculate all icon bounds for description panel positioning
    const iconBounds = items.map((item, i) => {
        const size = item.size * scaleFactor;
        const aspectRatio = item.aspectRatio;
        const iconWidth = size;
        const iconHeight = size * aspectRatio;
        const pos = positions[i];
        const left = pos.x * containerWidth - iconWidth / 2;
        const top = pos.y * containerHeight - iconHeight / 2;

        return {
            left: left,
            top: top,
            width: iconWidth,
            height: iconHeight
        };
    });

    // Calculate optimal position for the main description panel
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;
    const mainDescPanelPosition = calculateDescriptionPanelPosition(
        iconBounds,
        windowWidth,
        windowHeight,
        480, // panel width
        200  // estimated panel height
    );

    items.forEach((item, i) => {
        const folderItem = document.createElement('div');
        // Add issue-specific hover class for issues 1-10
        const hoverClass = (item.number >= 1 && item.number <= 10) ? `issue-${item.number}-hover` : '';
        folderItem.className = `folder-item clickable ${hoverClass}`.trim();
        folderItem.dataset.number = item.number;
        // Add data-issue attribute for styling (issues 1-10)
        if (item.number >= 1 && item.number <= 10) {
            folderItem.dataset.issue = item.number;
        }
        folderItem.style.setProperty('--item-index', i);

        // Apply responsive scaling to folder size
        // On mobile: smaller icons for issues, bigger for about/doc items
        let size;
        const isAboutItem = item.number === 'doc1' || item.number === 'doc2' || item.number === 'doc3';
        if (isMobile()) {
            if (isAboutItem) {
                // About docs - bigger on mobile
                size = Math.min(45, (window.innerWidth - 40) / 3);
            } else {
                // Issue folders - smaller on mobile
                size = Math.min(65, (window.innerWidth - 60) / 4);
            }
        } else {
            size = item.size * scaleFactor;
        }
        const aspectRatio = item.aspectRatio;
        const iconWidth = size;
        const iconHeight = size * aspectRatio;




        const pos = positions[i];
        const left = pos.x * containerWidth - iconWidth / 2;
        const top = pos.y * containerHeight - iconHeight / 2;

        folderItem.style.cssText = `
                left: ${left}px;
                top: ${top}px;
                --item-index: ${i};
            `;

        const folderIcon = document.createElement('div');
        folderIcon.className = 'folder-icon';

        // For document files - all are text files, use text/info icon
        if (item.number === 'doc1' || item.number === 'doc2' || item.number === 'doc3') {
            // All about files are text files - use info/text icon
            folderItem.dataset.iconType = 'info';

            folderIcon.style.cssText = `
                width: ${iconWidth}px;
                height: ${iconHeight}px;
                background: transparent;
                border: none;
                display: flex;
                align-items: center;
                justify-content: center;
            `;
        } else {
            folderIcon.style.cssText = `
                width: ${iconWidth}px;
                height: ${iconHeight}px;
                background-image: url('${item.imageUrl}');
                background-color: #666;
            `;

            // Add image preloading to ensure it displays
            const img = new Image();
            img.onload = () => {
                folderIcon.style.backgroundImage = `url('${item.imageUrl}')`;
            };
            img.onerror = () => {
                folderIcon.style.backgroundColor = '#999';
                folderIcon.innerHTML = '<div style="color: #FAFAFA; font-size: 24px; font-weight: bold;">?</div>';
            };
            img.src = item.imageUrl;
        }

        const folderLabel = document.createElement('div');
        folderLabel.className = 'folder-label';
        // Position label below the folder accounting for rotation
        folderLabel.style.top = `${iconHeight + 12}px`;

        // Calculate responsive font sizes
        const baseFontSize = scaleFactor;

        // For documents, show title below (like issues)
        if (item.number === 'doc1' || item.number === 'doc2' || item.number === 'doc3') {
            const titleParts = item.title.split('<br>').map(part => `<span>${part}</span>`).join('<br>');
            folderLabel.innerHTML = `
                <span class="folder-title" style="font-size: ${0.9 * baseFontSize}rem;">${titleParts}</span>
            `;
        } else {
            // On mobile, show only "Issue X" - on desktop show full label
            if (isMobile()) {
                folderLabel.innerHTML = `
                    <span class="folder-number" style="font-size: ${0.9 * baseFontSize}rem;">${getIssueLabel(item.number)}</span>
                `;
            } else {
                // Wrap each part between <br> tags in a span to prevent unwanted line breaks
                const titleParts = item.title.split('<br>').map(part => `<span>${part}</span>`).join('<br>');

                folderLabel.innerHTML = `
                    <span class="folder-number" style="font-size: ${0.8 * baseFontSize}rem;">${getIssueLabel(item.number).toUpperCase()}</span>
                    <span class="folder-title" style="font-size: ${1.0 * baseFontSize}rem;">${titleParts}</span>
                    ${item.subtitle ? `<span class="folder-subtitle" style="font-size: ${0.8 * baseFontSize}rem;">${item.subtitle}</span>` : ''}
                `;
            }
        }

        folderItem.appendChild(folderIcon);
        folderItem.appendChild(folderLabel);

        // Click handlers - on mobile, single click opens immediately
        // On desktop, single click selects, double click opens
        let touchMoved = false;
        let longPressTimer = null;
        let touchStartX, touchStartY, touchStartLeft, touchStartTop;
        let isBeingDragged = false;

        folderItem.addEventListener('touchstart', (e) => {
            touchMoved = false;
            isBeingDragged = false;
            const touch = e.touches[0];
            touchStartX = touch.clientX;
            touchStartY = touch.clientY;
            touchStartLeft = folderItem.offsetLeft;
            touchStartTop = folderItem.offsetTop;

            // If already in drag mode, can drag immediately
            if (isGlobalDragMode) {
                isBeingDragged = true;
                folderItem.classList.add('dragging');

                // Initialize sorting drag
                if (window.startMobileDrag) {
                    startMobileDrag(folderItem, touchStartX, touchStartY);
                }

                // Bring folder to top when starting drag
                maxZIndex += 10;
                folderItem.style.zIndex = maxZIndex;
            } else {
                // Start long press timer to enter global drag mode
                longPressTimer = setTimeout(() => {
                    enterGlobalDragMode();
                    // Bring folder to top when entering drag mode
                    maxZIndex += 10;
                    folderItem.style.zIndex = maxZIndex;
                }, GLOBAL_LONG_PRESS_DURATION);
            }
        }, { passive: true });

        folderItem.addEventListener('touchmove', (e) => {
            const touch = e.touches[0];
            const dx = touch.clientX - touchStartX;
            const dy = touch.clientY - touchStartY;

            // If moved before long press, cancel it
            if (!isGlobalDragMode && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) {
                clearTimeout(longPressTimer);
                touchMoved = true;
            }

            // If in drag mode and dragging this item, move it
            if (isGlobalDragMode && isBeingDragged) {
                e.preventDefault();

                // Use mobile sorting logic if available
                if (window.handleMobileDragMove && mobileGridState.isActive) {
                    handleMobileDragMove(folderItem, dx, dy, touch.clientX, touch.clientY);
                } else {
                    folderItem.style.left = (touchStartLeft + dx) + 'px';
                    folderItem.style.top = (touchStartTop + dy) + 'px';
                }
            }
        }, { passive: false });

        folderItem.addEventListener('touchend', (e) => {
            clearTimeout(longPressTimer);

            if (isBeingDragged) {
                isBeingDragged = false;
                folderItem.classList.remove('dragging');

                // End sorting drag
                if (window.endMobileDrag) {
                    endMobileDrag(folderItem);
                }

                // Save folder position after drag
                savePosition('desktop-icon', item.number, folderItem.offsetLeft, folderItem.offsetTop);
                return;
            }

            // If in drag mode but not dragging, do nothing (stay in drag mode)
            if (isGlobalDragMode) return;

            if (touchMoved) return; // Was a scroll, not a tap

            e.preventDefault();
            e.stopPropagation();

            // On touch: single tap opens directly
            folderItem.classList.add('selected');
            setTimeout(() => {
                openItem(item.number);
            }, 100);
        });

        folderItem.addEventListener('touchcancel', () => {
            clearTimeout(longPressTimer);
            isBeingDragged = false;
            folderItem.classList.remove('dragging');
            if (window.endMobileDrag) {
                endMobileDrag(folderItem);
            }
        });

        // Drag functionality - mouse for desktop
        let isDragging = false;
        let hasMoved = false;
        let startX, startY, startLeft, startTop;

        folderItem.addEventListener('mousedown', (e) => {
            if (e.target.classList.contains('folder-label') ||
                e.target.classList.contains('folder-number') ||
                e.target.classList.contains('folder-title') ||
                e.target.classList.contains('folder-subtitle')) {
                return;
            }

            isDragging = true;
            hasMoved = false;
            folderItem.classList.add('dragging');
            startX = e.clientX;
            startY = e.clientY;
            startLeft = folderItem.offsetLeft;
            startTop = folderItem.offsetTop;

            // Bring folder to top immediately on click
            maxZIndex += 10;
            folderItem.style.zIndex = maxZIndex;

            e.preventDefault();
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;

            const dx = e.clientX - startX;
            const dy = e.clientY - startY;

            // Only count as moved if dragged more than 5px
            if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
                hasMoved = true;
            }

            folderItem.style.left = (startLeft + dx) + 'px';
            folderItem.style.top = (startTop + dy) + 'px';
        });

        document.addEventListener('mouseup', () => {
            if (isDragging) {
                isDragging = false;
                folderItem.classList.remove('dragging');

                if (hasMoved) {
                    // Was a drag - save position
                    savePosition('desktop-icon', item.number, folderItem.offsetLeft, folderItem.offsetTop);
                } else {
                    // Was a click - open item
                    if (!isGlobalDragMode) {
                        folderItem.classList.add('selected');
                        openItem(item.number);
                    }
                }
                hasMoved = false;
            }
        });

        folderItem.addEventListener('click', (e) => {
            e.stopPropagation();
            // Click is handled in mouseup to distinguish from drag
        });

        container.appendChild(folderItem);
    });

    // Create views panel on main desktop
    createViewsPanel();

    // Create main description panel on desktop with calculated position
    createMainDescriptionPanel(mainDescPanelPosition);
}

// Select folder
function selectFolder(folderNumber) {
    document.querySelectorAll('.folder-item').forEach(item => {
        item.classList.remove('selected');
    });

    if (folderNumber !== null) {
        const folderItem = document.querySelector(`.folder-item[data-number="${folderNumber}"]`);
        if (folderItem) {
            folderItem.classList.add('selected');
            selectedFolderNumber = folderNumber;
        }
    } else {
        selectedFolderNumber = null;
    }
}

// Desktop click handler to deselect folders
const desktop = document.querySelector('.desktop');
const foldersContainer = document.getElementById('foldersContainer');

desktop.addEventListener('click', (e) => {
    // Only deselect if clicking on desktop background, not on a folder
    if (e.target === desktop || e.target === foldersContainer) {
        selectFolder(null);
    }
});

foldersContainer.addEventListener('click', (e) => {
    // Stop propagation for folder clicks
    if (e.target.closest('.folder-item')) {
        e.stopPropagation();
    }
});

// Close dropdown when clicking on blue background
document.addEventListener('click', (e) => {
    const issuePane = document.getElementById('issuePane');
    const viewButton = document.querySelector('.view-mode-button');
    const dropdown = document.querySelector('.view-options');

    // Close dropdown if clicking outside it
    if (dropdown && !dropdown.contains(e.target) && !viewButton.contains(e.target)) {
        dropdown.remove();
    }

    // Close pane if clicking on pane background (not on content)
    if (issuePane && issuePane.classList.contains('active')) {
        if (e.target === issuePane.querySelector('.pane-background')) {
            closeIssuePane();
        }
    }
});


// Open issue pane functionality

// Track desktop panels that should be preserved when navigating to issues
let desktopPanelsHidden = false;

function openIssuePane(issueNumber, skipHistoryPush = false) {
    currentIssueNumber = issueNumber;
    applyIssueTheme(issueNumber);

    const pane = document.getElementById('issuePane');
    const paneTitle = document.getElementById('paneTitle');
    const paneContent = document.getElementById('paneContent');

    const issue = items.find(i => i.number === issueNumber);
    if (!issue) return;

    // Hide any desktop panels (doc1, doc2, doc3 panels) but don't remove them
    // These will be shown again when returning to the desktop
    const desktopPanels = document.querySelectorAll('.file-panel[id^="panel-doc"]');
    desktopPanels.forEach(panel => {
        panel.dataset.hiddenForIssue = 'true';
        panel.style.display = 'none';
    });
    if (desktopPanels.length > 0) {
        desktopPanelsHidden = true;
    }

    // Hide the main description panel when entering an issue
    const mainDescPanel = document.querySelector('.main-description-panel');
    if (mainDescPanel) {
        mainDescPanel.style.display = 'none';
    }

    // Hide panels from other issues, show panels from this issue
    const allIssuePanels = document.querySelectorAll('.file-panel[id^="panel-issue"]');
    allIssuePanels.forEach(panel => {
        // Check if this panel belongs to the current issue
        if (panel.id.includes(`panel-issue${issueNumber}-`)) {
            panel.style.display = ''; // Show panels for this issue
        } else {
            panel.style.display = 'none'; // Hide panels from other issues
        }
    });

    // Set issue title in pane header (left side)
    // Format: "ISSUE N — TITLE" with clickable ASPEN prefix
    paneTitle.innerHTML = `
        <span class="pane-breadcrumb">
            <span class="pane-breadcrumb-item pane-breadcrumb-aspen" title="Return to Desktop">ASPEN</span>
            <span class="pane-breadcrumb-separator">›</span>
            <span class="pane-breadcrumb-item pane-breadcrumb-issue active">${getIssueLabel(issueNumber).toUpperCase()} [${issue.title.toUpperCase()}]</span>
        </span>
    `;

    // Add click handler for ASPEN breadcrumb to return to desktop (click + touch for mobile)
    const aspenBreadcrumb = paneTitle.querySelector('.pane-breadcrumb-aspen');
    if (aspenBreadcrumb) {
        const handleAspenClick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            closeIssuePane();
        };
        aspenBreadcrumb.addEventListener('click', handleAspenClick);
        aspenBreadcrumb.addEventListener('touchend', handleAspenClick);
    }

    // Update header view buttons to reflect current view mode
    if (typeof updateHeaderViewButtons === 'function') {
        updateHeaderViewButtons();
    }

    // Update URL hash for browser navigation (unless triggered by popstate)
    if (!skipHistoryPush) {
        history.pushState({ issue: issueNumber }, '', `#issue/${issueNumber}`);
    }

    // Clear previous content - use current view mode instead of hardcoded icons
    paneContent.innerHTML = `<div class="pane-folders-container mode-${currentViewMode}" id="paneFoldersContainer"></div>`;

    // Show pane first
    pane.classList.add('active');

    // Views panel already exists on desktop - don't recreate it

    // Wait for pane to render, then calculate positions and render everything together
    requestAnimationFrame(() => {
        const content = issueContents[issueNumber] || [];
        currentIssueItems = content; // Store for view mode switching
        const container = document.getElementById('paneFoldersContainer');
        const containerWidth = container.offsetWidth;
        const containerHeight = container.offsetHeight;

        // Calculate responsive scale factor (same as desktop)
        const baseWidth = 1920;
        const currentWidth = window.innerWidth;
        const isMobileView = isMobile();
        let scaleFactor = currentWidth / baseWidth;
        scaleFactor = Math.max(0.4, Math.min(scaleFactor, 1.2));

        if (currentWidth <= 768) {
            // Better scaling for mobile - smaller icons to fit compositions
            scaleFactor = Math.max(0.4, currentWidth / 1400);
        }
        if (currentWidth <= 480) {
            scaleFactor = Math.max(0.3, currentWidth / 1600);
        }

        // Generate positions for content folders
        // Use percentage-based padding - more padding on mobile to prevent edge cutoff
        const paddingLeft = containerWidth * (isMobileView ? 0.10 : 0.08);
        const paddingRight = containerWidth * (isMobileView ? 0.10 : 0.08);
        const paddingTop = containerHeight * (isMobileView ? 0.06 : 0.08);
        const paddingBottom = containerHeight * (isMobileView ? 0.12 : 0.15);
        const usableWidth = containerWidth - paddingLeft - paddingRight;
        const usableHeight = containerHeight - paddingTop - paddingBottom;

        // Issue-specific layout RULES - each issue has a unique composition method
        // type: determines the compositional framework for randomization
        // sizeMode: 'uniform-small' | 'uniform-medium' | 'uniform-large' | 'varied' | 'extreme-varied'
        // sizeScale: multiplier for base size (default 1.0)
        // sizeVariation: how much sizes can vary (0 = none, 1 = full range)
        const layoutRules = {
            1: { type: 'grid', sizeMode: 'uniform-small', sizeScale: 1.0 },  // Groundbreakers - neat uniform icons
            2: { type: 'perimeter', minDistanceFactor: 1.0, sizeMode: 'uniform-medium', sizeScale: 1.0 },  // White Box - gallery, uniform
            3: { type: 'explosion', minDistanceFactor: 0.3, sizeMode: 'extreme-varied', sizeScale: 1.2 },  // Pop Art - wild size differences
            4: { type: 'diagonal', minDistanceFactor: 0.8, sizeMode: 'varied', sizeScale: 1.1 },  // McLuhan - moderate variety
            5: { type: 'strict-grid', minDistanceFactor: 2.0, sizeMode: 'minimal', sizeScale: 0.5 },  // Minimalism - tiny uniform grid
            6: { type: 'arc', minDistanceFactor: 0.6, sizeMode: 'varied', sizeScale: 1.1 },  // Performance - theatrical variety
            7: { type: 'rows', minDistanceFactor: 0.9, sizeMode: 'uniform-medium', sizeScale: 1.0 },  // British - orderly uniform
            8: { type: 'scattered', minDistanceFactor: 0.4, sizeMode: 'varied', sizeScale: 1.0 },  // Conceptual - document variety
            9: { type: 'spiral', minDistanceFactor: 0.5, sizeMode: 'extreme-varied', sizeScale: 1.2 },  // Psychedelic - organic wild sizes
            10: { type: 'asymmetric', minDistanceFactor: 1.0, sizeMode: 'uniform-medium', sizeScale: 1.0 }  // Japanese - harmonious uniform
        };

        const rules = layoutRules[issueNumber] || { type: 'random', minDistanceFactor: 0.8, sizeMode: 'varied', sizeScale: 1.0 };

        // Calculate item size based on rules
        function calculateItemSize(baseSize, rules) {
            // On mobile, use uniform sizes for clean grid layout
            if (isMobileView) {
                const screenWidth = window.innerWidth;
                // Issue 5 (Minimalism) - smaller icons for compact display
                if (issueNumber === 5) {
                    const mobileIconSize = Math.min(38, (screenWidth - 40) / 6);
                    return mobileIconSize;
                }
                // Other issues - smaller mobile size for better fit
                const mobileIconSize = Math.min(65, (screenWidth - 60) / 4);
                return mobileIconSize;
            }

            const scale = rules.sizeScale || 1.0;
            const mode = rules.sizeMode || 'varied';

            switch (mode) {
                case 'minimal':
                    // Very small, museum-label sized icons for minimalism
                    return 55 * scale * scaleFactor;
                case 'uniform-small':
                    return 100 * scale * scaleFactor;
                case 'uniform-medium':
                    return 130 * scale * scaleFactor;
                case 'uniform-large':
                    return 170 * scale * scaleFactor;
                case 'extreme-varied':
                    // Some very small, some very large - dramatic contrast
                    const extremeRandom = Math.random();
                    if (extremeRandom < 0.25) return (70 + Math.random() * 40) * scale * scaleFactor;   // Small
                    if (extremeRandom > 0.75) return (200 + Math.random() * 80) * scale * scaleFactor;  // Large
                    return (120 + Math.random() * 50) * scale * scaleFactor; // Medium
                case 'varied':
                default:
                    // Moderate variation around the base size
                    return (baseSize * (0.8 + Math.random() * 0.5)) * scale * scaleFactor;
            }
        }

        // Shuffle array using Fisher-Yates algorithm
        function shuffleArray(array) {
            const shuffled = [...array];
            for (let i = shuffled.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
            }
            return shuffled;
        }

        // Generate positions based on layout type
        function generatePositions(items, rules) {
            const positions = new Array(items.length);
            const numItems = items.length;
            const centerX = paddingLeft + usableWidth / 2;
            const centerY = paddingTop + usableHeight / 2;

            // On mobile, always use a clean grid layout
            if (isMobileView) {
                const cols = 3;
                const rows = Math.ceil(numItems / cols);
                const cellW = usableWidth / cols;
                // Issue 5 (Minimalism) - fixed row height for compact layout
                // Other issues - distribute evenly
                const cellH = (issueNumber === 5) ? 75 : (usableHeight / rows);

                for (let i = 0; i < numItems; i++) {
                    const col = i % cols;
                    const row = Math.floor(i / cols);
                    // Items placed in order (Item 1 top-left, etc.)
                    positions[i] = {
                        x: paddingLeft + (col + 0.5) * cellW,
                        y: paddingTop + (row + 0.5) * cellH
                    };
                }
                return positions;
            }

            // Create shuffled indices so items are randomly assigned to composition slots
            const shuffledIndices = shuffleArray([...Array(numItems).keys()]);

            if (rules.type === 'strict-grid') {
                // Strict ordered grid - items in numerical order, small and precise
                // Perfect for minimalism - mathematical, systematic, no randomness
                const cols = Math.ceil(Math.sqrt(numItems));
                const rows = Math.ceil(numItems / cols);

                // Calculate cell size with extra spacing for minimalist white space
                const cellW = usableWidth / (cols + 1);  // Extra column of whitespace
                const cellH = usableHeight / (rows + 0.5);  // Extra row of whitespace

                // Offset to center the grid with margins
                const offsetX = cellW * 0.5;
                const offsetY = cellH * 0.25;

                for (let i = 0; i < numItems; i++) {
                    const col = i % cols;
                    const row = Math.floor(i / cols);
                    // Items in strict numerical order (no shuffle)
                    positions[i] = {
                        x: paddingLeft + offsetX + (col + 0.5) * cellW,
                        y: paddingTop + offsetY + (row + 0.5) * cellH
                    };
                }
            } else if (rules.type === 'grid') {
                // Fixed neat grid (like iPhone) - shuffle which item goes in which cell
                const cols = Math.ceil(Math.sqrt(numItems * 1.2));
                const rows = Math.ceil(numItems / cols);
                const cellW = usableWidth / cols;
                const cellH = usableHeight / rows;

                for (let i = 0; i < numItems; i++) {
                    const col = i % cols;
                    const row = Math.floor(i / cols);
                    // Use shuffled index to place items randomly in grid cells
                    positions[shuffledIndices[i]] = {
                        x: paddingLeft + (col + 0.5) * cellW,
                        y: paddingTop + (row + 0.5) * cellH
                    };
                }
            } else if (rules.type === 'perimeter') {
                // Gallery walls - items distributed along the edges
                const perimeterLength = 2 * usableWidth + 2 * usableHeight;
                const spacing = perimeterLength / numItems;

                for (let i = 0; i < numItems; i++) {
                    let dist = (i * spacing) + (Math.random() - 0.5) * spacing * 0.4;
                    dist = dist % perimeterLength;

                    let x, y;
                    if (dist < usableWidth) {
                        // Top edge
                        x = paddingLeft + dist + (Math.random() - 0.5) * 30;
                        y = paddingTop + Math.random() * usableHeight * 0.15;
                    } else if (dist < usableWidth + usableHeight) {
                        // Right edge
                        x = paddingLeft + usableWidth - Math.random() * usableWidth * 0.15;
                        y = paddingTop + (dist - usableWidth) + (Math.random() - 0.5) * 30;
                    } else if (dist < 2 * usableWidth + usableHeight) {
                        // Bottom edge
                        x = paddingLeft + usableWidth - (dist - usableWidth - usableHeight) + (Math.random() - 0.5) * 30;
                        y = paddingTop + usableHeight - Math.random() * usableHeight * 0.15;
                    } else {
                        // Left edge
                        x = paddingLeft + Math.random() * usableWidth * 0.15;
                        y = paddingTop + usableHeight - (dist - 2 * usableWidth - usableHeight) + (Math.random() - 0.5) * 30;
                    }
                    positions[shuffledIndices[i]] = { x, y };
                }
            } else if (rules.type === 'explosion') {
                // Burst from center - items radiate outward with random angles
                for (let i = 0; i < numItems; i++) {
                    const angle = (i / numItems) * Math.PI * 2 + (Math.random() - 0.5) * 0.8;
                    const minRadius = Math.min(usableWidth, usableHeight) * 0.15;
                    const maxRadius = Math.min(usableWidth, usableHeight) * 0.45;
                    const radius = minRadius + Math.random() * (maxRadius - minRadius);

                    positions[shuffledIndices[i]] = {
                        x: centerX + Math.cos(angle) * radius * (usableWidth / usableHeight),
                        y: centerY + Math.sin(angle) * radius
                    };
                }
            } else if (rules.type === 'diagonal') {
                // Diagonal cascade - items flow from top-left to bottom-right
                for (let i = 0; i < numItems; i++) {
                    const progress = i / (numItems - 1 || 1);
                    const baseX = paddingLeft + progress * usableWidth;
                    const baseY = paddingTop + progress * usableHeight;

                    // Add perpendicular offset for variation
                    const perpOffset = (Math.random() - 0.5) * usableWidth * 0.25;
                    const angle = Math.atan2(usableHeight, usableWidth) + Math.PI / 2;

                    positions[shuffledIndices[i]] = {
                        x: baseX + Math.cos(angle) * perpOffset,
                        y: baseY + Math.sin(angle) * perpOffset
                    };
                }
            } else if (rules.type === 'corners') {
                // Sparse corners - items gravitate toward corners with lots of space
                const corners = [
                    { x: paddingLeft + usableWidth * 0.15, y: paddingTop + usableHeight * 0.15 },
                    { x: paddingLeft + usableWidth * 0.85, y: paddingTop + usableHeight * 0.15 },
                    { x: paddingLeft + usableWidth * 0.15, y: paddingTop + usableHeight * 0.85 },
                    { x: paddingLeft + usableWidth * 0.85, y: paddingTop + usableHeight * 0.85 }
                ];

                for (let i = 0; i < numItems; i++) {
                    const corner = corners[i % 4];
                    const spread = Math.min(usableWidth, usableHeight) * 0.2;

                    positions[shuffledIndices[i]] = {
                        x: corner.x + (Math.random() - 0.5) * spread,
                        y: corner.y + (Math.random() - 0.5) * spread
                    };
                }
            } else if (rules.type === 'arc') {
                // Stage arrangement - horizontal spread with depth rows (like performers on stage)
                const numRows = Math.min(3, Math.ceil(numItems / 4));
                const rowSpacing = usableHeight / (numRows + 1);

                for (let i = 0; i < numItems; i++) {
                    const row = i % numRows;
                    const itemsInRow = Math.ceil(numItems / numRows);
                    const colInRow = Math.floor(i / numRows);
                    const colSpacing = usableWidth / (itemsInRow + 1);

                    // Stagger rows - back rows offset horizontally
                    const rowOffset = (row % 2 === 1) ? colSpacing * 0.5 : 0;

                    positions[shuffledIndices[i]] = {
                        x: paddingLeft + colSpacing * (colInRow + 1) + rowOffset + (Math.random() - 0.5) * colSpacing * 0.3,
                        y: paddingTop + rowSpacing * (row + 1) + (Math.random() - 0.5) * rowSpacing * 0.2
                    };
                }
            } else if (rules.type === 'rows') {
                // Horizontal rows with slight randomness
                const numRows = Math.ceil(Math.sqrt(numItems * 0.6));
                const itemsPerRow = Math.ceil(numItems / numRows);
                const rowHeight = usableHeight / numRows;

                for (let i = 0; i < numItems; i++) {
                    const row = Math.floor(i / itemsPerRow);
                    const col = i % itemsPerRow;
                    const itemsInThisRow = Math.min(itemsPerRow, numItems - row * itemsPerRow);
                    const colWidth = usableWidth / itemsInThisRow;

                    positions[shuffledIndices[i]] = {
                        x: paddingLeft + (col + 0.5) * colWidth + (Math.random() - 0.5) * colWidth * 0.3,
                        y: paddingTop + (row + 0.5) * rowHeight + (Math.random() - 0.5) * rowHeight * 0.25
                    };
                }
            } else if (rules.type === 'scattered') {
                // Papers on desk - clustered groups with overlaps allowed
                const numClusters = Math.ceil(numItems / 3);
                const clusterCenters = [];

                // Generate cluster centers
                for (let c = 0; c < numClusters; c++) {
                    clusterCenters.push({
                        x: paddingLeft + usableWidth * 0.2 + Math.random() * usableWidth * 0.6,
                        y: paddingTop + usableHeight * 0.2 + Math.random() * usableHeight * 0.6
                    });
                }

                for (let i = 0; i < numItems; i++) {
                    const cluster = clusterCenters[i % numClusters];
                    const spread = Math.min(usableWidth, usableHeight) * 0.15;

                    positions[shuffledIndices[i]] = {
                        x: cluster.x + (Math.random() - 0.5) * spread * 2,
                        y: cluster.y + (Math.random() - 0.5) * spread * 2
                    };
                }
            } else if (rules.type === 'spiral') {
                // Organic spiral outward from center
                const maxRadius = Math.min(usableWidth, usableHeight) * 0.45;
                const spiralTurns = 1.5;

                for (let i = 0; i < numItems; i++) {
                    const progress = i / numItems;
                    const angle = progress * Math.PI * 2 * spiralTurns + Math.random() * 0.5;
                    const radius = progress * maxRadius + Math.random() * maxRadius * 0.15;

                    positions[shuffledIndices[i]] = {
                        x: centerX + Math.cos(angle) * radius * (usableWidth / usableHeight) * 0.9,
                        y: centerY + Math.sin(angle) * radius
                    };
                }
            } else if (rules.type === 'asymmetric') {
                // Zen asymmetric balance - weighted to one side
                const weightedSide = Math.random() < 0.5 ? 'left' : 'right';
                const primaryZone = weightedSide === 'left' ? 0.65 : 0.35;

                for (let i = 0; i < numItems; i++) {
                    let x, y;
                    if (i < numItems * 0.7) {
                        // 70% of items in the weighted zone
                        if (weightedSide === 'left') {
                            x = paddingLeft + Math.random() * usableWidth * primaryZone;
                        } else {
                            x = paddingLeft + usableWidth * (1 - primaryZone) + Math.random() * usableWidth * primaryZone;
                        }
                    } else {
                        // 30% of items as counterbalance on opposite side
                        if (weightedSide === 'left') {
                            x = paddingLeft + usableWidth * 0.7 + Math.random() * usableWidth * 0.3;
                        } else {
                            x = paddingLeft + Math.random() * usableWidth * 0.3;
                        }
                    }
                    y = paddingTop + Math.random() * usableHeight;
                    positions[shuffledIndices[i]] = { x, y };
                }
            } else {
                // Fallback: random positions with spacing rules
                const placedItems = [];
                const maxAttempts = 80;

                for (let i = 0; i < numItems; i++) {
                    const item = items[i];
                    const itemSize = (item.size || 100) * scaleFactor;

                    let bestPos = null;
                    let bestScore = -Infinity;

                    for (let attempt = 0; attempt < maxAttempts; attempt++) {
                        const x = paddingLeft + Math.random() * usableWidth;
                        const y = paddingTop + Math.random() * usableHeight;

                        let minDist = Infinity;
                        let tooClose = false;

                        for (const placed of placedItems) {
                            const dx = x - placed.x;
                            const dy = y - placed.y;
                            const dist = Math.sqrt(dx * dx + dy * dy);

                            const avgSize = (itemSize + placed.size) / 2;
                            const requiredDist = avgSize * rules.minDistanceFactor;

                            if (dist < requiredDist * 0.5) {
                                tooClose = true;
                                break;
                            }
                            minDist = Math.min(minDist, dist);
                        }

                        if (tooClose) continue;

                        const score = minDist + Math.random() * 50;
                        if (score > bestScore) {
                            bestScore = score;
                            bestPos = { x, y };
                        }
                    }

                    if (!bestPos) {
                        bestPos = {
                            x: paddingLeft + Math.random() * usableWidth,
                            y: paddingTop + Math.random() * usableHeight
                        };
                    }

                    positions.push(bestPos);
                    placedItems.push({ x: bestPos.x, y: bestPos.y, size: itemSize });
                }
            }

            // Apply collision avoidance pass for non-grid layouts
            if (rules.type !== 'grid' && rules.minDistanceFactor) {
                return applyCollisionAvoidance(positions, items, rules.minDistanceFactor);
            }

            return positions;
        }

        // Collision avoidance - nudge overlapping items apart
        // On mobile, apply multiple passes with stronger separation
        function applyCollisionAvoidance(positions, items, minDistanceFactor) {
            const n = positions.length;
            // More passes on mobile for better separation
            const passes = isMobileView ? 3 : 1;
            // Stronger separation factor on mobile
            const mobileFactor = isMobileView ? 1.5 : 1.0;

            for (let pass = 0; pass < passes; pass++) {
                for (let i = 0; i < n; i++) {
                    const itemSize = (items[i].size || 100) * scaleFactor;
                    for (let j = i + 1; j < n; j++) {
                        const otherSize = (items[j].size || 100) * scaleFactor;
                        const dx = positions[j].x - positions[i].x;
                        const dy = positions[j].y - positions[i].y;
                        const distSq = dx * dx + dy * dy;
                        const avgSize = (itemSize + otherSize) / 2;
                        const minDist = avgSize * minDistanceFactor * 0.6 * mobileFactor;

                        if (distSq < minDist * minDist && distSq > 0) {
                            const dist = Math.sqrt(distSq);
                            const overlap = (minDist - dist) / 2;
                            const nx = dx / dist;
                            const ny = dy / dist;

                            positions[i].x -= nx * overlap * 0.5;
                            positions[i].y -= ny * overlap * 0.5;
                            positions[j].x += nx * overlap * 0.5;
                            positions[j].y += ny * overlap * 0.5;
                        }
                    }
                }
            }
            return positions;
        }

        // Pre-calculate sizes for all items based on rules (so they're consistent)
        const itemSizes = content.map((item) => {
            const baseSize = item.size || 100;
            return calculateItemSize(baseSize, rules);
        });

        const positions = generatePositions(content, rules);

        // Pre-calculate icon bounds for description panel positioning
        const iconBounds = content.map((item, i) => {
            const size = itemSizes[i];
            const aspectRatio = item.aspectRatio || 1;
            const iconWidth = size;
            const iconHeight = size * aspectRatio;

            let left = positions[i].x - iconWidth / 2;
            let top = positions[i].y - iconHeight / 2;

            // Keep within bounds (same logic as below)
            left = Math.max(paddingLeft, Math.min(containerWidth - iconWidth - paddingRight, left));
            top = Math.max(paddingTop, Math.min(containerHeight - iconHeight - paddingBottom, top));

            return {
                left: left,
                top: top,
                width: iconWidth,
                height: iconHeight
            };
        });

        // Calculate optimal position for the description panel
        // Use window dimensions for the floating panel container
        const windowWidth = window.innerWidth;
        const windowHeight = window.innerHeight;
        const descPanelPosition = calculateDescriptionPanelPosition(
            iconBounds,
            windowWidth,
            windowHeight,
            480, // panel width
            200  // estimated panel height
        );

        // Create the issue description panel with the calculated position
        createIssueDescriptionPanel(issueNumber, descPanelPosition);

        content.forEach((item, i) => {
            const folderItem = document.createElement('div');

            // Check if this item is restricted (non-clickable)
            const isRestricted = typeof isItemRestricted === 'function' && isItemRestricted(issueNumber, item.number);

            // Don't add clickable or hover classes for restricted items
            if (isRestricted) {
                folderItem.className = 'folder-item non-clickable';
            } else {
                folderItem.className = `folder-item clickable issue-${issueNumber}-hover`;
            }

            folderItem.dataset.number = item.number;
            folderItem.dataset.issue = issueNumber;
            folderItem.dataset.index = i;
            folderItem.dataset.imageUrl = item.imageUrl;

            // Use pre-calculated size from rules
            const size = itemSizes[i];
            const aspectRatio = item.aspectRatio || 1;
            const iconWidth = size;
            const iconHeight = size * aspectRatio;

            // Get position from layout
            let left = positions[i].x - iconWidth / 2;
            // On mobile, align icons by top edge so rows are even
            // On desktop, center vertically for artistic layouts
            let top = isMobileView
                ? positions[i].y - size / 2  // Align by top using uniform size
                : positions[i].y - iconHeight / 2;  // Center by actual height

            // Keep within bounds (respect padding on all sides)
            left = Math.max(paddingLeft, Math.min(containerWidth - iconWidth - paddingRight, left));
            top = Math.max(paddingTop, Math.min(containerHeight - iconHeight - paddingBottom, top));

            folderItem.style.cssText = `
                left: ${left}px;
                top: ${top}px;
                --folder-index: ${i};
            `;
            folderItem.dataset.originalLeft = left;
            folderItem.dataset.originalTop = top;

            const folderIcon = document.createElement('div');
            folderIcon.className = 'folder-icon';

            // Check if this item has files and determine content type
            const itemKey = `${issueNumber}-${item.number}`;
            const files = itemFiles[itemKey];
            let itemContentType = null;

            // Check for explicit iconType in item definition (e.g., form icons without content)
            if (item.iconType) {
                itemContentType = item.iconType;
            }
            // Detect content type from files
            // Skip coloring-book-panel and artwork-panel items - they should use the item's imageUrl instead of an icon
            else if (files && files.length > 0 && !(files[0].panelType && (files[0].panelType.includes('coloring-book') || files[0].panelType.includes('artwork')))) {
                const firstFile = files[0];
                if (firstFile.panelType) {
                    if (firstFile.panelType.includes('audio')) itemContentType = 'audio';
                    else if (firstFile.panelType.includes('video')) itemContentType = 'video';
                    else if (firstFile.panelType.includes('long-form')) itemContentType = 'form';
                    else if (firstFile.panelType.includes('letterprint')) itemContentType = 'letterprint';
                    else if (firstFile.panelType.includes('image')) itemContentType = 'image';
                }
                if (!itemContentType && firstFile.type) {
                    if (firstFile.type === 'audio') itemContentType = 'audio';
                    else if (firstFile.type === 'video') itemContentType = 'video';
                    else if (firstFile.type === 'ticket') itemContentType = 'ticket';
                    // 'text' type items show cover images, not file icons
                    else if (firstFile.type === 'image') itemContentType = 'image';
                }
            }

            // Mark items with no content as non-clickable
            if (item.noContent) {
                folderItem.classList.add('no-content');
                folderItem.style.cursor = 'default';
            }

            // Apply cursor styling for restricted items (keep pointer-events for dragging)
            if (isRestricted) {
                folderItem.style.cursor = 'default';
            }

            // For document files - all are text files, use text/info icon
            if (item.number === 'doc1' || item.number === 'doc2' || item.number === 'doc3') {
                // All about files are text files - use info/text icon
                folderItem.dataset.iconType = 'info';

                folderIcon.style.cssText = `
                    width: ${iconWidth}px;
                    height: ${iconHeight}px;
                    background: transparent;
                    border: none;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                `;
            } else if (itemContentType) {
                // Show file-type icon instead of cover image for items with specific content types
                folderItem.dataset.contentType = itemContentType;
                folderItem.classList.add(`content-type-${itemContentType}`);

                // Create file-icon-wrapper for CSS-based icons
                const iconWrapper = document.createElement('div');
                iconWrapper.className = 'file-icon-wrapper';
                iconWrapper.style.cssText = `
                    width: ${iconWidth}px;
                    height: ${iconHeight}px;
                `;

                folderIcon.style.cssText = `
                    width: ${iconWidth}px;
                    height: ${iconHeight}px;
                    background: transparent;
                    border: none;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                `;

                folderIcon.appendChild(iconWrapper);

                // Add file-item class to folder-item for CSS styling
                folderItem.classList.add('file-item', itemContentType);
                // Add data attribute for CSS targeting
                folderItem.dataset.iconType = itemContentType;
                // Add item-specific class for different background images per item
                folderItem.classList.add(`item-${item.number}`);
            } else {
                folderIcon.style.cssText = `
                    width: ${iconWidth}px;
                    height: ${iconHeight}px;
                    background-image: url('${item.imageUrl}');
                    background-color: #666;
                `;

                // Add image preloading
                const img = new Image();
                img.onload = () => {
                    folderIcon.style.backgroundImage = `url('${item.imageUrl}')`;
                };
                img.onerror = () => {
                    folderIcon.style.backgroundColor = '#999';
                    folderIcon.innerHTML = '<div style="color: #FAFAFA; font-size: 24px; font-weight: bold;">?</div>';
                };
                img.src = item.imageUrl;
            }

            // Check if this item has forms - if so, make border dashed
            if (files && !itemContentType) {
                // Item has files/forms - apply dashed border
                folderIcon.style.borderStyle = 'dashed';
                folderIcon.style.borderWidth = '3px';
                folderItem.classList.add('has-form');
            }

            const folderLabel = document.createElement('div');
            folderLabel.className = 'folder-label';
            // Only set inline top position on desktop - mobile uses CSS flexbox
            if (!isMobileView) {
                folderLabel.style.top = `${iconHeight + 12}px`;
            }

            // Calculate responsive font sizes (same as desktop)
            const baseFontSize = scaleFactor;

            // For documents, show title below (like issues)
            if (item.number === 'doc1' || item.number === 'doc2' || item.number === 'doc3') {
                const titleParts = item.title.split('<br>').map(part => `<span>${part}</span>`).join('<br>');
                folderLabel.innerHTML = `
                    <span class="folder-title" style="font-size: ${0.8 * baseFontSize}rem;">${titleParts}</span>
                `;
            } else {
                // On mobile, show only "Item X" - on desktop show full label
                if (isMobile()) {
                    folderLabel.innerHTML = `
                        <span class="folder-number" style="font-size: ${0.8 * baseFontSize}rem;">Item ${item.number}</span>
                    `;
                } else {
                    // Wrap each part between <br> tags in a span to prevent unwanted line breaks
                    const titleParts = item.title.split('<br>').map(part => `<span>${part}</span>`).join('<br>');

                    folderLabel.innerHTML = `
                        <span class="folder-number" style="font-size: ${0.65 * baseFontSize}rem;">ITEM ${item.number}</span>
                        <span class="folder-title" style="font-size: ${0.8 * baseFontSize}rem;">${titleParts}</span>
                        ${item.subtitle ? `<span class="folder-subtitle" style="font-size: ${0.65 * baseFontSize}rem;">${item.subtitle}</span>` : ''}
                    `;
                }
            }

            folderItem.appendChild(folderIcon);
            folderItem.appendChild(folderLabel);

            // Add staggered animation delay
            folderItem.style.animationDelay = `${i * 0.05}s`;

            // Touch handlers for mobile with long-press drag support
            let paneTouchMoved = false;
            let longPressTimer = null;
            let isBeingDragged = false;
            let touchStartX, touchStartY, touchStartLeft, touchStartTop;

            folderItem.addEventListener('touchstart', (e) => {
                paneTouchMoved = false;
                isBeingDragged = false;
                const touch = e.touches[0];
                touchStartX = touch.clientX;
                touchStartY = touch.clientY;
                touchStartLeft = folderItem.offsetLeft;
                touchStartTop = folderItem.offsetTop;

                // If already in drag mode, can drag immediately
                if (isGlobalDragMode) {
                    isBeingDragged = true;
                    folderItem.classList.add('dragging');

                    // Initialize sorting drag
                    if (window.startMobileDrag) {
                        startMobileDrag(folderItem, touchStartX, touchStartY);
                    }

                    // Bring folder to top when starting drag
                    maxZIndex += 10;
                    folderItem.style.zIndex = maxZIndex;
                } else {
                    // Start long press timer to enter global drag mode
                    longPressTimer = setTimeout(() => {
                        enterGlobalDragMode();
                        // Bring folder to top when entering drag mode
                        maxZIndex += 10;
                        folderItem.style.zIndex = maxZIndex;
                    }, GLOBAL_LONG_PRESS_DURATION);
                }
            }, { passive: true });

            folderItem.addEventListener('touchmove', (e) => {
                const touch = e.touches[0];
                const dx = touch.clientX - touchStartX;
                const dy = touch.clientY - touchStartY;

                // If moved before long press, cancel it
                if (!isGlobalDragMode && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) {
                    clearTimeout(longPressTimer);
                    paneTouchMoved = true;
                }

                // If in drag mode and dragging this item, move it
                if (isGlobalDragMode && isBeingDragged) {
                    e.preventDefault();

                    // Use mobile sorting logic if available
                    if (window.handleMobileDragMove && mobileGridState.isActive) {
                        handleMobileDragMove(folderItem, dx, dy, touch.clientX, touch.clientY);
                    } else {
                        // Fallback
                        folderItem.style.left = (touchStartLeft + dx) + 'px';
                        folderItem.style.top = (touchStartTop + dy) + 'px';
                    }
                }
            }, { passive: false });

            folderItem.addEventListener('touchend', (e) => {
                clearTimeout(longPressTimer);

                if (isBeingDragged) {
                    isBeingDragged = false;
                    folderItem.classList.remove('dragging');

                    if (window.endMobileDrag) {
                        endMobileDrag(folderItem);
                    }

                    // Save position for this issue
                    savePosition(`issue-${currentIssueNumber}-icon`, item.number, folderItem.offsetLeft, folderItem.offsetTop);
                    return;
                }

                if (isGlobalDragMode) return;

                if (paneTouchMoved) return;

                e.preventDefault();
                e.stopPropagation();

                const itemNumber = item.number;
                const key = `${currentIssueNumber}-${itemNumber}`;

                folderItem.classList.add('selected');
                if (itemFiles[key]) {
                    setTimeout(() => {
                        openAllFilePanes(itemNumber);
                    }, 100);
                }
            });

            folderItem.addEventListener('touchcancel', () => {
                clearTimeout(longPressTimer);
                isBeingDragged = false;
                folderItem.classList.remove('dragging');
                if (window.endMobileDrag) {
                    endMobileDrag(folderItem);
                }
            });

            // Add drag functionality (only in icons mode, disabled on mobile)
            let isDragging = false;
            let dragStarted = false;
            let wasDragged = false; // Flag to prevent click after drag
            let startX, startY, startLeft, startTop;
            const DRAG_THRESHOLD = 5; // pixels to move before starting drag

            // Add click handler - single click opens (if not dragging)
            folderItem.addEventListener('click', (e) => {
                e.stopPropagation();
                // Skip interaction for items with no content
                if (folderItem.classList.contains('no-content')) return;

                // If we just finished dragging, don't open
                if (wasDragged) return;

                const itemNumber = item.number;
                const key = `${currentIssueNumber}-${itemNumber}`;

                // Single click always opens (mobile or desktop)
                folderItem.classList.add('selected');
                if (itemFiles[key]) {
                    setTimeout(() => {
                        openAllFilePanes(itemNumber);
                    }, 150);
                }
            });

            folderItem.addEventListener('mousedown', (e) => {
                // Disable drag on mobile
                if (isMobile() || isTouchDevice) return;
                if (currentViewMode !== 'icons') return; // Only drag in icons mode

                if (e.target.classList.contains('folder-label') ||
                    e.target.classList.contains('folder-number') ||
                    e.target.classList.contains('folder-title') ||
                    e.target.classList.contains('folder-subtitle')) {
                    return;
                }

                // Don't start dragging yet - just record start position
                dragStarted = false;
                startX = e.clientX;
                startY = e.clientY;
                startLeft = folderItem.offsetLeft;
                startTop = folderItem.offsetTop;
                isDragging = true;

                // Bring folder to top immediately on click
                maxZIndex += 10;
                folderItem.style.zIndex = maxZIndex;
            });

            document.addEventListener('mousemove', (e) => {
                if (!isDragging || isMobile() || isTouchDevice) return;

                const dx = e.clientX - startX;
                const dy = e.clientY - startY;
                const distance = Math.sqrt(dx * dx + dy * dy);

                // Only start actual dragging if moved beyond threshold
                if (!dragStarted && distance < DRAG_THRESHOLD) return;

                if (!dragStarted) {
                    dragStarted = true;
                    folderItem.classList.add('dragging');
                }

                folderItem.style.left = (startLeft + dx) + 'px';
                folderItem.style.top = (startTop + dy) + 'px';
            });

            document.addEventListener('mouseup', () => {
                if (isDragging) {
                    // Set wasDragged if actual dragging occurred (moved beyond threshold)
                    if (dragStarted) {
                        wasDragged = true;
                        // Clear the flag after a brief delay (after click event fires)
                        setTimeout(() => { wasDragged = false; }, 50);
                    }
                    isDragging = false;
                    dragStarted = false;
                    folderItem.classList.remove('dragging');
                    // Save position for this issue
                    savePosition(`issue-${currentIssueNumber}-icon`, item.number, folderItem.offsetLeft, folderItem.offsetTop);
                }
            });

            container.appendChild(folderItem);
        });

        // Apply any saved positions for this issue's icons
        if (typeof applySavedIssuePositions === 'function') {
            applySavedIssuePositions(issueNumber);
        }

        // If we're in a view mode other than icons, apply that view mode
        // This ensures switching issues in column/list/gallery view works correctly
        if (currentViewMode && currentViewMode !== 'icons') {
            // Use a small delay to ensure DOM is ready
            setTimeout(() => {
                switchViewMode(currentViewMode);
            }, 50);
        }
    });
}


// View modes: icons, list, columns, gallery

// Select folder in pane
let selectedPaneFolderNumber = null;
function selectPaneFolder(folderNumber) {
    document.querySelectorAll('.pane-content .folder-item').forEach(item => {
        item.classList.remove('selected');
    });

    if (folderNumber !== null) {
        const folderItem = document.querySelector(`.pane-content .folder-item[data-number="${folderNumber}"]`);
        if (folderItem) {
            folderItem.classList.add('selected');
            selectedPaneFolderNumber = folderNumber;
        }
    } else {
        selectedPaneFolderNumber = null;
    }
}

// Click on pane content to deselect AND close dropdown
document.addEventListener('click', (e) => {
    const pane = document.getElementById('issuePane');
    const paneContent = document.getElementById('paneContent');
    const paneWindow = document.querySelector('.pane-window');
    const viewContainer = document.querySelector('.view-mode-container');
    const viewDropdown = document.getElementById('viewDropdown');

    // Check if we're in the active pane
    if (!pane || !pane.classList.contains('active')) return;

    // Check if click is on the pane window but not on specific elements
    if (paneWindow && paneWindow.contains(e.target)) {
        // Check if click is on folder
        const clickedFolder = e.target.closest('.folder-item');

        // Check if click is on view button/dropdown
        const clickedView = viewContainer && viewContainer.contains(e.target);

        // If clicked on blue background (paneContent/paneWindow but not folder or view)
        if (!clickedFolder && !clickedView && paneContent && paneContent.contains(e.target)) {
            // Deselect all folders
            selectPaneFolder(null);

            // Close dropdown if open
            if (viewDropdown && viewDropdown.classList.contains('active')) {
                viewDropdown.classList.remove('active');
            }
        }
    }
});

// Also add direct handler to pane-folders-container for icon mode
document.addEventListener('click', function (e) {
    const pane = document.getElementById('issuePane');
    if (!pane || !pane.classList.contains('active')) return;

    const paneFoldersContainer = document.getElementById('paneFoldersContainer');
    if (!paneFoldersContainer) return;

    // Check if clicking directly on the container background (not on a folder)
    if (e.target === paneFoldersContainer) {
        selectPaneFolder(null);
    }
});

// View mode management
let currentViewMode = 'icons';

// Manual function removed-no longer needed without dropdown

function setViewModeManual(mode) {
    switchViewMode(mode);

    // Update active state on icon buttons
    const viewButtons = document.querySelectorAll('.view-icon-btn');
    viewButtons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.mode === mode) {
            btn.classList.add('active');
        }
    });
}

// Dropdown event listeners removed-no longer needed with icon buttons

function switchViewMode(mode) {
    // Check if we are in item deep-dive view
    const paneContent = document.getElementById('paneContent');
    if (paneContent && paneContent.classList.contains('item-view-active')) {
        // Exit item view first (which re-renders the issue pane)
        // We set the NEW mode first so openIssuePane renders correctly
        currentViewMode = mode;
        if (window.exitItemView) {
            exitItemView();
            // exitItemView calls openIssuePane, which will render using currentViewMode
            // Update UI buttons below
        }
    }

    currentViewMode = mode;

    // Update view button icon
    updateViewIcon(mode);

    // Update active state on header view buttons
    if (typeof updateHeaderViewButtons === 'function') {
        updateHeaderViewButtons();
    }

    // Check if limits of issue or on main desktop
    const issuePane = document.getElementById('issuePane');
    const isIssuePaneActive = issuePane && issuePane.classList.contains('active');

    // If main desktop (issue pane not active)
    const isMainDesktop = !isIssuePaneActive;

    let container;
    const paneWindow = document.querySelector('.pane-window');

    // If on main desktop, use the foldersContainer
    if (isMainDesktop) {
        container = document.getElementById('foldersContainer');
        if (!container) {
            return;
        }
        // Add pane-folders-container class so the existing CSS works
        container.classList.add('pane-folders-container');
    } else {
        // In an issue
        container = document.getElementById('paneFoldersContainer');
    }

    // Issue-specific view transition effects
    if (paneWindow) {
        let animationName = '';
        let duration = 0.3;

        switch (currentIssueNumber) {
            case 1: // Black Box - Sharp cut
                animationName = 'issue1ViewTransition';
                duration = 0.2;
                break;
            case 2: // White Box - Gentle fade
                animationName = 'issue2ViewTransition';
                duration = 0.5;
                break;
            case 3: // Pop Art - Snap/pop
                animationName = 'issue3ViewTransition';
                duration = 0.15;
                break;
            case 4: // McLuhan - Glitch
                animationName = 'issue4ViewTransition';
                duration = 0.25;
                break;
            case 5: // Minimalism - Precise slide
                animationName = 'issue5ViewTransition';
                duration = 0.4;
                break;
            case 6: // Performance - Dramatic curtain
                animationName = 'issue6ViewTransition';
                duration = 0.5;
                break;
            case 7: // British - Refined
                animationName = 'issue7ViewTransition';
                duration = 0.45;
                break;
            case 8: // Fluxus - Chaotic
                animationName = 'issue8ViewTransition';
                duration = 0.35;
                break;
            case 9: // Psychedelic - INTENSE SHAKE (ORIGINAL)
                animationName = 'paneShake';
                duration = 0.4;
                break;
            case 10: // Japanese - Zen slide
                animationName = 'issue10ViewTransition';
                duration = 0.6;
                break;
            default:
                animationName = 'issue2ViewTransition'; // Gentle default
                duration = 0.3;
        }

        paneWindow.style.animation = `${animationName} ${duration}s cubic-bezier(0.68, -0.55, 0.265, 1.55)`;
        setTimeout(() => {
            paneWindow.style.animation = '';
        }, duration * 1000);
    }

    // Remove all mode classes and set base class
    // For desktop in icons mode: use only folders-container (so doc labels show)
    // For desktop in other modes: add pane-folders-container (so CSS rules apply)
    // For issues: always use pane-folders-container
    if (isMainDesktop) {
        if (mode === 'icons') {
            container.className = 'folders-container';
        } else {
            container.className = 'folders-container pane-folders-container';
        }
    } else {
        container.className = 'pane-folders-container';
    }
    container.classList.add(`mode-${mode}`);

    // Store original HTML before any reorganization (only once)
    if (!container.dataset.originalHtml) {
        container.dataset.originalHtml = container.innerHTML;
    }

    // Show/hide description panels based on view mode (only in icons view)
    const issueDescriptionPanel = document.querySelector('.issue-description-panel');
    const mainDescriptionPanel = document.querySelector('.main-description-panel');

    // Issue description panel: only show in icons view when in an issue pane
    if (issueDescriptionPanel) {
        issueDescriptionPanel.style.display = (mode === 'icons' && !isMainDesktop) ? '' : 'none';
    }
    // Main description panel: only show in icons view when on main desktop
    if (mainDescriptionPanel) {
        mainDescriptionPanel.style.display = (mode === 'icons' && isMainDesktop) ? '' : 'none';
    }

    // Save the currently open item number before switching views
    // This allows us to restore the open item state in the new view
    const savedOpenItemNumber = (typeof currentOpenItemNumber !== 'undefined') ? currentOpenItemNumber : null;

    // Close floating panels when switching away from icons view (but remember the item)
    if (!isMainDesktop && savedOpenItemNumber !== null) {
        // Close all floating panels for the current issue
        const panelSelector = `[id^="panel-issue${currentIssueNumber}-item"]`;
        const panels = document.querySelectorAll(panelSelector);
        panels.forEach(panel => panel.remove());
    }

    // Reorganize based on mode
    if (mode === 'icons') {
        // Restore original layout
        if (container.dataset.originalHtml) {
            container.innerHTML = container.dataset.originalHtml;
            // Clear any inline styles from other view modes
            container.style.cssText = '';
            // Re-attach event listeners to restored items
            reattachItemEventListeners(container);
            // Apply any saved positions
            if (isMainDesktop && typeof applySavedDesktopPositions === 'function') {
                applySavedDesktopPositions();
            } else if (!isMainDesktop && typeof applySavedIssuePositions === 'function' && currentIssueNumber) {
                applySavedIssuePositions(currentIssueNumber);
            }
        }
        // Enable ambient behaviors for icons
        if (window.startAmbientBehaviors && !isMainDesktop) {
            startAmbientBehaviors(currentIssueNumber || 'general');
        }
        // Restore breadcrumb to issue level (no item selected) when switching to icons
        if (!isMainDesktop && savedOpenItemNumber === null && typeof restorePaneTitleToIssue === 'function') {
            restorePaneTitleToIssue(currentIssueNumber);
        }
    } else if (mode === 'list') {
        // Disable ambient behaviors for list (strict layout)
        if (window.stopAmbientBehaviors) {
            stopAmbientBehaviors();
        }
        reorganizeAsList(container, isMainDesktop);
    } else if (mode === 'columns') {
        // Disable ambient behaviors for columns (strict layout)
        if (window.stopAmbientBehaviors) {
            stopAmbientBehaviors();
        }
        reorganizeAsColumns(container, isMainDesktop);
    } else if (mode === 'gallery') {
        // Ensure ambient behaviors are handled correctly (maybe disabled or specific)
        if (window.startAmbientBehaviors && !isMainDesktop) {
            // For gallery, we might want to keep it or use a specific mode,
            // but usually gallery items are fixed. Let's disable for safety or test.
            // Actually gallery has its own "swim" animation in CSS, so JS ambient might interfere.
            if (window.stopAmbientBehaviors) stopAmbientBehaviors();
        }
        reorganizeAsGallery(container, isMainDesktop);
    }

    // Restore the open item state in the new view (issue pane only)
    if (!isMainDesktop && savedOpenItemNumber !== null) {
        restoreOpenItemInView(mode, savedOpenItemNumber, container);
    }
}

// Restore the open item state when switching between view modes
function restoreOpenItemInView(mode, itemNumber, container) {
    // Small delay to ensure the view is fully rendered
    setTimeout(() => {
        if (mode === 'icons') {
            // In icons view, re-open the floating panels
            const key = `${currentIssueNumber}-${itemNumber}`;
            if (itemFiles[key] && typeof openAllFilePanes === 'function') {
                openAllFilePanes(itemNumber);
            }
        } else if (mode === 'list') {
            // In list view, find and expand the item's accordion
            const listItem = container.querySelector(`.folder-item[data-number="${itemNumber}"]`);
            if (listItem) {
                // Select the item
                container.querySelectorAll('.folder-item').forEach(el => el.classList.remove('selected'));
                listItem.classList.add('selected');
                // Expand the file tree
                const key = `${currentIssueNumber}-${itemNumber}`;
                if (itemFiles[key] && typeof toggleListExpansion === 'function') {
                    toggleListExpansion(listItem, itemNumber, currentIssueNumber);
                }
                // Scroll into view
                listItem.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        } else if (mode === 'columns') {
            // In columns view, select the item and populate files column
            // Use specific selector to avoid matching issues in the first column
            const itemsColumn = container.querySelector('#paneColumnsItems');
            const itemEl = itemsColumn?.querySelector(`.pane-column-item[data-number="${itemNumber}"]`);
            if (itemEl) {
                // Simulate a click to select and populate files
                itemEl.click();
                // Scroll into view
                itemEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        } else if (mode === 'gallery') {
            // In gallery view, select the item in the thumbnails and show in preview
            const thumbnail = container.querySelector(`.gallery-thumbnails .folder-item[data-number="${itemNumber}"]`);
            if (thumbnail) {
                thumbnail.click();
            }
        }

        // Restore currentOpenItemNumber since it may have been cleared
        if (typeof currentOpenItemNumber !== 'undefined') {
            currentOpenItemNumber = itemNumber;
        }
    }, 100);
}

function updateViewIcon(mode) {
    const viewIcon = document.querySelector('.view-icon svg');
    if (!viewIcon) return;

    const icons = {
        icons: '<rect x="1" y="1" width="5" height="5" fill="currentColor"/><rect x="10" y="1" width="5" height="5" fill="currentColor"/><rect x="1" y="10" width="5" height="5" fill="currentColor"/><rect x="10" y="10" width="5" height="5" fill="currentColor"/>',
        list: '<rect x="1" y="2" width="14" height="2" fill="currentColor"/><rect x="1" y="7" width="14" height="2" fill="currentColor"/><rect x="1" y="12" width="14" height="2" fill="currentColor"/>',
        columns: '<rect x="1" y="1" width="4" height="14" fill="currentColor"/><rect x="6" y="1" width="4" height="14" fill="currentColor"/><rect x="11" y="1" width="4" height="14" fill="currentColor"/>',
        gallery: '<rect x="2" y="2" width="12" height="12" fill="currentColor"/><rect x="1" y="1" width="14" height="14" stroke="currentColor" fill="none"/>'
    };

    viewIcon.innerHTML = icons[mode] || icons.icons;
}

// Helper function to detect content type from item files (same logic as issuePane.js)
function getItemContentType(issueNum, itemNum, itemData) {
    // Check for explicit iconType in item definition first
    if (itemData && itemData.iconType) {
        return itemData.iconType;
    }

    const itemKey = `${issueNum}-${itemNum}`;
    const files = itemFiles[itemKey];
    let contentType = null;

    // Skip coloring-book-panel and artwork-panel items - they should use the item's imageUrl instead of an icon
    if (files && files.length > 0 && !(files[0].panelType && (files[0].panelType.includes('coloring-book') || files[0].panelType.includes('artwork')))) {
        const firstFile = files[0];
        if (firstFile.panelType) {
            if (firstFile.panelType.includes('audio')) contentType = 'audio';
            else if (firstFile.panelType.includes('video')) contentType = 'video';
            else if (firstFile.panelType.includes('long-form')) contentType = 'form';
            else if (firstFile.panelType.includes('letterprint')) contentType = 'letterprint';
            else if (firstFile.panelType.includes('image')) contentType = 'image';
        }
        if (!contentType && firstFile.type) {
            if (firstFile.type === 'audio') contentType = 'audio';
            else if (firstFile.type === 'video') contentType = 'video';
            else if (firstFile.type === 'ticket') contentType = 'ticket';
            else if (firstFile.type === 'image') contentType = 'image';
        }
    }
    return contentType;
}

// Helper function to create an icon element with proper content type styling
function createItemIcon(itemData, issueNum, scaledWidth, scaledHeight) {
    const icon = document.createElement('div');
    icon.className = 'folder-icon';

    const contentType = getItemContentType(issueNum, itemData.number, itemData);

    if (contentType) {
        // Special icon types that use background-image from CSS (not file-icon-wrapper)
        const cssBackgroundIconTypes = ['series', 'game', 'poetry', 'score', 'conceptual'];

        if (cssBackgroundIconTypes.includes(contentType)) {
            // These icons use CSS background-image, don't set background or add wrapper
            icon.style.cssText = `
                width: ${scaledWidth}px;
                height: ${scaledHeight}px;
                min-width: ${scaledWidth}px;
                min-height: ${scaledHeight}px;
                border: none;
                display: flex;
                align-items: center;
                justify-content: center;
                flex: 0 0 auto;
                border-radius: 4px;
                background-size: contain;
                background-position: center;
                background-repeat: no-repeat;
            `;
        } else {
            // Create file-icon-wrapper for CSS-based icons (same as issuePane.js)
            const iconWrapper = document.createElement('div');
            iconWrapper.className = 'file-icon-wrapper';
            iconWrapper.style.cssText = `
                width: ${scaledWidth}px;
                height: ${scaledHeight}px;
            `;

            icon.style.cssText = `
                width: ${scaledWidth}px;
                height: ${scaledHeight}px;
                min-width: ${scaledWidth}px;
                min-height: ${scaledHeight}px;
                background: transparent;
                border: none;
                display: flex;
                align-items: center;
                justify-content: center;
                flex: 0 0 auto;
                border-radius: 4px;
            `;

            icon.appendChild(iconWrapper);
        }
        icon.dataset.contentType = contentType;
        icon.classList.add(`content-type-${contentType}`);
    } else {
        // Use image URL for items without specific content type
        icon.style.cssText = `
            width: ${scaledWidth}px;
            height: ${scaledHeight}px;
            min-width: ${scaledWidth}px;
            min-height: ${scaledHeight}px;
            background-image: url('${itemData.imageUrl}');
            background-size: cover;
            background-position: center;
            background-color: #666;
            flex: 0 0 auto;
            border-radius: 4px;
        `;
    }

    return { icon, contentType };
}

function reorganizeAsIcons(container) {
    // Calculate responsive scale factor (same as desktop)
    const baseWidth = 1920;
    const currentWidth = window.innerWidth;
    let scaleFactor = currentWidth / baseWidth;
    scaleFactor = Math.max(0.4, Math.min(scaleFactor, 1.2));

    if (currentWidth <= 768) {
        scaleFactor = Math.max(0.5, currentWidth / 1200);
    }
    if (currentWidth <= 480) {
        scaleFactor = Math.max(0.35, currentWidth / 1400);
    }

    // Restore images on all icons
    const items = container.querySelectorAll('.folder-item');
    items.forEach((item, i) => {
        const icon = item.querySelector('.folder-icon');
        if (icon && currentIssueItems[i]) {
            const itemData = currentIssueItems[i];
            const imageUrl = itemData.imageUrl;
            const baseSize = itemData.size || 100;
            const aspectRatio = itemData.aspectRatio || 1;
            // Apply responsive scaling
            const iconWidth = baseSize * scaleFactor;
            const iconHeight = iconWidth * aspectRatio;

            // Reset to scaled size with aspect ratio
            icon.style.width = iconWidth + 'px';
            icon.style.height = iconHeight + 'px';
            icon.style.minWidth = iconWidth + 'px';
            icon.style.minHeight = iconHeight + 'px';
            icon.style.backgroundImage = `url('${imageUrl}')`;
            icon.style.backgroundSize = 'cover';
            icon.style.backgroundPosition = 'center';
            icon.style.backgroundColor = '#ccc';
            icon.style.flex = 'none';

            // Update label position and font sizes
            const label = item.querySelector('.folder-label');
            if (label) {
                label.style.top = `${iconHeight + 12}px`;
                const baseFontSize = scaleFactor;
                const numberSpan = label.querySelector('.folder-number');
                const titleSpan = label.querySelector('.folder-title');
                const subtitleSpan = label.querySelector('.folder-subtitle');
                if (numberSpan) numberSpan.style.fontSize = `${0.65 * baseFontSize}rem`;
                if (titleSpan) titleSpan.style.fontSize = `${0.8 * baseFontSize}rem`;
                if (subtitleSpan) subtitleSpan.style.fontSize = `${0.65 * baseFontSize}rem`;
            }
        }
    });
}

// Reattach event listeners to folder items (for drag, select, etc.)
function reattachItemEventListeners(container) {
    const items = container.querySelectorAll('.folder-item');
    const isMainDesktop = container.id === 'foldersContainer';

    items.forEach(item => {
        // Issue-specific hover effects are now handled by CSS classes
        // (issue-1-hover through issue-10-hover)
        // Additional dynamic effects for Fluxus and Psychedelic issues
        item.addEventListener('mouseenter', (e) => {
            // Add random hue rotation for Fluxus (Issue 8)
            if (currentIssueNumber === 8) {
                item.style.setProperty('--random-hue', `${Math.random() * 360}deg`);
            }
            // Add cycling hue rotation for Psychedelic (Issue 9)
            if (currentIssueNumber === 9) {
                let hue = 0;
                const interval = setInterval(() => {
                    item.style.setProperty('--psychedelic-hue', `${hue}deg`);
                    hue = (hue + 10) % 360;
                }, 50);
                item.dataset.hueInterval = interval;
            }
        });

        item.addEventListener('mouseleave', (e) => {
            // Clear any intervals
            if (item.dataset.hueInterval) {
                clearInterval(parseInt(item.dataset.hueInterval));
                delete item.dataset.hueInterval;
            }
        });

        // Touch handlers for mobile with long-press drag support
        let explodeTouchMoved = false;
        let itemLongPressTimer = null;
        let itemTouchStartX, itemTouchStartY, itemTouchStartLeft, itemTouchStartTop;
        let itemIsBeingDragged = false;

        item.addEventListener('touchstart', (e) => {
            explodeTouchMoved = false;
            itemIsBeingDragged = false;
            const touch = e.touches[0];
            itemTouchStartX = touch.clientX;
            itemTouchStartY = touch.clientY;
            itemTouchStartLeft = item.offsetLeft;
            itemTouchStartTop = item.offsetTop;

            // If already in drag mode, can drag immediately
            if (isGlobalDragMode) {
                itemIsBeingDragged = true;
                item.classList.add('dragging');

                // Initialize sorting drag
                if (window.startMobileDrag) {
                    startMobileDrag(item, itemTouchStartX, itemTouchStartY);
                }

                // Bring item to top when starting drag
                maxZIndex += 10;
                item.style.zIndex = maxZIndex;
            } else {
                // Start long press timer to enter global drag mode
                itemLongPressTimer = setTimeout(() => {
                    enterGlobalDragMode();

                    // Automatically start dragging if still holding? 
                    // Usually user lifts finger after wiggle starts, then grabs again.
                    // But if they hold, we could start drag. For now, let's just enter mode.

                    // Bring item to top when entering drag mode
                    maxZIndex += 10;
                    item.style.zIndex = maxZIndex;
                }, GLOBAL_LONG_PRESS_DURATION);
            }
        }, { passive: true });

        item.addEventListener('touchmove', (e) => {
            const touch = e.touches[0];
            const dx = touch.clientX - itemTouchStartX;
            const dy = touch.clientY - itemTouchStartY;

            // If moved before long press, cancel it
            if (!isGlobalDragMode && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) {
                clearTimeout(itemLongPressTimer);
                explodeTouchMoved = true;
            }

            // If in drag mode and dragging this item, move it
            if (isGlobalDragMode && itemIsBeingDragged) {
                e.preventDefault();

                // Use mobile sorting logic if available
                if (window.handleMobileDragMove && mobileGridState.isActive) {
                    // We pass absolute client coordinates to internal logic if needed, 
                    // or just delta. mobileSorting uses delta from original position.
                    // But wait, mobileSorting.js handleMobileDragMove takes: (item, deltaX, deltaY)
                    handleMobileDragMove(item, dx, dy, touch.clientX, touch.clientY);
                } else {
                    // Fallback to simple free drag
                    item.style.left = (itemTouchStartLeft + dx) + 'px';
                    item.style.top = (itemTouchStartTop + dy) + 'px';
                }
            }
        }, { passive: false });

        item.addEventListener('touchend', (e) => {
            clearTimeout(itemLongPressTimer);

            if (itemIsBeingDragged) {
                itemIsBeingDragged = false;
                item.classList.remove('dragging');

                // End sorting drag
                if (window.endMobileDrag) {
                    endMobileDrag(item);
                }

                if (isMainDesktop) {
                    // Save position logic for desktop could be added here if needed
                }
                return;
            }

            // If in drag mode but not dragging, do nothing (stay in drag mode)
            if (isGlobalDragMode) return;

            if (explodeTouchMoved) return; // Was a scroll, not a tap

            e.preventDefault();
            e.stopPropagation();

            const itemNumber = isNaN(parseInt(item.dataset.number)) ? item.dataset.number : parseInt(item.dataset.number);

            if (isMainDesktop) {
                // Main Desktop Logic
                item.classList.add('selected');
                setTimeout(() => {
                    openItem(itemNumber);
                }, 100);
            } else {
                // Issue Pane Logic
                const key = `${currentIssueNumber}-${itemNumber}`;

                item.classList.add('selected');
                if (itemFiles[key]) {
                    setTimeout(() => {
                        openAllFilePanes(itemNumber);
                    }, 100);
                }
            }
        });

        item.addEventListener('touchcancel', () => {
            clearTimeout(itemLongPressTimer);
            itemIsBeingDragged = false;
            item.classList.remove('dragging');
            if (window.endMobileDrag) {
                endMobileDrag(item);
            }
        });

        // Drag functionality-disabled on mobile
        let isDragging = false;
        let dragStarted = false;
        let wasDragged = false; // Flag to prevent click after drag
        let startX, startY, startLeft, startTop;
        const DRAG_THRESHOLD = 5; // pixels to move before starting drag

        // Click handler - single click opens everywhere (if not dragging)
        item.addEventListener('click', (e) => {
            e.stopPropagation();

            // If in drag mode, don't open
            if (isGlobalDragMode) return;

            // If we just finished dragging, don't open
            if (wasDragged) return;

            const itemNumber = isNaN(parseInt(item.dataset.number)) ? item.dataset.number : parseInt(item.dataset.number);

            // Single click always opens (in all views, including icons view)
            // Mobile, touch, or desktop - single click opens
            item.classList.add('selected');

            if (isMainDesktop) {
                setTimeout(() => {
                    openItem(itemNumber);
                }, 150);
            } else {
                const key = `${currentIssueNumber}-${itemNumber}`;
                if (itemFiles[key]) {
                    setTimeout(() => {
                        openAllFilePanes(itemNumber);
                    }, 150);
                }
            }
        });

        item.addEventListener('mousedown', (e) => {
            // Disable drag on mobile
            if (isMobile() || isTouchDevice) return;
            if (currentViewMode !== 'icons') return; // Only drag in icons mode

            if (e.target.classList.contains('folder-label') ||
                e.target.classList.contains('folder-number') ||
                e.target.classList.contains('folder-title') ||
                e.target.classList.contains('folder-subtitle')) {
                return;
            }

            // Don't start dragging yet-just record start position
            dragStarted = false;
            startX = e.clientX;
            startY = e.clientY;
            startLeft = item.offsetLeft;
            startTop = item.offsetTop;
            isDragging = true;

            // Bring item to top immediately on click
            maxZIndex += 10;
            item.style.zIndex = maxZIndex;
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging || isMobile() || isTouchDevice) return;

            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            const distance = Math.sqrt(dx * dx + dy * dy);

            // Only start actual dragging if moved beyond threshold
            if (!dragStarted && distance < DRAG_THRESHOLD) return;

            if (!dragStarted) {
                dragStarted = true;
                item.classList.add('dragging');
                // CRAZY EFFECT: Make nearby folders "scared" and run away
                makeNearbyFoldersScared(item);
            }

            item.style.left = (startLeft + dx) + 'px';
            item.style.top = (startTop + dy) + 'px';

            // Update scared folders as we move
            makeNearbyFoldersScared(item);
        });

        document.addEventListener('mouseup', () => {
            if (isDragging) {
                // Set wasDragged if actual dragging occurred (moved beyond threshold)
                if (dragStarted) {
                    wasDragged = true;
                    // Clear the flag after a brief delay (after click event fires)
                    setTimeout(() => { wasDragged = false; }, 50);
                }
                isDragging = false;
                dragStarted = false;
                item.classList.remove('dragging');

                // Remove scared effect from all folders
                container.querySelectorAll('.folder-item').forEach(f => {
                    f.classList.remove('nearby-dragging');
                    f.style.setProperty('--scare-x', '0px');
                    f.style.setProperty('--scare-y', '0px');
                    f.style.setProperty('--scare-rotate', '0deg');
                });
            }
        });
    });
}

// CRAZY EFFECT: Make folders "run away" when dragging nearby
function makeNearbyFoldersScared(draggedItem) {
    const container = document.getElementById('paneFoldersContainer');
    if (!container) return;

    const draggedRect = draggedItem.getBoundingClientRect();
    const draggedCenterX = draggedRect.left + draggedRect.width / 2;
    const draggedCenterY = draggedRect.top + draggedRect.height / 2;

    const scareRadius = 200; // Pixels radius to scare folders

    container.querySelectorAll('.folder-item').forEach(folder => {
        if (folder === draggedItem) return;

        const folderRect = folder.getBoundingClientRect();
        const folderCenterX = folderRect.left + folderRect.width / 2;
        const folderCenterY = folderRect.top + folderRect.height / 2;

        const distance = Math.sqrt(
            Math.pow(folderCenterX - draggedCenterX, 2) +
            Math.pow(folderCenterY - draggedCenterY, 2)
        );

        if (distance < scareRadius) {
            // Calculate direction to run away
            const angle = Math.atan2(folderCenterY - draggedCenterY, folderCenterX - draggedCenterX);
            const pushDistance = (scareRadius - distance) / 3;

            const scareX = Math.cos(angle) * pushDistance;
            const scareY = Math.sin(angle) * pushDistance;
            const scareRotate = (Math.random() - 0.5) * 10;

            folder.style.setProperty('--scare-x', `${scareX}px`);
            folder.style.setProperty('--scare-y', `${scareY}px`);
            folder.style.setProperty('--scare-rotate', `${scareRotate}deg`);
            folder.classList.add('nearby-dragging');
        } else {
            folder.classList.remove('nearby-dragging');
            folder.style.setProperty('--scare-x', '0px');
            folder.style.setProperty('--scare-y', '0px');
            folder.style.setProperty('--scare-rotate', '0deg');
        }
    });
}

function reorganizeAsList(container, isMainDesktop) {
    // Clear container
    container.innerHTML = '';

    // Explicitly clean classes to avoid mode-icons remaining
    container.classList.remove('mode-icons', 'mode-columns', 'mode-gallery');
    container.classList.add('mode-list');

    // Set container style for list layout - minimal, let CSS handle magazine layout
    container.style.cssText = `
        display: block;
        overflow-y: auto;
        height: 100%;
        box-sizing: border-box;
    `;

    // Determine items source
    const activeItems = isMainDesktop
        ? items.filter(item => typeof item.number === 'number' && item.number >= 1 && item.number <= 10)
        : currentIssueItems;

    // Build items from activeItems array
    activeItems.forEach((itemData, i) => {
        try {
            // Check if this item is restricted
            const isRestricted = !isMainDesktop && typeof isItemRestricted === 'function' && isItemRestricted(currentIssueNumber, itemData.number);

            // Wrapper for the item and its potential expanded list
            // We will insert the list item, and the file list will be inserted after it
            const listItem = document.createElement('div');
            listItem.className = isRestricted ? 'folder-item non-clickable' : 'folder-item';
            listItem.dataset.number = itemData.number;

            if (isMainDesktop) {
                listItem.dataset.issue = itemData.number;
            }

            listItem.style.animationDelay = `${i * 0.04}s`;

        // Minimal inline styling - let CSS handle magazine layout
        listItem.style.cursor = isRestricted ? 'default' : 'pointer';
        if (isRestricted) {
            listItem.style.pointerEvents = 'none';
        }

        // Context-specific color only
        if (isMainDesktop) {
            listItem.style.color = 'rgba(0, 0, 0, 0.8)';
        } else {
            // Apply theme color for issues
            const theme = issueThemes[currentIssueNumber];
            if (theme && theme.primaryColor) {
                listItem.style.color = theme.primaryColor;
            }
        }

        // Create arrow for tree view (only in Issue Pane)
        if (!isMainDesktop) {
            const arrow = document.createElement('div');
            arrow.className = 'folder-arrow';
            // Minimal inline style - let CSS position it
            arrow.innerHTML = `
                <span style="
                    display: block;
                    width: 8px;
                    height: 8px;
                    border-right: 2px solid currentColor;
                    border-bottom: 2px solid currentColor;
                    transform: rotate(-45deg);
                    opacity: 0.7;
                "></span>
            `;
            listItem.appendChild(arrow);
        }

        // Create content wrapper for magazine layout
        const contentWrapper = document.createElement('div');
        contentWrapper.className = 'folder-item-content';

        // Create icon
        let icon;
        let contentType = null;

        if (isMainDesktop) {
            icon = document.createElement('div');
            icon.className = 'folder-icon';
            const imageUrl = itemData.imageUrl;
            // Magazine layout - let CSS handle sizing
            icon.style.cssText = `
                background-image: url('${imageUrl}');
                background-size: cover;
                background-position: center;
                background-color: #ccc;
            `;
        } else {
            // For issues - magazine layout with larger images
            const baseSize = itemData.size || 100;
            const aspectRatio = itemData.aspectRatio || 1;

            // Use helper function to create icon
            const iconResult = createItemIcon(itemData, currentIssueNumber, baseSize, baseSize * aspectRatio);
            icon = iconResult.icon;
            contentType = iconResult.contentType;

            // Add content type classes (same as issuePane.js)
            if (contentType) {
                // Add classes to listItem (folder-item), NOT to icon
                listItem.classList.add('file-item', contentType);
                listItem.classList.add(`item-${itemData.number}`);
                listItem.dataset.contentType = contentType;
                // CRITICAL: Set data-icon-type for CSS icon selectors
                listItem.dataset.iconType = contentType;
            }
            // Remove inline sizing to let CSS handle it
            icon.style.width = '';
            icon.style.height = '';
            icon.style.minWidth = '';
            icon.style.minHeight = '';
        }

        // Label - magazine layout with subtitle
        const label = document.createElement('div');
        label.className = 'folder-label';

        if (isMainDesktop) {
            const titleText = itemData.title || 'Untitled';
            const subtitle = itemData.subtitle || itemData.description || '';
            label.innerHTML = `
                <span class="folder-number">${getIssueLabel(itemData.number).toUpperCase()}</span>
                <h2 class="folder-title">${titleText}</h2>
                ${subtitle ? `<p class="folder-subtitle">${subtitle}</p>` : ''}
            `;
        } else {
            const titleText = (itemData.title || itemData.name || 'Unknown').replace(/<br>/g, ' ');
            const subtitle = itemData.subtitle || itemData.description || '';
            label.innerHTML = `
                <span class="folder-number">ITEM ${itemData.number}</span>
                <h2 class="folder-title">${titleText}</h2>
                ${subtitle ? `<p class="folder-subtitle">${subtitle}</p>` : ''}
            `;
        }

        contentWrapper.appendChild(icon);
        contentWrapper.appendChild(label);
        listItem.appendChild(contentWrapper);

        // Events - use CSS classes for hover
        listItem.addEventListener('mouseover', () => {
            if (!listItem.classList.contains('selected')) {
                listItem.classList.add('hovered');
            }
        });
        listItem.addEventListener('mouseout', () => {
            listItem.classList.remove('hovered');
        });

        listItem.addEventListener('click', (e) => {
            e.stopPropagation();

            // Clear selection from all other items and add to this one
            container.querySelectorAll('.folder-item').forEach(el => {
                el.classList.remove('selected');
            });
            listItem.classList.add('selected');

            if (isMainDesktop) {
                // Main desktop list view: single click opens the issue directly
                setTimeout(() => {
                    if (window.openItem) {
                        openItem(itemData.number);
                    }
                }, 150);
            } else {
                // Issue Pane: TREE VIEW TOGGLE
                // Check if files exist for this item
                const key = `${currentIssueNumber}-${itemData.number}`;
                const files = itemFiles[key];

                if (files && files.length > 0) {
                    toggleListExpansion(listItem, itemData.number, currentIssueNumber, itemData);
                }
            }
        });

        // Double-click to open
        listItem.addEventListener('dblclick', (e) => {
            e.stopPropagation();
            if (isMobile() || isTouchDevice) return;

            if (isMainDesktop) {
                // Desktop: double-click opens the issue
                if (window.openItem) {
                    openItem(itemData.number);
                }
            } else {
                // Issue pane: double-click behaves like click -> toggle
                const key = `${currentIssueNumber}-${itemData.number}`;
                if (itemFiles[key]) {
                    toggleListExpansion(listItem, itemData.number, currentIssueNumber, itemData);
                }
            }
        });

        container.appendChild(listItem);
        } catch {
            // Skip item on error
        }
    });
}

// Helper function to generate file content HTML
function generateFileContent(file, issueNumber) {
    let contentHTML = '';

    if (file.type === 'image' && file.url) {
        contentHTML = `
            <img src="${file.url}" class="panel-image" alt="${file.name}" style="width: 100%; height: auto; object-fit: cover; display: block;">
            ${file.caption ? `<div class="panel-image-caption">${file.caption}</div>` : ''}
            ${file.content ? file.content : ''}
        `;
    } else if (file.type === 'text' || (file.content && !file.url)) {
        const textContent = file.content || `[Text file: ${file.name}]`;
        const hasWrapper = file.panelType || (file.content && file.content.includes('panel-text'));
        contentHTML = hasWrapper ? textContent : `<div class="panel-text">${textContent}</div>`;
    } else if (file.type === 'audio' || (file.name && file.name.match(/\.(mp3|wav|aac|flac|ogg)$/i))) {
        const bars = Array(8).fill(0).map((_, i) =>
            `<div class="audio-bar" style="animation-delay: ${i * 0.05}s;"></div>`
        ).join('');
        contentHTML = `<div class="audio-waveform" style="display: flex; align-items: flex-end; justify-content: center; gap: 4px; height: 60px; padding: 20px;">${bars}</div>`;
    } else if (file.type === 'video' || (file.name && file.name.match(/\.(mp4|avi|mov|mkv|webm)$/i))) {
        contentHTML = `<div class="panel-video" style="display: flex; align-items: center; justify-content: center; font-size: 48px; padding: 40px;">▶</div>`;
    } else if (file.name && file.name.match(/\.pdf$/i)) {
        contentHTML = `<div class="panel-pdf" style="display: flex; align-items: center; justify-content: center; font-size: 48px; padding: 40px;">📄</div>`;
    }

    return `<div class="panel-content">${contentHTML}</div>`;
}

// Accordion Panel Toggle Function for List View
// Shows file tree first, then clicking a file opens ONE full-width panel below it
function toggleListExpansion(itemRow, itemNumber, issueNumber, itemData) {
    // Check if this item is restricted from opening in list/columns view
    if (typeof isItemRestricted === 'function' && isItemRestricted(issueNumber, itemNumber)) {
        return;
    }

    const container = itemRow.parentNode;
    const nextSibling = itemRow.nextElementSibling;
    const isExpanded = itemRow.classList.contains('expanded');

    const theme = issueThemes[issueNumber];
    const themeColor = theme ? theme.primaryColor : '#0A0A0A';

    // Update breadcrumb to show selected item (even when collapsing, show the item that was interacted with)
    if (typeof updatePaneTitleBreadcrumb === 'function' && itemData) {
        const itemTitle = (itemData.title || itemData.name || '').replace(/<br>/g, ' ').trim();
        updatePaneTitleBreadcrumb(issueNumber, itemNumber, itemTitle);
    }

    if (isExpanded) {
        // Collapse
        itemRow.classList.remove('expanded');
        if (nextSibling && nextSibling.classList.contains('file-list-tree')) {
            // Animate close
            nextSibling.style.maxHeight = '0px';
            nextSibling.style.opacity = '0';
            setTimeout(() => {
                if (nextSibling.parentNode) nextSibling.parentNode.removeChild(nextSibling);
            }, 300);
        }
    } else {
        // Expand - show file tree list
        // Allow multiple items to be open simultaneously (no longer close others)
        itemRow.classList.add('expanded');

        const key = `${issueNumber}-${itemNumber}`;
        const files = itemFiles[key] || [];

        // Get the item title (clean it from HTML tags like <br>)
        const itemTitle = itemData ? (itemData.title || itemData.name || '').replace(/<br>/g, ' ').trim() : '';

        // If only one file, show its content directly with 3-column layout
        if (files.length === 1) {
            const firstFile = files[0];
            // Show content directly without file list
            const contentPanel = document.createElement('div');
            contentPanel.className = 'file-list-tree direct-content';
            contentPanel.style.cssText = `
                max-height: 0;
                opacity: 0;
                overflow: hidden;
                transition: max-height 0.3s ease, opacity 0.3s ease;
            `;

            // Create the accordion panel directly
            const panel = document.createElement('div');
            panel.className = `accordion-panel ${firstFile.panelType || ''}`;
            panel.dataset.fileId = firstFile.id;
            panel.dataset.itemNumber = itemNumber;

            // Apply theme styling
            const theme = issueThemes[issueNumber];
            const themeColor = theme ? theme.primaryColor : '#3d2b0f';
            const themeBg = theme ? (theme.bgColor || '#FAFAFA') : '#FAFAFA';
            const themeBorder = theme ? theme.borderColor || themeColor : '#0A0A0A';

            // Extract title from content (h2 or h3)
            let titleText = '';
            let contentWithoutTitle = firstFile.content || '';
            if (firstFile.content) {
                const tempDiv = document.createElement('div');
                tempDiv.innerHTML = firstFile.content;
                const titleEl = tempDiv.querySelector('h2, h3');
                if (titleEl) {
                    titleText = titleEl.textContent;
                    titleEl.remove();
                    contentWithoutTitle = tempDiv.innerHTML;
                }
            }

            // Handle special types (audio, video, letterprint, small-text, long-form, etc.) - no 3-column layout
            const nonDefaultPanelTypes = ['letterprint', 'audio-panel', 'small-text', 'long-form-panel', 'massage-poster-panel'];
            const hasNonDefaultPanel = firstFile.panelType && nonDefaultPanelTypes.some(pt => firstFile.panelType.includes(pt));
            // Also check for small text panels by size or content class
            const isSmallTextPanel = firstFile.size === 'small' || (firstFile.content && firstFile.content.includes('panel-text small'));

            if (firstFile.type === 'audio' || firstFile.type === 'video' || hasNonDefaultPanel || isSmallTextPanel) {
                // Centered single-column layout for non-default content
                const contentDiv = document.createElement('div');
                contentDiv.className = 'panel-content centered-content';

                contentDiv.innerHTML = firstFile.content || '';

                // Apply theme color via CSS variable
                contentDiv.style.setProperty('--theme-color', themeColor);
                contentDiv.style.color = themeColor;

                panel.appendChild(contentDiv);
            } else {
                // DEFAULT RENDERING: 2-column layout (title | content) - both scroll together
                const gridContainer = document.createElement('div');
                gridContainer.className = 'panel-content grid-layout';

                // Column 1: Title (scrolls with content, not sticky)
                const titleColumn = document.createElement('div');
                titleColumn.className = 'title-column';
                if (titleText) {
                    const titleEl = document.createElement('h3');
                    titleEl.textContent = titleText;
                    titleEl.style.color = themeColor;
                    titleColumn.appendChild(titleEl);
                }
                gridContainer.appendChild(titleColumn);

                // Column 2: Content area with max-width for optimal line length
                const contentArea = document.createElement('div');
                contentArea.className = 'content-area';
                contentArea.style.color = themeColor;

                // Show main image if url exists
                if (firstFile.url) {
                    const img = document.createElement('img');
                    img.src = firstFile.url;
                    img.alt = firstFile.name || 'Image';
                    contentArea.appendChild(img);
                }

                // Show content (without title)
                if (contentWithoutTitle) {
                    const wrapper = document.createElement('div');
                    wrapper.className = 'content-text';
                    wrapper.innerHTML = contentWithoutTitle;

                    contentArea.appendChild(wrapper);
                }

                // Fallback if neither url nor content
                if (!firstFile.url && !contentWithoutTitle) {
                    const fallback = document.createElement('div');
                    fallback.className = 'fallback-message';
                    fallback.innerHTML = `<em>File available. Double-click to open.</em>`;
                    contentArea.appendChild(fallback);
                }

                gridContainer.appendChild(contentArea);
                panel.appendChild(gridContainer);
            }

            panel.style.cssText = `
                border: 1px solid ${themeBorder};
                background: ${themeBg};
                color: ${themeColor};
                border-radius: 4px;
                box-sizing: border-box;
            `;

            contentPanel.appendChild(panel);

            // Insert after itemRow
            if (nextSibling) {
                container.insertBefore(contentPanel, nextSibling);
            } else {
                container.appendChild(contentPanel);
            }

            // Trigger animation - expand to full height (no internal scroll)
            requestAnimationFrame(() => {
                contentPanel.style.maxHeight = Math.max(panel.scrollHeight + 40, 300) + 'px';
                contentPanel.style.opacity = '1';
                setTimeout(() => {
                    // Let panel expand to full content height
                    contentPanel.style.maxHeight = 'none';
                    contentPanel.style.overflow = 'visible';
                }, 350);
            });

            return; // Exit early - don't show file list
        }

        // Multiple files: show file list, but filter out files whose name matches the item title
        const fileList = document.createElement('div');
        fileList.className = 'file-list-tree';
        fileList.style.cssText = `
            max-height: 0;
            opacity: 0;
            overflow: hidden;
            transition: max-height 0.3s ease, opacity 0.3s ease;
        `;

        // Filter out files whose name matches the item title (they're redundant)
        // But only if there's a single file - for multi-file items with same name, show all using listName
        // Also filter out letterprint-image-panel files (they'll be combined with their pages)
        const allSameName = files.length > 1 && files.every(f => f.name.trim().toLowerCase() === itemTitle.toLowerCase());
        const displayFiles = files.filter(file => {
            // Always filter out letterprint-image-panel
            if (file.panelType === 'letterprint-image-panel') return false;
            // If all files have the same name as item title, keep them all (use listName for display)
            if (allSameName) return true;
            // Otherwise filter out files matching item title
            return file.name.trim().toLowerCase() !== itemTitle.toLowerCase();
        });

        // Create a map to find the next letterprint-image for each letterprint-panel
        const letterprintImageMap = {};
        files.forEach((file, idx) => {
            if (file.panelType === 'letterprint-panel') {
                // Look for the next letterprint-image-panel
                const nextFile = files[idx + 1];
                if (nextFile && nextFile.panelType === 'letterprint-image-panel') {
                    letterprintImageMap[file.id] = nextFile;
                }
            }
        });

        // Show non-matching files as clickable rows
        displayFiles.forEach((file, index) => {
                // Create file row (clickable to open panel)
                const fileRow = document.createElement('div');
                fileRow.className = 'tree-file-item';
                fileRow.dataset.fileId = file.id;
                fileRow.dataset.fileIndex = index;
                fileRow.style.cssText = `
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    padding: 8px 0;
                    cursor: pointer;
                    position: relative;
                    color: ${themeColor};
                    font-size: 0.8rem;
                    transition: background 0.2s;
                `;

                // Chevron arrow (same style as item arrows)
                const arrow = document.createElement('div');
                arrow.className = 'file-arrow';
                arrow.style.cssText = `
                    width: 16px;
                    height: 16px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: transform 0.2s ease;
                    flex-shrink: 0;
                `;
                arrow.innerHTML = `
                    <span style="
                        display: block;
                        width: 5px;
                        height: 5px;
                        border-right: 1.5px solid currentColor;
                        border-bottom: 1.5px solid currentColor;
                        transform: rotate(-45deg);
                        opacity: 0.7;
                    "></span>
                `;
                fileRow.appendChild(arrow);

                // File Name (use listName if available, otherwise name)
                const nameEl = document.createElement('div');
                nameEl.textContent = file.listName || file.name;
                nameEl.style.flex = '1';
                fileRow.appendChild(nameEl);

                // Hover effects
                fileRow.addEventListener('mouseover', () => {
                    if (!fileRow.classList.contains('panel-open')) {
                        fileRow.style.background = 'rgba(255, 255, 255, 0.1)';
                    }
                });
                fileRow.addEventListener('mouseout', () => {
                    fileRow.style.background = 'transparent';
                });

                // Click to open accordion panel below this file row
                fileRow.addEventListener('click', (e) => {
                    e.stopPropagation();
                    openAccordionFilePanel(fileRow, file, itemNumber, issueNumber, fileList);
                });

                fileList.appendChild(fileRow);
            });

        // Insert after itemRow
        if (nextSibling) {
            container.insertBefore(fileList, nextSibling);
        } else {
            container.appendChild(fileList);
        }

        // Trigger animation
        requestAnimationFrame(() => {
            fileList.style.maxHeight = fileList.scrollHeight + 'px';
            fileList.style.opacity = '1';
            fileList.style.position = 'relative';

            // After animation completes, remove max-height so panels can expand
            setTimeout(() => {
                fileList.style.maxHeight = 'none';
                fileList.style.overflow = 'visible';
            }, 350);
        });
    }
}

// Open a single full-width accordion panel below a file row
function openAccordionFilePanel(fileRow, file, itemNumber, issueNumber, fileListContainer) {
    const theme = issueThemes[issueNumber];
    const themeColor = theme ? theme.primaryColor : '#FF8C00';
    const themeBg = theme ? (theme.bgColor || '#FAFAFA') : '#FAFAFA';
    const themeBorder = theme ? theme.borderColor || themeColor : '#0A0A0A';

    // Check if this row already has a panel open (toggle behavior)
    const isAlreadyOpen = fileRow.classList.contains('panel-open');

    // If clicking the same file that was open, close it
    if (isAlreadyOpen) {
        const existingPanel = fileRow.nextElementSibling;
        if (existingPanel && existingPanel.classList.contains('accordion-panel')) {
            existingPanel.style.maxHeight = '0px';
            existingPanel.style.opacity = '0';
            setTimeout(() => {
                if (existingPanel.parentNode) existingPanel.remove();
            }, 300);
        }
        fileRow.classList.remove('panel-open');
        fileRow.style.background = 'transparent';
        return;
    }

    // Mark this row as having panel open
    fileRow.classList.add('panel-open');
    fileRow.style.background = 'transparent';

    // Create the accordion panel
    const panel = document.createElement('div');
    panel.className = `accordion-panel ${file.panelType || ''}`;
    panel.dataset.fileId = file.id;
    panel.dataset.itemNumber = itemNumber;

    // Extract title from content (h2 or h3)
    let titleText = '';
    let contentWithoutTitle = file.content || '';
    if (file.content) {
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = file.content;
        const titleEl = tempDiv.querySelector('h2, h3');
        if (titleEl) {
            titleText = titleEl.textContent;
            titleEl.remove();
            contentWithoutTitle = tempDiv.innerHTML;
        }
    }

    // Handle special types (audio, video, letterprint, series, coloring-book, etc.) - no 3-column layout
    const nonDefaultPanelTypes = ['letterprint', 'audio-panel', 'small-text', 'series-panel', 'coloring-book-panel', 'massage-poster-panel'];
    const hasNonDefaultPanel = file.panelType && nonDefaultPanelTypes.some(pt => file.panelType.includes(pt));
    // Also check for small text panels by size or content class
    const isSmallTextPanel = file.size === 'small' || (file.content && file.content.includes('panel-text small'));

    if (file.type === 'audio' || file.type === 'video') {
        let contentHTML = '';
        if (file.type === 'audio') {
            contentHTML = `
                <div class="media-wrapper">
                    <audio controls>
                        <source src="${file.url || ''}" type="audio/mpeg">
                    </audio>
                </div>
            `;
        } else {
            contentHTML = `
                <video controls>
                    <source src="${file.url || ''}" type="video/mp4">
                </video>
            `;
        }
        if (file.content) {
            contentHTML += `<div class="media-description">${file.content}</div>`;
        }
        panel.innerHTML = `<div class="panel-content media-content">${contentHTML}</div>`;
        panel.style.color = themeColor;
    } else if (hasNonDefaultPanel || isSmallTextPanel) {
        // Centered single-column layout for non-default content (letterprint, small-text, etc.)
        const contentDiv = document.createElement('div');
        contentDiv.className = 'panel-content centered-content';
        contentDiv.style.color = themeColor;

        // If file has a URL (image), show it first
        if (file.url && file.type === 'image') {
            const img = document.createElement('img');
            img.src = file.url;
            img.alt = file.name || 'Image';
            contentDiv.appendChild(img);
        }

        // Then add text content
        if (file.content) {
            const textWrapper = document.createElement('div');
            textWrapper.innerHTML = file.content;
            contentDiv.appendChild(textWrapper);
        }

        // For letterprint panels, find and append the associated image
        if (file.panelType === 'letterprint-panel') {
            const key = `${issueNumber}-${itemNumber}`;
            const allFiles = itemFiles[key] || [];
            const fileIndex = allFiles.findIndex(f => f.id === file.id);
            if (fileIndex !== -1 && fileIndex < allFiles.length - 1) {
                const nextFile = allFiles[fileIndex + 1];
                if (nextFile && nextFile.panelType === 'letterprint-image-panel' && nextFile.url) {
                    const imageEl = document.createElement('img');
                    imageEl.src = nextFile.url;
                    imageEl.alt = nextFile.name || 'Image';
                    imageEl.className = 'letterprint-image';
                    contentDiv.appendChild(imageEl);
                }
            }
        }

        panel.appendChild(contentDiv);
    } else {
        // DEFAULT RENDERING: 2-column layout (title | content)
        const gridContainer = document.createElement('div');
        gridContainer.className = 'panel-content grid-layout with-sticky-title';

        // Column 1: Title (aligned to top)
        const titleColumn = document.createElement('div');
        titleColumn.className = 'title-column';
        if (titleText) {
            const titleEl = document.createElement('h3');
            titleEl.textContent = titleText;
            titleEl.style.color = themeColor;
            titleColumn.appendChild(titleEl);
        }
        gridContainer.appendChild(titleColumn);

        // Column 2: Content area with max-width for optimal line length
        const contentArea = document.createElement('div');
        contentArea.className = 'content-area';
        contentArea.style.color = themeColor;

        // Show main image if url exists
        if (file.url) {
            const img = document.createElement('img');
            img.src = file.url;
            img.alt = file.name || 'Image';
            contentArea.appendChild(img);
        }

        // Show content (without title)
        if (contentWithoutTitle) {
            const wrapper = document.createElement('div');
            wrapper.className = 'content-text';
            wrapper.innerHTML = contentWithoutTitle;

            contentArea.appendChild(wrapper);
        }

        // Fallback if neither url nor content
        if (!file.url && !contentWithoutTitle) {
            const fallback = document.createElement('div');
            fallback.className = 'fallback-message';
            fallback.innerHTML = `<em>File available. Double-click to open.</em>`;
            contentArea.appendChild(fallback);
        }

        gridContainer.appendChild(contentArea);
        panel.appendChild(gridContainer);
    }

    // Style for full-width, animated entrance with fixed height for sticky to work
    panel.style.cssText = `
        width: 100%;
        max-height: 0;
        opacity: 0;
        overflow: hidden;
        background: ${themeBg};
        border: none;
        border-radius: 0px;
        box-shadow: none;
        margin: 0;
        transition: max-height 0.4s ease, opacity 0.3s ease;
        position: relative;
        z-index: 10;
    `;

    // Insert panel after the file row
    const nextFileRow = fileRow.nextElementSibling;
    if (nextFileRow) {
        fileListContainer.insertBefore(panel, nextFileRow);
    } else {
        fileListContainer.appendChild(panel);
    }

    // Animate open
    requestAnimationFrame(() => {
        // Set initial height for animation
        panel.style.maxHeight = '5000px'; // Large enough for any content
        panel.style.opacity = '1';

        // After animation, let panel expand to full content height (no internal scroll)
        setTimeout(() => {
            panel.style.maxHeight = 'none';
            panel.style.overflow = 'visible';

            // Update parent file list to accommodate panel
            fileListContainer.style.maxHeight = 'none';
            fileListContainer.style.overflow = 'visible';
        }, 400);
    });
}

function getFileIconChar(type) {
    if (type === 'image') return '🖼';
    if (type === 'audio') return '🔊';
    if (type === 'video') return '▶';
    if (type === 'text') return '📄';
    return '📋';
}


function reorganizeAsColumns(container, isMainDesktop) {
    // For main desktop, create a proper 3-column finder-style layout with interactive navigation
    if (isMainDesktop) {
        container.innerHTML = '';
        container.style.cssText = `
        display: flex;
        flex-direction: row;
        gap: 0;
        height: 100%;
        overflow-x: auto;
        padding-left: 40px;
        `;

        // Track selected issue and item for column navigation
        let selectedIssueNum = null;
        let selectedItemNum = null;

        // Column 1: All Issues (categories)
        const issuesColumn = document.createElement('div');
        issuesColumn.className = 'column-panel';
        issuesColumn.id = 'desktopColumnsIssues';
        issuesColumn.style.cssText = `
        min-width: 280px;
        border-right: 1px solid rgba(0, 0, 0, 0.1);
        display: flex;
        flex-direction: column;
        padding: 0 12px;
        overflow-y: auto;
        `;

        // Column 2: Items (will be populated on issue click)
        const itemsColumn = document.createElement('div');
        itemsColumn.className = 'column-panel';
        itemsColumn.id = 'desktopColumnsItems';
        itemsColumn.style.cssText = `
        min-width: 280px;
        border-right: 1px solid rgba(0, 0, 0, 0.1);
        display: flex;
        flex-direction: column;
        padding: 0 12px;
        overflow-y: auto;
        `;

        // Add placeholder text for items column
        const itemsPlaceholder = document.createElement('div');
        itemsPlaceholder.className = 'column-placeholder';
        itemsPlaceholder.style.cssText = `
        padding: 12px;
        font-size: 0.8rem;
        color: rgba(0, 0, 0, 0.4);
        text-align: center;
        `;
        itemsPlaceholder.textContent = 'Select an issue to view items';
        itemsColumn.appendChild(itemsPlaceholder);

        // Column 3: Files (will be populated on item click)
        const filesColumn = document.createElement('div');
        filesColumn.className = 'column-panel';
        filesColumn.id = 'desktopColumnsFiles';
        filesColumn.style.cssText = `
        padding: 0 12px;
        `;

        // No placeholder for files column on desktop until an issue is selected

        // Function to populate items column for a given issue
        function populateItemsColumn(issueNum) {
            // Clear items column
            itemsColumn.innerHTML = '';
            // Clear files column and add placeholder for files
            filesColumn.innerHTML = '';
            const newFilesPlaceholder = document.createElement('div');
            newFilesPlaceholder.className = 'column-placeholder';
            newFilesPlaceholder.style.cssText = `
            padding: 12px;
            font-size: 0.8rem;
            color: rgba(0, 0, 0, 0.4);
            text-align: center;
            `;
            newFilesPlaceholder.textContent = 'Select an item to view files';
            filesColumn.appendChild(newFilesPlaceholder);

            // Get issue contents
            const issueItems = issueContents[issueNum] || [];
            if (issueItems.length === 0) {
                const emptyMsg = document.createElement('div');
                emptyMsg.style.cssText = `
        padding: 12px;
        font-size: 0.8rem;
        color: rgba(0, 0, 0, 0.4);
        text-align: center;
        `;
                emptyMsg.textContent = 'No items in this issue';
                itemsColumn.appendChild(emptyMsg);
                return;
            }

            // Get theme colors for this issue
            const theme = issueThemes[issueNum];
            const themeColor = theme?.primaryColor || '#333333';

            issueItems.forEach((itemData, idx) => {
                const itemEl = document.createElement('div');
                itemEl.className = 'folder-item desktop-column-item';
                itemEl.dataset.number = itemData.number;
                itemEl.dataset.issue = issueNum;
                itemEl.style.cssText = `
        position: relative!important;
        left: auto!important;
        top: auto!important;
        display: flex!important;
        flex-direction: row;
        align-items: center;
        gap: 12px;
        padding: 8px;
        margin-bottom: 2px;
        border-radius: 6px;
        cursor: pointer;
        transition: all 0.2s ease;
        color: rgba(0, 0, 0, 0.8);
        `;

                // Create icon with content type detection (same as icons view)
                const baseSize = itemData.size || 100;
                const aspectRatio = itemData.aspectRatio || 1;
                const scaledSize = Math.max(baseSize * 0.25, 24);
                const scaledWidth = scaledSize;
                const scaledHeight = scaledSize * aspectRatio;

                // Use helper function to create icon with proper content type
                const { icon, contentType } = createItemIcon(itemData, issueNum, scaledWidth, scaledHeight);

                // Add content type classes to item element for CSS styling
                if (contentType) {
                    itemEl.classList.add('file-item', contentType, `item-${itemData.number}`);
                    itemEl.dataset.contentType = contentType;
                    // CRITICAL: Set data-icon-type for CSS icon selectors
                    itemEl.dataset.iconType = contentType;
                }

                // Mark restricted items as non-clickable (desktop columns mode for issues)
                if (typeof isItemRestricted === 'function' && isItemRestricted(issueNum, itemData.number)) {
                    itemEl.classList.add('non-clickable');
                    itemEl.style.cursor = 'default';
                    itemEl.style.pointerEvents = 'none';
                }

                // Create label
                const label = document.createElement('div');
                label.className = 'folder-label';
                label.style.paddingLeft = '20px';
                label.style.cssText = `
        position: relative!important;
        top: auto!important;
        left: auto!important;
        transform: none!important;
        text-align: left;
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 2px;
        `;
                label.innerHTML = `
            <span class="folder-number" style = "font-size: 0.65rem; opacity: 0.6;" > ITEM ${itemData.number}</span >
                <span class="folder-title" style="font-size: 0.8rem; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; display: block;">${itemData.title.replace(/<br>/g, ' ')}</span>
        `;

                itemEl.appendChild(icon);
                itemEl.appendChild(label);

                // Hover effect - use CSS class
                itemEl.addEventListener('mouseover', () => {
                    if (!itemEl.classList.contains('selected')) {
                        itemEl.classList.add('hovered');
                    }
                });
                itemEl.addEventListener('mouseout', () => {
                    itemEl.classList.remove('hovered');
                });

                // Click handler-populate files column
                itemEl.addEventListener('click', (e) => {
                    e.stopPropagation();

                    // Update selection styling - use class for CSS-based styling
                    itemsColumn.querySelectorAll('.desktop-column-item').forEach(el => {
                        el.classList.remove('selected');
                    });
                    itemEl.classList.add('selected');

                    selectedItemNum = itemData.number;
                    populateFilesColumn(issueNum, itemData.number, themeColor);
                });

                // Double-click to open issue and item
                itemEl.addEventListener('dblclick', (e) => {
                    e.stopPropagation();
                    if (isMobile() || isTouchDevice) return;
                    // Open the issue first, then open the files
                    openIssue(issueNum);
                    setTimeout(() => {
                        const key = `${issueNum}-${itemData.number}`;
                        if (itemFiles[key]) {
                            openAllFilePanes(itemData.number);
                        }
                    }, 500);
                });

                itemsColumn.appendChild(itemEl);
            });
        }

        // Function to populate files column for a given item
        function populateFilesColumn(issueNum, itemNum, themeColor) {
            // Clear files column (no header now)
            filesColumn.innerHTML = '';

            const key = `${issueNum}-${itemNum}`;
            const files = itemFiles[key];

            if (!files || files.length === 0) {
                const emptyMsg = document.createElement('div');
                emptyMsg.style.cssText = `
        padding: 12px;
        font-size: 0.8rem;
        color: rgba(0, 0, 0, 0.4);
        text-align: center;
        `;
                emptyMsg.textContent = 'No files in this item';
                filesColumn.appendChild(emptyMsg);
                return;
            }

            files.forEach((file, idx) => {
                const fileRow = document.createElement('div');
                fileRow.className = 'desktop-column-file';
                fileRow.dataset.fileId = file.id;
                fileRow.style.cssText = `
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 12px;
        margin-bottom: 2px;
        border-radius: 4px;
        cursor: pointer;
        transition: all 0.2s ease;
        font-size: 0.8rem;
        color: rgba(0, 0, 0, 0.8);
        `;

                // Just file name, no icon (use listName if available)
                const fileName = document.createElement('span');
                fileName.style.cssText = `
        flex: 1;
        font-weight: 500;
        `;
                fileName.textContent = file.listName || file.name;

                fileRow.appendChild(fileName);

                // Hover effect
                fileRow.addEventListener('mouseover', () => {
                    fileRow.style.background = themeColor + '15';
                });
                fileRow.addEventListener('mouseout', () => {
                    fileRow.style.background = 'transparent';
                });

                // Click to select
                fileRow.addEventListener('click', (e) => {
                    e.stopPropagation();
                    filesColumn.querySelectorAll('.desktop-column-file').forEach(el => {
                        el.style.background = 'transparent';
                        el.style.border = 'none';
                    });
                    fileRow.style.background = themeColor + '20';
                    fileRow.style.border = `1px solid ${themeColor} 40`;

                    // On mobile, single tap opens
                    if (isMobile() || isTouchDevice) {
                        setTimeout(() => {
                            openIssue(issueNum);
                            setTimeout(() => {
                                openFileWithSize(itemNum, file.id, file.size);
                            }, 500);
                        }, 150);
                    }
                });

                // Double-click to open file
                fileRow.addEventListener('dblclick', (e) => {
                    e.stopPropagation();
                    if (isMobile() || isTouchDevice) return;
                    // Open the issue first, then open the file
                    openIssue(issueNum);
                    setTimeout(() => {
                        openFileWithSize(itemNum, file.id, file.size);
                    }, 500);
                });

                filesColumn.appendChild(fileRow);
            });
        }

        // Use global items array to build issues list (filter only issues 1-10)
        const issueItemsList = items.filter(item => typeof item.number === 'number' && item.number >= 1 && item.number <= 10);

        // Add each issue as a row item
        issueItemsList.forEach((itemData, i) => {
            const issueItem = document.createElement('div');
            issueItem.className = 'folder-item desktop-column-issue';
            issueItem.dataset.number = itemData.number;
            issueItem.dataset.issue = itemData.number;
            issueItem.style.cssText = `
        position: relative!important;
        left: auto!important;
        top: auto!important;
        display: flex!important;
        flex-direction: row;
        align-items: center;
        gap: 12px;
        padding: 8px;
        margin-bottom: 2px;
        border-radius: 6px;
        cursor: pointer;
        transition: all 0.2s ease;
        color: rgba(0, 0, 0, 0.8);
        `;
            issueItem.style.animationDelay = `${i * 0.04}s`;

            // Get theme color for this issue
            const theme = issueThemes[itemData.number];
            const themeColor = theme?.primaryColor || '#333333';

            // Create folder icon (same as desktop)
            const icon = document.createElement('div');
            icon.className = 'folder-icon';
            const baseSize = itemData.size || 100;
            const aspectRatio = itemData.aspectRatio || 1;
            const scaledSize = Math.max(baseSize * 0.15, 28);
            const scaledWidth = scaledSize;
            const scaledHeight = scaledSize * aspectRatio;

            icon.style.cssText = `
        width: ${scaledWidth}px;
        height: ${scaledHeight}px;
        min-width: ${scaledWidth}px;
        min-height: ${scaledHeight}px;
        background-image: url('${itemData.imageUrl}');
        background-size: cover;
        background-position: center;
        background-color: #ccc;
        border-radius: 4px;
        flex: 0 0 auto;
        `;

            // Create label
            const label = document.createElement('div');
            label.className = 'folder-label';
            label.style.paddingLeft = '20px';
            label.style.cssText = `
        position: relative!important;
        top: auto!important;
        left: auto!important;
        transform: none!important;
        text-align: left;
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 2px;
        `;
            label.innerHTML = `
            <span class="folder-number" style = "font-size: 0.65rem; opacity: 0.6;" > ${getIssueLabel(itemData.number).toUpperCase()}</span >
                <span class="folder-title" style="font-size: 0.85rem; font-weight: 600;">${itemData.title}</span>
        `;

            issueItem.appendChild(icon);
            issueItem.appendChild(label);

            // Hover effect - use CSS class
            issueItem.addEventListener('mouseover', () => {
                if (!issueItem.classList.contains('selected')) {
                    issueItem.classList.add('hovered');
                }
            });
            issueItem.addEventListener('mouseout', () => {
                issueItem.classList.remove('hovered');
            });

            // Click handler - single click opens the issue pane directly
            issueItem.addEventListener('click', (e) => {
                e.stopPropagation();

                // Add selection styling to this issue
                issueItem.classList.add('selected');

                // Update selected issue number
                selectedIssueNum = itemData.number;

                // Open the issue pane directly on single click
                setTimeout(() => {
                    openIssuePane(itemData.number);
                }, 150);
            });

            issuesColumn.appendChild(issueItem);
        });

        // Append all columns
        container.appendChild(issuesColumn);
        container.appendChild(itemsColumn);
        container.appendChild(filesColumn);
        return;
    }

    // Clear container and set up proper flex layout for columns
    container.innerHTML = '';
    container.style.cssText = `
        display: flex!important;
        flex-direction: row!important;
        gap: 0!important;
        height: 100% !important;
        overflow-x: auto!important;
        `;

    // Use the global currentIssueNumber variable
    const currentIssue = currentIssueNumber;

    // Get theme for current issue
    const currentTheme = currentIssue && issueThemes[currentIssue] ? issueThemes[currentIssue] : null;
    const themeColor = currentTheme ? currentTheme.primaryColor : '#FF8C00';

    // Track selected item
    let selectedItemNum = null;

    // First column: Show all available issues with icons (like desktop)
    const issuesColumn = document.createElement('div');
    issuesColumn.className = 'column-panel';
    issuesColumn.id = 'paneColumnsIssues';

    // No header - columns scroll infinitely like list view

    // Use global items array to build issues list with icons (filter only issues 1-10)
    const issueItemsList = items.filter(item => typeof item.number === 'number' && item.number >= 1 && item.number <= 10);

    issueItemsList.forEach((issueData, i) => {
        const issueNum = issueData.number;
        const isSelected = issueNum === currentIssue;

        // Get this issue's theme color
        const issueTheme = issueThemes[issueNum];
        const issueThemeColor = issueTheme?.primaryColor || '#FF8C00';

        const issueItem = document.createElement('div');
        issueItem.className = 'folder-item pane-column-issue' + (isSelected ? ' selected' : '');
        issueItem.dataset.number = issueNum;
        issueItem.dataset.issue = issueNum;
        issueItem.style.cssText = `
        position: relative!important;
        left: auto!important;
        top: auto!important;
        display: flex!important;
        flex-direction: row;
        align-items: center;
        gap: 12px;
        padding: 8px;
        padding-left: 12px;
        margin-bottom: 2px;
        border-radius: 6px;
        cursor: pointer;
        transition: all 0.2s ease;
        border-left: 3px solid transparent;
        `;

        // Create folder icon (same as desktop, scaled)
        const icon = document.createElement('div');
        icon.className = 'folder-icon';
        const baseSize = issueData.size || 100;
        const aspectRatio = issueData.aspectRatio || 1;
        const scaledSize = Math.max(baseSize * 0.12, 24);
        const scaledWidth = scaledSize;
        const scaledHeight = scaledSize * aspectRatio;

        icon.style.cssText = `
        width: ${scaledWidth}px;
        height: ${scaledHeight}px;
        min-width: ${scaledWidth}px;
        min-height: ${scaledHeight}px;
        background-image: url('${issueData.imageUrl}');
        background-size: cover;
        background-position: center;
        background-color: #666;
        border-radius: 4px;
        flex: 0 0 auto;
        `;

        // Create label
        const label = document.createElement('div');
        label.className = 'folder-label';
        label.style.cssText = `
        position: relative!important;
        top: auto!important;
        left: auto!important;
        transform: none!important;
        text-align: left;
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 2px;
        `;
        label.innerHTML = `
            <span class="folder-number" style = "font-size: 0.6rem; opacity: 0.7;" > ${getIssueLabel(issueNum).toUpperCase()}</span >
                <span class="folder-title" style="font-size: 0.75rem; font-weight: ${isSelected ? '700' : '500'}; color: ${isSelected ? issueThemeColor : 'inherit'};">${issueData.title}</span>
        `;

        issueItem.appendChild(icon);
        issueItem.appendChild(label);

        // Hover effect - use CSS class
        issueItem.addEventListener('mouseover', () => {
            if (!issueItem.classList.contains('selected')) {
                issueItem.classList.add('hovered');
            }
        });
        issueItem.addEventListener('mouseout', () => {
            issueItem.classList.remove('hovered');
        });

        // Click to navigate to different issue (stays in columns view)
        issueItem.addEventListener('click', (e) => {
            e.stopPropagation();
            if (issueNum !== currentIssue) {
                // Open the issue pane for this issue-it will use current view mode (columns)
                openIssuePane(issueNum);
            }
        });

        issuesColumn.appendChild(issueItem);
    });

    // Second column: Show current issue items with icons
    const itemsColumn = document.createElement('div');
    itemsColumn.className = 'column-panel';
    itemsColumn.id = 'paneColumnsItems';

    // No header - columns scroll infinitely like list view

    // Third column: Show files for selected item (just names, no icons)
    const filesColumn = document.createElement('div');
    filesColumn.className = 'column-panel';
    filesColumn.id = 'paneColumnsFiles';

    // No header - columns scroll infinitely like list view

    // Function to populate files column with CONTENT (Issue Pane)
    function populateFilesColumn(itemNum) {
        // Clear files column (no header now)
        filesColumn.innerHTML = '';

        // Check if this item is restricted from showing content in columns view
        if (typeof isItemRestricted === 'function' && isItemRestricted(currentIssueNumber, itemNum)) {
            const restrictedMsg = document.createElement('div');
            restrictedMsg.className = 'column-placeholder';
            restrictedMsg.style.cssText = `
                padding: 40px 20px;
                font-size: 0.85rem;
                color: ${themeColor};
                opacity: 0.5;
                text-align: center;
                font-style: italic;
            `;
            restrictedMsg.textContent = 'View in Icons mode to open this item';
            filesColumn.appendChild(restrictedMsg);
            return;
        }

        const key = `${currentIssueNumber}-${itemNum}`;
        const files = itemFiles[key];

        // Remove centered class by default
        filesColumn.classList.remove('all-non-default-panels');

        if (!files || files.length === 0) {
            const emptyMsg = document.createElement('div');
            emptyMsg.className = 'column-placeholder';
            emptyMsg.style.cssText = `
        padding: 12px;
        font-size: 0.8rem;
        color: ${themeColor};
        opacity: 0.4;
        text-align: center;
        font-style: italic;
        `;
            emptyMsg.textContent = 'No files in this item';
            filesColumn.appendChild(emptyMsg);
            return;
        }

        // Check if ALL files have non-default panel types (letterprint, audio, small text, etc.)
        // Default panels are those WITHOUT a panelType, or with panelType of 'panel-text' or similar default
        const nonDefaultPanelTypes = ['letterprint-panel', 'audio-panel', 'letterprint-image-panel', 'small-text-panel'];
        const allNonDefault = files.every(file => {
            return file.panelType && nonDefaultPanelTypes.some(pt => file.panelType.includes(pt.replace('-panel', '')));
        });

        if (allNonDefault) {
            filesColumn.classList.add('all-non-default-panels');
        }

        files.forEach((file, idx) => {
            const fileContainer = document.createElement('div');
            fileContainer.className = `file-content-preview ${file.panelType || ''}`;
            fileContainer.style.cssText = `
                margin-bottom: 32px;
                padding-bottom: 32px;
                border-bottom: 1px solid rgba(255, 255, 255, 0.15);
            `;

            // Extract title from content (h2 or h3)
            let titleText = '';
            let contentWithoutTitle = file.content || '';
            if (file.content) {
                const tempDiv = document.createElement('div');
                tempDiv.innerHTML = file.content;
                const titleEl = tempDiv.querySelector('h2, h3');
                if (titleEl) {
                    titleText = titleEl.textContent;
                    titleEl.remove();
                    contentWithoutTitle = tempDiv.innerHTML;
                }
            }

            // Handle special types (audio, video) - no 3-column layout
            if (file.type === 'audio' || file.type === 'video') {
                const contentDiv = document.createElement('div');
                contentDiv.className = 'content-wrapper media-content';
                contentDiv.style.color = themeColor;

                if (file.type === 'audio') {
                    contentDiv.innerHTML = `
                        <div class="media-wrapper">
                            <audio controls>
                                <source src="${file.url || ''}" type="audio/mpeg">
                            </audio>
                        </div>
                    `;
                } else {
                    contentDiv.innerHTML = `
                        <video controls>
                            <source src="${file.url || ''}" type="video/mp4">
                        </video>
                    `;
                }
                if (file.content) {
                    const wrapper = document.createElement('div');
                    wrapper.className = 'media-description';
                    wrapper.innerHTML = file.content;
                    contentDiv.appendChild(wrapper);
                }
                fileContainer.appendChild(contentDiv);
            } else {
                // DEFAULT RENDERING: Single column layout for column view

                const contentDiv = document.createElement('div');
                contentDiv.className = 'content-wrapper';
                contentDiv.style.color = themeColor;

                // Show title if exists
                if (titleText) {
                    const titleEl = document.createElement('h3');
                    titleEl.className = 'file-title';
                    titleEl.textContent = titleText;
                    contentDiv.appendChild(titleEl);
                }

                // Show main image if url exists
                if (file.url) {
                    const img = document.createElement('img');
                    img.className = 'file-image';
                    img.src = file.url;
                    contentDiv.appendChild(img);
                }

                // Show content (without title)
                if (contentWithoutTitle) {
                    const wrapper = document.createElement('div');
                    wrapper.className = 'content-text';
                    wrapper.innerHTML = contentWithoutTitle;

                    contentDiv.appendChild(wrapper);
                }

                // Fallback if neither url nor content
                if (!file.url && !contentWithoutTitle) {
                    const fallback = document.createElement('div');
                    fallback.className = 'fallback-message';
                    fallback.innerHTML = `<em>File available. Double-click to open.</em>`;
                    contentDiv.appendChild(fallback);
                }

                fileContainer.appendChild(contentDiv);
            }

            // Click handler to open full file
            fileContainer.addEventListener('dblclick', function (e) {
                e.stopPropagation();
                createFloatingPanel(file, itemNum);
            });

            filesColumn.appendChild(fileContainer);
        });
    }

    // Add current issue items to second column
    currentIssueItems.forEach((itemData, idx) => {
        const itemEl = document.createElement('div');
        itemEl.className = 'folder-item pane-column-item';
        itemEl.dataset.number = itemData.number;
        itemEl.style.cssText = `
        position: relative!important;
        left: auto!important;
        top: auto!important;
        display: flex!important;
        flex-direction: row;
        align-items: center;
        gap: 12px;
        padding: 8px;
        margin-bottom: 2px;
        border-radius: 6px;
        cursor: pointer;
        transition: all 0.2s ease;
        `;

        // Create the icon with content type detection (same as icons view)
        const baseSize = itemData.size || 100;
        const aspectRatio = itemData.aspectRatio || 1;
        const scaledSize = Math.max(baseSize * 0.25, 24);
        const scaledWidth = scaledSize;
        const scaledHeight = scaledSize * aspectRatio;

        // Use helper function to create icon with proper content type
        const { icon, contentType } = createItemIcon(itemData, currentIssue, scaledWidth, scaledHeight);

        // Add content type classes to item element for CSS styling
        if (contentType) {
            itemEl.classList.add('file-item', contentType, `item-${itemData.number}`);
            itemEl.dataset.contentType = contentType;
            // CRITICAL: Set data-icon-type for CSS icon selectors
            itemEl.dataset.iconType = contentType;
        }

        // Mark restricted items as non-clickable (issue pane columns mode)
        if (typeof isItemRestricted === 'function' && isItemRestricted(currentIssue, itemData.number)) {
            itemEl.classList.add('non-clickable');
            itemEl.style.cursor = 'default';
            itemEl.style.pointerEvents = 'none';
        }

        itemEl.appendChild(icon);

        // Add item text-use folder-label class so CSS handles the color per issue
        const textWrapper = document.createElement('div');
        textWrapper.className = 'folder-label';
        textWrapper.style.cssText = `
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 2px;
        `;
        textWrapper.innerHTML = `
            <span class="folder-number" style = "font-size: 0.6rem; opacity: 0.7;" > ITEM ${itemData.number}</span >
                <span class="folder-title" style="font-size: 0.75rem; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; display: block;">${itemData.title.replace(/<br>/g, ' ')}</span>
        `;
        itemEl.appendChild(textWrapper);

        // Hover effect - use CSS class
        itemEl.addEventListener('mouseover', () => {
            if (!itemEl.classList.contains('selected')) {
                itemEl.classList.add('hovered');
            }
        });
        itemEl.addEventListener('mouseout', () => {
            itemEl.classList.remove('hovered');
        });

        // Click handler-populate files column
        itemEl.addEventListener('click', (e) => {
            e.stopPropagation();

            // Update selection styling - use class for CSS-based styling
            itemsColumn.querySelectorAll('.pane-column-item').forEach(el => {
                el.classList.remove('selected');
            });
            itemEl.classList.add('selected');

            selectedItemNum = itemData.number;
            populateFilesColumn(itemData.number);

            // Update breadcrumb to show selected item
            if (typeof updatePaneTitleBreadcrumb === 'function') {
                updatePaneTitleBreadcrumb(currentIssueNumber, itemData.number, itemData.title.replace(/<br>/g, ' '));
            }

            // On mobile: single tap opens directly (if has files)
            if (isMobile() || isTouchDevice) {
                const key = `${currentIssueNumber}-${itemData.number}`;
                if (itemFiles[key]) {
                    setTimeout(() => {
                        openAllFilePanes(itemData.number);
                    }, 150);
                }
            }
        });

        // Double-click in columns view - files are already shown in third column, no action needed
        itemEl.addEventListener('dblclick', (e) => {
            e.stopPropagation();
            // In columns view, single click populates the files column - double click does nothing extra
        });

        itemsColumn.appendChild(itemEl);
    });

    // Add placeholder for files column
    const filesPlaceholder = document.createElement('div');
    filesPlaceholder.className = 'column-placeholder';
    const paneTheme = issueThemes[currentIssueNumber] || issueThemes[1];
    const paneThemeColor = paneTheme?.primaryColor || '#FAFAFA';
    filesPlaceholder.style.cssText = `
        padding: 12px;
        font-size: 0.8rem;
        color: ${paneThemeColor};
        opacity: 0.6;
        text-align: center;
        font-style: italic;
        `;
    filesPlaceholder.textContent = 'Select an item to view files';
    filesColumn.appendChild(filesPlaceholder);

    // Append all columns
    container.appendChild(issuesColumn);
    container.appendChild(itemsColumn);
    container.appendChild(filesColumn);
}

function reorganizeAsGallery(container, isMainDesktop) {
    // For main desktop, build gallery with same layout as issues (preview + info + thumbnails)
    if (isMainDesktop) {
        container.innerHTML = '';

        // Use global items array (filter to issues 1-10)
        const issueItems = items.filter(item => typeof item.number === 'number' && item.number >= 1 && item.number <= 10);

        // Create main content area (for preview + thumbnails)
        const mainContent = document.createElement('div');
        mainContent.className = 'gallery-main-content';

        // Create gallery structure-no background colors (transparent)
        const preview = document.createElement('div');
        preview.className = 'gallery-preview';
        preview.style.background = 'transparent';

        const info = document.createElement('div');
        info.className = 'gallery-info';
        info.style.cssText = 'color: #333; background: transparent;';

        const thumbnails = document.createElement('div');
        thumbnails.className = 'gallery-thumbnails';
        thumbnails.style.background = 'transparent';

        // Add Issue 3 (index 2) as the default selected item in preview
        const defaultIndex = 2; // Issue 3
        const firstItemData = issueItems[defaultIndex] || issueItems[0];
        const previewItem = document.createElement('div');
        previewItem.className = 'folder-item';
        previewItem.dataset.issue = firstItemData?.number;
        previewItem.dataset.number = firstItemData?.number;
        previewItem.style.cssText = `
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 100%;
        position: relative;
        `;

        const previewIcon = document.createElement('div');
        previewIcon.className = 'folder-icon';
        const firstImageUrl = firstItemData?.imageUrl;
        const firstAspectRatio = firstItemData?.aspectRatio || 1;
        const previewWidth = Math.min(500, window.innerWidth * 0.4);
        const previewHeight = previewWidth * firstAspectRatio;

        previewIcon.style.cssText = `
        width: ${previewWidth}px;
        height: ${previewHeight}px;
        max-width: 90%;
        max-height: 90%;
        background-size: cover;
        background-position: center;
        background-image: url('${firstImageUrl}');
        background-color: #ccc;
        `;
        previewItem.appendChild(previewIcon);
        preview.appendChild(previewItem);

        // Add info for first item-use subtitle as year
        if (firstItemData) {
            info.innerHTML = `
            <div class="gallery-info-item" >
                    <div class="gallery-info-title" style="color: #333;">${firstItemData.title}</div>
                    <div class="gallery-info-value" style="opacity: 0.7; color: #333;">${firstItemData.subtitle || ''}</div>
                </div >
                <div class="gallery-info-divider" style="background: rgba(0, 0, 0, 0.1);"></div>
                <div class="gallery-info-item">
                    <div class="gallery-info-label" style="color: #666;">ISSUE NUMBER</div>
                    <div class="gallery-info-value" style="color: #333;">${firstItemData.number}</div>
                </div>
                <div class="gallery-info-item">
                    <div class="gallery-info-label" style="color: #666;">YEAR</div>
                    <div class="gallery-info-value" style="color: #333;">${firstItemData.subtitle || ''}</div>
                </div>
        `;
        }

        // Add all items to thumbnails with uniform sizing
        const desktopThumbSize = 60; // Fixed uniform size for all thumbnails
        issueItems.forEach((itemData, index) => {
            if (!itemData) return;

            const imageUrl = itemData.imageUrl;

            // Use proper folder-item structure so CSS styling is inherited
            const thumbContainer = document.createElement('div');
            thumbContainer.className = 'gallery-thumbnail-item folder-item';
            thumbContainer.dataset.issue = itemData.number;
            thumbContainer.dataset.number = itemData.number;
            thumbContainer.style.cssText = `
        width: ${desktopThumbSize}px;
        height: ${desktopThumbSize}px;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        padding: 0;
        background: transparent;
        overflow: visible;
        position: relative;
        `;

            // Use proper folder-icon class so issue-specific CSS is applied
            const thumbIcon = document.createElement('div');
            thumbIcon.className = 'folder-icon';
            thumbIcon.style.cssText = `
        width: 100%;
        height: 100%;
        background-size: cover;
        background-position: center;
        background-image: url('${imageUrl}');
        `;
            thumbContainer.appendChild(thumbIcon);

            if (index === defaultIndex) {
                thumbContainer.classList.add('active');
            }
            
            // Click handler - single click opens the issue directly in gallery view
            thumbContainer.addEventListener('click', (e) => {
                e.stopPropagation();

                // Mark as active
                thumbContainer.classList.add('active');

                // Open issue after brief visual feedback
                setTimeout(() => {
                    if (window.openIssuePane) {
                        openIssuePane(itemData.number);
                    } else if (window.openItem) {
                        openItem(itemData.number);
                    }
                }, 150);

                // Update preview-use proper folder-item structure
                preview.innerHTML = '';
                const newPreviewContainer = document.createElement('div');
                newPreviewContainer.className = 'folder-item';
                newPreviewContainer.dataset.issue = itemData.number;
                newPreviewContainer.dataset.number = itemData.number;
                newPreviewContainer.style.cssText = `
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 100%;
        position: relative;
        `;

                const newPreviewIcon = document.createElement('div');
                newPreviewIcon.className = 'folder-icon';
                const clickedAspectRatio = itemData.aspectRatio || 1;
                const newPreviewWidth = Math.min(500, window.innerWidth * 0.4);
                const newPreviewHeight = newPreviewWidth * clickedAspectRatio;

                newPreviewIcon.style.cssText = `
        width: ${newPreviewWidth}px;
        height: ${newPreviewHeight}px;
        max-width: 90%;
        max-height: 90%;
        background-size: cover;
        background-position: center;
        background-image: url('${imageUrl}');
        background-color: #ccc;
        `;
                newPreviewContainer.appendChild(newPreviewIcon);
                preview.appendChild(newPreviewContainer);

                // Update info-use subtitle as year
                info.innerHTML = `
            <div class="gallery-info-item" >
                        <div class="gallery-info-title" style="color: #333;">${itemData.title}</div>
                        <div class="gallery-info-value" style="opacity: 0.7; color: #333;">${itemData.subtitle || ''}</div>
                    </div >
                    <div class="gallery-info-divider" style="background: rgba(0, 0, 0, 0.1);"></div>
                    <div class="gallery-info-item">
                        <div class="gallery-info-label" style="color: #666;">ISSUE NUMBER</div>
                        <div class="gallery-info-value" style="color: #333;">${itemData.number}</div>
                    </div>
                    <div class="gallery-info-item">
                        <div class="gallery-info-label" style="color: #666;">YEAR</div>
                        <div class="gallery-info-value" style="color: #333;">${itemData.subtitle || ''}</div>
                    </div>
        `;

                // Update active thumbnail
                thumbnails.querySelectorAll('.gallery-thumbnail-item').forEach(t => {
                    t.classList.remove('active');
                });
                thumbContainer.classList.add('active');
            });


            thumbnails.appendChild(thumbContainer);
        });

        // Append all sections
        mainContent.appendChild(preview);
        mainContent.appendChild(thumbnails);
        container.appendChild(mainContent);
        container.appendChild(info);

        return;
    }

    // For issues, use currentIssueItems array
    if (currentIssueItems.length === 0) {
        return;
    }

    // Clear container
    container.innerHTML = '';

    // Create panels area at the top for displaying open file panels in gallery view
    const panelsArea = document.createElement('div');
    panelsArea.className = 'gallery-panels-area';
    panelsArea.id = 'galleryPanelsArea';

    // Create main content area (for preview + thumbnails)
    const mainContent = document.createElement('div');
    mainContent.className = 'gallery-main-content';

    // Create gallery structure
    const preview = document.createElement('div');
    preview.className = 'gallery-preview';

    const info = document.createElement('div');
    info.className = 'gallery-info';

    const thumbnails = document.createElement('div');
    thumbnails.className = 'gallery-thumbnails';

    // Get first NON-RESTRICTED item data for initial display
    let firstItemData = currentIssueItems[0];
    let firstItemIndex = 0;
    for (let i = 0; i < currentIssueItems.length; i++) {
        const item = currentIssueItems[i];
        if (item && !(typeof isItemRestricted === 'function' && isItemRestricted(currentIssueNumber, item.number))) {
            firstItemData = item;
            firstItemIndex = i;
            break;
        }
    }

    // Add all items to thumbnails with uniform sizing
    const thumbSize = 60; // Fixed uniform size for all thumbnails
    currentIssueItems.forEach((itemData, index) => {
        if (!itemData) return;

        // Check if this item is restricted
        const isRestricted = typeof isItemRestricted === 'function' && isItemRestricted(currentIssueNumber, itemData.number);

        // Create thumbnail container with fixed uniform size
        const thumbContainer = document.createElement('div');
        // Don't add hover class for restricted items
        thumbContainer.className = isRestricted
            ? 'gallery-thumbnail-item folder-item non-clickable'
            : `gallery-thumbnail-item folder-item issue-${currentIssueNumber}-hover`;
        thumbContainer.dataset.number = itemData.number;
        thumbContainer.style.cssText = `
        width: ${thumbSize}px;
        height: ${thumbSize}px;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: ${isRestricted ? 'default' : 'pointer'};
        transition: all 0.2s ease;
        border-radius: 6px;
        border: 3px solid transparent;
        padding: 0;
        background: rgba(0, 0, 0, 0.3);
        overflow: hidden;
        ${isRestricted ? 'pointer-events: none;' : ''}
        `;

        // Mark the first non-restricted item as active
        if (index === firstItemIndex) {
            thumbContainer.classList.add('active');
            thumbContainer.style.borderColor = 'rgba(255, 255, 255, 0.4)';
            thumbContainer.style.background = 'rgba(255, 255, 255, 0.15)';
        }

        // Use helper function to create icon with proper content type (same as other views)
        const { icon: thumbIcon, contentType } = createItemIcon(itemData, currentIssueNumber, thumbSize, thumbSize);

        // Add content type classes (same as issuePane.js)
        if (contentType) {
            thumbContainer.classList.add('file-item', contentType);
            thumbContainer.classList.add(`item-${itemData.number}`);
            thumbContainer.dataset.contentType = contentType;
            // CRITICAL: Set data-icon-type for CSS icon selectors
            thumbContainer.dataset.iconType = contentType;
        }

        // Override icon sizing for gallery thumbnails
        thumbIcon.style.width = '100%';
        thumbIcon.style.height = '100%';
        thumbIcon.style.minWidth = '';
        thumbIcon.style.minHeight = '';
        thumbIcon.style.borderRadius = '3px';

        thumbContainer.appendChild(thumbIcon);

        // Click handler - single click shows item files in preview area (gallery-style navigation)
        thumbContainer.addEventListener('click', (e) => {
            e.stopPropagation();

            // Check if this item is restricted from opening
            if (typeof isItemRestricted === 'function' && isItemRestricted(currentIssueNumber, itemData.number)) {
                return;
            }

            // Update active thumbnail styling - use CSS class
            thumbnails.querySelectorAll('.gallery-thumbnail-item').forEach(t => {
                t.classList.remove('selected');
            });
            thumbContainer.classList.add('selected');

            // Update breadcrumb to show selected item
            if (typeof updatePaneTitleBreadcrumb === 'function') {
                const itemTitle = (itemData.title || itemData.name || '').replace(/<br>/g, ' ').trim();
                updatePaneTitleBreadcrumb(currentIssueNumber, itemData.number, itemTitle);
            }

            // Get files for this item
            const key = `${currentIssueNumber}-${itemData.number}`;
            const files = itemFiles[key] || [];

            // Show files in preview area with gallery navigation
            showFilesInGalleryPreview(preview, info, files, itemData, currentIssueNumber);
        });

        // Hover effect - use CSS class
        thumbContainer.addEventListener('mouseover', () => {
            if (!thumbContainer.classList.contains('selected')) {
                thumbContainer.classList.add('hovered');
            }
        });

        thumbContainer.addEventListener('mouseout', () => {
            thumbContainer.classList.remove('hovered');
        });

        thumbnails.appendChild(thumbContainer);
    });

    // Append all sections
    container.appendChild(panelsArea);
    mainContent.appendChild(preview);
    mainContent.appendChild(thumbnails);
    container.appendChild(mainContent);
    container.appendChild(info);

    // Move any existing open file panels into the gallery panels area
    moveFilePanelsToGalleryArea();

    // Show first item's files in preview area (instead of showing background image)
    if (firstItemData) {
        const firstKey = `${currentIssueNumber}-${firstItemData.number}`;
        const firstFiles = itemFiles[firstKey] || [];
        showFilesInGalleryPreview(preview, info, firstFiles, firstItemData, currentIssueNumber);

        // Mark the correct thumbnail as selected (the first non-restricted item)
        const allThumbs = thumbnails.querySelectorAll('.gallery-thumbnail-item');
        if (allThumbs[firstItemIndex]) {
            allThumbs[firstItemIndex].classList.add('selected');
        }

        // Update breadcrumb to show first item
        if (typeof updatePaneTitleBreadcrumb === 'function') {
            const itemTitle = (firstItemData.title || firstItemData.name || '').replace(/<br>/g, ' ').trim();
            updatePaneTitleBreadcrumb(currentIssueNumber, firstItemData.number, itemTitle);
        }
    }
}

// Show item files in the gallery preview area with swipe carousel navigation
function showFilesInGalleryPreview(preview, info, files, itemData, issueNumber) {
    // Clear preview and cleanup previous listeners
    if (preview._cleanupKeyboard) {
        preview._cleanupKeyboard();
    }
    if (preview._cleanupScroll) {
        preview._cleanupScroll();
    }
    preview.innerHTML = '';

    // Track active item number for CSS targeting
    preview.dataset.activeItem = itemData.number;

    // Get theme colors
    const theme = issueThemes[issueNumber] || {};
    const themeColor = theme.primaryColor || '#0a0a0a';

    // If no files, show item image as fallback
    if (!files || files.length === 0) {
        const noFilesContainer = document.createElement('div');
        noFilesContainer.style.cssText = `
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            width: 100%;
            height: 100%;
        `;
        noFilesContainer.innerHTML = `
            <div style="margin-bottom: 16px; font-size: 48px; opacity: 0.3;">📄</div>
            <div>No files available for this item</div>
        `;
        preview.appendChild(noFilesContainer);

        // Update info with no navigation
        updateGalleryInfoWithNav(info, itemData, 0, 0, themeColor, null, null, null);
        return;
    }

    // Track current file index
    let currentFileIndex = 0;

    // Create all file panels in a continuous scroll
    const panelElements = [];
    files.forEach((file, index) => {
        const panelContainer = document.createElement('div');
        panelContainer.className = `gallery-panel-container ${file.panelType || ''}`;
        panelContainer.dataset.index = index;

        // Create panel display for the file
        const panelDisplay = document.createElement('div');
        const isLetterprint = file.panelType && file.panelType.includes('letterprint');
        const isSmallPanel = file.size === 'small';
        panelDisplay.className = 'gallery-panel-display' + (isLetterprint ? ' gallery-letterprint-panel' : '') + (isSmallPanel ? ' small-panel' : '') + (file.panelType ? ` ${file.panelType}` : '');

        // Panel body
        const panelBody = document.createElement('div');
        panelBody.className = 'panel-body';

        // Render content based on file type
        // Handle special types first (audio, video), then default rendering
        if (file.type === 'audio') {
            const audioContainer = document.createElement('div');
            audioContainer.className = 'media-wrapper';
            audioContainer.innerHTML = `
                <audio controls>
                    <source src="${file.url || ''}" type="audio/mpeg">
                </audio>
            `;
            panelBody.appendChild(audioContainer);
            if (file.content) {
                const textDiv = document.createElement('div');
                textDiv.className = 'content-text media-description';
                textDiv.innerHTML = file.content;
                panelBody.appendChild(textDiv);
            }
        } else if (file.type === 'video') {
            const videoContainer = document.createElement('div');
            videoContainer.className = 'media-wrapper';
            videoContainer.innerHTML = `
                <video controls>
                    <source src="${file.url || ''}" type="video/mp4">
                </video>
            `;
            panelBody.appendChild(videoContainer);
            if (file.content) {
                const textDiv = document.createElement('div');
                textDiv.className = 'content-text media-description';
                textDiv.innerHTML = file.content;
                panelBody.appendChild(textDiv);
            }
        } else {
            // DEFAULT RENDERING: Similar typography to column view but single column layout

            // Show main image if url exists
            if (file.url) {
                const img = document.createElement('img');
                img.className = 'gallery-main-image';
                img.src = file.url;
                img.alt = file.name || 'Image';
                img.draggable = false;
                panelBody.appendChild(img);
            }

            // Show content with same typography as column view
            if (file.content) {
                const textDiv = document.createElement('div');
                textDiv.className = 'content-text';
                textDiv.innerHTML = file.content;

                panelBody.appendChild(textDiv);
            }

            // Fallback if neither url nor content
            if (!file.url && !file.content) {
                const fallback = document.createElement('div');
                fallback.className = 'fallback-message';
                fallback.innerHTML = `<em>File available. Double-click to open.</em>`;
                panelBody.appendChild(fallback);
            }
        }

        panelDisplay.appendChild(panelBody);
        panelContainer.appendChild(panelDisplay);
        preview.appendChild(panelContainer);
        panelElements.push(panelContainer);
    });

    // Function to scroll to a specific panel
    function scrollToPanel(index) {
        if (index < 0 || index >= files.length) return;
        currentFileIndex = index;
        panelElements[index].scrollIntoView({ behavior: 'smooth', block: 'start' });
        updateInfoPanel();
    }

    // Function to update the info panel
    function updateInfoPanel() {
        const file = files[currentFileIndex];
        updateGalleryInfoWithNav(info, itemData, currentFileIndex + 1, files.length, themeColor, file.name, goToPrev, goToNext);
    }

    // Navigation functions
    function goToPrev() {
        if (currentFileIndex > 0) {
            scrollToPanel(currentFileIndex - 1);
        }
    }

    function goToNext() {
        if (currentFileIndex < files.length - 1) {
            scrollToPanel(currentFileIndex + 1);
        }
    }

    // Scroll detection to update current panel indicator
    function handleScroll() {
        const previewRect = preview.getBoundingClientRect();
        const previewTop = previewRect.top;

        // Find which panel is most visible
        let closestIndex = 0;
        let closestDistance = Infinity;

        panelElements.forEach((panel, index) => {
            const panelRect = panel.getBoundingClientRect();
            const panelTop = panelRect.top - previewTop;
            const distance = Math.abs(panelTop);

            if (distance < closestDistance) {
                closestDistance = distance;
                closestIndex = index;
            }
        });

        if (closestIndex !== currentFileIndex) {
            currentFileIndex = closestIndex;
            updateInfoPanel();
        }
    }

    preview.addEventListener('scroll', handleScroll);
    preview._cleanupScroll = () => {
        preview.removeEventListener('scroll', handleScroll);
    };

    // Keyboard navigation
    function handleKeyNav(e) {
        // Only respond if gallery view is active
        const galleryPreview = document.querySelector('.gallery-preview');
        if (!galleryPreview) return;

        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            e.preventDefault();
            goToPrev();
        } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
            e.preventDefault();
            goToNext();
        }
    }

    document.addEventListener('keydown', handleKeyNav);
    preview._cleanupKeyboard = () => {
        document.removeEventListener('keydown', handleKeyNav);
    };

    // Update info panel for first file (with navigation)
    updateInfoPanel();
}

// Update gallery info panel with navigation arrows
function updateGalleryInfoWithNav(info, itemData, currentFile, totalFiles, themeColor, fileName, onPrev, onNext) {
    const hasMultipleFiles = totalFiles > 1;

    // Navigation row with arrows and counter
    const navRow = hasMultipleFiles ? `
        <div class="gallery-info-item">
            <div class="gallery-info-label">FILE</div>
            <div class="gallery-file-nav">
                <button class="gallery-info-nav-btn" id="gallery-prev-btn" title="Previous (Arrow keys)">←</button>
                <span class="gallery-file-counter">${currentFile} / ${totalFiles}</span>
                <button class="gallery-info-nav-btn" id="gallery-next-btn" title="Next (Arrow keys)">→</button>
            </div>
        </div>
    ` : (totalFiles > 0 ? `
        <div class="gallery-info-item">
            <div class="gallery-info-label">FILE</div>
            <div class="gallery-info-value">${fileName || `File ${currentFile}`}</div>
        </div>
    ` : '');

    info.innerHTML = `
        <div class="gallery-info-item">
            <div class="gallery-info-title">${itemData.title.replace(/<br>/g, ' ')}</div>
            <div class="gallery-info-value" style="opacity: 0.8">${itemData.subtitle || ''}</div>
        </div>
        <div class="gallery-info-divider"></div>
        <div class="gallery-info-item">
            <div class="gallery-info-label">ITEM NUMBER</div>
            <div class="gallery-info-value">${itemData.number}</div>
        </div>
        ${navRow ? '<div class="gallery-info-divider"></div>' + navRow : ''}
    `;

    // Attach event listeners to nav buttons
    if (hasMultipleFiles && onPrev && onNext) {
        const prevBtn = info.querySelector('#gallery-prev-btn');
        const nextBtn = info.querySelector('#gallery-next-btn');

        if (prevBtn) {
            prevBtn.onclick = onPrev;
            prevBtn.disabled = currentFile === 1;
        }
        if (nextBtn) {
            nextBtn.onclick = onNext;
            nextBtn.disabled = currentFile === totalFiles;
        }
    }
}

// Move file panels to gallery area when in gallery view (legacy - keeping for backwards compat)
function moveFilePanelsToGalleryArea() {
    const galleryPanelsArea = document.getElementById('galleryPanelsArea');
    if (!galleryPanelsArea) return;

    // Find all open file panels for the current issue
    const openPanels = document.querySelectorAll(`.file-panel[id^="panel-issue${currentIssueNumber}-"]`);

    if (openPanels.length === 0) {
        galleryPanelsArea.style.display = 'none';
        return;
    }

    galleryPanelsArea.style.display = 'flex';

    // Move panels to gallery area and style them for neat grid display
    openPanels.forEach((panel, index) => {
        // Store original styles so we can restore them when leaving gallery view
        if (!panel.dataset.originalStyles) {
            panel.dataset.originalStyles = panel.style.cssText;
            panel.dataset.originalParent = panel.parentElement?.id || 'floatingPanelsContainer';
        }

        // Reset panel styles for gallery display
        panel.style.position = 'relative';
        panel.style.left = 'auto';
        panel.style.top = 'auto';
        panel.style.transform = 'none';
        panel.style.margin = '8px';
        panel.style.maxWidth = '300px';
        panel.style.maxHeight = '250px';
        panel.style.overflow = 'auto';
        panel.style.flexShrink = '0';

        // Move to gallery panels area
        galleryPanelsArea.appendChild(panel);
    });
}

// Restore file panels from gallery area back to floating container
function restoreFilePanelsFromGalleryArea() {
    const galleryPanelsArea = document.getElementById('galleryPanelsArea');
    if (!galleryPanelsArea) return;

    const floatingContainer = document.getElementById('floatingPanelsContainer');
    if (!floatingContainer) return;

    // Get all panels in the gallery area
    const panels = galleryPanelsArea.querySelectorAll('.file-panel');

    panels.forEach(panel => {
        // Restore original styles if saved
        if (panel.dataset.originalStyles) {
            panel.style.cssText = panel.dataset.originalStyles;
            delete panel.dataset.originalStyles;
            delete panel.dataset.originalParent;
        }

        // Move back to floating container
        floatingContainer.appendChild(panel);
    });
}

// Open issue from inline link (for About ASPEN text links)
function openIssueFromLink(event, issueNumber) {
    event.preventDefault();

    // Close any open panels first
    document.querySelectorAll('.file-panel').forEach(panel => {
        panel.remove();
    });
    // Reset cascade position
    cascadeIndex = 0;

    // Open the issue pane
    openIssuePane(issueNumber);
}

// Close issue pane and related functions

// Expose to global scope for inline onclick handlers
window.openIssueFromLink = openIssueFromLink;

// Close issue pane
function closeIssuePane(skipHistoryUpdate = false) {
    const pane = document.getElementById('issuePane');
    const paneContent = document.getElementById('paneContent');
    pane.classList.remove('active');
    selectPaneFolder(null);

    // Close the issue description panel
    closeIssueDescriptionPanel();

    // Views panel stays visible on desktop - don't close it

    // Reset to neutral desktop theme
    restoreNeutralTheme();

    // Keep the current view mode - don't reset it
    // The selected view will be applied when opening the next issue
    // Update button states to reflect current mode
    const viewButtons = document.querySelectorAll('.view-icon-btn');
    viewButtons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.mode === currentViewMode) {
            btn.classList.add('active');
        }
    });

    // Reset scroll position
    if (paneContent) {
        paneContent.scrollTop = 0;
    }

    // Restore any desktop panels that were hidden when opening the issue
    if (desktopPanelsHidden) {
        const hiddenPanels = document.querySelectorAll('.file-panel[data-hidden-for-issue="true"]');
        hiddenPanels.forEach(panel => {
            panel.style.display = '';
            delete panel.dataset.hiddenForIssue;
        });
        desktopPanelsHidden = false;
    }

    // Show the main description panel when returning to desktop
    const mainDescPanel = document.querySelector('.main-description-panel');
    if (mainDescPanel) {
        mainDescPanel.style.display = '';
    }

    // Hide all issue panels (panels opened while viewing an issue)
    // These have IDs like "panel-issue5-item2-file0"
    // They will be shown again if user returns to the same issue
    const issuePanels = document.querySelectorAll('.file-panel[id^="panel-issue"]');
    issuePanels.forEach(panel => {
        panel.style.display = 'none';
    });

    // Clear current issue
    currentIssueNumber = null;

    // Clear URL hash (unless triggered by popstate - browser back button)
    if (!skipHistoryUpdate && window.location.hash) {
        history.pushState({ issue: null }, '', window.location.pathname);
    }

    // Refresh the desktop view mode when returning from an issue
    setTimeout(() => {
        // Force a refresh of the view mode on the desktop container
        if (typeof switchViewMode === 'function') {
            switchViewMode(currentViewMode);
        }
    }, 50); // Small delay to allow pane to hide first
}

// Restore neutral desktop theme
function restoreNeutralTheme() {
    const body = document.body;
    const issuePane = document.getElementById('issuePane');
    const statusBar = document.querySelector('.status-bar');

    // Remove all issue classes from body and issuePane
    if (body) {
        for (let i = 1; i <= 10; i++) {
            body.classList.remove(`issue-${i}-active`);
        }
    }
    if (issuePane) {
        for (let i = 1; i <= 10; i++) {
            issuePane.classList.remove(`issue-${i}-active`);
        }
    }

    // Restore neutral desktop background
    if (body) {
        body.style.background = '#F2F3F5';
        body.style.transition = 'background 0.5s ease';
    }

    // Restore neutral status bar
    if (statusBar) {
        statusBar.style.background = '#F2F3F5';
        statusBar.style.borderBottomColor = 'rgba(11, 11, 13, 0.08)';
    }

    // Clear issue date display
    const issueDateDisplay = document.getElementById('issueDateDisplay');
    if (issueDateDisplay) {
        issueDateDisplay.textContent = '';
    }

    // Reset CSS variables to neutral desktop colors
    document.documentElement.style.setProperty('--theme-primary', '#222222');
    document.documentElement.style.setProperty('--theme-secondary', 'rgba(100, 100, 100, 0.8)');
    document.documentElement.style.setProperty('--theme-accent', 'rgba(255, 140, 0, 0.6)');
    document.documentElement.style.setProperty('--theme-bg', '#F2F3F5');
    document.documentElement.style.setProperty('--theme-hover-glow', 'rgba(255, 140, 0, 0.3)');
    document.documentElement.style.setProperty('--theme-selected-glow', 'rgba(255, 140, 0, 0.5)');

    // Restore neutral particles
    const particles = document.querySelectorAll('.particle');
    const neutralParticleColors = ['rgba(255, 255, 255, 0.03)', 'rgba(255, 255, 255, 0.04)', 'rgba(255, 255, 255, 0.03)', 'rgba(255, 255, 255, 0.02)', 'rgba(255, 255, 255, 0.035)'];
    particles.forEach((particle, index) => {
        particle.style.background = `radial-gradient(circle, ${neutralParticleColors[index]} 0%, transparent 70%)`;
    });
}

// Click on modal backdrop to close (not on window content)
document.addEventListener('DOMContentLoaded', () => {
    const pane = document.getElementById('issuePane');
    const paneWindow = document.querySelector('.pane-window');

    pane.addEventListener('click', (e) => {
        if (e.target === pane) {
            closeIssuePane();
        }
    });

    if (paneWindow) {
        paneWindow.addEventListener('click', (e) => {
            e.stopPropagation();
        });
    }
});

// Track item click handler - opens vinyl audio player panel
document.addEventListener('click', (e) => {
    const trackItem = e.target.closest('.track-item[data-audio-url]');
    if (trackItem) {
        e.preventDefault();
        e.stopPropagation();

        const audioUrl = trackItem.dataset.audioUrl;
        const trackTitle = trackItem.dataset.trackTitle;
        const trackDuration = trackItem.dataset.trackDuration;

        // Get position for the new panel near the clicked item
        const rect = trackItem.getBoundingClientRect();
        const x = rect.right + 20;
        const y = rect.top - 50;

        // Call the vinyl audio player function
        if (typeof openAudioPlayerPanelAtPosition === 'function') {
            openAudioPlayerPanelAtPosition(trackTitle, trackDuration, audioUrl, x, y);
        }
    }
});

// ESC key to close pane
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const pane = document.getElementById('issuePane');
        if (pane.classList.contains('active')) {
            closeIssuePane();
        }
    }

    // View mode keyboard shortcuts (only when pane is open)
    const pane = document.getElementById('issuePane');
    if (pane.classList.contains('active')) {
        const modes = ['icons', 'list', 'columns', 'gallery'];
        const key = parseInt(e.key);

        if (key >= 1 && key <= 4) {
            const mode = modes[key - 1];
            switchViewMode(mode);

            // Update active state in icon buttons
            const viewButtons = document.querySelectorAll('.view-icon-btn');
            viewButtons.forEach(btn => {
                btn.classList.remove('active');
                if (btn.dataset.mode === mode) {
                    btn.classList.add('active');
                }
            });
        }
    }
});

// File system: panels, dragging, display modes

// Global function to scroll to a panel by file ID (used for in-content links on mobile)
// On mobile, scrolls to the panel; on desktop, clicks the file element to open/focus it
function scrollToPanel(fileId) {
    const isMobile = window.innerWidth <= 768;

    if (isMobile) {
        // On mobile, find the panel in the floating-panels-container and scroll to it
        // Try multiple selectors to find the panel
        let panel = document.querySelector(`[data-panel-file-id="${fileId}"]`);
        if (!panel) {
            panel = document.querySelector(`[id$="-file${fileId}"]`);
        }
        if (!panel) {
            // Try with the full ID pattern
            panel = document.querySelector(`[id*="file${fileId}"]`);
        }

        if (panel) {
            panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
            panel.style.outline = '3px solid var(--theme-primary, #9370DB)';
            setTimeout(() => {
                panel.style.outline = '';
            }, 1500);
        }
    } else {
        // On desktop, click the file element to open/focus the panel
        const fileEl = document.querySelector(`[data-file-id="${fileId}"]`);
        if (fileEl) {
            fileEl.click();
        }
    }
    return false; // Prevent default link behavior
}

// Make it globally available
window.scrollToPanel = scrollToPanel;

// Helper function to generate consistent panel header HTML
function getPanelHeaderHTML(options = {}) {
    const { headerName = '', titleHTML = '' } = options;
    return `
        <div class="panel-header">
            <div class="panel-controls">
                <button class="panel-control-btn close" title="Close"></button>
            </div>
            ${headerName}
            ${titleHTML}
        </div>
    `;
}

// Helper function to generate consistent resize handles HTML
function getResizeHandlesHTML() {
    return `
        <div class="resize-handle right"></div>
        <div class="resize-handle bottom"></div>
        <div class="resize-handle corner"><svg class="resize-grip-svg" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 1L1 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M15 6L6 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M15 11L11 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></div>
    `;
}

// Helper function to setup close button event listener
function setupPanelCloseButton(panel) {
    const closeBtn = panel.querySelector('.panel-control-btn.close');
    if (closeBtn) {
        closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            closeFilePanel(panel.id);
        });
    }
}

let currentItemFolder = null;
let currentViewTypeInFolder = 'columns'; // 'columns', 'icons'

// Helper function to determine file type class
// Checks both 'type' property and 'panelType' to correctly identify content
function getFileTypeClass(file) {
    // First check explicit type
    if (file.type === 'image') return 'image';
    if (file.type === 'audio') return 'audio';
    if (file.type === 'video') return 'video';
    if (file.type === 'form') return 'text';
    if (file.type === 'ticket') return 'ticket';

    // Default to text
    if (file.type === 'text') return 'text';
    return 'text';
}

// Helper function to create a file element
function createFileElement(file, itemNumber) {
    const fileEl = document.createElement('div');
    const fileType = getFileTypeClass(file);
    fileEl.className = `file-item ${fileType}`;
    fileEl.setAttribute('data-file-id', file.id);

    // Set sizing based on file size property
    const sizeMap = {
        small: 100,
        medium: 130,
        large: 160
    };
    const fileSize = sizeMap[file.size] || 100;

    fileEl.style.cssText = `
        width: ${fileSize}px;
        height: ${fileSize}px;
    `;

    // Create icon wrapper for CSS-based icons
    const iconWrapper = document.createElement('div');
    iconWrapper.className = 'file-icon-wrapper';

    // Set background for image files
    if (fileType === 'image' && file.url) {
        iconWrapper.style.backgroundImage = `url('${file.url}')`;
        iconWrapper.style.backgroundSize = 'cover';
        iconWrapper.style.backgroundPosition = 'center';
    }

    fileEl.appendChild(iconWrapper);

    // Create label
    const label = document.createElement('div');
    label.className = 'file-label';
    const fileName = file.name.replace(/\.[^/.]+$/, "");
    label.textContent = fileName;
    fileEl.appendChild(label);

    // Single-click to select
    fileEl.addEventListener('click', (e) => {
        e.stopPropagation();
        document.querySelectorAll('.file-item, .image-folder-item').forEach(el => {
            el.classList.remove('selected');
        });
        fileEl.classList.add('selected');
    });

    // Double-click to open
    fileEl.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        openFileWithSize(itemNumber, file.id, file.size);
    });

    return fileEl;
}

// Helper function: Navigate to item and display its files with current view mode
function navigateToItem(itemNumber) {
    // Check if item is restricted - if so, don't navigate
    if (typeof isItemRestricted === 'function' && isItemRestricted(currentIssueNumber, itemNumber)) {
        return;
    }

    const currentMode = currentViewMode;

    // Update breadcrumb with current issue theme colors
    // Update breadcrumb with current issue theme colors
    const paneTitle = document.getElementById('paneTitle');
    const item = items.find(i => i.number === currentIssueNumber);
    const issueTitle = item ? item.title.toUpperCase() : `ISSUE ${currentIssueNumber}`;

    // Get item name from issueContents
    const issueItems = issueContents[currentIssueNumber] || [];
    const currentItem = issueItems.find(i => i.number === itemNumber);
    // Use mobileTitle on mobile if available, otherwise use regular title
    const isMobileView = typeof isMobile === 'function' && isMobile();
    const itemName = currentItem
        ? (isMobileView && currentItem.mobileTitle ? currentItem.mobileTitle : currentItem.title.replace(/<br>/g, ' '))
        : '';
    const displayItemName = itemName ? `${itemNumber}. ${itemName}` : `Item ${itemNumber}`;

    // Add marker class to pane content
    const paneContent = document.getElementById('paneContent');
    if (paneContent) paneContent.classList.add('item-view-active');

    paneTitle.innerHTML = `
        <span class="pane-breadcrumb">
            <span class="pane-breadcrumb-item pane-breadcrumb-aspen" title="Return to Desktop">ASPEN</span>
            <span class="pane-breadcrumb-separator">›</span>
            <span class="pane-breadcrumb-item pane-breadcrumb-issue" id="navBreadcrumbIssue" title="Return to Issue">${getIssueLabel(currentIssueNumber).toUpperCase()}<span class="pane-breadcrumb-issue-title"> [${issueTitle}]</span></span>
            <span class="pane-breadcrumb-separator">›</span>
            <span class="pane-breadcrumb-item active">${displayItemName}</span>
        </span>
    `;

    // Re-attach ASPEN listener (click + touch for mobile)
    const aspenBreadcrumb = paneTitle.querySelector('.pane-breadcrumb-aspen');
    if (aspenBreadcrumb) {
        const handleAspenClick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            closeIssuePane();
        };
        aspenBreadcrumb.addEventListener('click', handleAspenClick);
        aspenBreadcrumb.addEventListener('touchend', handleAspenClick);
    }

    // Attach ISSUE listener (click + touch for mobile)
    const breadcrumbIssue = document.getElementById('navBreadcrumbIssue');
    if (breadcrumbIssue) {
        const handleIssueClick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (window.exitItemView) {
                exitItemView();
            } else {
                // Fallback if function not found
                openIssuePane(currentIssueNumber);
            }
        };
        breadcrumbIssue.addEventListener('click', handleIssueClick);
        breadcrumbIssue.addEventListener('touchend', handleIssueClick);
    }

    // Display files in current view mode
    const container = document.getElementById('paneFoldersContainer');
    const key = `${currentIssueNumber}-${itemNumber}`;
    const files = itemFiles[key];

    if (!files || files.length === 0) {
        container.innerHTML = '<div style="padding: 20px; text-align: center; color: rgba(255,255,255,0.5);">No files in this item</div>';
        return;
    }

    // Clear and display based on view mode
    container.innerHTML = '';

    switch (currentMode) {
        case 'icons':
            displayFilesAsIcons(itemNumber, files, container);
            break;
        case 'list':
            displayFilesAsList(itemNumber, files, container);
            break;
        case 'columns':
            displayFilesAsColumns(itemNumber, files, container);
            break;
        case 'gallery':
            displayFilesAsGallery(itemNumber, files, container);
            break;
    }

    // Mark that we're in item view
    currentItemFolder = itemNumber;
}

function closeFilePreview() {
    const panel = document.getElementById('filePreviewPanel');
    panel.classList.remove('active');
}

// Escape HTML to prevent injection
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// Display files as icons grid
function displayFilesAsIcons(itemNumber, files, container) {
    container.classList.add('mode-icons');

    const grid = document.createElement('div');
    grid.style.cssText = `
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
        grid-auto-rows: minmax(150px, auto);
        gap: 30px;
        padding: 16px;
        overflow-y: auto;
        flex: 1;
    `;

    files.forEach(file => {
        const fileEl = createFileElement(file, itemNumber);
        grid.appendChild(fileEl);
    });

    container.appendChild(grid);
}

// Display files as list
function displayFilesAsList(itemNumber, files, container) {
    // Get current issue theme
    const paneTitle = document.getElementById('paneTitle');
    const issueMatch = paneTitle?.textContent.match(/ISSUE (\d+)/);
    const currentIssueNumber = issueMatch ? parseInt(issueMatch[1]) : null;
    const theme = currentIssueNumber && issueThemes[currentIssueNumber] ? issueThemes[currentIssueNumber] : null;
    const themeColor = theme ? theme.primaryColor : '#FF8C00';
    const themeFaded10 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.1)') : 'rgba(255, 140, 0, 0.1)';
    const themeFaded50 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.5)') : 'rgba(255, 140, 0, 0.5)';
    const themeFaded90 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.9)') : 'rgba(255, 140, 0, 0.9)';
    const themeFaded15 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.15)') : 'rgba(255, 140, 0, 0.15)';
    const themeFaded08 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.08)') : 'rgba(255, 140, 0, 0.08)';

    container.classList.add('mode-list');

    const list = document.createElement('div');
    list.style.cssText = `
        display: flex;
        flex-direction: column;
        gap: 0;
        overflow-y: auto;
        flex: 1;
    `;

    files.forEach(file => {
        const row = document.createElement('div');
        row.style.cssText = `
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 10px 16px;
            border-bottom: 1px solid ${themeFaded10};
            cursor: pointer;
            transition: all 0.2s ease;
            user-select: none;
        `;

        // File type icon
        const typeIcon = document.createElement('div');
        typeIcon.style.cssText = `
            font-size: 1.2rem;
            min-width: 24px;
            text-align: center;
        `;

        if (file.type === 'image') {
            typeIcon.textContent = '🖼';
        } else if (file.type === 'text') {
            typeIcon.textContent = '📄';
        } else if (file.type === 'audio') {
            typeIcon.textContent = '🔊';
        } else if (file.type === 'video') {
            typeIcon.textContent = '▶';
        } else if (file.type === 'pdf') {
            typeIcon.textContent = '📑';
        } else {
            typeIcon.textContent = '📋';
        }

        // File name
        const nameEl = document.createElement('div');
        nameEl.style.cssText = `
            flex: 1;
            color: ${themeFaded90};
            font-size: 0.8rem;
            font-weight: 600;
            letter-spacing: 0.05em;
            text-transform: uppercase;
        `;
        nameEl.textContent = file.name;

        // File size/type indicator
        const sizeEl = document.createElement('div');
        sizeEl.style.cssText = `
            color: ${themeFaded50};
            font-size: 0.7rem;
            min-width: 60px;
            text-align: right;
        `;
        sizeEl.textContent = file.extension.toUpperCase();

        row.appendChild(typeIcon);
        row.appendChild(nameEl);
        row.appendChild(sizeEl);

        // Interactions
        row.addEventListener('click', (e) => {
            e.stopPropagation();
            list.querySelectorAll('div[style*="flex"]').forEach(r => {
                r.style.background = 'transparent';
            });
            row.style.background = themeFaded15;
        });

        row.addEventListener('dblclick', () => {
            openFileWithSize(itemNumber, file.id, file.size);
        });

        row.addEventListener('mouseover', () => {
            if (!row.style.background.includes('0.15')) {
                row.style.background = themeFaded08;
            }
        });

        row.addEventListener('mouseout', () => {
            if (!row.style.background.includes('0.15')) {
                row.style.background = 'transparent';
            }
        });

        list.appendChild(row);
    });

    container.appendChild(list);
}

// Display files as columns (Finder style)
function displayFilesAsColumns(itemNumber, files, container) {
    // Get current issue theme
    const paneTitle = document.getElementById('paneTitle');
    const issueMatch = paneTitle?.textContent.match(/ISSUE (\d+)/);
    const currentIssueNumber = issueMatch ? parseInt(issueMatch[1]) : null;
    const theme = currentIssueNumber && issueThemes[currentIssueNumber] ? issueThemes[currentIssueNumber] : null;
    const themeColor = theme ? theme.primaryColor : '#FF8C00';
    const themeFaded05 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.05)') : 'rgba(255, 140, 0, 0.05)';
    const themeFaded10 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.1)') : 'rgba(255, 140, 0, 0.1)';
    const themeFaded15 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.15)') : 'rgba(255, 140, 0, 0.15)';
    const themeFaded20 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.2)') : 'rgba(255, 140, 0, 0.2)';
    const themeFaded50 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.5)') : 'rgba(255, 140, 0, 0.5)';
    const themeFaded60 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.6)') : 'rgba(255, 140, 0, 0.6)';
    const themeFaded85 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.85)') : 'rgba(255, 140, 0, 0.85)';

    container.classList.add('mode-columns');

    const columnsView = document.createElement('div');
    columnsView.style.cssText = `
        display: flex;
        height: 100%;
        gap: 1px;
        background: ${themeFaded10};
        overflow: hidden;
    `;

    // Files column
    const filesColumn = document.createElement('div');
    filesColumn.style.cssText = `
        flex: 1;
        display: flex;
        flex-direction: column;
        border-right: 1px solid ${themeFaded20};
        background: #0066FF;
    `;

    // Column header
    const header = document.createElement('div');
    header.style.cssText = `
        padding: 8px 12px;
        font-size: 0.7rem;
        font-weight: 700;
        color: ${themeFaded60};
        text-transform: uppercase;
        letter-spacing: 0.08em;
        border-bottom: 1px solid ${themeFaded20};
    `;
    header.textContent = 'FILES';
    filesColumn.appendChild(header);

    // Files list
    const filesList = document.createElement('div');
    filesList.style.cssText = `
        flex: 1;
        overflow-y: auto;
        padding: 8px;
        display: flex;
        flex-direction: column;
        gap: 4px;
    `;

    files.forEach(file => {
        const fileRow = document.createElement('div');
        fileRow.style.cssText = `
            padding: 8px 12px;
            border-radius: 4px;
            cursor: pointer;
            transition: all 0.2s ease;
            font-size: 0.75rem;
            color: ${themeFaded85};
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            border: 1px solid transparent;
            background: ${themeFaded05};
        `;
        fileRow.textContent = file.name;

        fileRow.addEventListener('click', () => {
            filesList.querySelectorAll('div').forEach(f => {
                f.style.background = themeFaded05;
                f.style.border = '1px solid transparent';
            });
            fileRow.style.background = themeFaded15;
            fileRow.style.border = `1px solid ${themeFaded50}`;
        });

        fileRow.addEventListener('dblclick', () => {
            openFileWithSize(itemNumber, file.id, file.size);
        });

        fileRow.addEventListener('mouseover', () => {
            fileRow.style.background = themeFaded10;
        });

        fileRow.addEventListener('mouseout', () => {
            if (!fileRow.style.border.includes('0.5')) {
                fileRow.style.background = themeFaded05;
            }
        });

        filesList.appendChild(fileRow);
    });

    filesColumn.appendChild(filesList);
    columnsView.appendChild(filesColumn);
    container.appendChild(columnsView);
}

// Display files as gallery (Issue -> Item Level View)
function displayFilesAsGallery(itemNumber, files, container) {
    // Get current issue theme
    const paneTitle = document.getElementById('paneTitle');
    const issueMatch = paneTitle?.textContent.match(/ISSUE (\d+)/);
    const currentIssueNumber = issueMatch ? parseInt(issueMatch[1]) : null;
    const theme = currentIssueNumber && issueThemes[currentIssueNumber] ? issueThemes[currentIssueNumber] : null;
    const themeColor = theme ? theme.primaryColor : '#FF8C00';
    const themeFaded20 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.2)') : 'rgba(255, 140, 0, 0.2)';
    const themeFaded40 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.4)') : 'rgba(255, 140, 0, 0.4)';

    container.classList.add('mode-gallery');

    // Clear container
    container.innerHTML = '';

    // Layout Container (Flex Column)
    const galleryView = document.createElement('div');
    galleryView.style.cssText = `
        display: flex;
        flex-direction: column;
        height: 100%;
        width: 100%;
        overflow: hidden;
    `;

    // 1. Preview Area (Top, Flex Grow)
    const previewArea = document.createElement('div');
    previewArea.className = 'gallery-item-preview';
    previewArea.style.cssText = `
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        overflow: hidden;
        position: relative;
    `;

    // 2. Info Bar (Middle, Small)
    const infoBar = document.createElement('div');
    infoBar.style.cssText = `
        padding: 8px 16px;
        text-align: center;
        color: ${themeColor};
        font-size: 0.9rem;
        font-weight: 500;
        letter-spacing: 0.05em;
        background: rgba(0,0,0,0.1);
        border-top: 1px solid rgba(255,255,255,0.1);
        border-bottom: 1px solid rgba(255,255,255,0.1);
    `;

    // 3. Thumbnails Strip (Bottom, Fixed Height)
    const thumbnailsStrip = document.createElement('div');
    thumbnailsStrip.className = 'gallery-thumbnails-strip';
    thumbnailsStrip.style.cssText = `
        height: 120px;
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 20px;
        overflow-x: auto;
        background: rgba(0,0,0,0.2);
    `;

    // State
    let currentIndex = 0;

    // Helper to render preview
    function renderPreview(index) {
        currentIndex = index;
        const file = files[index];
        previewArea.innerHTML = '';

        // Update Info Bar
        infoBar.textContent = `${file.name} (${index + 1} of ${files.length})`;

        // Render Content based on type
        if (file.type === 'image') {
            const img = document.createElement('img');
            img.src = file.url;
            img.style.cssText = `
                max-width: 100%;
                max-height: 100%;
                object-fit: contain;
                box-shadow: 0 4px 20px rgba(0,0,0,0.3);
            `;
            previewArea.appendChild(img);
        } else if (file.type === 'text') {
            const textContainer = document.createElement('div');
            textContainer.className = 'preview-text-content';
            textContainer.style.cssText = `
                max-width: 800px;
                width: 100%;
                height: 100%;
                overflow-y: auto;
                background: rgba(250,250,250,0.9);
                color: #0A0A0A;
                padding: 40px;
                border-radius: 4px;
                box-shadow: 0 4px 20px rgba(0,0,0,0.3);
                font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
                line-height: 1.6;
            `;
            // If content is HTML string, set innerHTML, otherwise textContent
            // Assuming file.content is the HTML content from itemFiles.js
            if (file.content) {
                textContainer.innerHTML = file.content;
            } else {
                textContainer.textContent = "No content available.";
            }
            previewArea.appendChild(textContainer);
        } else {
            // Fallback for generic/other types
            const genericIcon = document.createElement('div');
            genericIcon.style.cssText = `
                font-size: 5rem;
                color: ${themeColor};
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 16px;
             `;
            let iconChar = '📄';
            if (file.type === 'audio') iconChar = '🔊';
            if (file.type === 'video') iconChar = '▶';

            genericIcon.innerHTML = `<div>${iconChar}</div><div style="font-size: 1rem; opacity: 0.7;">${file.type.toUpperCase()}</div>`;
            previewArea.appendChild(genericIcon);
        }

        // Highlight active thumbnail
        Array.from(thumbnailsStrip.children).forEach((thumb, idx) => {
            if (idx === currentIndex) {
                thumb.style.borderColor = themeColor;
                thumb.style.transform = 'scale(1.05)';
                thumb.style.opacity = '1';
            } else {
                thumb.style.borderColor = 'transparent';
                thumb.style.transform = 'scale(1)';
                thumb.style.opacity = '0.7';
            }
        });
    }

    // Generate Thumbnails
    files.forEach((file, idx) => {
        const thumb = document.createElement('div');
        thumb.style.cssText = `
            min-width: 80px;
            width: 80px;
            height: 80px;
            border: 2px solid transparent;
            border-radius: 4px;
            cursor: pointer;
            transition: all 0.2s ease;
            display: flex;
            align-items: center;
            justify-content: center;
            background: rgba(255,255,255,0.1);
            overflow: hidden;
            flex-shrink: 0;
        `;

        if (file.type === 'image') {
            thumb.style.backgroundImage = `url('${file.url}')`;
            thumb.style.backgroundSize = 'cover';
            thumb.style.backgroundPosition = 'center';
        } else {
            // Text/Other icons
            let iconChar = '📄';
            if (file.type === 'audio') iconChar = '🔊';
            if (file.type === 'video') iconChar = '▶';
            if (file.type === 'text') iconChar = 'txt';

            thumb.textContent = iconChar;
            thumb.style.color = '#FAFAFA';
            thumb.style.fontSize = '1.5rem';
        }

        thumb.addEventListener('click', () => {
            renderPreview(idx);
        });

        thumbnailsStrip.appendChild(thumb);
    });

    // Initial render
    renderPreview(0);

    // Assemble View
    galleryView.appendChild(previewArea);
    galleryView.appendChild(infoBar);
    galleryView.appendChild(thumbnailsStrip);
    container.appendChild(galleryView);
}

// Exit item view and return to issue view
function exitItemView() {
    const paneContent = document.getElementById('paneContent');
    if (paneContent) {
        paneContent.classList.remove('item-view-active');
    }
    // Re-open issue pane to reset view
    if (window.openIssuePane && typeof currentIssueNumber !== 'undefined') {
        openIssuePane(currentIssueNumber, true);
    }
}

// Track currently open item number
let currentOpenItemNumber = null;

function openAllFilePanes(itemNumber) {
    const key = `${currentIssueNumber}-${itemNumber}`;
    const files = itemFiles[key];
    if (!files) {
        return;
    }

    // Check if this item is restricted from opening
    if (isItemRestricted(currentIssueNumber, itemNumber)) {
        return;
    }

    // Check if this is a small text panel item - show in description panel instead
    if (isSmallTextPanelItem(currentIssueNumber, itemNumber)) {
        showItemInDescriptionPanel(currentIssueNumber, itemNumber);
        return;
    }

    // Check if panels for this item are already open
    const existingPanel = document.querySelector(`[id^="panel-issue${currentIssueNumber}-item${itemNumber}-"]`);
    if (existingPanel) {
        return;
    }

    // Track the currently open item
    currentOpenItemNumber = itemNumber;

    // Get item name from the first file or issue contents
    const itemName = files[0]?.name || `Item ${itemNumber}`;

    // Update the pane title breadcrumb to show item
    updatePaneTitleBreadcrumb(currentIssueNumber, itemNumber, itemName);

    // Auto-minimize the description panel when opening any item
    const descPanel = document.querySelector('.issue-description-panel');
    if (descPanel && !descPanel.classList.contains('minimized')) {
        const toggleBtn = descPanel.querySelector('.panel-toggle-btn');
        if (toggleBtn) {
            toggleIssueDescriptionPanel(descPanel, toggleBtn);
        }
    }

    // Get viewport dimensions for positioning
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    // Check if this is a series panel item - arrange in a grid
    const isSeriesPanel = files.some(f => f.panelType === 'series-panel');
    if (isSeriesPanel) {
        openSeriesPanels(files, itemNumber, viewportWidth, viewportHeight);
        return;
    }

    // If only one file, center it on screen
    if (files.length === 1) {
        const file = files[0];
        // Mark as single-panel item for CSS styling (taller on mobile)
        file._isSinglePanelItem = true;
        // Use actual panel size if available, otherwise use defaults
        const panelWidth = file.panelSize?.width || 240;
        const panelHeight = file.panelSize?.height || 200;

        const position = {
            x: (viewportWidth - panelWidth) / 2,
            y: Math.max(50, (viewportHeight - panelHeight) / 2),
            z: 10010
        };
        createFloatingPanelAtPosition(file, itemNumber, position);
        return;
    }

    // Pre-defined artistic positions - "messy but intentional" editorial layout
    // Positions are percentages of viewport - creates scattered but curated look
    const artPositions = [
        { xPercent: 0.05, yPercent: 0.08 },   // Top-left
        { xPercent: 0.32, yPercent: 0.05 },   // Top-center-left
        { xPercent: 0.58, yPercent: 0.08 },   // Top-center-right
        { xPercent: 0.12, yPercent: 0.35 },   // Middle-left
        { xPercent: 0.40, yPercent: 0.30 },   // Center
        { xPercent: 0.65, yPercent: 0.25 },   // Middle-right
        { xPercent: 0.03, yPercent: 0.58 },   // Bottom-left
        { xPercent: 0.28, yPercent: 0.52 },   // Bottom-center-left
        { xPercent: 0.52, yPercent: 0.48 },   // Bottom-center
        { xPercent: 0.72, yPercent: 0.55 },   // Bottom-right
    ];

    // Open each file with calculated position
    files.forEach((file, index) => {
        setTimeout(() => {
            // Use pre-defined position, cycle if more files than positions
            const posIndex = index % artPositions.length;
            const artPos = artPositions[posIndex];

            const position = {
                x: viewportWidth * artPos.xPercent,
                y: Math.max(50, viewportHeight * artPos.yPercent), // Min 50px from top
                z: 10010 + index * 10
            };
            createFloatingPanelAtPosition(file, itemNumber, position);
        }, index * 80); // Staggered appearance
    });

    // On mobile, create pagination dots after all panels are created
    if (isMobile() && files.length > 1) {
        setTimeout(() => {
            createPanelPagination(files.length);
        }, files.length * 80 + 100);
    }
}

// Open item by issue and item number - used for cross-item links
// Closes all current panels and opens the target item's panels
function openItemByNumber(issueNumber, itemNumber, event) {
    // Stop event propagation to prevent any parent handlers from firing
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }

    // Close all currently open file panels
    const container = document.getElementById('floatingPanelsContainer');
    if (container) {
        const allPanels = container.querySelectorAll('.file-panel');
        allPanels.forEach(panel => panel.remove());
    }

    // Clear mobile pagination if present
    removePanelPagination();

    // Clear panel tracking
    Object.keys(itemPanelGroups).forEach(key => {
        itemPanelGroups[key] = { headerPanelId: null, contentPanelIds: [] };
    });

    // Reset cascade index for clean positioning
    cascadeIndex = 0;

    // Reset currentOpenItemNumber to allow opening new item
    currentOpenItemNumber = null;

    // If we're switching to a different issue, we need to open that issue first
    if (issueNumber !== currentIssueNumber) {
        openIssuePane(issueNumber);
        // Wait for issue pane to open, then open the item
        setTimeout(() => {
            openAllFilePanes(itemNumber);
        }, 300);
    } else {
        // Same issue, just open the new item after a brief delay to ensure cleanup is complete
        setTimeout(() => {
            openAllFilePanes(itemNumber);
        }, 50);
    }
}

// Mobile panel pagination
function createPanelPagination(panelCount) {
    // Remove existing pagination
    const existing = document.querySelector('.panel-pagination');
    if (existing) existing.remove();

    const container = document.getElementById('floatingPanelsContainer');
    if (!container) return;

    // Create pagination container
    const pagination = document.createElement('div');
    pagination.className = 'panel-pagination';

    // Create dots
    for (let i = 0; i < panelCount; i++) {
        const dot = document.createElement('div');
        dot.className = 'panel-pagination-dot' + (i === 0 ? ' active' : '');
        dot.dataset.index = i;
        dot.addEventListener('click', () => {
            const panels = container.querySelectorAll('.file-panel');
            if (panels[i]) {
                panels[i].scrollIntoView({ behavior: 'smooth', inline: 'center' });
            }
        });
        pagination.appendChild(dot);
    }

    document.body.appendChild(pagination);

    // Update active dot on scroll
    container.addEventListener('scroll', () => {
        const panels = container.querySelectorAll('.file-panel');
        const containerRect = container.getBoundingClientRect();
        const centerX = containerRect.left + containerRect.width / 2;

        let closestIndex = 0;
        let closestDistance = Infinity;

        panels.forEach((panel, index) => {
            const panelRect = panel.getBoundingClientRect();
            const panelCenter = panelRect.left + panelRect.width / 2;
            const distance = Math.abs(panelCenter - centerX);
            if (distance < closestDistance) {
                closestDistance = distance;
                closestIndex = index;
            }
        });

        // Update active dot
        pagination.querySelectorAll('.panel-pagination-dot').forEach((dot, index) => {
            dot.classList.toggle('active', index === closestIndex);
        });
    }, { passive: true });
}

// Remove pagination when panels are closed
function removePanelPagination() {
    const pagination = document.querySelector('.panel-pagination');
    if (pagination) pagination.remove();
}
// Open series panels in a responsive grid layout based on screen size
function openSeriesPanels(files, itemNumber, viewportWidth, viewportHeight) {
    const margin = 40;
    const topMargin = 60; // Space for header/breadcrumb
    const bottomMargin = 40;
    const gridGap = 20;

    // Calculate available space
    const availableWidth = viewportWidth - (margin * 2);
    const availableHeight = (viewportHeight || window.innerHeight) - topMargin - bottomMargin;

    // Determine optimal grid dimensions based on file count and available space
    const fileCount = files.length;
    
    // Calculate columns and rows to best fit available space
    // Try to maintain roughly square-ish grid that fits on screen
    let cols, rows;
    
    // Start with a reasonable estimate based on aspect ratio
    const aspectRatio = availableWidth / availableHeight;
    cols = Math.max(1, Math.ceil(Math.sqrt(fileCount * aspectRatio)));
    rows = Math.ceil(fileCount / cols);
    
    // Adjust if we have too many columns for the content
    while (cols > 1 && (cols - 1) * rows >= fileCount) {
        cols--;
        rows = Math.ceil(fileCount / cols);
    }

    // Calculate cell size based on available space and grid dimensions
    const cellWidth = Math.floor((availableWidth - (cols - 1) * gridGap) / cols);
    const cellHeight = Math.floor((availableHeight - (rows - 1) * gridGap) / rows);

    // Calculate starting position to center the grid
    const totalGridWidth = cols * cellWidth + (cols - 1) * gridGap;
    const totalGridHeight = rows * cellHeight + (rows - 1) * gridGap;
    const startX = margin + (availableWidth - totalGridWidth) / 2;
    const startY = topMargin + (availableHeight - totalGridHeight) / 2;

    // Open panels with staggered timing - position at grid cell centers
    files.forEach((file, index) => {
        setTimeout(() => {
            const row = Math.floor(index / cols);
            const col = index % cols;

            // Position at the start of each grid cell
            // Panels may overlap due to their individual sizes, but initial spots are on-screen
            const position = {
                x: startX + col * (cellWidth + gridGap),
                y: startY + row * (cellHeight + gridGap),
                z: 10010 + index * 5
            };

            createFloatingPanelAtPosition(file, itemNumber, position);
        }, index * 80);
    });

    // On mobile, create pagination after all panels are created
    if (isMobile() && files.length > 1) {
        setTimeout(() => {
            createPanelPagination(files.length);
        }, files.length * 80 + 100);
    }
}

function createFloatingPanelAtPosition(file, itemNumber, position) {
    const container = document.getElementById('floatingPanelsContainer');
    if (!container) {
        return;
    }

    // Determine file type for color coding
    let fileType = 'document';
    if (file.type === 'image') {
        fileType = 'image';
    } else if (file.type === 'text' || (file.name && file.name.match(/\.(txt|md|text)$/i))) {
        fileType = 'text';
    } else if (file.name && file.name.match(/\.pdf$/i)) {
        fileType = 'pdf';
    } else if (file.name && file.name.match(/\.(mp3|wav|aac|flac|ogg)$/i)) {
        fileType = 'audio';
    } else if (file.name && file.name.match(/\.(mp4|avi|mov|mkv|webm)$/i)) {
        fileType = 'video';
    }

    // Get colors based on current issue theme
    const colors = getPanelColorsForIssue(currentIssueNumber);

    // Determine size based on file.panelSize or defaults
    // Use _scaledPanelSize if set by openSeriesPanels for responsive grid
    let baseSize;
    if (file._scaledPanelSize) {
        baseSize = file._scaledPanelSize;
    } else if (file.panelSize) {
        baseSize = file.panelSize;
    } else if (position.z === 10050) {
        // Main/large panel
        baseSize = { width: 1400, height: 1400 };
    } else {
        // Smaller secondary panels
        const smallSizes = [
            { width: 480, height: 500 },
            { width: 500, height: 480 },
            { width: 460, height: 550 },
            { width: 490, height: 520 },
        ];
        baseSize = smallSizes[Math.floor(Math.random() * smallSizes.length)];
    }

    // Apply responsive scaling
    const responsiveSize = getResponsiveSize(baseSize.width, baseSize.height);

    // Use provided z-index for correct stacking order
    const zIndex = position.z;

    // Create panel element
    const panel = document.createElement('div');
    // Add panelType class if specified (e.g., long-form-panel, audio-panel, letterprint-panel)
    const panelTypeClass = file.panelType ? ` ${file.panelType}` : '';
    // Add single-panel-item class if this is the only panel for the item (for taller mobile panels)
    const singlePanelClass = file._isSinglePanelItem ? ' single-panel-item' : '';
    // Add panel-animated class for issue-specific opening animations
    panel.className = `file-panel${panelTypeClass}${singlePanelClass} panel-animated`;
    // Use consistent ID based on issue, item, and file index for position saving
    const fileIndex = position.z % 1000; // Use z-index as proxy for file order
    panel.id = `panel-issue${currentIssueNumber}-item${itemNumber}-${fileIndex}`;
    // On mobile only, don't set any sizing - CSS handles full width and auto height
    // Tablets use desktop-style scattered positioning
    if (!isMobile()) {
        // Check for saved position, otherwise use calculated position
        const savedPos = getSavedPosition('panel', panel.id);
        if (savedPos && savedPos.left && savedPos.top) {
            panel.style.left = savedPos.left;
            panel.style.top = savedPos.top;
        } else {
            panel.style.left = position.x + 'px';
            panel.style.top = position.y + 'px';
        }
        panel.style.width = responsiveSize.width + 'px';
        panel.style.maxHeight = responsiveSize.height + 'px';
    }
    panel.style.zIndex = zIndex;

    // Set custom color properties
    panel.style.setProperty('--panel-border-color', colors.border);
    panel.style.setProperty('--panel-glow-color-1', colors.glow1);
    panel.style.setProperty('--panel-glow-color-2', colors.glow2);
    panel.style.setProperty('--panel-bg-gradient', colors.bg);
    panel.style.setProperty('--panel-shadow-color', colors.shadow);

    // Apply custom panel styles if provided
    if (file.panelStyle) {
        Object.assign(panel.style, file.panelStyle);
        // If custom border is set, update the header border variables to match
        if (file.panelStyle.border) {
            // Parse border string (e.g., "3px dashed #1a1a1a")
            const borderParts = file.panelStyle.border.split(' ');
            if (borderParts.length >= 3) {
                panel.style.setProperty('--panel-border-width', borderParts[0]);
                panel.style.setProperty('--panel-border-style', borderParts[1]);
                panel.style.setProperty('--panel-border-color', borderParts[2]);
            }
        }
    }

    // File type determination and content generation
    let contentHTML = '';

    if (file.type === 'image') {
        if (file.url) {
            // Create image element to measure dimensions for auto-sizing
            const img = new Image();
            img.onload = function () {
                // Calculate panel size based on image aspect ratio
                const imgAspectRatio = this.width / this.height;

                let responsiveImgSize;

                // Only use panelSize for special panel types (like letterprint-image-panel)
                // Regular image panels use random sizes for variety
                if (file.panelSize && file.panelType) {
                    responsiveImgSize = getResponsiveSize(file.panelSize.width, file.panelSize.height);
                } else {
                    // Variable image sizes - more differentiation in sizes and proportions
                    const imageSizes = [
                        { maxW: 180, maxH: 200 }, // small square
                        { maxW: 150, maxH: 280 }, // very tall/narrow
                        { maxW: 320, maxH: 180 }, // wide panoramic
                        { maxW: 200, maxH: 250 }, // medium portrait
                        { maxW: 280, maxH: 200 }, // medium landscape
                        { maxW: 140, maxH: 220 }, // small tall
                        { maxW: 260, maxH: 160 }, // wide
                        { maxW: 170, maxH: 240 }, // tall portrait
                        { maxW: 240, maxH: 240 }, // larger square
                        { maxW: 160, maxH: 160 }, // tiny square
                        { maxW: 300, maxH: 170 }, // extra wide
                        { maxW: 190, maxH: 280 }, // extra tall
                    ];

                    // Pick a random size and apply responsive scaling
                    const sizeChoice = imageSizes[Math.floor(Math.random() * imageSizes.length)];
                    responsiveImgSize = getResponsiveSize(sizeChoice.maxW, sizeChoice.maxH);
                }

                let imgWidth = responsiveImgSize.width;
                let imgHeight = imgWidth / imgAspectRatio;

                if (imgHeight > responsiveImgSize.height) {
                    imgHeight = responsiveImgSize.height;
                    imgWidth = imgHeight * imgAspectRatio;
                }

                // Add space for header (image will fill the rest with object-fit: cover)
                const totalPanelWidth = imgWidth + 6; // minimal padding since image fills
                const totalPanelHeight = imgHeight + 50; // space for header only

                // On mobile only, don't set sizing - CSS handles full width and auto height
                if (!isMobile()) {
                    panel.style.width = totalPanelWidth + 'px';
                    panel.style.height = totalPanelHeight + 'px'; // use height instead of maxHeight so image fills
                }
            };
            img.src = file.url;

            contentHTML = `
                <img src="${file.url}" class="panel-image" alt="${file.name}">
                ${file.caption ? `<div class="panel-image-caption">${file.caption}</div>` : ''}
                ${file.content ? file.content : ''}
            `;
        }
    } else if (file.type === 'text' || (file.name && file.name.match(/\.(txt|md|text)$/i))) {
        const textContent = file.content || `[Text file: ${file.name}]`;
        // If content already has panel-text class or panelType is specified, use as-is
        const hasWrapper = file.panelType || (file.content && file.content.includes('panel-text'));
        contentHTML = hasWrapper ? textContent : `<div class="panel-text">${textContent}</div>`;
    } else if (file.name && file.name.match(/\.pdf$/i)) {
        contentHTML = `<div class="panel-pdf">📄 PDF</div>`;
    } else if (file.name && file.name.match(/\.(mp3|wav|aac|flac|ogg)$/i)) {
        const bars = Array(8).fill(0).map((_, i) =>
            `<div class="audio-bar" style="animation-delay: ${i * 0.05}s;"></div>`
        ).join('');
        contentHTML = `
            <div class="audio-waveform">${bars}</div>
        `;
    } else if (file.name && file.name.match(/\.(mp4|avi|mov|mkv|webm)$/i)) {
        contentHTML = `<div class="panel-video">▶</div>`;
    }

    // Check if this is a small text panel (has .panel-text.small content)
    const isSmallTextPanel = file.size === 'small' || (file.content && file.content.includes('panel-text small'));
    if (isSmallTextPanel) {
        panel.classList.add('small-text-panel');
    }

    // Build panel title HTML if provided
    let panelTitleHTML = '';
    if (file.panelTitle) {
        panelTitleHTML = `
            <div class="panel-title">
                <span class="panel-title-left">${file.panelTitle.left || ''}</span>
                <span class="panel-title-right">${file.panelTitle.right || ''}</span>
            </div>
        `;
    }

    // Build panel HTML - include file name in header for small text panels
    const headerName = (isSmallTextPanel && file.name) ? `<span class="panel-header-name">${file.name}</span>` : '';

    panel.innerHTML = `
        ${getPanelHeaderHTML({ headerName, titleHTML: panelTitleHTML })}
        <div class="panel-content">
            ${contentHTML}
        </div>
        ${getResizeHandlesHTML()}
    `;

    // Add to container
    container.appendChild(panel);

    // Setup close button
    setupPanelCloseButton(panel);

    // Make draggable
    makeElementDraggable(panel);

    // Store the size info on the file object for thumbnail matching
    file.panelSize = randomSize;

    // Attach track item listeners for audio panels
    attachTrackItemListeners(panel);
}

function openFileWithSize(itemNumber, fileId, sizeHint) {
    const key = `${currentIssueNumber}-${itemNumber}`;
    const files = itemFiles[key];
    if (!files) {
        return;
    }

    const file = files.find(f => f.id === fileId);
    if (!file) {
        return;
    }

    // Create floating panel
    createFloatingPanel(file, itemNumber);
}

let panelCounter = 0;
let maxZIndex = 10000;

// Panel size options - much smaller with bigger differences
const panelSizeOptions = [
    { width: 200, height: 180, label: 'tiny' },
    { width: 240, height: 200, label: 'small' },
    { width: 160, height: 280, label: 'narrow-tall' },
    { width: 280, height: 160, label: 'wide-short' },
    { width: 220, height: 240, label: 'small-square' },
    { width: 180, height: 140, label: 'very-small' },
    { width: 300, height: 220, label: 'medium-wide' },
    { width: 160, height: 320, label: 'very-tall' },
];

// Responsive panel sizing - scales based on viewport
function getResponsiveSize(baseWidth, baseHeight) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Reference resolution (designed for 1920x1080)
    const refWidth = 1920;
    const refHeight = 1080;

    // Calculate scale factors
    const scaleX = vw / refWidth;
    const scaleY = vh / refHeight;

    // Use the smaller scale to maintain proportions, with limits
    const scaleFactor = Math.min(scaleX, scaleY);

    // Clamp between 0.5 (minimum 50%) and 1.5 (maximum 150%)
    const clampedScale = Math.max(0.5, Math.min(1.5, scaleFactor));

    // Apply scaling
    const scaledWidth = Math.round(baseWidth * clampedScale);
    const scaledHeight = Math.round(baseHeight * clampedScale);

    // Ensure minimum readable size
    const minWidth = 140;
    const minHeight = 120;

    return {
        width: Math.max(minWidth, scaledWidth),
        height: Math.max(minHeight, scaledHeight)
    };
}

// Track panel positions for organized grid-like layout
let cascadeIndex = 0;
const gridColumns = 4; // Number of columns in the grid
const gridStartX = 60;
const gridStartY = 60;
const gridSpacingX = 380; // Horizontal spacing between panels
const gridSpacingY = 420; // Vertical spacing between rows
const cascadeOffset = 25; // Small offset within each grid cell for visual interest

// Track item panels for header panel auto-close behavior
// Maps item numbers to { headerPanelId, contentPanelIds: [] }
const itemPanelGroups = {};

function createFloatingPanel(file, itemNumber) {
    const container = document.getElementById('floatingPanelsContainer');
    if (!container) {
        return;
    }

    // Calculate grid position (columns first, then rows)
    const col = cascadeIndex % gridColumns;
    const row = Math.floor(cascadeIndex / gridColumns);
    // Add small cascade offset within each position
    const offsetMultiplier = cascadeIndex % 3;
    const x = gridStartX + (col * gridSpacingX) + (offsetMultiplier * cascadeOffset);
    const y = gridStartY + (row * gridSpacingY) + (offsetMultiplier * cascadeOffset);
    cascadeIndex++;

    // Generate VARIABLE sizes (much smaller)
    const randomSize = panelSizeOptions[Math.floor(Math.random() * panelSizeOptions.length)];

    // Always use the HIGHEST z-index so new panels appear on top
    maxZIndex += 10;
    const zIndex = maxZIndex;

    // Create panel element
    const panel = document.createElement('div');
    // Add panelType class if specified (e.g., long-form-panel, audio-panel, letterprint-panel)
    const panelTypeClass = file.panelType ? ` ${file.panelType}` : '';
    // Add panel-animated class for issue-specific opening animations
    panel.className = `file-panel${panelTypeClass} panel-animated`;
    // Use consistent ID based on issue, item, and file ID for position saving
    panel.id = `panel-issue${currentIssueNumber}-item${itemNumber}-file${file.id}`;
    // Add data attribute for easier selection by file ID
    panel.dataset.panelFileId = file.id;
    panel.style.zIndex = zIndex;
    // Use file's panelSize if specified, otherwise use random size
    const baseSize = file.panelSize || randomSize;
    // Apply responsive scaling
    const finalSize = getResponsiveSize(baseSize.width, baseSize.height);
    // On mobile only, don't set any sizing - CSS handles full width and auto height
    // Tablets use desktop-style scattered positioning
    if (!isMobile()) {
        // Check for saved position, otherwise use calculated position
        const savedPos = getSavedPosition('panel', panel.id);
        if (savedPos && savedPos.left && savedPos.top) {
            panel.style.left = savedPos.left;
            panel.style.top = savedPos.top;
        } else {
            panel.style.left = x + 'px';
            panel.style.top = y + 'px';
        }
        panel.style.width = finalSize.width + 'px';
        panel.style.maxHeight = finalSize.height + 'px';
    }

    // Track panel for header auto-close behavior
    panel.dataset.itemNumber = itemNumber;
    panel.dataset.isHeaderPanel = file.isHeaderPanel ? 'true' : 'false';

    // Store max panel width if specified (for resize constraints)
    if (file.maxPanelWidth) {
        panel.dataset.maxPanelWidth = file.maxPanelWidth;
    }

    // Initialize item panel group if needed
    if (!itemPanelGroups[itemNumber]) {
        itemPanelGroups[itemNumber] = { headerPanelId: null, contentPanelIds: [] };
    }

    // Register panel in the appropriate group
    if (file.isHeaderPanel) {
        itemPanelGroups[itemNumber].headerPanelId = panel.id;
    } else {
        itemPanelGroups[itemNumber].contentPanelIds.push(panel.id);
    }

    // File type determination and content generation
    let fileType = 'document';
    let contentHTML = '';

    if (file.type === 'image') {
        fileType = 'image';
        if (file.url) {
            // Create image element to measure dimensions
            const img = new Image();
            img.onload = function () {
                // Calculate minimum panel size based on image aspect ratio
                const imgAspectRatio = this.width / this.height;

                let responsiveMax;

                // Only use panelSize for special panel types (like letterprint-image-panel)
                if (file.panelSize && file.panelType) {
                    responsiveMax = getResponsiveSize(file.panelSize.width, file.panelSize.height);
                } else {
                    // Base on a reasonable minimum but respect aspect ratio - with responsive scaling
                    const baseMaxWidth = 280;
                    const baseMaxHeight = 240;
                    responsiveMax = getResponsiveSize(baseMaxWidth, baseMaxHeight);
                }

                let imgWidth = responsiveMax.width;
                let imgHeight = imgWidth / imgAspectRatio;

                if (imgHeight > responsiveMax.height) {
                    imgHeight = responsiveMax.height;
                    imgWidth = imgHeight * imgAspectRatio;
                }

                // Add space for header (image fills the rest with object-fit: cover)
                const minSize = getResponsiveSize(200, 180);
                const panelWidth = Math.max(minSize.width, imgWidth + 6);
                const panelHeight = Math.max(minSize.height, imgHeight + 50); // space for header

                // On mobile only, don't set sizing - CSS handles full width and auto height
                if (!isMobile()) {
                    panel.style.width = panelWidth + 'px';
                    panel.style.height = panelHeight + 'px'; // use height instead of maxHeight so image fills
                }
            };
            img.src = file.url;

            contentHTML = `
                <img src="${file.url}" class="panel-image" alt="${file.name}">
                ${file.caption ? `<div class="panel-image-caption">${file.caption}</div>` : ''}
                ${file.content ? file.content : ''}
            `;
        }
    } else if (file.type === 'text' || (file.name && file.name.match(/\.(txt|md|text)$/i))) {
        fileType = 'text';
        const textContent = file.content || `[Text file: ${file.name}]`;
        // If content already has panel-text class or panelType is specified, use as-is
        const hasWrapper = file.panelType || (file.content && file.content.includes('panel-text'));
        contentHTML = hasWrapper ? textContent : `<div class="panel-text">${textContent}</div>`;
    } else if (file.name && file.name.match(/\.pdf$/i)) {
        fileType = 'pdf';
        contentHTML = `<div class="panel-pdf">📄 PDF</div>`;
    } else if (file.name && file.name.match(/\.(mp3|wav|aac|flac|ogg)$/i)) {
        fileType = 'audio';
        const bars = Array(8).fill(0).map((_, i) =>
            `<div class="audio-bar" style="animation-delay: ${i * 0.05}s;"></div>`
        ).join('');
        contentHTML = `
            <div class="audio-waveform">${bars}</div>
        `;
    } else if (file.name && file.name.match(/\.(mp4|avi|mov|mkv|webm)$/i)) {
        fileType = 'video';
        contentHTML = `<div class="panel-video">▶</div>`;
    }

    // Check if this is a small text panel (has .panel-text.small content)
    const isSmallTextPanel = file.size === 'small' || (file.content && file.content.includes('panel-text small'));
    if (isSmallTextPanel) {
        panel.classList.add('small-text-panel');
    }

    // Build panel HTML - include file name in header for small text panels only
    const headerName = (isSmallTextPanel && file.name) ? `<span class="panel-header-name">${file.name}</span>` : '';

    panel.innerHTML = `
        ${getPanelHeaderHTML({ headerName })}
        <div class="panel-content">
            ${contentHTML}
        </div>
        ${getResizeHandlesHTML()}
    `;

    // Add to container
    container.appendChild(panel);

    // Setup close button
    setupPanelCloseButton(panel);

    // Make draggable
    makeElementDraggable(panel);

    // Store the size info on the file object for thumbnail matching
    file.panelSize = randomSize;

    // Attach double-click listeners to track items for audio player
    attachTrackItemListeners(panel);
}

// Function to attach double-click listeners to track items
function attachTrackItemListeners(panel) {
    const trackItems = panel.querySelectorAll('.track-item');

    trackItems.forEach((trackItem, index) => {
        // Get track info - check both inside track-info and as siblings
        const titleEl = trackItem.querySelector('.track-title');
        const linkEl = trackItem.querySelector('.track-link');
        const subtitleEl = trackItem.querySelector('.track-subtitle');

        // Get audio URL from data attribute first, then fallback to link href
        let audioUrl = trackItem.dataset.audioUrl || trackItem.getAttribute('data-audio-url');
        if (!audioUrl && linkEl) {
            audioUrl = linkEl.getAttribute('href');
        }

        // Also check for title/duration from data attributes
        const dataTitle = trackItem.dataset.trackTitle || trackItem.getAttribute('data-track-title');
        const dataDuration = trackItem.dataset.trackDuration || trackItem.getAttribute('data-track-duration');

        // Check if it's an audio file URL
        if (audioUrl && audioUrl !== '#') {
            const trackTitle = dataTitle || (titleEl ? titleEl.textContent.trim() : 'Audio Track');
            const trackDuration = dataDuration || (subtitleEl ? subtitleEl.textContent.trim() : '');

            // Make track item draggable within panel (desktop only)
            if (!isMobile()) {
                makeTrackItemDraggable(trackItem, trackTitle, trackDuration, audioUrl);
            }

            // Double-click on track item opens player (desktop)
            trackItem.addEventListener('dblclick', (e) => {
                if (isMobile()) return; // Mobile uses single tap
                e.preventDefault();
                e.stopPropagation();
                openAudioPlayerPanel(trackTitle, trackDuration, audioUrl);
            });

            // Single click/tap behavior
            trackItem.addEventListener('click', (e) => {
                e.stopPropagation();

                // Don't trigger on player controls
                if (e.target.closest('.inline-audio-player')) return;

                // On mobile, expand inline player instead of opening separate panel
                if (isMobile()) {
                    expandInlineAudioPlayer(trackItem, trackTitle, trackDuration, audioUrl);
                } else {
                    // Desktop: Toggle selection
                    trackItems.forEach(t => t.classList.remove('selected'));
                    trackItem.classList.add('selected');
                }
            });

            // Also add touchend for mobile in case click doesn't fire
            trackItem.addEventListener('touchend', (e) => {
                if (!isMobile()) return;
                // Prevent double-firing with click
                if (e.target.closest('.inline-audio-player')) return; // Don't trigger on player controls

                e.preventDefault();
                expandInlineAudioPlayer(trackItem, trackTitle, trackDuration, audioUrl);
            }, { passive: false });
        }
    });
}

// Expand inline audio player within the track item (mobile)
function expandInlineAudioPlayer(trackItem, title, duration, audioUrl) {
    const parentPanel = trackItem.closest('.file-panel');

    // Check if this track already has an expanded player
    const existingPlayer = trackItem.querySelector('.inline-audio-player');
    if (existingPlayer) {
        // Collapse: remove the player
        existingPlayer.remove();
        trackItem.classList.remove('expanded');
        return;
    }

    // Collapse any other expanded track in this panel
    if (parentPanel) {
        const otherExpanded = parentPanel.querySelectorAll('.track-item.expanded');
        otherExpanded.forEach(item => {
            const player = item.querySelector('.inline-audio-player');
            if (player) player.remove();
            item.classList.remove('expanded');
        });
    }

    // Mark this track as expanded
    trackItem.classList.add('expanded');

    // Generate unique audio ID
    const audioId = `inline-audio-${Date.now()}`;

    // Generate waveform bars
    const waveformBars = Array.from({ length: 25 }, (_, i) => {
        const baseHeight = 3 + Math.random() * 12;
        const delay = (i * 0.02).toFixed(3);
        return `<div class="waveform-bar" style="height: ${baseHeight}px; animation-delay: ${delay}s"></div>`;
    }).join('');

    // Create inline player HTML
    const playerHTML = `
        <div class="inline-audio-player">
            <div class="inline-audio-controls">
                <button class="audio-btn audio-rewind" title="Rewind">⏮</button>
                <button class="audio-btn audio-play" title="Play/Pause">▶</button>
                <button class="audio-btn audio-forward" title="Forward">⏭</button>
                <div class="audio-waveform">${waveformBars}</div>
            </div>
            <div class="inline-audio-info">
                <span class="audio-time-display">0:00 / ${duration}</span>
                <div class="audio-volume-group">
                    <span class="audio-vol-label">VOL</span>
                    <input type="range" class="audio-volume-slider" min="0" max="100" value="80">
                </div>
            </div>
            <audio id="${audioId}" src="${audioUrl}" preload="metadata"></audio>
        </div>
    `;

    // Insert player after the track item content
    trackItem.insertAdjacentHTML('beforeend', playerHTML);

    // Get elements
    const playerEl = trackItem.querySelector('.inline-audio-player');
    const playBtn = playerEl.querySelector('.audio-play');
    const rewindBtn = playerEl.querySelector('.audio-rewind');
    const forwardBtn = playerEl.querySelector('.audio-forward');
    const audioEl = playerEl.querySelector(`#${audioId}`);
    const waveformArea = playerEl.querySelector('.audio-waveform');
    const timeDisplay = playerEl.querySelector('.audio-time-display');
    const volumeSlider = playerEl.querySelector('.audio-volume-slider');

    // Format time helper
    function formatTime(seconds) {
        if (isNaN(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    // Play/Pause button
    playBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (audioEl.paused) {
            audioEl.play().then(() => {
                playBtn.textContent = '❚❚';
                playBtn.classList.add('playing');
                waveformArea.classList.add('playing');
            }).catch(() => {});
        } else {
            audioEl.pause();
            playBtn.textContent = '▶';
            playBtn.classList.remove('playing');
            waveformArea.classList.remove('playing');
        }
    });

    // Rewind
    rewindBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        audioEl.currentTime = Math.max(0, audioEl.currentTime - 10);
    });

    // Forward
    forwardBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        audioEl.currentTime = Math.min(audioEl.duration || 0, audioEl.currentTime + 10);
    });

    // Time update
    audioEl.addEventListener('timeupdate', () => {
        const current = formatTime(audioEl.currentTime);
        const total = formatTime(audioEl.duration) || duration;
        timeDisplay.textContent = `${current} / ${total}`;

        // Update waveform progress
        if (audioEl.duration) {
            const progress = (audioEl.currentTime / audioEl.duration) * 100;
            waveformArea.style.setProperty('--progress', `${progress}%`);
        }
    });

    // Volume
    volumeSlider.addEventListener('input', (e) => {
        e.stopPropagation();
        audioEl.volume = e.target.value / 100;
    });

    // Audio ended
    audioEl.addEventListener('ended', () => {
        playBtn.textContent = '▶';
        playBtn.classList.remove('playing');
        waveformArea.classList.remove('playing');
    });

    // Set initial volume
    audioEl.volume = 0.8;
}

// Make track items draggable - creates floating player when dropped outside panel
function makeTrackItemDraggable(trackItem, title, duration, audioUrl) {
    let isDragging = false;
    let dragClone = null;
    let startX, startY;

    trackItem.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return; // Only left click

        isDragging = false;
        startX = e.clientX;
        startY = e.clientY;

        const onMouseMove = (moveE) => {
            const dx = moveE.clientX - startX;
            const dy = moveE.clientY - startY;

            // Start drag after moving 5px
            if (!isDragging && (Math.abs(dx) > 5 || Math.abs(dy) > 5)) {
                isDragging = true;

                // Create drag clone
                dragClone = trackItem.cloneNode(true);
                dragClone.style.position = 'fixed';
                dragClone.style.left = (startX - 50) + 'px';
                dragClone.style.top = (startY - 40) + 'px';
                dragClone.style.width = '100px';
                dragClone.style.opacity = '0.8';
                dragClone.style.pointerEvents = 'none';
                dragClone.style.zIndex = '99999';
                dragClone.style.background = 'rgba(255,255,255,0.9)';
                dragClone.style.borderRadius = '4px';
                dragClone.style.boxShadow = '0 4px 12px rgba(0,0,0,0.3)';
                document.body.appendChild(dragClone);
            }

            if (isDragging && dragClone) {
                dragClone.style.left = (moveE.clientX - 50) + 'px';
                dragClone.style.top = (moveE.clientY - 40) + 'px';
            }
        };

        const onMouseUp = (upE) => {
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);

            if (dragClone) {
                dragClone.remove();
                dragClone = null;
            }

            if (isDragging) {
                // Check if dropped outside the parent panel
                const parentPanel = trackItem.closest('.file-panel');
                const dropX = upE.clientX;
                const dropY = upE.clientY;

                if (parentPanel) {
                    const rect = parentPanel.getBoundingClientRect();
                    const isOutside = dropX < rect.left || dropX > rect.right ||
                        dropY < rect.top || dropY > rect.bottom;

                    if (isOutside) {
                        // Open audio player at drop position
                        openAudioPlayerPanelAtPosition(title, duration, audioUrl, dropX - 160, dropY - 100);
                    }
                }
                isDragging = false;
            }
        };

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    });
}

// Function to create a simple audio player panel
function openAudioPlayerPanel(title, duration, audioUrl) {
    // Calculate position using grid
    const col = cascadeIndex % gridColumns;
    const row = Math.floor(cascadeIndex / gridColumns);
    const offsetMultiplier = cascadeIndex % 3;
    const x = gridStartX + (col * gridSpacingX) + (offsetMultiplier * cascadeOffset);
    const y = gridStartY + (row * gridSpacingY) + (offsetMultiplier * cascadeOffset);
    cascadeIndex++;

    openAudioPlayerPanelAtPosition(title, duration, audioUrl, x, y);
}

// Function to create audio player panel at specific position
function openAudioPlayerPanelAtPosition(title, duration, audioUrl, x, y) {
    const container = document.getElementById('floatingPanelsContainer');
    if (!container) return;

    // Check if audio panel for this title is already open
    const sanitizedTitle = title.replace(/[^a-zA-Z0-9]/g, '').substring(0, 30).toLowerCase();
    const existingPanel = document.getElementById(`panel-audio-${sanitizedTitle}`);
    if (existingPanel) {
        return;
    }

    maxZIndex += 10;
    const zIndex = maxZIndex;

    // Create panel with consistent ID based on title
    const panel = document.createElement('div');
    panel.className = 'file-panel audio-player-panel vinyl-audio-player';
    panel.id = `panel-audio-${sanitizedTitle}`;
    panel.style.zIndex = zIndex;
    // On mobile, don't set any sizing - CSS handles full width and auto height
    if (!isMobile()) {
        // Check for saved position, otherwise use provided position
        const savedPos = getSavedPosition('panel', panel.id);
        if (savedPos) {
            panel.style.left = savedPos.left;
            panel.style.top = savedPos.top;
        } else {
            panel.style.left = x + 'px';
            panel.style.top = y + 'px';
        }
        panel.style.width = '300px';
        panel.style.maxHeight = '85px';
    }

    // Generate unique audio ID
    const audioId = `audio-${Date.now()}`;

    // Generate waveform bars - fewer, smaller bars for subtle look
    const waveformBars = Array.from({ length: 35 }, (_, i) => {
        const baseHeight = 4 + Math.random() * 16;
        const delay = (i * 0.015).toFixed(3);
        return `<div class="waveform-bar" style="height: ${baseHeight}px; animation-delay: ${delay}s"></div>`;
    }).join('');

    const titleHTML = `<div class="panel-title"><span class="panel-title-left">${title}</span></div>`;

    panel.innerHTML = `
        ${getPanelHeaderHTML({ titleHTML })}
        <div class="panel-content audio-player-content">
            <div class="audio-grid-overlay"></div>

            <!-- Vinyl disc in corner -->
            <div class="audio-vinyl-container">
                <div class="audio-vinyl-disc">
                    <div class="audio-vinyl-label">ASPEN</div>
                </div>
            </div>

            <!-- Controls area -->
            <div class="audio-main-area">
                <!-- Transport + Waveform row -->
                <div class="audio-transport-row">
                    <button class="audio-btn audio-rewind" title="Rewind">⏮</button>
                    <button class="audio-btn audio-play" title="Play/Pause">▶</button>
                    <button class="audio-btn audio-forward" title="Forward">⏭</button>
                    <div class="audio-waveform">${waveformBars}</div>
                </div>

                <!-- Time + Volume row -->
                <div class="audio-info-row">
                    <span class="audio-time-display">0:00 / ${duration}</span>
                    <div class="audio-volume-group">
                        <span class="audio-vol-label">VOL</span>
                        <input type="range" class="audio-volume-slider" min="0" max="100" value="80">
                    </div>
                </div>
            </div>

            <audio id="${audioId}" src="${audioUrl}" preload="metadata"></audio>
        </div>
    `;

    // Add to container
    container.appendChild(panel);

    // Make draggable
    makeElementDraggable(panel);

    // Get elements
    const closeBtn = panel.querySelector('.panel-control-btn.close');
    const playBtn = panel.querySelector('.audio-play');
    const rewindBtn = panel.querySelector('.audio-rewind');
    const forwardBtn = panel.querySelector('.audio-forward');
    const audioEl = panel.querySelector(`#${audioId}`);
    const vinylDisc = panel.querySelector('.audio-vinyl-disc');
    const waveformArea = panel.querySelector('.audio-waveform');
    const waveformBarsEl = panel.querySelectorAll('.waveform-bar');
    const timeDisplay = panel.querySelector('.audio-time-display');
    const volumeSlider = panel.querySelector('.audio-volume-slider');

    // Format time helper
    function formatTime(seconds) {
        if (isNaN(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    // Close button
    closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (audioEl) audioEl.pause();
        panel.remove();
    });

    // Play/Pause button
    playBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (audioEl.paused) {
            audioEl.play().then(() => {
                playBtn.textContent = '❚❚';
                playBtn.classList.add('playing');
                waveformArea.classList.add('playing');
                if (vinylDisc) vinylDisc.classList.add('spinning');
            }).catch(() => {});
        } else {
            audioEl.pause();
            playBtn.textContent = '▶';
            playBtn.classList.remove('playing');
            waveformArea.classList.remove('playing');
            if (vinylDisc) vinylDisc.classList.remove('spinning');
        }
    });

    // Rewind
    rewindBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        audioEl.currentTime = Math.max(0, audioEl.currentTime - 10);
    });

    // Forward
    forwardBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        audioEl.currentTime = Math.min(audioEl.duration || 0, audioEl.currentTime + 10);
    });

    // Set default volume
    audioEl.volume = 0.8;

    // Volume slider
    volumeSlider.addEventListener('input', (e) => {
        audioEl.volume = e.target.value / 100;
    });

    // Waveform click to seek
    waveformArea.addEventListener('click', (e) => {
        const rect = waveformArea.getBoundingClientRect();
        const percent = (e.clientX - rect.left) / rect.width;
        if (audioEl.duration) {
            audioEl.currentTime = percent * audioEl.duration;
        }
    });

    // Update waveform progress on timeupdate
    audioEl.addEventListener('timeupdate', () => {
        if (audioEl.duration) {
            const percent = audioEl.currentTime / audioEl.duration;
            const totalBars = waveformBarsEl.length;
            const playedBars = Math.floor(percent * totalBars);

            // Update bar colors
            waveformBarsEl.forEach((bar, index) => {
                if (index < playedBars) {
                    bar.classList.add('played');
                } else {
                    bar.classList.remove('played');
                }
            });

            // Update time display
            if (timeDisplay) {
                timeDisplay.textContent = `${formatTime(audioEl.currentTime)} / ${formatTime(audioEl.duration)}`;
            }
        }
    });

    // Update total time when metadata loads
    audioEl.addEventListener('loadedmetadata', () => {
        if (timeDisplay) {
            timeDisplay.textContent = `0:00 / ${formatTime(audioEl.duration)}`;
        }
    });

    // Reset on end
    audioEl.addEventListener('ended', () => {
        playBtn.textContent = '▶';
        playBtn.classList.remove('playing');
        waveformArea.classList.remove('playing');
        if (vinylDisc) vinylDisc.classList.remove('spinning');
        waveformBarsEl.forEach(bar => bar.classList.remove('played'));
        if (timeDisplay) {
            timeDisplay.textContent = `0:00 / ${formatTime(audioEl.duration)}`;
        }
    });
}

function closeFilePanel(panelId) {
    const panel = document.getElementById(panelId);
    if (!panel) return;

    const itemNumber = panel.dataset.itemNumber;
    const isHeaderPanel = panel.dataset.isHeaderPanel === 'true';

    // Remove the panel
    panel.remove();

    // On mobile, check if pagination needs to be updated or removed
    if (isMobile()) {
        const container = document.getElementById('floatingPanelsContainer');
        const remainingPanels = container ? container.querySelectorAll('.file-panel').length : 0;
        if (remainingPanels <= 1) {
            removePanelPagination();
        }
    }

    // Update panel tracking and check if header should auto-close
    if (itemNumber && itemPanelGroups[itemNumber]) {
        const group = itemPanelGroups[itemNumber];

        if (isHeaderPanel) {
            // If closing header manually, clear the header reference
            group.headerPanelId = null;
        } else {
            // Remove this panel from content panels list
            group.contentPanelIds = group.contentPanelIds.filter(id => id !== panelId);

            // Check if all content panels are closed
            const remainingContentPanels = group.contentPanelIds.filter(id =>
                document.getElementById(id) !== null
            );

            // If no content panels remain and there's a header panel, close it
            if (remainingContentPanels.length === 0 && group.headerPanelId) {
                const headerPanel = document.getElementById(group.headerPanelId);
                if (headerPanel) {
                    headerPanel.remove();
                }
                group.headerPanelId = null;
            }

            // Update the list to only include existing panels
            group.contentPanelIds = remainingContentPanels;
        }
    }
}

let draggedElement = null;
let dragOffsetX = 0;
let dragOffsetY = 0;
let resizeMode = null;
let resizeStartX = 0;
let resizeStartY = 0;
let resizeStartWidth = 0;
let resizeStartHeight = 0;

// Check if tablet view and container requires scrolling (many panels)
// Now always returns false - we use long-press to enter drag mode instead of disabling drag
function isTabletWithScrolling() {
    return false;
}

function makeElementDraggable(element) {
    const header = element.querySelector('.panel-header');

    // Touch drag for mobile/tablet - uses global drag mode
    // Long-press anywhere on panel to enter drag mode
    let panelLongPressTimer = null;
    let isPanelBeingDragged = false;
    let panelTouchStartX, panelTouchStartY, panelTouchStartLeft, panelTouchStartTop;

    function handlePanelTouchStart(e) {
        // On tablet with scrolling content, disable dragging - let user scroll instead
        if (isTabletWithScrolling()) return;

        const touch = e.touches[0];
        panelTouchStartX = touch.clientX;
        panelTouchStartY = touch.clientY;

        // Get actual screen position using getBoundingClientRect (works for both relative and fixed)
        const rect = element.getBoundingClientRect();
        panelTouchStartLeft = rect.left;
        panelTouchStartTop = rect.top;

        // If already in drag mode, can drag immediately
        if (isGlobalDragMode) {
            isPanelBeingDragged = true;
            // Set fixed position based on current screen position BEFORE adding dragging class
            element.style.left = rect.left + 'px';
            element.style.top = rect.top + 'px';
            element.style.width = rect.width + 'px';
            element.classList.add('dragging');
            maxZIndex += 10;
            element.style.zIndex = maxZIndex;
        } else {
            // Start long press timer to enter global drag mode
            panelLongPressTimer = setTimeout(() => {
                enterGlobalDragMode();
                isPanelBeingDragged = true;
                // Set fixed position based on current screen position BEFORE adding dragging class
                const currentRect = element.getBoundingClientRect();
                element.style.left = currentRect.left + 'px';
                element.style.top = currentRect.top + 'px';
                element.style.width = currentRect.width + 'px';
                element.classList.add('dragging');
                maxZIndex += 10;
                element.style.zIndex = maxZIndex;
            }, GLOBAL_LONG_PRESS_DURATION);
        }
    }

    function handlePanelTouchMove(e) {
        const touch = e.touches[0];
        const dx = touch.clientX - panelTouchStartX;
        const dy = touch.clientY - panelTouchStartY;

        if (!isGlobalDragMode && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) {
            clearTimeout(panelLongPressTimer);
        }

        if (isGlobalDragMode && isPanelBeingDragged) {
            e.preventDefault();
            element.style.left = (panelTouchStartLeft + dx) + 'px';
            element.style.top = (panelTouchStartTop + dy) + 'px';
        }
    }

    function handlePanelTouchEnd() {
        clearTimeout(panelLongPressTimer);
        if (isPanelBeingDragged) {
            isPanelBeingDragged = false;
            element.classList.remove('dragging');
            // Mark as repositioned so it stays in fixed position (for tablet grid layout)
            element.classList.add('repositioned');
            // Save panel position after drag
            const panelId = element.id;
            if (panelId) {
                savePosition('panel', panelId, element.style.left, element.style.top);
            }
        }
    }

    function handlePanelTouchCancel() {
        clearTimeout(panelLongPressTimer);
        isPanelBeingDragged = false;
        element.classList.remove('dragging');
    }

    // Add touch listeners to header only for long-press drag
    // Note: We only add to header (not entire panel) to avoid interfering with
    // native scroll behavior in mobile view where panels are in a scrollable container
    if (header) {
        header.addEventListener('touchstart', handlePanelTouchStart, { passive: true });
        header.addEventListener('touchmove', handlePanelTouchMove, { passive: false });
        header.addEventListener('touchend', handlePanelTouchEnd);
        header.addEventListener('touchcancel', handlePanelTouchCancel);
    }

    // Dragging from header (mouse for desktop)
    if (header) {
        header.addEventListener('mousedown', (e) => {
            // On tablet with scrolling content, disable dragging - let user scroll instead
            if (isTabletWithScrolling()) return;

            // Get actual screen position using getBoundingClientRect (works for both relative and fixed)
            const rect = element.getBoundingClientRect();

            draggedElement = element;
            dragOffsetX = e.clientX - rect.left;
            dragOffsetY = e.clientY - rect.top;
            hasDraggedPanel = false;

            element.style.cursor = 'grabbing';

            // Bring panel to top when clicking
            maxZIndex += 10;
            element.style.zIndex = maxZIndex;

            document.addEventListener('mousemove', dragElement);
            document.addEventListener('mouseup', stopDragging);
        });
    }

    // Resizing from edges
    const resizeHandles = element.querySelectorAll('.resize-handle');
    resizeHandles.forEach(handle => {
        handle.addEventListener('mousedown', (e) => {
            e.preventDefault();
            e.stopPropagation();

            resizeMode = handle.className.split(' ')[1]; // 'right', 'bottom', or 'corner'
            resizeStartX = e.clientX;
            resizeStartY = e.clientY;
            resizeStartWidth = element.offsetWidth;
            resizeStartHeight = element.offsetHeight;
            draggedElement = element; // Store reference for resizeElement function

            element.classList.add('resizing');

            // Bring to top
            maxZIndex += 10;
            element.style.zIndex = maxZIndex;

            document.addEventListener('mousemove', resizeElement);
            document.addEventListener('mouseup', stopResizing);
        });
    });
}

let hasDraggedPanel = false;

function dragElement(e) {
    if (!draggedElement) return;

    // Check if we've moved enough to count as dragging (5px threshold)
    if (!hasDraggedPanel) {
        const rect = draggedElement.getBoundingClientRect();
        const movedX = Math.abs(e.clientX - (rect.left + dragOffsetX));
        const movedY = Math.abs(e.clientY - (rect.top + dragOffsetY));

        if (movedX > 5 || movedY > 5) {
            hasDraggedPanel = true;
            // Now set fixed position and dragging class
            draggedElement.style.left = rect.left + 'px';
            draggedElement.style.top = rect.top + 'px';
            draggedElement.style.width = rect.width + 'px';
            draggedElement.classList.add('dragging');
        } else {
            return; // Haven't moved enough yet
        }
    }

    const x = e.clientX - dragOffsetX;
    const y = e.clientY - dragOffsetY;

    draggedElement.style.left = x + 'px';
    draggedElement.style.top = y + 'px';
}

function resizeElement(e) {
    if (!resizeMode) return;

    const deltaX = e.clientX - resizeStartX;
    const deltaY = e.clientY - resizeStartY;

    let newWidth = resizeStartWidth;
    let newHeight = resizeStartHeight;

    // Determine minimum sizes based on panel content type
    // Text panels need larger minimums for readability
    const hasTextContent = draggedElement.querySelector('.panel-text, .long-form-panel, .form-panel, .letterprint-panel');
    const minWidth = hasTextContent ? 280 : 160;
    const minHeight = hasTextContent ? 200 : 140;

    // Maximum size constraints (viewport boundaries, or custom max if specified)
    const customMaxWidth = draggedElement.dataset.maxPanelWidth ? parseInt(draggedElement.dataset.maxPanelWidth) : null;
    const maxWidth = customMaxWidth ? Math.min(customMaxWidth, window.innerWidth - 40) : window.innerWidth - 40;
    const maxHeight = window.innerHeight - 80;

    // Apply width change
    if (resizeMode === 'right' || resizeMode === 'corner') {
        newWidth = Math.min(maxWidth, Math.max(minWidth, resizeStartWidth + deltaX));
    }

    // Apply height change
    if (resizeMode === 'bottom' || resizeMode === 'corner') {
        newHeight = Math.min(maxHeight, Math.max(minHeight, resizeStartHeight + deltaY));
    }

    draggedElement.style.width = newWidth + 'px';
    // Use maxHeight instead of height to allow content to be smaller if it fits
    draggedElement.style.maxHeight = newHeight + 'px';
    draggedElement.style.height = 'auto';
}

function stopDragging() {
    if (draggedElement) {
        draggedElement.classList.remove('dragging');
        draggedElement.style.cursor = 'grab';

        // Only mark as repositioned and save position if actual dragging happened
        if (hasDraggedPanel) {
            draggedElement.classList.add('repositioned');
            const panelId = draggedElement.id;
            if (panelId) {
                savePosition('panel', panelId, draggedElement.style.left, draggedElement.style.top);
            }
        }

        draggedElement = null;
    }

    hasDraggedPanel = false;
    document.removeEventListener('mousemove', dragElement);
    document.removeEventListener('mouseup', stopDragging);
}

function stopResizing() {
    if (draggedElement) {
        draggedElement.classList.remove('resizing');
        // Mark as repositioned so it maintains fixed positioning
        draggedElement.classList.add('repositioned');
        draggedElement = null;
    }
    resizeMode = null;

    document.removeEventListener('mousemove', resizeElement);
    document.removeEventListener('mouseup', stopResizing);
}

// ============================================
// FORM SAVE/LOAD FUNCTIONALITY
// Save form data to localStorage and restore on panel open
// ============================================

const FORM_STORAGE_KEY = 'aspen-form-data';

// Get all saved form data
function getFormData() {
    try {
        const data = localStorage.getItem(FORM_STORAGE_KEY);
        return data ? JSON.parse(data) : {};
    } catch {
        return {};
    }
}

// Save form data for a specific form
function saveFormData(formId, data) {
    try {
        const allData = getFormData();
        allData[formId] = {
            ...data,
            savedAt: new Date().toISOString()
        };
        localStorage.setItem(FORM_STORAGE_KEY, JSON.stringify(allData));
        return true;
    } catch {
        return false;
    }
}

// Clear form data for a specific form
function clearFormData(formId) {
    try {
        const allData = getFormData();
        delete allData[formId];
        localStorage.setItem(FORM_STORAGE_KEY, JSON.stringify(allData));
        return true;
    } catch {
        return false;
    }
}

// Initialize form functionality on a panel
function initializeFormPanel(panel) {
    const formPanel = panel.querySelector('.form-panel');
    if (!formPanel) return;

    // Get form ID from panel ID
    const formId = panel.id || 'form-' + Date.now();

    // Get all form inputs
    const inputs = formPanel.querySelectorAll('input[type="text"], input[type="email"], input[type="tel"]');
    const checkboxes = formPanel.querySelectorAll('input[type="checkbox"], input[type="radio"]');

    // Load saved data
    const savedData = getFormData()[formId];
    if (savedData) {
        // Restore text inputs
        inputs.forEach((input, index) => {
            const key = input.name || `input-${index}`;
            if (savedData[key] !== undefined) {
                input.value = savedData[key];
            }
        });

        // Restore checkboxes/radios
        checkboxes.forEach((checkbox, index) => {
            const key = checkbox.name || `checkbox-${index}`;
            if (savedData[key] !== undefined) {
                checkbox.checked = savedData[key];
            }
        });
    }

    // Auto-save on input change
    function autoSave() {
        const data = {};

        inputs.forEach((input, index) => {
            const key = input.name || `input-${index}`;
            data[key] = input.value;
        });

        checkboxes.forEach((checkbox, index) => {
            const key = checkbox.name || `checkbox-${index}`;
            data[key] = checkbox.checked;
        });

        saveFormData(formId, data);

        // Show save status if element exists
        const statusEl = formPanel.querySelector('.form-save-status');
        if (statusEl) {
            statusEl.textContent = 'Saved';
            statusEl.classList.add('visible', 'saved');
            setTimeout(() => {
                statusEl.classList.remove('visible');
            }, 2000);
        }
    }

    // Add change listeners to all inputs
    inputs.forEach(input => {
        input.addEventListener('input', debounce(autoSave, 500));
    });

    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', autoSave);
    });

    // Handle save button if exists
    const saveBtn = formPanel.querySelector('.form-btn.primary, .form-btn-save');
    if (saveBtn) {
        saveBtn.addEventListener('click', (e) => {
            e.preventDefault();
            autoSave();
        });
    }

    // Handle clear button if exists
    const clearBtn = formPanel.querySelector('.form-btn-clear');
    if (clearBtn) {
        clearBtn.addEventListener('click', (e) => {
            e.preventDefault();

            // Clear all inputs
            inputs.forEach(input => {
                input.value = '';
            });

            checkboxes.forEach(checkbox => {
                checkbox.checked = false;
            });

            // Clear from storage
            clearFormData(formId);

            // Show status
            const statusEl = formPanel.querySelector('.form-save-status');
            if (statusEl) {
                statusEl.textContent = 'Cleared';
                statusEl.classList.add('visible');
                statusEl.classList.remove('saved');
                setTimeout(() => {
                    statusEl.classList.remove('visible');
                }, 2000);
            }
        });
    }
}

// Simple debounce function for auto-save
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Hook into panel creation to initialize forms
// This extends the existing createFloatingPanelAtPosition function
const originalCreateFloatingPanelAtPosition = createFloatingPanelAtPosition;
createFloatingPanelAtPosition = function(file, itemNumber, position) {
    originalCreateFloatingPanelAtPosition(file, itemNumber, position);

    // Find the newly created panel and initialize form if it has one
    setTimeout(() => {
        const panels = document.querySelectorAll('.file-panel');
        const lastPanel = panels[panels.length - 1];
        if (lastPanel && lastPanel.querySelector('.form-panel')) {
            initializeFormPanel(lastPanel);
        }
    }, 100);
};

// Also extend createFloatingPanel
const originalCreateFloatingPanel = createFloatingPanel;
createFloatingPanel = function(file, itemNumber) {
    originalCreateFloatingPanel(file, itemNumber);

    // Find the newly created panel and initialize form if it has one
    setTimeout(() => {
        const panels = document.querySelectorAll('.file-panel');
        const lastPanel = panels[panels.length - 1];
        if (lastPanel && lastPanel.querySelector('.form-panel')) {
            initializeFormPanel(lastPanel);
        }
    }, 100);
};


// File preview and navigation

function clearFilesColumnView() {
    const filesColumn = document.querySelector('.files-column.active');
    if (filesColumn) {
        filesColumn.remove();
    }
}

// Icon view for Item folder (shows files as icon folders)
function displayFilesInIconView(itemNumber, containerSelector) {
    const key = `${currentIssueNumber}-${itemNumber}`;
    const files = itemFiles[key];
    if (!files) return;

    const container = document.querySelector(containerSelector);
    container.innerHTML = '';

    // Pre-assign random panel sizes to each file so thumbnails match
    files.forEach(file => {
        file.panelSize = panelSizeOptions[Math.floor(Math.random() * panelSizeOptions.length)];
    });

    // Get item name from issueContents
    const issueItems = issueContents[currentIssueNumber] || [];
    const currentItem = issueItems.find(i => i.number === itemNumber);
    const itemName = currentItem ? currentItem.title.replace(/<br>/g, ' ') : '';
    const displayItemName = itemName ? `${itemNumber}. ${itemName}` : `Item ${itemNumber}`;

    // Update the pane title with breadcrumb navigation using current issue theme
    const paneTitle = document.getElementById('paneTitle');
    const theme = issueThemes[currentIssueNumber];
    const primaryColor = theme ? theme.primaryColor : '#0A0A0A';

    // Create breadcrumb with minimal style - entire thing is clickable to go back
    paneTitle.innerHTML = `<span style="cursor: pointer; display: inline-flex; align-items: center; gap: 8px; transition: all 0.2s ease;" id="navBreadcrumb">
        <span style="color: var(--theme-primary, ${primaryColor}); opacity: 0.7;">${getIssueLabel(currentIssueNumber).toUpperCase()}</span>
        <span style="color: var(--theme-primary, ${primaryColor}); opacity: 0.4;">›</span>
        <span style="color: var(--theme-primary, ${primaryColor});">${displayItemName}</span>
    </span>`;

    const breadcrumb = document.getElementById('navBreadcrumb');
    breadcrumb.addEventListener('click', exitIconFolderView);
    breadcrumb.addEventListener('mouseover', () => {
        // breadcrumb.style.filter = `drop-shadow(0 0 12px ${theme ? theme.hoverGlow : 'rgba(255, 140, 0, 0.6)'})`;
    });
    breadcrumb.addEventListener('mouseout', () => {
        breadcrumb.style.filter = 'none';
    });

    // Create file grid view
    const fileGridView = document.createElement('div');
    fileGridView.className = 'file-grid-view active';

    // Grid of files
    const grid = document.createElement('div');
    grid.className = 'file-grid';

    files.forEach(file => {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        
        // Determine file type
        let fileTypeForClass = 'document';
        
        if (file.type === 'image') {
            fileTypeForClass = 'image';
        } else if (file.name && file.name.match(/\.(txt|md|text)$/i)) {
            fileTypeForClass = 'text';
        } else if (file.name && file.name.match(/\.(pdf)$/i)) {
            fileTypeForClass = 'pdf';
        } else if (file.name && file.name.match(/\.(mp3|wav|aac|flac|ogg)$/i)) {
            fileTypeForClass = 'audio';
        } else if (file.name && file.name.match(/\.(mp4|avi|mov|mkv|webm)$/i)) {
            fileTypeForClass = 'video';
        } else if (file.type === 'folder') {
            fileTypeForClass = 'folder';
        }
        
        fileItem.classList.add(fileTypeForClass);

        // Icon wrapper with proportions matching the panel size
        const iconWrapper = document.createElement('div');
        iconWrapper.className = 'file-icon-wrapper';
        
        // Calculate aspect ratio based on panel size
        if (file.panelSize) {
            const aspectRatio = file.panelSize.width / file.panelSize.height;
            iconWrapper.style.aspectRatio = aspectRatio;
        }
        
        // For image files, set background image
        if (fileTypeForClass === 'image' && file.url) {
            iconWrapper.style.backgroundImage = `url('${file.url}')`;
            iconWrapper.style.backgroundSize = 'cover';
            iconWrapper.style.backgroundPosition = 'center';
        }
        
        // Type badge
        const badge = document.createElement('div');
        badge.className = 'file-type-badge';
        
        const badgeTexts = {
            image: 'IMG',
            text: 'TXT',
            pdf: 'PDF',
            audio: 'MP3',
            video: 'VID',
            document: 'DOC',
            folder: 'FOL'
        };
        
        badge.textContent = badgeTexts[fileTypeForClass] || 'FILE';
        iconWrapper.appendChild(badge);

        // Label
        const label = document.createElement('div');
        label.className = 'file-label';
        const fileName = file.name.replace(/\.[^/.]+$/, "");
        label.textContent = fileName;

        fileItem.appendChild(iconWrapper);
        fileItem.appendChild(label);

        // Click to select
        fileItem.addEventListener('click', () => {
            document.querySelectorAll('.file-item').forEach(f => f.classList.remove('selected'));
            fileItem.classList.add('selected');
        });

        fileItem.addEventListener('dblclick', (e) => {
            openFileWithSize(itemNumber, file.id, file.size);
        });

        grid.appendChild(fileItem);
    });

    fileGridView.appendChild(grid);
    container.appendChild(fileGridView);
    currentItemFolder = itemNumber;
    currentViewTypeInFolder = 'icons';
}

function exitIconFolderView() {
    const fileGridView = document.querySelector('.file-grid-view.active');
    if (fileGridView) {
        fileGridView.remove();
    }
    // Restore original pane title
    const paneTitle = document.getElementById('paneTitle');
    paneTitle.textContent = 'ISSUE CONTENTS';
    currentItemFolder = null;
}


// Ambient movement behaviors

let ambientAnimationFrame = null;
let ambientActive = false;
let ambientStartTime = Date.now();
let currentAmbientMode = 'general'; // 'general' or issue number (1-10)

// ============================================
// BEHAVIOR DEFINITIONS
// ============================================

// GENERAL BEHAVIOR: The neutral "Aspen" personality
// This is the default state - organic, alive, like a colony of bacteria
const GENERAL_BEHAVIOR = {
    name: 'Aspen Archive',
    description: 'Organic floating - like organisms swimming in a petri dish',

    // Movement parameters
    breathing: {
        enabled: true,
        amplitude: 4.0,      // How much folders "breathe" (scale) - MORE VISIBLE
        frequency: 0.12,     // How fast (lower = slower breathing)
        phaseOffset: true    // Each folder breathes at different phase
    },

    drift: {
        enabled: true,
        maxOffset: 12,       // Maximum pixels of drift - MUCH MORE VISIBLE
        speed: 0.25,         // How fast they drift - FASTER
        returnForce: 0.008   // How strongly they return to origin - WEAKER for more float
    },

    microMovement: {
        enabled: true,
        jitter: 1.5,         // Random micro-movement amplitude - MORE VISIBLE
        frequency: 0.7       // How often jitter occurs
    },

    // UNIQUE: Sine swimming for the "bacteria colony" effect
    sineSwimming: {
        enabled: true,
        xAmplitude: 6,       // Horizontal wave amplitude
        yAmplitude: 4,       // Vertical wave amplitude
        xFrequency: 0.15,    // Slow horizontal wave
        yFrequency: 0.12,    // Slow vertical wave
        phaseOffset: true    // Each folder swims at different phase
    },

    // Visual parameters
    glowPulse: {
        enabled: false,
        intensity: 0,
        frequency: 0
    }
};

// ISSUE-SPECIFIC BEHAVIORS
// Each issue has a distinct movement personality that reflects its artistic character
const ISSUE_BEHAVIORS = {

    // ════════════════════════════════════════════════════════════
    // ISSUE 1: BLACK BOX
    // Character: Sharp, mechanical, precise, brutalist
    // Like a machine - controlled, deliberate movements
    // ════════════════════════════════════════════════════════════
    1: {
        name: 'Black Box',
        description: 'Mechanical precision - sharp, deliberate, no randomness',

        breathing: {
            enabled: true,
            amplitude: 2.0,      // Synchronized breathing - VISIBLE
            frequency: 0.06,     // Very slow - machine-like
            phaseOffset: false   // ALL folders breathe in SYNC (mechanical)
        },

        drift: {
            enabled: false       // NO drift - machines are precise
        },

        microMovement: {
            enabled: false       // NO jitter - machines don't jitter
        },

        // UNIQUE: Sharp "step" movements - sudden jumps
        stepMovement: {
            enabled: true,
            probability: 0.015,  // More frequent so you can see it
            stepSize: 8,         // Bigger steps - 8px jumps
            duration: 80         // Quick snap
        },

        glowPulse: {
            enabled: true,
            intensity: 0.4,
            frequency: 0.1,
            color: 'rgba(255, 255, 255, 0.5)'
        }
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 2: WHITE BOX
    // Character: Scholarly, archival, gentle, paper-like
    // Like pages settling - soft, quiet, almost still
    // ════════════════════════════════════════════════════════════
    2: {
        name: 'White Box',
        description: 'Scholarly stillness - gentle settling, paper-like quiet',

        breathing: {
            enabled: true,
            amplitude: 0.4,      // Gentle breathing
            frequency: 0.05,     // Very slow - contemplative
            phaseOffset: true
        },

        drift: {
            enabled: true,
            maxOffset: 1.5,      // Minimal drift
            speed: 0.02,         // Very slow
            returnForce: 0.05    // Gently returns
        },

        microMovement: {
            enabled: false       // Too refined for jitter
        },

        // UNIQUE: Occasional opacity flutter (like old paper)
        opacityFlutter: {
            enabled: true,
            probability: 0.01,
            range: [0.92, 1.0],
            duration: 800
        },

        glowPulse: {
            enabled: false
        }
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 3: POP ART
    // Character: Energetic, snappy, explosive, attention-grabbing
    // Like a comic book - POW! BAM! Sudden movements
    // ════════════════════════════════════════════════════════════
    3: {
        name: 'Pop Art',
        description: 'Comic energy - snappy, explosive, attention-grabbing',

        breathing: {
            enabled: true,
            amplitude: 6.0,      // EXAGGERATED breathing - very visible
            frequency: 0.4,      // FAST pulsing
            phaseOffset: true
        },

        drift: {
            enabled: true,
            maxOffset: 15,       // BIG drift
            speed: 0.3,          // FAST movement
            returnForce: 0.1     // Snappy bounce back
        },

        microMovement: {
            enabled: true,
            jitter: 3.0,         // LOTS of jitter - energetic
            frequency: 0.9       // Very frequent
        },

        // UNIQUE: Random "pop" moments - sudden scale burst - POW!
        popBurst: {
            enabled: true,
            probability: 0.025,   // More frequent pops
            scale: 1.2,           // 20% bigger burst
            duration: 200,
            easing: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)'
        },

        // UNIQUE: Color saturation pulses
        saturationPulse: {
            enabled: true,
            frequency: 0.5,
            range: [1.0, 1.5]     // More saturated
        },

        glowPulse: {
            enabled: true,
            intensity: 0.6,
            frequency: 0.6,
            color: 'rgba(255, 0, 110, 0.7)'
        }
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 4: McLUHAN
    // Character: Digital, glitchy, terminal-like, media-saturated
    // Like a CRT monitor - scan lines, glitches, digital artifacts
    // ════════════════════════════════════════════════════════════
    4: {
        name: 'McLuhan',
        description: 'Digital glitch - terminal aesthetics, scan line artifacts',

        breathing: {
            enabled: true,
            amplitude: 2.5,       // Visible stepped breathing
            frequency: 0.15,
            phaseOffset: true,
            // UNIQUE: Stepped breathing (digital quantization)
            stepped: true,
            steps: 4              // Fewer steps = more obvious stepping
        },

        drift: {
            enabled: true,
            maxOffset: 6,
            speed: 0.12,
            returnForce: 0.04
        },

        microMovement: {
            enabled: true,
            jitter: 1.5,          // More digital jitter
            frequency: 0.5
        },

        // UNIQUE: Glitch displacement - THE KEY FEATURE
        glitchDisplacement: {
            enabled: true,
            probability: 0.06,    // 6% - much more frequent glitches
            maxOffset: 20,        // BIG glitches - 20px displacement
            duration: 100,        // Quick glitch
            chromatic: true       // RGB channel split
        },

        // UNIQUE: Scanline pass effect
        scanlineEffect: {
            enabled: true,
            frequency: 0.03,
            opacity: 0.12
        },

        glowPulse: {
            enabled: true,
            intensity: 0.5,
            frequency: 0.25,
            color: 'rgba(0, 255, 65, 0.6)'
        }
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 5: MINIMALISM
    // Character: Precise, grid-based, mathematical, restrained
    // Like a blueprint - everything aligned, measured, intentional
    // ════════════════════════════════════════════════════════════
    5: {
        name: 'Minimalism',
        description: 'Grid precision - mathematical, aligned, measured',

        breathing: {
            enabled: true,
            amplitude: 1.0,      // Subtle but visible
            frequency: 0.04,     // Very slow - contemplative
            phaseOffset: false   // ALL synchronized (geometric order)
        },

        drift: {
            enabled: false       // ZERO drift - pure stillness
        },

        microMovement: {
            enabled: false       // ZERO randomness - pure order
        },

        // No unique effects - minimalism is about absence
        // The contrast with other issues IS the effect

        glowPulse: {
            enabled: false       // Too decorative for minimalism
        }
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 6: PERFORMANCE ART
    // Character: Theatrical, dramatic, expressive, presence
    // Like a stage - spotlight moments, dramatic pauses
    // ════════════════════════════════════════════════════════════
    6: {
        name: 'Performance Art',
        description: 'Theatrical presence - dramatic, expressive, spotlight moments',

        breathing: {
            enabled: true,
            amplitude: 1.0,      // Noticeable - like a performer breathing
            frequency: 0.1,
            phaseOffset: true
        },

        drift: {
            enabled: true,
            maxOffset: 4,
            speed: 0.08,
            returnForce: 0.02
        },

        microMovement: {
            enabled: true,
            jitter: 0.4,
            frequency: 0.3
        },

        // UNIQUE: Spotlight effect - random folder gets "attention"
        spotlightMoment: {
            enabled: true,
            probability: 0.004,
            duration: 1500,
            brightnessBoost: 1.15,
            scaleBoost: 1.02
        },

        // UNIQUE: Dramatic rotation sway
        dramaticSway: {
            enabled: true,
            amplitude: 1.5,      // Degrees
            frequency: 0.08
        },

        glowPulse: {
            enabled: true,
            intensity: 0.25,
            frequency: 0.15,
            color: 'rgba(217, 48, 37, 0.3)'
        }
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 7: BRITISH
    // Character: Refined, elegant, mod, sophisticated floating
    // Like paper in gentle wind - dignified, effortless
    // ════════════════════════════════════════════════════════════
    7: {
        name: 'British',
        description: 'Refined floating - elegant, dignified, effortless lift',

        breathing: {
            enabled: true,
            amplitude: 0.6,
            frequency: 0.08,
            phaseOffset: true
        },

        drift: {
            enabled: true,
            maxOffset: 3,
            speed: 0.05,         // Slow, dignified
            returnForce: 0.015   // Gentle return
        },

        microMovement: {
            enabled: false       // Too common for British refinement
        },

        // UNIQUE: Gentle float - subtle Y-axis lift
        gentleFloat: {
            enabled: true,
            amplitude: 2,        // 2px up/down
            frequency: 0.06
        },

        // UNIQUE: 3D tilt - perspective rotation
        perspectiveTilt: {
            enabled: true,
            maxAngle: 3,         // Degrees
            frequency: 0.04
        },

        glowPulse: {
            enabled: true,
            intensity: 0.15,
            frequency: 0.08,
            color: 'rgba(0, 114, 206, 0.2)'
        }
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 8: FLUXUS
    // Character: Chaotic, playful, unpredictable, xerox artifacts
    // Like a copy machine gone wild - random, playful errors
    // ════════════════════════════════════════════════════════════
    8: {
        name: 'Fluxus',
        description: 'Playful chaos - xerox wobble, random stamps, copy errors',

        breathing: {
            enabled: true,
            amplitude: 0.9,
            frequency: 0.12,
            phaseOffset: true,
            // UNIQUE: Irregular breathing (human-like, imperfect)
            irregular: true,
            irregularRange: [0.7, 1.3]
        },

        drift: {
            enabled: true,
            maxOffset: 6,        // Larger, messier drift
            speed: 0.12,
            returnForce: 0.01    // Weak return - stays messy
        },

        microMovement: {
            enabled: true,
            jitter: 1.2,         // Lots of jitter
            frequency: 0.9       // Frequent
        },

        // UNIQUE: Xerox wobble - rotation jitter
        xeroxWobble: {
            enabled: true,
            amplitude: 2,        // Degrees
            frequency: 0.3,
            probability: 0.4
        },

        // UNIQUE: Copy stutter - brief freeze then jump
        copyStutter: {
            enabled: true,
            probability: 0.006,
            freezeDuration: 100,
            jumpDistance: 4
        },

        glowPulse: {
            enabled: false       // Not in Fluxus aesthetic
        }
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 9: PSYCHEDELIC
    // Character: Liquid, morphing, flowing, trippy
    // Like lava lamp blobs - organic, continuous, hypnotic
    // ════════════════════════════════════════════════════════════
    9: {
        name: 'Psychedelic',
        description: 'Liquid flow - morphing, pulsing, hypnotic waves',

        breathing: {
            enabled: true,
            amplitude: 8.0,      // VERY strong breathing - trippy
            frequency: 0.25,     // Pulsing rhythm
            phaseOffset: true,
            // UNIQUE: Wave-like breathing across folders
            waveDirection: true
        },

        drift: {
            enabled: true,
            maxOffset: 25,       // HUGE flowing drift
            speed: 0.2,
            returnForce: 0.005   // Very weak return - keeps flowing forever
        },

        microMovement: {
            enabled: true,
            jitter: 2.0,
            frequency: 0.8
        },

        // UNIQUE: Sine wave swimming - MAXIMUM EFFECT
        sineSwimming: {
            enabled: true,
            xAmplitude: 15,      // Big horizontal waves
            yAmplitude: 12,      // Big vertical waves
            xFrequency: 0.2,     // Slow hypnotic movement
            yFrequency: 0.15,
            phaseOffset: true
        },

        // UNIQUE: Hue rotation pulse - colors shift!
        hueRotation: {
            enabled: true,
            frequency: 0.15,
            range: [-30, 30]     // Bigger color shifts
        },

        // UNIQUE: Blob morphing (border-radius animation)
        blobMorph: {
            enabled: true,
            frequency: 0.2
        },

        glowPulse: {
            enabled: true,
            intensity: 0.7,
            frequency: 0.4,
            color: 'rgba(255, 0, 255, 0.5)',
            multiColor: true,
            colors: ['rgba(255, 0, 255, 0.5)', 'rgba(0, 255, 255, 0.5)', 'rgba(255, 255, 0, 0.5)']
        }
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 10: JAPANESE / ZEN
    // Character: Balanced, meditative, deliberate, wabi-sabi
    // Like leaves on water - gentle, purposeful, accepting imperfection
    // ════════════════════════════════════════════════════════════
    10: {
        name: 'Japanese',
        description: 'Zen balance - meditative, gentle, purposeful stillness',

        breathing: {
            enabled: true,
            amplitude: 0.5,
            frequency: 0.04,     // Very slow - meditative
            phaseOffset: true
        },

        drift: {
            enabled: true,
            maxOffset: 2,        // Minimal, controlled
            speed: 0.03,         // Very slow
            returnForce: 0.008   // Very gentle return
        },

        microMovement: {
            enabled: false       // Too chaotic for zen
        },

        // UNIQUE: Gentle ink flow - slow horizontal drift
        inkFlow: {
            enabled: true,
            direction: 'horizontal',
            speed: 0.02,
            amplitude: 1.5
        },

        // UNIQUE: Paper settle - very subtle rotation to rest
        paperSettle: {
            enabled: true,
            maxRotation: 0.5,    // Half degree
            settleDuration: 3000
        },

        // UNIQUE: Opacity meditation - slow fade cycles
        opacityMeditation: {
            enabled: true,
            frequency: 0.02,
            range: [0.95, 1.0]
        },

        glowPulse: {
            enabled: true,
            intensity: 0.1,
            frequency: 0.03,
            color: 'rgba(204, 51, 51, 0.15)'  // Vermilion seal color
        }
    }
};

// ============================================
// AMBIENT STATE TRACKING
// ============================================

// Store original positions and current states for each folder
let folderStates = new Map();

function initializeFolderState(folder, index) {
    const rect = folder.getBoundingClientRect();
    const transform = window.getComputedStyle(folder).transform;

    folderStates.set(folder, {
        index: index,
        originalX: 0,
        originalY: 0,
        currentOffsetX: 0,
        currentOffsetY: 0,
        currentScale: 1,
        currentRotation: 0,
        currentOpacity: 1,
        currentHue: 0,
        velocityX: 0,
        velocityY: 0,
        phase: Math.random() * Math.PI * 2,  // Random starting phase
        spotlightActive: false,
        glitchActive: false,
        lastUpdate: Date.now()
    });
}

// ============================================
// MAIN AMBIENT ANIMATION LOOP
// ============================================

function startAmbientBehaviors(mode = 'general') {
    if (ambientActive) {
        stopAmbientBehaviors();
    }

    currentAmbientMode = mode;
    ambientActive = true;
    ambientStartTime = Date.now();

    // Initialize folder states
    const folders = getFoldersForCurrentContext();
    folders.forEach((folder, index) => {
        if (!folderStates.has(folder)) {
            initializeFolderState(folder, index);
        }
    });

    // Start animation loop
    animateAmbient();
}

function stopAmbientBehaviors() {
    ambientActive = false;
    if (ambientAnimationFrame) {
        cancelAnimationFrame(ambientAnimationFrame);
        ambientAnimationFrame = null;
    }

    // Reset all folders to original state
    folderStates.forEach((state, folder) => {
        if (folder && folder.style) {
            folder.style.transform = '';
            folder.style.opacity = '';
            folder.style.filter = '';
        }
    });
}

function getFoldersForCurrentContext() {
    // Get folders based on current context (desktop or issue pane)
    if (currentIssueNumber && document.querySelector('.issue-pane.active')) {
        return document.querySelectorAll('.issue-pane.active .folder-item');
    } else {
        return document.querySelectorAll('.folders-container .folder-item');
    }
}

function animateAmbient() {
    if (!ambientActive) return;

    const now = Date.now();
    const elapsed = (now - ambientStartTime) / 1000;  // Time in seconds

    // Get current behavior based on mode
    const behavior = currentAmbientMode === 'general'
        ? GENERAL_BEHAVIOR
        : (ISSUE_BEHAVIORS[currentAmbientMode] || GENERAL_BEHAVIOR);

    const folders = getFoldersForCurrentContext();

    folders.forEach((folder, index) => {
        let state = folderStates.get(folder);
        if (!state) {
            initializeFolderState(folder, index);
            state = folderStates.get(folder);
        }

        // Skip if folder is being dragged
        if (folder.classList.contains('dragging')) return;

        // Apply all active behaviors
        applyBehaviors(folder, state, behavior, elapsed, index, folders.length);

        // Apply the computed transform
        applyTransformToFolder(folder, state, behavior);
    });

    ambientAnimationFrame = requestAnimationFrame(animateAmbient);
}

// ============================================
// BEHAVIOR APPLICATION
// ============================================

function applyBehaviors(folder, state, behavior, elapsed, index, totalFolders) {
    // Reset deltas
    let deltaX = 0;
    let deltaY = 0;
    let deltaScale = 0;
    let deltaRotation = 0;
    let deltaOpacity = 0;
    let deltaHue = 0;
    let deltaSaturation = 0;
    let deltaBrightness = 0;

    // BREATHING
    if (behavior.breathing && behavior.breathing.enabled) {
        const breathPhase = behavior.breathing.phaseOffset
            ? elapsed * behavior.breathing.frequency * Math.PI * 2 + state.phase
            : elapsed * behavior.breathing.frequency * Math.PI * 2;

        let breathValue = Math.sin(breathPhase);

        // Stepped breathing (Issue 4 - digital)
        if (behavior.breathing.stepped) {
            const steps = behavior.breathing.steps || 8;
            breathValue = Math.round(breathValue * steps) / steps;
        }

        // Irregular breathing (Issue 8 - Fluxus)
        if (behavior.breathing.irregular) {
            const range = behavior.breathing.irregularRange || [0.7, 1.3];
            const irregularMultiplier = range[0] + Math.random() * (range[1] - range[0]);
            if (Math.random() < 0.05) {
                breathValue *= irregularMultiplier;
            }
        }

        // Wave direction (Issue 9 - Psychedelic)
        if (behavior.breathing.waveDirection) {
            const wavePhase = elapsed * 0.5 + (index / totalFolders) * Math.PI * 2;
            breathValue = Math.sin(wavePhase);
        }

        deltaScale = breathValue * behavior.breathing.amplitude * 0.02;
    }

    // DRIFT
    if (behavior.drift && behavior.drift.enabled) {
        // Add random velocity changes
        state.velocityX += (Math.random() - 0.5) * behavior.drift.speed * 0.1;
        state.velocityY += (Math.random() - 0.5) * behavior.drift.speed * 0.1;

        // Apply return force (spring back to origin)
        state.velocityX -= state.currentOffsetX * behavior.drift.returnForce;
        state.velocityY -= state.currentOffsetY * behavior.drift.returnForce;

        // Damping
        state.velocityX *= 0.98;
        state.velocityY *= 0.98;

        // Update position
        state.currentOffsetX += state.velocityX;
        state.currentOffsetY += state.velocityY;

        // Clamp to max offset
        state.currentOffsetX = Math.max(-behavior.drift.maxOffset,
                                        Math.min(behavior.drift.maxOffset, state.currentOffsetX));
        state.currentOffsetY = Math.max(-behavior.drift.maxOffset,
                                        Math.min(behavior.drift.maxOffset, state.currentOffsetY));

        deltaX = state.currentOffsetX;
        deltaY = state.currentOffsetY;
    }

    // MICRO-MOVEMENT (Jitter)
    if (behavior.microMovement && behavior.microMovement.enabled) {
        if (Math.random() < behavior.microMovement.frequency * 0.1) {
            deltaX += (Math.random() - 0.5) * behavior.microMovement.jitter;
            deltaY += (Math.random() - 0.5) * behavior.microMovement.jitter;
        }
    }

    // SINE SWIMMING (Issue 9 - Psychedelic)
    if (behavior.sineSwimming && behavior.sineSwimming.enabled) {
        const phaseX = behavior.sineSwimming.phaseOffset ? state.phase : 0;
        const phaseY = behavior.sineSwimming.phaseOffset ? state.phase + Math.PI / 4 : 0;

        deltaX += Math.sin(elapsed * behavior.sineSwimming.xFrequency + phaseX) * behavior.sineSwimming.xAmplitude;
        deltaY += Math.cos(elapsed * behavior.sineSwimming.yFrequency + phaseY) * behavior.sineSwimming.yAmplitude;
    }

    // GENTLE FLOAT (Issue 7 - British)
    if (behavior.gentleFloat && behavior.gentleFloat.enabled) {
        deltaY += Math.sin(elapsed * behavior.gentleFloat.frequency * Math.PI * 2 + state.phase)
                  * behavior.gentleFloat.amplitude;
    }

    // INK FLOW (Issue 10 - Japanese)
    if (behavior.inkFlow && behavior.inkFlow.enabled) {
        if (behavior.inkFlow.direction === 'horizontal') {
            deltaX += Math.sin(elapsed * behavior.inkFlow.speed * Math.PI * 2 + state.phase)
                      * behavior.inkFlow.amplitude;
        }
    }

    // DRAMATIC SWAY (Issue 6 - Performance)
    if (behavior.dramaticSway && behavior.dramaticSway.enabled) {
        deltaRotation = Math.sin(elapsed * behavior.dramaticSway.frequency * Math.PI * 2 + state.phase)
                        * behavior.dramaticSway.amplitude;
    }

    // PERSPECTIVE TILT (Issue 7 - British)
    if (behavior.perspectiveTilt && behavior.perspectiveTilt.enabled) {
        deltaRotation = Math.sin(elapsed * behavior.perspectiveTilt.frequency * Math.PI * 2 + state.phase)
                        * behavior.perspectiveTilt.maxAngle;
    }

    // XEROX WOBBLE (Issue 8 - Fluxus)
    if (behavior.xeroxWobble && behavior.xeroxWobble.enabled) {
        if (Math.random() < behavior.xeroxWobble.probability) {
            deltaRotation += (Math.random() - 0.5) * behavior.xeroxWobble.amplitude;
        }
    }

    // PAPER SETTLE (Issue 10 - Japanese)
    if (behavior.paperSettle && behavior.paperSettle.enabled) {
        const settlePhase = elapsed * (1000 / behavior.paperSettle.settleDuration);
        deltaRotation = Math.sin(settlePhase + state.phase) * behavior.paperSettle.maxRotation
                        * Math.exp(-elapsed * 0.1);
    }

    // GLOW PULSE
    if (behavior.glowPulse && behavior.glowPulse.enabled) {
        const glowPhase = elapsed * behavior.glowPulse.frequency * Math.PI * 2 + state.phase;
        const glowValue = (Math.sin(glowPhase) + 1) / 2;  // 0 to 1
        state.glowIntensity = glowValue * behavior.glowPulse.intensity;
        state.glowColor = behavior.glowPulse.color;

        // Multi-color glow (Issue 9)
        if (behavior.glowPulse.multiColor && behavior.glowPulse.colors) {
            const colorIndex = Math.floor(elapsed * 0.5) % behavior.glowPulse.colors.length;
            state.glowColor = behavior.glowPulse.colors[colorIndex];
        }
    }

    // OPACITY FLUTTER (Issue 2 - White Box)
    if (behavior.opacityFlutter && behavior.opacityFlutter.enabled) {
        if (Math.random() < behavior.opacityFlutter.probability) {
            const range = behavior.opacityFlutter.range;
            deltaOpacity = range[0] + Math.random() * (range[1] - range[0]) - 1;
        }
    }

    // OPACITY MEDITATION (Issue 10 - Japanese)
    if (behavior.opacityMeditation && behavior.opacityMeditation.enabled) {
        const opacityPhase = elapsed * behavior.opacityMeditation.frequency * Math.PI * 2 + state.phase;
        const range = behavior.opacityMeditation.range;
        const opacityValue = range[0] + ((Math.sin(opacityPhase) + 1) / 2) * (range[1] - range[0]);
        deltaOpacity = opacityValue - 1;
    }

    // HUE ROTATION (Issue 9 - Psychedelic)
    if (behavior.hueRotation && behavior.hueRotation.enabled) {
        const huePhase = elapsed * behavior.hueRotation.frequency * Math.PI * 2 + state.phase;
        const range = behavior.hueRotation.range;
        deltaHue = range[0] + ((Math.sin(huePhase) + 1) / 2) * (range[1] - range[0]);
    }

    // SATURATION PULSE (Issue 3 - Pop Art)
    if (behavior.saturationPulse && behavior.saturationPulse.enabled) {
        const satPhase = elapsed * behavior.saturationPulse.frequency * Math.PI * 2 + state.phase;
        const range = behavior.saturationPulse.range;
        deltaSaturation = range[0] + ((Math.sin(satPhase) + 1) / 2) * (range[1] - range[0]);
    }

    // STEP MOVEMENT (Issue 1 - Black Box)
    if (behavior.stepMovement && behavior.stepMovement.enabled) {
        if (Math.random() < behavior.stepMovement.probability && !state.stepActive) {
            state.stepActive = true;
            state.stepTargetX = (Math.random() - 0.5) * behavior.stepMovement.stepSize * 2;
            state.stepTargetY = (Math.random() - 0.5) * behavior.stepMovement.stepSize * 2;
            setTimeout(() => {
                state.stepActive = false;
                state.stepTargetX = 0;
                state.stepTargetY = 0;
            }, behavior.stepMovement.duration);
        }
        if (state.stepActive) {
            deltaX += state.stepTargetX || 0;
            deltaY += state.stepTargetY || 0;
        }
    }

    // POP BURST (Issue 3 - Pop Art)
    if (behavior.popBurst && behavior.popBurst.enabled) {
        if (Math.random() < behavior.popBurst.probability && !state.popActive) {
            state.popActive = true;
            state.popScale = behavior.popBurst.scale;
            setTimeout(() => {
                state.popActive = false;
                state.popScale = 1;
            }, behavior.popBurst.duration);
        }
        if (state.popActive) {
            deltaScale += (state.popScale || 1) - 1;
        }
    }

    // GLITCH DISPLACEMENT (Issue 4 - McLuhan)
    if (behavior.glitchDisplacement && behavior.glitchDisplacement.enabled) {
        if (Math.random() < behavior.glitchDisplacement.probability && !state.glitchActive) {
            state.glitchActive = true;
            state.glitchOffsetX = (Math.random() - 0.5) * behavior.glitchDisplacement.maxOffset * 2;
            state.glitchOffsetY = (Math.random() - 0.5) * behavior.glitchDisplacement.maxOffset * 2;
            setTimeout(() => {
                state.glitchActive = false;
                state.glitchOffsetX = 0;
                state.glitchOffsetY = 0;
            }, behavior.glitchDisplacement.duration);
        }
        if (state.glitchActive) {
            deltaX += state.glitchOffsetX || 0;
            deltaY += state.glitchOffsetY || 0;
        }
    }

    // SPOTLIGHT MOMENT (Issue 6 - Performance)
    if (behavior.spotlightMoment && behavior.spotlightMoment.enabled) {
        if (Math.random() < behavior.spotlightMoment.probability && !state.spotlightActive) {
            state.spotlightActive = true;
            state.spotlightBrightness = behavior.spotlightMoment.brightnessBoost;
            state.spotlightScale = behavior.spotlightMoment.scaleBoost;
            setTimeout(() => {
                state.spotlightActive = false;
                state.spotlightBrightness = 1;
                state.spotlightScale = 1;
            }, behavior.spotlightMoment.duration);
        }
        if (state.spotlightActive) {
            deltaScale += (state.spotlightScale || 1) - 1;
            deltaBrightness += (state.spotlightBrightness || 1) - 1;
        }
    }

    // COPY STUTTER (Issue 8 - Fluxus)
    if (behavior.copyStutter && behavior.copyStutter.enabled) {
        if (Math.random() < behavior.copyStutter.probability && !state.stutterActive) {
            state.stutterActive = true;
            state.stutterFrozen = true;
            setTimeout(() => {
                state.stutterFrozen = false;
                state.currentOffsetX += (Math.random() - 0.5) * behavior.copyStutter.jumpDistance * 2;
                state.currentOffsetY += (Math.random() - 0.5) * behavior.copyStutter.jumpDistance * 2;
                state.stutterActive = false;
            }, behavior.copyStutter.freezeDuration);
        }
    }

    // Store computed values
    state.deltaX = deltaX;
    state.deltaY = deltaY;
    state.deltaScale = deltaScale;
    state.deltaRotation = deltaRotation;
    state.deltaOpacity = deltaOpacity;
    state.deltaHue = deltaHue;
    state.deltaSaturation = deltaSaturation || 1;
    state.deltaBrightness = deltaBrightness || 0;
}

function applyTransformToFolder(folder, state, behavior) {
    if (state.stutterFrozen) return;  // Don't update during stutter freeze

    const translateX = state.deltaX || 0;
    const translateY = state.deltaY || 0;
    const scale = 1 + (state.deltaScale || 0);
    const rotation = state.deltaRotation || 0;

    // Build transform string
    let transform = '';
    if (translateX !== 0 || translateY !== 0) {
        transform += `translate(${translateX.toFixed(2)}px, ${translateY.toFixed(2)}px) `;
    }
    if (scale !== 1) {
        transform += `scale(${scale.toFixed(4)}) `;
    }
    if (rotation !== 0) {
        transform += `rotate(${rotation.toFixed(2)}deg) `;
    }

    // Build filter string
    let filter = '';
    if (state.deltaHue && state.deltaHue !== 0) {
        filter += `hue-rotate(${state.deltaHue.toFixed(1)}deg) `;
    }
    if (state.deltaSaturation && state.deltaSaturation !== 1) {
        filter += `saturate(${state.deltaSaturation.toFixed(2)}) `;
    }
    if (state.deltaBrightness && state.deltaBrightness !== 0) {
        filter += `brightness(${(1 + state.deltaBrightness).toFixed(2)}) `;
    }

    // Apply glow via box-shadow if needed
    if (state.glowIntensity && state.glowIntensity > 0 && state.glowColor) {
        const icon = folder.querySelector('.folder-icon');
        if (icon) {
            const glowStrength = state.glowIntensity * 20;
            icon.style.boxShadow = `0 0 ${glowStrength}px ${state.glowColor}`;
        }
    }

    // Apply opacity
    const opacity = 1 + (state.deltaOpacity || 0);

    // Apply styles
    if (transform.trim()) {
        folder.style.transform = transform.trim();
    }
    if (filter.trim()) {
        folder.style.filter = filter.trim();
    }
    if (opacity !== 1) {
        folder.style.opacity = opacity.toFixed(3);
    }
}

// ============================================
// PUBLIC API
// ============================================

// Switch ambient mode (called when entering/leaving an issue)
function setAmbientMode(mode) {
    currentAmbientMode = mode;

    // Reset folder states for new mode
    folderStates.forEach((state, folder) => {
        state.currentOffsetX = 0;
        state.currentOffsetY = 0;
        state.velocityX = 0;
        state.velocityY = 0;
        state.phase = Math.random() * Math.PI * 2;
    });
}

// Get behavior description for current mode (for debugging/display)
function getCurrentBehaviorDescription() {
    const behavior = currentAmbientMode === 'general'
        ? GENERAL_BEHAVIOR
        : (ISSUE_BEHAVIORS[currentAmbientMode] || GENERAL_BEHAVIOR);
    return {
        name: behavior.name,
        description: behavior.description
    };
}

// Initialize ambient behaviors on page load
function initAmbientBehaviors() {
    startAmbientBehaviors('general');
}

// Export for use in other modules
window.GENERAL_BEHAVIOR = GENERAL_BEHAVIOR;
window.ISSUE_BEHAVIORS = ISSUE_BEHAVIORS;
window.startAmbientBehaviors = startAmbientBehaviors;
window.stopAmbientBehaviors = stopAmbientBehaviors;
window.setAmbientMode = setAmbientMode;
window.initAmbientBehaviors = initAmbientBehaviors;
window.getCurrentBehaviorDescription = getCurrentBehaviorDescription;


// Screensaver system

let screensaverTimeout;
let screensaverActive = false;
// Longer delay on mobile since accidental touches are common
const SCREENSAVER_DELAY = (typeof isMobileDevice !== 'undefined' && isMobileDevice()) ? 120000 : 60000; // 2 minutes on mobile, 1 minute on desktop
const screensaverEl = document.getElementById('screensaver');
let screensaverFolders = [];
let animationFrameId;

// Double-click 's' key to trigger screensaver
let lastSKeyTime = 0;

function resetScreensaverTimer() {
    if (screensaverActive) {
        deactivateScreensaver();
    }
    
    clearTimeout(screensaverTimeout);
    screensaverTimeout = setTimeout(() => {
        activateScreensaver();
    }, SCREENSAVER_DELAY);
}

function activateScreensaver() {
    if (screensaverActive) return;
    screensaverActive = true;
    screensaverEl.classList.add('active');
    screensaverEl.innerHTML = '';
    screensaverStartTime = Date.now();

    // Apply issue-specific screensaver theme if in an issue
    if (currentIssueNumber && issueThemes[currentIssueNumber]) {
        const theme = issueThemes[currentIssueNumber];
        screensaverEl.style.background = theme.backgroundColor;
        screensaverEl.classList.add(`screensaver-issue-${currentIssueNumber}`);
    } else {
        // Neutral desktop screensaver
        screensaverEl.style.background = '#FAFAFA';
        screensaverEl.className = 'screensaver active';
    }

    // Clone folder elements from current context (issue pane or desktop)
    // IMPORTANT: Always use icons view layout for consistent screensaver appearance
    let foldersToClone;
    if (currentIssueNumber && document.querySelector('.issue-pane.active')) {
        // If we're in an issue, try to get the original icons view HTML
        const paneFoldersContainer = document.getElementById('paneFoldersContainer');
        if (paneFoldersContainer && paneFoldersContainer.dataset.originalHtml) {
            // Create a temporary container to parse the original icons view HTML
            const tempContainer = document.createElement('div');
            tempContainer.innerHTML = paneFoldersContainer.dataset.originalHtml;
            foldersToClone = tempContainer.querySelectorAll('.folder-item');
        } else {
            // Fallback to current view if no original HTML stored
            foldersToClone = document.querySelectorAll('.issue-pane.active .folder-item');
        }
    } else {
        // On desktop, try to get original HTML if view mode changed
        const foldersContainer = document.getElementById('foldersContainer');
        if (foldersContainer && foldersContainer.dataset.originalHtml) {
            const tempContainer = document.createElement('div');
            tempContainer.innerHTML = foldersContainer.dataset.originalHtml;
            foldersToClone = tempContainer.querySelectorAll('.folder-item');
        } else {
            // Otherwise clone from main desktop
            foldersToClone = document.querySelectorAll('.folders-container .folder-item');
        }
    }

    screensaverFolders = [];

    foldersToClone.forEach((originalFolder, index) => {
        // Clone the folder element
        const folderClone = originalFolder.cloneNode(true);
        folderClone.classList.add('screensaver-folder');
        folderClone.classList.remove('dragging', 'selected', 'nearby-dragging');
        
        // Get the folder dimensions
        const icon = folderClone.querySelector('.folder-icon');
        const iconWidth = icon ? (icon.offsetWidth || 120) : 120;
        const iconHeight = icon ? (icon.offsetHeight || 120) : 120;
        
        // Random starting position
        const folderData = {
            element: folderClone,
            x: Math.random() * (window.innerWidth - iconWidth),
            y: Math.random() * (window.innerHeight - iconHeight),
            vx: 0,
            vy: 0,
            width: iconWidth,
            height: iconHeight + 60
        };
        
        // Position the folder
        folderClone.style.left = folderData.x + 'px';
        folderClone.style.top = folderData.y + 'px';
        
        screensaverEl.appendChild(folderClone);
        screensaverFolders.push(folderData);
    });
    
    // Start animation loop
    animateScreensaver();
}

function deactivateScreensaver() {
    if (!screensaverActive) return;
    screensaverActive = false;
    screensaverEl.classList.remove('active');

    // Clear all folders
    screensaverEl.innerHTML = '';
    screensaverFolders = [];

    // Reset background and remove any issue-specific classes
    screensaverEl.style.background = '';
    // Remove all issue-specific screensaver classes
    for (let i = 1; i <= 10; i++) {
        screensaverEl.classList.remove(`screensaver-issue-${i}`);
    }

    // Cancel animation
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
    }
}

let screensaverStartTime = Date.now();

function animateScreensaver() {
    if (!screensaverActive) return;

    const now = Date.now();
    const timeElapsed = (now - screensaverStartTime) / 1000; // seconds

    // ISSUE-SPECIFIC MOVEMENT PARAMETERS
    let baseSpeed, turbulence, chaosLevel, bounceEnergy, movementStyle;

    switch(currentIssueNumber) {
        case 1: // Black Box - Sharp, mechanical, precise bounces
            baseSpeed = 5;
            turbulence = 0;
            bounceEnergy = -1; // Perfect reflection
            movementStyle = 'mechanical';
            break;
        case 2: // White Box - Slow, gentle, floating
            baseSpeed = 1.5;
            turbulence = 0.1;
            bounceEnergy = -0.95; // Slight damping
            movementStyle = 'gentle';
            break;
        case 3: // Pop Art - Slow, deliberate, like a Warhol print
            baseSpeed = 3;
            turbulence = 0;
            bounceEnergy = -2; // Exaggerated bounce    
            movementStyle = 'popart';
            break;
        case 4: // McLuhan - Glitchy, stuttering, digital
            baseSpeed = 4;
            turbulence = 0.8;
            bounceEnergy = -1;
            movementStyle = 'glitchy';
            break;
        case 5: // Minimalism - Grid-based, precise, slow
            baseSpeed = 2;
            turbulence = 0;
            bounceEnergy = -1;
            movementStyle = 'grid';
            break;
        case 6: // Performance - Dramatic, sweeping, theatrical
            baseSpeed = 4.5;
            turbulence = 0.4;
            bounceEnergy = -1.1;
            movementStyle = 'theatrical';
            break;
        case 7: // British - Refined, steady, dignified
            baseSpeed = 2.5;
            turbulence = 0.15;
            bounceEnergy = -0.98;
            movementStyle = 'refined';
            break;
        case 8: // Fluxus - Chaotic, unpredictable, random
            baseSpeed = 3 + Math.random() * 4;
            turbulence = 1.5;
            bounceEnergy = -0.8 - Math.random() * 0.4;
            movementStyle = 'chaotic';
            break;
        case 9: // Psychedelic - Flowing, wavy, trippy
            chaosLevel = Math.min(timeElapsed / 10, 0.3);
            baseSpeed = 3.5 + chaosLevel * 1;
            turbulence = 0.3 + chaosLevel * 0.2;
            bounceEnergy = -1;
            movementStyle = 'psychedelic';
            break;
        case 10: // Japanese - Zen, smooth, flowing
            baseSpeed = 2.2;
            turbulence = 0.05;
            bounceEnergy = -1;
            movementStyle = 'zen';
            break;
        default: // Neutral desktop - moderate
            baseSpeed = 3;
            turbulence = 0.2;
            bounceEnergy = -1;
            movementStyle = 'normal';
    }

    // Update each folder
    screensaverFolders.forEach((folder, i) => {
        // Initial velocity if not set
        if (folder.vx === 0 && folder.vy === 0) {
            folder.vx = (Math.random() - 0.5) * 10;
            folder.vy = (Math.random() - 0.5) * 10;
        }

        // Apply movement style-specific behaviors
        if (movementStyle === 'glitchy' && Math.random() < 0.05) {
            // Sudden position jumps
            folder.x += (Math.random() - 0.5) * 20;
            folder.y += (Math.random() - 0.5) * 20;
        } else if (movementStyle === 'psychedelic') {
            // Wavy sine-wave movement
            folder.x += Math.sin(timeElapsed + i) * 0.5;
            folder.y += Math.cos(timeElapsed + i) * 0.5;
        } else if (movementStyle === 'zen') {
            // Slow curves
            folder.x += Math.sin(timeElapsed * 0.5 + i) * 0.3;
            folder.y += Math.cos(timeElapsed * 0.3 + i) * 0.3;
        } else if (movementStyle === 'grid' && Math.random() < 0.01) {
            // Snap to grid occasionally
            folder.x = Math.round(folder.x / 50) * 50;
            folder.y = Math.round(folder.y / 50) * 50;
        }

        // Add turbulence
        if (turbulence > 0 && Math.random() < 0.03) {
            folder.vx += (Math.random() - 0.5) * turbulence * 2;
            folder.vy += (Math.random() - 0.5) * turbulence * 2;
        }

        // Apply speed
        folder.x += folder.vx * (baseSpeed / 3.5);
        folder.y += folder.vy * (baseSpeed / 3.5);

        // Bounce off edges
        if (folder.x < 0 || folder.x > window.innerWidth - folder.width) {
            folder.vx *= bounceEnergy;
            folder.vx += (Math.random() - 0.5) * turbulence;
            folder.x = Math.max(0, Math.min(folder.x, window.innerWidth - folder.width));
        }
        if (folder.y < 0 || folder.y > window.innerHeight - folder.height) {
            folder.vy *= bounceEnergy;
            folder.vy += (Math.random() - 0.5) * turbulence;
            folder.y = Math.max(0, Math.min(folder.y, window.innerHeight - folder.height));
        }

        folder.element.style.left = folder.x + 'px';
        folder.element.style.top = folder.y + 'px';
    });

    // ISSUE 9 COLLISION DETECTION - Psychedelic Flash
    if (currentIssueNumber === 9) {
        screensaverFolders.forEach((folder1, i) => {
            screensaverFolders.forEach((folder2, j) => {
                if (i >= j) return; // Avoid checking same pair twice

                // Simple bounding box collision detection
                const dx = folder1.x - folder2.x;
                const dy = folder1.y - folder2.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                const minDistance = (folder1.width + folder2.width) / 2;

                // If folders are colliding
                if (distance < minDistance) {
                    // Add colliding class to both folders
                    folder1.element.classList.add('colliding');
                    folder2.element.classList.add('colliding');

                    // Remove the class after animation duration (0.6s)
                    setTimeout(() => {
                        folder1.element.classList.remove('colliding');
                        folder2.element.classList.remove('colliding');
                    }, 600);

                    // Optional: Make them bounce off each other
                    const angle = Math.atan2(dy, dx);
                    const force = (minDistance - distance) * 0.1;

                    folder1.vx += Math.cos(angle) * force;
                    folder1.vy += Math.sin(angle) * force;
                    folder2.vx -= Math.cos(angle) * force;
                    folder2.vy -= Math.sin(angle) * force;
                }
            });
        });
    }

    animationFrameId = requestAnimationFrame(animateScreensaver);
}

// Event listeners for activity detection
document.addEventListener('mousemove', resetScreensaverTimer);
document.addEventListener('mousedown', resetScreensaverTimer);
document.addEventListener('keydown', resetScreensaverTimer);
document.addEventListener('touchstart', resetScreensaverTimer);
document.addEventListener('wheel', resetScreensaverTimer);

// Click on screensaver to dismiss
screensaverEl.addEventListener('click', () => {
    resetScreensaverTimer();
});

// Start the timer when page loads
resetScreensaverTimer();


// Coloring book / paint mode

let paintModeActive = false;
let paintCanvas = null;
let paintCtx = null;
let isPainting = false;
let lastX = 0;
let lastY = 0;
let brushSize = 20;

// Get the current issue's paint color (accent color)
function getPaintColor() {
    if (currentIssueNumber && issueThemes[currentIssueNumber]) {
        return issueThemes[currentIssueNumber].accentColor;
    }
    // Default color for desktop (no issue open)
    return '#FF6B00';
}

// Initialize paint mode
function initPaintMode() {
    // Create canvas overlay
    paintCanvas = document.createElement('canvas');
    paintCanvas.id = 'paintCanvas';
    paintCanvas.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        pointer-events: none;
        z-index: 99999;
        opacity: 0.7;
    `;
    document.body.appendChild(paintCanvas);

    // Set canvas size
    resizePaintCanvas();
    paintCtx = paintCanvas.getContext('2d');

    // Listen for window resize
    window.addEventListener('resize', resizePaintCanvas);
}

function resizePaintCanvas() {
    if (paintCanvas) {
        // Store existing drawing
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');
        tempCanvas.width = paintCanvas.width;
        tempCanvas.height = paintCanvas.height;
        if (paintCanvas.width > 0 && paintCanvas.height > 0) {
            tempCtx.drawImage(paintCanvas, 0, 0);
        }

        // Resize
        paintCanvas.width = window.innerWidth;
        paintCanvas.height = window.innerHeight;

        // Restore drawing
        if (tempCanvas.width > 0 && tempCanvas.height > 0) {
            paintCtx = paintCanvas.getContext('2d');
            paintCtx.drawImage(tempCanvas, 0, 0);
        }
    }
}

// Toggle paint mode
function togglePaintMode() {
    paintModeActive = !paintModeActive;

    if (paintModeActive) {
        enablePaintMode();
    } else {
        disablePaintMode();
    }

    return paintModeActive;
}

function enablePaintMode() {
    if (!paintCanvas) {
        initPaintMode();
    }

    paintCanvas.style.pointerEvents = 'auto';
    document.body.classList.add('paint-mode-active');

    // Add paint event listeners
    paintCanvas.addEventListener('mousedown', startPainting);
    paintCanvas.addEventListener('mousemove', paint);
    paintCanvas.addEventListener('mouseup', stopPainting);
    paintCanvas.addEventListener('mouseleave', stopPainting);

    // Touch support
    paintCanvas.addEventListener('touchstart', handleTouchStart);
    paintCanvas.addEventListener('touchmove', handleTouchMove);
    paintCanvas.addEventListener('touchend', stopPainting);

    // Show paint indicator
    showPaintIndicator();
}

function disablePaintMode() {
    if (paintCanvas) {
        paintCanvas.style.pointerEvents = 'none';

        // Remove event listeners
        paintCanvas.removeEventListener('mousedown', startPainting);
        paintCanvas.removeEventListener('mousemove', paint);
        paintCanvas.removeEventListener('mouseup', stopPainting);
        paintCanvas.removeEventListener('mouseleave', stopPainting);
        paintCanvas.removeEventListener('touchstart', handleTouchStart);
        paintCanvas.removeEventListener('touchmove', handleTouchMove);
        paintCanvas.removeEventListener('touchend', stopPainting);
    }

    document.body.classList.remove('paint-mode-active');
    hidePaintIndicator();
}

function startPainting(e) {
    isPainting = true;
    [lastX, lastY] = [e.offsetX, e.offsetY];

    // Draw a dot at click point
    paintCtx.beginPath();
    paintCtx.arc(lastX, lastY, brushSize / 2, 0, Math.PI * 2);
    paintCtx.fillStyle = getPaintColor();
    paintCtx.fill();
}

function paint(e) {
    if (!isPainting) return;

    const color = getPaintColor();

    paintCtx.beginPath();
    paintCtx.moveTo(lastX, lastY);
    paintCtx.lineTo(e.offsetX, e.offsetY);
    paintCtx.strokeStyle = color;
    paintCtx.lineWidth = brushSize;
    paintCtx.lineCap = 'round';
    paintCtx.lineJoin = 'round';
    paintCtx.stroke();

    [lastX, lastY] = [e.offsetX, e.offsetY];
}

function stopPainting() {
    isPainting = false;
}

// Touch handlers
function handleTouchStart(e) {
    e.preventDefault();
    const touch = e.touches[0];
    const rect = paintCanvas.getBoundingClientRect();
    isPainting = true;
    lastX = touch.clientX - rect.left;
    lastY = touch.clientY - rect.top;

    // Draw a dot at touch point
    paintCtx.beginPath();
    paintCtx.arc(lastX, lastY, brushSize / 2, 0, Math.PI * 2);
    paintCtx.fillStyle = getPaintColor();
    paintCtx.fill();
}

function handleTouchMove(e) {
    if (!isPainting) return;
    e.preventDefault();

    const touch = e.touches[0];
    const rect = paintCanvas.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;

    const color = getPaintColor();

    paintCtx.beginPath();
    paintCtx.moveTo(lastX, lastY);
    paintCtx.lineTo(x, y);
    paintCtx.strokeStyle = color;
    paintCtx.lineWidth = brushSize;
    paintCtx.lineCap = 'round';
    paintCtx.lineJoin = 'round';
    paintCtx.stroke();

    [lastX, lastY] = [x, y];
}

// Clear the canvas
function clearPaintCanvas() {
    if (paintCtx && paintCanvas) {
        paintCtx.clearRect(0, 0, paintCanvas.width, paintCanvas.height);
    }
}

// Paint mode indicator
function showPaintIndicator() {
    let indicator = document.getElementById('paintIndicator');
    if (!indicator) {
        indicator = document.createElement('div');
        indicator.id = 'paintIndicator';
        indicator.innerHTML = `
            <div class="paint-indicator-content">
                <span class="paint-brush-icon">🖌️</span>
                <span class="paint-label">PAINT MODE</span>
                <div class="paint-controls">
                    <button class="paint-btn clear-btn" onclick="clearPaintCanvas()" title="Clear canvas">Clear</button>
                    <button class="paint-btn exit-btn" onclick="togglePaintMode()" title="Exit paint mode">Exit</button>
                </div>
            </div>
        `;
        document.body.appendChild(indicator);
    }
    indicator.style.display = 'flex';
    updatePaintIndicatorColor();
}

function hidePaintIndicator() {
    const indicator = document.getElementById('paintIndicator');
    if (indicator) {
        indicator.style.display = 'none';
    }
}

function updatePaintIndicatorColor() {
    const indicator = document.getElementById('paintIndicator');
    if (indicator) {
        const color = getPaintColor();
        indicator.style.setProperty('--paint-color', color);
    }
}

// Update paint color when issue changes
function updatePaintColorForIssue() {
    if (paintModeActive) {
        updatePaintIndicatorColor();
    }
}

// Keyboard shortcut: Press 'P' to toggle paint mode
document.addEventListener('keydown', (e) => {
    // Don't trigger if typing in an input
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    if (e.key === 'p' || e.key === 'P') {
        togglePaintMode();
    }

    // Press 'C' to clear canvas while in paint mode
    if ((e.key === 'c' || e.key === 'C') && paintModeActive) {
        clearPaintCanvas();
    }

    // Bracket keys to adjust brush size
    if (e.key === '[' && paintModeActive) {
        brushSize = Math.max(5, brushSize - 5);
    }
    if (e.key === ']' && paintModeActive) {
        brushSize = Math.min(100, brushSize + 5);
    }
});

// ============================================
// COLORING BOOK PANEL PAINTING
// Paint directly on coloring book panels with light blue
// ============================================

const coloringBookBrushColor = 'rgba(135, 206, 235, 0.4)'; // Light blue with 40% opacity
const coloringBookBrushSize = 12;

// Add paint canvas to a coloring book panel
function addPaintCanvasToPanel(panel) {
    // Try different content containers for different view modes
    let content = panel.querySelector('.panel-content') ||
                  panel.querySelector('.panel-body') ||
                  panel.querySelector('.gallery-panel-display') ||
                  panel.querySelector('.file-content-preview') ||
                  panel.querySelector('.content-wrapper') ||
                  panel; // fallback to panel itself

    if (content.querySelector('.coloring-canvas')) return;

    // Create canvas
    const canvas = document.createElement('canvas');
    canvas.className = 'coloring-canvas';

    // Position canvas over the content with brush circle cursor
    canvas.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: auto;
        z-index: 10;
        cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'%3E%3Ccircle cx='16' cy='16' r='10' fill='none' stroke='%23000' stroke-width='1'/%3E%3C/svg%3E") 16 16, crosshair;
    `;

    // Ensure content is positioned for absolute canvas
    content.style.position = 'relative';
    content.appendChild(canvas);

    // Set canvas size to match content
    const resizeCanvas = () => {
        const rect = content.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.height;
    };
    resizeCanvas();

    // Get context
    const ctx = canvas.getContext('2d');
    let isDrawing = false;
    let lastX = 0;
    let lastY = 0;

    // Mouse events
    canvas.addEventListener('mousedown', (e) => {
        isDrawing = true;
        const rect = canvas.getBoundingClientRect();
        lastX = e.clientX - rect.left;
        lastY = e.clientY - rect.top;

        // Draw dot at start
        ctx.beginPath();
        ctx.arc(lastX, lastY, coloringBookBrushSize / 2, 0, Math.PI * 2);
        ctx.fillStyle = coloringBookBrushColor;
        ctx.fill();
    });

    canvas.addEventListener('mousemove', (e) => {
        if (!isDrawing) return;

        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        ctx.beginPath();
        ctx.moveTo(lastX, lastY);
        ctx.lineTo(x, y);
        ctx.strokeStyle = coloringBookBrushColor;
        ctx.lineWidth = coloringBookBrushSize;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();

        lastX = x;
        lastY = y;
    });

    canvas.addEventListener('mouseup', () => { isDrawing = false; });
    canvas.addEventListener('mouseleave', () => { isDrawing = false; });

    // Touch events
    canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        isDrawing = true;
        const touch = e.touches[0];
        const rect = canvas.getBoundingClientRect();
        lastX = touch.clientX - rect.left;
        lastY = touch.clientY - rect.top;

        ctx.beginPath();
        ctx.arc(lastX, lastY, coloringBookBrushSize / 2, 0, Math.PI * 2);
        ctx.fillStyle = coloringBookBrushColor;
        ctx.fill();
    });

    canvas.addEventListener('touchmove', (e) => {
        if (!isDrawing) return;
        e.preventDefault();

        const touch = e.touches[0];
        const rect = canvas.getBoundingClientRect();
        const x = touch.clientX - rect.left;
        const y = touch.clientY - rect.top;

        ctx.beginPath();
        ctx.moveTo(lastX, lastY);
        ctx.lineTo(x, y);
        ctx.strokeStyle = coloringBookBrushColor;
        ctx.lineWidth = coloringBookBrushSize;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();

        lastX = x;
        lastY = y;
    });

    canvas.addEventListener('touchend', () => { isDrawing = false; });

    // Handle resize
    const resizeObserver = new ResizeObserver(() => {
        // Store drawing
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');
        tempCanvas.width = canvas.width;
        tempCanvas.height = canvas.height;
        if (canvas.width > 0 && canvas.height > 0) {
            tempCtx.drawImage(canvas, 0, 0);
        }

        // Resize
        resizeCanvas();

        // Restore drawing
        if (tempCanvas.width > 0 && tempCanvas.height > 0) {
            ctx.drawImage(tempCanvas, 0, 0);
        }
    });
    resizeObserver.observe(content);
}

// Initialize coloring book painting for existing and new panels
function initColoringBookPainting() {
    // Add to existing coloring book panels (both floating panels and accordion panels)
    document.querySelectorAll('.file-panel.coloring-book-panel, .accordion-panel.coloring-book-panel, .coloring-book-panel').forEach(panel => {
        addPaintCanvasToPanel(panel);
    });

    // Watch for new panels being added
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            mutation.addedNodes.forEach((node) => {
                if (node.nodeType === 1) { // Element node
                    if (node.classList && node.classList.contains('coloring-book-panel')) {
                        addPaintCanvasToPanel(node);
                    }
                    // Also check children for any type of coloring book panel
                    node.querySelectorAll && node.querySelectorAll('.coloring-book-panel').forEach(panel => {
                        addPaintCanvasToPanel(panel);
                    });
                }
            });
        });
    });

    observer.observe(document.body, { childList: true, subtree: true });
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initColoringBookPainting);
} else {
    initColoringBookPainting();
}

// Structural Play interactive game
const structuralPlayDialogue = [
    { speaker: 'A', line: '"Do you know who I am?"' },
    { speaker: 'B', line: '"Do you know who I am?"' },
    { speaker: 'A', line: '"I know who you are."' },
    { speaker: 'B', line: '"I know who you are."' },
    { speaker: 'A', line: '"You know who I am."' },
    { speaker: 'B', line: '"You know who I am."' },
    { speaker: 'A', line: '"I am not who you think I am."' },
    { speaker: 'B', line: '"I am not who you think I am."' },
    { speaker: 'A', line: '"Who are you?"' },
    { speaker: 'B', line: '"Who are you?"' },
    { speaker: 'A', line: '"I am who I am."' },
    { speaker: 'B', line: '"I am who I am."' },
    { speaker: '', line: '(Five seconds of silence)' },
    { speaker: '', line: '— END —' }
];

let currentDialogueIndex = 0;
let performerAPlaced = false;
let performerBPlaced = false;

// Initialize the game when panel is opened
function initStructuralPlay(panelElement) {
    const grid = panelElement.querySelector('.game-grid');
    const performerA = panelElement.querySelector('#performerA');
    const performerB = panelElement.querySelector('#performerB');
    const cells = panelElement.querySelectorAll('.grid-cell');

    if (!grid || !performerA || !performerB) return;

    // Reset state
    currentDialogueIndex = 0;
    performerAPlaced = false;
    performerBPlaced = false;

    // Make performers draggable
    setupDragAndDrop(performerA, cells, 'A');
    setupDragAndDrop(performerB, cells, 'B');

    // Update dialogue display
    updateDialogue(panelElement);
}

function setupDragAndDrop(performer, cells, performerType) {
    performer.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', performerType);
        performer.style.opacity = '0.5';
    });

    performer.addEventListener('dragend', (e) => {
        performer.style.opacity = '1';
    });

    cells.forEach(cell => {
        cell.addEventListener('dragover', (e) => {
            e.preventDefault();
            cell.style.background = 'rgba(0, 0, 0, 0.15)';
        });

        cell.addEventListener('dragleave', (e) => {
            cell.style.background = '';
        });

        cell.addEventListener('drop', (e) => {
            e.preventDefault();
            cell.style.background = '';

            const type = e.dataTransfer.getData('text/plain');
            const performer = type === 'A' ?
                document.getElementById('performerA') :
                document.getElementById('performerB');

            if (!performer) return;

            // Check if cell is already occupied
            if (cell.querySelector('.performer')) {
                return;
            }

            // Move performer to cell
            cell.appendChild(performer);
            performer.classList.add('placed');
            cell.classList.add('occupied');

            if (type === 'A') {
                performerAPlaced = true;
            } else {
                performerBPlaced = true;
            }
        });
    });

    // Also allow click to place
    performer.addEventListener('click', (e) => {
        if (performer.classList.contains('placed')) {
            // If already placed, allow re-selecting
            const cell = performer.parentElement;
            if (cell.classList.contains('grid-cell')) {
                cell.classList.remove('occupied');
            }
            // Move back to performers area
            const performersArea = document.querySelector('.game-performers');
            if (performersArea) {
                performersArea.appendChild(performer);
                performer.classList.remove('placed');
                if (performerType === 'A') {
                    performerAPlaced = false;
                } else {
                    performerBPlaced = false;
                }
            }
        }
    });
}

function advanceDialogue() {
    currentDialogueIndex++;
    if (currentDialogueIndex >= structuralPlayDialogue.length) {
        currentDialogueIndex = 0;
    }

    // Find the game panel
    const gamePanel = document.querySelector('.game-panel-content');
    if (gamePanel) {
        updateDialogue(gamePanel.closest('.file-panel') || gamePanel.closest('.accordion-panel') || gamePanel);
    }
}

function updateDialogue(panelElement) {
    const dialogueEl = panelElement.querySelector('.game-dialogue');
    if (!dialogueEl) return;

    const current = structuralPlayDialogue[currentDialogueIndex];

    let html = '';
    if (current.speaker) {
        html += `<p class="dialogue-speaker">PERFORMER ${current.speaker}</p>`;
    }
    html += `<p class="dialogue-line">${current.line}</p>`;

    dialogueEl.innerHTML = html;

    // Animate the dialogue change
    dialogueEl.style.opacity = '0';
    setTimeout(() => {
        dialogueEl.style.transition = 'opacity 0.5s ease';
        dialogueEl.style.opacity = '1';
    }, 50);
}

function resetStructuralPlay() {
    // Find performers and move them back
    const performerA = document.getElementById('performerA');
    const performerB = document.getElementById('performerB');
    const performersArea = document.querySelector('.game-performers');
    const cells = document.querySelectorAll('.grid-cell');

    // Clear all cells
    cells.forEach(cell => {
        cell.classList.remove('occupied');
    });

    // Move performers back
    if (performerA && performersArea) {
        performersArea.appendChild(performerA);
        performerA.classList.remove('placed');
    }
    if (performerB && performersArea) {
        performersArea.appendChild(performerB);
        performerB.classList.remove('placed');
    }

    // Reset dialogue
    currentDialogueIndex = 0;
    const gamePanel = document.querySelector('.game-panel-content');
    if (gamePanel) {
        updateDialogue(gamePanel.closest('.file-panel') || gamePanel.closest('.accordion-panel') || gamePanel);
    }

    performerAPlaced = false;
    performerBPlaced = false;
}

// Watch for game panels being added to the DOM
function initStructuralPlayObserver() {
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            mutation.addedNodes.forEach((node) => {
                if (node.nodeType === 1) {
                    // Check if it's a game panel
                    if (node.classList && node.classList.contains('game-panel')) {
                        initStructuralPlay(node);
                    }
                    // Check children
                    const gamePanel = node.querySelector && node.querySelector('.game-panel');
                    if (gamePanel) {
                        initStructuralPlay(gamePanel);
                    }
                    // Also check for game-panel-content directly
                    const gameContent = node.querySelector && node.querySelector('.game-panel-content');
                    if (gameContent) {
                        initStructuralPlay(gameContent.closest('.file-panel') || gameContent.closest('.accordion-panel') || gameContent.parentElement);
                    }
                }
            });
        });
    });

    observer.observe(document.body, { childList: true, subtree: true });
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initStructuralPlayObserver);
} else {
    initStructuralPlayObserver();
}

// UI effects

const logo = document.getElementById('logo');
let lastMouseX = 0;
let lastMouseY = 0;
let logoGlitchTimeout;

document.addEventListener('mousemove', (e) => {
    if (!logo) return;

    const deltaX = Math.abs(e.clientX - lastMouseX);
    const deltaY = Math.abs(e.clientY - lastMouseY);
    const totalMovement = deltaX + deltaY;

    // Trigger glitch on significant mouse movement
    if (totalMovement > 100) {
        // Prevent too frequent triggers
        clearTimeout(logoGlitchTimeout);
        logoGlitchTimeout = setTimeout(() => {
            logo.classList.add('glitch');
            setTimeout(() => {
                logo.classList.remove('glitch');
            }, 500);
        }, 100);

        lastMouseX = e.clientX;
        lastMouseY = e.clientY;
    }
});

// Also trigger on click
// Also trigger on click - AND NAVIGATE TO DESKTOP
if (logo) {
    logo.addEventListener('click', (e) => {
        e.preventDefault();
        logo.classList.add('glitch');
        setTimeout(() => {
            logo.classList.remove('glitch');
        }, 500);

        const issuePane = document.getElementById('issuePane');
        if (issuePane && issuePane.classList.contains('active')) {
            if (typeof closeIssuePane === 'function') {
                closeIssuePane();
            } else {
                issuePane.classList.remove('active');
            }
        } else {
            if (window.location.hash) {
                history.pushState({ issue: null }, '', window.location.pathname);
            }
        }
    });
}

// ESC key to close all floating panels
// Double-click 's' key to trigger screensaver
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const allPanels = document.querySelectorAll('.file-panel');
        allPanels.forEach(panel => {
            panel.style.opacity = '0';
            panel.style.pointerEvents = 'none';
            setTimeout(() => {
                panel.remove();
            }, 300);
        });
        // Reset cascade position when all panels are closed
        cascadeIndex = 0;

        // Also close file preview if open
        const preview = document.querySelector('.file-preview-panel');
        if (preview) {
            preview.classList.remove('active');
        }
    }

    // Double-click 's' to activate screensaver
    if (e.key === 's') {
        const currentTime = Date.now();
        activateScreensaver();
        lastSKeyTime = currentTime;
    }
});


// Braille Trail interactive feature
const brailleTrailStations = {
    1: {
        title: "Highway End of Trail",
        direction: "Start",
        senses: ["touch"],
        image: null,
        text: `Welcome to the Roaring Fork Braille Trail! This trail through a spruce and fir forest is designed with two ideas in mind: that people need to know the feel of nature, and that the natural world needs people who understand it and will speak out for its protection.

Though you are in the midst of some of the wildest country in America, you will be safe. You will be guided by a wire. There are wires on both sides of the path.`,
        sensoryNote: "Feel the wire between your fingers—your guide through the wilderness."
    },
    2: {
        title: "Bridge Entrance",
        direction: "Left",
        senses: ["sound", "touch"],
        image: null,
        text: `Nature speaks to all of us. Each of you will bring back different impressions. Each of you will feel things differently, detect different odors, and hear different songs cast on the air by the birds or insects.

To put you completely at ease: there are no poisonous plants, insects, or reptiles. You are about to cross a thirty-foot bridge over the Roaring Fork River.`,
        sensoryNote: "Listen for the rush of water below. Feel the wooden planks beneath your feet."
    },
    3: {
        title: "Mid-Bridge",
        direction: "Left",
        senses: ["sound"],
        image: null,
        text: `The Roaring Fork is a mountain stream that tumbles over rocks, rapids, and waterfalls in its quest for the sea. Its waters come from melting snows and mountain storms, from altitudes above 14,000 feet—from the rooftop of America.

Sixty miles from here, at Glenwood Springs, the Roaring Fork adds its waters to the famous Colorado River.`,
        sensoryNote: "Close your eyes. Can you hear the river telling its story of mountains and glaciers?"
    },
    4: {
        title: "End of Bridge",
        direction: "Right",
        senses: ["touch", "smell"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide4.jpg",
        text: `Reach out and feel the foliage of the fir trees. Its needles or leaves are flat and blunt-pointed, not at all prickly. Crush a leaf in your fingers and smell the balsam aroma.

Vegetation, identified by its fragrance and feel, can serve anyone as a cheap altimeter. Here you are at an altitude of 10,400 feet.`,
        sensoryNote: "Crush a needle gently. The balsam scent is the mountain's perfume."
    },
    5: {
        title: "The Spruce",
        direction: "8 steps, right",
        senses: ["touch", "smell"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide5.jpg",
        text: `Meet the spruce. It is not so friendly as the fir. The leaves, or needles, are prickly. The stems from which the old needles have fallen are rough with little pegs.

Spruce needles seem to be four-sided when you roll them in your fingers. There is a different smell, also—spruce is less fragrant. Spruce and fir live together around the world in cool climates with abundant snow.`,
        sensoryNote: "Roll a spruce needle between your fingers. Feel its four sides."
    },
    6: {
        title: "Common Juniper",
        direction: "15 steps, right",
        senses: ["touch"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide6.jpg",
        text: `Handle the common juniper with care—it is even more prickly than the spruce. Never a tree, it spraggles about at the edges of the forest like a poorly arranged bouquet.

Summer and winter, it provides a haven where small animals like squirrels and snowshoe rabbits can secrete themselves, guarded by its prickly needles.`,
        sensoryNote: "The prickliest friend you'll meet. Nature's barbed-wire shelter for small creatures."
    },
    7: {
        title: "Forest Floor",
        direction: "11 steps, left",
        senses: ["touch"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide7.jpg",
        text: `The spruce and fir have laid a carpet before you. Kneel down and finger the forest floor. Feel the millions of needles, the deep cushion they have built.

It insulates the soil, holds moisture, and covers the mountains with a blanket of protection. The water of the Roaring Fork is clean and sparkling. The spruce and fir help keep it that way.`,
        sensoryNote: "Kneel. Sink your fingers into the needle carpet. Centuries of patience beneath your hands."
    },
    8: {
        title: "Squirrel Midden",
        direction: "7 steps, left",
        senses: ["touch", "sound"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide8.jpg",
        text: `You are being watched—by a dozen eyes, at least. Squirrels and birds live in this woods.

At the foot of this marker, you will find a squirrel "midden." Plunge your hands into it. It is cool and flaky, made up of dismembered spruce and fir cones. Each has been handled by a hungry squirrel searching for the seeds hidden beneath the cone scales.`,
        sensoryNote: "Plunge your hands in. Cool, flaky evidence of a thousand squirrel meals."
    },
    9: {
        title: "Wind and Water",
        direction: "18 steps, left",
        senses: ["sound"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide9.jpg",
        text: `Is the noise you hear the wind or the river? The roar of the Roaring Fork is muted now by the many trees that separate you from the river.

On windy days, the wind may make a greater noise.`,
        sensoryNote: "Stop. Listen. Can you tell which is wind, which is water?"
    },
    10: {
        title: "Old Tree Stump",
        direction: "11 steps, right",
        senses: ["touch"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide10.jpg",
        text: `Kneel down and feel the remains of an old tree. It did not die a natural death—the forests along the Roaring Fork were cut during the last century, but the stumps remain.

Feel the top carefully with your fingers. Can you feel the concentric rings? Each ring is a year's growth. Count them if you have the patience. (200 years, approximately)`,
        sensoryNote: "200 rings. 200 years of life beneath your fingertips."
    },
    11: {
        title: "Between Two Trees",
        direction: "4 steps, right and left",
        senses: ["touch"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide11a.jpg",
        text: `The trail narrows here to pass between two trees. Feel the trunk of the spruce on the left—it is scaly and rough.

Then feel the trunk of the fir on the right. It is smooth and has little bumps which are often like blisters. They contain balsam oil, a rich, clear liquid used to mount biological specimens on microscope slides.`,
        sensoryNote: "Left hand: rough spruce. Right hand: smooth fir. Compare them."
    },
    12: {
        title: "Lichen Rock",
        direction: "11 steps, left",
        senses: ["touch"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide12.jpg",
        text: `A rock is an unlikely place to start a garden, yet many wild gardens begin there. Feel the rock at your feet—it is not all rock.

Part of it is covered with plant growth—a lichen, which is not really a single plant, but a company of plants, living and working together. It takes cooperation to make a living on granite.`,
        sensoryNote: "Feel where rock becomes life. The oldest partnership on Earth."
    },
    13: {
        title: "Protected Rock",
        direction: "12 steps, left",
        senses: ["touch"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide13.jpg",
        text: `The rock before you is protected from wind and sun. It receives a constant rain of organic matter from the trees above—needles, tiny flakings from twigs and bark, pollen and fallen flowers.

Drought-resistant, acid-loving plants like blueberries grow on the rock. On such poor "land" they will make only tiny blueberries.`,
        sensoryNote: "The rock wears a coat made by the forest. Layer upon layer."
    },
    14: {
        title: "Moldering Wood",
        direction: "13 steps, left",
        senses: ["smell", "touch"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide14.jpg",
        text: `Perhaps you noticed a different feel in the path. You are standing on the moldering corpses of old trees.

The wood has rotted with the help of moisture and the continual digestive action of molds which convert dead wood into living tissue, occasionally even mushrooms. Smell the wet wood. No cleaner smell exists. Marvel that decay can be so clean.`,
        sensoryNote: "Smell the wet wood. Death becoming life. The cleanest scent in the forest."
    },
    15: {
        title: "Listening Log",
        direction: "20 steps, left",
        senses: ["sound"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide15.jpg",
        text: `Here is a log to sit on. Rest and listen for the sounds of the spruce and fir forest.

You may hear the chattering of the squirrel, the distant calling of an olive-sided flycatcher, the chicadee calling his name, or the dry nasal note of the nuthatch. Softest of all, audible only to the keenest ears, is the whispering flight of the hawk moth as it hovers at the mouth of a purple gentian, drinking.`,
        sensoryNote: "Sit. Close your eyes. The forest is performing for you."
    },
    16: {
        title: "Sphagnum Moss",
        direction: "16 steps, right",
        senses: ["touch", "smell"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide16.jpg",
        text: `At your feet is a rug. It is cool and full of water. It is a moss, called "sphagnum" or "peat" moss.

Put your hands into the ever-wet, ever-cool tangle. Little wonder gardeners use this moss to hold water around the roots of plants. The next few feet are covered with creeping wintergreen. You may get a taste of wintergreen from its leaves.`,
        sensoryNote: "Plunge your hands in. Cool, wet, ancient. The moss remembers ice ages."
    },
    17: {
        title: "Porcupine Wound",
        direction: "9 steps, right",
        senses: ["touch"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide17.jpg",
        text: `At the base of this tree you will find a large wound in the trunk. It was put there by a porcupine, an animal characteristic of the spruce-fir forest.

They subsist on the bark of trees in winter. Don't worry about encountering a porcupine—he will run, or rather, waddle, away from you. The next trail segment goes downhill toward the Roaring Fork.`,
        sensoryNote: "Feel where the porcupine dined. A wound that tells a story."
    },
    18: {
        title: "River's Edge",
        direction: "12 steps, left",
        senses: ["touch", "sound"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide18.jpg",
        text: `The descent will remind you that a river is a living, working thing. It is continually deepening its valley.

By carefully bending down you can put your hands in the cool water. You can feel stones polished and smoothed by water and washing sand. These will be washed to the Colorado, through the Grand Canyon, to the Gulf of California and the Pacific.`,
        sensoryNote: "Touch the water. These stones are on their way to the sea."
    },
    19: {
        title: "Sandy Bench",
        direction: "1 step, right",
        senses: ["touch"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide19.jpg",
        text: `You may sit down on a little bench of soil—very sandy, deposited here during a period of high water.

You can identify three kinds of bushes here. The willow, about waist high—tell it by its smooth, varnished stems. The bog birch, a little taller, stem less smooth, almost sandy. The shrubby cinquefoil, knee height—brush your hand across the tops and feel the feathery foliage.`,
        sensoryNote: "Three textures: varnished, sandy, feathery. Learn the bushes by hand."
    },
    20: {
        title: "Lodgepole Pine",
        direction: "15 steps, left",
        senses: ["touch"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide20.jpg",
        text: `One tree that we have not mentioned stands before you. Grasp the bushy branches that feel for all the world like a bottle-brush. This is the lodgepole pine.

Feel each cluster of needles—there are two in a cluster. Some pines have five. Feel along the branches for developing cones. The lodgepole grows where fires have swept through; its cones only open on the hottest, driest days, or when fire comes close.`,
        sensoryNote: "Bottle-brush branches. Two needles together. The fire-born tree."
    },
    21: {
        title: "The Bog",
        direction: "10 steps, left",
        senses: ["touch"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide21.jpg",
        text: `Jump on the soil. Note how springy it is. You are walking across the lower end of a bog, a wet area built up by gradual addition of mats of moss and soil.

Kneel down facing the wire. You can run your hand over plants with triangular, three-sided stems—these are the sedges. There is a couplet that helps us remember: "Sedges have edges, and rushes are round."`,
        sensoryNote: "Jump! Feel the earth bounce. Find a sedge—feel its three edges."
    },
    22: {
        title: "Box of Cones",
        direction: "13 steps, right",
        senses: ["touch"],
        image: null,
        text: `Before you is a box of cones—the fruiting bodies of the evergreens. They are of different sizes and shapes.

Spruce cones may be two or three inches long. When new or wet, they're rolled up tightly like a cigar; dried out, the scales open to release the seeds. In the boxes are cones of spruce, fir, and lodgepole pine. In smaller boxes are their seeds. Can you identify them?`,
        sensoryNote: "Wet cone: tight cigar. Dry cone: open flower. Nature's packaging."
    },
    23: {
        title: "The Largest Tree",
        direction: "15 steps, left",
        senses: ["touch"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide23.jpg",
        text: `This is the last station. The largest tree along the Braille Trail stands in front of you. Reach around it.

A tree is a remarkable thing, structured to solve many problems, yet somehow attractive to human beings and to many other forms of life. Some trees stand alone, but most are part of a forest, as each of us is part of a community of living things. We are all interdependent.

In our management of the earth we must make room for our neighbors who were here long before we came.`,
        sensoryNote: "Embrace the tree. The trail ends. The lesson continues."
    }
};

// Sensory icons
const senseIcons = {
    touch: `<svg viewBox="0 0 24 24" class="sense-icon touch"><path d="M12 2C9.24 2 7 4.24 7 7v5c0 1.1.9 2 2 2h1v7h4v-7h1c1.1 0 2-.9 2-2V7c0-2.76-2.24-5-5-5zm1 12h-2v-2h2v2zm0-4h-2V7c0-.55.45-1 1-1s1 .45 1 1v3z"/></svg>`,
    smell: `<svg viewBox="0 0 24 24" class="sense-icon smell"><path d="M12 4c-4.41 0-8 3.59-8 8s3.59 8 8 8 8-3.59 8-8-3.59-8-8-8zm0 14c-3.31 0-6-2.69-6-6s2.69-6 6-6 6 2.69 6 6-2.69 6-6 6zm-1-9c0-.55.45-1 1-1s1 .45 1 1c0 1.1-.9 2-2 2v1h2v-1c1.1 0 2-.9 2-2 0-1.66-1.34-3-3-3s-3 1.34-3 3h2z"/></svg>`,
    sound: `<svg viewBox="0 0 24 24" class="sense-icon sound"><path d="M12 3v10.55A4 4 0 1014 17V7h4V3h-6z"/></svg>`
};

// Current station state
let currentTrailStation = 0;

// Navigate to a specific station
function brailleTrailGo(stationNum) {
    const panel = document.querySelector('.braille-trail-walk');
    if (!panel) return;

    currentTrailStation = stationNum;
    panel.dataset.station = stationNum;

    const introEl = panel.querySelector('.trail-intro');
    const displayEl = panel.querySelector('.trail-station-display');
    const navEl = panel.querySelector('.trail-nav');

    if (stationNum === 0) {
        // Show intro, hide station display
        if (introEl) introEl.style.display = '';
        if (displayEl) displayEl.style.display = 'none';
        if (navEl) navEl.style.display = 'none';
        updateTrailMap(0);
        return;
    }

    const station = brailleTrailStations[stationNum];
    if (!station) return;

    // Hide intro, show station display
    if (introEl) introEl.style.display = 'none';
    if (displayEl) displayEl.style.display = '';
    if (navEl) navEl.style.display = '';

    // Build simple station content
    let html = `
        <h3><strong>${stationNum}.</strong> ${station.title}</h3>
        <p class="byline">${station.direction}</p>
    `;

    if (station.image) {
        html += `<img src="${station.image}" alt="${station.title}" style="width: 100%; max-width: 200px; display: block; margin: 10px 0;">`;
    }

    html += station.text.split('\n\n').map(p => `<p>${p}</p>`).join('');

    // Add sensory note
    html += `<p style="font-style: italic; margin-top: 12px; padding-top: 10px; border-top: 1px solid #eee; font-size: 0.9em;">${station.sensoryNote}</p>`;

    if (stationNum === 23) {
        html += `<p style="margin-top: 15px;"><a href="#" onclick="brailleTrailGo(0); return false;">← Walk Again</a></p>`;
    }

    displayEl.innerHTML = html;

    // Update nav
    const countEl = panel.querySelector('.trail-nav-count');
    const prevEl = panel.querySelector('.trail-nav-prev');
    const nextEl = panel.querySelector('.trail-nav-next');

    if (countEl) countEl.textContent = `${stationNum} / 23`;
    if (prevEl) prevEl.style.visibility = stationNum > 1 ? '' : 'hidden';
    if (nextEl) nextEl.style.visibility = stationNum < 23 ? '' : 'hidden';

    // Update map if visible
    updateTrailMap(stationNum);
}

// Update the trail map to highlight current station
function updateTrailMap(stationNum) {
    const mapStations = document.querySelectorAll('.trail-map-svg .trail-station');
    mapStations.forEach(circle => {
        const num = parseInt(circle.dataset.station);
        circle.classList.remove('active', 'visited');
        if (num === stationNum) {
            circle.classList.add('active');
        } else if (num < stationNum) {
            circle.classList.add('visited');
        }
    });
}

// Navigation functions
function brailleTrailNext() {
    if (currentTrailStation < 23) {
        brailleTrailGo(currentTrailStation + 1);
    }
}

function brailleTrailPrev() {
    if (currentTrailStation > 0) {
        brailleTrailGo(currentTrailStation - 1);
    }
}

// Initialize trail when panel opens
function initBrailleTrail(panel) {
    if (!panel) return;
    const app = panel.querySelector('.braille-trail-app');
    if (app) {
        currentTrailStation = 0;
        // App is already set up via HTML, just ensure state
        brailleTrailGo(0);
    }
}

// Auto-init when a braille trail panel is created
document.addEventListener('DOMContentLoaded', () => {
    // Watch for new panels
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            mutation.addedNodes.forEach((node) => {
                if (node.nodeType === 1) {
                    const trailApp = node.querySelector?.('.braille-trail-app');
                    if (trailApp) {
                        initBrailleTrail(node);
                    }
                }
            });
        });
    });

    observer.observe(document.body, { childList: true, subtree: true });
});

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

// Page initialization and URL hash navigation

// Initialize issue page function
function initIssuePage(issueNumber) {
    currentIssueNumber = issueNumber;
    applyIssueTheme(issueNumber);

    const paneContent = document.getElementById('paneContent');
    if (!paneContent) return;

    // Clear previous content - use current view mode
    paneContent.innerHTML = `<div class="pane-folders-container mode-${currentViewMode}" id="paneFoldersContainer"></div>`;

    // Wait for pane to render, then populate
    setTimeout(() => {
        const content = issueContents[issueNumber] || [];
        currentIssueItems = content;
        const container = document.getElementById('paneFoldersContainer');
        if (!container) return;

        const containerWidth = container.offsetWidth;
        const containerHeight = container.offsetHeight;

        // Calculate responsive scale factor
        const baseWidth = 1920;
        const currentWidth = window.innerWidth;
        let scaleFactor = currentWidth / baseWidth;
        scaleFactor = Math.max(0.4, Math.min(scaleFactor, 1.2));

        if (currentWidth <= 768) {
            scaleFactor = Math.max(0.5, currentWidth / 1200);
        }
        if (currentWidth <= 480) {
            scaleFactor = Math.max(0.35, currentWidth / 1400);
        }

        // Generate positions for content folders - ISSUE-SPECIFIC LAYOUTS
        const numItems = content.length;

        // ISSUE-SPECIFIC LAYOUT CONFIGURATIONS (same as displayIssueContents)
        const issueLayouts = {
            1: { gridDensity: 1.3, scatterMin: 0.35, scatterMax: 0.55, shuffle: true, padding: 25 },
            2: { gridDensity: 1.1, scatterMin: 0.15, scatterMax: 0.25, shuffle: false, padding: 40 },
            3: { gridDensity: 1.6, scatterMin: 0.5, scatterMax: 0.8, shuffle: true, padding: 15 },
            4: { gridDensity: 1.4, scatterMin: 0.3, scatterMax: 0.6, shuffle: true, padding: 30, offsetPattern: true },
            5: { gridDensity: 2.0, scatterMin: 0.05, scatterMax: 0.1, shuffle: false, padding: 20 },
            6: { gridDensity: 1.3, scatterMin: 0.4, scatterMax: 0.7, shuffle: true, padding: 25 },
            7: { gridDensity: 1.4, scatterMin: 0.2, scatterMax: 0.35, shuffle: true, padding: 30 },
            8: { gridDensity: 1.5, scatterMin: 0.45, scatterMax: 0.75, shuffle: true, padding: 20 },
            9: { gridDensity: 1.2, scatterMin: 0.5, scatterMax: 0.85, shuffle: true, padding: 15 },
            10: { gridDensity: 1.2, scatterMin: 0.1, scatterMax: 0.25, shuffle: false, padding: 35 }
        };

        const layout = issueLayouts[issueNumber] || { gridDensity: 1.5, scatterMin: 0.4, scatterMax: 0.8, shuffle: true, padding: 20 };

        const cols = Math.ceil(Math.sqrt(numItems * layout.gridDensity));
        const rows = Math.ceil(numItems / cols);
        const cellWidth = containerWidth / cols;
        const cellHeight = containerHeight / rows;

        // Shuffle items for variety (if issue layout allows)
        const shuffledIndices = Array.from({ length: numItems }, (_, i) => i);
        if (layout.shuffle) {
            for (let i = shuffledIndices.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [shuffledIndices[i], shuffledIndices[j]] = [shuffledIndices[j], shuffledIndices[i]];
            }
        }

        content.forEach((item, i) => {
            const folderItem = document.createElement('div');
            folderItem.className = `folder-item clickable issue-${issueNumber}-hover`;
            folderItem.dataset.number = item.number;
            folderItem.dataset.issue = issueNumber;
            folderItem.dataset.index = i;
            folderItem.dataset.imageUrl = item.imageUrl;

            const baseSize = item.size || 100;
            const size = baseSize * scaleFactor;
            const aspectRatio = item.aspectRatio || 1;
            const iconWidth = size;
            const iconHeight = size * aspectRatio;

            const gridIndex = shuffledIndices[i];
            const gridCol = gridIndex % cols;
            const gridRow = Math.floor(gridIndex / cols);

            const cellCenterX = (gridCol + 0.5) * cellWidth;
            const cellCenterY = (gridRow + 0.5) * cellHeight;

            // Issue-specific scatter
            const scatterFactor = layout.scatterMin + Math.random() * (layout.scatterMax - layout.scatterMin);
            let randomOffsetX = (Math.random() - 0.5) * cellWidth * scatterFactor;
            let randomOffsetY = (Math.random() - 0.5) * cellHeight * scatterFactor;

            // Special offset pattern for McLuhan
            if (layout.offsetPattern && i % 2 === 1) {
                randomOffsetX += cellWidth * 0.1;
                randomOffsetY -= cellHeight * 0.1;
            }

            let left = cellCenterX + randomOffsetX - iconWidth / 2;
            let top = cellCenterY + randomOffsetY - iconHeight / 2;

            const padding = layout.padding;
            left = Math.max(padding, Math.min(containerWidth - iconWidth - padding, left));
            top = Math.max(padding, Math.min(containerHeight - iconHeight - padding, top));

            folderItem.style.cssText = `
                left: ${left}px;
                top: ${top}px;
            `;
            folderItem.dataset.originalLeft = left;
            folderItem.dataset.originalTop = top;

            const folderIcon = document.createElement('div');
            folderIcon.className = 'folder-icon';

            // Check if this item has files and determine content type
            const itemKey = `${issueNumber}-${item.number}`;
            const files = itemFiles[itemKey];
            let itemContentType = null;

            // Detect content type from files
            if (files && files.length > 0) {
                const firstFile = files[0];
                if (firstFile.panelType) {
                    if (firstFile.panelType.includes('audio')) itemContentType = 'audio';
                    else if (firstFile.panelType.includes('video')) itemContentType = 'video';
                    else if (firstFile.panelType.includes('long-form')) itemContentType = 'form';
                    else if (firstFile.panelType.includes('letterprint')) itemContentType = 'letterprint';
                    else if (firstFile.panelType.includes('image')) itemContentType = 'image';
                }
                if (!itemContentType && firstFile.type) {
                    if (firstFile.type === 'audio') itemContentType = 'audio';
                    else if (firstFile.type === 'video') itemContentType = 'video';
                    else if (firstFile.type === 'ticket') itemContentType = 'ticket';
                    // 'text' type items show cover images, not file icons
                    else if (firstFile.type === 'image') itemContentType = 'image';
                }
            }

            // For document files - all are text files, use text/info icon
            if (item.number === 'doc1' || item.number === 'doc2' || item.number === 'doc3') {
                // All about files are text files - use info/text icon
                folderItem.dataset.iconType = 'info';

                folderIcon.style.cssText = `
                    width: ${iconWidth}px;
                    height: ${iconHeight}px;
                    background: transparent;
                    border: none;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                `;
            } else if (itemContentType) {
                // Show file-type icon instead of cover image for items with specific content types
                folderItem.dataset.contentType = itemContentType;
                folderItem.classList.add(`content-type-${itemContentType}`);

                // Create file-icon-wrapper for CSS-based icons
                const iconWrapper = document.createElement('div');
                iconWrapper.className = 'file-icon-wrapper';
                iconWrapper.style.cssText = `
                    width: ${iconWidth}px;
                    height: ${iconHeight}px;
                `;

                folderIcon.style.cssText = `
                    width: ${iconWidth}px;
                    height: ${iconHeight}px;
                    background: transparent;
                    border: none;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                `;

                folderIcon.appendChild(iconWrapper);

                // Add file-item class to folder-item for CSS styling
                folderItem.classList.add('file-item', itemContentType);
                // Add item-specific class for different background images per item
                folderItem.classList.add(`item-${item.number}`);
            } else {
                folderIcon.style.cssText = `
                    width: ${iconWidth}px;
                    height: ${iconHeight}px;
                    background-image: url('${item.imageUrl}');
                    background-size: cover;
                    background-position: center;
                    background-color: #666;
                `;
            }

            // Check if this item has forms - if so, make border dashed
            if (files && !itemContentType) {
                // Item has files/forms - apply dashed border
                folderIcon.style.borderStyle = 'dashed';
                folderIcon.style.borderWidth = '3px';
                folderItem.classList.add('has-form');
            }

            const folderLabel = document.createElement('div');
            folderLabel.className = 'folder-label';
            folderLabel.style.top = `${iconHeight + 12}px`;

            const baseFontSize = scaleFactor;
            const titleParts = item.title.split('<br>').map(part => `<span>${part}</span>`).join('<br>');

            folderLabel.innerHTML = `
                <span class="folder-number" style="font-size: ${0.75 * baseFontSize}rem;">ITEM ${item.number}</span>
                <span class="folder-title" style="font-size: ${0.85 * baseFontSize}rem;">${titleParts}</span>
                <span class="folder-subtitle" style="font-size: ${0.65 * baseFontSize}rem;">${item.subtitle}</span>
            `;

            folderItem.appendChild(folderIcon);
            folderItem.appendChild(folderLabel);
            container.appendChild(folderItem);

            // Click handler - mobile: single tap opens, desktop: click selects
            folderItem.addEventListener('click', (e) => {
                e.stopPropagation();
                document.querySelectorAll('.folder-item').forEach(el => {
                    el.classList.remove('selected');
                });
                folderItem.classList.add('selected');
                selectedFolderNumber = item.number;

                // On mobile: single tap opens directly
                if (isMobile() || isTouchDevice) {
                    setTimeout(() => {
                        navigateToItem(item.number);
                    }, 150);
                }
            });

            // Double-click to open item (desktop only)
            folderItem.addEventListener('dblclick', (e) => {
                e.stopPropagation();
                if (isMobile() || isTouchDevice) return;
                navigateToItem(item.number);
            });
        });
    }, 100);
}

// Handle window resize - reinitialize folders with new sizes
let resizeTimeout;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        // Force icons mode on mobile
        if (isMobile()) {
            if (currentViewMode !== 'icons') {
                switchViewMode('icons');
            }
            if (typeof closeViewsPanel === 'function') {
                closeViewsPanel();
            }
        } else {
            // Ensure views panel exists on desktop
            if (typeof createViewsPanel === 'function') {
                createViewsPanel();
            }
        }

        // Reinitialize desktop folders with new responsive sizes
        const desktopContainer = document.getElementById('foldersContainer');
        if (desktopContainer) {
            desktopContainer.innerHTML = '';
            initDesktop();
        }

        // Reinitialize pane folders if pane is open
        const paneContainer = document.getElementById('paneFoldersContainer');
        if (paneContainer) {
            if (currentViewMode === 'icons') {
                // Reapply responsive scaling to existing folders
                reorganizeAsIcons(paneContainer);
            } else {
                // Refresh current view layout
                switchViewMode(currentViewMode);
            }
        }

    }, 250); // Debounce resize events
});

// ========================================
// URL HASH NAVIGATION FOR ISSUES
// ========================================

// Handle browser back/forward navigation
window.addEventListener('popstate', function () {
    const hash = window.location.hash;
    const issueMatch = hash.match(/^#issue\/(\d+)$/);

    if (issueMatch) {
        // URL has an issue hash - open that issue
        const issueNumber = parseInt(issueMatch[1], 10);
        if (issueNumber >= 1 && issueNumber <= 10) {
            openIssuePane(issueNumber, true); // true = skip history push
        }
    } else {
        // No issue hash - close the pane if open
        const pane = document.getElementById('issuePane');
        if (pane && pane.classList.contains('active')) {
            closeIssuePane(true); // true = skip history update
        }
    }
});

// Handle initial page load with hash
function handleInitialHash() {
    const hash = window.location.hash;
    const issueMatch = hash.match(/^#issue\/(\d+)$/);

    if (issueMatch) {
        const issueNumber = parseInt(issueMatch[1], 10);
        if (issueNumber >= 1 && issueNumber <= 10) {
            // Delay slightly to ensure desktop is initialized first
            setTimeout(() => {
                openIssuePane(issueNumber, true); // true = skip history push
            }, 100);
        }
    }
}

// Initialize based on page mode
// PAGE_MODE and CURRENT_ISSUE are defined in each HTML file before script.js
if (typeof PAGE_MODE !== 'undefined' && PAGE_MODE === 'issue' && typeof CURRENT_ISSUE !== 'undefined') {
    // Issue page - initialize the issue content directly
    initIssuePage(CURRENT_ISSUE);
} else {
    // Desktop page - initialize the main desktop
    initDesktop();
    // Check for initial hash after desktop is initialized
    handleInitialHash();
}

// Initialize image effects (applies subtle filters per issue)
if (typeof initImageEffects === 'function') {
    initImageEffects();
}

// ========================================
// MOBILE AUDIO TRACK - Global Event Delegation
// Handles taps on .track-item elements to expand inline player
// ========================================
(function() {
    if (!isMobile()) return; // Only on mobile

    document.addEventListener('click', function(e) {
        // Find if we clicked on a track item or inside one
        const trackItem = e.target.closest('.track-item');
        if (!trackItem) return;

        // Don't trigger if clicking on the inline player controls
        if (e.target.closest('.inline-audio-player')) return;

        // Get audio data from the track item
        const audioUrl = trackItem.dataset.audioUrl || trackItem.getAttribute('data-audio-url');
        if (!audioUrl) return;

        e.preventDefault();
        e.stopPropagation();

        const title = trackItem.dataset.trackTitle || trackItem.getAttribute('data-track-title') || 'Audio Track';
        const duration = trackItem.dataset.trackDuration || trackItem.getAttribute('data-track-duration') || '';

        // Toggle inline player
        const existingPlayer = trackItem.querySelector('.inline-audio-player');
        if (existingPlayer) {
            // Collapse
            existingPlayer.remove();
            trackItem.classList.remove('expanded');
            return;
        }

        // Collapse any other expanded tracks in the same panel
        const parentPanel = trackItem.closest('.file-panel');
        if (parentPanel) {
            parentPanel.querySelectorAll('.track-item.expanded').forEach(item => {
                const player = item.querySelector('.inline-audio-player');
                if (player) {
                    // Stop audio if playing
                    const audio = player.querySelector('audio');
                    if (audio) audio.pause();
                    player.remove();
                }
                item.classList.remove('expanded');
            });
        }

        // Expand this track
        trackItem.classList.add('expanded');

        const audioId = `inline-audio-${Date.now()}`;
        const waveformBars = Array.from({ length: 25 }, (_, i) => {
            const h = 3 + Math.random() * 12;
            return `<div class="waveform-bar" style="height:${h}px"></div>`;
        }).join('');

        const playerHTML = `
            <div class="inline-audio-player">
                <div class="inline-audio-controls">
                    <button class="audio-btn audio-play" type="button">▶</button>
                    <div class="audio-waveform">${waveformBars}</div>
                </div>
                <div class="inline-audio-info">
                    <span class="audio-time-display">0:00 / ${duration}</span>
                    <input type="range" class="audio-volume-slider" min="0" max="100" value="80">
                </div>
                <audio id="${audioId}" src="${audioUrl}" preload="metadata"></audio>
            </div>
        `;

        trackItem.insertAdjacentHTML('beforeend', playerHTML);

        // Setup player controls
        const playerEl = trackItem.querySelector('.inline-audio-player');
        const playBtn = playerEl.querySelector('.audio-play');
        const audioEl = playerEl.querySelector('audio');
        const waveformArea = playerEl.querySelector('.audio-waveform');
        const timeDisplay = playerEl.querySelector('.audio-time-display');
        const volumeSlider = playerEl.querySelector('.audio-volume-slider');

        function formatTime(s) {
            if (isNaN(s)) return '0:00';
            return Math.floor(s/60) + ':' + String(Math.floor(s%60)).padStart(2,'0');
        }

        playBtn.addEventListener('click', function(ev) {
            ev.stopPropagation();
            if (audioEl.paused) {
                audioEl.play().then(() => {
                    playBtn.textContent = '❚❚';
                    playBtn.classList.add('playing');
                    waveformArea.classList.add('playing');
                }).catch(() => {});
            } else {
                audioEl.pause();
                playBtn.textContent = '▶';
                playBtn.classList.remove('playing');
                waveformArea.classList.remove('playing');
            }
        });

        audioEl.addEventListener('timeupdate', function() {
            timeDisplay.textContent = formatTime(audioEl.currentTime) + ' / ' + (formatTime(audioEl.duration) || duration);
        });

        audioEl.addEventListener('ended', function() {
            playBtn.textContent = '▶';
            playBtn.classList.remove('playing');
            waveformArea.classList.remove('playing');
        });

        volumeSlider.addEventListener('input', function(ev) {
            ev.stopPropagation();
            audioEl.volume = ev.target.value / 100;
        });

        audioEl.volume = 0.8;
    }, true); // Use capture phase
})();
