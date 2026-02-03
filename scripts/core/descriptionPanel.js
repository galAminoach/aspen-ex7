// Issue description panel functions

// Define which items are "small text panel" type items
// These items will show their content in the description panel instead of opening a floating panel
const smallTextPanelItems = {
    1: [1, 9],           // Issue 1: Box, Our Ad Gallery
    2: [1],              // Issue 2: Box
    3: [1, 2, 12],       // Issue 3: Box, Music Man folder, Advertisements
    4: [1, 9],           // Issue 4: Box, Advertisements Folder
    5: [1, 28],          // Issue 5+6: White Two-Piece Box, (item 28)
    '5+6': [1, 28],      // Issue 5+6 alias
    '6A': [1],           // Issue 6A: Envelope
    6: [1],              // Issue 6: Envelope (fallback)
    7: [1],              // Issue 7: Box
    10: [15, '15a']      // Issue 10: Box items 15, 15a
};

// Check if an item is a small text panel type
function isSmallTextPanelItem(issueNumber, itemNumber) {
    // Handle string issue numbers like "5+6" or "6A"
    const issueKey = String(issueNumber);
    const items = smallTextPanelItems[issueKey] || smallTextPanelItems[parseInt(issueNumber)] || [];

    // Check if itemNumber matches (handle both number and string comparisons)
    return items.some(item => String(item) === String(itemNumber) || item === itemNumber);
}

// Store the current issue number for restoring the description panel
let currentDescriptionIssueNumber = null;
// Store whether the panel was minimized before showing item content
let wasDescriptionPanelMinimized = false;

// Show item content in the description panel (replaces issue description)
function showItemInDescriptionPanel(issueNumber, itemNumber) {
    const panel = document.querySelector('.issue-description-panel');
    if (!panel) return;

    // Store current issue number and minimized state for later restoration
    currentDescriptionIssueNumber = issueNumber;
    wasDescriptionPanelMinimized = panel.classList.contains('minimized');

    // Get the item data
    const key = `${issueNumber}-${itemNumber}`;
    const files = itemFiles[key];
    if (!files || files.length === 0) return;

    // Get the first file (the main content for small text panels)
    const file = files[0];

    // Extract the content - strip the wrapper div if present
    let content = file.content || '';

    // Check if there's an image associated with this item
    let imageHTML = '';
    if (file.imageUrl) {
        imageHTML = `<div class="item-description-image"><img src="${file.imageUrl}" alt="${file.name}"></div>`;
    }

    // Add class to indicate this is showing item content
    panel.classList.add('showing-item-content');

    // Update the panel content
    const header = panel.querySelector('.panel-header');
    const body = panel.querySelector('.panel-body');

    if (header) {
        // Change toggle button to X for closing
        const toggleBtn = header.querySelector('.panel-toggle-btn');
        if (toggleBtn) {
            toggleBtn.textContent = '×';
            toggleBtn.title = 'Back to Issue Description';
            toggleBtn.classList.add('close-item-btn');

            // Remove old click listener and add new one for returning to issue description
            const newToggleBtn = toggleBtn.cloneNode(true);
            toggleBtn.parentNode.replaceChild(newToggleBtn, toggleBtn);

            newToggleBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                restoreIssueDescription();
            });
        }

        // Update panel title to show item name
        const titleSpan = header.querySelector('.panel-title');
        if (titleSpan) {
            titleSpan.textContent = file.name || `Item ${itemNumber}`;
        }
    }

    if (body) {
        // Extract just the text content from the panel-text wrapper
        // Strip the outer div wrapper to use the panel's native styling
        let cleanContent = content;

        // Remove the panel-text wrapper divs to use native panel body styling
        cleanContent = cleanContent.replace(/<div class="panel-text[^"]*">/gi, '');
        cleanContent = cleanContent.replace(/<\/div>\s*$/gi, '');

        // Create content with optional image
        body.innerHTML = `
            ${imageHTML}
            <div class="item-description-text">${cleanContent}</div>
        `;
    }

    // Make sure panel is visible (not minimized)
    panel.classList.remove('minimized');

    // Update the pane title breadcrumb to show item
    updatePaneTitleBreadcrumb(issueNumber, itemNumber, file.name);

    // Constrain panel position after content change (panel size may have changed)
    setTimeout(() => constrainPanelPosition(panel), 0);
}

