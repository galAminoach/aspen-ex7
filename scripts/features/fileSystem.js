// File system: panels, dragging, display modes

// Global function to scroll to a panel by file ID (used for in-content links on mobile)
// On mobile, scrolls to the panel; on desktop, clicks the file element to open/focus it
function scrollToPanel(fileId) {
    const isMobile = window.innerWidth <= 768;

    if (isMobile) {
        // On mobile, find the panel in the floating-panels-container and scroll to it
        // Try multiple selectors to find the panel
        let panel = document.querySelector(`[data-panel-file-id="${fileId}"]`);
        if (!panel) {
            panel = document.querySelector(`[id$="-file${fileId}"]`);
        }
        if (!panel) {
            // Try with the full ID pattern
            panel = document.querySelector(`[id*="file${fileId}"]`);
        }

        if (panel) {
            panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
            panel.style.outline = '3px solid var(--theme-primary, #9370DB)';
            setTimeout(() => {
                panel.style.outline = '';
            }, 1500);
        }
    } else {
        // On desktop, click the file element to open/focus the panel
        const fileEl = document.querySelector(`[data-file-id="${fileId}"]`);
        if (fileEl) {
            fileEl.click();
        }
    }
    return false; // Prevent default link behavior
}

// Make it globally available
window.scrollToPanel = scrollToPanel;

// Helper function to generate consistent panel header HTML
function getPanelHeaderHTML(options = {}) {
    const { headerName = '', titleHTML = '' } = options;
    return `
        <div class="panel-header">
            <div class="panel-controls">
                <button class="panel-control-btn close" title="Close"></button>
            </div>
            ${headerName}
            ${titleHTML}
        </div>
    `;
}

// Helper function to generate consistent resize handles HTML
function getResizeHandlesHTML() {
    return `
        <div class="resize-handle right"></div>
        <div class="resize-handle bottom"></div>
        <div class="resize-handle corner"><svg class="resize-grip-svg" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 1L1 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M15 6L6 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M15 11L11 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></div>
    `;
}

// Helper function to setup close button event listener
function setupPanelCloseButton(panel) {
    const closeBtn = panel.querySelector('.panel-control-btn.close');
    if (closeBtn) {
        closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            closeFilePanel(panel.id);
        });
    }
}

let currentItemFolder = null;
let currentViewTypeInFolder = 'columns'; // 'columns', 'icons'

// Helper function to determine file type class
// Checks both 'type' property and 'panelType' to correctly identify content
function getFileTypeClass(file) {
    // First check explicit type
    if (file.type === 'image') return 'image';
    if (file.type === 'audio') return 'audio';
    if (file.type === 'video') return 'video';
    if (file.type === 'form') return 'text';
    if (file.type === 'ticket') return 'ticket';

    // Default to text
    if (file.type === 'text') return 'text';
    return 'text';
}

// Helper function to create a file element
function createFileElement(file, itemNumber) {
    const fileEl = document.createElement('div');
    const fileType = getFileTypeClass(file);
    fileEl.className = `file-item ${fileType}`;
    fileEl.setAttribute('data-file-id', file.id);

    // Set sizing based on file size property
    const sizeMap = {
        small: 100,
        medium: 130,
        large: 160
    };
    const fileSize = sizeMap[file.size] || 100;

    fileEl.style.cssText = `
        width: ${fileSize}px;
        height: ${fileSize}px;
    `;

    // Create icon wrapper for CSS-based icons
    const iconWrapper = document.createElement('div');
    iconWrapper.className = 'file-icon-wrapper';

    // Set background for image files
    if (fileType === 'image' && file.url) {
        iconWrapper.style.backgroundImage = `url('${file.url}')`;
        iconWrapper.style.backgroundSize = 'cover';
        iconWrapper.style.backgroundPosition = 'center';
    }

    fileEl.appendChild(iconWrapper);

    // Create label
    const label = document.createElement('div');
    label.className = 'file-label';
    const fileName = file.name.replace(/\.[^/.]+$/, "");
    label.textContent = fileName;
    fileEl.appendChild(label);

    // Single-click to select
    fileEl.addEventListener('click', (e) => {
        e.stopPropagation();
        document.querySelectorAll('.file-item, .image-folder-item').forEach(el => {
            el.classList.remove('selected');
        });
        fileEl.classList.add('selected');
    });

    // Double-click to open
    fileEl.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        openFileWithSize(itemNumber, file.id, file.size);
    });

    return fileEl;
}

// Helper function: Navigate to item and display its files with current view mode
function navigateToItem(itemNumber) {
    // Check if item is restricted - if so, don't navigate
    if (typeof isItemRestricted === 'function' && isItemRestricted(currentIssueNumber, itemNumber)) {
        return;
    }

    const currentMode = currentViewMode;

    // Update breadcrumb with current issue theme colors
    // Update breadcrumb with current issue theme colors
    const paneTitle = document.getElementById('paneTitle');
    const item = items.find(i => i.number === currentIssueNumber);
    const issueTitle = item ? item.title.toUpperCase() : `ISSUE ${currentIssueNumber}`;

    // Get item name from issueContents
    const issueItems = issueContents[currentIssueNumber] || [];
    const currentItem = issueItems.find(i => i.number === itemNumber);
    // Use mobileTitle on mobile if available, otherwise use regular title
    const isMobileView = typeof isMobile === 'function' && isMobile();
    const itemName = currentItem
        ? (isMobileView && currentItem.mobileTitle ? currentItem.mobileTitle : currentItem.title.replace(/<br>/g, ' '))
        : '';
    const displayItemName = itemName ? `${itemNumber}. ${itemName}` : `Item ${itemNumber}`;

    // Add marker class to pane content
    const paneContent = document.getElementById('paneContent');
    if (paneContent) paneContent.classList.add('item-view-active');

    paneTitle.innerHTML = `
        <span class="pane-breadcrumb">
            <span class="pane-breadcrumb-item pane-breadcrumb-aspen" title="Return to Desktop">ASPEN</span>
            <span class="pane-breadcrumb-separator">›</span>
            <span class="pane-breadcrumb-item pane-breadcrumb-issue" id="navBreadcrumbIssue" title="Return to Issue">${getIssueLabel(currentIssueNumber).toUpperCase()}<span class="pane-breadcrumb-issue-title"> [${issueTitle}]</span></span>
            <span class="pane-breadcrumb-separator">›</span>
            <span class="pane-breadcrumb-item active">${displayItemName}</span>
        </span>
    `;

    // Re-attach ASPEN listener (click + touch for mobile)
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

    // Attach ISSUE listener (click + touch for mobile)
    const breadcrumbIssue = document.getElementById('navBreadcrumbIssue');
    if (breadcrumbIssue) {
        const handleIssueClick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (window.exitItemView) {
                exitItemView();
            } else {
                // Fallback if function not found
                openIssuePane(currentIssueNumber);
            }
        };
        breadcrumbIssue.addEventListener('click', handleIssueClick);
        breadcrumbIssue.addEventListener('touchend', handleIssueClick);
    }

    // Display files in current view mode
    const container = document.getElementById('paneFoldersContainer');
    const key = `${currentIssueNumber}-${itemNumber}`;
    const files = itemFiles[key];

    if (!files || files.length === 0) {
        container.innerHTML = '<div style="padding: 20px; text-align: center; color: rgba(255,255,255,0.5);">No files in this item</div>';
        return;
    }

    // Clear and display based on view mode
    container.innerHTML = '';

    switch (currentMode) {
        case 'icons':
            displayFilesAsIcons(itemNumber, files, container);
            break;
        case 'list':
            displayFilesAsList(itemNumber, files, container);
            break;
        case 'columns':
            displayFilesAsColumns(itemNumber, files, container);
            break;
        case 'gallery':
            displayFilesAsGallery(itemNumber, files, container);
            break;
    }

    // Mark that we're in item view
    currentItemFolder = itemNumber;
}

function closeFilePreview() {
    const panel = document.getElementById('filePreviewPanel');
    panel.classList.remove('active');
}

// Escape HTML to prevent injection
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// Display files as icons grid
function displayFilesAsIcons(itemNumber, files, container) {
    container.classList.add('mode-icons');

    const grid = document.createElement('div');
    grid.style.cssText = `
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
        grid-auto-rows: minmax(150px, auto);
        gap: 30px;
        padding: 16px;
        overflow-y: auto;
        flex: 1;
    `;

    files.forEach(file => {
        const fileEl = createFileElement(file, itemNumber);
        grid.appendChild(fileEl);
    });

    container.appendChild(grid);
}

// Display files as list
function displayFilesAsList(itemNumber, files, container) {
    // Get current issue theme
    const paneTitle = document.getElementById('paneTitle');
    const issueMatch = paneTitle?.textContent.match(/ISSUE (\d+)/);
    const currentIssueNumber = issueMatch ? parseInt(issueMatch[1]) : null;
    const theme = currentIssueNumber && issueThemes[currentIssueNumber] ? issueThemes[currentIssueNumber] : null;
    const themeColor = theme ? theme.primaryColor : '#FF8C00';
    const themeFaded10 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.1)') : 'rgba(255, 140, 0, 0.1)';
    const themeFaded50 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.5)') : 'rgba(255, 140, 0, 0.5)';
    const themeFaded90 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.9)') : 'rgba(255, 140, 0, 0.9)';
    const themeFaded15 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.15)') : 'rgba(255, 140, 0, 0.15)';
    const themeFaded08 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.08)') : 'rgba(255, 140, 0, 0.08)';

    container.classList.add('mode-list');

    const list = document.createElement('div');
    list.style.cssText = `
        display: flex;
        flex-direction: column;
        gap: 0;
        overflow-y: auto;
        flex: 1;
    `;

    files.forEach(file => {
        const row = document.createElement('div');
        row.style.cssText = `
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 10px 16px;
            border-bottom: 1px solid ${themeFaded10};
            cursor: pointer;
            transition: all 0.2s ease;
            user-select: none;
        `;

        // File type icon
        const typeIcon = document.createElement('div');
        typeIcon.style.cssText = `
            font-size: 1.2rem;
            min-width: 24px;
            text-align: center;
        `;

        if (file.type === 'image') {
            typeIcon.textContent = '🖼';
        } else if (file.type === 'text') {
            typeIcon.textContent = '📄';
        } else if (file.type === 'audio') {
            typeIcon.textContent = '🔊';
        } else if (file.type === 'video') {
            typeIcon.textContent = '▶';
        } else if (file.type === 'pdf') {
            typeIcon.textContent = '📑';
        } else {
            typeIcon.textContent = '📋';
        }

        // File name
        const nameEl = document.createElement('div');
        nameEl.style.cssText = `
            flex: 1;
            color: ${themeFaded90};
            font-size: 0.8rem;
            font-weight: 600;
            letter-spacing: 0.05em;
            text-transform: uppercase;
        `;
        nameEl.textContent = file.name;

        // File size/type indicator
        const sizeEl = document.createElement('div');
        sizeEl.style.cssText = `
            color: ${themeFaded50};
            font-size: 0.7rem;
            min-width: 60px;
            text-align: right;
        `;
        sizeEl.textContent = file.extension.toUpperCase();

        row.appendChild(typeIcon);
        row.appendChild(nameEl);
        row.appendChild(sizeEl);

        // Interactions
        row.addEventListener('click', (e) => {
            e.stopPropagation();
            list.querySelectorAll('div[style*="flex"]').forEach(r => {
                r.style.background = 'transparent';
            });
            row.style.background = themeFaded15;
        });

        row.addEventListener('dblclick', () => {
            openFileWithSize(itemNumber, file.id, file.size);
        });

        row.addEventListener('mouseover', () => {
            if (!row.style.background.includes('0.15')) {
                row.style.background = themeFaded08;
            }
        });

        row.addEventListener('mouseout', () => {
            if (!row.style.background.includes('0.15')) {
                row.style.background = 'transparent';
            }
        });

        list.appendChild(row);
    });

    container.appendChild(list);
}

