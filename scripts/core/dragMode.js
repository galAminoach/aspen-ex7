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
        item.classList.remove('wiggle', 'dragging');
    });
    document.querySelectorAll('.file-panel').forEach(panel => {
        panel.classList.remove('wiggle', 'dragging');
    });
}

// Exit drag mode when tapping on empty space
document.addEventListener('touchstart', (e) => {
    if (!isGlobalDragMode) return;

    const target = e.target;
    const isOnDraggable = target.closest('.folder-item') || target.closest('.file-panel');

    if (!isOnDraggable) {
        // Tapped outside - exit drag mode
        exitGlobalDragMode();
    }
}, { passive: true });

// Also exit on click for desktop testing
document.addEventListener('click', (e) => {
    if (!isGlobalDragMode) return;

    const target = e.target;
    const isOnDraggable = target.closest('.folder-item') || target.closest('.file-panel');

    if (!isOnDraggable) {
        exitGlobalDragMode();
    }
});

