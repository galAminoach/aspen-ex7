// ------------------------------------------------------------
// storage.js
// Position saving/loading with localStorage
// Lines 96-131 from script-old.js
// ------------------------------------------------------------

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

