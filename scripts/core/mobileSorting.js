// ------------------------------------------------------------
// mobileSorting.js
// Originally for grid-sorting, now repurposed for free-form mobile dragging
// ------------------------------------------------------------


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