// Display files as columns (Finder style)
function displayFilesAsColumns(itemNumber, files, container) {
    // Get current issue theme
    const paneTitle = document.getElementById('paneTitle');
    const issueMatch = paneTitle?.textContent.match(/ISSUE (\d+)/);
    const currentIssueNumber = issueMatch ? parseInt(issueMatch[1]) : null;
    const theme = currentIssueNumber && issueThemes[currentIssueNumber] ? issueThemes[currentIssueNumber] : null;
    const themeColor = theme ? theme.primaryColor : '#FF8C00';
    const themeFaded05 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.05)') : 'rgba(255, 140, 0, 0.05)';
    const themeFaded10 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.1)') : 'rgba(255, 140, 0, 0.1)';
    const themeFaded15 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.15)') : 'rgba(255, 140, 0, 0.15)';
    const themeFaded20 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.2)') : 'rgba(255, 140, 0, 0.2)';
    const themeFaded50 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.5)') : 'rgba(255, 140, 0, 0.5)';
    const themeFaded60 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.6)') : 'rgba(255, 140, 0, 0.6)';
    const themeFaded85 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.85)') : 'rgba(255, 140, 0, 0.85)';

    container.classList.add('mode-columns');

    const columnsView = document.createElement('div');
    columnsView.style.cssText = `
        display: flex;
        height: 100%;
        gap: 1px;
        background: ${themeFaded10};
        overflow: hidden;
    `;

    // Files column
    const filesColumn = document.createElement('div');
    filesColumn.style.cssText = `
        flex: 1;
        display: flex;
        flex-direction: column;
        border-right: 1px solid ${themeFaded20};
        background: #0066FF;
    `;

    // Column header
    const header = document.createElement('div');
    header.style.cssText = `
        padding: 8px 12px;
        font-size: 0.7rem;
        font-weight: 700;
        color: ${themeFaded60};
        text-transform: uppercase;
        letter-spacing: 0.08em;
        border-bottom: 1px solid ${themeFaded20};
    `;
    header.textContent = 'FILES';
    filesColumn.appendChild(header);

    // Files list
    const filesList = document.createElement('div');
    filesList.style.cssText = `
        flex: 1;
        overflow-y: auto;
        padding: 8px;
        display: flex;
        flex-direction: column;
        gap: 4px;
    `;

    files.forEach(file => {
        const fileRow = document.createElement('div');
        fileRow.style.cssText = `
            padding: 8px 12px;
            border-radius: 4px;
            cursor: pointer;
            transition: all 0.2s ease;
            font-size: 0.75rem;
            color: ${themeFaded85};
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            border: 1px solid transparent;
            background: ${themeFaded05};
        `;
        fileRow.textContent = file.name;

        fileRow.addEventListener('click', () => {
            filesList.querySelectorAll('div').forEach(f => {
                f.style.background = themeFaded05;
                f.style.border = '1px solid transparent';
            });
            fileRow.style.background = themeFaded15;
            fileRow.style.border = `1px solid ${themeFaded50}`;
        });

        fileRow.addEventListener('dblclick', () => {
            openFileWithSize(itemNumber, file.id, file.size);
        });

        fileRow.addEventListener('mouseover', () => {
            fileRow.style.background = themeFaded10;
        });

        fileRow.addEventListener('mouseout', () => {
            if (!fileRow.style.border.includes('0.5')) {
                fileRow.style.background = themeFaded05;
            }
        });

        filesList.appendChild(fileRow);
    });

    filesColumn.appendChild(filesList);
    columnsView.appendChild(filesColumn);
    container.appendChild(columnsView);
}

// Display files as gallery (Issue -> Item Level View)
function displayFilesAsGallery(itemNumber, files, container) {
    // Get current issue theme
    const paneTitle = document.getElementById('paneTitle');
    const issueMatch = paneTitle?.textContent.match(/ISSUE (\d+)/);
    const currentIssueNumber = issueMatch ? parseInt(issueMatch[1]) : null;
    const theme = currentIssueNumber && issueThemes[currentIssueNumber] ? issueThemes[currentIssueNumber] : null;
    const themeColor = theme ? theme.primaryColor : '#FF8C00';
    const themeFaded20 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.2)') : 'rgba(255, 140, 0, 0.2)';
    const themeFaded40 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.4)') : 'rgba(255, 140, 0, 0.4)';

    container.classList.add('mode-gallery');

    // Clear container
    container.innerHTML = '';

    // Layout Container (Flex Column)
    const galleryView = document.createElement('div');
    galleryView.style.cssText = `
        display: flex;
        flex-direction: column;
        height: 100%;
        width: 100%;
        overflow: hidden;
    `;

    // 1. Preview Area (Top, Flex Grow)
    const previewArea = document.createElement('div');
    previewArea.className = 'gallery-item-preview';
    previewArea.style.cssText = `
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        overflow: hidden;
        position: relative;
    `;

    // 2. Info Bar (Middle, Small)
    const infoBar = document.createElement('div');
    infoBar.style.cssText = `
        padding: 8px 16px;
        text-align: center;
        color: ${themeColor};
        font-size: 0.9rem;
        font-weight: 500;
        letter-spacing: 0.05em;
        background: rgba(0,0,0,0.1);
        border-top: 1px solid rgba(255,255,255,0.1);
        border-bottom: 1px solid rgba(255,255,255,0.1);
    `;

    // 3. Thumbnails Strip (Bottom, Fixed Height)
    const thumbnailsStrip = document.createElement('div');
    thumbnailsStrip.className = 'gallery-thumbnails-strip';
    thumbnailsStrip.style.cssText = `
        height: 120px;
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 20px;
        overflow-x: auto;
        background: rgba(0,0,0,0.2);
    `;

    // State
    let currentIndex = 0;

    // Helper to render preview
    function renderPreview(index) {
        currentIndex = index;
        const file = files[index];
        previewArea.innerHTML = '';

        // Update Info Bar
        infoBar.textContent = `${file.name} (${index + 1} of ${files.length})`;

        // Render Content based on type
        if (file.type === 'image') {
            const img = document.createElement('img');
            img.src = file.url;
            img.style.cssText = `
                max-width: 100%;
                max-height: 100%;
                object-fit: contain;
                box-shadow: 0 4px 20px rgba(0,0,0,0.3);
            `;
            previewArea.appendChild(img);
        } else if (file.type === 'text') {
            const textContainer = document.createElement('div');
            textContainer.className = 'preview-text-content';
            textContainer.style.cssText = `
                max-width: 800px;
                width: 100%;
                height: 100%;
                overflow-y: auto;
                background: rgba(250,250,250,0.9);
                color: #0A0A0A;
                padding: 40px;
                border-radius: 4px;
                box-shadow: 0 4px 20px rgba(0,0,0,0.3);
                font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
                line-height: 1.6;
            `;
            // If content is HTML string, set innerHTML, otherwise textContent
            // Assuming file.content is the HTML content from itemFiles.js
            if (file.content) {
                textContainer.innerHTML = file.content;
            } else {
                textContainer.textContent = "No content available.";
            }
            previewArea.appendChild(textContainer);
        } else {
            // Fallback for generic/other types
            const genericIcon = document.createElement('div');
            genericIcon.style.cssText = `
                font-size: 5rem;
                color: ${themeColor};
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 16px;
             `;
            let iconChar = '📄';
            if (file.type === 'audio') iconChar = '🔊';
            if (file.type === 'video') iconChar = '▶';

            genericIcon.innerHTML = `<div>${iconChar}</div><div style="font-size: 1rem; opacity: 0.7;">${file.type.toUpperCase()}</div>`;
            previewArea.appendChild(genericIcon);
        }

        // Highlight active thumbnail
        Array.from(thumbnailsStrip.children).forEach((thumb, idx) => {
            if (idx === currentIndex) {
                thumb.style.borderColor = themeColor;
                thumb.style.transform = 'scale(1.05)';
                thumb.style.opacity = '1';
            } else {
                thumb.style.borderColor = 'transparent';
                thumb.style.transform = 'scale(1)';
                thumb.style.opacity = '0.7';
            }
        });
    }

    // Generate Thumbnails
    files.forEach((file, idx) => {
        const thumb = document.createElement('div');
        thumb.style.cssText = `
            min-width: 80px;
            width: 80px;
            height: 80px;
            border: 2px solid transparent;
            border-radius: 4px;
            cursor: pointer;
            transition: all 0.2s ease;
            display: flex;
            align-items: center;
            justify-content: center;
            background: rgba(255,255,255,0.1);
            overflow: hidden;
            flex-shrink: 0;
        `;

        if (file.type === 'image') {
            thumb.style.backgroundImage = `url('${file.url}')`;
            thumb.style.backgroundSize = 'cover';
            thumb.style.backgroundPosition = 'center';
        } else {
            // Text/Other icons
            let iconChar = '📄';
            if (file.type === 'audio') iconChar = '🔊';
            if (file.type === 'video') iconChar = '▶';
            if (file.type === 'text') iconChar = 'txt';

            thumb.textContent = iconChar;
            thumb.style.color = '#FAFAFA';
            thumb.style.fontSize = '1.5rem';
        }

        thumb.addEventListener('click', () => {
            renderPreview(idx);
        });

        thumbnailsStrip.appendChild(thumb);
    });

    // Initial render
    renderPreview(0);

    // Assemble View
    galleryView.appendChild(previewArea);
    galleryView.appendChild(infoBar);
    galleryView.appendChild(thumbnailsStrip);
    container.appendChild(galleryView);
}

