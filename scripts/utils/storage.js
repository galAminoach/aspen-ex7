// ------------------------------------------------------------
// storage.js
// Position saving/loading with sessionStorage
// Positions persist during session but reset on page refresh
// ------------------------------------------------------------

// In-memory storage for icon positions (session-only, no localStorage)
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

