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

