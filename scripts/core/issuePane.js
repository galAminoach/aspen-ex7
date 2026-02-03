// Open issue pane functionality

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

    // Set issue title in pane header (left side)
    // Format: "ISSUE N — TITLE" with clickable ASPEN prefix
    paneTitle.innerHTML = `
        <span class="pane-breadcrumb">
            <span class="pane-breadcrumb-item pane-breadcrumb-aspen" title="Return to Desktop">ASPEN</span>
            <span class="pane-breadcrumb-separator">›</span>
            <span class="pane-breadcrumb-item pane-breadcrumb-issue active">${getIssueLabel(issueNumber).toUpperCase()} [${issue.title.toUpperCase()}]</span>
        </span>
    `;

    // Add click handler for ASPEN breadcrumb to return to desktop (click + touch for mobile)
    const aspenBreadcrumb = paneTitle.querySelector('.pane-breadcrumb-aspen');
    if (aspenBreadcrumb) {
        const handleAspenClick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            closeIssuePane();
        };
        aspenBreadcrumb.addEventListener('click', handleAspenClick);
        aspenBreadcrumb.addEventListener('touchend', handleAspenClick);
    }

    // Update header view buttons to reflect current view mode
    if (typeof updateHeaderViewButtons === 'function') {
        updateHeaderViewButtons();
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
    requestAnimationFrame(() => {
        const content = issueContents[issueNumber] || [];
        currentIssueItems = content; // Store for view mode switching
        const container = document.getElementById('paneFoldersContainer');
        const containerWidth = container.offsetWidth;
        const containerHeight = container.offsetHeight;

        // Calculate responsive scale factor (same as desktop)
        const baseWidth = 1920;
        const currentWidth = window.innerWidth;
        const isMobileView = isMobile();
        let scaleFactor = currentWidth / baseWidth;
        scaleFactor = Math.max(0.4, Math.min(scaleFactor, 1.2));

        if (currentWidth <= 768) {
            // Better scaling for mobile - smaller icons to fit compositions
            scaleFactor = Math.max(0.4, currentWidth / 1400);
        }
        if (currentWidth <= 480) {
            scaleFactor = Math.max(0.3, currentWidth / 1600);
        }

        // Generate positions for content folders
        // Use percentage-based padding - more padding on mobile to prevent edge cutoff
        const paddingLeft = containerWidth * (isMobileView ? 0.10 : 0.08);
        const paddingRight = containerWidth * (isMobileView ? 0.10 : 0.08);
        const paddingTop = containerHeight * (isMobileView ? 0.06 : 0.08);
        const paddingBottom = containerHeight * (isMobileView ? 0.12 : 0.15);
        const usableWidth = containerWidth - paddingLeft - paddingRight;
        const usableHeight = containerHeight - paddingTop - paddingBottom;

        // Issue-specific layout RULES - each issue has a unique composition method
        // type: determines the compositional framework for randomization
        // sizeMode: 'uniform-small' | 'uniform-medium' | 'uniform-large' | 'varied' | 'extreme-varied'
        // sizeScale: multiplier for base size (default 1.0)
        // sizeVariation: how much sizes can vary (0 = none, 1 = full range)
        const layoutRules = {
            1: { type: 'grid', sizeMode: 'uniform-small', sizeScale: 1.0 },  // Groundbreakers - neat uniform icons
            2: { type: 'perimeter', minDistanceFactor: 1.0, sizeMode: 'uniform-medium', sizeScale: 1.0 },  // White Box - gallery, uniform
            3: { type: 'explosion', minDistanceFactor: 0.3, sizeMode: 'extreme-varied', sizeScale: 1.2 },  // Pop Art - wild size differences
            4: { type: 'diagonal', minDistanceFactor: 0.8, sizeMode: 'varied', sizeScale: 1.1 },  // McLuhan - moderate variety
            5: { type: 'strict-grid', minDistanceFactor: 2.0, sizeMode: 'minimal', sizeScale: 0.5 },  // Minimalism - tiny uniform grid
            6: { type: 'arc', minDistanceFactor: 0.6, sizeMode: 'varied', sizeScale: 1.1 },  // Performance - theatrical variety
            7: { type: 'rows', minDistanceFactor: 0.9, sizeMode: 'uniform-medium', sizeScale: 1.0 },  // British - orderly uniform
            8: { type: 'scattered', minDistanceFactor: 0.4, sizeMode: 'varied', sizeScale: 1.0 },  // Conceptual - document variety
            9: { type: 'spiral', minDistanceFactor: 0.5, sizeMode: 'extreme-varied', sizeScale: 1.2 },  // Psychedelic - organic wild sizes
            10: { type: 'asymmetric', minDistanceFactor: 1.0, sizeMode: 'uniform-medium', sizeScale: 1.0 }  // Japanese - harmonious uniform
        };

        const rules = layoutRules[issueNumber] || { type: 'random', minDistanceFactor: 0.8, sizeMode: 'varied', sizeScale: 1.0 };

        // Calculate item size based on rules
        function calculateItemSize(baseSize, rules) {
            // On mobile, use uniform sizes for clean grid layout
            if (isMobileView) {
                const screenWidth = window.innerWidth;
                // Issue 5 (Minimalism) - smaller icons for compact display
                if (issueNumber === 5) {
                    const mobileIconSize = Math.min(38, (screenWidth - 40) / 6);
                    return mobileIconSize;
                }
                // Other issues - smaller mobile size for better fit
                const mobileIconSize = Math.min(65, (screenWidth - 60) / 4);
                return mobileIconSize;
            }

            const scale = rules.sizeScale || 1.0;
            const mode = rules.sizeMode || 'varied';

            switch (mode) {
                case 'minimal':
                    // Very small, museum-label sized icons for minimalism
                    return 55 * scale * scaleFactor;
                case 'uniform-small':
                    return 100 * scale * scaleFactor;
                case 'uniform-medium':
                    return 130 * scale * scaleFactor;
                case 'uniform-large':
                    return 170 * scale * scaleFactor;
                case 'extreme-varied':
                    // Some very small, some very large - dramatic contrast
                    const extremeRandom = Math.random();
                    if (extremeRandom < 0.25) return (70 + Math.random() * 40) * scale * scaleFactor;   // Small
                    if (extremeRandom > 0.75) return (200 + Math.random() * 80) * scale * scaleFactor;  // Large
                    return (120 + Math.random() * 50) * scale * scaleFactor; // Medium
                case 'varied':
                default:
                    // Moderate variation around the base size
                    return (baseSize * (0.8 + Math.random() * 0.5)) * scale * scaleFactor;
            }
        }

        // Shuffle array using Fisher-Yates algorithm
        function shuffleArray(array) {
            const shuffled = [...array];
            for (let i = shuffled.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
            }
            return shuffled;
        }

        // Generate positions based on layout type
        function generatePositions(items, rules) {
            const positions = new Array(items.length);
            const numItems = items.length;
            const centerX = paddingLeft + usableWidth / 2;
            const centerY = paddingTop + usableHeight / 2;

            // On mobile, always use a clean grid layout
            if (isMobileView) {
                const cols = 3;
                const rows = Math.ceil(numItems / cols);
                const cellW = usableWidth / cols;
                // Issue 5 (Minimalism) - fixed row height for compact layout
                // Other issues - distribute evenly
                const cellH = (issueNumber === 5) ? 75 : (usableHeight / rows);

                for (let i = 0; i < numItems; i++) {
                    const col = i % cols;
                    const row = Math.floor(i / cols);
                    // Items placed in order (Item 1 top-left, etc.)
                    positions[i] = {
                        x: paddingLeft + (col + 0.5) * cellW,
                        y: paddingTop + (row + 0.5) * cellH
                    };
                }
                return positions;
            }

            // Create shuffled indices so items are randomly assigned to composition slots
            const shuffledIndices = shuffleArray([...Array(numItems).keys()]);

            if (rules.type === 'strict-grid') {
                // Strict ordered grid - items in numerical order, small and precise
                // Perfect for minimalism - mathematical, systematic, no randomness
                const cols = Math.ceil(Math.sqrt(numItems));
                const rows = Math.ceil(numItems / cols);

                // Calculate cell size with extra spacing for minimalist white space
                const cellW = usableWidth / (cols + 1);  // Extra column of whitespace
                const cellH = usableHeight / (rows + 0.5);  // Extra row of whitespace

                // Offset to center the grid with margins
                const offsetX = cellW * 0.5;
                const offsetY = cellH * 0.25;

                for (let i = 0; i < numItems; i++) {
                    const col = i % cols;
                    const row = Math.floor(i / cols);
                    // Items in strict numerical order (no shuffle)
                    positions[i] = {
                        x: paddingLeft + offsetX + (col + 0.5) * cellW,
                        y: paddingTop + offsetY + (row + 0.5) * cellH
                    };
                }
            } else if (rules.type === 'grid') {
                // Fixed neat grid (like iPhone) - shuffle which item goes in which cell
                const cols = Math.ceil(Math.sqrt(numItems * 1.2));
                const rows = Math.ceil(numItems / cols);
                const cellW = usableWidth / cols;
                const cellH = usableHeight / rows;

                for (let i = 0; i < numItems; i++) {
                    const col = i % cols;
                    const row = Math.floor(i / cols);
                    // Use shuffled index to place items randomly in grid cells
                    positions[shuffledIndices[i]] = {
                        x: paddingLeft + (col + 0.5) * cellW,
                        y: paddingTop + (row + 0.5) * cellH
                    };
                }
            } else if (rules.type === 'perimeter') {
                // Gallery walls - items distributed along the edges
                const perimeterLength = 2 * usableWidth + 2 * usableHeight;
                const spacing = perimeterLength / numItems;

                for (let i = 0; i < numItems; i++) {
                    let dist = (i * spacing) + (Math.random() - 0.5) * spacing * 0.4;
                    dist = dist % perimeterLength;

                    let x, y;
                    if (dist < usableWidth) {
                        // Top edge
                        x = paddingLeft + dist + (Math.random() - 0.5) * 30;
                        y = paddingTop + Math.random() * usableHeight * 0.15;
                    } else if (dist < usableWidth + usableHeight) {
                        // Right edge
                        x = paddingLeft + usableWidth - Math.random() * usableWidth * 0.15;
                        y = paddingTop + (dist - usableWidth) + (Math.random() - 0.5) * 30;
                    } else if (dist < 2 * usableWidth + usableHeight) {
                        // Bottom edge
                        x = paddingLeft + usableWidth - (dist - usableWidth - usableHeight) + (Math.random() - 0.5) * 30;
                        y = paddingTop + usableHeight - Math.random() * usableHeight * 0.15;
                    } else {
                        // Left edge
                        x = paddingLeft + Math.random() * usableWidth * 0.15;
                        y = paddingTop + usableHeight - (dist - 2 * usableWidth - usableHeight) + (Math.random() - 0.5) * 30;
                    }
                    positions[shuffledIndices[i]] = { x, y };
                }
            } else if (rules.type === 'explosion') {
                // Burst from center - items radiate outward with random angles
                for (let i = 0; i < numItems; i++) {
                    const angle = (i / numItems) * Math.PI * 2 + (Math.random() - 0.5) * 0.8;
                    const minRadius = Math.min(usableWidth, usableHeight) * 0.15;
                    const maxRadius = Math.min(usableWidth, usableHeight) * 0.45;
                    const radius = minRadius + Math.random() * (maxRadius - minRadius);

                    positions[shuffledIndices[i]] = {
                        x: centerX + Math.cos(angle) * radius * (usableWidth / usableHeight),
                        y: centerY + Math.sin(angle) * radius
                    };
                }
            } else if (rules.type === 'diagonal') {
                // Diagonal cascade - items flow from top-left to bottom-right
                for (let i = 0; i < numItems; i++) {
                    const progress = i / (numItems - 1 || 1);
                    const baseX = paddingLeft + progress * usableWidth;
                    const baseY = paddingTop + progress * usableHeight;

                    // Add perpendicular offset for variation
                    const perpOffset = (Math.random() - 0.5) * usableWidth * 0.25;
                    const angle = Math.atan2(usableHeight, usableWidth) + Math.PI / 2;

                    positions[shuffledIndices[i]] = {
                        x: baseX + Math.cos(angle) * perpOffset,
                        y: baseY + Math.sin(angle) * perpOffset
                    };
                }
            } else if (rules.type === 'corners') {
                // Sparse corners - items gravitate toward corners with lots of space
                const corners = [
                    { x: paddingLeft + usableWidth * 0.15, y: paddingTop + usableHeight * 0.15 },
                    { x: paddingLeft + usableWidth * 0.85, y: paddingTop + usableHeight * 0.15 },
                    { x: paddingLeft + usableWidth * 0.15, y: paddingTop + usableHeight * 0.85 },
                    { x: paddingLeft + usableWidth * 0.85, y: paddingTop + usableHeight * 0.85 }
                ];

                for (let i = 0; i < numItems; i++) {
                    const corner = corners[i % 4];
                    const spread = Math.min(usableWidth, usableHeight) * 0.2;

                    positions[shuffledIndices[i]] = {
                        x: corner.x + (Math.random() - 0.5) * spread,
                        y: corner.y + (Math.random() - 0.5) * spread
                    };
                }
            } else if (rules.type === 'arc') {
                // Stage arrangement - horizontal spread with depth rows (like performers on stage)
                const numRows = Math.min(3, Math.ceil(numItems / 4));
                const rowSpacing = usableHeight / (numRows + 1);

                for (let i = 0; i < numItems; i++) {
                    const row = i % numRows;
                    const itemsInRow = Math.ceil(numItems / numRows);
                    const colInRow = Math.floor(i / numRows);
                    const colSpacing = usableWidth / (itemsInRow + 1);

                    // Stagger rows - back rows offset horizontally
                    const rowOffset = (row % 2 === 1) ? colSpacing * 0.5 : 0;

                    positions[shuffledIndices[i]] = {
                        x: paddingLeft + colSpacing * (colInRow + 1) + rowOffset + (Math.random() - 0.5) * colSpacing * 0.3,
                        y: paddingTop + rowSpacing * (row + 1) + (Math.random() - 0.5) * rowSpacing * 0.2
                    };
                }
            } else if (rules.type === 'rows') {
                // Horizontal rows with slight randomness
                const numRows = Math.ceil(Math.sqrt(numItems * 0.6));
                const itemsPerRow = Math.ceil(numItems / numRows);
                const rowHeight = usableHeight / numRows;

                for (let i = 0; i < numItems; i++) {
                    const row = Math.floor(i / itemsPerRow);
                    const col = i % itemsPerRow;
                    const itemsInThisRow = Math.min(itemsPerRow, numItems - row * itemsPerRow);
                    const colWidth = usableWidth / itemsInThisRow;

                    positions[shuffledIndices[i]] = {
                        x: paddingLeft + (col + 0.5) * colWidth + (Math.random() - 0.5) * colWidth * 0.3,
                        y: paddingTop + (row + 0.5) * rowHeight + (Math.random() - 0.5) * rowHeight * 0.25
                    };
                }
            } else if (rules.type === 'scattered') {
                // Papers on desk - clustered groups with overlaps allowed
                const numClusters = Math.ceil(numItems / 3);
                const clusterCenters = [];

                // Generate cluster centers
                for (let c = 0; c < numClusters; c++) {
                    clusterCenters.push({
                        x: paddingLeft + usableWidth * 0.2 + Math.random() * usableWidth * 0.6,
                        y: paddingTop + usableHeight * 0.2 + Math.random() * usableHeight * 0.6
                    });
                }

                for (let i = 0; i < numItems; i++) {
                    const cluster = clusterCenters[i % numClusters];
                    const spread = Math.min(usableWidth, usableHeight) * 0.15;

                    positions[shuffledIndices[i]] = {
                        x: cluster.x + (Math.random() - 0.5) * spread * 2,
                        y: cluster.y + (Math.random() - 0.5) * spread * 2
                    };
                }
            } else if (rules.type === 'spiral') {
                // Organic spiral outward from center
                const maxRadius = Math.min(usableWidth, usableHeight) * 0.45;
                const spiralTurns = 1.5;

                for (let i = 0; i < numItems; i++) {
                    const progress = i / numItems;
                    const angle = progress * Math.PI * 2 * spiralTurns + Math.random() * 0.5;
                    const radius = progress * maxRadius + Math.random() * maxRadius * 0.15;

                    positions[shuffledIndices[i]] = {
                        x: centerX + Math.cos(angle) * radius * (usableWidth / usableHeight) * 0.9,
                        y: centerY + Math.sin(angle) * radius
                    };
                }
            } else if (rules.type === 'asymmetric') {
                // Zen asymmetric balance - weighted to one side
                const weightedSide = Math.random() < 0.5 ? 'left' : 'right';
                const primaryZone = weightedSide === 'left' ? 0.65 : 0.35;

                for (let i = 0; i < numItems; i++) {
                    let x, y;
                    if (i < numItems * 0.7) {
                        // 70% of items in the weighted zone
                        if (weightedSide === 'left') {
                            x = paddingLeft + Math.random() * usableWidth * primaryZone;
                        } else {
                            x = paddingLeft + usableWidth * (1 - primaryZone) + Math.random() * usableWidth * primaryZone;
                        }
                    } else {
                        // 30% of items as counterbalance on opposite side
                        if (weightedSide === 'left') {
                            x = paddingLeft + usableWidth * 0.7 + Math.random() * usableWidth * 0.3;
                        } else {
                            x = paddingLeft + Math.random() * usableWidth * 0.3;
                        }
                    }
                    y = paddingTop + Math.random() * usableHeight;
                    positions[shuffledIndices[i]] = { x, y };
                }
            } else {
                // Fallback: random positions with spacing rules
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
                        bestPos = {
                            x: paddingLeft + Math.random() * usableWidth,
                            y: paddingTop + Math.random() * usableHeight
                        };
                    }

                    positions.push(bestPos);
                    placedItems.push({ x: bestPos.x, y: bestPos.y, size: itemSize });
                }
            }

            // Apply collision avoidance pass for non-grid layouts
            if (rules.type !== 'grid' && rules.minDistanceFactor) {
                return applyCollisionAvoidance(positions, items, rules.minDistanceFactor);
            }

            return positions;
        }

        // Collision avoidance - nudge overlapping items apart
        // On mobile, apply multiple passes with stronger separation
        function applyCollisionAvoidance(positions, items, minDistanceFactor) {
            const n = positions.length;
            // More passes on mobile for better separation
            const passes = isMobileView ? 3 : 1;
            // Stronger separation factor on mobile
            const mobileFactor = isMobileView ? 1.5 : 1.0;

            for (let pass = 0; pass < passes; pass++) {
                for (let i = 0; i < n; i++) {
                    const itemSize = (items[i].size || 100) * scaleFactor;
                    for (let j = i + 1; j < n; j++) {
                        const otherSize = (items[j].size || 100) * scaleFactor;
                        const dx = positions[j].x - positions[i].x;
                        const dy = positions[j].y - positions[i].y;
                        const distSq = dx * dx + dy * dy;
                        const avgSize = (itemSize + otherSize) / 2;
                        const minDist = avgSize * minDistanceFactor * 0.6 * mobileFactor;

                        if (distSq < minDist * minDist && distSq > 0) {
                            const dist = Math.sqrt(distSq);
                            const overlap = (minDist - dist) / 2;
                            const nx = dx / dist;
                            const ny = dy / dist;

                            positions[i].x -= nx * overlap * 0.5;
                            positions[i].y -= ny * overlap * 0.5;
                            positions[j].x += nx * overlap * 0.5;
                            positions[j].y += ny * overlap * 0.5;
                        }
                    }
                }
            }
            return positions;
        }

        // Pre-calculate sizes for all items based on rules (so they're consistent)
        const itemSizes = content.map((item) => {
            const baseSize = item.size || 100;
            return calculateItemSize(baseSize, rules);
        });

        const positions = generatePositions(content, rules);

        // Pre-calculate icon bounds for description panel positioning
        const iconBounds = content.map((item, i) => {
            const size = itemSizes[i];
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

            // Check if this item is restricted (non-clickable)
            const isRestricted = typeof isItemRestricted === 'function' && isItemRestricted(issueNumber, item.number);

            // Don't add clickable or hover classes for restricted items
            if (isRestricted) {
                folderItem.className = 'folder-item non-clickable';
            } else {
                folderItem.className = `folder-item clickable issue-${issueNumber}-hover`;
            }

            folderItem.dataset.number = item.number;
            folderItem.dataset.issue = issueNumber;
            folderItem.dataset.index = i;
            folderItem.dataset.imageUrl = item.imageUrl;

            // Use pre-calculated size from rules
            const size = itemSizes[i];
            const aspectRatio = item.aspectRatio || 1;
            const iconWidth = size;
            const iconHeight = size * aspectRatio;

            // Get position from layout
            let left = positions[i].x - iconWidth / 2;
            // On mobile, align icons by top edge so rows are even
            // On desktop, center vertically for artistic layouts
            let top = isMobileView
                ? positions[i].y - size / 2  // Align by top using uniform size
                : positions[i].y - iconHeight / 2;  // Center by actual height

            // Keep within bounds (respect padding on all sides)
            left = Math.max(paddingLeft, Math.min(containerWidth - iconWidth - paddingRight, left));
            top = Math.max(paddingTop, Math.min(containerHeight - iconHeight - paddingBottom, top));

            folderItem.style.cssText = `
                left: ${left}px;
                top: ${top}px;
                --folder-index: ${i};
            `;
            folderItem.dataset.originalLeft = left;
            folderItem.dataset.originalTop = top;

            const folderIcon = document.createElement('div');
            folderIcon.className = 'folder-icon';

            // Check if this item has files and determine content type
            const itemKey = `${issueNumber}-${item.number}`;
            const files = itemFiles[itemKey];
            let itemContentType = null;

            // Check for explicit iconType in item definition (e.g., form icons without content)
            if (item.iconType) {
                itemContentType = item.iconType;
            }
            // Detect content type from files
            // Skip coloring-book-panel and artwork-panel items - they should use the item's imageUrl instead of an icon
            else if (files && files.length > 0 && !(files[0].panelType && (files[0].panelType.includes('coloring-book') || files[0].panelType.includes('artwork')))) {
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

            // Mark items with no content as non-clickable
            if (item.noContent) {
                folderItem.classList.add('no-content');
                folderItem.style.cursor = 'default';
            }

            // Apply cursor styling for restricted items (keep pointer-events for dragging)
            if (isRestricted) {
                folderItem.style.cursor = 'default';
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
                // Add data attribute for CSS targeting
                folderItem.dataset.iconType = itemContentType;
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
                    folderIcon.innerHTML = '<div style="color: #FAFAFA; font-size: 24px; font-weight: bold;">?</div>';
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
            // Only set inline top position on desktop - mobile uses CSS flexbox
            if (!isMobileView) {
                folderLabel.style.top = `${iconHeight + 12}px`;
            }

            // Calculate responsive font sizes (same as desktop)
            const baseFontSize = scaleFactor;

            // For documents, show title below (like issues)
            if (item.number === 'doc1' || item.number === 'doc2' || item.number === 'doc3') {
                const titleParts = item.title.split('<br>').map(part => `<span>${part}</span>`).join('<br>');
                folderLabel.innerHTML = `
                    <span class="folder-title" style="font-size: ${0.8 * baseFontSize}rem;">${titleParts}</span>
                `;
            } else {
                // On mobile, show only "Item X" - on desktop show full label
                if (isMobile()) {
                    folderLabel.innerHTML = `
                        <span class="folder-number" style="font-size: ${0.8 * baseFontSize}rem;">Item ${item.number}</span>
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

                    // Save position for this issue
                    savePosition(`issue-${currentIssueNumber}-icon`, item.number, folderItem.offsetLeft, folderItem.offsetTop);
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

            // Add drag functionality (only in icons mode, disabled on mobile)
            let isDragging = false;
            let dragStarted = false;
            let wasDragged = false; // Flag to prevent click after drag
            let startX, startY, startLeft, startTop;
            const DRAG_THRESHOLD = 5; // pixels to move before starting drag

            // Add click handler - single click opens (if not dragging)
            folderItem.addEventListener('click', (e) => {
                e.stopPropagation();
                // Skip interaction for items with no content
                if (folderItem.classList.contains('no-content')) return;

                // If we just finished dragging, don't open
                if (wasDragged) return;

                const itemNumber = item.number;
                const key = `${currentIssueNumber}-${itemNumber}`;

                // Single click always opens (mobile or desktop)
                folderItem.classList.add('selected');
                if (itemFiles[key]) {
                    setTimeout(() => {
                        openAllFilePanes(itemNumber);
                    }, 150);
                }
            });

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
                    // Set wasDragged if actual dragging occurred (moved beyond threshold)
                    if (dragStarted) {
                        wasDragged = true;
                        // Clear the flag after a brief delay (after click event fires)
                        setTimeout(() => { wasDragged = false; }, 50);
                    }
                    isDragging = false;
                    dragStarted = false;
                    folderItem.classList.remove('dragging');
                    // Save position for this issue
                    savePosition(`issue-${currentIssueNumber}-icon`, item.number, folderItem.offsetLeft, folderItem.offsetTop);
                }
            });

            container.appendChild(folderItem);
        });

        // Apply any saved positions for this issue's icons
        if (typeof applySavedIssuePositions === 'function') {
            applySavedIssuePositions(issueNumber);
        }

        // If we're in a view mode other than icons, apply that view mode
        // This ensures switching issues in column/list/gallery view works correctly
        if (currentViewMode && currentViewMode !== 'icons') {
            // Use a small delay to ensure DOM is ready
            setTimeout(() => {
                switchViewMode(currentViewMode);
            }, 50);
        }
    });
}

