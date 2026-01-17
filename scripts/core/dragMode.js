// ------------------------------------------------------------
// dragMode.js
// Global drag mode for mobile devices
// Lines 32-95 from script-old.js
// ------------------------------------------------------------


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