// Update the main pane title breadcrumb
function updatePaneTitleBreadcrumb(issueNumber, itemNumber, itemName) {
    const paneTitle = document.getElementById('paneTitle');
    if (!paneTitle) return;

    const issueData = issueDescriptions[issueNumber];
    const issueTitle = issueData ? issueData.title.toUpperCase() : `ISSUE ${issueNumber}`;

    // Check for mobileTitle on mobile devices
    let finalItemName = itemName;
    if (isMobile && typeof issueContents !== 'undefined' && issueContents[issueNumber]) {
        const itemData = issueContents[issueNumber].find(item => item.number === itemNumber);
        if (itemData && itemData.mobileTitle) {
            finalItemName = itemData.mobileTitle;
        }
    }
    const displayItemName = finalItemName ? `${itemNumber}. ${finalItemName}` : `Item ${itemNumber}`;

    paneTitle.innerHTML = `
        <span class="pane-breadcrumb">
            <span class="pane-breadcrumb-item pane-breadcrumb-aspen" title="Return to Desktop">ASPEN</span>
            <span class="pane-breadcrumb-separator">›</span>
            <span class="pane-breadcrumb-item pane-breadcrumb-issue" title="Return to Issue">${getIssueLabel(issueNumber).toUpperCase()}<span class="pane-breadcrumb-issue-title"> [${issueTitle}]</span></span>
            <span class="pane-breadcrumb-separator">›</span>
            <span class="pane-breadcrumb-item pane-breadcrumb-item-name active">${displayItemName}</span>
        </span>
    `;

    // Add click handlers (click + touch for mobile)
    const aspenBreadcrumb = paneTitle.querySelector('.pane-breadcrumb-aspen');
    if (aspenBreadcrumb) {
        const handleAspenClick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (typeof closeIssuePane === 'function') {
                closeIssuePane();
            }
        };
        aspenBreadcrumb.addEventListener('click', handleAspenClick);
        aspenBreadcrumb.addEventListener('touchend', handleAspenClick);
    }

    const issueBreadcrumb = paneTitle.querySelector('.pane-breadcrumb-issue');
    if (issueBreadcrumb) {
        const handleIssueClick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            // Close all panels for the current item
            closeAllItemPanels(issueNumber, itemNumber);
            // Restore issue description if showing item content
            restoreIssueDescription();
            // Restore breadcrumb to issue level
            restorePaneTitleToIssue(issueNumber);
        };
        issueBreadcrumb.addEventListener('click', handleIssueClick);
        issueBreadcrumb.addEventListener('touchend', handleIssueClick);
    }
}

// Close all floating panels for a specific item
function closeAllItemPanels(issueNumber, itemNumber) {
    // Find all panels that match the issue and item
    const panelSelector = `[id^="panel-issue${issueNumber}-item${itemNumber}-"]`;
    const panels = document.querySelectorAll(panelSelector);

    panels.forEach(panel => {
        panel.remove();
    });

    // Reset the current open item number
    if (typeof currentOpenItemNumber !== 'undefined') {
        currentOpenItemNumber = null;
    }
}

// Restore the pane title to issue level (no item)
function restorePaneTitleToIssue(issueNumber) {
    const paneTitle = document.getElementById('paneTitle');
    if (!paneTitle) return;

    const issueData = issueDescriptions[issueNumber];
    const issueTitle = issueData ? issueData.title.toUpperCase() : `ISSUE ${issueNumber}`;

    paneTitle.innerHTML = `
        <span class="pane-breadcrumb">
            <span class="pane-breadcrumb-item pane-breadcrumb-aspen" title="Return to Desktop">ASPEN</span>
            <span class="pane-breadcrumb-separator">›</span>
            <span class="pane-breadcrumb-item pane-breadcrumb-issue active">${getIssueLabel(issueNumber).toUpperCase()} [${issueTitle}]</span>
        </span>
    `;

    // Add click handler for ASPEN (click + touch for mobile)
    const aspenBreadcrumb = paneTitle.querySelector('.pane-breadcrumb-aspen');
    if (aspenBreadcrumb) {
        const handleAspenClick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (typeof closeIssuePane === 'function') {
                closeIssuePane();
            }
        };
        aspenBreadcrumb.addEventListener('click', handleAspenClick);
        aspenBreadcrumb.addEventListener('touchend', handleAspenClick);
    }
}

