// ------------------------------------------------------------
// viewsPanel.js
// Views panel (view mode selector)
// Lines 3121-3271 from script-old.js
// ------------------------------------------------------------

// Views Panel Functions - Small floating panel for view mode selection
function createViewsPanel() {
    // Remove existing panel if any
    const existingPanel = document.querySelector('.views-panel');
    if (existingPanel) {
        existingPanel.remove();
    }

    const panel = document.createElement('div');
    panel.className = 'views-panel';
    panel.id = 'views-panel';

    panel.innerHTML = `
        <button class="view-icon-btn" data-mode="gallery" title="Gallery">
            <svg fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
                <rect height="11" rx="1.5" width="16" x="4" y="4"></rect>
                <circle cx="7" cy="19" r="1"></circle>
                <circle cx="11" cy="19" r="1"></circle>
                <circle cx="15" cy="19" r="1"></circle>
                <circle cx="19" cy="19" r="1"></circle>
            </svg>
        </button>
        <button class="view-icon-btn" data-mode="columns" title="Columns">
            <svg fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
                <rect height="14" rx="1" width="4.5" x="4" y="5"></rect>
                <rect height="14" rx="1" width="4.5" x="9.75" y="5"></rect>
                <rect height="14" rx="1" width="4.5" x="15.5" y="5"></rect>
            </svg>
        </button>
        <button class="view-icon-btn" data-mode="list" title="List">
            <svg fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
                <line x1="10" x2="20" y1="7" y2="7"></line>
                <line x1="10" x2="20" y1="12" y2="12"></line>
                <line x1="10" x2="20" y1="17" y2="17"></line>
                <circle cx="5.5" cy="7" fill="currentColor" r="1.25"></circle>
                <circle cx="5.5" cy="12" fill="currentColor" r="1.25"></circle>
                <circle cx="5.5" cy="17" fill="currentColor" r="1.25"></circle>
            </svg>
        </button>
        <button class="view-icon-btn active" data-mode="icons" title="Icons">
            <svg fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
                <rect height="6" rx="1" width="6" x="5" y="5"></rect>
                <rect height="6" rx="1" width="6" x="13" y="5"></rect>
                <rect height="6" rx="1" width="6" x="5" y="13"></rect>
                <rect height="6" rx="1" width="6" x="13" y="13"></rect>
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

