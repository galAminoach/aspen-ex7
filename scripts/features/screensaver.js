// ------------------------------------------------------------
// screensaver.js
// Screensaver system with bouncing folders
// Lines 9978-10269 from script-old.js
// ------------------------------------------------------------

// ============================================
// SCREENSAVER SYSTEM - BOUNCING FOLDERS
// ============================================

let screensaverTimeout;
let screensaverActive = false;
// Longer delay on mobile since accidental touches are common
const SCREENSAVER_DELAY = (typeof isMobileDevice !== 'undefined' && isMobileDevice()) ? 120000 : 60000; // 2 minutes on mobile, 1 minute on desktop
const screensaverEl = document.getElementById('screensaver');
let screensaverFolders = [];
let animationFrameId;

// Double-click 's' key to trigger screensaver
let lastSKeyTime = 0;

function resetScreensaverTimer() {
    if (screensaverActive) {
        deactivateScreensaver();
    }
    
    clearTimeout(screensaverTimeout);
    screensaverTimeout = setTimeout(() => {
        activateScreensaver();
    }, SCREENSAVER_DELAY);
}

function activateScreensaver() {
    if (screensaverActive) return;
    screensaverActive = true;
    screensaverEl.classList.add('active');
    screensaverEl.innerHTML = '';
    screensaverStartTime = Date.now();

    // Apply issue-specific screensaver theme if in an issue
    if (currentIssueNumber && issueThemes[currentIssueNumber]) {
        const theme = issueThemes[currentIssueNumber];
        screensaverEl.style.background = theme.backgroundColor;
        screensaverEl.classList.add(`screensaver-issue-${currentIssueNumber}`);
    } else {
        // Neutral desktop screensaver
        screensaverEl.style.background = '#FFFFFF';
        screensaverEl.className = 'screensaver active';
    }

    // Clone folder elements from current context (issue pane or desktop)
    // IMPORTANT: Always use icons view layout for consistent screensaver appearance
    let foldersToClone;
    if (currentIssueNumber && document.querySelector('.issue-pane.active')) {
        // If we're in an issue, try to get the original icons view HTML
        const paneFoldersContainer = document.getElementById('paneFoldersContainer');
        if (paneFoldersContainer && paneFoldersContainer.dataset.originalHtml) {
            // Create a temporary container to parse the original icons view HTML
            const tempContainer = document.createElement('div');
            tempContainer.innerHTML = paneFoldersContainer.dataset.originalHtml;
            foldersToClone = tempContainer.querySelectorAll('.folder-item');
        } else {
            // Fallback to current view if no original HTML stored
            foldersToClone = document.querySelectorAll('.issue-pane.active .folder-item');
        }
    } else {
        // On desktop, try to get original HTML if view mode changed
        const foldersContainer = document.getElementById('foldersContainer');
        if (foldersContainer && foldersContainer.dataset.originalHtml) {
            const tempContainer = document.createElement('div');
            tempContainer.innerHTML = foldersContainer.dataset.originalHtml;
            foldersToClone = tempContainer.querySelectorAll('.folder-item');
        } else {
            // Otherwise clone from main desktop
            foldersToClone = document.querySelectorAll('.folders-container .folder-item');
        }
    }

    screensaverFolders = [];

    foldersToClone.forEach((originalFolder, index) => {
        // Clone the folder element
        const folderClone = originalFolder.cloneNode(true);
        folderClone.classList.add('screensaver-folder');
        folderClone.classList.remove('dragging', 'selected', 'nearby-dragging');
        
        // Get the folder dimensions
        const icon = folderClone.querySelector('.folder-icon');
        const iconWidth = icon ? (icon.offsetWidth || 120) : 120;
        const iconHeight = icon ? (icon.offsetHeight || 120) : 120;
        
        // Random starting position
        const folderData = {
            element: folderClone,
            x: Math.random() * (window.innerWidth - iconWidth),
            y: Math.random() * (window.innerHeight - iconHeight),
            vx: 0,
            vy: 0,
            width: iconWidth,
            height: iconHeight + 60
        };
        
        // Position the folder
        folderClone.style.left = folderData.x + 'px';
        folderClone.style.top = folderData.y + 'px';
        
        screensaverEl.appendChild(folderClone);
        screensaverFolders.push(folderData);
    });
    
    // Start animation loop
    animateScreensaver();
}

