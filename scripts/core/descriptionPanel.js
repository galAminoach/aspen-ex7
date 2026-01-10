// ------------------------------------------------------------
// descriptionPanel.js
// Issue description panel functions
// Lines 3059-3120 from script-old.js
// ------------------------------------------------------------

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