// Restore the issue description panel to its original content
function restoreIssueDescription() {
    const panel = document.querySelector('.issue-description-panel');
    if (!panel) return;

    const issueNumber = currentDescriptionIssueNumber || currentIssueNumber;
    const issueData = issueDescriptions[issueNumber];
    if (!issueData) return;

    // Remove the item content class
    panel.classList.remove('showing-item-content');

    // Restore the pane title breadcrumb
    restorePaneTitleToIssue(issueNumber);

    // Restore the header
    const header = panel.querySelector('.panel-header');
    if (header) {
        const toggleBtn = header.querySelector('.panel-toggle-btn');
        if (toggleBtn) {
            toggleBtn.textContent = '−';
            toggleBtn.title = 'Minimize';
            toggleBtn.classList.remove('close-item-btn');

            // Restore toggle functionality
            const newToggleBtn = toggleBtn.cloneNode(true);
            toggleBtn.parentNode.replaceChild(newToggleBtn, toggleBtn);

            newToggleBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                toggleIssueDescriptionPanel(panel, newToggleBtn);
            });
        }

        // Restore panel title to issue title
        const titleSpan = header.querySelector('.panel-title');
        if (titleSpan) {
            titleSpan.textContent = issueData.title;
        }
    }

    // Restore the body
    const body = panel.querySelector('.panel-body');
    if (body) {
        body.innerHTML = `<p>${issueData.description}</p>`;
    }

    // Restore minimized state if it was minimized before
    if (wasDescriptionPanelMinimized) {
        panel.classList.add('minimized');
        const toggleBtn = panel.querySelector('.panel-toggle-btn');
        if (toggleBtn) {
            toggleBtn.textContent = '+';
            toggleBtn.title = 'Expand';
        }
    }
}

// Calculate optimal position for description panel based on icon positions
// Returns { left, top } for the panel position that avoids overlapping icons and views panel
// Panel should be in a prominent, visible location with padding from all edges
function calculateDescriptionPanelPosition(iconPositions, containerWidth, containerHeight, panelWidth = 480, panelHeight = 200) {
    // Views panel is at top-right (right: 20px, top: 60px, approximately 180px wide)
    const viewsPanelRight = 20;
    const viewsPanelTop = 60;
    const viewsPanelWidth = 180;
    const viewsPanelHeight = 50;

    // Generous padding from all edges for prominent placement
    const edgePadding = 40;
    const topPadding = 80; // Extra top padding to account for header

    // Define candidate positions to try (in order of preference - prominent positions first)
    const candidates = [
        // Top-left (most prominent, default position)
        { left: edgePadding, top: topPadding },
        // Upper-middle-left (slightly lower but still prominent)
        { left: edgePadding, top: topPadding + 60 },
        // Middle-left (vertically centered on left side)
        { left: edgePadding, top: Math.max(topPadding, (containerHeight - panelHeight) / 2 - 50) },
        // Top-center (if there's space between left icons and views panel)
        { left: (containerWidth - panelWidth) / 2, top: topPadding },
        // Upper-right below views panel (still visible)
        { left: containerWidth - panelWidth - edgePadding, top: viewsPanelTop + viewsPanelHeight + 30 },
        // Lower-middle-left (last resort but still with padding)
        { left: edgePadding, top: containerHeight - panelHeight - edgePadding - 60 },
    ];

    // Helper function to check if two rectangles overlap
    function rectOverlap(r1, r2) {
        return !(r1.right < r2.left ||
                 r1.left > r2.right ||
                 r1.bottom < r2.top ||
                 r1.top > r2.bottom);
    }

    // Count how many icons overlap with a given panel position
    function countOverlaps(panelPos) {
        const panelRect = {
            left: panelPos.left,
            top: panelPos.top,
            right: panelPos.left + panelWidth,
            bottom: panelPos.top + panelHeight
        };

        // Check overlap with views panel (top-right)
        const viewsRect = {
            left: containerWidth - viewsPanelRight - viewsPanelWidth,
            top: viewsPanelTop,
            right: containerWidth - viewsPanelRight,
            bottom: viewsPanelTop + viewsPanelHeight
        };

        let overlapCount = 0;

        if (rectOverlap(panelRect, viewsRect)) {
            overlapCount += 100; // Heavy penalty for overlapping views panel
        }

        // Check overlap with each icon
        for (const icon of iconPositions) {
            const iconRect = {
                left: icon.left,
                top: icon.top,
                right: icon.left + icon.width,
                bottom: icon.top + icon.height + 60 // Include label height
            };

            if (rectOverlap(panelRect, iconRect)) {
                overlapCount += 1;
            }
        }

        return overlapCount;
    }

    // Try each candidate position, prefer ones with no overlaps
    let bestCandidate = candidates[0];
    let bestOverlapCount = countOverlaps(candidates[0]);

    for (const candidate of candidates) {
        const overlapCount = countOverlaps(candidate);

        // If we find a position with no overlaps, use it immediately
        if (overlapCount === 0) {
            return candidate;
        }

        // Otherwise track the best (least overlapping) position
        if (overlapCount < bestOverlapCount) {
            bestOverlapCount = overlapCount;
            bestCandidate = candidate;
        }
    }

    // Return the best candidate (least overlaps), prioritizing prominent positions
    return bestCandidate;
}

