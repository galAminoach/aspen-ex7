// Mobile detection and responsive utilities
const isMobile = () => {
    return window.innerWidth <= 768;
};

// Tablet detection (769px - 1024px)
const isTablet = () => {
    return window.innerWidth >= 769 && window.innerWidth <= 1024;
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

// Placeholder to match API calling expectation (no-op for free drag)
function swapGridItems(fromIndex, toIndex) {
    // No-op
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


// ========================================
// GLOBAL DRAG MODE for mobile
// ========================================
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

// ========================================
// POSITION SAVING/LOADING (localStorage)
// ========================================
const POSITIONS_STORAGE_KEY = 'aspen_positions';

function getSavedPositions() {
    try {
        const saved = localStorage.getItem(POSITIONS_STORAGE_KEY);
        if (saved) {
            const parsed = JSON.parse(saved);
            // Validate structure
            if (parsed && typeof parsed === 'object') {
                return {
                    folders: parsed.folders || {},
                    panels: parsed.panels || {}
                };
            }
        }
        return { folders: {}, panels: {} };
    } catch (e) {
        // Clear corrupted data
        localStorage.removeItem(POSITIONS_STORAGE_KEY);
        return { folders: {}, panels: {} };
    }
}

function savePosition(type, id, left, top) {
    // Position saving disabled - panels reset on refresh
    return;
}

function getSavedPosition(type, id) {
    // Position loading disabled - always return null to use default centered position
    return null;
}


// Items database
const issueContents = {
    1: [
        // GROUNDBREAKERS - Clean iPhone-like grid: uniform sizes, neat arrangement
        { number: 1, title: 'Box', imageUrl: 'https://ubu.com/aspen/aspen1/images/index1illo1.gif', size: 100, aspectRatio: 1.0 },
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
        { number: 1, title: 'The White Box', imageUrl: 'https://ubu.com/aspen/aspen2/images/index2illo1.gif', size: 75, aspectRatio: 0.9 },
        { number: 2, title: 'Scriabin: Again<br>and Again', imageUrl: 'https://ubu.com/aspen/aspen2/images/index2illo2.gif', size: 75, aspectRatio: 1.0 },
        { number: 3, title: 'Works by Alexander<br>Scriabin', imageUrl: 'https://ubu.com/aspen/aspen2/images/index2illo1.gif', size: 75, aspectRatio: 1.0 },
        { number: 4, title: 'Ski Racing:<br>Edging the Possible', imageUrl: 'https://ubu.com/aspen/aspen2/images/index2illo2.gif', size: 75, aspectRatio: 0.9 },
        { number: 5, title: 'The Robert Murrays', imageUrl: 'https://ubu.com/aspen/aspen2/images/index2illo1.gif', size: 75, aspectRatio: 1.0 },
        { number: 6, title: 'Farewell to<br>a Canyon', imageUrl: 'https://ubu.com/aspen/aspen2/images/index2illo2.gif', size: 75, aspectRatio: 1.0 },
        { number: 7, title: 'The Young Outs vs.<br>The Establishment', imageUrl: 'https://ubu.com/aspen/aspen2/images/index2illo1.gif', size: 75, aspectRatio: 0.9 }
    ],
    3: [
        // POP ART - Bold, high contrast: mix of very large and small sizes for visual impact
        { number: 1, title: 'Box', imageUrl: 'https://ubu.com/aspen/aspen3/images/index3illo1.gif', size: 200, aspectRatio: 1.25 },
        { number: 2, title: 'Music, Man,<br>That\'s Where It\'s At', imageUrl: 'https://ubu.com/aspen/aspen3/images/index3illo2.gif', size: 80, aspectRatio: 0.95 },
        { number: 3, title: 'The View from<br>the Bandstand', imageUrl: 'images/issue3/aspen-letter-item3.png?v=3', size: 170, aspectRatio: 1.1 },
        { number: 4, title: 'The View from<br>the Critic\'s Desk', imageUrl: 'images/issue3/aspen-letter-item4.png?v=4', size: 75, aspectRatio: 1.0 },
        { number: 5, title: 'The View from<br>the Dance Floor', imageUrl: 'images/issue3/aspen-letter-item5.png?v=5', size: 180, aspectRatio: 1.2 },
        { number: 6, title: 'Peter Walker &<br>John Cale Recording', imageUrl: 'https://ubu.com/aspen/aspen3/images/index3illo1.gif', size: 85, aspectRatio: 0.9 },
        { number: 7, title: 'Homeward Bound:<br>The Rand House', imageUrl: 'https://ubu.com/aspen/aspen3/images/index3illo2.gif', size: 160, aspectRatio: 1.15 },
        { number: 8, title: 'Art Reproductions', imageUrl: 'https://ubu.com/aspen/aspen3/images/index3illo3.gif', size: 190, aspectRatio: 1.0 },
        { number: 9, title: 'Underground Film<br>Flip Book', imageUrl: 'https://ubu.com/aspen/aspen3/images/index3illo4.gif', size: 70, aspectRatio: 1.3 },
        { number: 10, title: 'Ten Trip<br>Ticket Book', imageUrl: 'https://ubu.com/aspen/aspen3/images/index3illo5.gif', size: 175, aspectRatio: 0.85 },
        { number: 11, title: 'The Plastic Exploding<br>Inevitable', imageUrl: 'https://ubu.com/aspen/aspen3/images/index3illo1.gif', size: 195, aspectRatio: 1.1 },
        { number: 12, title: 'Advertisements', imageUrl: 'https://ubu.com/aspen/aspen3/images/index3illo2.gif', size: 65, aspectRatio: 1.0 }
    ],
    4: [
        // MCLUHAN - Media/technology focus: medium-large with emphasis on key media works
        { number: 1, title: 'Box Container', imageUrl: 'https://ubu.com/aspen/aspen4/images/index4illo1.gif', size: 120, aspectRatio: 0.8 },
        { number: 2, title: 'The Medium Is<br>the Massage', imageUrl: 'https://ubu.com/aspen/aspen4/images/index4illo2.gif', size: 180, aspectRatio: 1.2 },
        { number: 3, title: 'The TV Generation', imageUrl: 'https://ubu.com/aspen/aspen4/images/index4illo3.gif', size: 140, aspectRatio: 0.95 },
        { number: 4, title: 'Diary', imageUrl: 'https://ubu.com/aspen/aspen4/images/index4illo1.gif', size: 100, aspectRatio: 1.1 },
        { number: 5, title: 'The Electronics<br>of Music', imageUrl: 'https://ubu.com/aspen/aspen4/images/index4illo2.gif', size: 130, aspectRatio: 0.9 },
        { number: 6, title: 'A Recorded Sampler<br>of Electronic Music', imageUrl: 'https://ubu.com/aspen/aspen4/images/index4illo3.gif', size: 150, aspectRatio: 1.0 },
        { number: 7, title: 'The Braille Trail', imageUrl: 'https://ubu.com/aspen/aspen4/images/index4illo1.gif', size: 90, aspectRatio: 1.15 },
        { number: 8, title: 'Psycles', imageUrl: 'https://ubu.com/aspen/aspen4/images/index4illo2.gif', size: 160, aspectRatio: 0.85 },
        { number: 9, title: 'Advertisements<br>Folder', imageUrl: 'https://ubu.com/aspen/aspen4/images/index4illo3.gif', size: 85, aspectRatio: 1.25 }
    ],
    5: [
        // MINIMALISM - Small uniform sizes, maximum white space, clean gallery aesthetic
        { number: 1, title: 'White Two-Piece Box', imageUrl: 'https://ubu.com/aspen/aspen5and6/images/index5and6illo1.gif', size: 65, aspectRatio: 1.15 },
        { number: 2, title: 'Contents', imageUrl: 'https://ubu.com/aspen/aspen5and6/images/index5and6illo2.gif', size: 60, aspectRatio: 1.0 },
        { number: 3, title: 'Three Essays', imageUrl: 'https://ubu.com/aspen/aspen5and6/images/index5and6illo3.gif', size: 70, aspectRatio: 0.95 },
        { number: 4, title: 'Beckett/Gabo &<br>Pevsner Recording', imageUrl: 'https://ubu.com/aspen/aspen5and6/images/index5and6illo4.gif', size: 65, aspectRatio: 1.1 },
        { number: 5, title: 'Burroughs/Robbe-<br>Grillet Recording', imageUrl: 'https://ubu.com/aspen/aspen5and6/images/index5and6illo5.gif', size: 60, aspectRatio: 0.9 },
        { number: 6, title: 'Feldman/Cage<br>Recording', imageUrl: 'https://ubu.com/aspen/aspen5and6/images/index5and6illo6.gif', size: 65, aspectRatio: 1.2 },
        { number: 7, title: 'Maze Model Parts', imageUrl: 'https://ubu.com/aspen/aspen5and6/images/index5and6illo7.jpg', size: 70, aspectRatio: 1.0 },
        { number: 8, title: 'Merce Cunningham<br>Recording', imageUrl: 'https://ubu.com/aspen/aspen5and6/images/index5and6illo8.gif', size: 60, aspectRatio: 0.85 },
        { number: 9, title: 'Duchamp and<br>Huelsenbeck Recording', imageUrl: 'https://ubu.com/aspen/aspen5and6/images/index5and6illo9.gif', size: 65, aspectRatio: 1.15 },
        { number: 10, title: 'The Russian Desert', imageUrl: 'https://ubu.com/aspen/aspen5and6/images/index5and6illo1.gif', size: 60, aspectRatio: 0.95 },
        { number: 11, title: 'Visual/Conceptual<br>Works', imageUrl: 'https://ubu.com/aspen/aspen5and6/images/index5and6illo2.gif', size: 70, aspectRatio: 1.1 },
        { number: 12, title: 'Musical Scores', imageUrl: 'https://ubu.com/aspen/aspen5and6/images/index5and6illo3.gif', size: 55, aspectRatio: 1.3 },
        { number: 13, title: 'Drawings', imageUrl: 'https://ubu.com/aspen/aspen5and6/images/index5and6illo4.gif', size: 65, aspectRatio: 0.9 },
        { number: 14, title: 'Translation', imageUrl: 'https://ubu.com/aspen/aspen5and6/images/index5and6illo5.gif', size: 55, aspectRatio: 1.0 },
        { number: 15, title: 'Film Reel', imageUrl: 'https://ubu.com/aspen/aspen5and6/images/index5and6illo6.gif', size: 70, aspectRatio: 1.2 },
        { number: 16, title: 'Advertisements<br>Folder', imageUrl: 'https://ubu.com/aspen/aspen5and6/images/index5and6illo7.jpg', size: 55, aspectRatio: 0.85 }
    ],
    6: [
        // PERFORMANCE ART - Energetic, dynamic: varied sizes reflecting performance energy
        { number: 1, title: 'Envelope', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 130, aspectRatio: 0.75 },
        { number: 2, title: 'Peace Object', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 85, aspectRatio: 1.0 },
        { number: 3, title: 'Sky/Change', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 145, aspectRatio: 1.2 },
        { number: 4, title: 'No', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 75, aspectRatio: 0.9 },
        { number: 5, title: 'Push and Pull:<br>A Furniture Comedy', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 165, aspectRatio: 1.1 },
        { number: 6, title: 'Program Notes<br>for "Soft Transformations"', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 155, aspectRatio: 0.85 },
        { number: 7, title: 'The Diagram of<br>Projection', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 90, aspectRatio: 1.0 },
        { number: 8, title: 'Summer in<br>Easthampton Letter', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 100, aspectRatio: 1.15 },
        { number: 9, title: 'Viking Dada', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 140, aspectRatio: 0.95 },
        { number: 10, title: 'Divisions and Rubble', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 120, aspectRatio: 1.2 },
        { number: 11, title: 'Heavy Yoga', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 95, aspectRatio: 0.85 },
        { number: 12, title: 'Destruction Theater<br>Manifesto', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 170, aspectRatio: 1.0 },
        { number: 13, title: 'Labyrinths and<br>Psychological Stress', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 110, aspectRatio: 1.1 },
        { number: 14, title: 'Deteriorations', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 80, aspectRatio: 0.9 },
        { number: 15, title: 'Some Notes', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 105, aspectRatio: 1.25 }
    ],
    7: [
        // BRITISH - Elegant, refined: medium sizes with subtle variation, sophisticated
        { number: 1, title: 'Box', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo1.gif', size: 110, aspectRatio: 1.3 },
        { number: 2, title: 'British Knickers', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo2.gif', size: 100, aspectRatio: 0.95 },
        { number: 3, title: 'Order Form', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo3.gif', size: 85, aspectRatio: 1.0 },
        { number: 4, title: 'The Gay Atomic<br>Coloring Book', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo4.gif', size: 130, aspectRatio: 1.2 },
        { number: 5, title: 'Five Essays and<br>One Fiction', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo1.gif', size: 115, aspectRatio: 0.9 },
        { number: 6, title: 'Souvenirs 1', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo2.gif', size: 105, aspectRatio: 1.1 },
        { number: 7, title: 'Souvenirs 2', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo3.gif', size: 95, aspectRatio: 1.15 },
        { number: 8, title: 'The Lennon<br>Diary 1969', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo4.gif', size: 140, aspectRatio: 1.0 },
        { number: 9, title: 'Lyrics Folder', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo1.gif', size: 90, aspectRatio: 0.85 },
        { number: 10, title: 'Phonograph<br>Recording 1', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo2.gif', size: 110, aspectRatio: 1.25 },
        { number: 11, title: 'Phonograph<br>Recording 2', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo3.gif', size: 125, aspectRatio: 0.95 },
        { number: 12, title: 'Europa & Her Bull', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo4.gif', size: 100, aspectRatio: 1.3 },
        { number: 13, title: 'Wave/rock', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo1.gif', size: 85, aspectRatio: 1.1 },
        { number: 14, title: 'Notes on<br>Rumpelstiltskin', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo2.gif', size: 120, aspectRatio: 0.9 }
    ],
    8: [
        // CONCEPTUAL ART - Small, document-like: intellectual, text-based aesthetic
        { number: 1, title: 'Folder', imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo1.gif', size: 80, aspectRatio: 0.85 },
        { number: 2, title: 'In Place of a Lecture', imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo2.gif', size: 85, aspectRatio: 1.0 },
        { number: 3, title: 'Hot/Cold Book', imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo1.gif', size: 75, aspectRatio: 1.2 },
        { number: 4, title: 'Musical Score', imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo2.gif', size: 80, aspectRatio: 0.9 },
        { number: 5, title: 'Phonograph<br>Recording', imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo1.gif', size: 90, aspectRatio: 1.1 },
        { number: 6, title: 'Sculptures/Audio', imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo2.gif', size: 85, aspectRatio: 0.95 },
        { number: 7, title: 'Notes', imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo1.gif', size: 70, aspectRatio: 1.15 },
        { number: 8, title: 'Three Distributions', imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo2.gif', size: 75, aspectRatio: 1.0 },
        { number: 9, title: 'Art & Vision', imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo1.gif', size: 80, aspectRatio: 1.25 },
        { number: 10, title: 'Poetry Instructions', imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo2.gif', size: 70, aspectRatio: 0.85 },
        { number: 11, title: 'Environmental Works', imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo1.gif', size: 95, aspectRatio: 1.1 },
        { number: 12, title: 'Narrative Text', imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo2.gif', size: 85, aspectRatio: 0.9 },
        { number: 13, title: 'Photography', imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo1.gif', size: 90, aspectRatio: 1.2 },
        { number: 14, title: 'Subscription Form', imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo2.gif', size: 65, aspectRatio: 1.0 }
    ],
    9: [
        // PSYCHEDELIC - Organic, flowing: varied sizes with natural, dreamy variation
        { number: 1, title: 'Dream of<br>Goeralegan', imageUrl: 'https://ubu.com/aspen/aspen9/images/goeleregan02.gif', size: 165, aspectRatio: 1.25 },
        { number: 2, title: 'From The Invasion of<br>Thunderbolt Pagoda', imageUrl: 'https://ubu.com/aspen/aspen9/images/invasionTitle.gif', size: 100, aspectRatio: 1.4 },
        { number: 3, title: 'Musical Scores<br>and Glyphs', imageUrl: 'https://ubu.com/aspen/aspen9/images/musical_small.gif', size: 145, aspectRatio: 0.75 },
        { number: 4, title: 'Triptych', imageUrl: 'https://ubu.com/aspen/aspen9/images/triptych1.jpg', size: 120, aspectRatio: 1.35 },
        { number: 5, title: 'Lumagraphs', imageUrl: 'https://ubu.com/aspen/aspen9/images/luma01.jpg', size: 90, aspectRatio: 0.85 },
        { number: 6, title: 'Benno<br>Friedman\'s Westerns', imageUrl: 'https://ubu.com/aspen/aspen9/images/benno_01.jpg', size: 110, aspectRatio: 1.15 },
        { number: 7, title: 'Letter to<br>Diane and Shelley', imageUrl: 'https://ubu.com/aspen/aspen9/images/vali1.jpg', size: 155, aspectRatio: 0.7 },
        { number: 8, title: 'Poetry Sheet', imageUrl: 'https://ubu.com/aspen/aspen9/images/poetryMalanga_02.jpg', size: 85, aspectRatio: 1.3 },
        { number: 9, title: 'The Soul of the Word', imageUrl: 'https://ubu.com/aspen/aspen9/images/soul1.gif', size: 135, aspectRatio: 0.8 },
        { number: 10, title: 'Dream Music', imageUrl: 'https://ubu.com/aspen/aspen9/images/riley.gif', size: 105, aspectRatio: 1.2 },
        { number: 11, title: 'Audio: Joyous Lake', imageUrl: 'https://ubu.com/aspen/aspen9/images/audio9a.gif', size: 150, aspectRatio: 0.9 },
        { number: 12, title: 'Sentimental<br>Metaphrastic', imageUrl: 'https://ubu.com/aspen/aspen9/images/sentimental1.jpg', size: 95, aspectRatio: 1.1 }
    ],
    10: [
        // JAPANESE - Small, harmonious: zen-like consistency, tranquil uniform sizes
        { number: 1, title: 'Clearing Autumn Skies', imageUrl: 'https://ubu.com/aspen/aspen10/images/box_10.jpg', size: 90, aspectRatio: 0.95 },
        { number: 2, title: 'Thou Art That', imageUrl: 'https://ubu.com/aspen/aspen10/images/box_10.jpg', size: 85, aspectRatio: 1.1 },
        { number: 3, title: 'The Yama Tanka', imageUrl: 'https://ubu.com/aspen/aspen10/images/box_10.jpg', size: 80, aspectRatio: 0.9 },
        { number: 4, title: 'Indian Miniature<br>Paintings', imageUrl: 'https://ubu.com/aspen/aspen10/images/box_10.jpg', size: 95, aspectRatio: 1.2 },
        { number: 5, title: 'First Time Round', imageUrl: 'https://ubu.com/aspen/aspen10/images/box_10.jpg', size: 85, aspectRatio: 0.85 },
        { number: 6, title: 'Monkeys', imageUrl: 'https://ubu.com/aspen/aspen10/images/box_10.jpg', size: 90, aspectRatio: 1.0 },
        { number: 7, title: 'Waves', imageUrl: 'https://ubu.com/aspen/aspen10/images/box_10.jpg', size: 80, aspectRatio: 1.15 },
        { number: 8, title: 'The Idea In the<br>Brush', imageUrl: 'https://ubu.com/aspen/aspen10/images/box_10.jpg', size: 85, aspectRatio: 1.25 },
        { number: 9, title: 'A Mountain Village<br>in Clearing Mist', imageUrl: 'https://ubu.com/aspen/aspen10/images/box_10.jpg', size: 95, aspectRatio: 0.9 },
        { number: 10, title: 'Tagasode<br>(Whose Sleeves?)', imageUrl: 'https://ubu.com/aspen/aspen10/images/box_10.jpg', size: 80, aspectRatio: 1.1 },
        { number: 11, title: 'Noh and<br>Kyogen Plays', imageUrl: 'https://ubu.com/aspen/aspen10/images/box_10.jpg', size: 90, aspectRatio: 0.95 },
        { number: 12, title: 'Treatise on<br>Understanding', imageUrl: 'https://ubu.com/aspen/aspen10/images/box_10.jpg', size: 85, aspectRatio: 1.0 }
    ]
};


// Desktop items (for main index page)
// Varied sizes: huge (280-320), large (200-240), medium (150-180), small (100-130)
const items = [
    { number: 1, title: 'The Black Box', subtitle: 'Fall 1965', imageUrl: 'images/desktop/issue1.gif', size: 280, aspectRatio: 1.1 },
    { number: 2, title: 'The White Box', subtitle: 'Winter 1966', imageUrl: 'images/desktop/issue2.gif', size: 130, aspectRatio: 0.9 },
    { number: 3, title: 'The Pop Art Issue', subtitle: 'Fall 1966', imageUrl: 'images/desktop/issue3.gif', size: 250, aspectRatio: 1.25 },
    { number: 4, title: 'The McLuhan Issue', subtitle: 'Fall 1966', imageUrl: 'images/desktop/issue4.gif', size: 180, aspectRatio: 0.8 },
    { number: 5, title: 'The Minimalism Issue', subtitle: 'Fall 1967', imageUrl: 'images/desktop/issue5.gif', size: 240, aspectRatio: 1.15 },
    { number: 6, title: 'The Performance Art Issue', subtitle: 'Fall 1967', imageUrl: 'images/desktop/issue6.gif', size: 110, aspectRatio: 0.75 },
    { number: 7, title: 'The British Issue', subtitle: 'Fall 1970', imageUrl: 'images/desktop/issue7.gif', size: 200, aspectRatio: 1.3 },
    { number: 8, title: 'The Fluxus Issue', subtitle: 'Fall 1970', imageUrl: 'images/desktop/issue8.gif', size: 150, aspectRatio: 0.85 },
    { number: 9, title: 'The Psychedelic Issue', subtitle: 'Fall 1970', imageUrl: 'images/desktop/issue9.gif', size: 180, aspectRatio: 1.25 },
    { number: 10, title: 'The Asia Issue', subtitle: 'Fall 1970', imageUrl: 'images/desktop/issue10.jpg', size: 170, aspectRatio: 0.95 },
    { number: 'doc1', title: 'About ASPEN', subtitle: '', imageUrl: 'ℹ', size: 85, aspectRatio: 1.0 },
    { number: 'doc2', title: 'About The<br>Phonograph<br>Recordings', subtitle: '', imageUrl: '♫', size: 85, aspectRatio: 1.0 },
    { number: 'doc3', title: 'About The<br>Films', subtitle: '', imageUrl: '▶', size: 85, aspectRatio: 1.0 }
];


// Item files (documents attached to specific items in issues)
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
            id: 'jazz-cool-duel-intro',
            name: 'Jazz: A Cool Duel',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 560, height: 480 },
            content: `<div class="panel-text">
                <h2>Jazz: A Cool Duel</h2>
                <p class="byline">A 20-page booklet with bound flexi-disc</p>
                <p>For <a href="#" onclick="openItemByNumber(1, 3, event); return false;" style="color: var(--issue-accent, #9370DB);">accompanying audio</a>, listen to item 3</p>
                <img src="https://www.ubu.com/aspen/aspen1/images/jazz1.jpg" alt="Jazz: A Cool Duel cover" style="width: 100%; margin: 15px 0;">
                <p style="margin-bottom: 1.5em;">Give me the happy <a href="#" onclick="document.querySelector('[data-file-id=jazz-fisher]')?.click(); return false;" style="color: var(--issue-accent, #9370DB);">sounds of Dixieland</a>,<br>
                not those morbid laments<br>
                and clichés of Progressive,<br>
                says Freddie Fisher</p>
                <p style="margin-bottom: 1.5em;">Now wait a minute, Dad;<br>
                <a href="#" onclick="document.querySelector('[data-file-id=jazz-hendricks]')?.click(); return false;" style="color: var(--issue-accent, #9370DB);">those young cats</a> ain't all bad,<br>
                answers Jon Hendricks</p>
                <p>Just <a href="#" onclick="document.querySelector('[data-file-id=jazz-israels]')?.click(); return false;" style="color: var(--issue-accent, #9370DB);">what is this thing</a><br>
                called jazz?<br>
                Note by note,<br>
                Chuck Israels takes it apart</p>
            </div>`,
            size: 'medium'
        },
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

                    </div>
                    <div style="width: 180px; flex-shrink: 0;">
                        <img src="https://www.ubu.com/aspen/aspen1/images/jazz2.jpg" alt="Jazz musician" style="width: 100%; margin-bottom: 10px;">
                    </div>
                </div>

                 <p>The Victor Recording Company by using the language of love in identifying their product extended the usage of the word to denote peccadillos of music.</p>

                        <p>After the first few records, the word was changed to jazz and since then it has been used indiscriminately in referring to anything and everything, no longer confining itself to the coverage of biology and music. The term "all that jazz," meaning something on the order of "stuff and nonsense," illustrates pretty well the latitude of potential involved.</p>

                <p>However, it must be granted that in its employ as pertains to music, usage of the word is stretched to its utter dimension.</p>
                <p>The word "pole" is used in alluding to opposite ends of the earth, for instance, and depending on which end one has reference to at the time, that end is properly and gracefully classified with a proper prefix, such as north or south, as the predicament calls for. This is done to somewhat relieve anonymity.</p>
                <p>Not so in music. Jazz is Jazz.</p>

                <p>The happy sounds of Dixie and the morbid laments and cliches of progressive (?) jazz (?) are lumped as one.</p>

                <p>Couldn't we at least have a north jazz and a south jazz?</p>
                <p>It seems that contemporary music, having become the antithesis of what the term "jazz" originally implied, would deserve some definite category.</p>
                <p>First, they called it bebop, then they called it rebop and then bop and then, either to give the mutilation meaning or to further the confusion, they called it jazz. But it's like I say, jazz is jazz.</p>
                <p>On occasion, writers will refer to the product as "sound." These cats are getting close — one step farther and they'd have made it.</p>
                <p>It has always seemed to me that instinct should be the criterion of jazz, in its rendition, as well as in the listening.</p>
                <p>Today, analysis, strategy and science have become everything. Two and two is four, man. Don't Juilliard and Berklee say so!</p>
                <p>The old-time jazz man didn't know that two and two was four, this being true because he was instinctively aware of the fact that no two was ever equal to another two because no ones were ever alike.</p>
                <p>Sure enough, you can travel in space, using mathematics as a springboard, and you can produce music with an I.B.M. machine, but in my book, the boys in the Model Ts didn't do too bad by ear.</p>
                <p>I've seen a performer under this contemporary approach virtually wear out a trumpet in one chorus, playing everything from a bass part to a piccolo part on the same instrument.</p>
                <p>Man, was I amazed! However, I'd much rather hear a guy like Beiderbecke play just one note, within the staff, or anywhere else for that matter. Jazz is Jazz. Mostly, I guess it's what people think it is. Some think it's taking a horn apart and putting it back together in one chorus of sixteen measures and some think it's holding a long, high note (preferably a little flat and without vibrato) for thirtytwo measures—and the longer you hold it the sooner it'll fit.</p>
                <p>And techniques? Wow! But it's like Joe Marsala once said—"If you don't care what notes you use, who can't have a technique?"</p>
                <p>The distance between notes has always seemed of importance to me—both up and down and sideways. Nowadays, they just bunch 'em up in all directions and goddam!</p>

                <p>MY FAVORITE WAY OF listening to most of today's output is with a pair of tight-fitting earplugs and a pair of dark glasses, so you can't see anything much either, and then proceed to get loaded.</p>

                <p>Rock and Roll has something, though— namely, the dancers—and one can get his kicks out of trying to think up some practical use for the twist.</p>

                <p>It wasn't too long ago I attended a jazz (?) session in the modern idiom and had forgotten my dark glasses.</p>

                <p>Here are these cats, black glasses by the square foot, and wall-to-wall beards and they're playing the blues in B flat in the key of A. That is, they're playing it in B sharp and A at the same time. This is jazz, man, but only half as good as when they get all screwed up.</p>

                <p>How they can tell when they're all screwed up, I don't know, but they can tell somehow and even through the beards and dark glasses you can tell they're all cheered up — soul music avant garde!</p>

                <p>Now that they're completely fouled up and nobody knows where the hell they're at (except the audience) they really get crackin' and things get better all the time as anything fits anywhere and everything sounds the same as it did in the first place, except more so, and louder, which is really impossible, so the saxophone player evidently gets to feeling rather hopeless and casually drops out and one of the other guys, seeing this, figures it's the end and also drops out.</p>

                <p>This is a hell of a good chance for the piano player, who hasn't been heard so far, and he bats his brains out for an indefinite period whilst the dropouts sit there growing beards.</p>

                <p>Suddenly, but not too soon, the boys find out where they're at and figure it's a good time to have an intermission—while they're ahead. So this is what they try to do and in trying to stop they get so really fouled up it sounds like a special ending and this inspires the drummer to a fifteen minute solo.</p>

                <p>The rest of the band sits there and pick their noses, etc. for a quarter of an hour. Now the trumpet man takes off on a cadenza as a signal that the drummer is through with his solo, which everybody accepts except the drummer, so now the only thing left to do is to try to drown out the drummer, which they finally do, and now after another ten minutes of trying to find out who's got the ball, they finally get the ducks back in the pond and an intermission is had.</p>

                <p>They all meander over to a table where sits a chick (with dark glasses) who looks like an offspring of Lady Macbeth by Dracula. A round of introductions takes place wherein all the boys smile, thereby showing their teeth and giving their faces a much needed biological identity, and become seated, which offers another clue.</p>

                <p>Nothing much happens now for awhile and they just sit looking as if they'd just gotten through with inventing a tea kettle with a whistle on it, or something, until one heads for the powder room, another toward the bar and another for the cigarette machine, whilst the fourth one remains at the table with this Charles Addams weirdo and gazes into her eyes through two thicknesses of dark glasses — his and hers.</p>

                <p>Being in no mood to hear "How High the Moon" again in a multitude of keys simultaneously, I have me another snort and powder out before I have to call a tug boat to get me home.</p>

                <p>As time goes by, I try to keep "tripped up" (that's the latest for "hepped up") by reading musicians' magazines and it seems that night clubs everywhere, generally speaking, are closing their doors or eliminating live entertainment. Personally, I think a few less beards and a little more music would tend to alleviate this situation.</p>

                <p>For instance, there's this guy from Denver by the name of Dick Gibson who likes music.</p>

                <p>Two years ago, wanting to hear some Dixie music, he laid out eight thousand bucks and hired some of his favorite musicians and had himself a bash in Aspen that wouldn't quit.</p>

                <p>Now, last year, he was in the mood again and underwrote a bash for fifteen thousand smackeroos and at eighty-five dollars per ticket, he was sold out with calls for more.</p>

                <p>This September, he's done it again, and it looks like a yearly bash. That's an example of what music will do for business and I venture to say there'll never be a beard in the place unless it's some cat with a complimentary ticket and if there happen to occur any flatted fifths, they'll be the bottled variety.</p>

                <p>I wrote this mess, and from what I gather, it seems that I don't like beards and do like Dixie. Well, jazz is jazz, and I guess I'm stuck with the hairless variety.</p>

                <div style="margin-top: 25px; padding-top: 15px; border-top: 1px solid #666;">
                    <p style="font-size: 0.85em; text-transform: uppercase; letter-spacing: 0.5px;"><strong>FREDDIE FISHER:</strong> The author has this to say about himself:</p>
                    <p style="font-size: 0.85em;">"I was born in 1904. Heard my first jazz music on a Mississippi riverboat named the Capitol. Decided then and there that I had to have a clarinet and have been trying to learn to play it ever since.</p>
                    <p style="font-size: 0.85em;">"Many bands later and smarter, I took up comedy and corn and wound up as Freddie "Schnickel-Fritz" Fisher and his band, making many records for Decca and quite a few movies. Got tired of the rat race known as Hollywood about 15 years ago and somehow found Aspen and stopped looking. Nowadays, I play mostly for kicks and manufacture jewelry. That's it."</p>
                </div>
            </div>`,
            size: 'large'
        },
        {
            id: 'jazz-hendricks',
            name: 'Jon Hendricks',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 700, height: 850 },
            content: `<div class="panel-text" style="font-size: 0.92em; line-height: 1.65;">
                <h2 style="font-size: 1.4em; font-weight: normal; font-style: italic; margin-bottom: 20px;">Now wait a minute, Dad;<br>those young cats ain't all bad,<br>answers Jon Hendricks</h2>

                <div style="display: flex; gap: 20px;">
                    <div style="width: 180px; flex-shrink: 0;">
                        <img src="https://www.ubu.com/aspen/aspen1/images/jazz3.jpg" alt="John Coltrane, Miles Davis, Horace Silver" style="width: 100%; margin-bottom: 8px;">
                        <p style="font-size: 0.75em; text-align: right; margin: 0;">
                            <strong>JOHN COLTRANE</strong> (top)<br>"If you can hear, this music will make you think of a lot of weird and wonderful things. You might even become one of them"—LeRoi Jones.<br><br>
                            <strong>MILES DAVIS</strong> (center)<br>The most individual trumpet stylist in years and a great discoverer of talent.<br><br>
                            <strong>HORACE SILVER</strong> (bottom)<br>The Duke Ellington of this generation. Virtually all the compositions his groups perform are his own.
                        </p>
                    </div>
                    <div style="flex: 1;">
                       <p>When Freddie Fisher says, "I doubt if any word in the English language is more capable of saying less about as many different subjects than the word "jazz", he speaks more intelligently on the subject than many a so-called "jazz critic" has. I don't know about you, but that's my view. I take the position that the only critic of music is the musician.</p>

                        <p>Continues Freddie: "The word seems to have been originally used in referring to the peccadillos of procreation." This statement contains a great and important revelation and I would like to delve into it in more depth, by way of explanation. In a work called "Evolution of The Blues," in which I had my say, I said it this way:</p>

                        <p style="margin-bottom: 1em;">"Now, in New Orleans when the French flag was unfurled, the Crescent City was known as 'The Paris of The New World,' a city wherein right from the start there was plenty of culture music, and art.</p>
                    </div>
                </div>

                <p>"And in the evenin' when the work was done, the French let the slaves have a little fun. They blew a castoff horn and played a broken drum and let the rhythm cut loose some. And they always sang. They sang in the fields in the heat of the day. They sang in the evenin' when the day went away. They sang of work and earth and sod. In a brand new language they sang the praises of God. 'Though the church was new and the language was too the feelin' of children is always true, so the spirituals became the way of expressing the hope of a better day. 'Steal Away' could be taken differently if three or four of the children turned up missin' the very next day, and 'Swing Low, Sweet Chariot' made many a sad eye gleam when it meant that the Underground Railroad was runnin' full steam. Through spirituals the children could send messages while workin' with their shovels and hoes right under the master's nose.</p>

                <p>"Now, cities are sinful. There ain't no more to it. If you ever get a chance to move outa one, do it, 'cause when the children got to the cities they still sang the music of the church, but the words they was singin' left the church in the lurch. In the church, women are called 'Sister' and the music had no hues, but out side the church women became 'Baby' and the music became the Blues. Or, as the scholars would say: Spirituals are the music of earth and sod expressing the slaves' belief in God. Blues are the music of suffering and strife expressing the secular side of life."</p>

                <p>This is what Freddie Fisher means when he speaks of "peccadillos of procreation." The chicks involved were not interested in procreation, but sensation. No one can refute the fact that the music which had been born in church had been systematically relegated to houses of ill repute. And the word "jass" or "jazz" didn't—and still doesn't, refer to the music at all, but to the sexual activity engaged in by the girls on call. American musicians— older and newer, still have to labor under the onerous connotation of a word that is less descriptive of music than of a sewer. In every American city it's still the norm to erect expensive opera houses glorifying a European art form.</p>

                <hr style="margin: 25px 0; border: none; border-top: 1px solid #999;">

                <p>Yet, the young cats are the spiritual children of the old cats, and if the old cats don't like what the young cats do they really can blame no one but themselves, and I sincerely believe this to be true. It's comparable to the careless, immoral parents of today who do anything they care to, then refer to their children as "juvenile delinquents" when they do the things their parents do. The father is supposed to guide the child, but some of the old cats cut up pretty wild. Okay, so the only places where they could play the music was in joints where whiskey was sold by the cup, but did the old cats have to try their best to drink it all up? If a man is alotted 70 years in the Bible before he draws his last breath, how come so many older cats used to drink themselves to death? Just what is the difference between an old cat who takes a drink wherever and whenever he can grab it and the young cat with a heroin habit? Everything's faster these days, and heroin's quicker than liquor. Both seem, to me, a crime. Perhaps the difference is one of time.</p>

                <p>Still, I agree with Freddie that the average old cat is more musical and mellow than the average young fellow. At least in the old days the only experts were the musicians alone. Nowadays "critics" are crawling out of the woodwork and many of them have become widely known. And the service these "critics" have rendered to the art form they pretend to criticize is that they have cut it up more ways than two boardinghouse pies. Just what does the term "progressive" mean? Does it mean Stan Kenton playing atonally and dissonantly loud enough to draw a crowd, then, when everybody got hip to what was goin' on in his head, quittin' the scene declaring, "Jazz is dead"? But he met his Waterloo and time was his Wellington. Long live Duke Ellington!</p>

                <p>And what about the young cat who is advised by critics that he should attend schools to learn where he's at? There's an old saying: "If you don't like it, you can lump it," but to me it's downright silly of a young cat to walk past Louis' and Dizzy's and Bobby Hackett's house on his way to learn how to play the trumpet, or to pass Coleman Hawkins with his axe on his way to learn how to play sax. When it comes to this music we unfortunately call jazz, these men and others are the only schools, and students of this music who learn in any other are fools.</p>

                <p>However, blanket condemnations of "modernists" are dangerous, 'cause you might overlook the contributions of the cats who have attained high position because they have carried forward an old and honorable tradition. I refer, in the main, to Miles Davis, Horace Silver and John Coltrane. About Miles we need not waste word. He is out of Diz via Bird. His playing sometimes attains a poignancy that moves one to tears. He is the most individual trumpet stylist in years. One could not refute this if he tried. It cannot be denied.</p>

                <div style="margin: 20px 0;">
                    <img src="https://www.ubu.com/aspen/aspen1/images/jazz4.jpg" alt="Jazz illustration" style="width: 100%; display: block;">
                </div>

                <p>Less well-known is the contribution of Horace Silver, whose groups have always created a sensation and who is the Duke Ellington of this generation, since it is wellknown that virtually all the compositions his groups perform are his own. The sound Horace created with the original Jazz Messengers was so down that both Horace and Art Blakey work successfully using what is basically the same sound.</p>

                <p>About John Coltrane let me make myself clear. Like him or not, he is playing faster than most of us can hear. I have a theory, and some may call me a fool, but I think that inept and unartistic imitators trying to play like 'Trane started the whole avant-garde school.</p>

                <p>So, let's keep the best of the new ways and put it with the warmth and feeling of the old days and have a ball, 'cause I'd rather have bad music than no music at all.</p>

                <div style="margin-top: 25px; padding-top: 15px; border-top: 1px solid #666;">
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

                <div style="display: flex; gap: 20px;">
                    <div style="flex: 1;">
                        <p>Freddie Fisher and Jon Hendricks have attempted some definition of what is apparently a confusing word. Mr. Fisher tries an etymological analysis of the word "jazz" and Mr. Hendricks tries to pin things down by some history and naming of names. Here is the most concise working definition of the word "jazz" that I can come up with (it is far from the most complete):</p>

                        <p>Jazz is a method of making music. It is a method which produces a music with a characteristic highly syncopated rhythmic feeling. It usually has room for improvisation within the framework of the harmonic structure of the piece as laid down by the bass, piano, and/or guitar, which, together, provide a kind of contemporary basso-continuo foundation for the music.</p>

                        <p>While this may seem to be a broad definition, at least it excludes what is not jazz. Anything contained within the boundaries of this description is jazz of one sort or another. This definition excludes evaluations. It does not tell you whether the music is good or bad.</p>

                        <p>Dixieland and progressive jazz both fall within this definition, along with all the other myriad kinds of jazz music. Discussions of these particular musical differences are questions of style.</p>

                        <p>The characteristics of any good music fall into two general categories: those which convey emotional qualities, and those which convey a sense of form, giving the emotional content a shape to ride on and helping to make the feelings understandable to someone besides the person who is playing.</p>

                        <p>The most important thing about the emotional qualities is that they must be there. The artist must be in intimate contact with those spontaneous elements of his personality in order to give a creative and meaningful performance.</p>
                    </div>
                    <div style="width: 150px; flex-shrink: 0;">
                        <img src="https://www.ubu.com/aspen/aspen1/images/jazz5.jpg" alt="Louis Armstrong, Jack Teagarden, Barney Bigard, Dizzy Gillespie" style="width: 100%; margin-bottom: 8px;">
                        <p style="font-size: 0.7em; text-align: right; margin: 0;">
                            <strong>LOUIS ARMSTRONG</strong><br>What can you say about a man who is already a legend?<br><br>
                            <strong>JACK TEAGARDEN</strong><br>A great singer and trombonist, a very warm, personal musician.<br><br>
                            <strong>BARNEY BIGARD</strong><br>Important formative influence in the early Armstrong and Ellington bands.<br><br>
                            <strong>DIZZY GILLESPIE</strong><br>Don't let his clowning obscure his tremendous musical ability. Dizzy like a fox, they call him.
                        </p>
                    </div>
                </div>

                <div style="display: flex; gap: 20px; margin-top: 15px;">
                    <div style="flex: 1;">
                        <p>The formal elements of music are the structure through which the artist makes his feelings understandable to other people. Form is not always necessary for expression. There is a great range of human feeling that can be expressed without language or any kind of intellectual knowledge.</p>

                        <p>In the end, it is not the color of the socks that Lester Young wore at some historic record date, or the personal habits and problems of some troubled musicians, or the eccentric and sometimes anti-social behavior of one or another group of musicians, that make jazz history. Those are the things which require no expense of energy on the part of the listener to understand.</p>

                        <p>It is the artistic content of the music, which requires dedicated digging on the part of the listener, which remains to make a permanent impression on the music of the world.</p>
                    </div>
                    <div style="width: 150px; flex-shrink: 0;">
                        <img src="https://www.ubu.com/aspen/aspen1/images/jazz6.jpg" alt="Clifford Brown, Stan Getz, Duke Ellington, Bill Evans" style="width: 100%; margin-bottom: 8px;">
                        <p style="font-size: 0.7em; text-align: right; margin: 0;">
                            <strong>CLIFFORD BROWN</strong><br>Genius nipped in the bud in a car accident on the Pennsylvania Pike.<br><br>
                            <strong>STAN GETZ</strong><br>Tremendous virility and range of expression. One of the Jazz Greats.<br><br>
                            <strong>DUKE ELLINGTON</strong><br>Not only a great composer, but one of the great leaders of men.<br><br>
                            <strong>BILL EVANS</strong><br>He should be the direction pointer for jazz—the avant-garde should be going ahead from here.
                        </p>
                    </div>
                </div>

                <div style="margin-top: 25px; padding-top: 15px; border-top: 1px solid #666;">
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
            panelSize: { width: 420, height: 480 },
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
            panelSize: { width: 420, height: 480 },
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
            panelSize: { width: 560, height: 780 },
            content: `<div class="panel-text">
                <h2>Ski-Roaming, Lift-Shunning, Mountain-Touring</h2>
                <p class="byline">by Denis Higgins and John Henry Auran</p>
                <p class="byline"><em>Originally a 12-page booklet with color photographs</em></p>

                <p>Cross-country skiing is "like hiking, only with skis on," appealing to those seeking solitude in unpeopled mountain terrain rather than crowded ski slopes. The authors trace skiing's history in Aspen, noting that "a man skied the 70 miles from Aspen to Leadville in one day" during the 1880s—a record that long persisted.</p>

                <p>Modern variations include helicopter access and snowcat transport, though purists prefer the slower approach of trekking in under their own power.</p>

                <p>The authors categorize non-lift skiers into five types: competitive racers, philosophical tourers who deeply connect with landscapes, powder enthusiasts seeking untouched snow, dedicated ski-nuts combining all elements, and casual participants who provide comic relief while genuinely loving the experience most of all.</p>

                <p>Specific locations mentioned include Montezuma Basin, Pearl Basin, Taylor Pass, and Independence Pass. The article emphasizes that cross-country skiing demands simple, lightweight equipment and matters little regarding fashion.</p>

                <p>The final passage captures the exhilaration of off-trail deep-powder skiing accessed via snowcat, describing it as "the nearest thing to flying" once skiers master the technique.</p>
            </div>`,
            size: 'large'
        }
    ],
    '1-5': [
        {
            id: 'sanctuary',
            name: 'A Sanctuary',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 560, height: 780 },
            content: `<div class="panel-text">
                <h2>A Sanctuary for Deer, Peacocks, and People</h2>
                <p class="byline">by Peggy Clifford</p>

                <p>A profile of the Benedict House at Stillwater Ranch, the innovative home of architect Fredric Benedict and his family. The house exemplifies sustainable design principles and integration with the natural landscape.</p>

                <p>The Benedict residence showcases several groundbreaking architectural elements. Most notably, it features a living sod roof that extends the natural ground cover—as one visitor discovered when "an elk grazing peacefully on the sod roof" demonstrated its effectiveness. The structure uses native materials: Engleman spruce timber, granite from the excavation site, and reclaimed bricks.</p>

                <p>Water features include a cascading waterfall from the roof into a stone-ringed pool, with water flowing in a channel around the house for cooling and irrigation. The home incorporates a two-story conservatory housing over 50 varieties of tropical flowers, positioned partially underground to capture winter sun heat.</p>

                <p>Benedict, who studied under Frank Lloyd Wright, believes that "good architecture can only complement nature and need not destroy it." His approach to Aspen's development emphasizes cluster planning to preserve meadowlands.</p>

                <p>The Benedict family—Fredric, Fabienne (daughter of Dadaist poet Mina Loy), and four children—maintain a self-sustained lifestyle. The article concludes with detailed recipes for a French pot-au-feu meal.</p>
            </div>`,
            size: 'large'
        }
    ],
    '1-6': [
        {
            id: 'ptarmigan',
            name: 'Hide-and-Seek Bird',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 560, height: 780 },
            content: `<div class="panel-text">
                <h2>The Hide-and-Seek Bird of the Timberline</h2>
                <p class="byline">by Timothy Thomas and Tony Gauba</p>

                <p>A naturalist study of the white-tailed ptarmigan, a remarkable alpine grouse inhabiting Rocky Mountain peaks from New Mexico to Alaska. This bird represents nature's masterclass in survival through adaptation.</p>

                <p>The ptarmigan demonstrates extraordinary camouflage abilities, shifting from pure white winter plumage to mottled brown-and-white summer coloring that renders it nearly invisible. As the authors note, "One naturalist spent nine seasons searching for a nesting hen and never saw one."</p>

                <p>Standing roughly 12-13 inches long, this species possesses distinctive feathered legs extending to its claws—an adaptation providing snowshoe-like functionality across powdery snow.</p>

                <p>The bird exhibits a "dual personality" tied to its protective coloration. When camouflaged, it remains remarkably tame; when vulnerable, it becomes skittish. Its hunting strategy involves remaining motionless until danger approaches, then advancing at minimal pace (sometimes just three steps per minute).</p>

                <p>Inhabiting terrain up to 14,000 feet, ptarmigans survive on sparse vegetation: grass seeds, insects, berries, willow buds, and lichen. They nest in shallow ground depressions, with determined hens incubating eggs through severe weather.</p>

                <p>The article concludes with a folk belief: Aspenites traditionally interpreted early white plumage molting as an indicator of harsh winters ahead.</p>
            </div>`,
            size: 'large'
        }
    ],
    '1-7': [
        {
            id: 'configurations-intro',
            name: 'Introduction',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 540, height: 480 },
            content: `<div class="panel-text">
                <h2>Configurations of the New World</h2>
                <p class="byline">13 excerpts from the 15th International Design Conference in Aspen</p>
                <p>The 1965 conference investigated contradictions in the modern world, examining the tension between reality and fantasy, technique and content, and visual awareness versus man-made ugliness.</p>
                <p>Featured speakers include Philip M. Hauser, Robert Theobald, Rev. William F. Lynch, Konrad Wachsmann, James W. Rouse, Jan C. Rowan, Stewart L. Udall, Arthur Drexler, Peter Blake, David Finn, Philip Rosenthal, George Nelson, and Martin Wohl.</p>
                <p><em>Open individual excerpts below to read each contribution.</em></p>
            </div>`,
            size: 'medium'
        },
        {
            id: 'configurations-hauser',
            name: 'Philip M. Hauser',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 380 },
            content: `<div class="panel-text">
                <h3>Philip M. Hauser</h3>
                <p class="byline">Sociology, University of Chicago — "Implications of Population Changes"</p>
                <p>Discussed humanity's transition from small to mass society. "The problems of physical structure, of personal behavior...all may be observed as frictions" in this transformation.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'configurations-theobald',
            name: 'Robert Theobald',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 380 },
            content: `<div class="panel-text">
                <h3>Robert G.W. Theobald</h3>
                <p class="byline">British Socio-Economist — "New Technologies and Institutional Change"</p>
                <p>Envisioned technology liberating individuals from toil, enabling people to pursue meaningful work rather than survival labor.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'configurations-lynch',
            name: 'Rev. William F. Lynch',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 380 },
            content: `<div class="panel-text">
                <h3>Rev. William F. Lynch, S.J.</h3>
                <p class="byline">Theologian, St. Peter's College — "The Human Imagination in the New Age"</p>
                <p>Warned against sacrificing human-scale details to massive cultural enterprises, advocating preservation of smaller diversifying elements within larger systems.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'configurations-wachsmann',
            name: 'Konrad Wachsmann',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 380 },
            content: `<div class="panel-text">
                <h3>Konrad Wachsmann</h3>
                <p class="byline">Architect-Planner, USC — "To Build Is Everything or Nothing Is Built"</p>
                <p>Emphasized that "the difference between the good and the bad is quite along the razor's edge" requiring collective effort and attention to detail.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'configurations-rouse',
            name: 'James W. Rouse',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 380 },
            content: `<div class="panel-text">
                <h3>James W. Rouse</h3>
                <p class="byline">Community Research & Development — "Columbia—A Garden to Grow People"</p>
                <p>Detailed plans for a comprehensive 110,000-person city designed with input from behavioral scientists, respecting nature and human needs.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'configurations-rowan',
            name: 'Jan C. Rowan',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 380 },
            content: `<div class="panel-text">
                <h3>Jan C. Rowan</h3>
                <p class="byline">Architect, Progressive Architecture — "The Victory of Technique over Content"</p>
                <p>Critiqued the 1964-65 New York World's Fair as exemplifying a civilization creating "ugly, inconvenient, depressing environment" lacking substance.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'configurations-udall',
            name: 'Stewart L. Udall',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 380 },
            content: `<div class="panel-text">
                <h3>Stewart L. Udall</h3>
                <p class="byline">Secretary of the Interior — "The New Conservation Can Succeed"</p>
                <p>Advocated integrating natural beauty with human design: "in a world as complex...as ugly...we need all of the beauty and balance...we can get."</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'configurations-drexler',
            name: 'Arthur Drexler',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 380 },
            content: `<div class="panel-text">
                <h3>Arthur Drexler</h3>
                <p class="byline">MoMA Architecture Director — "The New Scale"</p>
                <p>Brief philosophical statement: "Dreams are the true end of man...we externalize the dream."</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'configurations-blake',
            name: 'Peter Blake',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 380 },
            content: `<div class="panel-text">
                <h3>Peter Blake</h3>
                <p class="byline">Architect, Architectural Forum — "Lausanne 1964 Exposition"</p>
                <p>Proposed treating cities as unified organisms rather than disconnected buildings, citing examples like Venice and Tokyo.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'configurations-finn',
            name: 'David Finn',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 380 },
            content: `<div class="panel-text">
                <h3>David Finn</h3>
                <p class="byline">Ruder & Finn Public Relations — "The New Motivations of Leadership"</p>
                <p>Explored how successful businessmen increasingly seek meaning beyond profit, valuing cultural contribution and legacy.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'configurations-rosenthal',
            name: 'Philip Rosenthal',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 380 },
            content: `<div class="panel-text">
                <h3>Philip Rosenthal</h3>
                <p class="byline">Rosenthal China Corporation — "Ethics and Power in Design"</p>
                <p>Advocated developing "a new type of snobbery" where industrial leaders achieve status through advancing beauty and fitness.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'configurations-nelson',
            name: 'George Nelson',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 380 },
            content: `<div class="panel-text">
                <h3>George Nelson</h3>
                <p class="byline">Architect, Conference Chairman — "U.S. — Us"</p>
                <p>Presented a film excerpt declaring junk "the symbol of the dying years" representing civilization's ultimate landscape.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'configurations-wohl',
            name: 'Martin Wohl',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 380 },
            content: `<div class="panel-text">
                <h3>Martin Wohl</h3>
                <p class="byline">Harvard Transport Research Program — "Urban Transportation in Perspective"</p>
                <p>Argued the automobile would remain superior to fixed-rail systems for American mobility and flexibility needs.</p>
            </div>`,
            size: 'small'
        }
    ],
    '1-8': [
        {
            id: 'letter-phyllis',
            name: 'Letter from Phyllis',
            type: 'text',
            extension: 'txt',
            panelType: 'letterprint-panel',
            panelSize: { width: 520, height: 700 },
            content: `<div class="letterprint-panel">
                <div class="panel-content">
                    <header class="letterprint-letterhead">
                        <div class="letterprint-title-block">
                            <h1 class="letterprint-title">A Letter from the Publisher</h1>
                            <p class="letterprint-byline">by <span class="autor">Phyllis Johnson</span></p>
                        </div>
                    </header>
                    <article class="letterprint-body">
                        <p>Dear Reader,</p>
                        <p>ASPEN is "the Magazine in a Box," drawing from the original meaning of "magazine" as a storehouse or cache of items.</p>
                        <p>The box format liberates the publication from traditional stapled pages, allowing inclusion of diverse objects to complement articles. While this first issue uses a dignified format, future editions might feature illuminated manuscripts, Japanese scrolls, varied sizes and colors, or even items like "blueprints, a bit of rock, wildflower seeds, tea samples."</p>
                        <p>This is "the first three-dimensional magazine," with advertisers participating by contributing samples, swatches, or actual products such as ski lipstick, salt spoons, and perfume.</p>
                        <p>Content coverage spans nature, sports, and "the more esoteric subjects of art, humanistic studies, design, underground movies, music (always with a record), poetry, dance, architecture, gourmet dining."</p>
                        <p>Aspen, Colorado embodies a "well-rounded, eclectic life of visual, physical and mental splendor" that the magazine celebrates.</p>
                        <div class="letterprint-signature">Phyllis Johnson<br>Publisher, ASPEN Magazine</div>
                    </article>
                    <footer class="letterprint-colophon">
                        <strong>ASPEN No. 1</strong>
                        <p>The Black Box Issue • 1965</p>
                    </footer>
                </div>
            </div>`,
            size: 'medium'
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
            name: 'Scriabin Essay',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 560, height: 780 },
            content: `<div class="panel-text">
                <h2>Scriabin: Again and Again</h2>
                <p class="byline">by Faubion Bowers</p>

                <p>Alexander Scriabin (1871-1915) was a Russian composer who lived in relative obscurity but made groundbreaking contributions to music. He introduced eroticism into classical composition, pioneered left-hand piano works, and explored synesthetic concepts linking music with color and light.</p>

                <p>Scriabin created music incorporating "fire," "color," and "light" imagery, experimenting with modernistic harmonies that predated Schoenberg. His pieces carried titles like "Desire" and "Danced Caress," imbued with mystical and philosophical dimensions. Where other composers sought to represent the external world, Scriabin turned inward, mapping the landscape of consciousness itself.</p>

                <p>He maintained friendships with major figures including Rachmaninoff and Koussevitsky. Despite his elegant, polite demeanor, Scriabin was intensely ambitious about artistic matters. He dreamed of a Mysterium—a multimedia work combining music, poetry, dance, light, and scent that would transform human consciousness and herald a new age.</p>

                <p>Initially condemned as an "enemy of socialism" in Soviet Russia, Scriabin was eventually rehabilitated. His emphasis on the mystical and transcendent made him suspect to materialist ideologues, yet his technical innovations could not be ignored. By the mid-1960s, performers like Horowitz and Richter were championing his work, marking a significant cultural revival.</p>

                <p>Bowers argues that Scriabin's time has finally come—that the counterculture's interest in consciousness expansion, synesthesia, and multimedia experience makes this forgotten composer suddenly relevant again.</p>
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
            panelSize: { width: 460, height: 560 },
            content: `<div class="audio-panel">
                <div class="audio-body">
                    <section class="audio-artist-section">
                        <div class="artist-header">
                            <div class="album-art-container">
                                <img src="https://ubu.com/aspen/aspen2/images/index2illo1.gif" alt="Vinyl Record" class="audio-album-art">
                                <div class="audio-vinyl-deco"></div>
                            </div>
                            <div class="artist-info">
                                <h2 class="artist-name">Daniel Kunin</h2>
                                <p class="album-title">performs <strong>Works by Alexander Scriabin</strong></p>
                                <p class="album-credits">8" 33⅓ rpm Stereophonic Flexi-Disc<br>Recorded March 23, 1966 at Steinway Hall</p>
                            </div>
                        </div>
                        <div class="track-list">
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title">Introduction (narration by Faubion Bowers)</span>
                                    <span class="track-subtitle">0:54</span>
                                </div>
                            </div>
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title">Prelude E Major, Op. 11, No. 9</span>
                                    <span class="track-subtitle">1:32</span>
                                </div>
                            </div>
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title">Prelude G♭ Major, Op. 11, No. 13</span>
                                    <span class="track-subtitle">1:10</span>
                                </div>
                            </div>
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title">Prelude D♭ Major, Op. 11, No. 15</span>
                                    <span class="track-subtitle">1:37</span>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>`,
            size: 'medium'
        },
        {
            id: 'scriabin-recording-side-b',
            name: 'Side B: Tenth Sonata',
            type: 'text',
            extension: 'txt',
            panelType: 'audio-panel',
            panelSize: { width: 460, height: 480 },
            content: `<div class="audio-panel">
                <div class="audio-body">
                    <section class="audio-artist-section">
                        <div class="artist-header">
                            <div class="album-art-container">
                                <img src="https://ubu.com/aspen/aspen2/images/index2illo1.gif" alt="Vinyl Record" class="audio-album-art">
                                <div class="audio-vinyl-deco"></div>
                            </div>
                            <div class="artist-info">
                                <h2 class="artist-name">Daniel Kunin</h2>
                                <p class="album-title">performs <strong>Works by Alexander Scriabin</strong></p>
                                <p class="album-credits">Recorded March 23, 1966 at Steinway Hall</p>
                            </div>
                        </div>
                        <div class="track-list">
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title">Introduction (narration by Faubion Bowers)</span>
                                    <span class="track-subtitle">1:00</span>
                                </div>
                            </div>
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title"><strong>Tenth Sonata, Op. 70</strong></span>
                                    <span class="track-subtitle">12:35</span>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>`,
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
            content: `<div class="panel-text small" style="display: flex; gap: 24px; align-items: flex-start;">
                <img src="https://ubu.com/aspen/aspen3/images/index3illo1.gif" alt="Aspen Issue 3 Box" style="width: 160px; height: auto; flex-shrink: 0;">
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
            panelSize: { width: 530, height: 650 },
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
            id: 'bandstand-page-2',
            name: 'Page 2',
            type: 'text',
            extension: 'txt',
            panelType: 'letterprint-panel',
            panelSize: { width: 530, height: 650 },
            content: `<div class="letterprint-panel">
                <div class="panel-content">
                    <div class="letterhead-tagline">Sheet 2 of 4</div>

                    <article class="letterprint-body">
                    <p> The dead way of doing it, it, the word it, no talking, titillation, but no coming across. And William B. Williams knows coloured music. The only poetry of the last 20 years was and is in the music on the radio. The colleges have to be destroyed. They're dangerous. Music appreciation courses. Metaphysical poetry. Theology. Playboy jazz polls. Tests. Papers. Psychological tests. Doctors trying to "cure" the freaks while they gulp pills. Rushing with the music. It's the music that kept us all intact. It's the music that kept us from going crazy. Folk music. That's music on the radio. You should have two radios. In case one gets broken. Live music is bad these days because records are better. Life in a speaker. </p>

                    <p>Rock-and-roll gobbled up all influences. Better blues musicians than the folk blues people. Better electronic music than the electronic people (i.e. England's the Who; N.Y. 's Velvet Underground.) Classical music's so simple. Really, anyone can write it. Anyone. It's a phase like teething. If you tie a contact mike to a new-born baby and spin it by the umbilical cord, think of the sound. The freaks are winning, there's no doubt about it, everyone better empty their pockets.</p>

                    <p>In the fifties there was the four chord school, C, Am, F, G. If you knew these you could play 400 songs and the top 20 - "Blanche, " "Why Don't You Write Me, " "In the Still of the Night. " Elvis was three chords, E, A, B. 7 billion groups, the music was inescapable, it sank into everyone's blood and Fender was the guitar. Then for awhile bullshit music. Pat Boone. Pat Boone imitating, covering every Fats Domino and Little Richard Record, putting down the freaks. White bucks and Columbia Teachers College ("I'd rather see my children dead than live under communism"). Balding Pat.</p>

                        <div class="letterprint-divider line"> </div>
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
            id: 'bandstand-page-3',
            name: 'Page 3',
            type: 'text',
            extension: 'txt',
            panelType: 'letterprint-panel',
            panelSize: { width: 530, height: 650 },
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

                        הייתי פה

                        <div class="letterprint-divider ornament">★ ★ ★</div>

                        <p>The glops don't understand any of this. The glops are the people who run things. The professors and the critics and the people who give out awards. They don't understand that something important is happening. They can't hear it. Their ears are full of their own importance.</p>

                        <p>Pat Boone is a criminal. He took "Tutti Frutti" and made it safe for white people. He took the soul out of it and left nothing. That's what happens when the glops get hold of something real. They bleach it. They neuter it. They kill it.</p>
                    </article>

                    <div class="letterprint-page-number">— 3 —</div>
                </div>
            </div>`,
            size: 'medium'
        },
        {
            id: 'bandstand-page-4',
            name: 'Page 4',
            type: 'text',
            extension: 'txt',
            panelType: 'letterprint-panel',
            panelSize: { width: 480, height: 600 },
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
            id: 'bandstand-image-1',
            name: 'Bandstand Image 1',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/bandstand1.gif',
            // caption: 'The View from the Bandstand - Image 1',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 320, height: 400 }
        },
        {
            id: 'bandstand-image-2',
            name: 'Bandstand Image 2',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/bandstand2.gif',
            // caption: 'The View from the Bandstand - Image 2',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 320, height: 400 }
        },
        {
            id: 'bandstand-image-3',
            name: 'Bandstand Image 3',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/bandstand3.gif',
            // caption: 'The View from the Bandstand - Image 3',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 320, height: 400 }
        },
        {
            id: 'bandstand-image-4',
            name: 'Bandstand Image 4',
            type: 'image',
            extension: 'jpg',
            url: 'https://ubu.com/aspen/aspen3/images/bandstand4.jpg',
            // caption: 'The View from the Bandstand - Image 4',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 320, height: 400 }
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
            panelSize: { width: 530, height: 650 },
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
            id: 'critics-desk-page-2',
            name: 'Page 2',
            type: 'text',
            extension: 'txt',
            panelType: 'letterprint-panel',
            panelSize: { width: 530, height: 650 },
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
            id: 'critics-desk-page-3',
            name: 'Page 3',
            type: 'text',
            extension: 'txt',
            panelType: 'letterprint-panel',
            panelSize: { width: 530, height: 650 },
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
            id: 'critics-desk-image-1',
            name: 'Critics Desk Image 1',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/criticsDesk1.gif',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 320, height: 400 }
        },
        {
            id: 'critics-desk-image-2',
            name: 'Critics Desk Image 2',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/criticsDesk2.gif',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 320, height: 400 }
        },
        {
            id: 'critics-desk-image-3',
            name: 'Critics Desk Image 3',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/criticsDesk3.gif',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 320, height: 400 }
        },
        {
            id: 'critics-desk-image-4',
            name: 'Critics Desk Image 4',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/criticsDesk4.gif',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 320, height: 400 }
        }
    ],
    '3-5': [
        {
            id: 'dance-floor-page-1',
            name: 'Page 1',
            type: 'text',
            extension: 'txt',
            panelType: 'letterprint-panel',
            panelSize: { width: 530, height: 650 },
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
            id: 'dance-floor-page-2',
            name: 'Page 2',
            type: 'text',
            extension: 'txt',
            panelType: 'letterprint-panel',
            panelSize: { width: 530, height: 650 },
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
            id: 'dance-floor-page-3',
            name: 'Page 3',
            type: 'text',
            extension: 'txt',
            panelType: 'letterprint-panel',
            panelSize: { width: 530, height: 650 },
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
            id: 'dance-floor-image-1',
            name: 'Dance Floor Image 1',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/danceFloor1.gif',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 320, height: 400 }
        },
        {
            id: 'dance-floor-image-2',
            name: 'Dance Floor Image 2',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/danceFloor2.gif',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 320, height: 400 }
        },
        {
            id: 'dance-floor-image-3',
            name: 'Dance Floor Image 3',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/danceFloor3.gif',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 320, height: 400 }
        },
        {
            id: 'dance-floor-image-4',
            name: 'Dance Floor Image 4',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/danceFloor4.gif',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 320, height: 400 }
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
            panelSize: { width: 520, height: 400 },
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
            name: 'Powers Collection',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 500, height: 400 },
            content: `<div class="panel-text">
                <h2>Twelve Paintings from the Powers' Collection</h2>
                <p class="byline">Annotated by Thomas Powers</p>
                <p>Twelve cards reproducing artworks in the collection of Thomas Powers, annotated with comments by the artists and the collector.</p>
                <p>This collection represents the cutting edge of 1960s art: Pop Art, Op Art, Abstract Expressionism, and Minimalism all represented through high-quality reproductions.</p>
                <p><em>Open the individual cards below to view each artwork.</em></p>
            </div>`,
            size: 'medium'
        },
        {
            id: 'powers-rosenquist',
            name: '1. James Rosenquist - Lanai',
            type: 'image',
            extension: 'jpg',
            url: 'https://ubu.com/aspen/aspen3/images/powersRosenquist.jpg',
            panelSize: { width: 400, height: 580 },
            content: `<div class="panel-text small">
                <h3>James Rosenquist</h3>
                <p><strong>Lanai</strong></p>
                <p>An 18' × 5' painting featuring peaches, a spoon, an upside-down car, wallpaper, a nude figure, and a pencil. Rosenquist discusses using objects to explore space and color rather than create representational imagery. The work invites viewer participation through layers of personal interpretation, contrasting warm peaches with cold, metallic figures.</p>
            </div>`
        },
        {
            id: 'powers-riley',
            name: '2. Bridget Riley - Intake',
            type: 'image',
            extension: 'jpg',
            url: 'https://ubu.com/aspen/aspen3/images/powersRiley.gif',
            panelSize: { width: 400, height: 580 },
            content: `<div class="panel-text small">
                <h3>Bridget Riley</h3>
                <p><strong>Intake</strong></p>
                <p>A black and white optical art piece employing geometric lines to create visual movement. Riley creates effects through eye parallax and retinal stimulation. The large-scale work remains visually engaging on a wall, with constant motion that fascinates rather than disorients viewers.</p>
            </div>`
        },
        {
            id: 'powers-laing',
            name: '3. Gerald Laing - AA-D',
            type: 'image',
            extension: 'jpg',
            url: 'https://ubu.com/aspen/aspen3/images/powersLaing.jpg',
            panelSize: { width: 400, height: 580 },
            content: `<div class="panel-text small">
                <h3>Gerald Laing</h3>
                <p><strong>AA-D</strong></p>
                <p>A formal figurative painting of a drag racing car, created 1962-65 and inspired by Renaissance painter Paolo Uccello. Laing hand-draws Benday dots in varying sizes to convey speed and action. The work reflects European fascination with American popular culture and mechanical imagery.</p>
            </div>`
        },
        {
            id: 'powers-lichtenstein',
            name: '4. Roy Lichtenstein - Varoom',
            type: 'image',
            extension: 'jpg',
            url: 'https://ubu.com/aspen/aspen3/images/powersLichtenstein.gif',
            panelSize: { width: 400, height: 580 },
            content: `<div class="panel-text small">
                <h3>Roy Lichtenstein</h3>
                <p><strong>Varoom</strong></p>
                <p>A composition using uniform Benday dots as static background against explosive action created through radiating straight lines, curved forms, and the word "Varoom!" Lichtenstein contrasts the static dotted background with dynamic central imagery to produce visual impact and sense of sudden violence.</p>
            </div>`
        },
        {
            id: 'powers-noland',
            name: '5. Kenneth Noland - Mach II',
            type: 'image',
            extension: 'jpg',
            url: 'https://ubu.com/aspen/aspen3/images/powersNoland.jpg',
            panelSize: { width: 400, height: 580 },
            content: `<div class="panel-text small">
                <h3>Kenneth Noland</h3>
                <p><strong>Mach II</strong></p>
                <p>A monumental triangle-shaped canvas (17' × 9') emphasizing color and form relationships. Noland, a colorist associated with Morris Louis, creates exciting arrangements through color tone, shade, and quantity variations.</p>
            </div>`
        },
        {
            id: 'powers-warhol',
            name: '6. Andy Warhol - 200 Campbell Soup Cans',
            type: 'image',
            extension: 'jpg',
            url: 'https://ubu.com/aspen/aspen3/images/powersWarhol.gif',
            panelSize: { width: 400, height: 600 },
            content: `<div class="panel-text small">
                <h3>Andy Warhol</h3>
                <p><strong>200 Campbell Soup Cans</strong></p>
                <p>A 100" × 72" work featuring repeated Campbell Soup can imagery. Warhol discusses automation and avoiding problem-solving. The work's rhythmic repetition creates continuity impossible at smaller scales, functioning as modern landscape painting with contemporary subject matter.</p>
            </div>`
        },
        {
            id: 'powers-oldenburg',
            name: '7. Claes Oldenburg - Ghost Telephone',
            type: 'image',
            extension: 'jpg',
            url: 'https://ubu.com/aspen/aspen3/images/powersOldenburg.jpg',
            panelSize: { width: 400, height: 600 },
            content: `<div class="panel-text small">
                <h3>Claes Oldenburg</h3>
                <p><strong>Ghost Telephone</strong></p>
                <p>Canvas sketch of a white telephone, created as preliminary work for a vinyl sculpture. Oldenburg describes "ghost" objects as representing invisible labor behind manufactured goods. The worn white form carries nostalgic qualities and suggests societal obsolescence while maintaining sculptural plasticity and abstract qualities.</p>
            </div>`
        },
        {
            id: 'powers-poons',
            name: '8. Larry Poons - Reuben',
            type: 'image',
            extension: 'jpg',
            url: 'https://ubu.com/aspen/aspen3/images/powersPoons.gif',
            panelSize: { width: 400, height: 620 },
            content: `<div class="panel-text small">
                <h3>Larry Poons</h3>
                <p><strong>Reuben (As the Mississippi Flows Down to the Sea)</strong></p>
                <p>A monumental optical painting (13' × 8') featuring numbered ellipses and ovals on colored backgrounds. The work employed detailed graph-paper planning and involved two months of rearrangement. Visual movement results from background-to-oval color relationships and irregular patterning that prevents simultaneous perception.</p>
            </div>`
        },
        {
            id: 'powers-johns',
            name: '9. Jasper Johns - Black Map',
            type: 'image',
            extension: 'jpg',
            url: 'https://ubu.com/aspen/aspen3/images/powers09.jpg',
            panelSize: { width: 400, height: 600 },
            content: `<div class="panel-text small">
                <h3>Jasper Johns</h3>
                <p><strong>Black Map</strong></p>
                <p>A 44" × 70" charcoal map with southeastern states rendered in black oil. Johns varies lettering styles and includes a faint hand form in the western section. The work displays Oriental aesthetic sensibilities through graduated black shades reminiscent of traditional Chinese and Japanese ink techniques.</p>
            </div>`
        },
        {
            id: 'powers-dekooning',
            name: '10. Willem de Kooning - Woman',
            type: 'image',
            extension: 'jpg',
            url: 'https://ubu.com/aspen/aspen3/images/powersDekooning.jpg',
            panelSize: { width: 400, height: 620 },
            content: `<div class="panel-text small">
                <h3>Willem de Kooning</h3>
                <p><strong>Woman</strong></p>
                <p>A work reflecting de Kooning's multi-year exploration of female imagery through sensuous abstraction. Created on newspaper, the painting incorporates visible text including headlines alongside civil rights coverage, merchandise pricing, and births/deaths columns, suggesting violence, commerce, and mortality.</p>
            </div>`
        },
        {
            id: 'powers-hinman',
            name: '11. Charles Hinman - Vertical Waves',
            type: 'image',
            extension: 'jpg',
            url: 'https://ubu.com/aspen/aspen3/images/powersHinman.jpg',
            panelSize: { width: 400, height: 620 },
            content: `<div class="panel-text small">
                <h3>Charles Hinman</h3>
                <p><strong>Vertical Waves</strong></p>
                <p>A shaped canvas approximately 7 feet tall with an angular hinged section. Hinman combines two color systems—acidic green/violet/red on one side, stable red/yellow/blue on the other. The work relates to colorist traditions while exploring three-dimensional painted sculpture emphasizing shifting spatial perception.</p>
            </div>`
        },
        {
            id: 'powers-trova',
            name: '12. Ernest Trova - Wheel Men',
            type: 'image',
            extension: 'jpg',
            url: 'https://ubu.com/aspen/aspen3/images/powersTrova.jpg',
            panelSize: { width: 400, height: 620 },
            content: `<div class="panel-text small">
                <h3>Ernest Trova</h3>
                <p><strong>Wheel Men</strong></p>
                <p>Polished, faceless figures integrated with mechanical wheel forms, reflecting technological age aesthetics. Trova's smooth, streamlined figures contrast with earlier sculptural traditions. Reflecting surfaces incorporate environmental context and viewers into the composition, creating psychological associations between human anatomy and mechanical extensions.</p>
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
            name: 'Medium Is Massage',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 460, height: 280 },
            content: `<div class="panel-text small">
                <p><strong>The Medium Is the Massage.</strong> Poster-sized mosaic (36 by 24 inches) from McLuhan and Quentin Fiore's work of the same title. A visual exploration of media theory concepts, examining how communication mediums shape human experience and perception.</p>
            </div>`,
            size: 'small'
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
                                panelSize: { width: 420, height: 480 },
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
            id: 'braille-trail',
            name: 'Braille Trail',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 540, height: 580 },
            content: `<div class="panel-text">
                <h2>The Braille Trail</h2>
                <p class="byline">by Bob Lewis and Alfred Etter</p>
                <p>This document describes an experimental nature trail built in Aspen, Colorado at 10,400 feet elevation. The Roaring Fork Braille Trail was created to enable blind and sighted visitors alike to experience nature through touch, smell, and hearing.</p>
                <h3>Features:</h3>
                <p>• 23 stations with detailed descriptions in both Braille and print</p>
                <p>• Guiding wires for safe navigation</p>
                <p>• Diverse environments: spruce-fir forest, glacial moraine, alpine meadow, bog, and stream edge</p>
                <p>The trail teaches visitors to "sense the variety of nature" through direct tactile experience—feeling tree bark and moss, listening to the Roaring Fork River, smelling balsam aroma.</p>
            </div>`,
            size: 'medium'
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
            id: 'drawings',
            name: 'Drawings',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 220 },
            content: `<div class="panel-text small">
                <p><strong>Drawings for The Maze.</strong> Eight model descriptions by Tony Smith, detailing the components of his sculptural maze work.</p>
            </div>`,
            size: 'small'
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

<!-- LOGO STACK -->
<div class="form-title-block">
<div class="form-logo-stack">ASPEN<br>SPEN<br>PEN<br>EN<br>N</div>
<div class="form-title">ORDER FORM</div>
</div>

<!-- RATES SECTION -->
<div class="form-rates-section">
<div class="form-rates-label">U.S. Subscription rates:</div>
<div class="form-rates-grid">
<div class="form-rate-row">
<span>1 year</span>
<span>$12.95</span>
</div>
<div class="form-rate-row">
<span>2 years</span>
<span>$23.95</span>
</div>
</div>
</div>

<div class="form-note-row">
<span>Canadian and foreign orders<br><span class="form-note-sub">(Payable in U.S. funds)</span></span>
<span>Add $2 to above</span>
</div>

<p class="form-info-text">Single copies and back issues are $4 each. All back issues are out of print, except for Issue 2 and 3.</p>

<!-- SUBSCRIPTION DURATION -->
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

<!-- FORM ACTIONS -->
<div class="form-actions">
<button type="button" class="form-btn form-btn-clear">Clear</button>
<button type="button" class="form-btn primary form-btn-save">Save</button>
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
                                panelSize: { width: 400, height: 520 },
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
            panelStyle: { border: '3px dashed #1a1a1a' },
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
            type: 'text',
            extension: 'txt',
            panelSize: { width: 440, height: 240 },
            content: `<div class="panel-text small">
                <p><strong>British Knickers.</strong> A sewing pattern created by fashion designer Ossie Clark. This functional artwork allows readers to create their own British-style undergarments.</p>
            </div>`,
            size: 'small'
        }
    ],
    '7-4': [
        {
            id: 'gay-atomic-coloring',
            name: 'Gay Atomic Coloring Book',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 460, height: 280 },
            content: `<div class="panel-text small">
                <p><strong>The Gay Atomic Coloring Book.</strong> Illustrated work featuring drawings by Eduardo Paolozzi. A playful yet critical engagement with nuclear age imagery and pop culture iconography.</p>
            </div>`,
            size: 'small'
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
            name: 'Thunderbolt Pagoda',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 280 },
            content: `<div class="panel-text small">
                <p><strong>From The Invasion of Thunderbolt Pagoda.</strong> Color photographs by Ira Cohen and Bill Devore documenting psychedelic visual material. These mylar-warped images create hallucinatory portraits.</p>
            </div>`,
            size: 'small'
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


// Issue descriptions - shown in collapsible panel when opening each issue
const issueDescriptions = {
    1: {
        label: 'Issue 1',
        title: 'The Ski/Culture Issue',
        date: '1965',
        description: 'Nine unnumbered items, including advertisements folder. Designed by George Lois, Tom Courtos, and Ralph Tuzzo. Published 1965 by Roaring Fork Press, NYC. A black hinged box (9-1/2 by 12-1/2 by 3/4 inches) containing diverse topics—from jazz perspectives and winter sports to wildlife and design.'
    },
    2: {
        label: 'Issue 2',
        title: 'The White Box',
        date: '1966',
        description: 'Seven unnumbered items; no advertisements. Designed by Frank Kirk, with Tony Angotti. Published 1966 by Roaring Fork Press, NYC. A white hinged box containing essays on Scriabin, phonograph recordings, articles about skiing and mountain life, and excerpts from the Aspen Film Conference.'
    },
    3: {
        label: 'Issue 3',
        title: 'The Pop Art Issue',
        date: 'December 1966',
        description: 'Eleven items, all but two of them numbered (items 9 and 10 unnumbered in the original), plus loose advertisements. Designed by Andy Warhol and David Dalton. Published December 1966 by Roaring Fork Press, NYC.'
    },
    4: {
        label: 'Issue 4',
        title: 'The McLuhan Issue',
        date: 'Spring 1967',
        description: 'Nine numbered components. Designed by Quentin Fiore. A hinged box illustrated with circuit board imagery, centering on Marshall McLuhan\'s media theory: "All media work us over completely."'
    },
    5: {
        label: 'Issue 5+6',
        title: 'The Minimalism Issue',
        date: 'Fall-Winter 1967',
        description: 'Twenty-eight numbered items. Edited and designed by Brian O\'Doherty. A two-piece white box (8-1/4 by 8-1/4 by 2-1/8 inches) containing essays, recordings, cardboard models, and a super-8 film reel.'
    },
    6: {
        label: 'Issue 6A',
        title: 'The Performance Art Issue',
        date: 'Winter 1968-69',
        description: 'Fifteen items; no advertisements. Edited by Jon Hendricks. Focused on performance art with contributions documenting experimental performances at the Judson Gallery, October 1967.'
    },
    7: {
        label: 'Issue 7',
        title: 'The British Issue',
        date: 'Spring-Summer 1970',
        description: 'Fourteen numbered items. Edited by Mario Amaya, designed by John Kosh. Box designed by Richard Smith. British-focused edition including sewing patterns, essays, a coloring book, vinyl recordings, and works by John Lennon, Yoko Ono, and David Hockney.'
    },
    8: {
        label: 'Issue 8',
        title: 'The Fluxus Issue',
        date: 'Fall-Winter 1970-71',
        description: 'Fourteen numbered items; no advertisements. Edited by Dan Graham, designed by George Maciunas. A unified collection of Fluxus and experimental art featuring Philip Glass, La Monte Young, Jackson MacLow, and Robert Smithson.'
    },
    9: {
        label: 'Issue 9',
        title: 'The Psychedelic Issue',
        date: 'Winter-Spring 1971',
        description: 'Thirteen numbered items. Edited by Angus MacLise and Hetty MacLise. Multimedia content including visual art, photography, musical scores, poetry, and phonograph recordings.'
    },
    10: {
        label: 'Issue 10',
        title: 'The Asia Issue',
        date: '1971',
        description: 'Fifteen numbered items; no advertisements. Themed around Asian art and culture with Chinese landscape paintings, Indian and Tibetan art, Japanese screens, and Zen philosophical texts.'
    }
};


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
    const displayItemName = itemName ? `${itemNumber}. ${itemName}` : `Item ${itemNumber}`;

    paneTitle.innerHTML = `
        <span class="pane-breadcrumb">
            <span class="pane-breadcrumb-item pane-breadcrumb-aspen" title="Return to Desktop">ASPEN</span>
            <span class="pane-breadcrumb-separator">›</span>
            <span class="pane-breadcrumb-item pane-breadcrumb-issue" title="Return to Issue">ISSUE ${issueNumber} — ${issueTitle}</span>
            <span class="pane-breadcrumb-separator">›</span>
            <span class="pane-breadcrumb-item pane-breadcrumb-item-name active">${displayItemName}</span>
        </span>
    `;

    // Add click handlers
    const aspenBreadcrumb = paneTitle.querySelector('.pane-breadcrumb-aspen');
    if (aspenBreadcrumb) {
        aspenBreadcrumb.addEventListener('click', (e) => {
            e.stopPropagation();
            if (typeof closeIssuePane === 'function') {
                closeIssuePane();
            }
        });
    }

    const issueBreadcrumb = paneTitle.querySelector('.pane-breadcrumb-issue');
    if (issueBreadcrumb) {
        issueBreadcrumb.addEventListener('click', (e) => {
            e.stopPropagation();
            // Close all panels for the current item
            closeAllItemPanels(issueNumber, itemNumber);
            // Restore issue description if showing item content
            restoreIssueDescription();
            // Restore breadcrumb to issue level
            restorePaneTitleToIssue(issueNumber);
        });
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
            <span class="pane-breadcrumb-item pane-breadcrumb-issue active">ISSUE ${issueNumber} — ${issueTitle}</span>
        </span>
    `;

    // Add click handler for ASPEN
    const aspenBreadcrumb = paneTitle.querySelector('.pane-breadcrumb-aspen');
    if (aspenBreadcrumb) {
        aspenBreadcrumb.addEventListener('click', (e) => {
            e.stopPropagation();
            if (typeof closeIssuePane === 'function') {
                closeIssuePane();
            }
        });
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
    panel.className = 'issue-description-panel';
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

    // Apply custom position if provided
    if (positionConfig && positionConfig.left !== undefined && positionConfig.top !== undefined) {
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
    panel.className = 'main-description-panel';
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

    // Apply custom position if provided
    if (positionConfig && positionConfig.left !== undefined && positionConfig.top !== undefined) {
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


// Views Panel Functions - Small floating panel for view mode selection
function createViewsPanel() {    // Remove existing panel if any
    const existingPanel = document.querySelector('.views-panel');
    if (existingPanel) {
        existingPanel.remove();
    }
    document.body.classList.remove('views-panel-active');

    // On mobile, do not create the views panel
    if (isMobile()) {
        return null;
    }

    const panel = document.createElement('div');
    // Add desktop-views-panel class if we're on the main desktop (not in an issue pane)
    const isOnDesktop = !document.getElementById('paneFoldersContainer');
    panel.className = isOnDesktop ? 'views-panel desktop-views-panel' : 'views-panel';
    panel.id = 'views-panel';

    panel.innerHTML = `
        <button class="view-icon-btn" data-mode="gallery" title="Gallery">
            <svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <rect x="4" y="4" width="16" height="16" rx="0"></rect>
            </svg>
        </button>
        <button class="view-icon-btn" data-mode="columns" title="Columns">
            <svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <line x1="7" x2="7" y1="4" y2="20"></line>
                <line x1="12" x2="12" y1="4" y2="20"></line>
                <line x1="17" x2="17" y1="4" y2="20"></line>
            </svg>
        </button>
        <button class="view-icon-btn" data-mode="list" title="List">
            <svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <line x1="4" x2="20" y1="7" y2="7"></line>
                <line x1="4" x2="20" y1="12" y2="12"></line>
                <line x1="4" x2="20" y1="17" y2="17"></line>
            </svg>
        </button>
        <button class="view-icon-btn active" data-mode="icons" title="Icons">
            <svg fill="currentColor" stroke="none" viewBox="0 0 24 24">
                <rect x="5" y="5" width="5" height="5" rx="0"></rect>
                <rect x="14" y="5" width="5" height="5" rx="0"></rect>
                <rect x="5" y="14" width="5" height="5" rx="0"></rect>
                <rect x="14" y="14" width="5" height="5" rx="0"></rect>
            </svg>
        </button>
    `;

    // Add to floating panels container
    const container = document.getElementById('floatingPanelsContainer');
    if (container) {
        container.appendChild(panel);
    } else {
        document.body.appendChild(panel);
    }

    // Add class to body to hide header view controls
    document.body.classList.add('views-panel-active');

    // Set initial active state based on currentViewMode
    panel.querySelectorAll('.view-icon-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.mode === currentViewMode) {
            btn.classList.add('active');
        }
    });

    // Add click handlers for view buttons
    panel.querySelectorAll('.view-icon-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const mode = btn.dataset.mode;
            setViewModeManual(mode);
            // Update active state in views panel
            panel.querySelectorAll('.view-icon-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    // Make views panel draggable (simple drag without header)
    let isDraggingViewsPanel = false;
    let viewsPanelStartX, viewsPanelStartY, viewsPanelStartLeft, viewsPanelStartTop;

    panel.addEventListener('mousedown', (e) => {
        // Don't start drag if clicking on a button
        if (e.target.closest('.view-icon-btn')) return;

        isDraggingViewsPanel = true;
        const rect = panel.getBoundingClientRect();
        viewsPanelStartX = e.clientX;
        viewsPanelStartY = e.clientY;
        viewsPanelStartLeft = rect.left;
        viewsPanelStartTop = rect.top;
        // Clear right positioning to prevent stretch when setting left
        panel.style.right = 'auto';
        panel.style.cursor = 'grabbing';
        e.preventDefault();
    });

    document.addEventListener('mousemove', (e) => {
        if (!isDraggingViewsPanel) return;
        const dx = e.clientX - viewsPanelStartX;
        const dy = e.clientY - viewsPanelStartY;
        panel.style.left = (viewsPanelStartLeft + dx) + 'px';
        panel.style.top = (viewsPanelStartTop + dy) + 'px';
    });

    document.addEventListener('mouseup', () => {
        if (isDraggingViewsPanel) {
            isDraggingViewsPanel = false;
            panel.style.cursor = 'grab';
        }
    });

    // Touch drag support
    let viewsTouchStartX, viewsTouchStartY, viewsTouchStartLeft, viewsTouchStartTop;

    panel.addEventListener('touchstart', (e) => {
        if (e.target.closest('.view-icon-btn')) return;
        const touch = e.touches[0];
        const rect = panel.getBoundingClientRect();
        viewsTouchStartX = touch.clientX;
        viewsTouchStartY = touch.clientY;
        viewsTouchStartLeft = rect.left;
        viewsTouchStartTop = rect.top;
        // Clear right positioning to prevent stretch when setting left
        panel.style.right = 'auto';
    }, { passive: true });

    panel.addEventListener('touchmove', (e) => {
        if (e.target.closest('.view-icon-btn')) return;
        const touch = e.touches[0];
        const dx = touch.clientX - viewsTouchStartX;
        const dy = touch.clientY - viewsTouchStartY;
        panel.style.left = (viewsTouchStartLeft + dx) + 'px';
        panel.style.top = (viewsTouchStartTop + dy) + 'px';
        e.preventDefault();
    }, { passive: false });

    return panel;
}

function closeViewsPanel() {
    const panel = document.querySelector('.views-panel');
    if (panel) {
        panel.remove();
    }
    document.body.classList.remove('views-panel-active');
}


let currentItem = null;
let selectedFolderNumber = null;

// Generate positions for small screens (≤768px) - messy but non-overlapping
// Uses a grid to prevent overlap, but adds jitter for organic feel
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

    // Define usable area with generous padding
    const paddingTop = 0.10;
    const paddingBottom = 0.05;
    const paddingLeft = 0.05;
    const paddingRight = 0.05;

    // Create a 3x5 grid (15 cells for 13 items)
    const cols = 3;
    const rows = 5;

    const usableWidth = 1 - paddingLeft - paddingRight;
    const usableHeight = 1 - paddingTop - paddingBottom;

    const cellWidth = usableWidth / cols;
    const cellHeight = usableHeight / rows;

    // Helper to get cell position with jitter for messy feel
    // Jitter is constrained to stay within cell bounds to prevent overlap
    function getCellPosition(row, col) {
        const jitterX = (Math.random() - 0.5) * cellWidth * 0.4;
        const jitterY = (Math.random() - 0.5) * cellHeight * 0.3;
        return {
            x: paddingLeft + (col + 0.5) * cellWidth + jitterX,
            y: paddingTop + (row + 0.5) * cellHeight + jitterY
        };
    }

    // Place about files in horizontal center row (row 2) - spread across all 3 columns
    // doc1 (About ASPEN) should always be leftmost so it's read first
    const centerCells = [
        { row: 2, col: 0 },  // Center-left (reserved for doc1)
        { row: 2, col: 1 },  // Center-middle
        { row: 2, col: 2 }   // Center-right
    ];

    // Sort aboutItems to ensure doc1 is first
    aboutItems.sort((a, b) => {
        if (a.item.number === 'doc1') return -1;
        if (b.item.number === 'doc1') return 1;
        return Math.random() - 0.5; // Random order for doc2 and doc3
    });

    // Shuffle only the middle and right cells for doc2/doc3
    const remainingCells = [centerCells[1], centerCells[2]];
    remainingCells.sort(() => Math.random() - 0.5);

    // Place about files in center cells (doc1 gets leftmost, others get shuffled middle/right)
    aboutItems.forEach((aboutItem, i) => {
        let cell;
        if (i === 0) {
            cell = centerCells[0]; // doc1 always gets leftmost
        } else {
            cell = remainingCells[i - 1]; // doc2/doc3 get random middle/right
        }
        positions[aboutItem.index] = getCellPosition(cell.row, cell.col);
    });

    // Define outer cells for issue folders (all rows except center row 2)
    const outerCells = [
        { row: 0, col: 0 }, { row: 0, col: 1 }, { row: 0, col: 2 },  // Top row
        { row: 1, col: 0 }, { row: 1, col: 1 }, { row: 1, col: 2 },  // Second row
        { row: 3, col: 0 }, { row: 3, col: 1 }, { row: 3, col: 2 },  // Fourth row
        { row: 4, col: 0 }, { row: 4, col: 1 }, { row: 4, col: 2 }   // Bottom row
    ];

    // Shuffle outer cells for randomness
    outerCells.sort(() => Math.random() - 0.5);

    // Place issue folders in outer cells
    issueItems.forEach((issueItem, i) => {
        if (i < outerCells.length) {
            const cell = outerCells[i];
            positions[issueItem.index] = getCellPosition(cell.row, cell.col);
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

    // Padding values - generous margins to prevent folder cutoff
    // paddingTop accounts for header AND description panel (positioned at top: 80px, ~200px tall)
    const paddingTop = 0.32;    // 32% from top (below header + description panel + space)
    const paddingBottom = 0.18; // 18% from bottom (account for folder labels)
    const paddingLeft = 0.08;   // 8% from left edge
    const paddingRight = 0.08;  // 8% from right edge

    // Define zones for issue folders - distributed around the about files
    // Zones overlap slightly to allow folders to cluster naturally
    // About files are at x: 0.32-0.68, y: 0.50-0.65 - zones keep large distance from them
    const issueZones = [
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

    // Shuffle zones for randomness
    const shuffledZones = [...issueZones].sort(() => Math.random() - 0.5);

    // Track all placed positions with their sizes
    const placedFolders = []; // { pos: {x, y}, size: number }
    const minFolderDistance = 0.03; // Base minimum distance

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
    // Centered roughly in x: 0.30-0.70, y: 0.50-0.65 (pushed down to account for description panel)
    const aboutPositionsTemp = [];
    const aboutBounds = {
        minX: 0.32,
        maxX: 0.68,
        minY: 0.50,
        maxY: 0.65
    };
    const aboutMinDistance = 0.12; // Minimum distance between about files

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

    // Generate random positions for folders on each page load
    // Rules:
    // 1. About files (doc1, doc2, doc3) are placed relatively in the center
    // 2. Issue folders (1-10) surround the about files
    // 3. Some overlap is allowed to create a "messy desktop" feel

    const positions = generateRandomFolderPositions(items, containerWidth, containerHeight, scaleFactor);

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
        const size = item.size * scaleFactor;
        const aspectRatio = item.aspectRatio;
        const iconWidth = size;
        const iconHeight = size * aspectRatio;




        const pos = positions[i];
        const left = pos.x * containerWidth - iconWidth / 2;
        const top = pos.y * containerHeight - iconHeight / 2;


        // let left = pos.x * containerWidth - iconWidth / 2;
        // let top = pos.y * containerHeight - iconHeight / 2;

        // // Check for saved position (use 'desktop' for main page folders)
        // const folderId = `folder-desktop-${item.number}`;
        // const savedPos = getSavedPosition('folder', folderId);
        // if (savedPos && savedPos.left && savedPos.top) {
        //     folderItem.style.cssText = `
        //         left: ${savedPos.left};
        //         top: ${savedPos.top};
        //         --item-index: ${i};
        //     `;
        // } else {
        folderItem.style.cssText = `
                left: ${left}px;
                top: ${top}px;
                --item-index: ${i};
            `;
        // }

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
                folderIcon.innerHTML = '<div style="color: white; font-size: 24px; font-weight: bold;">?</div>';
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
            // Wrap each part between <br> tags in a span to prevent unwanted line breaks
            const titleParts = item.title.split('<br>').map(part => `<span>${part}</span>`).join('<br>');

            folderLabel.innerHTML = `
                <span class="folder-number" style="font-size: ${0.8 * baseFontSize}rem;">ISSUE ${item.number}</span>
                <span class="folder-title" style="font-size: ${1.0 * baseFontSize}rem;">${titleParts}</span>
                ${item.subtitle ? `<span class="folder-subtitle" style="font-size: ${0.8 * baseFontSize}rem;">${item.subtitle}</span>` : ''}
            `;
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

                // Save folder position after drag (use 'desktop' for main page folders)
                // Note: With grid sorting, we might want to save the new order instead of coordinates.
                // But for now, we keep existing logic (though mobileSorting snaps to grid).
                const folderId = `folder-desktop-${item.number}`;
                savePosition('folder', folderId, folderItem.style.left, folderItem.style.top);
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

        folderItem.addEventListener('click', (e) => {
            e.stopPropagation();

            // If in drag mode, don't open
            if (isGlobalDragMode) return;

            if (isMobile() || isTouchDevice) {
                // On mobile: single tap opens directly
                folderItem.classList.add('selected');
                setTimeout(() => {
                    openItem(item.number);
                }, 150);
            } else {
                // On desktop: single click selects
                selectFolder(item.number);
            }
        });

        folderItem.addEventListener('dblclick', (e) => {
            e.stopPropagation();
            // Double click always opens (for desktop)
            if (!isMobile() && !isTouchDevice) {
                openItem(item.number);
            }
        });

        // Drag functionality - mouse for desktop
        let isDragging = false;
        let startX, startY, startLeft, startTop;

        folderItem.addEventListener('mousedown', (e) => {
            if (e.target.classList.contains('folder-label') ||
                e.target.classList.contains('folder-number') ||
                e.target.classList.contains('folder-title') ||
                e.target.classList.contains('folder-subtitle')) {
                return;
            }

            isDragging = true;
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
            folderItem.style.left = (startLeft + dx) + 'px';
            folderItem.style.top = (startTop + dy) + 'px';
        });

        document.addEventListener('mouseup', () => {
            if (isDragging) {
                isDragging = false;
                folderItem.classList.remove('dragging');
            }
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
        console.log(`Panel for ${docId} already open`);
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
                        <!-- COMMENTED OUT: Yellow minimize and green maximize buttons (not functional)
                        <button class="panel-control-btn minimize" title="Minimize"></button>
                        <button class="panel-control-btn maximize" title="Fullscreen"></button>
                        -->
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
            // COMMENTED OUT: Maximize button logic (not functional)
            // const maxBtn = panel.querySelector('.panel-control-btn.maximize');

            closeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                closeFilePanel(panel.id);
            });

            // COMMENTED OUT: Maximize button event listener (not functional)
            // maxBtn.addEventListener('click', (e) => {
            //     e.stopPropagation();
            //     togglePanelFullscreen(panel.id);
            // });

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
        primaryColor: '#FFFFFF',
        secondaryColor: '#000000',
        accentColor: '#126DFF',
        backgroundColor: '#000000',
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
        backgroundColor: '#FFFFFF',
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
        primaryColor: '#000000',
        secondaryColor: '#A8A8A8',
        accentColor: '#FFFFFF',
        backgroundColor: '#FFFFFF',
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
        primaryColor: '#000000',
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
        accentColor: '#4A5568',
        backgroundColor: '#E8DCC8',
        statusBarBg: 'rgba(232, 220, 200, 0.95)',
        hoverGlow: 'rgba(204, 51, 51, 0.5)',
        selectedGlow: 'rgba(74, 85, 104, 0.6)',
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
        2: { // White Box - Dark text on white/cream
            border: 'rgba(51, 51, 51, 0.95)',
            glow1: 'rgba(100, 100, 255, 0.7)',
            glow2: 'rgba(224, 224, 255, 0.5)',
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

    // Set breadcrumb navigation in pane title
    paneTitle.innerHTML = `
        <span class="pane-breadcrumb">
            <span class="pane-breadcrumb-item pane-breadcrumb-aspen" title="Return to Desktop">ASPEN</span>
            <span class="pane-breadcrumb-separator">›</span>
            <span class="pane-breadcrumb-item pane-breadcrumb-issue active">ISSUE ${issueNumber} — ${issue.title.toUpperCase()}</span>
        </span>
    `;

    // Add click handler for ASPEN breadcrumb
    const aspenBreadcrumb = paneTitle.querySelector('.pane-breadcrumb-aspen');
    if (aspenBreadcrumb) {
        aspenBreadcrumb.addEventListener('click', (e) => {
            e.stopPropagation();
            closeIssuePane();
        });
    }

    // Update issue date display in header
    const issueData = issueDescriptions[issueNumber];
    const issueDateDisplay = document.getElementById('issueDateDisplay');
    if (issueDateDisplay && issueData) {
        issueDateDisplay.textContent = issueData.date;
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
        let scaleFactor = currentWidth / baseWidth;
        scaleFactor = Math.max(0.4, Math.min(scaleFactor, 1.2));

        if (currentWidth <= 768) {
            scaleFactor = Math.max(0.5, currentWidth / 1200);
        }
        if (currentWidth <= 480) {
            scaleFactor = Math.max(0.35, currentWidth / 1400);
        }

        // Generate positions for content folders
        // Use percentage-based padding like the main desktop
        const paddingLeft = containerWidth * 0.08;
        const paddingRight = containerWidth * 0.08;
        const paddingTop = containerHeight * 0.08;
        const paddingBottom = containerHeight * 0.15; // More bottom padding for labels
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
            5: { type: 'corners', minDistanceFactor: 1.8, sizeMode: 'uniform-large', sizeScale: 1.0 },  // Minimalism - big bold icons
            6: { type: 'arc', minDistanceFactor: 0.6, sizeMode: 'varied', sizeScale: 1.1 },  // Performance - theatrical variety
            7: { type: 'rows', minDistanceFactor: 0.9, sizeMode: 'uniform-medium', sizeScale: 1.0 },  // British - orderly uniform
            8: { type: 'scattered', minDistanceFactor: 0.4, sizeMode: 'varied', sizeScale: 1.0 },  // Conceptual - document variety
            9: { type: 'spiral', minDistanceFactor: 0.5, sizeMode: 'extreme-varied', sizeScale: 1.2 },  // Psychedelic - organic wild sizes
            10: { type: 'asymmetric', minDistanceFactor: 1.0, sizeMode: 'uniform-medium', sizeScale: 1.0 }  // Japanese - harmonious uniform
        };

        const rules = layoutRules[issueNumber] || { type: 'random', minDistanceFactor: 0.8, sizeMode: 'varied', sizeScale: 1.0 };

        // Calculate item size based on rules
        function calculateItemSize(baseSize, rules) {
            const scale = rules.sizeScale || 1.0;
            const mode = rules.sizeMode || 'varied';

            switch (mode) {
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

            // Create shuffled indices so items are randomly assigned to composition slots
            const shuffledIndices = shuffleArray([...Array(numItems).keys()]);

            if (rules.type === 'grid') {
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

        // Collision avoidance - single pass nudge for overlapping items
        function applyCollisionAvoidance(positions, items, minDistanceFactor) {
            const n = positions.length;
            for (let i = 0; i < n; i++) {
                const itemSize = (items[i].size || 100) * scaleFactor;
                for (let j = i + 1; j < n; j++) {
                    const otherSize = (items[j].size || 100) * scaleFactor;
                    const dx = positions[j].x - positions[i].x;
                    const dy = positions[j].y - positions[i].y;
                    const distSq = dx * dx + dy * dy;
                    const avgSize = (itemSize + otherSize) / 2;
                    const minDist = avgSize * minDistanceFactor * 0.6;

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
            folderItem.className = `folder-item clickable issue-${issueNumber}-hover`;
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
            let top = positions[i].y - iconHeight / 2;

            // Keep within bounds (respect padding on all sides)
            left = Math.max(paddingLeft, Math.min(containerWidth - iconWidth - paddingRight, left));
            top = Math.max(paddingTop, Math.min(containerHeight - iconHeight - paddingBottom, top));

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
                    background-color: #666;
                `;

                // Add image preloading
                const img = new Image();
                img.onload = () => {
                    folderIcon.style.backgroundImage = `url('${item.imageUrl}')`;
                };
                img.onerror = () => {
                    folderIcon.style.backgroundColor = '#999';
                    folderIcon.innerHTML = '<div style="color: white; font-size: 24px; font-weight: bold;">?</div>';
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
            folderLabel.style.top = `${iconHeight + 12}px`;

            // Calculate responsive font sizes (same as desktop)
            const baseFontSize = scaleFactor;

            // For documents, show title below (like issues)
            if (item.number === 'doc1' || item.number === 'doc2' || item.number === 'doc3') {
                const titleParts = item.title.split('<br>').map(part => `<span>${part}</span>`).join('<br>');
                folderLabel.innerHTML = `
                    <span class="folder-title" style="font-size: ${0.8 * baseFontSize}rem;">${titleParts}</span>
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

                    // Save position (not implemented for issue pane yet, but keeps consistency)
                    // const folderId = ...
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

            // Add click handler - on mobile, single tap opens directly
            folderItem.addEventListener('click', (e) => {
                e.stopPropagation();
                const itemNumber = item.number;
                const key = `${currentIssueNumber}-${itemNumber}`;

                if (isMobile() || isTouchDevice) {
                    // On mobile: single tap opens directly (if has files)
                    folderItem.classList.add('selected');
                    if (itemFiles[key]) {
                        setTimeout(() => {
                            openAllFilePanes(itemNumber);
                        }, 150);
                    }
                } else {
                    // On desktop: single click selects
                    selectPaneFolder(item.number);
                }
            });

            // Add double-click to open all file panes (desktop only, icons view only)
            folderItem.addEventListener('dblclick', (e) => {
                e.stopPropagation();
                if (isMobile() || isTouchDevice) return;
                if (currentViewMode !== 'icons') return; // Only open floating panels in icons view

                const itemNumber = item.number;
                // Check if this item has files
                const key = `${currentIssueNumber}-${itemNumber}`;
                if (itemFiles[key]) {
                    // Open ALL file panes at once
                    openAllFilePanes(itemNumber);
                }
            });

            // Add drag functionality (only in icons mode, disabled on mobile)
            let isDragging = false;
            let dragStarted = false;
            let startX, startY, startLeft, startTop;
            const DRAG_THRESHOLD = 5; // pixels to move before starting drag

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
                    isDragging = false;
                    dragStarted = false;
                    folderItem.classList.remove('dragging');
                }
            });

            container.appendChild(folderItem);
        });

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
let galleryCurrentIndex = 0;

// Navigation state tracking
let navigationStack = []; // Track where we are: issues > items > files
let currentViewModePerContext = {}; // Remember view mode per context

// Manual function removed-no longer needed without dropdown

function setViewModeManual(mode) {
    console.log('=== setViewModeManual called with mode:', mode);

    switchViewMode(mode);

    // Update active state on icon buttons
    const viewButtons = document.querySelectorAll('.view-icon-btn');
    console.log('Found view icon buttons:', viewButtons.length);
    viewButtons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.mode === mode) {
            btn.classList.add('active');
            console.log('Set active on mode:', mode);
        }
    });
}

// Dropdown event listeners removed-no longer needed with icon buttons

function switchViewMode(mode) {
    console.log('Switching to mode:', mode);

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

    // Update active state on view buttons
    document.querySelectorAll('.views-panel .view-icon-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.mode === mode);
    });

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
            console.log('No container found');
            return;
        }
        // Add pane-folders-container class so the existing CSS works
        container.classList.add('pane-folders-container');
    } else {
        // In an issue
        container = document.getElementById('paneFoldersContainer');
    }

    console.log('Container found, switching mode, isMainDesktop:', isMainDesktop);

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
    // For desktop, keep folders-container class; for issues, use pane-folders-container
    if (isMainDesktop) {
        container.className = 'folders-container pane-folders-container';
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

    // Restore panels from gallery area when leaving gallery view
    // if (currentViewMode !== 'gallery' || mode !== 'gallery') {
    //     restoreFilePanelsFromGalleryArea();
    // }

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
        }
        // Enable ambient behaviors for icons
        if (window.startAmbientBehaviors && !isMainDesktop) {
            startAmbientBehaviors(currentIssueNumber || 'general');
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

    console.log('Mode switch complete');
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
function getItemContentType(issueNum, itemNum) {
    const itemKey = `${issueNum}-${itemNum}`;
    const files = itemFiles[itemKey];
    let contentType = null;

    if (files && files.length > 0) {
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
            else if (firstFile.type === 'image') contentType = 'image';
        }
    }
    return contentType;
}

// Helper function to create an icon element with proper content type styling
function createItemIcon(itemData, issueNum, scaledWidth, scaledHeight) {
    const icon = document.createElement('div');
    icon.className = 'folder-icon';

    const contentType = getItemContentType(issueNum, itemData.number);

    if (contentType) {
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
    console.log('reorganizeAsIcons called-restoring original free-form layout');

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
    console.log('Icons mode-images restored for', items.length, 'items');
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

        // Click handler-mobile: single tap opens, desktop: click selects
        item.addEventListener('click', (e) => {
            e.stopPropagation();

            // If in drag mode, don't open
            if (isGlobalDragMode) return;

            const itemNumber = isNaN(parseInt(item.dataset.number)) ? item.dataset.number : parseInt(item.dataset.number);

            // Single click opens in non-icons views (list, columns, gallery) or on mobile
            const singleClickOpens = isMobile() || isTouchDevice || currentViewMode !== 'icons';

            if (singleClickOpens) {
                // Single click/tap opens directly
                if (isMainDesktop) {
                    item.classList.add('selected');
                    setTimeout(() => {
                        openItem(itemNumber);
                    }, 150);
                } else {
                    const key = `${currentIssueNumber}-${itemNumber}`;
                    item.classList.add('selected');
                    if (itemFiles[key]) {
                        setTimeout(() => {
                            openAllFilePanes(itemNumber);
                        }, 150);
                    }
                }
            } else {
                // Icons view on desktop: single click selects only
                if (isMainDesktop) {
                    if (window.selectFolder) {
                        selectFolder(itemNumber);
                    } else {
                        // Fallback if selectFolder not found (though it should be)
                        document.querySelectorAll('.folder-item').forEach(i => i.classList.remove('selected'));
                        item.classList.add('selected');
                    }
                } else {
                    selectPaneFolder(itemNumber);
                }
            }
        });

        // Double-click to open (desktop only, icons view only for issue pane)
        item.addEventListener('dblclick', (e) => {
            e.stopPropagation();
            if (isMobile() || isTouchDevice) return;

            const itemNumber = isNaN(parseInt(item.dataset.number)) ? item.dataset.number : parseInt(item.dataset.number);

            if (isMainDesktop) {
                openItem(itemNumber);
            } else {
                // Only open floating panels in icons view
                if (currentViewMode !== 'icons') return;

                // Check if this item has files
                const key = `${currentIssueNumber}-${itemNumber}`;
                if (itemFiles[key]) {
                    // Open ALL file panes at once
                    openAllFilePanes(itemNumber);
                }
            }
        });

        // Drag functionality-disabled on mobile
        let isDragging = false;
        let dragStarted = false;
        let startX, startY, startLeft, startTop;
        const DRAG_THRESHOLD = 5; // pixels to move before starting drag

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
    console.log('reorganizeAsList called, isMainDesktop:', isMainDesktop);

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

    console.log(`Building list from ${isMainDesktop ? 'global items' : 'currentIssueItems'}, count:`, activeItems.length);

    // Build items from activeItems array
    activeItems.forEach((itemData, i) => {
        // Wrapper for the item and its potential expanded list
        // We will insert the list item, and the file list will be inserted after it
        const listItem = document.createElement('div');
        listItem.className = 'folder-item';
        listItem.dataset.number = itemData.number;

        if (isMainDesktop) {
            listItem.dataset.issue = itemData.number;
        }

        listItem.style.animationDelay = `${i * 0.04}s`;

        // Minimal inline styling - let CSS handle magazine layout
        listItem.style.cursor = 'pointer';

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
                <span class="folder-number">ISSUE ${itemData.number}</span>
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
    });
    console.log('List reorganization complete');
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
    const container = itemRow.parentNode;
    const nextSibling = itemRow.nextElementSibling;
    const isExpanded = itemRow.classList.contains('expanded');

    const theme = issueThemes[issueNumber];
    const themeColor = theme ? theme.primaryColor : '#FF8C00';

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
        // Close other expanded items first
        container.querySelectorAll('.folder-item.expanded').forEach(expandedItem => {
            if (expandedItem !== itemRow) {
                expandedItem.classList.remove('expanded');
                const siblingTree = expandedItem.nextElementSibling;
                if (siblingTree && siblingTree.classList.contains('file-list-tree')) {
                    siblingTree.style.maxHeight = '0px';
                    siblingTree.style.opacity = '0';
                    setTimeout(() => {
                        if (siblingTree.parentNode) siblingTree.parentNode.removeChild(siblingTree);
                    }, 300);
                }
            }
        });

        itemRow.classList.add('expanded');

        const key = `${issueNumber}-${itemNumber}`;
        const files = itemFiles[key] || [];

        // Get the item title (clean it from HTML tags like <br>)
        const itemTitle = itemData ? (itemData.title || itemData.name || '').replace(/<br>/g, ' ').trim() : '';

        // If only one file, show its content directly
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

            // Generate content based on file type
            let contentHTML = generateFileContent(firstFile, issueNumber);
            panel.innerHTML = contentHTML;

            // Apply theme styling
            const theme = issueThemes[issueNumber];
            const themeColor = theme ? theme.primaryColor : '#FF8C00';
            const themeBg = theme ? (theme.bgColor || '#FFFFFF') : '#FFFFFF';
            const themeBorder = theme ? theme.borderColor || themeColor : '#000000';

            panel.style.cssText = `
                border: 1px solid ${themeBorder};
                background: ${themeBg};
                color: ${themeColor};
                padding: 20px;
                border-radius: 4px;
                box-sizing: border-box;
                overflow: auto;
            `;

            contentPanel.appendChild(panel);

            // Insert after itemRow
            if (nextSibling) {
                container.insertBefore(contentPanel, nextSibling);
            } else {
                container.appendChild(contentPanel);
            }

            // Trigger animation
            requestAnimationFrame(() => {
                contentPanel.style.maxHeight = Math.max(panel.scrollHeight + 40, 300) + 'px';
                contentPanel.style.opacity = '1';
                setTimeout(() => {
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
        const displayFiles = files.filter(file =>
            file.name.trim().toLowerCase() !== itemTitle.toLowerCase()
        );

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
                    border-radius: 4px;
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

                // File Name
                const nameEl = document.createElement('div');
                nameEl.textContent = file.name;
                nameEl.style.flex = '1';
                fileRow.appendChild(nameEl);

                // Hover effects
                fileRow.addEventListener('mouseover', () => {
                    fileRow.style.background = 'rgba(255, 255, 255, 0.1)';
                });
                fileRow.addEventListener('mouseout', () => {
                    if (!fileRow.classList.contains('panel-open')) {
                        fileRow.style.background = 'transparent';
                    }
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
    const themeBg = theme ? (theme.bgColor || '#FFFFFF') : '#FFFFFF';
    const themeBorder = theme ? theme.borderColor || themeColor : '#000000';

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
    fileRow.style.background = 'rgba(255, 255, 255, 0.15)';

    // Create the accordion panel
    const panel = document.createElement('div');
    panel.className = `accordion-panel ${file.panelType || ''}`;
    panel.dataset.fileId = file.id;
    panel.dataset.itemNumber = itemNumber;

    // Generate content based on file type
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

    // Build panel HTML - just content, no header
    panel.innerHTML = `
        <div class="panel-content">
            ${contentHTML}
        </div>
    `;

    // Style for full-width, animated entrance - no extra margins/padding
    panel.style.cssText = `
        width: 100%;
        max-height: 0;
        opacity: 0;
        overflow: hidden;
        background: ${themeBg};
        border: 3px solid ${themeBorder};
        border-radius: 0px;
        box-shadow: 0 6px 24px rgba(0, 0, 0, 0.2);
        display: flex;
        flex-direction: column;
        margin-top: 8px;
        margin-bottom: 8px;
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
        panel.style.maxHeight = '2000px'; // Large enough for any content
        panel.style.opacity = '1';

        // After animation, allow natural height and update file list height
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
    console.log('reorganizeAsColumns called, isMainDesktop:', isMainDesktop);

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
        padding: 12px;
        overflow-y: auto;
        `;

        const issuesHeader = document.createElement('div');
        issuesHeader.style.cssText = `
        font-size: 0.7rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.1em;
        color: rgba(0, 0, 0, 0.5);
        padding: 8px 0;
        margin-bottom: 8px;
        border-bottom: 1px solid rgba(0, 0, 0, 0.1);
        `;
        issuesHeader.textContent = 'ISSUES';
        issuesColumn.appendChild(issuesHeader);

        // Column 2: Items (will be populated on issue click)
        const itemsColumn = document.createElement('div');
        itemsColumn.className = 'column-panel';
        itemsColumn.id = 'desktopColumnsItems';
        itemsColumn.style.cssText = `
        min-width: 280px;
        border-right: 1px solid rgba(0, 0, 0, 0.1);
        display: flex;
        flex-direction: column;
        padding: 12px;
        overflow-y: auto;
        `;

        const itemsHeader = document.createElement('div');
        itemsHeader.className = 'items-column-header';
        itemsHeader.style.cssText = `
        font-size: 0.7rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.1em;
        color: rgba(0, 0, 0, 0.5);
        padding: 8px 0;
        margin-bottom: 8px;
        border-bottom: 1px solid rgba(0, 0, 0, 0.1);
        `;
        itemsHeader.textContent = 'ITEMS';
        itemsColumn.appendChild(itemsHeader);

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
            // flex: 1;
            // min-width: 280px;
            // display: flex;
            // flex-direction: column;
            // padding: 12px;
            // overflow-y: auto;
            `;

        const filesHeader = document.createElement('div');
        filesHeader.className = 'files-column-header';
        filesHeader.style.cssText = `
        font-size: 0.7rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.1em;
        color: rgba(0, 0, 0, 0.5);
        padding: 8px 0;
        margin-bottom: 8px;
        border-bottom: 1px solid rgba(0, 0, 0, 0.1);
        `;
        filesHeader.textContent = 'FILES';
        filesColumn.appendChild(filesHeader);

        const filesPlaceholder = document.createElement('div');
        filesPlaceholder.className = 'column-placeholder';
        const initialTheme = issueThemes[currentIssueNumber] || issueThemes[1];
        const initialThemeColor = initialTheme?.primaryColor || '#333333';
        filesPlaceholder.style.cssText = `
        padding: 12px;
        font-size: 0.8rem;
        color: ${initialThemeColor};
        opacity: 0.6;
        text-align: center;
        `;
        filesPlaceholder.textContent = 'Select an item to view files';
        filesColumn.appendChild(filesPlaceholder);

        // Function to populate items column for a given issue
        function populateItemsColumn(issueNum) {
            // Clear items column (keep header)
            while (itemsColumn.children.length > 1) {
                itemsColumn.removeChild(itemsColumn.lastChild);
            }
            // Clear files column (keep header)
            while (filesColumn.children.length > 1) {
                filesColumn.removeChild(filesColumn.lastChild);
            }

            // Add files placeholder back
            const newFilesPlaceholder = document.createElement('div');
            newFilesPlaceholder.className = 'column-placeholder';
            const placeholderTheme = issueThemes[issueNum] || issueThemes[1];
            const placeholderColor = placeholderTheme?.primaryColor || '#333333';
            newFilesPlaceholder.style.cssText = `
        padding: 12px;
        font-size: 0.8rem;
        color: ${placeholderColor};
        opacity: 0.6;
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

            // Update items header color
            const itemsHeaderEl = itemsColumn.querySelector('.items-column-header');
            if (itemsHeaderEl) {
                itemsHeaderEl.style.color = themeColor;
                itemsHeaderEl.style.borderBottomColor = themeColor + '33';
            }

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
                <span class="folder-title" style="font-size: 0.8rem; font-weight: 600;">${itemData.title.replace(/<br>/g, ' ')}</span>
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
            // Clear files column (keep header)
            while (filesColumn.children.length > 1) {
                filesColumn.removeChild(filesColumn.lastChild);
            }

            // Update files header color
            const filesHeaderEl = filesColumn.querySelector('.files-column-header');
            if (filesHeaderEl) {
                filesHeaderEl.style.color = themeColor;
                filesHeaderEl.style.borderBottomColor = themeColor + '33';
            }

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

                // Just file name, no icon
                const fileName = document.createElement('span');
                fileName.style.cssText = `
        flex: 1;
        font-weight: 500;
        `;
                fileName.textContent = file.name;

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
        console.log('Building columns from global items array, issue count:', issueItemsList.length);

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
            <span class="folder-number" style = "font-size: 0.65rem; opacity: 0.6;" > ISSUE ${itemData.number}</span >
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

        console.log('Desktop columns reorganization complete, issues:', issueItemsList.length);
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
    const themeFadedColor = currentTheme ? currentTheme.primaryColor : '#FF8C00';

    // Track selected item
    let selectedItemNum = null;

    // First column: Show all available issues with icons (like desktop)
    const issuesColumn = document.createElement('div');
    issuesColumn.className = 'column-panel';
    issuesColumn.id = 'paneColumnsIssues';

    const issuesHeader = document.createElement('div');
    issuesHeader.className = 'issues-column-header';
    issuesHeader.style.cssText = `
        font-size: 0.7rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.1em;
        color: ${themeFadedColor};
        padding: 8px 0;
        margin-bottom: 8px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        `;
    issuesHeader.textContent = 'ISSUES';
    issuesColumn.appendChild(issuesHeader);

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
            <span class="folder-number" style = "font-size: 0.6rem; opacity: 0.7;" > ISSUE ${issueNum}</span >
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

    const itemsHeader = document.createElement('div');
    itemsHeader.className = 'items-column-header';
    itemsHeader.style.cssText = `
        font-size: 0.7rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.1em;
        color: ${themeFadedColor};
        padding: 8px 0;
        margin-bottom: 8px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        `;
    itemsHeader.textContent = 'ITEMS';
    itemsColumn.appendChild(itemsHeader);

    // Third column: Show files for selected item (just names, no icons)
    const filesColumn = document.createElement('div');
    filesColumn.className = 'column-panel';
    filesColumn.id = 'paneColumnsFiles';

    const filesHeader = document.createElement('div');
    filesHeader.className = 'files-column-header';
    filesHeader.style.cssText = `
        font-size: 0.7rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.1em;
        color: ${themeFadedColor};
        padding: 8px 0;
        margin-bottom: 8px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        `;
    filesHeader.textContent = 'FILES';
    filesColumn.appendChild(filesHeader);

    // Function to populate files column with CONTENT (Issue Pane)
    function populateFilesColumn(itemNum) {
        // Clear files column (keep header)
        while (filesColumn.children.length > 1) {
            filesColumn.removeChild(filesColumn.lastChild);
        }

        const key = `${currentIssueNumber}-${itemNum}`;
        const files = itemFiles[key];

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

        files.forEach((file, idx) => {
            const fileContainer = document.createElement('div');
            fileContainer.className = 'file-content-preview';
            fileContainer.style.cssText = `
                margin-bottom: 24px;
                padding-bottom: 24px;
                border-bottom: 1px solid rgba(255, 255, 255, 0.1);
            `;

            // File name header removed - no title above content in columns view

            // Render Content - use theme's primary color for text
            const contentDiv = document.createElement('div');
            contentDiv.style.cssText = `
                font-size: 0.9rem;
                line-height: 1.5;
                color: ${themeColor};
                width: 100%;
                max-width: 100%;
            `;

            if (file.content) {
                const wrapper = document.createElement('div');
                wrapper.innerHTML = file.content;
                wrapper.style.color = themeColor;
                wrapper.style.width = '100%';
                wrapper.style.maxWidth = '100%';

                // Force ALL elements to use theme color with !important
                const allElements = wrapper.querySelectorAll('*');
                allElements.forEach(el => {
                    el.style.setProperty('color', themeColor, 'important');
                });

                // Style headings
                const headings = wrapper.querySelectorAll('h1, h2, h3');
                headings.forEach(h => {
                    h.style.marginTop = '0';
                    h.style.marginBottom = '8px';
                });

                // Fix images width - medium size for better balance
                const images = wrapper.querySelectorAll('img');
                images.forEach(img => {
                    img.style.minWidth = '50%';
                    img.style.maxWidth = '60%';
                    img.style.height = 'auto';
                    img.style.borderRadius = '4px';
                    img.style.marginTop = '12px';
                    img.style.marginBottom = '12px';
                    img.style.display = 'block';
                });

                // Handle bylines specifically - reduced opacity
                const bylines = wrapper.querySelectorAll('.byline');
                bylines.forEach(b => {
                    b.style.opacity = '0.6';
                    b.style.fontStyle = 'italic';
                });

                contentDiv.appendChild(wrapper);

            } else if (file.type === 'image' && file.url) {
                const img = document.createElement('img');
                img.src = file.url;
                img.style.cssText = `
                    max-width: 60%;
                    height: auto;
                    border-radius: 4px;
                    display: block;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.2);
                    margin-top: 12px;
                    margin-bottom: 12px;
                `;
                contentDiv.appendChild(img);
            } else {
                // Fallback for other types
                const fallback = document.createElement('div');
                fallback.innerHTML = `<em>${file.type.toUpperCase()} file available. Double-click to open full view.</em>`;
                fallback.style.opacity = '0.6';
                contentDiv.appendChild(fallback);
            }

            // Click handler to open full file
            fileContainer.addEventListener('dblclick', function (e) {
                e.stopPropagation();
                createFloatingPanel(file, itemNum);
            });

            // Single click just selects? Or maybe show "click to expand" hint?
            // For now, let's leave it as display-only. Content is already visible.

            fileContainer.appendChild(contentDiv);
            filesColumn.appendChild(fileContainer);
        });
    }

    // Add current issue items to second column
    console.log('Building items column from currentIssueItems, count:', currentIssueItems.length);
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
                <span class="folder-title" style="font-size: 0.75rem; font-weight: 600;">${itemData.title.replace(/<br>/g, ' ')}</span>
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
    const paneThemeColor = paneTheme?.primaryColor || '#FFFFFF';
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

    console.log('Issue pane columns reorganization complete');
}

function reorganizeAsGallery(container, isMainDesktop) {
    console.log('reorganizeAsGallery called, isMainDesktop:', isMainDesktop);

    // For main desktop, build gallery with same layout as issues (preview + info + thumbnails)
    if (isMainDesktop) {
        container.innerHTML = '';

        // Use global items array (filter to issues 1-10)
        const issueItems = items.filter(item => typeof item.number === 'number' && item.number >= 1 && item.number <= 10);
        console.log('Building desktop gallery from global items array, count:', issueItems.length);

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

        // Add first item to preview-use proper folder-item structure
        const firstItemData = issueItems[0];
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

        // Add all items to thumbnails-use proper folder-item structure for CSS styling
        issueItems.forEach((itemData, index) => {
            if (!itemData) return;

            const imageUrl = itemData.imageUrl;
            const baseSize = itemData.size || 100;
            const aspectRatio = itemData.aspectRatio || 1;
            // Use same proportions as icons view
            const scaledSize = baseSize * 0.6;
            const scaledWidth = scaledSize;
            const scaledHeight = scaledSize * aspectRatio;

            // Use proper folder-item structure so CSS styling is inherited
            const thumbContainer = document.createElement('div');
            thumbContainer.className = 'gallery-thumbnail-item folder-item';
            thumbContainer.dataset.issue = itemData.number;
            thumbContainer.dataset.number = itemData.number;
            thumbContainer.style.cssText = `
        width: ${scaledWidth}px;
        height: ${scaledHeight}px;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.2s ease;
        border: 3px solid transparent;
        padding: 0;
        background: transparent;
        overflow: visible;
        position: relative;
        `;

            if (index === 0) {
                thumbContainer.classList.add('active');
                thumbContainer.style.borderColor = 'rgba(0, 0, 0, 0.3)';
            }

            // Use proper folder-icon class so issue-specific CSS is applied
            const thumbIcon = document.createElement('div');
            thumbIcon.className = 'folder-icon';
            thumbIcon.style.cssText = `
        width: 100%;
        height: 100%;
        background-size: cover;
        background-position: center;
        background-image: url('${imageUrl}');
        background-color: #ccc;
        `;
            thumbContainer.appendChild(thumbIcon);
            
            // Click handler - single click opens the issue directly in gallery view
            thumbContainer.addEventListener('click', (e) => {
                e.stopPropagation();

                // Add selection styling
                thumbContainer.classList.add('active');
                thumbContainer.style.borderColor = 'rgba(0, 0, 0, 0.3)';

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
                    t.style.borderColor = 'transparent';
                });
                thumbContainer.classList.add('active');
                thumbContainer.style.borderColor = 'rgba(0, 0, 0, 0.3)';
            });

            // Hover effect
            thumbContainer.addEventListener('mouseover', () => {
                if (!thumbContainer.classList.contains('active')) {
                    thumbContainer.style.borderColor = 'rgba(0, 0, 0, 0.2)';
                }
            });
            thumbContainer.addEventListener('mouseout', () => {
                if (!thumbContainer.classList.contains('active')) {
                    thumbContainer.style.borderColor = 'transparent';
                }
            });

            thumbnails.appendChild(thumbContainer);
        });

        // Append all sections
        mainContent.appendChild(preview);
        mainContent.appendChild(thumbnails);
        container.appendChild(mainContent);
        container.appendChild(info);

        console.log('Desktop gallery reorganization complete');
        return;
    }

    // For issues, use currentIssueItems array
    console.log('Building gallery from currentIssueItems, count:', currentIssueItems.length);
    if (currentIssueItems.length === 0) {
        console.error('No items found for gallery');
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

    // Add first item to preview (large display like Finder)
    const previewItem = document.createElement('div');
    previewItem.className = 'gallery-preview-icon-only folder-item';
    previewItem.style.cssText = `
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 100%;
        `;

    const firstItemData = currentIssueItems[0];
    const firstAspectRatio = firstItemData?.aspectRatio || 1;

    // Make preview large-calculate size to fit container
    const previewWidth = Math.min(600, window.innerWidth * 0.5);
    const previewHeight = previewWidth * firstAspectRatio;

    // Use helper function to create icon with proper content type (same as other views)
    const { icon: previewIcon, contentType: previewContentType } = createItemIcon(
        firstItemData,
        currentIssueNumber,
        previewWidth,
        previewHeight
    );

    // Add content type classes to preview item
    if (previewContentType) {
        previewItem.classList.add('file-item', previewContentType);
        previewItem.classList.add(`item-${firstItemData.number}`);
        previewItem.dataset.contentType = previewContentType;
    }

    // Override icon styling for preview
    previewIcon.style.maxWidth = '90%';
    previewIcon.style.maxHeight = '90%';
    previewIcon.style.borderRadius = '8px';
    previewIcon.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.4)';

    previewItem.appendChild(previewIcon);
    preview.appendChild(previewItem);

    // Add info for first item (use existing firstItemData variable)
    if (firstItemData) {
        info.innerHTML = `
            <div class="gallery-info-item" >
                <div class="gallery-info-title">${firstItemData.title.replace(/<br>/g, ' ')}</div>
                <div class="gallery-info-value" style="opacity: 0.8">${firstItemData.subtitle}</div>
            </div >
            <div class="gallery-info-divider"></div>
            <div class="gallery-info-item">
                <div class="gallery-info-label">Item Number</div>
                <div class="gallery-info-value">${firstItemData.number}</div>
            </div>
            <div class="gallery-info-item">
                <div class="gallery-info-label">Type</div>
                <div class="gallery-info-value">Magazine Item</div>
            </div>
        `;
    }

    // Add all items to thumbnails with proportional sizing
    currentIssueItems.forEach((itemData, index) => {
        if (!itemData) return;

        // Calculate proportional size with aspect ratio-different sizes
        const baseSize = itemData.size || 100;
        const aspectRatio = itemData.aspectRatio || 1;
        let sizeMultiplier = 1.4;
        // Reduce size by 20% for Issues 3 and 4
        if (currentIssueNumber === 3 || currentIssueNumber === 4) {
            sizeMultiplier = 1;
        }
        const scaledSize = baseSize * sizeMultiplier; // Significantly larger to compensate for smaller base sizes
        const scaledWidth = scaledSize;
        const scaledHeight = scaledSize * aspectRatio;

        // Create thumbnail container
        const thumbContainer = document.createElement('div');
        thumbContainer.className = `gallery-thumbnail-item folder-item issue-${currentIssueNumber}-hover`;
        thumbContainer.style.cssText = `
        width: ${scaledWidth}px;
        height: ${scaledHeight}px;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.2s ease;
        border-radius: 6px;
        border: 3px solid transparent;
        padding: 0;
        background: rgba(0, 0, 0, 0.3);
        overflow: hidden;
        `;

        if (index === 0) {
            thumbContainer.classList.add('active');
            thumbContainer.style.borderColor = 'rgba(255, 255, 255, 0.4)';
            thumbContainer.style.background = 'rgba(255, 255, 255, 0.15)';
        }

        // Use helper function to create icon with proper content type (same as other views)
        const { icon: thumbIcon, contentType } = createItemIcon(itemData, currentIssueNumber, scaledWidth, scaledHeight);

        // Add content type classes (same as issuePane.js)
        if (contentType) {
            thumbContainer.classList.add('file-item', contentType);
            thumbContainer.classList.add(`item-${itemData.number}`);
            thumbContainer.dataset.contentType = contentType;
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

            // Update active thumbnail styling - use CSS class
            thumbnails.querySelectorAll('.gallery-thumbnail-item').forEach(t => {
                t.classList.remove('selected');
            });
            thumbContainer.classList.add('selected');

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

    console.log('Gallery reorganization complete');
}

// Show item files in the gallery preview area with swipe carousel navigation
function showFilesInGalleryPreview(preview, info, files, itemData, issueNumber) {
    // Clear preview
    preview.innerHTML = '';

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

        // Update info
        updateGalleryInfo(info, itemData, 0, 0, themeColor);
        return;
    }

    // Track current file index
    let currentFileIndex = 0;

    // Carousel layout constants
    const itemWidthPercent = 70; // Center panel takes 70%, leaving 15% peek on each side

    // Create carousel container
    const carousel = document.createElement('div');
    carousel.className = 'gallery-carousel';

    // Create track that holds all items
    const track = document.createElement('div');
    track.className = 'gallery-carousel-track';

    // Create all file panels upfront
    const carouselItems = [];
    files.forEach((file, index) => {
        const item = document.createElement('div');
        item.className = 'gallery-carousel-item' + (index === 0 ? ' active' : '');
        item.dataset.index = index;

        // Create panel display for the file
        const panelDisplay = document.createElement('div');
        const isLetterprint = file.panelType && file.panelType.includes('letterprint');
        panelDisplay.className = 'gallery-panel-display' + (isLetterprint ? ' gallery-letterprint-panel' : '');

        // Panel body
        const panelBody = document.createElement('div');
        panelBody.className = 'panel-body';

        // Render content based on file type
        if (file.type === 'image' && file.url) {
            const img = document.createElement('img');
            img.src = file.url;
            img.alt = file.name || 'Image';
            img.style.cssText = `
                max-width: 100%;
                max-height: 350px;
                display: block;
                margin: 0 auto;
            `;
            img.draggable = false;
            panelBody.appendChild(img);
        } else if (file.content) {
            const textDiv = document.createElement('div');
            textDiv.innerHTML = file.content;
            textDiv.style.cssText = `
                font-size: 14px;
                line-height: 1.6;
                color: #333;
            `;
            panelBody.appendChild(textDiv);
        } else if (file.url) {
            const link = document.createElement('a');
            link.href = file.url;
            link.textContent = `View ${file.name || 'file'}`;
            link.target = '_blank';
            link.style.cssText = `
                color: ${themeColor};
                text-decoration: none;
                font-size: 14px;
            `;
            panelBody.appendChild(link);
        }

        panelDisplay.appendChild(panelBody);
        item.appendChild(panelDisplay);
        track.appendChild(item);
        carouselItems.push(item);
    });

    // Create dot indicators
    const dotsContainer = document.createElement('div');
    dotsContainer.className = 'gallery-dots' + (files.length <= 1 ? ' single-file' : '');

    const dots = [];
    files.forEach((_, index) => {
        const dot = document.createElement('button');
        dot.className = 'gallery-dot' + (index === 0 ? ' active' : '');
        dot.style.setProperty('--theme-primary', themeColor);
        dot.onclick = () => goToSlide(index);
        dotsContainer.appendChild(dot);
        dots.push(dot);
    });

    // Function to update track position
    function updateTrackPosition(offset = 0) {
        const containerWidth = carousel.offsetWidth;
        const itemWidth = containerWidth * (itemWidthPercent / 100);
        const centerOffset = (containerWidth - itemWidth) / 2;
        const translateX = -currentFileIndex * itemWidth + centerOffset + offset;
        track.style.transform = `translateX(${translateX}px)`;
    }

    // Function to go to specific slide
    function goToSlide(index) {
        // Update active states
        carouselItems[currentFileIndex].classList.remove('active');
        dots[currentFileIndex].classList.remove('active');

        currentFileIndex = index;

        carouselItems[currentFileIndex].classList.add('active');
        dots[currentFileIndex].classList.add('active');

        updateTrackPosition();

        // Update info panel
        const file = files[currentFileIndex];
        updateGalleryInfo(info, itemData, currentFileIndex + 1, files.length, themeColor, file.name);
    }

    // Swipe/drag handling
    let isDragging = false;
    let startX = 0;
    let currentOffset = 0;
    const dragThreshold = 50; // Minimum drag to change slide

    function onDragStart(e) {
        if (files.length <= 1) return;
        isDragging = true;
        startX = e.type.includes('mouse') ? e.clientX : e.touches[0].clientX;
        track.classList.add('dragging');
    }

    function onDragMove(e) {
        if (!isDragging) return;
        e.preventDefault();
        const currentX = e.type.includes('mouse') ? e.clientX : e.touches[0].clientX;
        currentOffset = currentX - startX;
        updateTrackPosition(currentOffset);
    }

    function onDragEnd() {
        if (!isDragging) return;
        isDragging = false;
        track.classList.remove('dragging');

        // Determine if we should change slide
        if (Math.abs(currentOffset) > dragThreshold) {
            if (currentOffset > 0 && currentFileIndex > 0) {
                // Swiped right - go to previous
                goToSlide(currentFileIndex - 1);
            } else if (currentOffset < 0 && currentFileIndex < files.length - 1) {
                // Swiped left - go to next
                goToSlide(currentFileIndex + 1);
            } else {
                // At boundary, snap back
                updateTrackPosition();
            }
        } else {
            // Not enough drag, snap back
            updateTrackPosition();
        }

        currentOffset = 0;
    }

    // Mouse events
    track.addEventListener('mousedown', onDragStart);
    document.addEventListener('mousemove', onDragMove);
    document.addEventListener('mouseup', onDragEnd);

    // Touch events
    track.addEventListener('touchstart', onDragStart, { passive: true });
    track.addEventListener('touchmove', onDragMove, { passive: false });
    track.addEventListener('touchend', onDragEnd);

    // Trackpad/wheel scroll support (two-finger swipe on Mac)
    let isScrolling = false;

    carousel.addEventListener('wheel', (e) => {
        if (files.length <= 1 || isScrolling) return;
        e.preventDefault();

        // Use deltaX for horizontal scroll, fallback to deltaY
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;

        if (Math.abs(delta) > 20) {
            isScrolling = true;
            if (delta > 0 && currentFileIndex < files.length - 1) {
                goToSlide(currentFileIndex + 1);
            } else if (delta < 0 && currentFileIndex > 0) {
                goToSlide(currentFileIndex - 1);
            }
            // Brief cooldown to prevent skipping slides
            setTimeout(() => { isScrolling = false; }, 250);
        }
    }, { passive: false });

    // Click on side items to navigate
    carouselItems.forEach((item, index) => {
        item.addEventListener('click', () => {
            if (index !== currentFileIndex && !isDragging) {
                goToSlide(index);
            }
        });
    });

    // Assemble carousel
    carousel.appendChild(track);
    carousel.appendChild(dotsContainer);
    preview.appendChild(carousel);

    // Initial position after DOM is ready
    requestAnimationFrame(() => {
        updateTrackPosition();
    });

    // Update info panel for first file
    updateGalleryInfo(info, itemData, 1, files.length, themeColor, files[0].name);

    // Cleanup function for event listeners when preview is replaced
    preview._cleanupCarousel = () => {
        document.removeEventListener('mousemove', onDragMove);
        document.removeEventListener('mouseup', onDragEnd);
    };
}

// Update gallery info panel for file display
function updateGalleryInfo(info, itemData, currentFile, totalFiles, themeColor, fileName) {
    const fileInfo = totalFiles > 0 ? `
        <div class="gallery-info-divider"></div>
        <div class="gallery-info-item">
            <div class="gallery-info-label">FILE</div>
            <div class="gallery-info-value">${fileName || `File ${currentFile}`}</div>
        </div>
        <div class="gallery-info-item">
            <div class="gallery-info-label">TOTAL FILES</div>
            <div class="gallery-info-value">${totalFiles}</div>
        </div>
    ` : '';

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
        ${fileInfo}
    `;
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

    // CRITICAL FIX: Refresh the desktop view mode
    // When returning to desktop, we need to re-apply the current view mode
    // to ensure the desktop items are shown (not the issue items from the pane)
    // and that they are in the correct mode (Gallery, List, etc.)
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

// Open Goeralegan view with FLUORO-inspired design
// Content database - All Issues (Organized by Issue Number -> Item Number)
const contentDB = {
    9: {
        // ISSUE 9 - THE PSYCHEDELIC ISSUE
        1: {
            number: 'ITEM 1',
            title: 'Dream of Goeralegan',
            subtitle: 'Don Snyder',
            text: `Ancestral events sealed in another mystery, some exotic time ago, when I gazed close-eyed through an open columned portico — to broad white limestone places, an ancient sun's rays glinting from austere lines spaced evenly by twin goliath ziggurate masts, translucent glassy stone, rising on the thick jungle rim — reflects bluish windy light on moving forms below — gathering, slowly, this hovering process — ceremoniously stroking my yellow ohs, looking out I see again the yellow parrot bird flapping at the broad-leafed tree which intrudes long branches into my strong shaded room — it is a time we knew would come — Some appear — now speaking to me our special tongue words of that which waits to be done — a woman in yellow cloth sings — and I am then — another place with soft and even light, frames out figures clustered in small groups on the wide stone overhang; a cliff, high and everywhere — distance, unprotected, steeped with danger, yet familiar as she who comes to call me as long before — within this shadowed house of heavy wood, gives me some things, and I grow ever larger — singing, their choired voices chant my phrases as I begin to write, echoed over and again by her singular voice — I write the magics of "Goeralegan."`
        },
        2: {
            number: 'ITEM 2',
            title: 'From The Invasion of Thunderbolt Pagoda',
            subtitle: 'Ira Cohen & Bill Devore',
            text: `A series of six perforated postcards featuring color photographs from the experimental film "The Invasion of Thunderbolt Pagoda." The images capture kaleidoscopic mylar chamber reflections, creating otherworldly transformations of faces and bodies. Accordion-folded with captions on reverse, these photographs document a landmark work of psychedelic cinema and visual experimentation from 1968. The mylar chamber technique produced infinite reflections and distortions, creating images that seem to exist between dimensions.`
        },
        3: {
            number: 'ITEM 3',
            title: 'Musical Scores and Glyphs',
            subtitle: 'Aymon de Sales',
            text: `A single sheet measuring 25-3/4 by 11 inches, folded twice vertically in accordion style. This piece combines Mayan-inspired glyphs with abstract musical notation, creating a visual language that bridges ancient symbolic systems and contemporary experimental music. The drawings suggest both archaeological artifact and avant-garde score, inviting multiple interpretations. The work exemplifies the psychedelic era's fascination with non-Western aesthetic systems and the dissolution of boundaries between visual art and musical composition.`
        },
        4: {
            number: 'ITEM 4',
            title: 'Triptych',
            subtitle: 'Dale Wilbourn',
            text: `A three-panel composition presented as a single sheet (27-1/2 by 8-1/2 inches) folded vertically twice. The triptych features surreal photographic and graphic imagery exploring themes of transformation, consciousness, and visual perception. The accordion-fold format allows the work to be experienced as three distinct moments or as a continuous narrative. The panels create a journey through altered states of visual reality, embodying the psychedelic aesthetic of the era.`
        },
        5: {
            number: 'ITEM 5',
            title: 'Lumagraphs',
            subtitle: 'Don Snyder',
            text: `A sheet of perforated, gummed stamps featuring color photographs of female nudes created using experimental lighting techniques. These "lumagraphs" explore the intersection of photography, light manipulation, and the human form. The stamp format transforms fine art photography into a democratic, distributable medium—a conceptual gesture typical of the era's challenge to traditional art hierarchies. Each image captures light as a tangible, sculptural presence interacting with the body.`
        },
        6: {
            number: 'ITEM 6',
            title: 'Benno Friedman\'s Westerns',
            subtitle: 'Benno Friedman',
            text: `Classic Western film frames subjected to chemical staining and color transformation. Friedman takes iconic imagery from American Western cinema and alters it through experimental darkroom processes, creating surreal, psychedelic reinterpretations of the genre. The chemical interventions dissolve the familiar into the strange, commenting on media, mythology, and altered perception. Cowboys and landscapes become abstract color fields, their narrative content transformed into pure visual experience.`
        },
        7: {
            number: 'ITEM 7',
            title: 'Letter to Diane and Shelley',
            subtitle: 'Vali Myers',
            text: `A personal correspondence combining text, drawings, and photographs. Vali Myers—artist, dancer, and bohemian icon—shares intimate reflections on creativity, nature, and the artistic life. The letter format makes the reader a privileged witness to Myers' visionary worldview. Photographs by Diane Rochlin document Myers' environment and aesthetic. This piece exemplifies the era's blurring of boundaries between art object, personal document, and spiritual testimony.`
        },
        8: {
            number: 'ITEM 8',
            title: 'Poetry Sheet',
            subtitle: 'Gerard Malanga',
            text: `A single sheet featuring verse by Gerard Malanga, Paolo Lionni, Nikki Grand, Harvey Cohen, and John Cale. The reverse side presents photo transformations and experimental typography. This collection brings together voices from the Velvet Underground circle, the Warhol Factory, and the broader New York underground poetry scene. The visual-textual integration reflects the era's multimedia approach to literature, where poems existed as much as visual objects as linguistic constructions.`
        },
        9: {
            number: 'ITEM 9',
            title: 'The Soul of the Word',
            subtitle: 'Marian Zazeela',
            text: `Text and calligraphic designs exploring the spiritual and visual dimensions of language. Zazeela, longtime collaborator with La Monte Young, presents words as both semantic content and visual phenomena. Her calligraphy transforms letters into meditative objects, suggesting connections between writing systems, consciousness, and sacred art. The piece investigates how visual form can embody spiritual meaning, drawing on traditions from Islamic calligraphy to abstract expressionism.`
        },
        10: {
            number: 'ITEM 10',
            title: 'Dream Music',
            subtitle: 'Terry Riley',
            text: `An essay by La Monte Young on oneiric music and the relationship between dreams and sound. The reverse features a circular musical score by minimalist composer Terry Riley. This double-sided piece connects the emerging minimalist movement with expanded consciousness practices. Riley's circular score suggests music without beginning or end—a continuous present tense that mirrors both dream logic and psychedelic temporality. The graphic score can be read from any starting point, in any direction.`
        },
        11: {
            number: 'ITEM 11',
            title: 'Audio: Joyous Lake',
            subtitle: 'Christopher Tree',
            text: `A two-sided phonograph recording featuring instrumental and vocal compositions. Side A presents spontaneous improvisational music recorded during psychedelic sessions. Side B features Christopher Tree's visionary vocal performances. These recordings document the era's experimental approach to music-making, where consciousness exploration and sonic exploration merged. The music moves between structure and freedom, rhythm and drone, voice and instrument in fluid, unpredictable ways.`
        },
        12: {
            number: 'ITEM 12',
            title: 'Sentimental Metaphrastic',
            subtitle: 'Lionel Ziprin',
            text: `A poem by Lionel Ziprin with photograph by Tom Carroll. Ziprin—poet, mystic, and Lower East Side visionary—presents text that operates on multiple levels simultaneously: linguistic, spiritual, and typographical. Carroll's photograph provides a visual counterpoint to the verbal complexity. The work exemplifies the kabbalistic strain in 1960s underground poetry, where language becomes a technology for accessing hidden dimensions of reality and consciousness.`
        }
    },

    1: {
        // ISSUE 1 - THE BLACK BOX (1965)
        1: {
            number: 'ITEM 1',
            title: 'Box',
            text: `The inaugural issue arrives in a distinctive black hinged box measuring 9-1/2 × 12-1/2 × 3/4 inches, marked with the letter A. This elegant container sets the tone for ASPEN's multimedia approach—packaging as art object, magazine as experience. The black box immediately signals departure from traditional magazine format, promising something experimental and precious within. Designed by George Lois with Tom Courtos and Ralph Tuzzo, it establishes ASPEN's identity as a "magazine in a box."`
        },
        2: {
            number: 'ITEM 2',
            title: 'Jazz: A Cool Duel',
            subtitle: 'Various Contributors',
            text: `Three jazz musicians offer contrasting perspectives on America's indigenous art form. Freddie Fisher champions Dixieland's traditional roots and collective improvisation. Jon Hendricks advocates for contemporary jazz's harmonic sophistication and individual expression. Chuck Israels provides a broad overview connecting jazz's evolution to larger cultural currents. This multi-voice format exemplifies ASPEN's dialogic approach—presenting multiple viewpoints rather than singular authority.`
        },
        3: {
            number: 'ITEM 3',
            title: 'Jazz Recording',
            subtitle: 'Bill Evans Trio & Others',
            text: `A two-sided flexidisc phonograph recording. Side A features traditional jazz from the 1964 Aspen Jazz Party, capturing the spontaneity and collective energy of festival performance. Side B presents the Bill Evans Trio in a Verve Records release, showcasing Evans' lyrical piano style and the trio's intimate interplay. The recording demonstrates ASPEN's commitment to sonic documentation—making live performance accessible through the magazine format.`
        },
        4: {
            number: 'ITEM 4',
            title: 'Cross-Country Skiing',
            subtitle: 'Denis Higgins & John Henry Auran',
            text: `An exploration of Nordic skiing's aesthetics and technique. Denis Higgins and John Henry Auran examine cross-country skiing as both athletic discipline and meditative practice. The piece considers movement through winter landscape, the rhythm of stride and glide, and skiing's connection to mountain environment. Reflects ASPEN's namesake location and the magazine's early focus on mountain culture and winter sports.`
        },
        5: {
            number: 'ITEM 5',
            title: 'Stillwater Ranch',
            subtitle: 'Peggy Clifford',
            text: `Peggy Clifford profiles Stillwater ranch and architect-planner Frederic Benedict. The feature examines how thoughtful design responds to mountain topography and climate. Benedict's approach integrates buildings with landscape rather than imposing upon it—a philosophy aligned with emerging environmental consciousness. The profile connects architecture, nature, and lifestyle, themes central to ASPEN's vision of "culture along with play."`
        },
        6: {
            number: 'ITEM 6',
            title: 'The White-Tailed Ptarmigan',
            subtitle: 'Timothy Thomas & Tony Gauba',
            text: `Timothy Thomas and Tony Gauba examine the white-tailed ptarmigan's remarkable adaptations to alpine habitat. The bird's seasonal plumage changes, behavioral patterns, and ecological niche demonstrate evolutionary ingenuity. This natural history piece reflects ASPEN's attention to mountain ecology and the magazine's role as cultural guide to the Aspen region's natural and human environment.`
        },
        7: {
            number: 'ITEM 7',
            title: 'Design Conference Excerpts',
            subtitle: 'Various Speakers',
            text: `Thirteen excerpts from the 15th International Design Conference in Aspen. Speakers including Stewart L. Udall, Philip M. Hauser, and others address technology's impact on society, urban planning challenges, and design philosophy. The collection captures mid-1960s optimism about design's potential to solve social problems, while acknowledging emerging concerns about technology's unintended consequences. Represents ASPEN's connection to the international design community.`
        },
        8: {
            number: 'ITEM 8',
            title: 'Publisher Letter',
            subtitle: 'Phyllis Johnson',
            text: `Phyllis Johnson's letter to subscribers introduces ASPEN's vision and rationale. She explains the magazine's departure from traditional bound format, its commitment to showcasing "culture along with play," and her ambition for each issue to serve as "a time capsule of a certain period, point of view, or person." This founding statement establishes the editorial philosophy that would guide ASPEN through its evolution from regional magazine to avant-garde art publication.`
        },
        9: {
            number: 'ITEM 9',
            title: 'Advertisement Portfolio',
            subtitle: 'Various Advertisers',
            text: `A folder containing promotional materials from IBM, Fabergé, Grant's, Xerox, Adele Simpson, and the Seven Arts Book Society. These advertisements document mid-1960s consumer culture and corporate design aesthetics. Later issues would eliminate advertising entirely, but this first issue reflects ASPEN's initial hybrid identity—part lifestyle magazine, part art publication. The ads themselves become historical artifacts.`
        }
    },

    2: {
        // ISSUE 2 - THE WHITE BOX (1966)
        1: {
            number: 'ITEM 1',
            title: 'The White Box',
            subtitle: 'Frank Kirk & Tony Angotti',
            text: `The container itself: a white hinged box measuring 9-1/2 × 12-1/2 × 3/4 inches. Designed by Frank Kirk with Tony Angotti, the white box provides visual and conceptual counterpoint to Issue 1's black box. The pristine white surface suggests purity, possibility, and minimalist aesthetic. This second issue contains seven unnumbered items with no advertisements—a move toward ASPEN's future as pure art publication.`
        },
        2: {
            number: 'ITEM 2',
            title: 'Scriabin: Again and Again',
            subtitle: 'Faubion Bowers',
            text: `Faubion Bowers examines Russian composer Alexander Scriabin's life, work, and visionary philosophy. Scriabin's late compositions pursued mystical synthesis of sound, color, and spiritual transformation. Bowers explores Scriabin's synesthetic theories and his unfinished "Mysterium"—a multimedia work intended to transfigure human consciousness. The essay positions Scriabin as proto-psychedelic visionary decades before the 1960s counterculture.`
        },
        3: {
            number: 'ITEM 3',
            title: 'Works by Alexander Scriabin',
            subtitle: 'Daniel Kunin',
            text: `Phonograph recording of Scriabin compositions performed by Daniel Kunin. Recorded March 23, 1966 at Steinway Hall, the flexidisc features Prelude E Major (Op. 11, No. 9), Prelude G Flat Major (Op. 11, No. 13), Prelude D Flat Major (Op. 11, No. 15), and the Tenth Sonata across two sides. Kunin's performances illuminate Scriabin's harmonic innovations and mystical intensity. The recording extends ASPEN's multimedia approach—uniting critical text with direct musical experience.`
        },
        4: {
            number: 'ITEM 4',
            title: 'Ski Racing: Edging the Possible',
            subtitle: 'Martin Luray',
            text: `Martin Luray explores downhill skiing's mystique, examining the sport's combination of technical precision, physical courage, and psychological focus. The piece considers skiing's relationship to speed, gravity, and controlled risk. Luray captures the racer's experience of line selection, edge control, and split-second decision-making. Continues ASPEN's engagement with mountain sports culture and athletic performance as aesthetic experience.`
        },
        5: {
            number: 'ITEM 5',
            title: 'The Robert Murrays',
            subtitle: 'Peggy Clifford',
            text: `Peggy Clifford profiles the Robert Murray residence, a mountain home demonstrating site-responsive design principles. The architecture integrates with topography rather than dominating it, using materials and forms that complement natural surroundings. The Murrays' lifestyle reflects values of simplicity, connection to nature, and thoughtful consumption. The profile continues ASPEN's attention to mountain living and design philosophy.`
        },
        6: {
            number: 'ITEM 6',
            title: 'Farewell to a Canyon',
            subtitle: 'Anonymous',
            text: `An unsigned account documenting Glenwood Canyon's transformation through development. The anonymous author laments the loss of natural beauty to infrastructure projects. Written during early environmental movement emergence, the piece reflects growing awareness of development's costs. The anonymity suggests collective rather than individual voice—speaking for a community witnessing irreversible landscape change. Prescient environmental consciousness before Earth Day 1970.`
        },
        7: {
            number: 'ITEM 7',
            title: 'The Young Outs vs. The Establishment',
            subtitle: 'Various Speakers',
            text: `Seventeen excerpts from Aspen Film Conference papers. Speakers including Lionel Trilling, Jean Renoir, Eva Marie Saint, and others address cinema's cultural role, generation gaps in film aesthetics, and tensions between commercial and artistic filmmaking. The collection captures mid-1960s debates about film's direction as medium and art form. Reflects ASPEN's positioning at intersection of high culture, popular culture, and emerging counterculture.`
        }
    },

    3: {
        // ISSUE 3 - POP ART ISSUE (1966)
        1: {
            number: 'ITEM 1',
            title: 'Detergent Box Container',
            subtitle: 'Andy Warhol & David Dalton',
            text: `Designed by Andy Warhol and David Dalton, the container mimics a detergent box—a brilliant Pop Art gesture. The format transforms commercial packaging into art object while making art object resemble commercial packaging. This conceptual joke embodies Pop Art's core concerns: consumer culture, mechanical reproduction, and the dissolution of boundaries between art and commerce. The box itself is the first "work" in the issue.`
        },
        2: {
            number: 'ITEM 2',
            title: 'Music, Man, That\'s Where It\'s At',
            subtitle: 'Various Contributors',
            text: `A folder designed like a rock band press kit, containing Items 3-6. The packaging mimics music industry promotional materials—another Pop Art appropriation of commercial forms. The folder promises insider access to rock and roll culture while playfully maintaining the distance of critique. Design aesthetic borrows from concert posters, album covers, and fan magazines.`
        },
        3: {
            number: 'ITEM 3',
            title: 'The View from the Bandstand',
            subtitle: 'Lou Reed',
            text: `Lou Reed offers the musician's perspective on rock culture. Reed, then with the Velvet Underground, provides insider view of performance, recording, and the New York underground music scene. His account captures rock's artistic possibilities beyond entertainment—music as avant-garde practice. Reed's presence connects ASPEN to the Warhol Factory circle and the experimental rock emerging from New York's downtown scene.`
        },
        4: {
            number: 'ITEM 4',
            title: 'The View from the Critic\'s Desk',
            subtitle: 'Robert Shelton',
            text: `Music critic Robert Shelton examines rock's evolution and cultural significance. Shelton, who championed Bob Dylan's early career, analyzes rock's transformation from teenage entertainment to serious art form. The essay considers rock's relationship to folk tradition, poetry, and social commentary. Represents critical establishment's growing recognition of rock's artistic legitimacy.`
        },
        5: {
            number: 'ITEM 5',
            title: 'The View from the Dance Floor',
            subtitle: 'Bob Chamberlain',
            text: `Bob Chamberlain provides the fan's perspective—rock experienced through dancing, concert-going, and record collecting. This view emphasizes rock's participatory nature and its role in youth culture and identity formation. Chamberlain captures the visceral, communal experience of rock beyond its sonic qualities. Completes the issue's multiple-perspective approach to rock culture.`
        },
        6: {
            number: 'ITEM 6',
            title: 'Peter Walker & John Cale Recording',
            subtitle: 'Peter Walker & John Cale',
            text: `Phonograph recording featuring Peter Walker's "White Wind" and John Cale's "Loop." Walker's piece demonstrates acoustic guitar's experimental possibilities. Cale's contribution features viola drone and repetition—minimalist techniques applied to rock instrumentation. Cale's presence links classical avant-garde (his work with La Monte Young) to rock experimentation (Velvet Underground). The recording embodies Pop Issue's attention to musical boundary-crossing.`
        },
        7: {
            number: 'ITEM 7',
            title: 'Homeward Bound: The Rand House',
            subtitle: 'Bob Chamberlain',
            text: `Bob Chamberlain profiles a contemporary residence, examining how Pop aesthetic influences domestic architecture and interior design. The piece considers how consumer culture shapes living spaces and lifestyle choices. Connects Pop Art's engagement with commercial culture to everyday life. Architecture becomes another site where art and commerce intersect.`
        },
        8: {
            number: 'ITEM 8',
            title: 'Art Reproductions',
            subtitle: 'Various Artists',
            text: `Twelve art reproductions from Thomas Powers' collection featuring works by Rosenquist, Riley, Lichtenstein, Warhol, Oldenburg, Johns, de Kooning, and others. The selection surveys Pop Art and contemporary painting. Reproductions themselves raise Pop questions about originality, reproduction, and art's circulation. In ASPEN's format, these images become possessable artworks—democratic distribution challenging gallery/museum exclusivity.`
        },
        9: {
            number: 'ITEM 9',
            title: 'Underground Film Flip Book',
            subtitle: 'Jack Smith & Andy Warhol',
            text: `A flip book featuring snippets from underground films by Jack Smith and Andy Warhol. The format transforms cinema into handheld object—film as physical, manipulable medium. Smith's surreal imagery and Warhol's deadpan observation compress into sequential still images. The flip book format references early cinema while adapting underground film to magazine distribution. Cinema becomes another reproducible, distributable art form.`
        },
        10: {
            number: 'ITEM 10',
            title: 'Ten Trip Ticket Book',
            subtitle: 'Various Speakers',
            text: `Excerpts from Berkeley LSD Conference papers by fourteen presenters. Contributors discuss psychedelic experiences, consciousness research, therapeutic applications, and cultural implications. The collection captures early LSD discourse before prohibition—when psychedelics remained topics for academic and therapeutic investigation. Represents counterculture's emergence into public discussion. Presages Issue 9's full psychedelic focus.`
        },
        11: {
            number: 'ITEM 11',
            title: 'The Plastic Exploding Inevitable',
            subtitle: 'Warhol Factory',
            text: `The Warhol Factory's underground newspaper documenting the Exploding Plastic Inevitable multimedia performances. Combines Velvet Underground music, Warhol films, Gerard Malanga's dancing, and light shows into total sensory environment. The newspaper format transforms performance into document. Captures Factory aesthetic—amateur production values concealing sophisticated conceptual operations. Historic document of landmark multimedia performances.`
        },
        12: {
            number: 'ITEM 12',
            title: 'Advertisements',
            subtitle: 'Various Advertisers',
            text: `Loose advertisements for various brands and services. Following Issue 3, ASPEN would eliminate advertising entirely. These ads become the last commercial content, marking transition from lifestyle magazine to pure art publication. In Pop Art context, advertisements gain additional resonance—are they being critiqued or celebrated? The ambiguity is precisely Pop's point.`
        }
    },

    4: {
        // ISSUE 4 - McLUHAN ISSUE (1967)
        1: {
            number: 'ITEM 1',
            title: 'Box Container',
            subtitle: 'Quentin Fiore',
            text: `Designed by Quentin Fiore, the hinged box (9-1/2 × 12-1/2 × 3/4 inches) features circuit board imagery and wraparound text opening with McLuhan's famous declaration: "All media work us over completely... The medium is the massage." The container itself embodies McLuhan's media theory—packaging as message, design as content. Fiore, McLuhan's collaborator on "The Medium is the Massage," brings that book's visual sensibility to ASPEN's format.`
        },
        2: {
            number: 'ITEM 2',
            title: 'The Medium Is the Massage',
            subtitle: 'Marshall McLuhan & Quentin Fiore',
            text: `A poster-sized mosaic of pages adapted from McLuhan and Fiore's groundbreaking book. The work presents McLuhan's media theory through visual-verbal collage: fragmented text, photographic images, typographical experiments. The format performs McLuhan's argument—demonstrating how visual media reshape perception and understanding. Reading becomes viewing; linear argument becomes associative experience. A manifesto for the electronic age in visual form.`
        },
        3: {
            number: 'ITEM 3',
            title: 'The TV Generation',
            subtitle: 'Various Contributors',
            text: `Features a color photograph from the Tribal Stomp at San Francisco's Avalon Ballroom—documenting psychedelic dance culture and light show aesthetics. Reverse side includes Grace Glueck's "New Mix for New Mex," an interview excerpt with Allen Cohen from the San Francisco Oracle, and an excerpt from "Inner Space" by Dropper Ishmael. The piece connects McLuhan's media theory to emerging counterculture—both exploring consciousness transformation through new forms of perception and communication.`
        },
        4: {
            number: 'ITEM 4',
            title: 'Diary',
            subtitle: 'John Cage',
            text: `John Cage's "How to Improve the World (You Will Only Make Matters Worse)" presents chance-generated observations, aphorisms, and provocations. Cage applies compositional principles to writing—using randomness, juxtaposition, and non-linear structure. The text performs Cage's philosophy: embracing accident, questioning intention, finding meaning in contingency. McLuhan and Cage share interest in media's effects on consciousness—both examine how forms of communication shape thought itself.`
        },
        5: {
            number: 'ITEM 5',
            title: 'The Electronics of Music',
            subtitle: 'Faubion Bowers & Daniel Kunin',
            text: `Essay examining electronic music's development, aesthetic principles, and cultural implications. Bowers and Kunin explore how electronic technology transforms musical composition, performance, and listening. The piece connects to McLuhan's media theory—new technologies create new sensory experiences and new forms of consciousness. Electronic music exemplifies media's power to reshape perception and expression.`
        },
        6: {
            number: 'ITEM 6',
            title: 'A Recorded Sampler of Electronic Music',
            subtitle: 'Mario Davidovsky & Gordon Mumma',
            text: `Phonograph recording featuring electronic compositions by Mario Davidovsky and Gordon Mumma. Davidovsky's work combines acoustic instruments with electronic sounds—exploring the meeting point of human performance and machine-generated sound. Mumma's pieces investigate feedback systems and electronic circuitry as compositional elements. The recording makes electronic music's radical sonic possibilities directly accessible, extending ASPEN's multimedia format.`
        },
        7: {
            number: 'ITEM 7',
            title: 'The Braille Trail',
            subtitle: 'Bob Lewis & Alfred Etter',
            text: `Description of a nature trail designed for blind visitors. Bob Lewis and Alfred Etter document how tactile and auditory information can create rich environmental experience. The piece exemplifies McLuhan's interest in sensory ratios—how different media emphasize different senses. The Braille Trail reconfigures nature appreciation for non-visual perception, demonstrating how changing the medium changes the message.`
        },
        8: {
            number: 'ITEM 8',
            title: 'Psycles',
            subtitle: 'Danny Lyon',
            text: `Excerpts from Danny Lyon's "The Bikeriders," documenting the Chicago Outlaws motorcycle club through photographs and first-person accounts. Bob Chamberlain's prefatory meditation frames the work. Lyon's documentary approach captures outlaw motorcycle culture's codes, rituals, and values. The piece connects to McLuhan's interest in tribal identities emerging within electronic culture—motorcycle clubs as contemporary tribes with their own media forms and communication systems.`
        },
        9: {
            number: 'ITEM 9',
            title: 'Advertisements Folder',
            subtitle: 'Various Advertisers',
            text: `Contains multiple promotional materials from major brands and cultural organizations. These are the final advertisements in ASPEN's history. In McLuhan Issue context, ads become objects of study—exemplifying how commercial messages shape consciousness and desire. The advertising folder allows readers to examine media's persuasive techniques while maintaining critical distance. After this issue, ASPEN eliminates advertising entirely.`
        }
    },

    5: {
        // ISSUE 5+6 - MINIMALISM ISSUE (1967)
        1: {
            number: 'ITEM 1',
            title: 'White Two-Piece Box',
            subtitle: 'Brian O\'Doherty, David Dalton, Lynn Letterman',
            text: `White two-piece box (8-1/4" × 8-1/4" × 2-1/8") housing all contents. Edited by Brian O'Doherty with art direction by David Dalton and Lynn Letterman. The square format and minimal aesthetic reflect the issue's focus on conceptual and minimalist art. The white box suggests gallery space—neutral container allowing contents to speak. The double issue designation (5+6) indicates expanded scope and ambition.`
        },
        2: {
            number: 'ITEM 2',
            title: 'Contents',
            subtitle: 'Brian O\'Doherty',
            text: `Editor's descriptive guide to the issue's contents. O'Doherty, art critic and artist, frames the issue's engagement with conceptual art, minimalism, and postmodern theory. The contents list itself becomes conceptual gesture—documentation as art, description as critical practice. Prepares reader for issue's challenging, theory-inflected approach to art and culture.`
        },
        3: {
            number: 'ITEM 3',
            title: 'Three Essays',
            subtitle: 'Barthes, Kubler, Sontag',
            text: `Post-modern critical texts by Roland Barthes ("The Death of the Author"), George Kubler ("Style and the Representation of Historical Time"), and Susan Sontag ("The Aesthetics of Silence"). These foundational essays articulate emerging post-structuralist and conceptual art theories. Barthes challenges authorial authority; Kubler examines art history's temporal structures; Sontag explores silence, absence, and negation in contemporary art. Together they provide theoretical framework for understanding minimalism's radical ambitions.`
        },
        4: {
            number: 'ITEM 4',
            title: 'Beckett/Gabo & Pevsner Recording',
            subtitle: 'Samuel Beckett, Naum Gabo, Antoine Pevsner',
            text: `Phonograph recording featuring Samuel Beckett's "Text for Nothing #8" and "The Realistic Manifesto" by constructivist artists Naum Gabo and Antoine Pevsner. Beckett's text explores language's limits and consciousness's fragmentation—themes resonant with minimalism's reductive aesthetic. The Realistic Manifesto connects early 20th-century modernism to 1960s minimalism, establishing historical continuity. Voice recordings make literary and theoretical texts into sonic experiences.`
        },
        5: {
            number: 'ITEM 5',
            title: 'Burroughs/Robbe-Grillet Recording',
            subtitle: 'William S. Burroughs, Alain Robbe-Grillet',
            text: `Phonograph recording featuring William S. Burroughs reading from "Nova Express" and Alain Robbe-Grillet reading from "Jealousy." Burroughs' cut-up technique and Robbe-Grillet's objective description both challenge traditional narrative. Their experimental approaches to language parallel minimalism's challenge to traditional art-making. The recordings preserve authorial voices while transforming texts into temporal, performed experiences.`
        },
        6: {
            number: 'ITEM 6',
            title: 'Feldman/Cage Recording',
            subtitle: 'Morton Feldman, John Cage',
            text: `Phonograph recording of Morton Feldman's "The King of Denmark" and John Cage's "Fontana Mix-Feed." Feldman's piece explores quiet sounds, long durations, and subtle variations—musical minimalism. Cage's work uses chance operations and electronic manipulation. Both composers investigate sound itself rather than conventional musical expression. The recording makes avant-garde composition directly accessible.`
        },
        7: {
            number: 'ITEM 7-11, 25-27',
            title: 'Maze Model Parts',
            subtitle: 'Tony Smith',
            text: `Eight cardboard components forming Tony Smith's three-dimensional sculptural model "Maze." Readers assemble the work themselves—transforming from viewer to participant. The DIY format democratizes sculpture while investigating form, space, and modular construction. Smith's minimalist sculpture becomes reproducible, distributable object. Assembly instructions make artistic process transparent and participatory.`
        },
        8: {
            number: 'ITEM 12',
            title: 'Merce Cunningham Recording',
            subtitle: 'Merce Cunningham',
            text: `Spoken word recording of Merce Cunningham discussing dance and choreography. Cunningham, longtime Cage collaborator, explains his chance-based choreographic methods and his view of dance as pure movement rather than narrative or emotion. His approach parallels minimalism's investigation of fundamental elements—in dance's case, the body moving through space and time. The recording documents crucial figure in post-war avant-garde.`
        },
        9: {
            number: 'ITEM 13',
            title: 'Duchamp and Huelsenbeck Recording',
            subtitle: 'Marcel Duchamp, Richard Huelsenbeck',
            text: `Spoken word recording featuring Marcel Duchamp's "The Creative Act" and Richard Huelsenbeck's Dada poetry readings. Duchamp's essay articulates conceptual art's founding principles—art as idea rather than object. Huelsenbeck's performances preserve Dada's anarchic energy and sound poetry experiments. The recording connects 1960s conceptualism to its Dada precedents, establishing historical lineage.`
        },
        10: {
            number: 'ITEM 14',
            title: 'The Russian Desert',
            subtitle: 'Douglas MacAgy',
            text: `Essay by Douglas MacAgy examining Russian art history, particularly constructivism and suprematism. MacAgy traces minimalism's roots in early 20th-century Russian avant-garde. The essay provides historical context for 1960s minimalism—showing how Malevich, Tatlin, and Rodchenko anticipated contemporary concerns with geometric abstraction, material presence, and art's social function.`
        },
        11: {
            number: 'ITEM 15-19',
            title: 'Visual/Conceptual Works',
            subtitle: 'Various Artists',
            text: `Collection including Michael Butor's bilingual poem "Conditionnement"/"Repair," Dan Graham's conceptual poetry, Sol Lewitt's installation documentation, Mel Bochner's three-dimensional grid study, and Brian O'Doherty's performance piece. Each work investigates systems, structures, and conceptual frameworks rather than traditional aesthetic pleasure. Together they demonstrate conceptual art's diverse practices and shared concerns with process, documentation, and dematerialization.`
        },
        12: {
            number: 'ITEM 20-21',
            title: 'Musical Scores',
            subtitle: 'Morton Feldman, John Cage',
            text: `Printed musical scores by Feldman and Cage. The scores themselves become visual objects—notation as graphic design. Feldman's score shows his approach to duration and density. Cage's graphic score challenges traditional notation. By including scores alongside recordings, ASPEN presents multiple ways of experiencing musical works—as sound, as visual object, as conceptual instruction.`
        },
        13: {
            number: 'ITEM 22',
            title: 'Drawings',
            subtitle: 'Tony Smith',
            text: `Tony Smith's documentation of "Maze" project—drawings revealing the sculpture's geometric logic and modular construction. The drawings complement the cardboard model, showing different ways of understanding three-dimensional form. Documentation becomes artwork; process becomes content. Exemplifies minimalism's interest in making artistic decisions visible and systematic.`
        },
        14: {
            number: 'ITEM 23',
            title: 'Translation',
            subtitle: 'Richard Howard',
            text: `Richard Howard's English translation of Alain Robbe-Grillet excerpt from "Jealousy." The translation accompanies the recording, allowing readers to follow Robbe-Grillet's precise, objective prose. Howard, major translator of French literature, makes nouveau roman accessible to English readers. The combination of recording and printed translation creates multimedia reading experience.`
        },
        15: {
            number: 'ITEM 24',
            title: 'Film Reel',
            subtitle: 'Richter, Moholy-Nagy, Morris, VanDerBeek, Rauschenberg',
            text: `Super-8mm film reel featuring four short films by Hans Richter, László Moholy-Nagy, Robert Morris with Stan VanDerBeek, and Robert Rauschenberg. The selection spans avant-garde film history from 1920s abstract cinema to 1960s minimalist performance documentation. Morris and Rauschenberg connect minimalist sculpture to time-based media. The reel demonstrates ASPEN's multimedia ambition—including actual film alongside recordings, texts, and objects.`
        },
        16: {
            number: 'ITEM 28',
            title: 'Advertisements Folder',
            subtitle: 'Various',
            text: `Multiple promotional materials and subscription forms. Final advertising materials in ASPEN's run. The folder's minimal design reflects issue's overall aesthetic. After this double issue, ASPEN fully commits to ad-free publication. The presence of commercial materials in this conceptually rigorous issue creates productive tension between art and commerce.`
        }
    },

    6: {
        // ISSUE 6A - PERFORMANCE ART ISSUE (1968-69)
        1: {
            number: 'ITEM 1',
            title: 'Envelope',
            subtitle: 'Ralph Ortiz',
            text: `Mailing envelope (7.5 x 10.5 inches) designed by Ralph Ortiz. Unlike previous boxed issues, Issue 6A arrives as portfolio in envelope—reflecting its documentary nature and guerrilla aesthetic. The envelope format suggests informal distribution, democratic access, and performance art's ephemeral character. Ortiz, destruction artist and performance pioneer, sets tone for issue focused on Judson Gallery's experimental performance scene.`
        },
        2: {
            number: 'ITEM 2',
            title: 'Peace Object',
            subtitle: 'Lil Picard',
            text: `Collage and notes by Lil Picard dated October 20, 1967. Picard's assemblage combines found materials, text fragments, and visual elements. Her "Peace Object" responds to Vietnam War, connecting performance art to political activism. The work exemplifies Fluxus-influenced approach—art as social intervention, aesthetic gesture as political statement. Picard's contribution represents female voice in male-dominated performance art scene.`
        },
        3: {
            number: 'ITEM 3',
            title: 'Sky/Change',
            subtitle: 'Geoffrey Hendricks',
            text: `Geoffrey Hendricks' notes on a projected sky environment from Fall 1967. Hendricks proposes large-scale environmental work using sky as medium. The piece exists as proposal and documentation rather than realized object—exemplifying conceptual art's dematerialization. Hendricks' sky pieces connect earth art, conceptual art, and performance, investigating scale, duration, and natural phenomena as artistic materials.`
        },
        4: {
            number: 'ITEM 4',
            title: 'No',
            subtitle: 'Kate Millett',
            text: `Kate Millett's event notes for Judson Gallery performance (October 21, 1967). Millett, later famous for "Sexual Politics," presents early performance work. Her piece "No" likely addresses gender, power, and refusal. The documentation preserves ephemeral performance through description and instruction. Connects early feminist consciousness to performance art's investigation of body, identity, and social roles.`
        },
        5: {
            number: 'ITEM 5',
            title: 'Push and Pull: A Furniture Comedy for Hans Hoffman',
            subtitle: 'Allan Kaprow',
            text: `Allan Kaprow's performance description. Kaprow, inventor of "Happenings," creates participatory event using furniture as sculptural material. The title references Hans Hofmann's push-pull theory of pictorial space—Kaprow translates painting concepts to three-dimensional performance. His work emphasizes process, participation, and everyday materials. Documentation describes actions rather than showing results—performance exists in description and memory.`
        },
        6: {
            number: 'ITEM 6',
            title: 'Program Notes for "Soft Transformations"',
            subtitle: 'Nam June Paik, Charlotte Moorman, Takahiko Iimura, Jud Yalkut',
            text: `Documentation of evening featuring Nam June Paik and Charlotte Moorman's collaboration, Takahiko Iimura's work, and films by Jud Yalkut. Paik and Moorman's performances combine music, video, and body art—pioneering video art and multimedia performance. The program represents intersection of performance, technology, and expanded cinema. Documents crucial moment in video art's emergence.`
        },
        7: {
            number: 'ITEM 7',
            title: 'The Diagram of Projection of "White Calligraphy"',
            subtitle: 'Takahiko Iimura',
            text: `Takahiko Iimura's performance notes from Judson Gallery, October 1967. Iimura's work investigates light, projection, and space—cinema without film, performance without performers. His diagrams show how projected light becomes sculptural medium. The piece connects minimalism, conceptual art, and expanded cinema. Documentation makes invisible light patterns visible through diagram and description.`
        },
        8: {
            number: 'ITEM 8',
            title: 'Summer in Easthampton Letter',
            subtitle: 'Ken Jacobs',
            text: `Ken Jacobs' descriptive letter to John Hendricks regarding film experimentation during summer in East Hampton. Jacobs discusses technical processes, aesthetic discoveries, and creative community. The correspondence format makes private artistic discussion public. Jacobs' shadow play and projection experiments anticipate his later "Nervous System" performances. Letter preserves moment of artistic discovery and technical innovation.`
        },
        9: {
            number: 'ITEM 9',
            title: 'Viking Dada',
            subtitle: 'Al Hansen',
            text: `Al Hansen's illustrated collage on provo action. Hansen, Fluxus artist and happening pioneer, documents European anarchist youth movement. His collage technique—combining found images, text, and drawing—extends Dada collage tradition. The piece connects 1960s political activism to historical avant-garde. Hansen's work bridges abstract expressionism, happenings, Fluxus, and political art.`
        },
        10: {
            number: 'ITEM 10',
            title: 'Divisions and Rubble',
            subtitle: 'Carolee Schneemann',
            text: `Carolee Schneemann's performance notes from Judson Gallery. Schneemann, pioneering feminist performance artist, uses body as material and medium. Her performances investigate gender, sexuality, and embodiment. "Divisions and Rubble" likely addresses fragmentation, destruction, and reconstruction. Documentation preserves challenging, controversial work addressing taboo subjects through visceral performance.`
        },
        11: {
            number: 'ITEM 11',
            title: 'Heavy Yoga',
            subtitle: 'Steve Rose',
            text: `Steve Rose's performance description from November 28, 1967. "Heavy Yoga" suggests fusion of Eastern spiritual practices with Western performance art. The piece likely investigates physical endurance, consciousness alteration, and body-mind relationships. Reflects performance art's engagement with non-Western philosophies and practices. Documentation describes durational performance and its effects.`
        },
        12: {
            number: 'ITEM 12',
            title: 'Destruction Theater Manifesto',
            subtitle: 'Ralph Ortiz',
            text: `Ralph Ortiz's performance notes and theoretical statement. Ortiz's "destruction art" uses violent gestures—smashing objects, destroying materials—as cathartic performance. His manifesto articulates destruction's creative and therapeutic potential. The work addresses violence, anger, and transformation. Connects to Vienna Actionism and other aggressive performance practices. Destruction becomes creation; violence becomes ritual.`
        },
        13: {
            number: 'ITEM 13',
            title: 'Labyrinths and Psychological Stress',
            subtitle: 'Jean Toche',
            text: `Jean Toche's performance documentation. Toche, Guerrilla Art Action Group co-founder, creates work investigating psychological states and social control. His labyrinth performances trap participants in disorienting spaces, examining anxiety, confusion, and power dynamics. The work combines minimalist spatial investigation with psychological experimentation. Documentation describes both physical structure and psychological effects.`
        },
        14: {
            number: 'ITEM 14',
            title: 'Deteriorations',
            subtitle: 'Bici Hendricks',
            text: `Bici Hendricks' notes documenting performance focused on decay, entropy, and transformation. "Deteriorations" likely investigates natural processes—decomposition, aging, breakdown. The work reflects conceptual art's interest in time-based change and system theory. Connects to Robert Smithson's entropy investigations and process art's emphasis on transformation over static objects.`
        },
        15: {
            number: 'ITEM 15',
            title: 'Some Notes',
            subtitle: 'Jon Hendricks',
            text: `Jon Hendricks' concluding notes dated February 7, 1969. As editor, Hendricks reflects on Judson Gallery scene and performance art's development. His notes provide context for documented works and assess performance art's significance. The editorial voice frames diverse performances as coherent movement. Documents crucial moment in performance art history—transition from happenings to conceptual performance.`
        }
    },

    7: {
        // ISSUE 7 - BRITISH ISSUE (1970)
        1: {
            number: 'ITEM 1',
            title: 'Box',
            subtitle: 'Richard Smith & John Kosh',
            text: `Hinged container designed by Richard Smith, ships flat and assembles to contain sections 2-14. Edited by Mario Amaya, designed by John Kosh. The collapsible box format references British Pop Art and mod aesthetics. Smith, British Pop painter, brings his understanding of commercial design and fine art to the container. The flat-pack design anticipates contemporary concerns with shipping, storage, and democratic distribution.`
        },
        2: {
            number: 'ITEM 2',
            title: 'British Knickers',
            subtitle: 'Ossie Clark',
            text: `A sewing pattern by fashion designer Ossie Clark. The inclusion of clothing pattern extends ASPEN's democratic, participatory approach—readers can create their own garments. Clark, leading figure in "Swinging London" fashion, represents British style's international influence. The pattern transforms haute couture into DIY project, connecting high fashion to countercultural values of self-sufficiency and creative participation.`
        },
        3: {
            number: 'ITEM 3',
            title: 'Order Form',
            subtitle: 'Various',
            text: `Standard subscription and ordering materials. The administrative document gains artistic resonance within ASPEN's conceptual framework. Order forms, like all printed matter in the issue, become design objects. The prosaic function sits alongside experimental art, continuing ASPEN's investigation of different types of printed communication and their aesthetic dimensions.`
        },
        4: {
            number: 'ITEM 4',
            title: 'The Gay Atomic Coloring Book',
            subtitle: 'Eduardo Paolozzi',
            text: `Illustrated coloring book by Pop Art pioneer Eduardo Paolozzi. The format appropriates children's activity books for adult artistic and political commentary. Paolozzi's collage aesthetic combines technological imagery, mass media references, and surreal juxtapositions. The participatory format invites readers to complete the work through coloring—democratizing art-making while investigating visual culture, technology, and atomic age anxieties.`
        },
        5: {
            number: 'ITEM 5',
            title: 'Five Essays and One Fiction',
            subtitle: 'Various Contributors',
            text: `24-page book featuring analytical essays on contemporary British culture including contributions on the London scene, subcultures, cinema, and poetry, plus an excerpt from J.G. Ballard's novel "Crash!" The collection surveys British cultural production across multiple domains. Ballard's proto-cyberpunk fiction explores technology, sexuality, and human psychology—prescient investigation of media culture's effects on consciousness and desire. The essays contextualize experimental fiction within broader cultural movements.`
        },
        6: {
            number: 'ITEM 6',
            title: 'Souvenirs 1',
            subtitle: 'Peter Blake',
            text: `Kitsch items curated by Pop Art founder Peter Blake. Blake's selection of tourist ephemera and mass-produced souvenirs investigates British popular culture and collective memory. The objects—postcards, trinkets, commercial ephemera—become art through curatorial framing. Blake's approach questions distinctions between high and low culture, original and reproduction, art object and commodity. The souvenirs document British identity as constructed through commercial imagery.`
        },
        7: {
            number: 'ITEM 7',
            title: 'Souvenirs 2',
            subtitle: 'Peter Blake',
            text: `Additional kitsch items curated by Peter Blake. The second collection extends Blake's investigation of British popular culture through found objects and mass-produced imagery. Together, the two souvenir selections create archive of vernacular culture—the unofficial Britain of seaside holidays, commemorative plates, and tourist attractions. Blake elevates everyday objects to artistic status through selection and presentation.`
        },
        8: {
            number: 'ITEM 8',
            title: 'The Lennon Diary 1969',
            subtitle: 'John Lennon',
            text: `Facsimile pocket diary written by John Lennon in November 1968, presenting speculative future entries for 1969. Lennon's diary combines autobiography, fiction, and conceptual art. The future-diary format creates temporal paradox—past text describing future events, written past present. Lennon's entries document Beatles' dissolution, personal relationships, and cultural commentary. The handwritten facsimile preserves intimacy while allowing mass distribution—personal document as published artwork.`
        },
        9: {
            number: 'ITEM 9',
            title: 'Lyrics Folder',
            subtitle: 'Various',
            text: `Enclosure for items 10-11 with printed text from recordings. The folder allows readers to follow lyrics while listening to phonograph recordings. The visual-sonic combination creates multimedia reading-listening experience. Typography and layout transform song lyrics into visual poetry. The folder format frames popular music as literary text deserving close reading and critical attention.`
        },
        10: {
            number: 'ITEM 10',
            title: 'Phonograph Recording 1',
            subtitle: 'John Tavener & Christopher Logue',
            text: `Recording featuring John Tavener's "Three Songs for Surrealists" and Christopher Logue's poetry performances. Tavener, avant-garde classical composer, sets surrealist texts to experimental vocal music. Logue, experimental poet and screenwriter, performs his own work. The pairing connects literary experiment to musical innovation. Both artists investigate language's sonic dimensions—words as sound material beyond semantic content.`
        },
        11: {
            number: 'ITEM 11',
            title: 'Phonograph Recording 2',
            subtitle: 'Yoko Ono & John Lennon',
            text: `Recording featuring Yoko Ono's previously unreleased vocal performances and John Lennon's "Radio Play." Ono's avant-garde vocalizations extend her Fluxus practice—using voice as pure sound, untethered from language. Lennon's piece investigates radio as medium and form. The collaboration documents their artistic partnership and mutual influence. Ono's experimental approach challenges pop music conventions; Lennon applies avant-garde strategies to popular formats.`
        },
        12: {
            number: 'ITEM 12',
            title: 'Europa & Her Bull',
            subtitle: 'John Furnival',
            text: `Typographical triptych by concrete poet John Furnival. The work uses letterforms as visual material, investigating typography's aesthetic and conceptual possibilities. Furnival's treatment of the Europa myth through concrete poetry connects classical subject to contemporary form. Text becomes image; reading becomes viewing. The triptych format references traditional painting while using language as primary medium.`
        },
        13: {
            number: 'ITEM 13',
            title: 'Wave/rock',
            subtitle: 'Ian Hamilton Finlay',
            text: `Concrete poetry by Ian Hamilton Finlay. Finlay, pioneering concrete and visual poet, investigates language's material properties. His minimal texts compress meaning into few words, investigating typography, spacing, and visual arrangement. The nautical references connect to Finlay's lifelong engagement with maritime themes. Concrete poetry makes language physical—words as objects in space rather than transparent vehicles for meaning.`
        },
        14: {
            number: 'ITEM 14',
            title: 'Notes on Rumpelstiltskin',
            subtitle: 'David Hockney',
            text: `Illustrations and notes by David Hockney on the Rumpelstiltskin fairy tale. Hockney, major British Pop painter, interprets traditional narrative through contemporary visual sensibility. His drawings combine precise observation with playful fantasy. The notes add conceptual dimension to visual imagery. Hockney's treatment of fairy tale connects childhood narrative to adult artistic practice, investigating storytelling across verbal and visual media.`
        }
    },

    8: {
        // ISSUE 8 - FLUXUS ISSUE (1970-71)
        1: {
            number: 'ITEM 1',
            title: 'Folder',
            subtitle: 'Jo Baer',
            text: `Editorial materials with cover painting by minimalist painter Jo Baer. Edited by Dan Graham, designed by George Maciunas. The folder format reflects Fluxus aesthetic—democratic, unpretentious, accessible. Baer's minimal painting provides visual anchor for issue exploring Fluxus movement's interdisciplinary practices. Maciunas, Fluxus founder, brings movement's design sensibility to ASPEN—clean typography, functional layout, anti-art stance.`
        },
        2: {
            number: 'ITEM 2',
            title: 'In Place of a Lecture',
            subtitle: 'Eleanor Antin & David Antin',
            text: `"Three Musics for Two Voices" by Eleanor and David Antin. The Antins, conceptual artists and poets, create text-performance investigating language, voice, and dialogue. Their work blurs boundaries between poetry, performance, and conceptual art. The piece addresses artistic collaboration, gender dynamics, and verbal interaction. The lecture format ironically frames anti-academic content—challenging institutional knowledge production.`
        },
        3: {
            number: 'ITEM 3',
            title: 'Hot/Cold Book',
            subtitle: 'Terry Atkinson & Michael Baldwin',
            text: `Comparative terms and hierarchies by Art & Language founders Terry Atkinson and Michael Baldwin. The conceptual work investigates how language structures thought and establishes categories. Binary oppositions reveal cultural assumptions and power relations. Art & Language's linguistic investigations parallel Fluxus interest in scores, instructions, and conceptual frameworks. The work questions what art can be—privileging idea over object.`
        },
        4: {
            number: 'ITEM 4',
            title: 'Musical Score',
            subtitle: 'Philip Glass',
            text: `"1 + 1 for One Player and Amplified Table-Top" by minimalist composer Philip Glass. The score exemplifies Glass's systematic, additive approach to composition. Simple mathematical processes generate complex musical structures. The amplified table-top makes everyday object into instrument. Glass's minimalism connects to Fluxus event scores and conceptual art's investigation of systems, rules, and processes.`
        },
        5: {
            number: 'ITEM 5',
            title: 'Phonograph Recording',
            subtitle: 'Jackson MacLow & La Monte Young',
            text: `Two compositions—Jackson MacLow's chance-generated poetry performance and La Monte Young's drone study. MacLow uses chance operations to generate text, removing authorial control. Young's sustained tones investigate acoustic phenomena and listening itself. Both artists employ systematic procedures producing unexpected results. The pairing connects experimental poetry to avant-garde music through shared conceptual approaches.`
        },
        6: {
            number: 'ITEM 6',
            title: 'Sculptures/Audio',
            subtitle: 'Richard Serra & Steve Reich',
            text: `Richard Serra's sculptural project description and Steve Reich's audio study documentation. Serra's process-based approach investigates material properties, gravity, and physical forces. Reich's phase pieces use systematic procedures to generate complex sonic textures. Both artists emphasize process over product, system over expression. The pairing connects minimalist sculpture to minimal music through shared methodologies.`
        },
        7: {
            number: 'ITEM 7',
            title: 'Notes',
            subtitle: 'La Monte Young',
            text: `La Monte Young's technical notes on oscillating sound environments. Young's investigations of sustained tones, harmonic overtones, and acoustic phenomena pioneer sound installation art. His precise documentation of frequencies, durations, and acoustic spaces treats sound as sculptural material. The notes make invisible sonic phenomena visible through measurement and description. Science and art merge in Young's systematic explorations.`
        },
        8: {
            number: 'ITEM 8',
            title: 'Three Distributions',
            subtitle: 'Yvonne Rainer',
            text: `Movement and visual materials by choreographer Yvonne Rainer. Rainer's postmodern dance investigates ordinary movement, pedestrian gesture, and tasklike activity. Her work rejects virtuosity and theatrical spectacle. "Three Distributions" likely documents choreographic scores or performance instructions. Rainer's conceptual approach parallels Fluxus event scores—dance as idea, movement as system. Documentation replaces ephemeral performance.`
        },
        9: {
            number: 'ITEM 9',
            title: 'Art & Vision',
            subtitle: 'Jo Baer',
            text: `Essay by minimalist painter Jo Baer on perception principles. Baer's theoretical writing articulates minimalism's phenomenological concerns—how viewers experience art objects in real space and time. Her investigation of edge, field, and optical effects connects painting to perceptual psychology. The essay demonstrates artists' engagement with theory—making practice transparent through critical reflection.`
        },
        10: {
            number: 'ITEM 10',
            title: 'Poetry Instructions',
            subtitle: 'Jackson MacLow',
            text: `Jackson MacLow's guide to simultaneous performance poetry with detachable cards. The cards provide instructions for chance-based, multi-voiced poetry performances. MacLow's scores democratize poetry—anyone can perform by following procedures. Chance operations remove authorial control. Simultaneous voices create complex sonic textures. The participatory format transforms readers into performers, activating conceptual scores through realization.`
        },
        11: {
            number: 'ITEM 11',
            title: 'Environmental Works',
            subtitle: 'Dennis Oppenheim & Robert Morris',
            text: `Large-scale projects by earthwork artist Dennis Oppenheim and sculptor Robert Morris. Oppenheim's landscape interventions use earth as medium, investigating scale, duration, and site. Morris's environmental pieces extend sculpture into architectural space. Both artists move art outside gallery/museum contexts. Documentation becomes primary artwork—photographs and texts making inaccessible works accessible. Earth art's engagement with ecology, process, and temporality resonates with Fluxus anti-object stance.`
        },
        12: {
            number: 'ITEM 12',
            title: 'Narrative Text',
            subtitle: 'Robert Smithson',
            text: `Robert Smithson's geophotographic fiction. Smithson, pioneering earth artist and theorist, creates hybrid text combining geology, photography, and narrative. His writing investigates entropy, deep time, and geological processes. Smithson's conceptual approach connects earth art to literary experiment. The text performs entropy through fragmentation, digression, and dissolution of conventional structure. Writing becomes another site for artistic investigation.`
        },
        13: {
            number: 'ITEM 13',
            title: 'Photography',
            subtitle: 'Edward Ruscha',
            text: `Edward Ruscha's parking lot documentation. Ruscha's deadpan photographs of vernacular landscape extend his conceptual photography practice. His systematic documentation of ordinary subjects—gas stations, apartments, parking lots—treats photography as information system rather than aesthetic medium. The serial format and neutral style connect to conceptual art's investigation of administrative aesthetics, systems, and indexical documentation. Photography as data collection rather than expressive art.`
        },
        14: {
            number: 'ITEM 14',
            title: 'Subscription Form',
            subtitle: 'Various',
            text: `Standard administrative document. The subscription form's inclusion within conceptual art context transforms functional object into aesthetic consideration. All printed matter becomes potential artwork. The form's typography, layout, and language gain artistic significance through framing. Reflects Fluxus and conceptual art's investigation of different communication modes and their visual, social, and economic dimensions.`
        }
    },

    10: {
        // ISSUE 10 - ASIA ISSUE (1971)
        1: {
            number: 'ITEM 1',
            title: 'Clearing Autumn Skies Over Mountains and Valleys',
            subtitle: 'Kuo Hsi & Allen Atwell',
            text: `Painting by Chinese master Kuo Hsi (1020-1090) with essay by Allen Atwell. The Northern Song landscape exemplifies classical Chinese painting's philosophical and aesthetic principles. Atwell's essay explicates the work's cultural context, symbolic meanings, and artistic techniques. The inclusion introduces readers to Asian artistic traditions, connecting historical masterworks to contemporary art concerns with perception, nature, and spiritual dimensions of aesthetic experience.`
        },
        2: {
            number: 'ITEM 2',
            title: 'Thou Art That',
            subtitle: 'Michael Thomas & Kenneth Metzner',
            text: `Essay on Hinduism by Michael Thomas with five temple sculpture photographs by Kenneth Metzner. The text examines Hindu philosophical concepts, religious practices, and artistic traditions. Metzner's photographs document temple architecture and sculpture. Together, text and images introduce Hindu thought and art. The piece reflects counterculture's engagement with Eastern philosophy and ASPEN's final issue's focus on Asian spiritual and artistic traditions.`
        },
        3: {
            number: 'ITEM 3',
            title: 'The Yama Tanka',
            subtitle: 'Allen Atwell',
            text: `Essay on Tibetan hanging scroll by Allen Atwell. The thangka's iconography, symbolism, and ritual function receive detailed examination. Tibetan Buddhist art's complex visual language and spiritual purposes connect to contemporary interest in Tibetan Buddhism and meditation practices. The essay makes esoteric religious art accessible to Western readers while respecting its cultural and spiritual contexts.`
        },
        4: {
            number: 'ITEM 4',
            title: 'Indian Miniature Paintings',
            subtitle: 'Allen Atwell',
            text: `Text and photographs by Allen Atwell examining Indian miniature painting traditions. The essay explores diverse regional styles, narrative subjects, and technical methods. Indian miniatures' intricate detail, vibrant color, and narrative density demonstrate non-Western painting traditions. Atwell's selection and commentary introduce readers to major works and historical development of this rich artistic tradition.`
        },
        5: {
            number: 'ITEM 5',
            title: 'First Time Round',
            subtitle: 'Gary Snyder',
            text: `Zen retreat diaries by Beat poet and environmental activist Gary Snyder. Snyder's journal entries document meditation practice, Buddhist study, and contemplative experience. His writing connects Beat generation, environmental consciousness, and Buddhist practice. The diaries provide intimate view of Western practitioner engaging seriously with Zen Buddhism. Snyder's poetry and prose demonstrate how Asian philosophy influenced American counterculture and literature.`
        },
        6: {
            number: 'ITEM 6',
            title: 'Monkeys',
            subtitle: 'Hasegawa Tokaku',
            text: `Screen by Japanese master Hasegawa Tokaku (1539-1610) with unsigned note. The folding screen exemplifies Japanese painting's decorative beauty and observational precision. Monkeys—favorite subject in Japanese art—demonstrate Tokaku's ability to capture animal behavior and character. The screen format allows large-scale composition while remaining domestic object. Introduction to Japanese screen painting's aesthetic principles and cultural significance.`
        },
        7: {
            number: 'ITEM 7',
            title: 'Waves',
            subtitle: 'Ogata Korin',
            text: `Screen by Japanese decorative artist Ogata Korin (1658-1716) with Metropolitan Museum note. Korin's stylized wave patterns demonstrate Japanese decorative art's abstraction and rhythmic composition. His designs influenced modern art through simplified forms and bold patterns. The screen shows how Japanese artists abstracted natural forms into decorative motifs. Publication note connects ASPEN to museum collections and institutional knowledge.`
        },
        8: {
            number: 'ITEM 8',
            title: 'The Idea In the Brush and the Brush In the Idea',
            subtitle: 'Ching Ying',
            text: `Calligraphy with essay by Ching Ying. The piece examines Chinese calligraphy's aesthetic principles, philosophical dimensions, and technical mastery. Calligraphy as supreme Chinese art form demonstrates how writing becomes visual art. The essay explicates brushwork, composition, and expressive qualities. Connects to Western interest in abstract expressionism and gestural mark-making. Shows how different cultures conceptualize relationships between writing and visual art.`
        },
        9: {
            number: 'ITEM 9',
            title: 'A Mountain Village in Clearing Mist',
            subtitle: 'Ying Yu-Chien & Osvald Siren',
            text: `Painting by Chinese master Ying Yu-Chien with unsigned note and essay by art historian Osvald Sirén. The Chan Buddhist painting exemplifies "abbreviated" or spontaneous ink style. Minimal brushstrokes suggest landscape emerging from mist. Sirén's scholarship provides art historical context. The work demonstrates Chinese painting's spiritual dimensions and technical virtuosity. Connects to Zen aesthetics and minimal art's investigation of restraint and suggestion.`
        },
        10: {
            number: 'ITEM 10',
            title: 'Tagasode (Whose Sleeves?)',
            subtitle: 'Anonymous',
            text: `17th-century anonymous Japanese screen with unsigned note. "Tagasode" (whose sleeves?) screens depict kimono draped over clothing racks—suggesting absent wearers. The genre investigates presence through absence, identity through clothing. Decorative beauty combines with conceptual sophistication. The screens demonstrate Japanese art's ability to transform everyday subjects into aesthetic experiences. Anonymous authorship reflects traditional attitudes toward artistic creation.`
        },
        11: {
            number: 'ITEM 11',
            title: 'Noh and Kyogen Plays',
            subtitle: 'Anonymous',
            text: `17th-century anonymous Japanese screen with unsigned note. The screen depicts theatrical performance—Noh's austere drama and Kyogen's comic interludes. Japanese theater's stylization, restraint, and symbolic gestures influenced Western avant-garde theater. The screen documents performance while serving as decorative object. Demonstrates connections between visual art, performance, and cultural documentation in Japanese tradition.`
        },
        12: {
            number: 'ITEM 12',
            title: 'Treatise on Understanding',
            subtitle: 'Tung Ch\'i-ch\'ang',
            text: `Calligraphy by Chinese master Tung Ch'i-ch'ang (1555-1636) with kite-folding instructions. Tung's calligraphy exemplifies literati painting tradition—scholar-artists pursuing calligraphy, painting, and poetry. His theoretical writings influenced Chinese art history and criticism. The unexpected kite-folding instructions add playful, participatory element. Final ASPEN issue combines high art appreciation with hands-on activity, maintaining magazine's democratic, multimedia spirit through its conclusion.`
        }
    }
};

// Psychedelic color palettes (rhythm-based)
const colorSequence = [
    { bg: '#FF0000', text: '#000000', accent: '#CC0000' },
    { bg: '#00FF00', text: '#000000', accent: '#00CC00' },
    { bg: '#ff35bf', text: '#000000', accent: '#0088CC' },
    { bg: '#ffbf00', text: '#000000', accent: '#FFAA00' }
];

let currentColorIndex = 0;
let scrollProgress = 0;

// Open Goeralegan view with popup window
function openGoeralegonView() {
    const content = contentDB[1];
    if (!content) return;

    document.querySelector('.desktop').classList.remove('active');
    document.getElementById('experienceView').classList.add('active');

    initializeExperience(content);
}

function initializeExperience(content) {
    const headerSection = document.getElementById('headerSection');
    const contentSection = document.getElementById('contentSection');

    // Update window title
    document.getElementById('windowTitle').textContent = content.title;

    // Build header
    headerSection.innerHTML = `
        <div class="header-number">${content.number}</div>
        <div class="header-title">${content.title}</div>
        <div class="header-subtitle">by ${content.subtitle}</div>
    `;

    // Build text content FIRST
    contentSection.innerHTML = '<div id="textContent"></div>';
    const textContainer = document.getElementById('textContent');

    // Display text as one continuous block
    const textBlock = document.createElement('div');
    textBlock.className = 'text-block';
    textBlock.innerHTML = `<p>${content.text}</p>`;
    textContainer.appendChild(textBlock);

    // Add byline
    const byline = document.createElement('div');
    byline.className = 'byline';
    byline.innerHTML = `— ${content.subtitle}`;
    textContainer.appendChild(byline);

    // Add all images directly after text
    const images = [
        'https://ubu.com/aspen/aspen9/images/goeleregan01.gif',
        'https://ubu.com/aspen/aspen9/images/goeleregan02.gif',
        'https://ubu.com/aspen/aspen9/images/goeleregan03.gif',
        'https://ubu.com/aspen/aspen9/images/goeleregan04.gif',
        'https://ubu.com/aspen/aspen9/images/goeleregan05.gif'
    ];

    images.forEach(imgSrc => {
        const imageElement = document.createElement('div');
        imageElement.className = 'image-element';
        imageElement.innerHTML = `<img src="${imgSrc}" alt="Goeralegan">`;
        contentSection.appendChild(imageElement);
    });

    attachListeners(contentSection);
}

function attachListeners(contentSection) {
    const scrollContainer = document.getElementById('contentScroll');

    scrollContainer.addEventListener('scroll', () => {
        const canvas = document.getElementById('contentCanvas');
        scrollProgress = scrollContainer.scrollTop / (canvas.offsetHeight - scrollContainer.clientHeight);

        // Update color based on scroll progress
        const colorIndex = Math.floor(scrollProgress * colorSequence.length);
        if (colorIndex < colorSequence.length) {
            currentColorIndex = colorIndex;
            updateVisuals();
        }

        // Update scroll indicator
        const indicator = document.getElementById('scrollIndicator');
        indicator.textContent = `${Math.floor(scrollProgress * 100)}%`;
        indicator.style.opacity = 0.4 + Math.sin(Date.now() / 400) * 0.2;
    }, { passive: true });

    // Click anywhere to shift colors
    document.getElementById('contentScroll').addEventListener('click', (e) => {
        if (e.target.classList.contains('window-button')) return;
        triggerColorShift(e);
    });
}

function triggerColorShift(e) {
    const newIndex = Math.floor(Math.random() * colorSequence.length);
    currentColorIndex = newIndex;
    updateVisuals();

    // Create color burst at click
    createBurst(e.clientX, e.clientY);
}

function updateVisuals() {
    const colors = colorSequence[currentColorIndex];

    document.getElementById('colorBase').style.backgroundColor = colors.bg;

    // Update all text colors
    document.querySelectorAll('.header-number, .header-title, .header-subtitle').forEach(el => {
        el.style.color = colors.text;
    });

    document.querySelectorAll('.text-block p, .byline').forEach(el => {
        el.style.color = colors.text;
    });
}

function createBurst(x, y) {
    const colors = colorSequence[currentColorIndex];
    const burst = document.createElement('div');
    burst.className = 'color-burst';
    burst.style.cssText = `
        left: ${x}px;
        top: ${y}px;
        width: 80px;
        height: 80px;
        background: radial-gradient(circle, ${colors.accent} 0%, transparent 70%);
        animation: burstAnim 0.7s ease-out forwards;
    `;

    document.body.appendChild(burst);
    setTimeout(() => burst.remove(), 700);
}

// Add burst animation
const burstStyle = document.createElement('style');
burstStyle.innerHTML = `
    @keyframes burstAnim {
        0% {
            width: 80px;
            height: 80px;
            opacity: 1;
            transform: translate(-50%, -50%);
        }
        100% {
            width: 400px;
            height: 400px;
            opacity: 0;
            transform: translate(-50%, -50%);
        }
    }
`;
document.head.appendChild(burstStyle);

// Initialize visuals
updateVisuals();

// Close content
function closeContent() {
    document.querySelector('.desktop').classList.add('active');
    document.getElementById('experienceView').classList.remove('active');
    currentItem = null;
    currentViewMode = 'preview';
}


// ============================================
// FILE SYSTEM - Double-click file opening and preview
// ============================================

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

    // Then check panelType for content that uses text type but is actually audio/video
    // if (file.panelType) {
    //     if (file.panelType.includes('audio')) return 'audio';
    //     if (file.panelType.includes('video')) return 'video';
    //     if (file.panelType.includes('image')) return 'image';
    //     if (file.panelType.includes('form')) return 'text';
    // }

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
    const currentMode = currentViewMode;

    // Update breadcrumb with current issue theme colors
    // Update breadcrumb with current issue theme colors
    const paneTitle = document.getElementById('paneTitle');
    const item = items.find(i => i.number === currentIssueNumber);
    const issueTitle = item ? item.title.toUpperCase() : `ISSUE ${currentIssueNumber}`;

    // Get item name from issueContents
    const issueItems = issueContents[currentIssueNumber] || [];
    const currentItem = issueItems.find(i => i.number === itemNumber);
    const itemName = currentItem ? currentItem.title.replace(/<br>/g, ' ') : '';
    const displayItemName = itemName ? `${itemNumber}. ${itemName}` : `Item ${itemNumber}`;

    // Add marker class to pane content
    const paneContent = document.getElementById('paneContent');
    if (paneContent) paneContent.classList.add('item-view-active');

    paneTitle.innerHTML = `
        <span class="pane-breadcrumb">
            <span class="pane-breadcrumb-item pane-breadcrumb-aspen" title="Return to Desktop">ASPEN</span>
            <span class="pane-breadcrumb-separator">›</span>
            <span class="pane-breadcrumb-item pane-breadcrumb-issue" id="navBreadcrumbIssue" title="Return to Issue">ISSUE ${currentIssueNumber} — ${issueTitle}</span>
            <span class="pane-breadcrumb-separator">›</span>
            <span class="pane-breadcrumb-item active">${displayItemName}</span>
        </span>
    `;

    // Re-attach ASPEN listener
    const aspenBreadcrumb = paneTitle.querySelector('.pane-breadcrumb-aspen');
    if (aspenBreadcrumb) {
        aspenBreadcrumb.addEventListener('click', (e) => {
            e.stopPropagation();
            closeIssuePane();
        });
    }

    // Attach ISSUE listener
    const breadcrumbIssue = document.getElementById('navBreadcrumbIssue');
    if (breadcrumbIssue) {
        breadcrumbIssue.addEventListener('click', (e) => {
            e.stopPropagation();
            if (window.exitItemView) {
                exitItemView();
            } else {
                // Fallback if function not found
                openIssuePane(currentIssueNumber);
            }
        });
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

// Exit item view and return to issues
function exitItemView() {
    const paneTitle = document.getElementById('paneTitle');
    paneTitle.textContent = 'ISSUE CONTENTS';

    const container = document.getElementById('paneFoldersContainer');
    container.innerHTML = '';

    // Re-display issues in current view mode
    displayIssueContents(currentViewMode);
    currentItemFolder = null;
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
        grid-auto-rows: minmax(120px, auto);
        gap: 16px;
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
                background: rgba(255,255,255,0.9);
                color: #000;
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
            thumb.style.color = '#fff';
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

// Display files in columns view (third column) as image folders
function displayFilesInColumnsMode(itemNumber, containerSelector) {
    // Get current issue theme
    const paneTitle = document.getElementById('paneTitle');
    const issueMatch = paneTitle?.textContent.match(/ISSUE (\d+)/);
    const currentIssueNumber = issueMatch ? parseInt(issueMatch[1]) : null;
    const theme = currentIssueNumber && issueThemes[currentIssueNumber] ? issueThemes[currentIssueNumber] : null;
    const themeColor = theme ? theme.primaryColor : '#FF8C00';
    const themeSecondary = theme ? theme.secondaryColor : '#FFB400';

    // Get item name from issueContents
    const issueItems = issueContents[currentIssueNumber] || [];
    const currentItem = issueItems.find(i => i.number === itemNumber);
    const itemName = currentItem ? currentItem.title.replace(/<br>/g, ' ') : '';
    const displayItemName = itemName ? `${itemNumber}. ${itemName}` : `Item ${itemNumber}`;

    const key = `${currentIssueNumber}-${itemNumber}`;
    const files = itemFiles[key];
    if (!files) return;

    // Create or get files column
    let filesColumn = document.querySelector('.files-column.active');
    if (!filesColumn) {
        const container = document.querySelector(containerSelector);
        filesColumn = document.createElement('div');
        filesColumn.className = 'files-column active';
        container.appendChild(filesColumn);
    } else {
        filesColumn.innerHTML = '';
    }

    // Add breadcrumb
    const breadcrumb = document.createElement('div');
    breadcrumb.className = 'breadcrumb';
    breadcrumb.innerHTML = `
        <span class="breadcrumb-item" onclick="clearFilesColumnView()">${displayItemName}</span>
        <span class="breadcrumb-separator">›</span>
        <span class="breadcrumb-item">FILES</span>
    `;
    filesColumn.appendChild(breadcrumb);

    // Create grid for image folders
    const fileGrid = document.createElement('div');
    fileGrid.style.cssText = `
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(90px, 1fr));
        grid-auto-rows: minmax(100px, auto);
        gap: 12px;
        padding: 12px;
        overflow-y: auto;
        flex: 1;
    `;

    // Add files as image folders
    files.forEach(file => {
        const folderItem = document.createElement('div');
        folderItem.className = 'image-folder-item';

        // Set sizing
        const sizeMap = {
            small: 80,
            medium: 100,
            large: 130
        };
        const folderSize = sizeMap[file.size] || 100;

        folderItem.style.cssText = `
            width: ${folderSize}px;
            height: ${folderSize}px;
        `;

        // Set background image for image files using CSS variable
        if (file.type === 'image') {
            folderItem.style.setProperty('--folder-bg', `url('${file.url}')`);
        } else {
            // For text files, set gradient using theme colors
            folderItem.style.background = `linear-gradient(135deg, ${themeColor} 0%, ${themeSecondary} 100%)`;
        }

        // Create label
        const label = document.createElement('div');
        label.className = 'image-folder-label';
        const fileName = file.name.replace(/\.[^/.]+$/, "");
        label.textContent = fileName;
        folderItem.appendChild(label);

        // Click handler - mobile: single tap opens, desktop: click selects
        folderItem.addEventListener('click', (e) => {
            e.stopPropagation();
            fileGrid.querySelectorAll('.image-folder-item').forEach(f => {
                f.classList.remove('selected');
            });
            folderItem.classList.add('selected');

            // On mobile: single tap opens directly
            if (isMobile() || isTouchDevice) {
                setTimeout(() => {
                    openAllFilePanes(itemNumber);
                }, 150);
            }
        });

        // Double-click to open ALL files in this item (desktop only)
        folderItem.addEventListener('dblclick', (e) => {
            e.stopPropagation();
            if (isMobile() || isTouchDevice) return;
            openAllFilePanes(itemNumber);
        });

        fileGrid.appendChild(folderItem);
    });

    filesColumn.appendChild(fileGrid);
}

// Track currently open item number
let currentOpenItemNumber = null;

function openAllFilePanes(itemNumber) {
    const key = `${currentIssueNumber}-${itemNumber}`;
    const files = itemFiles[key];
    if (!files) {
        console.log(`No files found for issue ${currentIssueNumber}, item ${itemNumber}`);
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
        console.log(`Panels for item ${itemNumber} already open`);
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

    // If only one file, center it on screen
    if (files.length === 1) {
        const file = files[0];
        // Use a default size for centering calculation
        const defaultWidth = 240;
        const defaultHeight = 200;

        const position = {
            x: (viewportWidth - defaultWidth) / 2,
            y: (viewportHeight - defaultHeight) / 2 - 20,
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

function createFloatingPanelAtPosition(file, itemNumber, position) {
    const container = document.getElementById('floatingPanelsContainer');
    if (!container) {
        console.error('Floating panels container not found!');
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
    let baseSize;
    if (file.panelSize) {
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
    // Add panel-animated class for issue-specific opening animations
    panel.className = `file-panel${panelTypeClass} panel-animated`;
    // Use consistent ID based on issue, item, and file index for position saving
    const fileIndex = position.z % 1000; // Use z-index as proxy for file order
    panel.id = `panel-issue${currentIssueNumber}-item${itemNumber}-${fileIndex}`;
    // On mobile/tablet, don't set any sizing - CSS handles full width and auto height
    if (!isMobile() && !isTablet()) {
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
                const responsiveImgSize = getResponsiveSize(sizeChoice.maxW, sizeChoice.maxH);

                let imgWidth = responsiveImgSize.width;
                let imgHeight = imgWidth / imgAspectRatio;

                if (imgHeight > responsiveImgSize.height) {
                    imgHeight = responsiveImgSize.height;
                    imgWidth = imgHeight * imgAspectRatio;
                }

                // Add space for header (image will fill the rest with object-fit: cover)
                const totalPanelWidth = imgWidth + 6; // minimal padding since image fills
                const totalPanelHeight = imgHeight + 50; // space for header only

                // On mobile/tablet, don't set sizing - CSS handles full width and auto height
                if (!isMobile() && !isTablet()) {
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
}

function openFileWithSize(itemNumber, fileId, sizeHint) {
    console.log('openFileWithSize called:', itemNumber, fileId, sizeHint);
    const key = `${currentIssueNumber}-${itemNumber}`;
    const files = itemFiles[key];
    if (!files) {
        console.error('No files found for issue', currentIssueNumber, 'item:', itemNumber);
        return;
    }

    const file = files.find(f => f.id === fileId);
    if (!file) {
        console.error('File not found with id:', fileId);
        return;
    }

    console.log('Creating floating panel for file:', file);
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
        console.error('Floating panels container not found!');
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
    panel.style.zIndex = zIndex;
    // Use file's panelSize if specified, otherwise use random size
    const baseSize = file.panelSize || randomSize;
    // Apply responsive scaling
    const finalSize = getResponsiveSize(baseSize.width, baseSize.height);
    // On mobile/tablet, don't set any sizing - CSS handles full width and auto height
    if (!isMobile() && !isTablet()) {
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
                // Base on a reasonable minimum but respect aspect ratio - with responsive scaling
                const baseMaxWidth = 280;
                const baseMaxHeight = 240;
                const responsiveMax = getResponsiveSize(baseMaxWidth, baseMaxHeight);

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

                // On mobile/tablet, don't set sizing - CSS handles full width and auto height
                if (!isMobile() && !isTablet()) {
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
    console.log('Calling attachTrackItemListeners for panel:', panel.id, 'panelType:', file.panelType);
    attachTrackItemListeners(panel);
}

// Function to attach double-click listeners to track items
function attachTrackItemListeners(panel) {
    const trackItems = panel.querySelectorAll('.track-item');
    console.log('attachTrackItemListeners - Found track items:', trackItems.length, 'in panel:', panel.id);

    trackItems.forEach((trackItem, index) => {
        // Get track info - check both inside track-info and as siblings
        const titleEl = trackItem.querySelector('.track-title');
        const linkEl = trackItem.querySelector('.track-link');
        const subtitleEl = trackItem.querySelector('.track-subtitle');

        // Get audio URL from href attribute
        const audioUrl = linkEl ? linkEl.getAttribute('href') : null;

        console.log(`Track ${index}:`, {
            title: titleEl?.textContent,
            url: audioUrl,
            linkEl: linkEl
        });

        // Check if it's an audio file URL
        if (audioUrl && audioUrl !== '#') {
            const trackTitle = titleEl ? titleEl.textContent.trim() : 'Audio Track';
            const trackDuration = subtitleEl ? subtitleEl.textContent.trim() : '';

            // Make track item draggable within panel
            makeTrackItemDraggable(trackItem, trackTitle, trackDuration, audioUrl);

            // Double-click on track item opens player
            trackItem.addEventListener('dblclick', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Double-click detected, opening player for:', trackTitle);
                openAudioPlayerPanel(trackTitle, trackDuration, audioUrl);
            });

            // Single click for selection
            trackItem.addEventListener('click', (e) => {
                e.stopPropagation();
                // Toggle selection
                trackItems.forEach(t => t.classList.remove('selected'));
                trackItem.classList.add('selected');
            });
        }
    });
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
        console.log(`Audio panel for ${title} already open`);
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

    // COMMENTED OUT: Maximize button event listener (not functional)
    // maxBtn.addEventListener('click', (e) => {
    //     e.stopPropagation();
    //     togglePanelFullscreen(panel.id);
    // });
    // Play/Pause button
    playBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (audioEl.paused) {
            audioEl.play().then(() => {
                playBtn.textContent = '❚❚';
                playBtn.classList.add('playing');
                waveformArea.classList.add('playing');
                if (vinylDisc) vinylDisc.classList.add('spinning');
            }).catch(err => console.log('Play error:', err));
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

// COMMENTED OUT: togglePanelFullscreen function (green maximize button not functional)
/*
function togglePanelFullscreen(panelId) {
    const panel = document.getElementById(panelId);
    if (!panel) return;

    panel.classList.toggle('fullscreen');

    // Store original position/size if entering fullscreen
    if (panel.classList.contains('fullscreen')) {
        // Save original inline styles
        panel.dataset.origLeft = panel.style.left;
        panel.dataset.origTop = panel.style.top;
        panel.dataset.origWidth = panel.style.width;
        panel.dataset.origHeight = panel.style.height;
        panel.dataset.origMaxHeight = panel.style.maxHeight;

        // Clear inline styles so CSS can take over
        // panel.style.left = '';
        // panel.style.top = '';
        // panel.style.width = '';
        // panel.style.height = '';
        // panel.style.maxHeight = '';
    } else {
        // Restore original position/size when exiting fullscreen
        // if (panel.dataset.origLeft !== undefined) {
        //     panel.style.left = panel.dataset.origLeft;
        //     panel.style.top = panel.dataset.origTop;
        //     panel.style.width = panel.dataset.origWidth;
        //     panel.style.height = panel.dataset.origHeight;
        //     panel.style.maxHeight = panel.dataset.origMaxHeight;
        // }
        if (panel.dataset.origLeft) {
            panel.style.left = panel.dataset.origLeft;
            panel.style.top = panel.dataset.origTop;
            panel.style.width = panel.dataset.origWidth;
            panel.style.maxHeight = panel.dataset.origHeight;
        }
    }
}
*/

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

    // Maximum size constraints (viewport boundaries)
    const maxWidth = window.innerWidth - 40;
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
    } catch (e) {
        console.error('Error reading form data:', e);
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
    } catch (e) {
        console.error('Error saving form data:', e);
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
    } catch (e) {
        console.error('Error clearing form data:', e);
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


// ============================================
// FILE PREVIEW CLOSE & NAVIGATION
// ============================================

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
    const primaryColor = theme ? theme.primaryColor : '#FF8C00';

    // Create breadcrumb with minimal style - entire thing is clickable to go back
    paneTitle.innerHTML = `<span style="cursor: pointer; display: inline-flex; align-items: center; gap: 8px; transition: all 0.2s ease;" id="navBreadcrumb">
        <span style="color: var(--theme-primary, ${primaryColor}); opacity: 0.7;">ISSUE ${currentIssueNumber}</span>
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

        // Double-click to open
        fileItem.addEventListener('dblclick', (e) => {
            console.log('Double-click detected on file:', file.name, file);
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


// ============================================
// AMBIENT BEHAVIORS SYSTEM
// ============================================
// This system creates the "alive" feeling in the interface.
//
// GENERAL BEHAVIORS: Apply to all of Aspen (neutral desktop)
// - Subtle breathing/floating of folders
// - Micro-movements that make the interface feel organic
// - The "colony of bacteria" effect on the main desktop
//
// SPECIFIC BEHAVIORS: Apply only when inside a particular issue
// - Each issue has its own movement personality
// - Movement characteristics match the artistic theme
// ============================================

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
    // Start with general behavior for desktop
    startAmbientBehaviors('general');

    console.log('[Ambient] Initialized with GENERAL behavior:', GENERAL_BEHAVIOR.description);
}

// Export for use in other modules
window.GENERAL_BEHAVIOR = GENERAL_BEHAVIOR;
window.ISSUE_BEHAVIORS = ISSUE_BEHAVIORS;
window.startAmbientBehaviors = startAmbientBehaviors;
window.stopAmbientBehaviors = stopAmbientBehaviors;
window.setAmbientMode = setAmbientMode;
window.initAmbientBehaviors = initAmbientBehaviors;
window.getCurrentBehaviorDescription = getCurrentBehaviorDescription;


// ============================================
// SCREENSAVER SYSTEM - BOUNCING FOLDERS
// ============================================

let screensaverTimeout;
let screensaverActive = false;
const SCREENSAVER_DELAY = 30000; // 30 seconds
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
        screensaverEl.style.background = '#FFFFFF';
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
        case 3: // Pop Art - Fast, snappy, energetic
            baseSpeed = 6;
            turbulence = 0.5;
            bounceEnergy = -1.2; // Extra bounce
            movementStyle = 'snappy';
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


// ============================================
// LOGO GLITCH ON MOUSE MOVEMENT
// ============================================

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

        // Navigation logic: Return to desktop
        const issuePane = document.getElementById('issuePane');
        if (issuePane && issuePane.classList.contains('active')) {
            // Close pane if open
            if (typeof closeIssuePane === 'function') {
                closeIssuePane();
            } else {
                // Fallback if function not found (unlikely)
                console.warn('closeIssuePane function not found');
                issuePane.classList.remove('active');
            }
        } else {
            // If already on desktop, maybe reset view or just do nothing (glitch only)
            // Just ensuring hash is empty to be safe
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
