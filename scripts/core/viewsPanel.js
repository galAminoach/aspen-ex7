// ------------------------------------------------------------
// viewsPanel.js
// Views panel (view mode selector)
// Lines 3121-3271 from script-old.js
// ------------------------------------------------------------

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

