// ------------------------------------------------------------
// desktop.js
// Desktop initialization, folder positioning, selection
// Lines 3272-3903 from script-old.js
// ------------------------------------------------------------

let currentItem = null;
let selectedFolderNumber = null;

// Generate positions for small screens (≤768px) - clean grid layout
// Uses a responsive grid that adapts to screen size
function generateMobileGridPositions(items) {
    const positions = new Array(items.length).fill(null);

    // Separate about files and issue folders
    const aboutItems = [];
    const issueItems = [];
    items.forEach((item, index) => {
        if (item.number === 'doc1' || item.number === 'doc2' || item.number === 'doc3') {
            aboutItems.push({ item, index });
        } else {
            issueItems.push({ item, index });
        }
    });

    // Responsive grid: 3 columns for wider screens, 3 columns for all mobile
    const cols = 3;
    // Calculate rows needed: 10 issues + 3 docs = 13 items, need 5 rows for 3 cols
    const totalItems = items.length;
    const rows = Math.ceil(totalItems / cols);

    // Define usable area with padding that accounts for header
    const paddingTop = 0.12;    // Space for header
    const paddingBottom = 0.08;
    const paddingLeft = 0.06;
    const paddingRight = 0.06;

    const usableWidth = 1 - paddingLeft - paddingRight;
    const usableHeight = 1 - paddingTop - paddingBottom;

    const cellWidth = usableWidth / cols;
    const cellHeight = usableHeight / rows;

    // Helper to get cell position - centered in cell, minimal jitter for clean look
    function getCellPosition(row, col) {
        // Very small jitter for slight organic feel without messiness
        const jitterX = (Math.random() - 0.5) * cellWidth * 0.1;
        const jitterY = (Math.random() - 0.5) * cellHeight * 0.1;
        return {
            x: paddingLeft + (col + 0.5) * cellWidth + jitterX,
            y: paddingTop + (row + 0.5) * cellHeight + jitterY
        };
    }

    // Create all grid cells
    const allCells = [];
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            allCells.push({ row: r, col: c });
        }
    }

    // Sort issues by number to maintain order (Issue 1 at top-left, etc.)
    issueItems.sort((a, b) => a.item.number - b.item.number);

    // Place issues first (1-10) in order from top-left
    issueItems.forEach((issueItem, i) => {
        if (i < allCells.length) {
            const cell = allCells[i];
            positions[issueItem.index] = getCellPosition(cell.row, cell.col);
        }
    });

    // Place about files after the issues
    const startIndex = issueItems.length;
    aboutItems.forEach((aboutItem, i) => {
        const cellIndex = startIndex + i;
        if (cellIndex < allCells.length) {
            const cell = allCells[cellIndex];
            positions[aboutItem.index] = getCellPosition(cell.row, cell.col);
        }
    });

    return positions;
}