// Issue Description Panel Functions
// positionConfig: { left, top } - optional custom position
function createIssueDescriptionPanel(issueNumber, positionConfig = null) {
    // Remove existing panel if any
    const existingPanel = document.querySelector('.issue-description-panel');
    if (existingPanel) {
        existingPanel.remove();
    }

    const issueData = issueDescriptions[issueNumber];
    if (!issueData) return;

    const panel = document.createElement('div');
    panel.className = 'description-panel issue-description-panel';
    panel.id = 'issue-description-panel';

    panel.innerHTML = `
        <div class="panel-header">
            <button class="panel-toggle-btn" title="Minimize">−</button>
            <span class="panel-title">${issueData.title}</span>
        </div>
        <div class="panel-body">
            <p>${issueData.description}</p>
        </div>
        <div class="resize-handle right"></div>
        <div class="resize-handle bottom"></div>
        <div class="resize-handle corner"><svg class="resize-grip-svg" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 1L1 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M15 6L6 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M15 11L11 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M15 15L15 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></div>
    `;

    // Apply custom position if provided (only on desktop, not mobile/tablet)
    if (!shouldUseMobileLayout() && positionConfig && positionConfig.left !== undefined && positionConfig.top !== undefined) {
        panel.style.left = positionConfig.left + 'px';
        panel.style.top = positionConfig.top + 'px';
    }

    // Add to floating panels container
    const container = document.getElementById('floatingPanelsContainer');
    if (container) {
        container.appendChild(panel);
    } else {
        document.body.appendChild(panel);
    }

    // Toggle button functionality
    const toggleBtn = panel.querySelector('.panel-toggle-btn');
    toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleIssueDescriptionPanel(panel, toggleBtn);
    });

    // Make draggable
    makeElementDraggable(panel);

    // Constrain position within viewport bounds after panel is added to DOM
    setTimeout(() => constrainPanelPosition(panel), 0);

    return panel;
}

function toggleIssueDescriptionPanel(panel, toggleBtn) {
    const isMinimized = panel.classList.toggle('minimized');
    toggleBtn.textContent = isMinimized ? '+' : '−';
    toggleBtn.title = isMinimized ? 'Expand' : 'Minimize';
}

function closeIssueDescriptionPanel() {
    const panel = document.querySelector('.issue-description-panel');
    if (panel) {
        panel.remove();
    }
}

