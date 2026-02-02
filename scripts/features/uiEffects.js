// UI effects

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

        const issuePane = document.getElementById('issuePane');
        if (issuePane && issuePane.classList.contains('active')) {
            if (typeof closeIssuePane === 'function') {
                closeIssuePane();
            } else {
                issuePane.classList.remove('active');
            }
        } else {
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