// Exit item view and return to issue view
function exitItemView() {
    const paneContent = document.getElementById('paneContent');
    if (paneContent) {
        paneContent.classList.remove('item-view-active');
    }
    // Re-open issue pane to reset view
    if (window.openIssuePane && typeof currentIssueNumber !== 'undefined') {
        openIssuePane(currentIssueNumber, true);
    }
}

// Track currently open item number
let currentOpenItemNumber = null;

function openAllFilePanes(itemNumber) {
    const key = `${currentIssueNumber}-${itemNumber}`;
    const files = itemFiles[key];
    if (!files) {
        return;
    }

    // Check if this item is restricted from opening
    if (isItemRestricted(currentIssueNumber, itemNumber)) {
        return;
    }

    // Check if this is a small text panel item - show in description panel instead
    if (isSmallTextPanelItem(currentIssueNumber, itemNumber)) {
        showItemInDescriptionPanel(currentIssueNumber, itemNumber);
        return;
    }

    // Check if panels for this item are already open
    const existingPanel = document.querySelector(`[id^="panel-issue${currentIssueNumber}-item${itemNumber}-"]`);
    if (existingPanel) {
        return;
    }

    // Track the currently open item
    currentOpenItemNumber = itemNumber;

    // Get item name from the first file or issue contents
    const itemName = files[0]?.name || `Item ${itemNumber}`;

    // Update the pane title breadcrumb to show item
    updatePaneTitleBreadcrumb(currentIssueNumber, itemNumber, itemName);

    // Auto-minimize the description panel when opening any item
    const descPanel = document.querySelector('.issue-description-panel');
    if (descPanel && !descPanel.classList.contains('minimized')) {
        const toggleBtn = descPanel.querySelector('.panel-toggle-btn');
        if (toggleBtn) {
            toggleIssueDescriptionPanel(descPanel, toggleBtn);
        }
    }

    // Get viewport dimensions for positioning
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    // Check if this is a series panel item - arrange in a grid
    const isSeriesPanel = files.some(f => f.panelType === 'series-panel');
    if (isSeriesPanel) {
        openSeriesPanels(files, itemNumber, viewportWidth, viewportHeight);
        return;
    }

    // If only one file, center it on screen
    if (files.length === 1) {
        const file = files[0];
        // Mark as single-panel item for CSS styling (taller on mobile)
        file._isSinglePanelItem = true;
        // Use actual panel size if available, otherwise use defaults
        const panelWidth = file.panelSize?.width || 240;
        const panelHeight = file.panelSize?.height || 200;

        const position = {
            x: (viewportWidth - panelWidth) / 2,
            y: Math.max(50, (viewportHeight - panelHeight) / 2),
            z: 10010
        };
        createFloatingPanelAtPosition(file, itemNumber, position);
        return;
    }

    // Pre-defined artistic positions - "messy but intentional" editorial layout
    // Positions are percentages of viewport - creates scattered but curated look
    const artPositions = [
        { xPercent: 0.05, yPercent: 0.08 },   // Top-left
        { xPercent: 0.32, yPercent: 0.05 },   // Top-center-left
        { xPercent: 0.58, yPercent: 0.08 },   // Top-center-right
        { xPercent: 0.12, yPercent: 0.35 },   // Middle-left
        { xPercent: 0.40, yPercent: 0.30 },   // Center
        { xPercent: 0.65, yPercent: 0.25 },   // Middle-right
        { xPercent: 0.03, yPercent: 0.58 },   // Bottom-left
        { xPercent: 0.28, yPercent: 0.52 },   // Bottom-center-left
        { xPercent: 0.52, yPercent: 0.48 },   // Bottom-center
        { xPercent: 0.72, yPercent: 0.55 },   // Bottom-right
    ];

    // Open each file with calculated position
    files.forEach((file, index) => {
        setTimeout(() => {
            // Use pre-defined position, cycle if more files than positions
            const posIndex = index % artPositions.length;
            const artPos = artPositions[posIndex];

            const position = {
                x: viewportWidth * artPos.xPercent,
                y: Math.max(50, viewportHeight * artPos.yPercent), // Min 50px from top
                z: 10010 + index * 10
            };
            createFloatingPanelAtPosition(file, itemNumber, position);
        }, index * 80); // Staggered appearance
    });

    // On mobile, create pagination dots after all panels are created
    if (isMobile() && files.length > 1) {
        setTimeout(() => {
            createPanelPagination(files.length);
        }, files.length * 80 + 100);
    }
}

// Open item by issue and item number - used for cross-item links
// Closes all current panels and opens the target item's panels
function openItemByNumber(issueNumber, itemNumber, event) {
    // Stop event propagation to prevent any parent handlers from firing
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }

    // Close all currently open file panels
    const container = document.getElementById('floatingPanelsContainer');
    if (container) {
        const allPanels = container.querySelectorAll('.file-panel');
        allPanels.forEach(panel => panel.remove());
    }

    // Clear mobile pagination if present
    removePanelPagination();

    // Clear panel tracking
    Object.keys(itemPanelGroups).forEach(key => {
        itemPanelGroups[key] = { headerPanelId: null, contentPanelIds: [] };
    });

    // Reset cascade index for clean positioning
    cascadeIndex = 0;

    // Reset currentOpenItemNumber to allow opening new item
    currentOpenItemNumber = null;

    // If we're switching to a different issue, we need to open that issue first
    if (issueNumber !== currentIssueNumber) {
        openIssuePane(issueNumber);
        // Wait for issue pane to open, then open the item
        setTimeout(() => {
            openAllFilePanes(itemNumber);
        }, 300);
    } else {
        // Same issue, just open the new item after a brief delay to ensure cleanup is complete
        setTimeout(() => {
            openAllFilePanes(itemNumber);
        }, 50);
    }
}

// Mobile panel pagination
function createPanelPagination(panelCount) {
    // Remove existing pagination
    const existing = document.querySelector('.panel-pagination');
    if (existing) existing.remove();

    const container = document.getElementById('floatingPanelsContainer');
    if (!container) return;

    // Create pagination container
    const pagination = document.createElement('div');
    pagination.className = 'panel-pagination';

    // Create dots
    for (let i = 0; i < panelCount; i++) {
        const dot = document.createElement('div');
        dot.className = 'panel-pagination-dot' + (i === 0 ? ' active' : '');
        dot.dataset.index = i;
        dot.addEventListener('click', () => {
            const panels = container.querySelectorAll('.file-panel');
            if (panels[i]) {
                panels[i].scrollIntoView({ behavior: 'smooth', inline: 'center' });
            }
        });
        pagination.appendChild(dot);
    }

    document.body.appendChild(pagination);

    // Update active dot on scroll
    container.addEventListener('scroll', () => {
        const panels = container.querySelectorAll('.file-panel');
        const containerRect = container.getBoundingClientRect();
        const centerX = containerRect.left + containerRect.width / 2;

        let closestIndex = 0;
        let closestDistance = Infinity;

        panels.forEach((panel, index) => {
            const panelRect = panel.getBoundingClientRect();
            const panelCenter = panelRect.left + panelRect.width / 2;
            const distance = Math.abs(panelCenter - centerX);
            if (distance < closestDistance) {
                closestDistance = distance;
                closestIndex = index;
            }
        });

        // Update active dot
        pagination.querySelectorAll('.panel-pagination-dot').forEach((dot, index) => {
            dot.classList.toggle('active', index === closestIndex);
        });
    }, { passive: true });
}

// Remove pagination when panels are closed
function removePanelPagination() {
    const pagination = document.querySelector('.panel-pagination');
    if (pagination) pagination.remove();
}
// Open series panels in a responsive grid layout based on screen size
function openSeriesPanels(files, itemNumber, viewportWidth, viewportHeight) {
    const margin = 40;
    const topMargin = 60; // Space for header/breadcrumb
    const bottomMargin = 40;
    const gridGap = 20;

    // Calculate available space
    const availableWidth = viewportWidth - (margin * 2);
    const availableHeight = (viewportHeight || window.innerHeight) - topMargin - bottomMargin;

    // Determine optimal grid dimensions based on file count and available space
    const fileCount = files.length;
    
    // Calculate columns and rows to best fit available space
    // Try to maintain roughly square-ish grid that fits on screen
    let cols, rows;
    
    // Start with a reasonable estimate based on aspect ratio
    const aspectRatio = availableWidth / availableHeight;
    cols = Math.max(1, Math.ceil(Math.sqrt(fileCount * aspectRatio)));
    rows = Math.ceil(fileCount / cols);
    
    // Adjust if we have too many columns for the content
    while (cols > 1 && (cols - 1) * rows >= fileCount) {
        cols--;
        rows = Math.ceil(fileCount / cols);
    }

    // Calculate cell size based on available space and grid dimensions
    const cellWidth = Math.floor((availableWidth - (cols - 1) * gridGap) / cols);
    const cellHeight = Math.floor((availableHeight - (rows - 1) * gridGap) / rows);

    // Calculate starting position to center the grid
    const totalGridWidth = cols * cellWidth + (cols - 1) * gridGap;
    const totalGridHeight = rows * cellHeight + (rows - 1) * gridGap;
    const startX = margin + (availableWidth - totalGridWidth) / 2;
    const startY = topMargin + (availableHeight - totalGridHeight) / 2;

    // Open panels with staggered timing - position at grid cell centers
    files.forEach((file, index) => {
        setTimeout(() => {
            const row = Math.floor(index / cols);
            const col = index % cols;

            // Position at the start of each grid cell
            // Panels may overlap due to their individual sizes, but initial spots are on-screen
            const position = {
                x: startX + col * (cellWidth + gridGap),
                y: startY + row * (cellHeight + gridGap),
                z: 10010 + index * 5
            };

            createFloatingPanelAtPosition(file, itemNumber, position);
        }, index * 80);
    });

    // On mobile, create pagination after all panels are created
    if (isMobile() && files.length > 1) {
        setTimeout(() => {
            createPanelPagination(files.length);
        }, files.length * 80 + 100);
    }
}

