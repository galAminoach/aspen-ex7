// ------------------------------------------------------------
// issuePaneClose.js
// Close issue pane and related functions
// ------------------------------------------------------------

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
