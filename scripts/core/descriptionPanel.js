// ------------------------------------------------------------
// descriptionPanel.js
// Issue description panel functions
// Lines 3059-3120 from script-old.js
// ------------------------------------------------------------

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
}

// Update the main pane title breadcrumb
function updatePaneTitleBreadcrumb(issueNumber, itemNumber, itemName) {
    const paneTitle = document.getElementById('paneTitle');
    if (!paneTitle) return;

    const issueData = issueDescriptions[issueNumber];
    const issueTitle = issueData ? issueData.title.toUpperCase() : `ISSUE ${issueNumber}`;
    const displayItemName = itemName ? `${itemNumber}. ${itemName}` : `Item ${itemNumber}`;

    paneTitle.innerHTML = `
        <span class="pane-breadcrumb">
            <span class="pane-breadcrumb-item pane-breadcrumb-aspen" title="Return to Desktop">ASPEN</span>
            <span class="pane-breadcrumb-separator">›</span>
            <span class="pane-breadcrumb-item pane-breadcrumb-issue" title="Return to Issue">ISSUE ${issueNumber} — ${issueTitle}</span>
            <span class="pane-breadcrumb-separator">›</span>
            <span class="pane-breadcrumb-item pane-breadcrumb-item-name active">${displayItemName}</span>
        </span>
    `;

    // Add click handlers
    const aspenBreadcrumb = paneTitle.querySelector('.pane-breadcrumb-aspen');
    if (aspenBreadcrumb) {
        aspenBreadcrumb.addEventListener('click', (e) => {
            e.stopPropagation();
            if (typeof closeIssuePane === 'function') {
                closeIssuePane();
            }
        });
    }

    const issueBreadcrumb = paneTitle.querySelector('.pane-breadcrumb-issue');
    if (issueBreadcrumb) {
        issueBreadcrumb.addEventListener('click', (e) => {
            e.stopPropagation();
            // Close all panels for the current item
            closeAllItemPanels(issueNumber, itemNumber);
            // Restore issue description if showing item content
            restoreIssueDescription();
            // Restore breadcrumb to issue level
            restorePaneTitleToIssue(issueNumber);
        });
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
            <span class="pane-breadcrumb-item pane-breadcrumb-issue active">ISSUE ${issueNumber} — ${issueTitle}</span>
        </span>
    `;

    // Add click handler for ASPEN
    const aspenBreadcrumb = paneTitle.querySelector('.pane-breadcrumb-aspen');
    if (aspenBreadcrumb) {
        aspenBreadcrumb.addEventListener('click', (e) => {
            e.stopPropagation();
            if (typeof closeIssuePane === 'function') {
                closeIssuePane();
            }
        });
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

// Issue Description Panel Functions
function createIssueDescriptionPanel(issueNumber) {
    // Remove existing panel if any
    const existingPanel = document.querySelector('.issue-description-panel');
    if (existingPanel) {
        existingPanel.remove();
    }

    const issueData = issueDescriptions[issueNumber];
    if (!issueData) return;

    const panel = document.createElement('div');
    panel.className = 'issue-description-panel';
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
function createMainDescriptionPanel() {
    // Remove existing panel if any
    const existingPanel = document.querySelector('.main-description-panel');
    if (existingPanel) {
        existingPanel.remove();
    }

    const panel = document.createElement('div');
    panel.className = 'main-description-panel';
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