function createFloatingPanelAtPosition(file, itemNumber, position) {
    const container = document.getElementById('floatingPanelsContainer');
    if (!container) {
        return;
    }

    // Determine file type for color coding
    let fileType = 'document';
    if (file.type === 'image') {
        fileType = 'image';
    } else if (file.type === 'text' || (file.name && file.name.match(/\.(txt|md|text)$/i))) {
        fileType = 'text';
    } else if (file.name && file.name.match(/\.pdf$/i)) {
        fileType = 'pdf';
    } else if (file.name && file.name.match(/\.(mp3|wav|aac|flac|ogg)$/i)) {
        fileType = 'audio';
    } else if (file.name && file.name.match(/\.(mp4|avi|mov|mkv|webm)$/i)) {
        fileType = 'video';
    }

    // Get colors based on current issue theme
    const colors = getPanelColorsForIssue(currentIssueNumber);

    // Determine size based on file.panelSize or defaults
    // Use _scaledPanelSize if set by openSeriesPanels for responsive grid
    let baseSize;
    if (file._scaledPanelSize) {
        baseSize = file._scaledPanelSize;
    } else if (file.panelSize) {
        baseSize = file.panelSize;
    } else if (position.z === 10050) {
        // Main/large panel
        baseSize = { width: 1400, height: 1400 };
    } else {
        // Smaller secondary panels
        const smallSizes = [
            { width: 480, height: 500 },
            { width: 500, height: 480 },
            { width: 460, height: 550 },
            { width: 490, height: 520 },
        ];
        baseSize = smallSizes[Math.floor(Math.random() * smallSizes.length)];
    }

    // Apply responsive scaling
    const responsiveSize = getResponsiveSize(baseSize.width, baseSize.height);

    // Use provided z-index for correct stacking order
    const zIndex = position.z;

    // Create panel element
    const panel = document.createElement('div');
    // Add panelType class if specified (e.g., long-form-panel, audio-panel, letterprint-panel)
    const panelTypeClass = file.panelType ? ` ${file.panelType}` : '';
    // Add single-panel-item class if this is the only panel for the item (for taller mobile panels)
    const singlePanelClass = file._isSinglePanelItem ? ' single-panel-item' : '';
    // Add panel-animated class for issue-specific opening animations
    panel.className = `file-panel${panelTypeClass}${singlePanelClass} panel-animated`;
    // Use consistent ID based on issue, item, and file index for position saving
    const fileIndex = position.z % 1000; // Use z-index as proxy for file order
    panel.id = `panel-issue${currentIssueNumber}-item${itemNumber}-${fileIndex}`;
    // On mobile only, don't set any sizing - CSS handles full width and auto height
    // Tablets use desktop-style scattered positioning
    if (!isMobile()) {
        // Check for saved position, otherwise use calculated position
        const savedPos = getSavedPosition('panel', panel.id);
        if (savedPos && savedPos.left && savedPos.top) {
            panel.style.left = savedPos.left;
            panel.style.top = savedPos.top;
        } else {
            panel.style.left = position.x + 'px';
            panel.style.top = position.y + 'px';
        }
        panel.style.width = responsiveSize.width + 'px';
        panel.style.maxHeight = responsiveSize.height + 'px';
    }
    panel.style.zIndex = zIndex;

    // Set custom color properties
    panel.style.setProperty('--panel-border-color', colors.border);
    panel.style.setProperty('--panel-glow-color-1', colors.glow1);
    panel.style.setProperty('--panel-glow-color-2', colors.glow2);
    panel.style.setProperty('--panel-bg-gradient', colors.bg);
    panel.style.setProperty('--panel-shadow-color', colors.shadow);

    // Apply custom panel styles if provided
    if (file.panelStyle) {
        Object.assign(panel.style, file.panelStyle);
        // If custom border is set, update the header border variables to match
        if (file.panelStyle.border) {
            // Parse border string (e.g., "3px dashed #1a1a1a")
            const borderParts = file.panelStyle.border.split(' ');
            if (borderParts.length >= 3) {
                panel.style.setProperty('--panel-border-width', borderParts[0]);
                panel.style.setProperty('--panel-border-style', borderParts[1]);
                panel.style.setProperty('--panel-border-color', borderParts[2]);
            }
        }
    }

    // File type determination and content generation
    let contentHTML = '';

    if (file.type === 'image') {
        if (file.url) {
            // Create image element to measure dimensions for auto-sizing
            const img = new Image();
            img.onload = function () {
                // Calculate panel size based on image aspect ratio
                const imgAspectRatio = this.width / this.height;

                let responsiveImgSize;

                // Only use panelSize for special panel types (like letterprint-image-panel)
                // Regular image panels use random sizes for variety
                if (file.panelSize && file.panelType) {
                    responsiveImgSize = getResponsiveSize(file.panelSize.width, file.panelSize.height);
                } else {
                    // Variable image sizes - more differentiation in sizes and proportions
                    const imageSizes = [
                        { maxW: 180, maxH: 200 }, // small square
                        { maxW: 150, maxH: 280 }, // very tall/narrow
                        { maxW: 320, maxH: 180 }, // wide panoramic
                        { maxW: 200, maxH: 250 }, // medium portrait
                        { maxW: 280, maxH: 200 }, // medium landscape
                        { maxW: 140, maxH: 220 }, // small tall
                        { maxW: 260, maxH: 160 }, // wide
                        { maxW: 170, maxH: 240 }, // tall portrait
                        { maxW: 240, maxH: 240 }, // larger square
                        { maxW: 160, maxH: 160 }, // tiny square
                        { maxW: 300, maxH: 170 }, // extra wide
                        { maxW: 190, maxH: 280 }, // extra tall
                    ];

                    // Pick a random size and apply responsive scaling
                    const sizeChoice = imageSizes[Math.floor(Math.random() * imageSizes.length)];
                    responsiveImgSize = getResponsiveSize(sizeChoice.maxW, sizeChoice.maxH);
                }

                let imgWidth = responsiveImgSize.width;
                let imgHeight = imgWidth / imgAspectRatio;

                if (imgHeight > responsiveImgSize.height) {
                    imgHeight = responsiveImgSize.height;
                    imgWidth = imgHeight * imgAspectRatio;
                }

                // Add space for header (image will fill the rest with object-fit: cover)
                const totalPanelWidth = imgWidth + 6; // minimal padding since image fills
                const totalPanelHeight = imgHeight + 50; // space for header only

                // On mobile only, don't set sizing - CSS handles full width and auto height
                if (!isMobile()) {
                    panel.style.width = totalPanelWidth + 'px';
                    panel.style.height = totalPanelHeight + 'px'; // use height instead of maxHeight so image fills
                }
            };
            img.src = file.url;

            contentHTML = `
                <img src="${file.url}" class="panel-image" alt="${file.name}">
                ${file.caption ? `<div class="panel-image-caption">${file.caption}</div>` : ''}
                ${file.content ? file.content : ''}
            `;
        }
    } else if (file.type === 'text' || (file.name && file.name.match(/\.(txt|md|text)$/i))) {
        const textContent = file.content || `[Text file: ${file.name}]`;
        // If content already has panel-text class or panelType is specified, use as-is
        const hasWrapper = file.panelType || (file.content && file.content.includes('panel-text'));
        contentHTML = hasWrapper ? textContent : `<div class="panel-text">${textContent}</div>`;
    } else if (file.name && file.name.match(/\.pdf$/i)) {
        contentHTML = `<div class="panel-pdf">📄 PDF</div>`;
    } else if (file.name && file.name.match(/\.(mp3|wav|aac|flac|ogg)$/i)) {
        const bars = Array(8).fill(0).map((_, i) =>
            `<div class="audio-bar" style="animation-delay: ${i * 0.05}s;"></div>`
        ).join('');
        contentHTML = `
            <div class="audio-waveform">${bars}</div>
        `;
    } else if (file.name && file.name.match(/\.(mp4|avi|mov|mkv|webm)$/i)) {
        contentHTML = `<div class="panel-video">▶</div>`;
    }

    // Check if this is a small text panel (has .panel-text.small content)
    const isSmallTextPanel = file.size === 'small' || (file.content && file.content.includes('panel-text small'));
    if (isSmallTextPanel) {
        panel.classList.add('small-text-panel');
    }

    // Build panel title HTML if provided
    let panelTitleHTML = '';
    if (file.panelTitle) {
        panelTitleHTML = `
            <div class="panel-title">
                <span class="panel-title-left">${file.panelTitle.left || ''}</span>
                <span class="panel-title-right">${file.panelTitle.right || ''}</span>
            </div>
        `;
    }

    // Build panel HTML - include file name in header for small text panels
    const headerName = (isSmallTextPanel && file.name) ? `<span class="panel-header-name">${file.name}</span>` : '';

    panel.innerHTML = `
        ${getPanelHeaderHTML({ headerName, titleHTML: panelTitleHTML })}
        <div class="panel-content">
            ${contentHTML}
        </div>
        ${getResizeHandlesHTML()}
    `;

    // Add to container
    container.appendChild(panel);

    // Setup close button
    setupPanelCloseButton(panel);

    // Make draggable
    makeElementDraggable(panel);

    // Store the size info on the file object for thumbnail matching
    file.panelSize = randomSize;

    // Attach track item listeners for audio panels
    attachTrackItemListeners(panel);
}

function openFileWithSize(itemNumber, fileId, sizeHint) {
    const key = `${currentIssueNumber}-${itemNumber}`;
    const files = itemFiles[key];
    if (!files) {
        return;
    }

    const file = files.find(f => f.id === fileId);
    if (!file) {
        return;
    }

    // Create floating panel
    createFloatingPanel(file, itemNumber);
}