// Main Desktop Description Panel
// positionConfig: { left, top } - optional custom position
function createMainDescriptionPanel(positionConfig = null) {
    // Remove existing panel if any
    const existingPanel = document.querySelector('.main-description-panel');
    if (existingPanel) {
        existingPanel.remove();
    }

    const panel = document.createElement('div');
    panel.className = 'description-panel main-description-panel';
    panel.id = 'main-description-panel';

    panel.innerHTML = `
        <div class="panel-header">
            <button class="panel-toggle-btn" title="Minimize">−</button>
            <span class="panel-title">Welcome to Aspen</span>
        </div>
        <div class="panel-body">
            <p>This is a web version of Aspen, a multimedia magazine of the arts published by Phyllis Johnson from 1965 to 1971. Each issue came in a customized box filled with booklets, phonograph recordings, posters, postcards — one issue even included a spool of Super-8 movie film. It's all here.</p>
        </div>
        <div class="resize-handle right"></div>
        <div class="resize-handle bottom"></div>
        <div class="resize-handle corner"><svg class="resize-grip-svg" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 1L1 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M15 6L6 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M15 11L11 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M15 15L15 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></div>
    `;

    // Apply custom position if provided (only on desktop, not mobile/tablet)
    if (!shouldUseMobileLayout() && positionConfig && positionConfig.left !== undefined && positionConfig.top !== undefined) {
        panel.style.left = positionConfig.left + 'px';
        panel.style.top = positionConfig.top + 'px';
    }

    // Add to floating panels container
    const container = document.getElementById('floatingPanelsContainer');
    if (container) {
        container.appendChild(panel);
    } else {
        document.body.appendChild(panel);
    }

    // Toggle button functionality
    const toggleBtn = panel.querySelector('.panel-toggle-btn');
    toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleMainDescriptionPanel(panel, toggleBtn);
    });

    // Make draggable
    makeElementDraggable(panel);

    // Constrain position within viewport bounds after panel is added to DOM
    setTimeout(() => constrainPanelPosition(panel), 0);

    return panel;
}

function toggleMainDescriptionPanel(panel, toggleBtn) {
    const isMinimized = panel.classList.toggle('minimized');
    toggleBtn.textContent = isMinimized ? '+' : '−';
    toggleBtn.title = isMinimized ? 'Expand' : 'Minimize';
}

function closeMainDescriptionPanel() {
    const panel = document.querySelector('.main-description-panel');
    if (panel) {
        panel.remove();
    }
}

// Constrain a panel's position within viewport bounds
function constrainPanelPosition(panel) {
    if (!panel) return;

    // On mobile/tablet, clear any inline position styles to let CSS centering work
    if (shouldUseMobileLayout()) {
        panel.style.left = '';
        panel.style.top = '';
        return;
    }

    const padding = 100; // Minimum distance from edges

    // Get current position
    const currentLeft = parseInt(panel.style.left) || 0;
    const currentTop = parseInt(panel.style.top) || 0;

    // Get panel dimensions
    const rect = panel.getBoundingClientRect();
    const panelWidth = rect.width;
    const panelHeight = rect.height;

    // Calculate max positions
    const maxX = window.innerWidth - panelWidth - padding;
    const maxY = window.innerHeight - panelHeight - padding;

    // Constrain position
    const constrainedLeft = Math.max(padding, Math.min(currentLeft, maxX));
    const constrainedTop = Math.max(padding, Math.min(currentTop, maxY));

    // Apply constrained position
    panel.style.left = constrainedLeft + 'px';
    panel.style.top = constrainedTop + 'px';
}

// Constrain all description panels within viewport bounds
function constrainAllDescriptionPanels() {
    const issuePanel = document.querySelector('.issue-description-panel');
    const mainPanel = document.querySelector('.main-description-panel');

    if (issuePanel) {
        constrainPanelPosition(issuePanel);
    }
    if (mainPanel) {
        constrainPanelPosition(mainPanel);
    }
}

// Add window resize listener to keep panels within bounds
window.addEventListener('resize', () => {
    constrainAllDescriptionPanels();
});

