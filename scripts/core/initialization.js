// Page initialization and URL hash navigation

// Initialize issue page function
function initIssuePage(issueNumber) {
    currentIssueNumber = issueNumber;
    applyIssueTheme(issueNumber);

    const paneContent = document.getElementById('paneContent');
    if (!paneContent) return;

    // Clear previous content - use current view mode
    paneContent.innerHTML = `<div class="pane-folders-container mode-${currentViewMode}" id="paneFoldersContainer"></div>`;

    // Wait for pane to render, then populate
    setTimeout(() => {
        const content = issueContents[issueNumber] || [];
        currentIssueItems = content;
        const container = document.getElementById('paneFoldersContainer');
        if (!container) return;

        const containerWidth = container.offsetWidth;
        const containerHeight = container.offsetHeight;

        // Calculate responsive scale factor
        const baseWidth = 1920;
        const currentWidth = window.innerWidth;
        let scaleFactor = currentWidth / baseWidth;
        scaleFactor = Math.max(0.4, Math.min(scaleFactor, 1.2));

        if (currentWidth <= 768) {
            scaleFactor = Math.max(0.5, currentWidth / 1200);
        }
        if (currentWidth <= 480) {
            scaleFactor = Math.max(0.35, currentWidth / 1400);
        }

        // Generate positions for content folders - ISSUE-SPECIFIC LAYOUTS
        const numItems = content.length;

        // ISSUE-SPECIFIC LAYOUT CONFIGURATIONS (same as displayIssueContents)
        const issueLayouts = {
            1: { gridDensity: 1.3, scatterMin: 0.35, scatterMax: 0.55, shuffle: true, padding: 25 },
            2: { gridDensity: 1.1, scatterMin: 0.15, scatterMax: 0.25, shuffle: false, padding: 40 },
            3: { gridDensity: 1.6, scatterMin: 0.5, scatterMax: 0.8, shuffle: true, padding: 15 },
            4: { gridDensity: 1.4, scatterMin: 0.3, scatterMax: 0.6, shuffle: true, padding: 30, offsetPattern: true },
            5: { gridDensity: 2.0, scatterMin: 0.05, scatterMax: 0.1, shuffle: false, padding: 20 },
            6: { gridDensity: 1.3, scatterMin: 0.4, scatterMax: 0.7, shuffle: true, padding: 25 },
            7: { gridDensity: 1.4, scatterMin: 0.2, scatterMax: 0.35, shuffle: true, padding: 30 },
            8: { gridDensity: 1.5, scatterMin: 0.45, scatterMax: 0.75, shuffle: true, padding: 20 },
            9: { gridDensity: 1.2, scatterMin: 0.5, scatterMax: 0.85, shuffle: true, padding: 15 },
            10: { gridDensity: 1.2, scatterMin: 0.1, scatterMax: 0.25, shuffle: false, padding: 35 }
        };

        const layout = issueLayouts[issueNumber] || { gridDensity: 1.5, scatterMin: 0.4, scatterMax: 0.8, shuffle: true, padding: 20 };

        const cols = Math.ceil(Math.sqrt(numItems * layout.gridDensity));
        const rows = Math.ceil(numItems / cols);
        const cellWidth = containerWidth / cols;
        const cellHeight = containerHeight / rows;

        // Shuffle items for variety (if issue layout allows)
        const shuffledIndices = Array.from({ length: numItems }, (_, i) => i);
        if (layout.shuffle) {
            for (let i = shuffledIndices.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [shuffledIndices[i], shuffledIndices[j]] = [shuffledIndices[j], shuffledIndices[i]];
            }
        }

        content.forEach((item, i) => {
            const folderItem = document.createElement('div');
            folderItem.className = `folder-item clickable issue-${issueNumber}-hover`;
            folderItem.dataset.number = item.number;
            folderItem.dataset.issue = issueNumber;
            folderItem.dataset.index = i;
            folderItem.dataset.imageUrl = item.imageUrl;

            const baseSize = item.size || 100;
            const size = baseSize * scaleFactor;
            const aspectRatio = item.aspectRatio || 1;
            const iconWidth = size;
            const iconHeight = size * aspectRatio;

            const gridIndex = shuffledIndices[i];
            const gridCol = gridIndex % cols;
            const gridRow = Math.floor(gridIndex / cols);

            const cellCenterX = (gridCol + 0.5) * cellWidth;
            const cellCenterY = (gridRow + 0.5) * cellHeight;

            // Issue-specific scatter
            const scatterFactor = layout.scatterMin + Math.random() * (layout.scatterMax - layout.scatterMin);
            let randomOffsetX = (Math.random() - 0.5) * cellWidth * scatterFactor;
            let randomOffsetY = (Math.random() - 0.5) * cellHeight * scatterFactor;

            // Special offset pattern for McLuhan
            if (layout.offsetPattern && i % 2 === 1) {
                randomOffsetX += cellWidth * 0.1;
                randomOffsetY -= cellHeight * 0.1;
            }

            let left = cellCenterX + randomOffsetX - iconWidth / 2;
            let top = cellCenterY + randomOffsetY - iconHeight / 2;

            const padding = layout.padding;
            left = Math.max(padding, Math.min(containerWidth - iconWidth - padding, left));
            top = Math.max(padding, Math.min(containerHeight - iconHeight - padding, top));

            folderItem.style.cssText = `
                left: ${left}px;
                top: ${top}px;
            `;
            folderItem.dataset.originalLeft = left;
            folderItem.dataset.originalTop = top;

            const folderIcon = document.createElement('div');
            folderIcon.className = 'folder-icon';

            // Check if this item has files and determine content type
            const itemKey = `${issueNumber}-${item.number}`;
            const files = itemFiles[itemKey];
            let itemContentType = null;

            // Detect content type from files
            if (files && files.length > 0) {
                const firstFile = files[0];
                if (firstFile.panelType) {
                    if (firstFile.panelType.includes('audio')) itemContentType = 'audio';
                    else if (firstFile.panelType.includes('video')) itemContentType = 'video';
                    else if (firstFile.panelType.includes('long-form')) itemContentType = 'form';
                    else if (firstFile.panelType.includes('letterprint')) itemContentType = 'letterprint';
                    else if (firstFile.panelType.includes('image')) itemContentType = 'image';
                }
                if (!itemContentType && firstFile.type) {
                    if (firstFile.type === 'audio') itemContentType = 'audio';
                    else if (firstFile.type === 'video') itemContentType = 'video';
                    else if (firstFile.type === 'ticket') itemContentType = 'ticket';
                    // 'text' type items show cover images, not file icons
                    else if (firstFile.type === 'image') itemContentType = 'image';
                }
            }

            // For document files - all are text files, use text/info icon
            if (item.number === 'doc1' || item.number === 'doc2' || item.number === 'doc3') {
                // All about files are text files - use info/text icon
                folderItem.dataset.iconType = 'info';

                folderIcon.style.cssText = `
                    width: ${iconWidth}px;
                    height: ${iconHeight}px;
                    background: transparent;
                    border: none;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                `;
            } else if (itemContentType) {
                // Show file-type icon instead of cover image for items with specific content types
                folderItem.dataset.contentType = itemContentType;
                folderItem.classList.add(`content-type-${itemContentType}`);

                // Create file-icon-wrapper for CSS-based icons
                const iconWrapper = document.createElement('div');
                iconWrapper.className = 'file-icon-wrapper';
                iconWrapper.style.cssText = `
                    width: ${iconWidth}px;
                    height: ${iconHeight}px;
                `;

                folderIcon.style.cssText = `
                    width: ${iconWidth}px;
                    height: ${iconHeight}px;
                    background: transparent;
                    border: none;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                `;

                folderIcon.appendChild(iconWrapper);

                // Add file-item class to folder-item for CSS styling
                folderItem.classList.add('file-item', itemContentType);
                // Add item-specific class for different background images per item
                folderItem.classList.add(`item-${item.number}`);
            } else {
                folderIcon.style.cssText = `
                    width: ${iconWidth}px;
                    height: ${iconHeight}px;
                    background-image: url('${item.imageUrl}');
                    background-size: cover;
                    background-position: center;
                    background-color: #666;
                `;
            }

            // Check if this item has forms - if so, make border dashed
            if (files && !itemContentType) {
                // Item has files/forms - apply dashed border
                folderIcon.style.borderStyle = 'dashed';
                folderIcon.style.borderWidth = '3px';
                folderItem.classList.add('has-form');
            }

            const folderLabel = document.createElement('div');
            folderLabel.className = 'folder-label';
            folderLabel.style.top = `${iconHeight + 12}px`;

            const baseFontSize = scaleFactor;
            const titleParts = item.title.split('<br>').map(part => `<span>${part}</span>`).join('<br>');

            folderLabel.innerHTML = `
                <span class="folder-number" style="font-size: ${0.75 * baseFontSize}rem;">ITEM ${item.number}</span>
                <span class="folder-title" style="font-size: ${0.85 * baseFontSize}rem;">${titleParts}</span>
                <span class="folder-subtitle" style="font-size: ${0.65 * baseFontSize}rem;">${item.subtitle}</span>
            `;

            folderItem.appendChild(folderIcon);
            folderItem.appendChild(folderLabel);
            container.appendChild(folderItem);

            // Click handler - mobile: single tap opens, desktop: click selects
            folderItem.addEventListener('click', (e) => {
                e.stopPropagation();
                document.querySelectorAll('.folder-item').forEach(el => {
                    el.classList.remove('selected');
                });
                folderItem.classList.add('selected');
                selectedFolderNumber = item.number;

                // On mobile: single tap opens directly
                if (isMobile() || isTouchDevice) {
                    setTimeout(() => {
                        navigateToItem(item.number);
                    }, 150);
                }
            });

            // Double-click to open item (desktop only)
            folderItem.addEventListener('dblclick', (e) => {
                e.stopPropagation();
                if (isMobile() || isTouchDevice) return;
                navigateToItem(item.number);
            });
        });
    }, 100);
}