let panelCounter = 0;
let maxZIndex = 10000;

// Panel size options - much smaller with bigger differences
const panelSizeOptions = [
    { width: 200, height: 180, label: 'tiny' },
    { width: 240, height: 200, label: 'small' },
    { width: 160, height: 280, label: 'narrow-tall' },
    { width: 280, height: 160, label: 'wide-short' },
    { width: 220, height: 240, label: 'small-square' },
    { width: 180, height: 140, label: 'very-small' },
    { width: 300, height: 220, label: 'medium-wide' },
    { width: 160, height: 320, label: 'very-tall' },
];

// Responsive panel sizing - scales based on viewport
function getResponsiveSize(baseWidth, baseHeight) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Reference resolution (designed for 1920x1080)
    const refWidth = 1920;
    const refHeight = 1080;

    // Calculate scale factors
    const scaleX = vw / refWidth;
    const scaleY = vh / refHeight;

    // Use the smaller scale to maintain proportions, with limits
    const scaleFactor = Math.min(scaleX, scaleY);

    // Clamp between 0.5 (minimum 50%) and 1.5 (maximum 150%)
    const clampedScale = Math.max(0.5, Math.min(1.5, scaleFactor));

    // Apply scaling
    const scaledWidth = Math.round(baseWidth * clampedScale);
    const scaledHeight = Math.round(baseHeight * clampedScale);

    // Ensure minimum readable size
    const minWidth = 140;
    const minHeight = 120;

    return {
        width: Math.max(minWidth, scaledWidth),
        height: Math.max(minHeight, scaledHeight)
    };
}

// Track panel positions for organized grid-like layout
let cascadeIndex = 0;
const gridColumns = 4; // Number of columns in the grid
const gridStartX = 60;
const gridStartY = 60;
const gridSpacingX = 380; // Horizontal spacing between panels
const gridSpacingY = 420; // Vertical spacing between rows
const cascadeOffset = 25; // Small offset within each grid cell for visual interest

// Track item panels for header panel auto-close behavior
// Maps item numbers to { headerPanelId, contentPanelIds: [] }
const itemPanelGroups = {};

function createFloatingPanel(file, itemNumber) {
    const container = document.getElementById('floatingPanelsContainer');
    if (!container) {
        return;
    }

    // Calculate grid position (columns first, then rows)
    const col = cascadeIndex % gridColumns;
    const row = Math.floor(cascadeIndex / gridColumns);
    // Add small cascade offset within each position
    const offsetMultiplier = cascadeIndex % 3;
    const x = gridStartX + (col * gridSpacingX) + (offsetMultiplier * cascadeOffset);
    const y = gridStartY + (row * gridSpacingY) + (offsetMultiplier * cascadeOffset);
    cascadeIndex++;

    // Generate VARIABLE sizes (much smaller)
    const randomSize = panelSizeOptions[Math.floor(Math.random() * panelSizeOptions.length)];

    // Always use the HIGHEST z-index so new panels appear on top
    maxZIndex += 10;
    const zIndex = maxZIndex;

    // Create panel element
    const panel = document.createElement('div');
    // Add panelType class if specified (e.g., long-form-panel, audio-panel, letterprint-panel)
    const panelTypeClass = file.panelType ? ` ${file.panelType}` : '';
    // Add panel-animated class for issue-specific opening animations
    panel.className = `file-panel${panelTypeClass} panel-animated`;
    // Use consistent ID based on issue, item, and file ID for position saving
    panel.id = `panel-issue${currentIssueNumber}-item${itemNumber}-file${file.id}`;
    // Add data attribute for easier selection by file ID
    panel.dataset.panelFileId = file.id;
    panel.style.zIndex = zIndex;
    // Use file's panelSize if specified, otherwise use random size
    const baseSize = file.panelSize || randomSize;
    // Apply responsive scaling
    const finalSize = getResponsiveSize(baseSize.width, baseSize.height);
    // On mobile only, don't set any sizing - CSS handles full width and auto height
    // Tablets use desktop-style scattered positioning
    if (!isMobile()) {
        // Check for saved position, otherwise use calculated position
        const savedPos = getSavedPosition('panel', panel.id);
        if (savedPos && savedPos.left && savedPos.top) {
            panel.style.left = savedPos.left;
            panel.style.top = savedPos.top;
        } else {
            panel.style.left = x + 'px';
            panel.style.top = y + 'px';
        }
        panel.style.width = finalSize.width + 'px';
        panel.style.maxHeight = finalSize.height + 'px';
    }

    // Track panel for header auto-close behavior
    panel.dataset.itemNumber = itemNumber;
    panel.dataset.isHeaderPanel = file.isHeaderPanel ? 'true' : 'false';

    // Store max panel width if specified (for resize constraints)
    if (file.maxPanelWidth) {
        panel.dataset.maxPanelWidth = file.maxPanelWidth;
    }

    // Initialize item panel group if needed
    if (!itemPanelGroups[itemNumber]) {
        itemPanelGroups[itemNumber] = { headerPanelId: null, contentPanelIds: [] };
    }

    // Register panel in the appropriate group
    if (file.isHeaderPanel) {
        itemPanelGroups[itemNumber].headerPanelId = panel.id;
    } else {
        itemPanelGroups[itemNumber].contentPanelIds.push(panel.id);
    }

    // File type determination and content generation
    let fileType = 'document';
    let contentHTML = '';

    if (file.type === 'image') {
        fileType = 'image';
        if (file.url) {
            // Create image element to measure dimensions
            const img = new Image();
            img.onload = function () {
                // Calculate minimum panel size based on image aspect ratio
                const imgAspectRatio = this.width / this.height;

                let responsiveMax;

                // Only use panelSize for special panel types (like letterprint-image-panel)
                if (file.panelSize && file.panelType) {
                    responsiveMax = getResponsiveSize(file.panelSize.width, file.panelSize.height);
                } else {
                    // Base on a reasonable minimum but respect aspect ratio - with responsive scaling
                    const baseMaxWidth = 280;
                    const baseMaxHeight = 240;
                    responsiveMax = getResponsiveSize(baseMaxWidth, baseMaxHeight);
                }

                let imgWidth = responsiveMax.width;
                let imgHeight = imgWidth / imgAspectRatio;

                if (imgHeight > responsiveMax.height) {
                    imgHeight = responsiveMax.height;
                    imgWidth = imgHeight * imgAspectRatio;
                }

                // Add space for header (image fills the rest with object-fit: cover)
                const minSize = getResponsiveSize(200, 180);
                const panelWidth = Math.max(minSize.width, imgWidth + 6);
                const panelHeight = Math.max(minSize.height, imgHeight + 50); // space for header

                // On mobile only, don't set sizing - CSS handles full width and auto height
                if (!isMobile()) {
                    panel.style.width = panelWidth + 'px';
                    panel.style.height = panelHeight + 'px'; // use height instead of maxHeight so image fills
                }
            };
            img.src = file.url;

            contentHTML = `
                <img src="${file.url}" class="panel-image" alt="${file.name}">
                ${file.caption ? `<div class="panel-image-caption">${file.caption}</div>` : ''}
                ${file.content ? file.content : ''}
            `;
        }
    } else if (file.type === 'text' || (file.name && file.name.match(/\.(txt|md|text)$/i))) {
        fileType = 'text';
        const textContent = file.content || `[Text file: ${file.name}]`;
        // If content already has panel-text class or panelType is specified, use as-is
        const hasWrapper = file.panelType || (file.content && file.content.includes('panel-text'));
        contentHTML = hasWrapper ? textContent : `<div class="panel-text">${textContent}</div>`;
    } else if (file.name && file.name.match(/\.pdf$/i)) {
        fileType = 'pdf';
        contentHTML = `<div class="panel-pdf">📄 PDF</div>`;
    } else if (file.name && file.name.match(/\.(mp3|wav|aac|flac|ogg)$/i)) {
        fileType = 'audio';
        const bars = Array(8).fill(0).map((_, i) =>
            `<div class="audio-bar" style="animation-delay: ${i * 0.05}s;"></div>`
        ).join('');
        contentHTML = `
            <div class="audio-waveform">${bars}</div>
        `;
    } else if (file.name && file.name.match(/\.(mp4|avi|mov|mkv|webm)$/i)) {
        fileType = 'video';
        contentHTML = `<div class="panel-video">▶</div>`;
    }

    // Check if this is a small text panel (has .panel-text.small content)
    const isSmallTextPanel = file.size === 'small' || (file.content && file.content.includes('panel-text small'));
    if (isSmallTextPanel) {
        panel.classList.add('small-text-panel');
    }

    // Build panel HTML - include file name in header for small text panels only
    const headerName = (isSmallTextPanel && file.name) ? `<span class="panel-header-name">${file.name}</span>` : '';

    panel.innerHTML = `
        ${getPanelHeaderHTML({ headerName })}
        <div class="panel-content">
            ${contentHTML}
        </div>
        ${getResizeHandlesHTML()}
    `;

    // Add to container
    container.appendChild(panel);

    // Setup close button
    setupPanelCloseButton(panel);

    // Make draggable
    makeElementDraggable(panel);

    // Store the size info on the file object for thumbnail matching
    file.panelSize = randomSize;

    // Attach double-click listeners to track items for audio player
    attachTrackItemListeners(panel);
}