// Generate random positions for folders - same messy layout on all screen sizes
// Rules:
// 1. About files (doc1, doc2, doc3) are placed in the center region
// 2. Issue folders (1-10) are distributed around them in zones with random positions
// 3. Overlapping is prevented but positions look organic/messy
function generateRandomFolderPositions(items, containerWidth, containerHeight, scaleFactor) {
    const positions = [];
    const isMobileView = isMobile();

    // Padding values - adjust for mobile
    // paddingTop accounts for header AND description panel (positioned at top: 80px, ~200px tall)
    const paddingTop = isMobileView ? 0.08 : 0.32;    // Less top padding on mobile (no desc panel)
    const paddingBottom = isMobileView ? 0.08 : 0.18;
    const paddingLeft = isMobileView ? 0.06 : 0.08;
    const paddingRight = isMobileView ? 0.06 : 0.08;

    // Define zones for issue folders - distributed around the about files
    // On mobile, use a more vertical distribution with more rows
    let issueZones;

    if (isMobileView) {
        // Mobile zones: 3 columns x 5 rows to spread items vertically
        issueZones = [
            // Row 1
            { minX: paddingLeft, maxX: 0.35, minY: paddingTop, maxY: 0.22 },
            { minX: 0.35, maxX: 0.65, minY: paddingTop, maxY: 0.22 },
            { minX: 0.65, maxX: 1 - paddingRight, minY: paddingTop, maxY: 0.22 },
            // Row 2
            { minX: paddingLeft, maxX: 0.35, minY: 0.22, maxY: 0.38 },
            { minX: 0.35, maxX: 0.65, minY: 0.22, maxY: 0.38 },
            { minX: 0.65, maxX: 1 - paddingRight, minY: 0.22, maxY: 0.38 },
            // Row 3
            { minX: paddingLeft, maxX: 0.35, minY: 0.38, maxY: 0.54 },
            { minX: 0.35, maxX: 0.65, minY: 0.38, maxY: 0.54 },
            { minX: 0.65, maxX: 1 - paddingRight, minY: 0.38, maxY: 0.54 },
            // Row 4
            { minX: paddingLeft, maxX: 0.35, minY: 0.54, maxY: 0.70 },
            { minX: 0.35, maxX: 0.65, minY: 0.54, maxY: 0.70 },
            { minX: 0.65, maxX: 1 - paddingRight, minY: 0.54, maxY: 0.70 },
            // Row 5
            { minX: paddingLeft, maxX: 0.35, minY: 0.70, maxY: 1 - paddingBottom },
            { minX: 0.35, maxX: 0.65, minY: 0.70, maxY: 1 - paddingBottom },
            { minX: 0.65, maxX: 1 - paddingRight, minY: 0.70, maxY: 1 - paddingBottom }
        ];
    } else {
        // Desktop zones - original layout
        // Zones overlap slightly to allow folders to cluster naturally
        // About files are at x: 0.32-0.68, y: 0.50-0.65 - zones keep large distance from them
        issueZones = [
            // Top row - 3 overlapping zones (below the description panel, stay above about files)
            { minX: paddingLeft, maxX: 0.35, minY: paddingTop, maxY: 0.42 },        // Top-left
            { minX: 0.25, maxX: 0.75, minY: paddingTop, maxY: 0.40 },               // Top-center
            { minX: 0.65, maxX: 1 - paddingRight, minY: paddingTop, maxY: 0.42 },   // Top-right
            // Middle row - 2 side zones (keep far from center horizontally)
            { minX: paddingLeft, maxX: 0.18, minY: 0.38, maxY: 0.76 },              // Middle-left
            { minX: 0.82, maxX: 1 - paddingRight, minY: 0.38, maxY: 0.76 },         // Middle-right
            // Bottom row - 3 overlapping zones (stay well below about files)
            { minX: paddingLeft, maxX: 0.35, minY: 0.74, maxY: 1 - paddingBottom }, // Bottom-left
            { minX: 0.25, maxX: 0.75, minY: 0.78, maxY: 1 - paddingBottom },        // Bottom-center
            { minX: 0.65, maxX: 1 - paddingRight, minY: 0.74, maxY: 1 - paddingBottom }, // Bottom-right
            // Corner zones (diagonal from about files)
            { minX: 0.12, maxX: 0.26, minY: 0.36, maxY: 0.48 },                     // Upper-inner-left
            { minX: 0.74, maxX: 0.88, minY: 0.66, maxY: 0.78 }                      // Lower-inner-right
        ];
    }

    // Shuffle zones for randomness
    const shuffledZones = [...issueZones].sort(() => Math.random() - 0.5);

    // Track all placed positions with their sizes
    const placedFolders = []; // { pos: {x, y}, size: number }
    // Increase minimum distance on mobile to prevent overlap
    const minFolderDistance = isMobileView ? 0.08 : 0.03;

    // Separate items into about files and issue folders
    const aboutItems = [];
    const issueItems = [];

    items.forEach((item, index) => {
        if (item.number === 'doc1' || item.number === 'doc2' || item.number === 'doc3') {
            aboutItems.push({ item, index });
        } else {
            issueItems.push({ item, index });
        }
    });

    // Initialize positions array with nulls
    for (let i = 0; i < items.length; i++) {
        positions[i] = null;
    }

    // Helper: Generate random position within a zone
    function randomInZone(zone) {
        return {
            x: zone.minX + Math.random() * (zone.maxX - zone.minX),
            y: zone.minY + Math.random() * (zone.maxY - zone.minY)
        };
    }

    // Helper: Check if a large folder would hide a small folder
    // Returns true if placement is problematic
    function wouldHideSmallFolder(pos, newSize) {
        for (const placed of placedFolders) {
            const dx = pos.x - placed.pos.x;
            const dy = pos.y - placed.pos.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            // Calculate size difference - if one is much larger than other
            const sizeDiff = Math.abs(newSize - placed.size);
            const largerSize = Math.max(newSize, placed.size);
            const smallerSize = Math.min(newSize, placed.size);

            // If there's a significant size difference (ratio > 1.4)
            // require more distance to prevent hiding
            if (largerSize / smallerSize > 1.4) {
                // Require distance proportional to size difference
                const requiredDistance = 0.06 + (sizeDiff / 1500);
                if (distance < requiredDistance) {
                    return true;
                }
            } else {
                // Similar sizes can overlap more
                if (distance < minFolderDistance) {
                    return true;
                }
            }
        }
        return false;
    }

    // Place about files in center region with random positions
    // On mobile, place them in the bottom rows; on desktop, in center area
    const aboutPositionsTemp = [];
    const aboutBounds = isMobileView ? {
        // Mobile: place about files in bottom area
        minX: 0.15,
        maxX: 0.85,
        minY: 0.78,
        maxY: 0.92
    } : {
        // Desktop: centered roughly in x: 0.30-0.70, y: 0.50-0.65
        minX: 0.32,
        maxX: 0.68,
        minY: 0.50,
        maxY: 0.65
    };
    const aboutMinDistance = isMobileView ? 0.25 : 0.12; // More distance on mobile

    // Helper to check distance from other about files
    function isTooCloseToAbout(pos, placedAbout) {
        for (const other of placedAbout) {
            const dx = pos.x - other.x;
            const dy = pos.y - other.y;
            if (Math.sqrt(dx * dx + dy * dy) < aboutMinDistance) {
                return true;
            }
        }
        return false;
    }

    // Generate random positions for about files
    const aboutPlacedPositions = [];
    const aboutSize = 85; // About files have size 85
    aboutItems.forEach((aboutItem) => {
        let pos;
        let attempts = 0;
        do {
            pos = {
                x: aboutBounds.minX + Math.random() * (aboutBounds.maxX - aboutBounds.minX),
                y: aboutBounds.minY + Math.random() * (aboutBounds.maxY - aboutBounds.minY)
            };
            attempts++;
        } while (isTooCloseToAbout(pos, aboutPlacedPositions) && attempts < 50);

        aboutPositionsTemp.push({ aboutItem, pos });
        aboutPlacedPositions.push(pos);
        placedFolders.push({ pos, size: aboutSize });
    });

    // Sort by x position and ensure doc1 gets leftmost
    aboutPositionsTemp.sort((a, b) => a.pos.x - b.pos.x);
    const doc1Entry = aboutPositionsTemp.find(e => e.aboutItem.item.number === 'doc1');

    if (doc1Entry && doc1Entry !== aboutPositionsTemp[0]) {
        const leftmostPos = aboutPositionsTemp[0].pos;
        const doc1Pos = doc1Entry.pos;
        aboutPositionsTemp[0].pos = doc1Pos;
        doc1Entry.pos = leftmostPos;
    }

    aboutPositionsTemp.forEach(({ aboutItem, pos }) => {
        positions[aboutItem.index] = pos;
    });

    // Place issue folders in zones - one folder per zone with random position within
    // Check for size differences to prevent large folders hiding small ones
    issueItems.forEach((issueItem, i) => {
        const zone = shuffledZones[i % shuffledZones.length];
        const folderSize = issueItem.item.size;
        let pos;
        let attempts = 0;

        do {
            pos = randomInZone(zone);
            attempts++;
        } while (wouldHideSmallFolder(pos, folderSize) && attempts < 50);

        positions[issueItem.index] = pos;
        placedFolders.push({ pos, size: folderSize });
    });

    return positions;
}