// Handle window resize - reinitialize folders with new sizes
let resizeTimeout;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        // Force icons mode on mobile
        if (isMobile()) {
            if (currentViewMode !== 'icons') {
                switchViewMode('icons');
            }
            if (typeof closeViewsPanel === 'function') {
                closeViewsPanel();
            }
        } else {
            // Ensure views panel exists on desktop
            if (typeof createViewsPanel === 'function') {
                createViewsPanel();
            }
        }

        // Reinitialize desktop folders with new responsive sizes
        const desktopContainer = document.getElementById('foldersContainer');
        if (desktopContainer) {
            desktopContainer.innerHTML = '';
            initDesktop();
        }

        // Reinitialize pane folders if pane is open
        const paneContainer = document.getElementById('paneFoldersContainer');
        if (paneContainer) {
            if (currentViewMode === 'icons') {
                // Reapply responsive scaling to existing folders
                reorganizeAsIcons(paneContainer);
            } else {
                // Refresh current view layout
                switchViewMode(currentViewMode);
            }
        }

    }, 250); // Debounce resize events
});

// ========================================
// URL HASH NAVIGATION FOR ISSUES
// ========================================

// Handle browser back/forward navigation
window.addEventListener('popstate', function () {
    const hash = window.location.hash;
    const issueMatch = hash.match(/^#issue\/(\d+)$/);

    if (issueMatch) {
        // URL has an issue hash - open that issue
        const issueNumber = parseInt(issueMatch[1], 10);
        if (issueNumber >= 1 && issueNumber <= 10) {
            openIssuePane(issueNumber, true); // true = skip history push
        }
    } else {
        // No issue hash - close the pane if open
        const pane = document.getElementById('issuePane');
        if (pane && pane.classList.contains('active')) {
            closeIssuePane(true); // true = skip history update
        }
    }
});

// Handle initial page load with hash
function handleInitialHash() {
    const hash = window.location.hash;
    const issueMatch = hash.match(/^#issue\/(\d+)$/);

    if (issueMatch) {
        const issueNumber = parseInt(issueMatch[1], 10);
        if (issueNumber >= 1 && issueNumber <= 10) {
            // Delay slightly to ensure desktop is initialized first
            setTimeout(() => {
                openIssuePane(issueNumber, true); // true = skip history push
            }, 100);
        }
    }
}

// Initialize based on page mode
// PAGE_MODE and CURRENT_ISSUE are defined in each HTML file before script.js
if (typeof PAGE_MODE !== 'undefined' && PAGE_MODE === 'issue' && typeof CURRENT_ISSUE !== 'undefined') {
    // Issue page - initialize the issue content directly
    initIssuePage(CURRENT_ISSUE);
} else {
    // Desktop page - initialize the main desktop
    initDesktop();
    // Check for initial hash after desktop is initialized
    handleInitialHash();
}

// Initialize image effects (applies subtle filters per issue)
if (typeof initImageEffects === 'function') {
    initImageEffects();
}

// ========================================
// MOBILE AUDIO TRACK - Global Event Delegation
// Handles taps on .track-item elements to expand inline player
// ========================================
(function() {
    if (!isMobile()) return; // Only on mobile

    document.addEventListener('click', function(e) {
        // Find if we clicked on a track item or inside one
        const trackItem = e.target.closest('.track-item');
        if (!trackItem) return;

        // Don't trigger if clicking on the inline player controls
        if (e.target.closest('.inline-audio-player')) return;

        // Get audio data from the track item
        const audioUrl = trackItem.dataset.audioUrl || trackItem.getAttribute('data-audio-url');
        if (!audioUrl) return;

        e.preventDefault();
        e.stopPropagation();

        const title = trackItem.dataset.trackTitle || trackItem.getAttribute('data-track-title') || 'Audio Track';
        const duration = trackItem.dataset.trackDuration || trackItem.getAttribute('data-track-duration') || '';

        // Toggle inline player
        const existingPlayer = trackItem.querySelector('.inline-audio-player');
        if (existingPlayer) {
            // Collapse
            existingPlayer.remove();
            trackItem.classList.remove('expanded');
            return;
        }

        // Collapse any other expanded tracks in the same panel
        const parentPanel = trackItem.closest('.file-panel');
        if (parentPanel) {
            parentPanel.querySelectorAll('.track-item.expanded').forEach(item => {
                const player = item.querySelector('.inline-audio-player');
                if (player) {
                    // Stop audio if playing
                    const audio = player.querySelector('audio');
                    if (audio) audio.pause();
                    player.remove();
                }
                item.classList.remove('expanded');
            });
        }

        // Expand this track
        trackItem.classList.add('expanded');

        const audioId = `inline-audio-${Date.now()}`;
        const waveformBars = Array.from({ length: 25 }, (_, i) => {
            const h = 3 + Math.random() * 12;
            return `<div class="waveform-bar" style="height:${h}px"></div>`;
        }).join('');

        const playerHTML = `
            <div class="inline-audio-player">
                <div class="inline-audio-controls">
                    <button class="audio-btn audio-play" type="button">▶</button>
                    <div class="audio-waveform">${waveformBars}</div>
                </div>
                <div class="inline-audio-info">
                    <span class="audio-time-display">0:00 / ${duration}</span>
                    <input type="range" class="audio-volume-slider" min="0" max="100" value="80">
                </div>
                <audio id="${audioId}" src="${audioUrl}" preload="metadata"></audio>
            </div>
        `;

        trackItem.insertAdjacentHTML('beforeend', playerHTML);

        // Setup player controls
        const playerEl = trackItem.querySelector('.inline-audio-player');
        const playBtn = playerEl.querySelector('.audio-play');
        const audioEl = playerEl.querySelector('audio');
        const waveformArea = playerEl.querySelector('.audio-waveform');
        const timeDisplay = playerEl.querySelector('.audio-time-display');
        const volumeSlider = playerEl.querySelector('.audio-volume-slider');

        function formatTime(s) {
            if (isNaN(s)) return '0:00';
            return Math.floor(s/60) + ':' + String(Math.floor(s%60)).padStart(2,'0');
        }

        playBtn.addEventListener('click', function(ev) {
            ev.stopPropagation();
            if (audioEl.paused) {
                audioEl.play().then(() => {
                    playBtn.textContent = '❚❚';
                    playBtn.classList.add('playing');
                    waveformArea.classList.add('playing');
                }).catch(() => {});
            } else {
                audioEl.pause();
                playBtn.textContent = '▶';
                playBtn.classList.remove('playing');
                waveformArea.classList.remove('playing');
            }
        });

        audioEl.addEventListener('timeupdate', function() {
            timeDisplay.textContent = formatTime(audioEl.currentTime) + ' / ' + (formatTime(audioEl.duration) || duration);
        });

        audioEl.addEventListener('ended', function() {
            playBtn.textContent = '▶';
            playBtn.classList.remove('playing');
            waveformArea.classList.remove('playing');
        });

        volumeSlider.addEventListener('input', function(ev) {
            ev.stopPropagation();
            audioEl.volume = ev.target.value / 100;
        });

        audioEl.volume = 0.8;
    }, true); // Use capture phase
})();