// Function to attach double-click listeners to track items
function attachTrackItemListeners(panel) {
    const trackItems = panel.querySelectorAll('.track-item');

    trackItems.forEach((trackItem, index) => {
        // Get track info - check both inside track-info and as siblings
        const titleEl = trackItem.querySelector('.track-title');
        const linkEl = trackItem.querySelector('.track-link');
        const subtitleEl = trackItem.querySelector('.track-subtitle');

        // Get audio URL from data attribute first, then fallback to link href
        let audioUrl = trackItem.dataset.audioUrl || trackItem.getAttribute('data-audio-url');
        if (!audioUrl && linkEl) {
            audioUrl = linkEl.getAttribute('href');
        }

        // Also check for title/duration from data attributes
        const dataTitle = trackItem.dataset.trackTitle || trackItem.getAttribute('data-track-title');
        const dataDuration = trackItem.dataset.trackDuration || trackItem.getAttribute('data-track-duration');

        // Check if it's an audio file URL
        if (audioUrl && audioUrl !== '#') {
            const trackTitle = dataTitle || (titleEl ? titleEl.textContent.trim() : 'Audio Track');
            const trackDuration = dataDuration || (subtitleEl ? subtitleEl.textContent.trim() : '');

            // Make track item draggable within panel (desktop only)
            if (!isMobile()) {
                makeTrackItemDraggable(trackItem, trackTitle, trackDuration, audioUrl);
            }

            // Double-click on track item opens player (desktop)
            trackItem.addEventListener('dblclick', (e) => {
                if (isMobile()) return; // Mobile uses single tap
                e.preventDefault();
                e.stopPropagation();
                openAudioPlayerPanel(trackTitle, trackDuration, audioUrl);
            });

            // Single click/tap behavior
            trackItem.addEventListener('click', (e) => {
                e.stopPropagation();

                // Don't trigger on player controls
                if (e.target.closest('.inline-audio-player')) return;

                // On mobile, expand inline player instead of opening separate panel
                if (isMobile()) {
                    expandInlineAudioPlayer(trackItem, trackTitle, trackDuration, audioUrl);
                } else {
                    // Desktop: Toggle selection
                    trackItems.forEach(t => t.classList.remove('selected'));
                    trackItem.classList.add('selected');
                }
            });

            // Also add touchend for mobile in case click doesn't fire
            trackItem.addEventListener('touchend', (e) => {
                if (!isMobile()) return;
                // Prevent double-firing with click
                if (e.target.closest('.inline-audio-player')) return; // Don't trigger on player controls

                e.preventDefault();
                expandInlineAudioPlayer(trackItem, trackTitle, trackDuration, audioUrl);
            }, { passive: false });
        }
    });
}

// Expand inline audio player within the track item (mobile)
function expandInlineAudioPlayer(trackItem, title, duration, audioUrl) {
    const parentPanel = trackItem.closest('.file-panel');

    // Check if this track already has an expanded player
    const existingPlayer = trackItem.querySelector('.inline-audio-player');
    if (existingPlayer) {
        // Collapse: remove the player
        existingPlayer.remove();
        trackItem.classList.remove('expanded');
        return;
    }

    // Collapse any other expanded track in this panel
    if (parentPanel) {
        const otherExpanded = parentPanel.querySelectorAll('.track-item.expanded');
        otherExpanded.forEach(item => {
            const player = item.querySelector('.inline-audio-player');
            if (player) player.remove();
            item.classList.remove('expanded');
        });
    }

    // Mark this track as expanded
    trackItem.classList.add('expanded');

    // Generate unique audio ID
    const audioId = `inline-audio-${Date.now()}`;

    // Generate waveform bars
    const waveformBars = Array.from({ length: 25 }, (_, i) => {
        const baseHeight = 3 + Math.random() * 12;
        const delay = (i * 0.02).toFixed(3);
        return `<div class="waveform-bar" style="height: ${baseHeight}px; animation-delay: ${delay}s"></div>`;
    }).join('');

    // Create inline player HTML
    const playerHTML = `
        <div class="inline-audio-player">
            <div class="inline-audio-controls">
                <button class="audio-btn audio-rewind" title="Rewind">⏮</button>
                <button class="audio-btn audio-play" title="Play/Pause">▶</button>
                <button class="audio-btn audio-forward" title="Forward">⏭</button>
                <div class="audio-waveform">${waveformBars}</div>
            </div>
            <div class="inline-audio-info">
                <span class="audio-time-display">0:00 / ${duration}</span>
                <div class="audio-volume-group">
                    <span class="audio-vol-label">VOL</span>
                    <input type="range" class="audio-volume-slider" min="0" max="100" value="80">
                </div>
            </div>
            <audio id="${audioId}" src="${audioUrl}" preload="metadata"></audio>
        </div>
    `;

    // Insert player after the track item content
    trackItem.insertAdjacentHTML('beforeend', playerHTML);

    // Get elements
    const playerEl = trackItem.querySelector('.inline-audio-player');
    const playBtn = playerEl.querySelector('.audio-play');
    const rewindBtn = playerEl.querySelector('.audio-rewind');
    const forwardBtn = playerEl.querySelector('.audio-forward');
    const audioEl = playerEl.querySelector(`#${audioId}`);
    const waveformArea = playerEl.querySelector('.audio-waveform');
    const timeDisplay = playerEl.querySelector('.audio-time-display');
    const volumeSlider = playerEl.querySelector('.audio-volume-slider');

    // Format time helper
    function formatTime(seconds) {
        if (isNaN(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    // Play/Pause button
    playBtn.addEventListener('click', (e) => {
        e.stopPropagation();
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

    // Rewind
    rewindBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        audioEl.currentTime = Math.max(0, audioEl.currentTime - 10);
    });

    // Forward
    forwardBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        audioEl.currentTime = Math.min(audioEl.duration || 0, audioEl.currentTime + 10);
    });

    // Time update
    audioEl.addEventListener('timeupdate', () => {
        const current = formatTime(audioEl.currentTime);
        const total = formatTime(audioEl.duration) || duration;
        timeDisplay.textContent = `${current} / ${total}`;

        // Update waveform progress
        if (audioEl.duration) {
            const progress = (audioEl.currentTime / audioEl.duration) * 100;
            waveformArea.style.setProperty('--progress', `${progress}%`);
        }
    });

    // Volume
    volumeSlider.addEventListener('input', (e) => {
        e.stopPropagation();
        audioEl.volume = e.target.value / 100;
    });

    // Audio ended
    audioEl.addEventListener('ended', () => {
        playBtn.textContent = '▶';
        playBtn.classList.remove('playing');
        waveformArea.classList.remove('playing');
    });

    // Set initial volume
    audioEl.volume = 0.8;
}

// Make track items draggable - creates floating player when dropped outside panel
function makeTrackItemDraggable(trackItem, title, duration, audioUrl) {
    let isDragging = false;
    let dragClone = null;
    let startX, startY;

    trackItem.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return; // Only left click

        isDragging = false;
        startX = e.clientX;
        startY = e.clientY;

        const onMouseMove = (moveE) => {
            const dx = moveE.clientX - startX;
            const dy = moveE.clientY - startY;

            // Start drag after moving 5px
            if (!isDragging && (Math.abs(dx) > 5 || Math.abs(dy) > 5)) {
                isDragging = true;

                // Create drag clone
                dragClone = trackItem.cloneNode(true);
                dragClone.style.position = 'fixed';
                dragClone.style.left = (startX - 50) + 'px';
                dragClone.style.top = (startY - 40) + 'px';
                dragClone.style.width = '100px';
                dragClone.style.opacity = '0.8';
                dragClone.style.pointerEvents = 'none';
                dragClone.style.zIndex = '99999';
                dragClone.style.background = 'rgba(255,255,255,0.9)';
                dragClone.style.borderRadius = '4px';
                dragClone.style.boxShadow = '0 4px 12px rgba(0,0,0,0.3)';
                document.body.appendChild(dragClone);
            }

            if (isDragging && dragClone) {
                dragClone.style.left = (moveE.clientX - 50) + 'px';
                dragClone.style.top = (moveE.clientY - 40) + 'px';
            }
        };

        const onMouseUp = (upE) => {
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);

            if (dragClone) {
                dragClone.remove();
                dragClone = null;
            }

            if (isDragging) {
                // Check if dropped outside the parent panel
                const parentPanel = trackItem.closest('.file-panel');
                const dropX = upE.clientX;
                const dropY = upE.clientY;

                if (parentPanel) {
                    const rect = parentPanel.getBoundingClientRect();
                    const isOutside = dropX < rect.left || dropX > rect.right ||
                        dropY < rect.top || dropY > rect.bottom;

                    if (isOutside) {
                        // Open audio player at drop position
                        openAudioPlayerPanelAtPosition(title, duration, audioUrl, dropX - 160, dropY - 100);
                    }
                }
                isDragging = false;
            }
        };

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    });
}

// Function to create a simple audio player panel
function openAudioPlayerPanel(title, duration, audioUrl) {
    // Calculate position using grid
    const col = cascadeIndex % gridColumns;
    const row = Math.floor(cascadeIndex / gridColumns);
    const offsetMultiplier = cascadeIndex % 3;
    const x = gridStartX + (col * gridSpacingX) + (offsetMultiplier * cascadeOffset);
    const y = gridStartY + (row * gridSpacingY) + (offsetMultiplier * cascadeOffset);
    cascadeIndex++;

    openAudioPlayerPanelAtPosition(title, duration, audioUrl, x, y);
}