function deactivateScreensaver() {
    if (!screensaverActive) return;
    screensaverActive = false;
    screensaverEl.classList.remove('active');
    
    // Clear all folders
    screensaverEl.innerHTML = '';
    screensaverFolders = [];
    
    // Cancel animation
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
    }
}

let screensaverStartTime = Date.now();

function animateScreensaver() {
    if (!screensaverActive) return;

    const now = Date.now();
    const timeElapsed = (now - screensaverStartTime) / 1000; // seconds

    // ISSUE-SPECIFIC MOVEMENT PARAMETERS
    let baseSpeed, turbulence, chaosLevel, bounceEnergy, movementStyle;

    switch(currentIssueNumber) {
        case 1: // Black Box - Sharp, mechanical, precise bounces
            baseSpeed = 5;
            turbulence = 0;
            bounceEnergy = -1; // Perfect reflection
            movementStyle = 'mechanical';
            break;
        case 2: // White Box - Slow, gentle, floating
            baseSpeed = 1.5;
            turbulence = 0.1;
            bounceEnergy = -0.95; // Slight damping
            movementStyle = 'gentle';
            break;
        case 3: // Pop Art - Slow, deliberate, like a Warhol print
            baseSpeed = 3;
            turbulence = 0;
            bounceEnergy = -2; // Exaggerated bounce    
            movementStyle = 'popart';
            break;
        case 4: // McLuhan - Glitchy, stuttering, digital
            baseSpeed = 4;
            turbulence = 0.8;
            bounceEnergy = -1;
            movementStyle = 'glitchy';
            break;
        case 5: // Minimalism - Grid-based, precise, slow
            baseSpeed = 2;
            turbulence = 0;
            bounceEnergy = -1;
            movementStyle = 'grid';
            break;
        case 6: // Performance - Dramatic, sweeping, theatrical
            baseSpeed = 4.5;
            turbulence = 0.4;
            bounceEnergy = -1.1;
            movementStyle = 'theatrical';
            break;
        case 7: // British - Refined, steady, dignified
            baseSpeed = 2.5;
            turbulence = 0.15;
            bounceEnergy = -0.98;
            movementStyle = 'refined';
            break;
        case 8: // Fluxus - Chaotic, unpredictable, random
            baseSpeed = 3 + Math.random() * 4;
            turbulence = 1.5;
            bounceEnergy = -0.8 - Math.random() * 0.4;
            movementStyle = 'chaotic';
            break;
        case 9: // Psychedelic - Flowing, wavy, trippy
            chaosLevel = Math.min(timeElapsed / 10, 0.3);
            baseSpeed = 3.5 + chaosLevel * 1;
            turbulence = 0.3 + chaosLevel * 0.2;
            bounceEnergy = -1;
            movementStyle = 'psychedelic';
            break;
        case 10: // Japanese - Zen, smooth, flowing
            baseSpeed = 2.2;
            turbulence = 0.05;
            bounceEnergy = -1;
            movementStyle = 'zen';
            break;
        default: // Neutral desktop - moderate
            baseSpeed = 3;
            turbulence = 0.2;
            bounceEnergy = -1;
            movementStyle = 'normal';
    }

    // Update each folder
    screensaverFolders.forEach((folder, i) => {
        // Initial velocity if not set
        if (folder.vx === 0 && folder.vy === 0) {
            folder.vx = (Math.random() - 0.5) * 10;
            folder.vy = (Math.random() - 0.5) * 10;
        }

        // Apply movement style-specific behaviors
        if (movementStyle === 'glitchy' && Math.random() < 0.05) {
            // Sudden position jumps
            folder.x += (Math.random() - 0.5) * 20;
            folder.y += (Math.random() - 0.5) * 20;
        } else if (movementStyle === 'psychedelic') {
            // Wavy sine-wave movement
            folder.x += Math.sin(timeElapsed + i) * 0.5;
            folder.y += Math.cos(timeElapsed + i) * 0.5;
        } else if (movementStyle === 'zen') {
            // Slow curves
            folder.x += Math.sin(timeElapsed * 0.5 + i) * 0.3;
            folder.y += Math.cos(timeElapsed * 0.3 + i) * 0.3;
        } else if (movementStyle === 'grid' && Math.random() < 0.01) {
            // Snap to grid occasionally
            folder.x = Math.round(folder.x / 50) * 50;
            folder.y = Math.round(folder.y / 50) * 50;
        }

        // Add turbulence
        if (turbulence > 0 && Math.random() < 0.03) {
            folder.vx += (Math.random() - 0.5) * turbulence * 2;
            folder.vy += (Math.random() - 0.5) * turbulence * 2;
        }

        // Apply speed
        folder.x += folder.vx * (baseSpeed / 3.5);
        folder.y += folder.vy * (baseSpeed / 3.5);

        // Bounce off edges
        if (folder.x < 0 || folder.x > window.innerWidth - folder.width) {
            folder.vx *= bounceEnergy;
            folder.vx += (Math.random() - 0.5) * turbulence;
            folder.x = Math.max(0, Math.min(folder.x, window.innerWidth - folder.width));
        }
        if (folder.y < 0 || folder.y > window.innerHeight - folder.height) {
            folder.vy *= bounceEnergy;
            folder.vy += (Math.random() - 0.5) * turbulence;
            folder.y = Math.max(0, Math.min(folder.y, window.innerHeight - folder.height));
        }

        folder.element.style.left = folder.x + 'px';
        folder.element.style.top = folder.y + 'px';
    });

    // ISSUE 9 COLLISION DETECTION - Psychedelic Flash
    if (currentIssueNumber === 9) {
        screensaverFolders.forEach((folder1, i) => {
            screensaverFolders.forEach((folder2, j) => {
                if (i >= j) return; // Avoid checking same pair twice

                // Simple bounding box collision detection
                const dx = folder1.x - folder2.x;
                const dy = folder1.y - folder2.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                const minDistance = (folder1.width + folder2.width) / 2;

                // If folders are colliding
                if (distance < minDistance) {
                    // Add colliding class to both folders
                    folder1.element.classList.add('colliding');
                    folder2.element.classList.add('colliding');

                    // Remove the class after animation duration (0.6s)
                    setTimeout(() => {
                        folder1.element.classList.remove('colliding');
                        folder2.element.classList.remove('colliding');
                    }, 600);

                    // Optional: Make them bounce off each other
                    const angle = Math.atan2(dy, dx);
                    const force = (minDistance - distance) * 0.1;

                    folder1.vx += Math.cos(angle) * force;
                    folder1.vy += Math.sin(angle) * force;
                    folder2.vx -= Math.cos(angle) * force;
                    folder2.vy -= Math.sin(angle) * force;
                }
            });
        });
    }

    animationFrameId = requestAnimationFrame(animateScreensaver);
}

// Event listeners for activity detection
document.addEventListener('mousemove', resetScreensaverTimer);
document.addEventListener('mousedown', resetScreensaverTimer);
document.addEventListener('keydown', resetScreensaverTimer);
document.addEventListener('touchstart', resetScreensaverTimer);
document.addEventListener('wheel', resetScreensaverTimer);

// Click on screensaver to dismiss
screensaverEl.addEventListener('click', () => {
    resetScreensaverTimer();
});

// Start the timer when page loads
resetScreensaverTimer();

