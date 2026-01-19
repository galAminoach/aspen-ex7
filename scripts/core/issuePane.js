// ------------------------------------------------------------
// issuePane.js
// Open issue pane functionality
// Lines 4458-4928 from script-old.js
// ------------------------------------------------------------

// Track desktop panels that should be preserved when navigating to issues
let desktopPanelsHidden = false;

function openIssuePane(issueNumber, skipHistoryPush = false) {
    currentIssueNumber = issueNumber;
    applyIssueTheme(issueNumber);

    const pane = document.getElementById('issuePane');
    const paneTitle = document.getElementById('paneTitle');
    const paneContent = document.getElementById('paneContent');

    const issue = items.find(i => i.number === issueNumber);
    if (!issue) return;

    // Hide any desktop panels (doc1, doc2, doc3 panels) but don't remove them
    // These will be shown again when returning to the desktop
    const desktopPanels = document.querySelectorAll('.file-panel[id^="panel-doc"]');
    desktopPanels.forEach(panel => {
        panel.dataset.hiddenForIssue = 'true';
        panel.style.display = 'none';
    });
    if (desktopPanels.length > 0) {
        desktopPanelsHidden = true;
    }

    // Hide the main description panel when entering an issue
    const mainDescPanel = document.querySelector('.main-description-panel');
    if (mainDescPanel) {
        mainDescPanel.style.display = 'none';
    }

    // Hide panels from other issues, show panels from this issue
    const allIssuePanels = document.querySelectorAll('.file-panel[id^="panel-issue"]');
    allIssuePanels.forEach(panel => {
        // Check if this panel belongs to the current issue
        if (panel.id.includes(`panel-issue${issueNumber}-`)) {
            panel.style.display = ''; // Show panels for this issue
        } else {
            panel.style.display = 'none'; // Hide panels from other issues
        }
    });

    // Set breadcrumb navigation in pane title
    paneTitle.innerHTML = `
        <span class="pane-breadcrumb">
            <span class="pane-breadcrumb-item pane-breadcrumb-aspen" title="Return to Desktop">ASPEN</span>
            <span class="pane-breadcrumb-separator">›</span>
            <span class="pane-breadcrumb-item pane-breadcrumb-issue active">ISSUE ${issueNumber} — ${issue.title.toUpperCase()}</span>
        </span>
    `;

    // Add click handler for ASPEN breadcrumb
    const aspenBreadcrumb = paneTitle.querySelector('.pane-breadcrumb-aspen');
    if (aspenBreadcrumb) {
        aspenBreadcrumb.addEventListener('click', (e) => {
            e.stopPropagation();
            closeIssuePane();
        });
    }

    // Update issue date display in header
    const issueData = issueDescriptions[issueNumber];
    const issueDateDisplay = document.getElementById('issueDateDisplay');
    if (issueDateDisplay && issueData) {
        issueDateDisplay.textContent = issueData.date;
    }

    // Update URL hash for browser navigation (unless triggered by popstate)
    if (!skipHistoryPush) {
        history.pushState({ issue: issueNumber }, '', `#issue/${issueNumber}`);
    }

    // Clear previous content - use current view mode instead of hardcoded icons
    paneContent.innerHTML = `<div class="pane-folders-container mode-${currentViewMode}" id="paneFoldersContainer"></div>`;

    // Show pane first
    pane.classList.add('active');

    // Views panel already exists on desktop - don't recreate it

    // Wait for pane to render, then calculate positions and render everything together
    setTimeout(() => {
        const content = issueContents[issueNumber] || [];
        currentIssueItems = content; // Store for view mode switching
        const container = document.getElementById('paneFoldersContainer');
        const containerWidth = container.offsetWidth;
        const containerHeight = container.offsetHeight;

        // Calculate responsive scale factor (same as desktop)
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

        // Generate positions for content folders
        // Use percentage-based padding like the main desktop
        const paddingLeft = containerWidth * 0.08;
        const paddingRight = containerWidth * 0.08;
        const paddingTop = containerHeight * 0.08;
        const paddingBottom = containerHeight * 0.15; // More bottom padding for labels
        const usableWidth = containerWidth - paddingLeft - paddingRight;
        const usableHeight = containerHeight - paddingTop - paddingBottom;

        // Issue-specific layout RULES
        // type: 'grid' = fixed neat grid, 'random' = random with spacing rules
        // minDistanceFactor: how close items can be (lower = can overlap more)
        const layoutRules = {
            1: { type: 'grid' },  // Groundbreakers - neat iPhone-like grid
            2: { type: 'random', minDistanceFactor: 1.2 },  // White Box - gallery spacing
            3: { type: 'random', minDistanceFactor: 0.3 },  // Pop Art - tight, overlaps OK
            4: { type: 'random', minDistanceFactor: 0.9 },  // McLuhan - moderate spacing
            5: { type: 'random', minDistanceFactor: 1.5 },  // Minimalism - max space between
            6: { type: 'random', minDistanceFactor: 0.5 },  // Performance - can be closer
            7: { type: 'random', minDistanceFactor: 1.0 },  // British - refined spacing
            8: { type: 'random', minDistanceFactor: 1.3 },  // Conceptual - document spacing
            9: { type: 'random', minDistanceFactor: 0.4 },  // Psychedelic - organic, overlap
            10: { type: 'random', minDistanceFactor: 1.1 }  // Japanese - harmonious spacing
        };

        const rules = layoutRules[issueNumber] || { type: 'random', minDistanceFactor: 0.8 };

        // Generate positions based on layout type
        function generatePositions(items, rules) {
            const positions = [];
            const numItems = items.length;

            if (rules.type === 'grid') {
                // Fixed neat grid (like iPhone)
                const cols = Math.ceil(Math.sqrt(numItems * 1.2));
                const rows = Math.ceil(numItems / cols);
                const cellW = usableWidth / cols;
                const cellH = usableHeight / rows;

                for (let i = 0; i < numItems; i++) {
                    const col = i % cols;
                    const row = Math.floor(i / cols);
                    positions.push({
                        x: paddingLeft + (col + 0.5) * cellW,
                        y: paddingTop + (row + 0.5) * cellH
                    });
                }
            } else {
                // Random positions with spacing rules
                const placedItems = [];
                const maxAttempts = 80;

                for (let i = 0; i < numItems; i++) {
                    const item = items[i];
                    const itemSize = (item.size || 100) * scaleFactor;

                    let bestPos = null;
                    let bestScore = -Infinity;

                    for (let attempt = 0; attempt < maxAttempts; attempt++) {
                        const x = paddingLeft + Math.random() * usableWidth;
                        const y = paddingTop + Math.random() * usableHeight;

                        let minDist = Infinity;
                        let tooClose = false;

                        for (const placed of placedItems) {
                            const dx = x - placed.x;
                            const dy = y - placed.y;
                            const dist = Math.sqrt(dx * dx + dy * dy);

                            const avgSize = (itemSize + placed.size) / 2;
                            const requiredDist = avgSize * rules.minDistanceFactor;

                            if (dist < requiredDist * 0.5) {
                                tooClose = true;
                                break;
                            }
                            minDist = Math.min(minDist, dist);
                        }

                        if (tooClose) continue;

                        const score = minDist + Math.random() * 50;
                        if (score > bestScore) {
                            bestScore = score;
                            bestPos = { x, y };
                        }
                    }

                    if (!bestPos) {
                        // Fallback: random position
                        bestPos = {
                            x: paddingLeft + Math.random() * usableWidth,
                            y: paddingTop + Math.random() * usableHeight
                        };
                    }

                    positions.push(bestPos);
                    placedItems.push({ x: bestPos.x, y: bestPos.y, size: itemSize });
                }
            }

            return positions;
        }

        const positions = generatePositions(content, rules);

        // Pre-calculate icon bounds for description panel positioning
        const iconBounds = content.map((item, i) => {
            const baseSize = item.size || 100;
            const size = baseSize * scaleFactor;
            const aspectRatio = item.aspectRatio || 1;
            const iconWidth = size;
            const iconHeight = size * aspectRatio;

            let left = positions[i].x - iconWidth / 2;
            let top = positions[i].y - iconHeight / 2;

            // Keep within bounds (same logic as below)
            left = Math.max(paddingLeft, Math.min(containerWidth - iconWidth - paddingRight, left));
            top = Math.max(paddingTop, Math.min(containerHeight - iconHeight - paddingBottom, top));

            return {
                left: left,
                top: top,
                width: iconWidth,
                height: iconHeight
            };
        });

        // Calculate optimal position for the description panel
        // Use window dimensions for the floating panel container
        const windowWidth = window.innerWidth;
        const windowHeight = window.innerHeight;
        const descPanelPosition = calculateDescriptionPanelPosition(
            iconBounds,
            windowWidth,
            windowHeight,
            480, // panel width
            200  // estimated panel height
        );

        // Create the issue description panel with the calculated position
        createIssueDescriptionPanel(issueNumber, descPanelPosition);

        content.forEach((item, i) => {
            const folderItem = document.createElement('div');
            folderItem.className = `folder-item clickable issue-${issueNumber}-hover`;
            folderItem.dataset.number = item.number;
            folderItem.dataset.issue = issueNumber;
            folderItem.dataset.index = i;
            folderItem.dataset.imageUrl = item.imageUrl;

            // Apply responsive scaling to folder size
            const baseSize = item.size || 100;
            const size = baseSize * scaleFactor;
            const aspectRatio = item.aspectRatio || 1;
            const iconWidth = size;
            const iconHeight = size * aspectRatio;

            // Get position from layout
            let left = positions[i].x - iconWidth / 2;
            let top = positions[i].y - iconHeight / 2;

            // Keep within bounds (respect padding on all sides)
            left = Math.max(paddingLeft, Math.min(containerWidth - iconWidth - paddingRight, left));
            top = Math.max(paddingTop, Math.min(containerHeight - iconHeight - paddingBottom, top));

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
                    background-color: #666;
                `;

                // Add image preloading
                const img = new Image();
                img.onload = () => {
                    folderIcon.style.backgroundImage = `url('${item.imageUrl}')`;
                };
                img.onerror = () => {
                    folderIcon.style.backgroundColor = '#999';
                    folderIcon.innerHTML = '<div style="color: white; font-size: 24px; font-weight: bold;">?</div>';
                };
                img.src = item.imageUrl;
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

            // Calculate responsive font sizes (same as desktop)
            const baseFontSize = scaleFactor;

            // For documents, show title below (like issues)
            if (item.number === 'doc1' || item.number === 'doc2' || item.number === 'doc3') {
                const titleParts = item.title.split('<br>').map(part => `<span>${part}</span>`).join('<br>');
                folderLabel.innerHTML = `
                    <span class="folder-title" style="font-size: ${0.8 * baseFontSize}rem;">${titleParts}</span>
                `;
            } else {
                // Wrap each part between <br> tags in a span to prevent unwanted line breaks
                const titleParts = item.title.split('<br>').map(part => `<span>${part}</span>`).join('<br>');

                folderLabel.innerHTML = `
                    <span class="folder-number" style="font-size: ${0.65 * baseFontSize}rem;">ITEM ${item.number}</span>
                    <span class="folder-title" style="font-size: ${0.8 * baseFontSize}rem;">${titleParts}</span>
                    ${item.subtitle ? `<span class="folder-subtitle" style="font-size: ${0.65 * baseFontSize}rem;">${item.subtitle}</span>` : ''}
                `;
            }

            folderItem.appendChild(folderIcon);
            folderItem.appendChild(folderLabel);

            // Add staggered animation delay
            folderItem.style.animationDelay = `${i * 0.05}s`;

            // Touch handlers for mobile with long-press drag support
            let paneTouchMoved = false;
            let longPressTimer = null;
            let isBeingDragged = false;
            let touchStartX, touchStartY, touchStartLeft, touchStartTop;

            folderItem.addEventListener('touchstart', (e) => {
                paneTouchMoved = false;
                isBeingDragged = false;
                const touch = e.touches[0];
                touchStartX = touch.clientX;
                touchStartY = touch.clientY;
                touchStartLeft = folderItem.offsetLeft;
                touchStartTop = folderItem.offsetTop;

                // If already in drag mode, can drag immediately
                if (isGlobalDragMode) {
                    isBeingDragged = true;
                    folderItem.classList.add('dragging');

                    // Initialize sorting drag
                    if (window.startMobileDrag) {
                        startMobileDrag(folderItem, touchStartX, touchStartY);
                    }

                    // Bring folder to top when starting drag
                    maxZIndex += 10;
                    folderItem.style.zIndex = maxZIndex;
                } else {
                    // Start long press timer to enter global drag mode
                    longPressTimer = setTimeout(() => {
                        enterGlobalDragMode();
                        // Bring folder to top when entering drag mode
                        maxZIndex += 10;
                        folderItem.style.zIndex = maxZIndex;
                    }, GLOBAL_LONG_PRESS_DURATION);
                }
            }, { passive: true });

            folderItem.addEventListener('touchmove', (e) => {
                const touch = e.touches[0];
                const dx = touch.clientX - touchStartX;
                const dy = touch.clientY - touchStartY;

                // If moved before long press, cancel it
                if (!isGlobalDragMode && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) {
                    clearTimeout(longPressTimer);
                    paneTouchMoved = true;
                }

                // If in drag mode and dragging this item, move it
                if (isGlobalDragMode && isBeingDragged) {
                    e.preventDefault();

                    // Use mobile sorting logic if available
                    if (window.handleMobileDragMove && mobileGridState.isActive) {
                        handleMobileDragMove(folderItem, dx, dy, touch.clientX, touch.clientY);
                    } else {
                        // Fallback
                        folderItem.style.left = (touchStartLeft + dx) + 'px';
                        folderItem.style.top = (touchStartTop + dy) + 'px';
                    }
                }
            }, { passive: false });

            folderItem.addEventListener('touchend', (e) => {
                clearTimeout(longPressTimer);

                if (isBeingDragged) {
                    isBeingDragged = false;
                    folderItem.classList.remove('dragging');

                    if (window.endMobileDrag) {
                        endMobileDrag(folderItem);
                    }

                    // Save position (not implemented for issue pane yet, but keeps consistency)
                    // const folderId = ...
                    return;
                }

                if (isGlobalDragMode) return;

                if (paneTouchMoved) return;

                e.preventDefault();
                e.stopPropagation();

                const itemNumber = item.number;
                const key = `${currentIssueNumber}-${itemNumber}`;

                folderItem.classList.add('selected');
                if (itemFiles[key]) {
                    setTimeout(() => {
                        openAllFilePanes(itemNumber);
                    }, 100);
                }
            });

            folderItem.addEventListener('touchcancel', () => {
                clearTimeout(longPressTimer);
                isBeingDragged = false;
                folderItem.classList.remove('dragging');
                if (window.endMobileDrag) {
                    endMobileDrag(folderItem);
                }
            });

            // Add click handler - on mobile, single tap opens directly
            folderItem.addEventListener('click', (e) => {
                e.stopPropagation();
                const itemNumber = item.number;
                const key = `${currentIssueNumber}-${itemNumber}`;

                if (isMobile() || isTouchDevice) {
                    // On mobile: single tap opens directly (if has files)
                    folderItem.classList.add('selected');
                    if (itemFiles[key]) {
                        setTimeout(() => {
                            openAllFilePanes(itemNumber);
                        }, 150);
                    }
                } else {
                    // On desktop: single click selects
                    selectPaneFolder(item.number);
                }
            });

            // Add double-click to open all file panes (desktop only)
            folderItem.addEventListener('dblclick', (e) => {
                e.stopPropagation();
                if (isMobile() || isTouchDevice) return;

                const itemNumber = item.number;
                // Check if this item has files
                const key = `${currentIssueNumber}-${itemNumber}`;
                if (itemFiles[key]) {
                    // Open ALL file panes at once
                    openAllFilePanes(itemNumber);
                }
            });

            // Add drag functionality (only in icons mode, disabled on mobile)
            let isDragging = false;
            let dragStarted = false;
            let startX, startY, startLeft, startTop;
            const DRAG_THRESHOLD = 5; // pixels to move before starting drag

            folderItem.addEventListener('mousedown', (e) => {
                // Disable drag on mobile
                if (isMobile() || isTouchDevice) return;
                if (currentViewMode !== 'icons') return; // Only drag in icons mode

                if (e.target.classList.contains('folder-label') ||
                    e.target.classList.contains('folder-number') ||
                    e.target.classList.contains('folder-title') ||
                    e.target.classList.contains('folder-subtitle')) {
                    return;
                }

                // Don't start dragging yet - just record start position
                dragStarted = false;
                startX = e.clientX;
                startY = e.clientY;
                startLeft = folderItem.offsetLeft;
                startTop = folderItem.offsetTop;
                isDragging = true;

                // Bring folder to top immediately on click
                maxZIndex += 10;
                folderItem.style.zIndex = maxZIndex;
            });

            document.addEventListener('mousemove', (e) => {
                if (!isDragging || isMobile() || isTouchDevice) return;

                const dx = e.clientX - startX;
                const dy = e.clientY - startY;
                const distance = Math.sqrt(dx * dx + dy * dy);

                // Only start actual dragging if moved beyond threshold
                if (!dragStarted && distance < DRAG_THRESHOLD) return;

                if (!dragStarted) {
                    dragStarted = true;
                    folderItem.classList.add('dragging');
                }

                folderItem.style.left = (startLeft + dx) + 'px';
                folderItem.style.top = (startTop + dy) + 'px';
            });

            document.addEventListener('mouseup', () => {
                if (isDragging) {
                    isDragging = false;
                    dragStarted = false;
                    folderItem.classList.remove('dragging');
                }
            });

            container.appendChild(folderItem);
        });

        // If we're in a view mode other than icons, apply that view mode
        // This ensures switching issues in column/list/gallery view works correctly
        if (currentViewMode && currentViewMode !== 'icons') {
            // Use a small delay to ensure DOM is ready
            setTimeout(() => {
                switchViewMode(currentViewMode);
            }, 50);
        }
    }, 100);
}