// Function to create audio player panel at specific position
function openAudioPlayerPanelAtPosition(title, duration, audioUrl, x, y) {
    const container = document.getElementById('floatingPanelsContainer');
    if (!container) return;

    // Check if audio panel for this title is already open
    const sanitizedTitle = title.replace(/[^a-zA-Z0-9]/g, '').substring(0, 30).toLowerCase();
    const existingPanel = document.getElementById(`panel-audio-${sanitizedTitle}`);
    if (existingPanel) {
        return;
    }

    maxZIndex += 10;
    const zIndex = maxZIndex;

    // Create panel with consistent ID based on title
    const panel = document.createElement('div');
    panel.className = 'file-panel audio-player-panel vinyl-audio-player';
    panel.id = `panel-audio-${sanitizedTitle}`;
    panel.style.zIndex = zIndex;
    // On mobile, don't set any sizing - CSS handles full width and auto height
    if (!isMobile()) {
        // Check for saved position, otherwise use provided position
        const savedPos = getSavedPosition('panel', panel.id);
        if (savedPos) {
            panel.style.left = savedPos.left;
            panel.style.top = savedPos.top;
        } else {
            panel.style.left = x + 'px';
            panel.style.top = y + 'px';
        }
        panel.style.width = '300px';
        panel.style.maxHeight = '85px';
    }

    // Generate unique audio ID
    const audioId = `audio-${Date.now()}`;

    // Generate waveform bars - fewer, smaller bars for subtle look
    const waveformBars = Array.from({ length: 35 }, (_, i) => {
        const baseHeight = 4 + Math.random() * 16;
        const delay = (i * 0.015).toFixed(3);
        return `<div class="waveform-bar" style="height: ${baseHeight}px; animation-delay: ${delay}s"></div>`;
    }).join('');

    const titleHTML = `<div class="panel-title"><span class="panel-title-left">${title}</span></div>`;

    panel.innerHTML = `
        ${getPanelHeaderHTML({ titleHTML })}
        <div class="panel-content audio-player-content">
            <div class="audio-grid-overlay"></div>

            <!-- Vinyl disc in corner -->
            <div class="audio-vinyl-container">
                <div class="audio-vinyl-disc">
                    <div class="audio-vinyl-label">ASPEN</div>
                </div>
            </div>

            <!-- Controls area -->
            <div class="audio-main-area">
                <!-- Transport + Waveform row -->
                <div class="audio-transport-row">
                    <button class="audio-btn audio-rewind" title="Rewind">⏮</button>
                    <button class="audio-btn audio-play" title="Play/Pause">▶</button>
                    <button class="audio-btn audio-forward" title="Forward">⏭</button>
                    <div class="audio-waveform">${waveformBars}</div>
                </div>

                <!-- Time + Volume row -->
                <div class="audio-info-row">
                    <span class="audio-time-display">0:00 / ${duration}</span>
                    <div class="audio-volume-group">
                        <span class="audio-vol-label">VOL</span>
                        <input type="range" class="audio-volume-slider" min="0" max="100" value="80">
                    </div>
                </div>
            </div>

            <audio id="${audioId}" src="${audioUrl}" preload="metadata"></audio>
        </div>
    `;

    // Add to container
    container.appendChild(panel);

    // Make draggable
    makeElementDraggable(panel);

    // Get elements
    const closeBtn = panel.querySelector('.panel-control-btn.close');
    const playBtn = panel.querySelector('.audio-play');
    const rewindBtn = panel.querySelector('.audio-rewind');
    const forwardBtn = panel.querySelector('.audio-forward');
    const audioEl = panel.querySelector(`#${audioId}`);
    const vinylDisc = panel.querySelector('.audio-vinyl-disc');
    const waveformArea = panel.querySelector('.audio-waveform');
    const waveformBarsEl = panel.querySelectorAll('.waveform-bar');
    const timeDisplay = panel.querySelector('.audio-time-display');
    const volumeSlider = panel.querySelector('.audio-volume-slider');

    // Format time helper
    function formatTime(seconds) {
        if (isNaN(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    // Close button
    closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (audioEl) audioEl.pause();
        panel.remove();
    });

    // Play/Pause button
    playBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (audioEl.paused) {
            audioEl.play().then(() => {
                playBtn.textContent = '❚❚';
                playBtn.classList.add('playing');
                waveformArea.classList.add('playing');
                if (vinylDisc) vinylDisc.classList.add('spinning');
            }).catch(() => {});
        } else {
            audioEl.pause();
            playBtn.textContent = '▶';
            playBtn.classList.remove('playing');
            waveformArea.classList.remove('playing');
            if (vinylDisc) vinylDisc.classList.remove('spinning');
        }
    });

    // Rewind
    rewindBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        audioEl.currentTime = Math.max(0, audioEl.currentTime - 10);
    });

    // Forward
    forwardBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        audioEl.currentTime = Math.min(audioEl.duration || 0, audioEl.currentTime + 10);
    });

    // Set default volume
    audioEl.volume = 0.8;

    // Volume slider
    volumeSlider.addEventListener('input', (e) => {
        audioEl.volume = e.target.value / 100;
    });

    // Waveform click to seek
    waveformArea.addEventListener('click', (e) => {
        const rect = waveformArea.getBoundingClientRect();
        const percent = (e.clientX - rect.left) / rect.width;
        if (audioEl.duration) {
            audioEl.currentTime = percent * audioEl.duration;
        }
    });

    // Update waveform progress on timeupdate
    audioEl.addEventListener('timeupdate', () => {
        if (audioEl.duration) {
            const percent = audioEl.currentTime / audioEl.duration;
            const totalBars = waveformBarsEl.length;
            const playedBars = Math.floor(percent * totalBars);

            // Update bar colors
            waveformBarsEl.forEach((bar, index) => {
                if (index < playedBars) {
                    bar.classList.add('played');
                } else {
                    bar.classList.remove('played');
                }
            });

            // Update time display
            if (timeDisplay) {
                timeDisplay.textContent = `${formatTime(audioEl.currentTime)} / ${formatTime(audioEl.duration)}`;
            }
        }
    });

    // Update total time when metadata loads
    audioEl.addEventListener('loadedmetadata', () => {
        if (timeDisplay) {
            timeDisplay.textContent = `0:00 / ${formatTime(audioEl.duration)}`;
        }
    });

    // Reset on end
    audioEl.addEventListener('ended', () => {
        playBtn.textContent = '▶';
        playBtn.classList.remove('playing');
        waveformArea.classList.remove('playing');
        if (vinylDisc) vinylDisc.classList.remove('spinning');
        waveformBarsEl.forEach(bar => bar.classList.remove('played'));
        if (timeDisplay) {
            timeDisplay.textContent = `0:00 / ${formatTime(audioEl.duration)}`;
        }
    });
}

function closeFilePanel(panelId) {
    const panel = document.getElementById(panelId);
    if (!panel) return;

    const itemNumber = panel.dataset.itemNumber;
    const isHeaderPanel = panel.dataset.isHeaderPanel === 'true';

    // Remove the panel
    panel.remove();

    // On mobile, check if pagination needs to be updated or removed
    if (isMobile()) {
        const container = document.getElementById('floatingPanelsContainer');
        const remainingPanels = container ? container.querySelectorAll('.file-panel').length : 0;
        if (remainingPanels <= 1) {
            removePanelPagination();
        }
    }

    // Update panel tracking and check if header should auto-close
    if (itemNumber && itemPanelGroups[itemNumber]) {
        const group = itemPanelGroups[itemNumber];

        if (isHeaderPanel) {
            // If closing header manually, clear the header reference
            group.headerPanelId = null;
        } else {
            // Remove this panel from content panels list
            group.contentPanelIds = group.contentPanelIds.filter(id => id !== panelId);

            // Check if all content panels are closed
            const remainingContentPanels = group.contentPanelIds.filter(id =>
                document.getElementById(id) !== null
            );

            // If no content panels remain and there's a header panel, close it
            if (remainingContentPanels.length === 0 && group.headerPanelId) {
                const headerPanel = document.getElementById(group.headerPanelId);
                if (headerPanel) {
                    headerPanel.remove();
                }
                group.headerPanelId = null;
            }

            // Update the list to only include existing panels
            group.contentPanelIds = remainingContentPanels;
        }
    }
}

let draggedElement = null;
let dragOffsetX = 0;
let dragOffsetY = 0;
let resizeMode = null;
let resizeStartX = 0;
let resizeStartY = 0;
let resizeStartWidth = 0;
let resizeStartHeight = 0;

// Check if tablet view and container requires scrolling (many panels)
// Now always returns false - we use long-press to enter drag mode instead of disabling drag
function isTabletWithScrolling() {
    return false;
}

function makeElementDraggable(element) {
    const header = element.querySelector('.panel-header');

    // Touch drag for mobile/tablet - uses global drag mode
    // Long-press anywhere on panel to enter drag mode
    let panelLongPressTimer = null;
    let isPanelBeingDragged = false;
    let panelTouchStartX, panelTouchStartY, panelTouchStartLeft, panelTouchStartTop;

    function handlePanelTouchStart(e) {
        // On tablet with scrolling content, disable dragging - let user scroll instead
        if (isTabletWithScrolling()) return;

        const touch = e.touches[0];
        panelTouchStartX = touch.clientX;
        panelTouchStartY = touch.clientY;

        // Get actual screen position using getBoundingClientRect (works for both relative and fixed)
        const rect = element.getBoundingClientRect();
        panelTouchStartLeft = rect.left;
        panelTouchStartTop = rect.top;

        // If already in drag mode, can drag immediately
        if (isGlobalDragMode) {
            isPanelBeingDragged = true;
            // Set fixed position based on current screen position BEFORE adding dragging class
            element.style.left = rect.left + 'px';
            element.style.top = rect.top + 'px';
            element.style.width = rect.width + 'px';
            element.classList.add('dragging');
            maxZIndex += 10;
            element.style.zIndex = maxZIndex;
        } else {
            // Start long press timer to enter global drag mode
            panelLongPressTimer = setTimeout(() => {
                enterGlobalDragMode();
                isPanelBeingDragged = true;
                // Set fixed position based on current screen position BEFORE adding dragging class
                const currentRect = element.getBoundingClientRect();
                element.style.left = currentRect.left + 'px';
                element.style.top = currentRect.top + 'px';
                element.style.width = currentRect.width + 'px';
                element.classList.add('dragging');
                maxZIndex += 10;
                element.style.zIndex = maxZIndex;
            }, GLOBAL_LONG_PRESS_DURATION);
        }
    }

    function handlePanelTouchMove(e) {
        const touch = e.touches[0];
        const dx = touch.clientX - panelTouchStartX;
        const dy = touch.clientY - panelTouchStartY;

        if (!isGlobalDragMode && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) {
            clearTimeout(panelLongPressTimer);
        }

        if (isGlobalDragMode && isPanelBeingDragged) {
            e.preventDefault();
            element.style.left = (panelTouchStartLeft + dx) + 'px';
            element.style.top = (panelTouchStartTop + dy) + 'px';
        }
    }

    function handlePanelTouchEnd() {
        clearTimeout(panelLongPressTimer);
        if (isPanelBeingDragged) {
            isPanelBeingDragged = false;
            element.classList.remove('dragging');
            // Mark as repositioned so it stays in fixed position (for tablet grid layout)
            element.classList.add('repositioned');
            // Save panel position after drag
            const panelId = element.id;
            if (panelId) {
                savePosition('panel', panelId, element.style.left, element.style.top);
            }
        }
    }

    function handlePanelTouchCancel() {
        clearTimeout(panelLongPressTimer);
        isPanelBeingDragged = false;
        element.classList.remove('dragging');
    }

    // Add touch listeners to header only for long-press drag
    // Note: We only add to header (not entire panel) to avoid interfering with
    // native scroll behavior in mobile view where panels are in a scrollable container
    if (header) {
        header.addEventListener('touchstart', handlePanelTouchStart, { passive: true });
        header.addEventListener('touchmove', handlePanelTouchMove, { passive: false });
        header.addEventListener('touchend', handlePanelTouchEnd);
        header.addEventListener('touchcancel', handlePanelTouchCancel);
    }

    // Dragging from header (mouse for desktop)
    if (header) {
        header.addEventListener('mousedown', (e) => {
            // On tablet with scrolling content, disable dragging - let user scroll instead
            if (isTabletWithScrolling()) return;

            // Get actual screen position using getBoundingClientRect (works for both relative and fixed)
            const rect = element.getBoundingClientRect();

            draggedElement = element;
            dragOffsetX = e.clientX - rect.left;
            dragOffsetY = e.clientY - rect.top;
            hasDraggedPanel = false;

            element.style.cursor = 'grabbing';

            // Bring panel to top when clicking
            maxZIndex += 10;
            element.style.zIndex = maxZIndex;

            document.addEventListener('mousemove', dragElement);
            document.addEventListener('mouseup', stopDragging);
        });
    }

    // Resizing from edges
    const resizeHandles = element.querySelectorAll('.resize-handle');
    resizeHandles.forEach(handle => {
        handle.addEventListener('mousedown', (e) => {
            e.preventDefault();
            e.stopPropagation();

            resizeMode = handle.className.split(' ')[1]; // 'right', 'bottom', or 'corner'
            resizeStartX = e.clientX;
            resizeStartY = e.clientY;
            resizeStartWidth = element.offsetWidth;
            resizeStartHeight = element.offsetHeight;
            draggedElement = element; // Store reference for resizeElement function

            element.classList.add('resizing');

            // Bring to top
            maxZIndex += 10;
            element.style.zIndex = maxZIndex;

            document.addEventListener('mousemove', resizeElement);
            document.addEventListener('mouseup', stopResizing);
        });
    });
}