// Initialize desktop
function initDesktop() {
    const container = document.getElementById('foldersContainer');

    // Clear existing folders to prevent duplicates
    container.innerHTML = '';

    const containerWidth = container.offsetWidth;
    const containerHeight = container.offsetHeight;

    // Calculate responsive scale factor based on viewport width
    // Base scale is for 1920px width
    const baseWidth = 1920;
    const currentWidth = window.innerWidth;
    let scaleFactor = currentWidth / baseWidth;

    // Apply scaling limits to prevent folders from being too small or too large
    scaleFactor = Math.max(0.4, Math.min(scaleFactor, 1.2));

    // Further adjust for very small screens
    if (currentWidth <= 768) {
        scaleFactor = Math.max(0.5, currentWidth / 1200);
    }
    if (currentWidth <= 480) {
        scaleFactor = Math.max(0.35, currentWidth / 1400);
    }

    // Generate positions for folders on each page load
    // On mobile: use clean grid layout for better usability
    // On desktop: use messy organic layout
    let positions;
    if (isMobile()) {
        positions = generateMobileGridPositions(items);
    } else {
        positions = generateRandomFolderPositions(items, containerWidth, containerHeight, scaleFactor);
    }

    // Pre-calculate all icon bounds for description panel positioning
    const iconBounds = items.map((item, i) => {
        const size = item.size * scaleFactor;
        const aspectRatio = item.aspectRatio;
        const iconWidth = size;
        const iconHeight = size * aspectRatio;
        const pos = positions[i];
        const left = pos.x * containerWidth - iconWidth / 2;
        const top = pos.y * containerHeight - iconHeight / 2;

        return {
            left: left,
            top: top,
            width: iconWidth,
            height: iconHeight
        };
    });

    // Calculate optimal position for the main description panel
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;
    const mainDescPanelPosition = calculateDescriptionPanelPosition(
        iconBounds,
        windowWidth,
        windowHeight,
        480, // panel width
        200  // estimated panel height
    );

    items.forEach((item, i) => {
        const folderItem = document.createElement('div');
        // Add issue-specific hover class for issues 1-10
        const hoverClass = (item.number >= 1 && item.number <= 10) ? `issue-${item.number}-hover` : '';
        folderItem.className = `folder-item clickable ${hoverClass}`.trim();
        folderItem.dataset.number = item.number;
        // Add data-issue attribute for styling (issues 1-10)
        if (item.number >= 1 && item.number <= 10) {
            folderItem.dataset.issue = item.number;
        }
        folderItem.style.setProperty('--item-index', i);

        // Apply responsive scaling to folder size
        const size = item.size * scaleFactor;
        const aspectRatio = item.aspectRatio;
        const iconWidth = size;
        const iconHeight = size * aspectRatio;




        const pos = positions[i];
        const left = pos.x * containerWidth - iconWidth / 2;
        const top = pos.y * containerHeight - iconHeight / 2;


        // let left = pos.x * containerWidth - iconWidth / 2;
        // let top = pos.y * containerHeight - iconHeight / 2;

        // // Check for saved position (use 'desktop' for main page folders)
        // const folderId = `folder-desktop-${item.number}`;
        // const savedPos = getSavedPosition('folder', folderId);
        // if (savedPos && savedPos.left && savedPos.top) {
        //     folderItem.style.cssText = `
        //         left: ${savedPos.left};
        //         top: ${savedPos.top};
        //         --item-index: ${i};
        //     `;
        // } else {
        folderItem.style.cssText = `
                left: ${left}px;
                top: ${top}px;
                --item-index: ${i};
            `;
        // }

        const folderIcon = document.createElement('div');
        folderIcon.className = 'folder-icon';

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
        } else {
            folderIcon.style.cssText = `
                width: ${iconWidth}px;
                height: ${iconHeight}px;
                background-image: url('${item.imageUrl}');
                background-color: #666;
            `;

            // Add image preloading to ensure it displays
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

        const folderLabel = document.createElement('div');
        folderLabel.className = 'folder-label';
        // Position label below the folder accounting for rotation
        folderLabel.style.top = `${iconHeight + 12}px`;

        // Calculate responsive font sizes
        const baseFontSize = scaleFactor;

        // For documents, show title below (like issues)
        if (item.number === 'doc1' || item.number === 'doc2' || item.number === 'doc3') {
            const titleParts = item.title.split('<br>').map(part => `<span>${part}</span>`).join('<br>');
            folderLabel.innerHTML = `
                <span class="folder-title" style="font-size: ${0.9 * baseFontSize}rem;">${titleParts}</span>
            `;
        } else {
            // On mobile, show only "Issue X" - on desktop show full label
            if (isMobile()) {
                folderLabel.innerHTML = `
                    <span class="folder-number" style="font-size: ${0.9 * baseFontSize}rem;">${getIssueLabel(item.number)}</span>
                `;
            } else {
                // Wrap each part between <br> tags in a span to prevent unwanted line breaks
                const titleParts = item.title.split('<br>').map(part => `<span>${part}</span>`).join('<br>');

                folderLabel.innerHTML = `
                    <span class="folder-number" style="font-size: ${0.8 * baseFontSize}rem;">${getIssueLabel(item.number).toUpperCase()}</span>
                    <span class="folder-title" style="font-size: ${1.0 * baseFontSize}rem;">${titleParts}</span>
                    ${item.subtitle ? `<span class="folder-subtitle" style="font-size: ${0.8 * baseFontSize}rem;">${item.subtitle}</span>` : ''}
                `;
            }
        }

        folderItem.appendChild(folderIcon);
        folderItem.appendChild(folderLabel);

        // Click handlers - on mobile, single click opens immediately
        // On desktop, single click selects, double click opens
        let touchMoved = false;
        let longPressTimer = null;
        let touchStartX, touchStartY, touchStartLeft, touchStartTop;
        let isBeingDragged = false;

        folderItem.addEventListener('touchstart', (e) => {
            touchMoved = false;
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
                touchMoved = true;
            }

            // If in drag mode and dragging this item, move it
            if (isGlobalDragMode && isBeingDragged) {
                e.preventDefault();

                // Use mobile sorting logic if available
                if (window.handleMobileDragMove && mobileGridState.isActive) {
                    handleMobileDragMove(folderItem, dx, dy, touch.clientX, touch.clientY);
                } else {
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

                // End sorting drag
                if (window.endMobileDrag) {
                    endMobileDrag(folderItem);
                }

                // Save folder position after drag
                savePosition('desktop-icon', item.number, folderItem.offsetLeft, folderItem.offsetTop);
                return;
            }

            // If in drag mode but not dragging, do nothing (stay in drag mode)
            if (isGlobalDragMode) return;

            if (touchMoved) return; // Was a scroll, not a tap

            e.preventDefault();
            e.stopPropagation();

            // On touch: single tap opens directly
            folderItem.classList.add('selected');
            setTimeout(() => {
                openItem(item.number);
            }, 100);
        });

        folderItem.addEventListener('touchcancel', () => {
            clearTimeout(longPressTimer);
            isBeingDragged = false;
            folderItem.classList.remove('dragging');
            if (window.endMobileDrag) {
                endMobileDrag(folderItem);
            }
        });

        folderItem.addEventListener('click', (e) => {
            e.stopPropagation();

            // If in drag mode, don't open
            if (isGlobalDragMode) return;

            if (isMobile() || isTouchDevice) {
                // On mobile: single tap opens directly
                folderItem.classList.add('selected');
                setTimeout(() => {
                    openItem(item.number);
                }, 150);
            } else {
                // On desktop: single click selects
                selectFolder(item.number);
            }
        });

        folderItem.addEventListener('dblclick', (e) => {
            e.stopPropagation();
            // Double click always opens (for desktop)
            if (!isMobile() && !isTouchDevice) {
                openItem(item.number);
            }
        });

        // Drag functionality - mouse for desktop
        let isDragging = false;
        let startX, startY, startLeft, startTop;

        folderItem.addEventListener('mousedown', (e) => {
            if (e.target.classList.contains('folder-label') ||
                e.target.classList.contains('folder-number') ||
                e.target.classList.contains('folder-title') ||
                e.target.classList.contains('folder-subtitle')) {
                return;
            }

            isDragging = true;
            folderItem.classList.add('dragging');
            startX = e.clientX;
            startY = e.clientY;
            startLeft = folderItem.offsetLeft;
            startTop = folderItem.offsetTop;

            // Bring folder to top immediately on click
            maxZIndex += 10;
            folderItem.style.zIndex = maxZIndex;

            e.preventDefault();
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;

            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            folderItem.style.left = (startLeft + dx) + 'px';
            folderItem.style.top = (startTop + dy) + 'px';
        });

        document.addEventListener('mouseup', () => {
            if (isDragging) {
                isDragging = false;
                folderItem.classList.remove('dragging');
                // Save folder position after drag
                savePosition('desktop-icon', item.number, folderItem.offsetLeft, folderItem.offsetTop);
            }
        });

        container.appendChild(folderItem);
    });

    // Create views panel on main desktop
    createViewsPanel();

    // Create main description panel on desktop with calculated position
    createMainDescriptionPanel(mainDescPanelPosition);
}

// Select folder
function selectFolder(folderNumber) {
    document.querySelectorAll('.folder-item').forEach(item => {
        item.classList.remove('selected');
    });

    if (folderNumber !== null) {
        const folderItem = document.querySelector(`.folder-item[data-number="${folderNumber}"]`);
        if (folderItem) {
            folderItem.classList.add('selected');
            selectedFolderNumber = folderNumber;
        }
    } else {
        selectedFolderNumber = null;
    }
}

// Desktop click handler to deselect folders
const desktop = document.querySelector('.desktop');
const foldersContainer = document.getElementById('foldersContainer');

desktop.addEventListener('click', (e) => {
    // Only deselect if clicking on desktop background, not on a folder
    if (e.target === desktop || e.target === foldersContainer) {
        selectFolder(null);
    }
});

foldersContainer.addEventListener('click', (e) => {
    // Stop propagation for folder clicks
    if (e.target.closest('.folder-item')) {
        e.stopPropagation();
    }
});

// Close dropdown when clicking on blue background
document.addEventListener('click', (e) => {
    const issuePane = document.getElementById('issuePane');
    const viewButton = document.querySelector('.view-mode-button');
    const dropdown = document.querySelector('.view-options');

    // Close dropdown if clicking outside it
    if (dropdown && !dropdown.contains(e.target) && !viewButton.contains(e.target)) {
        dropdown.remove();
    }

    // Close pane if clicking on pane background (not on content)
    if (issuePane && issuePane.classList.contains('active')) {
        if (e.target === issuePane.querySelector('.pane-background')) {
            closeIssuePane();
        }
    }
});