let hasDraggedPanel = false;

function dragElement(e) {
    if (!draggedElement) return;

    // Check if we've moved enough to count as dragging (5px threshold)
    if (!hasDraggedPanel) {
        const rect = draggedElement.getBoundingClientRect();
        const movedX = Math.abs(e.clientX - (rect.left + dragOffsetX));
        const movedY = Math.abs(e.clientY - (rect.top + dragOffsetY));

        if (movedX > 5 || movedY > 5) {
            hasDraggedPanel = true;
            // Now set fixed position and dragging class
            draggedElement.style.left = rect.left + 'px';
            draggedElement.style.top = rect.top + 'px';
            draggedElement.style.width = rect.width + 'px';
            draggedElement.classList.add('dragging');
        } else {
            return; // Haven't moved enough yet
        }
    }

    const x = e.clientX - dragOffsetX;
    const y = e.clientY - dragOffsetY;

    draggedElement.style.left = x + 'px';
    draggedElement.style.top = y + 'px';
}

function resizeElement(e) {
    if (!resizeMode) return;

    const deltaX = e.clientX - resizeStartX;
    const deltaY = e.clientY - resizeStartY;

    let newWidth = resizeStartWidth;
    let newHeight = resizeStartHeight;

    // Determine minimum sizes based on panel content type
    // Text panels need larger minimums for readability
    const hasTextContent = draggedElement.querySelector('.panel-text, .long-form-panel, .form-panel, .letterprint-panel');
    const minWidth = hasTextContent ? 280 : 160;
    const minHeight = hasTextContent ? 200 : 140;

    // Maximum size constraints (viewport boundaries, or custom max if specified)
    const customMaxWidth = draggedElement.dataset.maxPanelWidth ? parseInt(draggedElement.dataset.maxPanelWidth) : null;
    const maxWidth = customMaxWidth ? Math.min(customMaxWidth, window.innerWidth - 40) : window.innerWidth - 40;
    const maxHeight = window.innerHeight - 80;

    // Apply width change
    if (resizeMode === 'right' || resizeMode === 'corner') {
        newWidth = Math.min(maxWidth, Math.max(minWidth, resizeStartWidth + deltaX));
    }

    // Apply height change
    if (resizeMode === 'bottom' || resizeMode === 'corner') {
        newHeight = Math.min(maxHeight, Math.max(minHeight, resizeStartHeight + deltaY));
    }

    draggedElement.style.width = newWidth + 'px';
    // Use maxHeight instead of height to allow content to be smaller if it fits
    draggedElement.style.maxHeight = newHeight + 'px';
    draggedElement.style.height = 'auto';
}

function stopDragging() {
    if (draggedElement) {
        draggedElement.classList.remove('dragging');
        draggedElement.style.cursor = 'grab';

        // Only mark as repositioned and save position if actual dragging happened
        if (hasDraggedPanel) {
            draggedElement.classList.add('repositioned');
            const panelId = draggedElement.id;
            if (panelId) {
                savePosition('panel', panelId, draggedElement.style.left, draggedElement.style.top);
            }
        }

        draggedElement = null;
    }

    hasDraggedPanel = false;
    document.removeEventListener('mousemove', dragElement);
    document.removeEventListener('mouseup', stopDragging);
}

function stopResizing() {
    if (draggedElement) {
        draggedElement.classList.remove('resizing');
        // Mark as repositioned so it maintains fixed positioning
        draggedElement.classList.add('repositioned');
        draggedElement = null;
    }
    resizeMode = null;

    document.removeEventListener('mousemove', resizeElement);
    document.removeEventListener('mouseup', stopResizing);
}

// ============================================
// FORM SAVE/LOAD FUNCTIONALITY
// Save form data to localStorage and restore on panel open
// ============================================

const FORM_STORAGE_KEY = 'aspen-form-data';

// Get all saved form data
function getFormData() {
    try {
        const data = localStorage.getItem(FORM_STORAGE_KEY);
        return data ? JSON.parse(data) : {};
    } catch {
        return {};
    }
}

// Save form data for a specific form
function saveFormData(formId, data) {
    try {
        const allData = getFormData();
        allData[formId] = {
            ...data,
            savedAt: new Date().toISOString()
        };
        localStorage.setItem(FORM_STORAGE_KEY, JSON.stringify(allData));
        return true;
    } catch {
        return false;
    }
}

// Clear form data for a specific form
function clearFormData(formId) {
    try {
        const allData = getFormData();
        delete allData[formId];
        localStorage.setItem(FORM_STORAGE_KEY, JSON.stringify(allData));
        return true;
    } catch {
        return false;
    }
}

// Initialize form functionality on a panel
function initializeFormPanel(panel) {
    const formPanel = panel.querySelector('.form-panel');
    if (!formPanel) return;

    // Get form ID from panel ID
    const formId = panel.id || 'form-' + Date.now();

    // Get all form inputs
    const inputs = formPanel.querySelectorAll('input[type="text"], input[type="email"], input[type="tel"]');
    const checkboxes = formPanel.querySelectorAll('input[type="checkbox"], input[type="radio"]');

    // Load saved data
    const savedData = getFormData()[formId];
    if (savedData) {
        // Restore text inputs
        inputs.forEach((input, index) => {
            const key = input.name || `input-${index}`;
            if (savedData[key] !== undefined) {
                input.value = savedData[key];
            }
        });

        // Restore checkboxes/radios
        checkboxes.forEach((checkbox, index) => {
            const key = checkbox.name || `checkbox-${index}`;
            if (savedData[key] !== undefined) {
                checkbox.checked = savedData[key];
            }
        });
    }

    // Auto-save on input change
    function autoSave() {
        const data = {};

        inputs.forEach((input, index) => {
            const key = input.name || `input-${index}`;
            data[key] = input.value;
        });

        checkboxes.forEach((checkbox, index) => {
            const key = checkbox.name || `checkbox-${index}`;
            data[key] = checkbox.checked;
        });

        saveFormData(formId, data);

        // Show save status if element exists
        const statusEl = formPanel.querySelector('.form-save-status');
        if (statusEl) {
            statusEl.textContent = 'Saved';
            statusEl.classList.add('visible', 'saved');
            setTimeout(() => {
                statusEl.classList.remove('visible');
            }, 2000);
        }
    }

    // Add change listeners to all inputs
    inputs.forEach(input => {
        input.addEventListener('input', debounce(autoSave, 500));
    });

    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', autoSave);
    });

    // Handle save button if exists
    const saveBtn = formPanel.querySelector('.form-btn.primary, .form-btn-save');
    if (saveBtn) {
        saveBtn.addEventListener('click', (e) => {
            e.preventDefault();
            autoSave();
        });
    }

    // Handle clear button if exists
    const clearBtn = formPanel.querySelector('.form-btn-clear');
    if (clearBtn) {
        clearBtn.addEventListener('click', (e) => {
            e.preventDefault();

            // Clear all inputs
            inputs.forEach(input => {
                input.value = '';
            });

            checkboxes.forEach(checkbox => {
                checkbox.checked = false;
            });

            // Clear from storage
            clearFormData(formId);

            // Show status
            const statusEl = formPanel.querySelector('.form-save-status');
            if (statusEl) {
                statusEl.textContent = 'Cleared';
                statusEl.classList.add('visible');
                statusEl.classList.remove('saved');
                setTimeout(() => {
                    statusEl.classList.remove('visible');
                }, 2000);
            }
        });
    }
}

// Simple debounce function for auto-save
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Hook into panel creation to initialize forms
// This extends the existing createFloatingPanelAtPosition function
const originalCreateFloatingPanelAtPosition = createFloatingPanelAtPosition;
createFloatingPanelAtPosition = function(file, itemNumber, position) {
    originalCreateFloatingPanelAtPosition(file, itemNumber, position);

    // Find the newly created panel and initialize form if it has one
    setTimeout(() => {
        const panels = document.querySelectorAll('.file-panel');
        const lastPanel = panels[panels.length - 1];
        if (lastPanel && lastPanel.querySelector('.form-panel')) {
            initializeFormPanel(lastPanel);
        }
    }, 100);
};

// Also extend createFloatingPanel
const originalCreateFloatingPanel = createFloatingPanel;
createFloatingPanel = function(file, itemNumber) {
    originalCreateFloatingPanel(file, itemNumber);

    // Find the newly created panel and initialize form if it has one
    setTimeout(() => {
        const panels = document.querySelectorAll('.file-panel');
        const lastPanel = panels[panels.length - 1];
        if (lastPanel && lastPanel.querySelector('.form-panel')) {
            initializeFormPanel(lastPanel);
        }
    }, 100);
};

