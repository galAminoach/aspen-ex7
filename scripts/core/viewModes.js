// ------------------------------------------------------------
// viewModes.js
// View modes: icons, list, columns, gallery
// Lines 4929-6667 from script-old.js
// ------------------------------------------------------------

// Select folder in pane
let selectedPaneFolderNumber = null;
function selectPaneFolder(folderNumber) {
    document.querySelectorAll('.pane-content .folder-item').forEach(item => {
        item.classList.remove('selected');
    });

    if (folderNumber !== null) {
        const folderItem = document.querySelector(`.pane-content .folder-item[data-number="${folderNumber}"]`);
        if (folderItem) {
            folderItem.classList.add('selected');
            selectedPaneFolderNumber = folderNumber;
        }
    } else {
        selectedPaneFolderNumber = null;
    }
}

// Click on pane content to deselect AND close dropdown
document.addEventListener('click', (e) => {
    const pane = document.getElementById('issuePane');
    const paneContent = document.getElementById('paneContent');
    const paneWindow = document.querySelector('.pane-window');
    const viewContainer = document.querySelector('.view-mode-container');
    const viewDropdown = document.getElementById('viewDropdown');
    
    // Check if we're in the active pane
    if (!pane || !pane.classList.contains('active')) return;
    
    // Check if click is on the pane window but not on specific elements
    if (paneWindow && paneWindow.contains(e.target)) {
        // Check if click is on folder
        const clickedFolder = e.target.closest('.folder-item');
        
        // Check if click is on view button/dropdown
        const clickedView = viewContainer && viewContainer.contains(e.target);
        
        // If clicked on blue background (paneContent/paneWindow but not folder or view)
        if (!clickedFolder && !clickedView && paneContent && paneContent.contains(e.target)) {
            // Deselect all folders
            selectPaneFolder(null);
            
            // Close dropdown if open
            if (viewDropdown && viewDropdown.classList.contains('active')) {
                viewDropdown.classList.remove('active');
            }
        }
    }
});

// Also add direct handler to pane-folders-container for icon mode
document.addEventListener('click', function(e) {
    const pane = document.getElementById('issuePane');
    if (!pane || !pane.classList.contains('active')) return;
    
    const paneFoldersContainer = document.getElementById('paneFoldersContainer');
    if (!paneFoldersContainer) return;
    
    // Check if clicking directly on the container background (not on a folder)
    if (e.target === paneFoldersContainer) {
        selectPaneFolder(null);
    }
});

// View mode management
let currentViewMode = 'icons';
let galleryCurrentIndex = 0;

// Navigation state tracking
let navigationStack = []; // Track where we are: issues > items > files
let currentViewModePerContext = {}; // Remember view mode per context

// Manual function removed - no longer needed without dropdown

function setViewModeManual(mode) {
    console.log('=== setViewModeManual called with mode:', mode);
    
    switchViewMode(mode);
    
    // Update active state on icon buttons
    const viewButtons = document.querySelectorAll('.view-icon-btn');
    console.log('Found view icon buttons:', viewButtons.length);
    viewButtons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.mode === mode) {
            btn.classList.add('active');
            console.log('Set active on mode:', mode);
        }
    });
}

// Dropdown event listeners removed - no longer needed with icon buttons

function switchViewMode(mode) {
    console.log('Switching to mode:', mode);
    currentViewMode = mode;

    // Update view button icon
    updateViewIcon(mode);

    // Update active state on view buttons
    document.querySelectorAll('.views-panel .view-icon-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.mode === mode);
    });

    // Check if we're in an issue or on main desktop
    let container = document.getElementById('paneFoldersContainer');
    const paneWindow = document.querySelector('.pane-window');
    const isMainDesktop = !container;

    // If on main desktop, use the foldersContainer
    if (isMainDesktop) {
        container = document.getElementById('foldersContainer');
        if (!container) {
            console.log('No container found');
            return;
        }
        // Add pane-folders-container class so the existing CSS works
        container.classList.add('pane-folders-container');
    }

    console.log('Container found, switching mode, isMainDesktop:', isMainDesktop);

    // Issue-specific view transition effects
    if (paneWindow) {
        let animationName = '';
        let duration = 0.3;

        switch(currentIssueNumber) {
            case 1: // Black Box - Sharp cut
                animationName = 'issue1ViewTransition';
                duration = 0.2;
                break;
            case 2: // White Box - Gentle fade
                animationName = 'issue2ViewTransition';
                duration = 0.5;
                break;
            case 3: // Pop Art - Snap/pop
                animationName = 'issue3ViewTransition';
                duration = 0.15;
                break;
            case 4: // McLuhan - Glitch
                animationName = 'issue4ViewTransition';
                duration = 0.25;
                break;
            case 5: // Minimalism - Precise slide
                animationName = 'issue5ViewTransition';
                duration = 0.4;
                break;
            case 6: // Performance - Dramatic curtain
                animationName = 'issue6ViewTransition';
                duration = 0.5;
                break;
            case 7: // British - Refined
                animationName = 'issue7ViewTransition';
                duration = 0.45;
                break;
            case 8: // Fluxus - Chaotic
                animationName = 'issue8ViewTransition';
                duration = 0.35;
                break;
            case 9: // Psychedelic - INTENSE SHAKE (ORIGINAL)
                animationName = 'paneShake';
                duration = 0.4;
                break;
            case 10: // Japanese - Zen slide
                animationName = 'issue10ViewTransition';
                duration = 0.6;
                break;
            default:
                animationName = 'issue2ViewTransition'; // Gentle default
                duration = 0.3;
        }

        paneWindow.style.animation = `${animationName} ${duration}s cubic-bezier(0.68, -0.55, 0.265, 1.55)`;
        setTimeout(() => {
            paneWindow.style.animation = '';
        }, duration * 1000);
    }

    // Remove all mode classes and set base class
    // For desktop, keep folders-container class; for issues, use pane-folders-container
    if (isMainDesktop) {
        container.className = 'folders-container pane-folders-container';
    } else {
        container.className = 'pane-folders-container';
    }
    container.classList.add(`mode-${mode}`);

    // Store original HTML before any reorganization (only once)
    if (!container.dataset.originalHtml) {
        container.dataset.originalHtml = container.innerHTML;
    }

    // Reorganize based on mode
    if (mode === 'icons') {
        // Restore original layout
        if (container.dataset.originalHtml) {
            container.innerHTML = container.dataset.originalHtml;
            // Re-attach event listeners to restored items
            reattachItemEventListeners(container);
        }
    } else if (mode === 'list') {
        reorganizeAsList(container);
    } else if (mode === 'columns') {
        reorganizeAsColumns(container);
    } else if (mode === 'gallery') {
        reorganizeAsGallery(container);
    }

    console.log('Mode switch complete');
}

function updateViewIcon(mode) {
    const viewIcon = document.querySelector('.view-icon svg');
    if (!viewIcon) return;

    const icons = {
        icons: '<rect x="1" y="1" width="5" height="5" fill="currentColor"/><rect x="10" y="1" width="5" height="5" fill="currentColor"/><rect x="1" y="10" width="5" height="5" fill="currentColor"/><rect x="10" y="10" width="5" height="5" fill="currentColor"/>',
        list: '<rect x="1" y="2" width="14" height="2" fill="currentColor"/><rect x="1" y="7" width="14" height="2" fill="currentColor"/><rect x="1" y="12" width="14" height="2" fill="currentColor"/>',
        columns: '<rect x="1" y="1" width="4" height="14" fill="currentColor"/><rect x="6" y="1" width="4" height="14" fill="currentColor"/><rect x="11" y="1" width="4" height="14" fill="currentColor"/>',
        gallery: '<rect x="2" y="2" width="12" height="12" fill="currentColor"/><rect x="1" y="1" width="14" height="14" stroke="currentColor" fill="none"/>'
    };

    viewIcon.innerHTML = icons[mode] || icons.icons;
}

function reorganizeAsIcons(container) {
    console.log('reorganizeAsIcons called - restoring original free-form layout');
    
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
    
    // Restore images on all icons
    const items = container.querySelectorAll('.folder-item');
    items.forEach((item, i) => {
        const icon = item.querySelector('.folder-icon');
        if (icon && currentIssueItems[i]) {
            const itemData = currentIssueItems[i];
            const imageUrl = itemData.imageUrl;
            const baseSize = itemData.size || 100;
            const aspectRatio = itemData.aspectRatio || 1;
            // Apply responsive scaling
            const iconWidth = baseSize * scaleFactor;
            const iconHeight = iconWidth * aspectRatio;
            
            // Reset to scaled size with aspect ratio
            icon.style.width = iconWidth + 'px';
            icon.style.height = iconHeight + 'px';
            icon.style.minWidth = iconWidth + 'px';
            icon.style.minHeight = iconHeight + 'px';
            icon.style.backgroundImage = `url('${imageUrl}')`;
            icon.style.backgroundSize = 'cover';
            icon.style.backgroundPosition = 'center';
            icon.style.backgroundColor = '#ccc';
            icon.style.flex = 'none';
            
            // Update label position and font sizes
            const label = item.querySelector('.folder-label');
            if (label) {
                label.style.top = `${iconHeight + 12}px`;
                const baseFontSize = scaleFactor;
                const numberSpan = label.querySelector('.folder-number');
                const titleSpan = label.querySelector('.folder-title');
                const subtitleSpan = label.querySelector('.folder-subtitle');
                if (numberSpan) numberSpan.style.fontSize = `${0.65 * baseFontSize}rem`;
                if (titleSpan) titleSpan.style.fontSize = `${0.8 * baseFontSize}rem`;
                if (subtitleSpan) subtitleSpan.style.fontSize = `${0.65 * baseFontSize}rem`;
            }
        }
    });
    console.log('Icons mode - images restored for', items.length, 'items');
}

// Reattach event listeners to folder items (for drag, select, etc.)
function reattachItemEventListeners(container) {
    const items = container.querySelectorAll('.folder-item');
    
    items.forEach(item => {
        // Issue-specific hover effects are now handled by CSS classes
        // (issue-1-hover through issue-10-hover)
        // Additional dynamic effects for Fluxus and Psychedelic issues
        item.addEventListener('mouseenter', (e) => {
            // Add random hue rotation for Fluxus (Issue 8)
            if (currentIssueNumber === 8) {
                item.style.setProperty('--random-hue', `${Math.random() * 360}deg`);
            }
            // Add cycling hue rotation for Psychedelic (Issue 9)
            if (currentIssueNumber === 9) {
                let hue = 0;
                const interval = setInterval(() => {
                    item.style.setProperty('--psychedelic-hue', `${hue}deg`);
                    hue = (hue + 10) % 360;
                }, 50);
                item.dataset.hueInterval = interval;
            }
        });

        item.addEventListener('mouseleave', (e) => {
            // Clear any intervals
            if (item.dataset.hueInterval) {
                clearInterval(parseInt(item.dataset.hueInterval));
                delete item.dataset.hueInterval;
            }
        });

        // Touch handlers for mobile with long-press drag support
        let explodeTouchMoved = false;
        let itemLongPressTimer = null;
        let itemTouchStartX, itemTouchStartY, itemTouchStartLeft, itemTouchStartTop;
        let itemIsBeingDragged = false;

        item.addEventListener('touchstart', (e) => {
            explodeTouchMoved = false;
            itemIsBeingDragged = false;
            const touch = e.touches[0];
            itemTouchStartX = touch.clientX;
            itemTouchStartY = touch.clientY;
            itemTouchStartLeft = item.offsetLeft;
            itemTouchStartTop = item.offsetTop;

            // If already in drag mode, can drag immediately
            if (isGlobalDragMode) {
                itemIsBeingDragged = true;
                item.classList.add('dragging');
                // Bring item to top when starting drag
                maxZIndex += 10;
                item.style.zIndex = maxZIndex;
            } else {
                // Start long press timer to enter global drag mode
                itemLongPressTimer = setTimeout(() => {
                    enterGlobalDragMode();
                    // Bring item to top when entering drag mode
                    maxZIndex += 10;
                    item.style.zIndex = maxZIndex;
                }, GLOBAL_LONG_PRESS_DURATION);
            }
        }, { passive: true });

        item.addEventListener('touchmove', (e) => {
            const touch = e.touches[0];
            const dx = touch.clientX - itemTouchStartX;
            const dy = touch.clientY - itemTouchStartY;

            // If moved before long press, cancel it
            if (!isGlobalDragMode && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) {
                clearTimeout(itemLongPressTimer);
                explodeTouchMoved = true;
            }

            // If in drag mode and dragging this item, move it
            if (isGlobalDragMode && itemIsBeingDragged) {
                e.preventDefault();
                item.style.left = (itemTouchStartLeft + dx) + 'px';
                item.style.top = (itemTouchStartTop + dy) + 'px';
            }
        }, { passive: false });

        item.addEventListener('touchend', (e) => {
            clearTimeout(itemLongPressTimer);

            if (itemIsBeingDragged) {
                itemIsBeingDragged = false;
                item.classList.remove('dragging');
                return;
            }

            // If in drag mode but not dragging, do nothing (stay in drag mode)
            if (isGlobalDragMode) return;

            if (explodeTouchMoved) return; // Was a scroll, not a tap

            e.preventDefault();
            e.stopPropagation();

            const itemNumber = parseInt(item.dataset.number);
            const key = `${currentIssueNumber}-${itemNumber}`;

            item.classList.add('selected');
            if (itemFiles[key]) {
                setTimeout(() => {
                    openAllFilePanes(itemNumber);
                }, 100);
            }
        });

        item.addEventListener('touchcancel', () => {
            clearTimeout(itemLongPressTimer);
            itemIsBeingDragged = false;
            item.classList.remove('dragging');
        });

        // Click handler - mobile: single tap opens, desktop: click selects
        item.addEventListener('click', (e) => {
            e.stopPropagation();

            // If in drag mode, don't open
            if (isGlobalDragMode) return;

            const itemNumber = parseInt(item.dataset.number);

            // FLASH EFFECT on click - Issue-specific animation
            item.style.animation = `issue${currentIssueNumber}ClickFlash 0.3s ease-out`;
            setTimeout(() => {
                item.style.animation = '';
            }, 300);

            if (isMobile() || isTouchDevice) {
                // On mobile: single tap opens directly (if has files)
                const key = `${currentIssueNumber}-${itemNumber}`;
                item.classList.add('selected');
                if (itemFiles[key]) {
                    setTimeout(() => {
                        openAllFilePanes(itemNumber);
                    }, 150);
                }
            } else {
                selectPaneFolder(itemNumber);
            }
        });

        // Double-click to open files (desktop only)
        item.addEventListener('dblclick', (e) => {
            e.stopPropagation();
            if (isMobile() || isTouchDevice) return;

            const itemNumber = parseInt(item.dataset.number);

            // Check if this item has files
            const key = `${currentIssueNumber}-${itemNumber}`;
            if (itemFiles[key]) {
                // Open ALL file panes at once
                openAllFilePanes(itemNumber);
            }
        });

        // Drag functionality - disabled on mobile
        let isDragging = false;
        let dragStarted = false;
        let startX, startY, startLeft, startTop;
        const DRAG_THRESHOLD = 5; // pixels to move before starting drag

        item.addEventListener('mousedown', (e) => {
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
            startLeft = item.offsetLeft;
            startTop = item.offsetTop;
            isDragging = true;

            // Bring item to top immediately on click
            maxZIndex += 10;
            item.style.zIndex = maxZIndex;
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
                item.classList.add('dragging');
                // CRAZY EFFECT: Make nearby folders "scared" and run away
                makeNearbyFoldersScared(item);
            }

            item.style.left = (startLeft + dx) + 'px';
            item.style.top = (startTop + dy) + 'px';

            // Update scared folders as we move
            makeNearbyFoldersScared(item);
        });

        document.addEventListener('mouseup', () => {
            if (isDragging) {
                isDragging = false;
                dragStarted = false;
                item.classList.remove('dragging');

                // Remove scared effect from all folders
                container.querySelectorAll('.folder-item').forEach(f => {
                    f.classList.remove('nearby-dragging');
                    f.style.setProperty('--scare-x', '0px');
                    f.style.setProperty('--scare-y', '0px');
                    f.style.setProperty('--scare-rotate', '0deg');
                });
            }
        });
    });
}

// CRAZY EFFECT: Make folders "run away" when dragging nearby
function makeNearbyFoldersScared(draggedItem) {
    const container = document.getElementById('paneFoldersContainer');
    if (!container) return;
    
    const draggedRect = draggedItem.getBoundingClientRect();
    const draggedCenterX = draggedRect.left + draggedRect.width / 2;
    const draggedCenterY = draggedRect.top + draggedRect.height / 2;
    
    const scareRadius = 200; // Pixels radius to scare folders
    
    container.querySelectorAll('.folder-item').forEach(folder => {
        if (folder === draggedItem) return;
        
        const folderRect = folder.getBoundingClientRect();
        const folderCenterX = folderRect.left + folderRect.width / 2;
        const folderCenterY = folderRect.top + folderRect.height / 2;
        
        const distance = Math.sqrt(
            Math.pow(folderCenterX - draggedCenterX, 2) + 
            Math.pow(folderCenterY - draggedCenterY, 2)
        );
        
        if (distance < scareRadius) {
            // Calculate direction to run away
            const angle = Math.atan2(folderCenterY - draggedCenterY, folderCenterX - draggedCenterX);
            const pushDistance = (scareRadius - distance) / 3;
            
            const scareX = Math.cos(angle) * pushDistance;
            const scareY = Math.sin(angle) * pushDistance;
            const scareRotate = (Math.random() - 0.5) * 10;
            
            folder.style.setProperty('--scare-x', `${scareX}px`);
            folder.style.setProperty('--scare-y', `${scareY}px`);
            folder.style.setProperty('--scare-rotate', `${scareRotate}deg`);
            folder.classList.add('nearby-dragging');
        } else {
            folder.classList.remove('nearby-dragging');
            folder.style.setProperty('--scare-x', '0px');
            folder.style.setProperty('--scare-y', '0px');
            folder.style.setProperty('--scare-rotate', '0deg');
        }
    });
}

function reorganizeAsList(container) {
    console.log('reorganizeAsList called');

    // Check if we're on main desktop - use DOM check (paneFoldersContainer only exists in issues)
    const isMainDesktop = !document.getElementById('paneFoldersContainer');

    // For main desktop, build list from global items array
    if (isMainDesktop) {
        container.innerHTML = '';
        container.style.cssText = `
            display: flex;
            flex-direction: column;
            gap: 4px;
            padding: 20px 40px;
            overflow-y: auto;
        `;

        // Add list header
        const header = document.createElement('div');
        header.className = 'list-header';
        header.innerHTML = `
            <div class="list-header-icon"></div>
            <div class="list-header-name">Name</div>
        `;
        container.appendChild(header);

        // Use global items array (filter to issues 1-10)
        const issueItems = items.filter(item => typeof item.number === 'number' && item.number >= 1 && item.number <= 10);
        console.log('Building list from global items array, count:', issueItems.length);

        issueItems.forEach((itemData, i) => {
            const listItem = document.createElement('div');
            listItem.className = 'folder-item';
            listItem.dataset.number = itemData.number;
            listItem.dataset.issue = itemData.number;
            listItem.style.cssText = `
                position: relative !important;
                left: auto !important;
                top: auto !important;
                display: flex !important;
                align-items: center;
                gap: 16px;
                padding: 10px 16px;
                border-radius: 8px;
                background: rgba(0, 0, 0, 0.05);
                border: 1px solid rgba(0, 0, 0, 0.1);
                cursor: pointer;
            `;
            listItem.style.animationDelay = `${i * 0.04}s`;

            // Create icon
            const icon = document.createElement('div');
            icon.className = 'folder-icon';
            icon.style.cssText = `
                width: 50px;
                height: 50px;
                min-width: 50px;
                min-height: 50px;
                background-image: url('${itemData.imageUrl}');
                background-size: cover;
                background-position: center;
                background-color: #666;
                border-radius: 6px;
                flex: 0 0 auto;
            `;

            // Create label
            const label = document.createElement('div');
            label.className = 'folder-label';
            label.style.cssText = `
                position: relative !important;
                top: auto !important;
                left: auto !important;
                transform: none !important;
                flex: 1;
                max-width: none;
                white-space: normal;
                text-align: left;
                background: none;
                padding: 0;
                color: rgba(0, 0, 0, 0.8);
            `;
            label.innerHTML = `
                <span class="folder-number" style="font-size: 0.7rem; display: block; opacity: 0.6;">ISSUE ${itemData.number}</span>
                <span class="folder-title" style="font-size: 0.9rem;">${itemData.title}</span>
                ${itemData.subtitle ? `<span class="folder-subtitle" style="font-size: 0.75rem; opacity: 0.7;">${itemData.subtitle}</span>` : ''}
            `;

            listItem.appendChild(icon);
            listItem.appendChild(label);

            // Hover effect
            listItem.addEventListener('mouseover', () => {
                listItem.style.background = 'rgba(0, 0, 0, 0.08)';
            });
            listItem.addEventListener('mouseout', () => {
                listItem.style.background = 'rgba(0, 0, 0, 0.05)';
            });

            // Click to open issue
            listItem.addEventListener('click', () => {
                openIssue(itemData.number);
            });

            container.appendChild(listItem);
        });

        console.log('Desktop list reorganization complete');
        return;
    }

    // For issues, build list from currentIssueItems array
    console.log('Building list from currentIssueItems, count:', currentIssueItems.length);

    // Clear container
    container.innerHTML = '';

    // Set container style for list layout
    container.style.cssText = `
        display: flex;
        flex-direction: column;
        gap: 4px;
        padding: 20px 40px;
        overflow-y: auto;
    `;

    // Add list header
    const header = document.createElement('div');
    header.className = 'list-header';
    header.innerHTML = `
        <div class="list-header-icon"></div>
        <div class="list-header-name">Name</div>
    `;
    container.appendChild(header);

    // Build items from currentIssueItems array
    currentIssueItems.forEach((itemData, i) => {
        const listItem = document.createElement('div');
        listItem.className = 'folder-item';
        listItem.dataset.number = itemData.number;
        listItem.style.animationDelay = `${i * 0.04}s`;
        listItem.style.cssText = `
            position: relative !important;
            left: auto !important;
            top: auto !important;
            display: flex !important;
            align-items: center;
            gap: 16px;
            padding: 10px 16px;
            border-radius: 8px;
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid rgba(255, 255, 255, 0.1);
            cursor: pointer;
        `;

        // Create icon with scaled size
        const icon = document.createElement('div');
        icon.className = 'folder-icon';
        const baseSize = itemData.size || 100;
        const aspectRatio = itemData.aspectRatio || 1;
        const scaledSize = Math.max(baseSize * 0.25, 20);
        const scaledWidth = scaledSize;
        const scaledHeight = scaledSize * aspectRatio;
        const imageUrl = itemData.imageUrl;

        icon.style.cssText = `
            width: ${scaledWidth}px;
            height: ${scaledHeight}px;
            min-width: ${scaledWidth}px;
            min-height: ${scaledHeight}px;
            background-image: url('${imageUrl}');
            background-size: cover;
            background-position: center;
            background-color: #666;
            flex: 0 0 auto;
            border-radius: 4px;
        `;
        listItem.appendChild(icon);

        // Create label with title
        const label = document.createElement('div');
        label.className = 'folder-label';
        label.style.cssText = `
            position: relative !important;
            left: auto !important;
            top: auto !important;
            transform: none !important;
            flex: 1;
            max-width: none;
            white-space: normal;
            text-align: left;
            background: none;
            padding: 0;
        `;
        label.innerHTML = `
            <span class="folder-number" style="font-size: 0.65rem; display: block; opacity: 0.6;">ITEM ${itemData.number}</span>
            <span class="folder-title" style="font-size: 0.85rem;">${itemData.title.replace(/<br>/g, ' ')}</span>
            ${itemData.subtitle ? `<span class="folder-subtitle" style="font-size: 0.7rem; opacity: 0.7;">${itemData.subtitle}</span>` : ''}
        `;
        listItem.appendChild(label);

        // Click handler - select item, on mobile opens directly
        listItem.addEventListener('click', (e) => {
            e.stopPropagation();
            const itemNumber = parseInt(listItem.dataset.number);

            // FLASH EFFECT on click
            listItem.style.animation = `issue${currentIssueNumber}ClickFlash 0.3s ease-out`;
            setTimeout(() => {
                listItem.style.animation = '';
            }, 300);

            if (isMobile() || isTouchDevice) {
                // On mobile: single tap opens directly (if has files)
                const key = `${currentIssueNumber}-${itemNumber}`;
                listItem.classList.add('selected');
                if (itemFiles[key]) {
                    setTimeout(() => {
                        openAllFilePanes(itemNumber);
                    }, 150);
                }
            } else {
                selectPaneFolder(itemNumber);
            }
        });

        // Double-click to open files (desktop only)
        listItem.addEventListener('dblclick', (e) => {
            e.stopPropagation();
            if (isMobile() || isTouchDevice) return;

            const itemNumber = parseInt(listItem.dataset.number);
            const key = `${currentIssueNumber}-${itemNumber}`;
            if (itemFiles[key]) {
                openAllFilePanes(itemNumber);
            }
        });

        container.appendChild(listItem);
    });
    console.log('List reorganization complete');
}

function reorganizeAsColumns(container) {
    console.log('reorganizeAsColumns called');

    // Check if we're on main desktop - use DOM check (paneFoldersContainer only exists in issues)
    const isMainDesktop = !document.getElementById('paneFoldersContainer');

    // For main desktop, create a proper 3-column finder-style layout using global items array
    if (isMainDesktop) {
        container.innerHTML = '';
        container.style.cssText = `
            display: flex;
            flex-direction: row;
            gap: 0;
            height: 100%;
            overflow-x: auto;
        `;

        // Column 1: All Issues (categories)
        const issuesColumn = document.createElement('div');
        issuesColumn.className = 'column-panel';
        issuesColumn.style.cssText = `
            min-width: 280px;
            border-right: 1px solid rgba(0, 0, 0, 0.1);
            display: flex;
            flex-direction: column;
            padding: 12px;
            overflow-y: auto;
        `;

        const issuesHeader = document.createElement('div');
        issuesHeader.style.cssText = `
            font-size: 0.7rem;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.1em;
            color: rgba(0, 0, 0, 0.5);
            padding: 8px 0;
            margin-bottom: 8px;
            border-bottom: 1px solid rgba(0, 0, 0, 0.1);
        `;
        issuesHeader.textContent = 'ISSUES';
        issuesColumn.appendChild(issuesHeader);

        // Use global items array to build issues list (filter only issues 1-10)
        const issueItems = items.filter(item => typeof item.number === 'number' && item.number >= 1 && item.number <= 10);
        console.log('Building columns from global items array, issue count:', issueItems.length);

        // Add each issue as a row item
        issueItems.forEach((itemData, i) => {
            const issueItem = document.createElement('div');
            issueItem.className = 'folder-item';
            issueItem.dataset.number = itemData.number;
            issueItem.dataset.issue = itemData.number;
            issueItem.style.cssText = `
                position: relative !important;
                left: auto !important;
                top: auto !important;
                display: flex !important;
                flex-direction: row;
                align-items: center;
                gap: 12px;
                padding: 8px;
                margin-bottom: 2px;
                border-radius: 4px;
                cursor: pointer;
                transition: all 0.3s ease;
                color: rgba(0, 0, 0, 0.8);
            `;
            issueItem.style.animationDelay = `${i * 0.04}s`;

            // Create folder icon
            const icon = document.createElement('div');
            icon.className = 'folder-icon';
            icon.style.cssText = `
                width: 32px;
                height: 32px;
                min-width: 32px;
                min-height: 32px;
                background-image: url('${itemData.imageUrl}');
                background-size: cover;
                background-position: center;
                background-color: #666;
                border-radius: 4px;
                flex: 0 0 auto;
            `;

            // Create label
            const label = document.createElement('div');
            label.className = 'folder-label';
            label.style.cssText = `
                position: relative !important;
                top: auto !important;
                left: auto !important;
                transform: none !important;
                text-align: left;
                flex: 1;
                color: rgba(0, 0, 0, 0.8);
            `;
            label.innerHTML = `
                <span class="folder-number" style="font-size: 0.7rem; display: block; opacity: 0.6;">ISSUE ${itemData.number}</span>
                <span class="folder-title" style="font-size: 0.85rem;">${itemData.title}</span>
            `;

            issueItem.appendChild(icon);
            issueItem.appendChild(label);

            // Add hover effect
            issueItem.addEventListener('mouseover', () => {
                issueItem.style.background = 'rgba(0, 0, 0, 0.05)';
            });
            issueItem.addEventListener('mouseout', () => {
                issueItem.style.background = 'transparent';
            });

            // Add click to open issue
            issueItem.addEventListener('click', () => {
                openIssue(itemData.number);
            });

            issuesColumn.appendChild(issueItem);
        });

        // Column 2: Items placeholder
        const itemsColumn = document.createElement('div');
        itemsColumn.className = 'column-panel';
        itemsColumn.style.cssText = `
            min-width: 280px;
            border-right: 1px solid rgba(0, 0, 0, 0.1);
            display: flex;
            flex-direction: column;
            padding: 12px;
            overflow-y: auto;
        `;

        const itemsHeader = document.createElement('div');
        itemsHeader.style.cssText = `
            font-size: 0.7rem;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.1em;
            color: rgba(0, 0, 0, 0.5);
            padding: 8px 0;
            margin-bottom: 8px;
            border-bottom: 1px solid rgba(0, 0, 0, 0.1);
        `;
        itemsHeader.textContent = 'ITEMS';
        itemsColumn.appendChild(itemsHeader);

        const itemsPlaceholder = document.createElement('div');
        itemsPlaceholder.style.cssText = `
            padding: 12px;
            font-size: 0.8rem;
            color: rgba(0, 0, 0, 0.4);
            text-align: center;
        `;
        itemsPlaceholder.textContent = 'Select an issue to view items';
        itemsColumn.appendChild(itemsPlaceholder);

        // Column 3: Files placeholder
        const filesColumn = document.createElement('div');
        filesColumn.className = 'column-panel';
        filesColumn.style.cssText = `
            flex: 1;
            min-width: 280px;
            display: flex;
            flex-direction: column;
            padding: 12px;
            overflow-y: auto;
        `;

        const filesHeader = document.createElement('div');
        filesHeader.style.cssText = `
            font-size: 0.7rem;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.1em;
            color: rgba(0, 0, 0, 0.5);
            padding: 8px 0;
            margin-bottom: 8px;
            border-bottom: 1px solid rgba(0, 0, 0, 0.1);
        `;
        filesHeader.textContent = 'FILES';
        filesColumn.appendChild(filesHeader);

        const filesPlaceholder = document.createElement('div');
        filesPlaceholder.style.cssText = `
            padding: 12px;
            font-size: 0.8rem;
            color: rgba(0, 0, 0, 0.4);
            text-align: center;
        `;
        filesPlaceholder.textContent = 'Select an item to view files';
        filesColumn.appendChild(filesPlaceholder);

        // Append all columns
        container.appendChild(issuesColumn);
        container.appendChild(itemsColumn);
        container.appendChild(filesColumn);

        console.log('Desktop columns reorganization complete, issues:', issueItems.length);
        return;
    }

    // Clear container
    container.innerHTML = '';

    // Get current issue number from pane title
    const paneTitle = document.getElementById('paneTitle');
    const issueMatch = paneTitle?.textContent.match(/ISSUE (\d+)/);
    const currentIssue = issueMatch ? parseInt(issueMatch[1]) : null;
    
    // First column: Show all available issues
    const issuesColumn = document.createElement('div');
    issuesColumn.className = 'column-panel';
    
    // Get theme for current issue
    const currentTheme = currentIssue && issueThemes[currentIssue] ? issueThemes[currentIssue] : null;
    const themeColor = currentTheme ? currentTheme.primaryColor : '#FF8C00';
    const themeFadedColor = currentTheme ? currentTheme.hoverGlow.replace(/[\d.]+\)/, '0.6)') : 'rgba(255, 140, 0, 0.6)';
    const themeMoreFadedColor = currentTheme ? currentTheme.hoverGlow.replace(/[\d.]+\)/, '0.7)') : 'rgba(255, 140, 0, 0.7)';

    const issuesHeader = document.createElement('div');
    issuesHeader.style.cssText = `
        font-size: 0.7rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.1em;
        color: ${themeFadedColor};
        padding: 8px 0;
        margin-bottom: 8px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    `;
    issuesHeader.textContent = 'ISSUES';
    issuesColumn.appendChild(issuesHeader);
    
    // Add issue items to first column
    const allIssues = Object.keys(issueContents);
    const themeFaded15 = currentTheme ? currentTheme.hoverGlow.replace(/[\d.]+\)/, '0.15)') : 'rgba(255, 140, 0, 0.15)';
    const themeFaded25 = currentTheme ? currentTheme.hoverGlow.replace(/[\d.]+\)/, '0.25)') : 'rgba(255, 140, 0, 0.25)';

    allIssues.forEach(issueNum => {
        const issueItem = document.createElement('div');
        issueItem.className = 'column-issue-item';
        issueItem.dataset.issueNum = issueNum;
        const isSelected = issueNum == currentIssue;
        issueItem.style.cssText = `
            padding: 8px 12px;
            margin-bottom: 2px;
            border-radius: 4px;
            cursor: pointer;
            transition: all 0.2s ease;
            font-size: 0.8rem;
            background: ${isSelected ? themeFaded25 : 'transparent'};
            color: ${isSelected ? themeColor : 'inherit'};
            font-weight: ${isSelected ? '600' : '400'};
        `;
        issueItem.textContent = `Issue ${issueNum}`;

        // Hover effects
        issueItem.addEventListener('mouseover', () => {
            if (issueNum != currentIssue) {
                issueItem.style.background = themeFaded15;
            }
        });
        issueItem.addEventListener('mouseout', () => {
            if (issueNum != currentIssue) {
                issueItem.style.background = 'transparent';
            }
        });

        // Click to navigate to different issue
        issueItem.addEventListener('click', () => {
            if (issueNum != currentIssue) {
                // Navigate to the clicked issue
                openIssue(parseInt(issueNum));
            }
        });

        issuesColumn.appendChild(issueItem);
    });
    
    // Second column: Show current issue items
    const itemsColumn = document.createElement('div');
    itemsColumn.className = 'column-panel';
    
    const itemsHeader = document.createElement('div');
    itemsHeader.style.cssText = `
        font-size: 0.7rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.1em;
        color: ${themeFadedColor};
        padding: 8px 0;
        margin-bottom: 8px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    `;
    itemsHeader.textContent = 'ITEMS';
    itemsColumn.appendChild(itemsHeader);
    
    // Add current issue items to second column - build from currentIssueItems array
    console.log('Building items column from currentIssueItems, count:', currentIssueItems.length);
    currentIssueItems.forEach((itemData, i) => {
        const itemEl = document.createElement('div');
        itemEl.className = 'folder-item';
        itemEl.dataset.number = itemData.number;
        itemEl.style.cssText = `
            position: relative !important;
            left: auto !important;
            top: auto !important;
            display: flex !important;
            align-items: center;
            gap: 12px;
            padding: 8px;
            margin: 0 !important;
            margin-bottom: 2px;
            border-radius: 4px;
            cursor: pointer;
            transition: all 0.3s ease;
        `;

        // Create the icon - scale based on item size
        const icon = document.createElement('div');
        icon.className = 'folder-icon';
        const baseSize = itemData?.size || 100;
        const aspectRatio = itemData?.aspectRatio || 1;
        const scaledSize = Math.max(baseSize * 0.2, 18);
        const scaledWidth = scaledSize;
        const scaledHeight = scaledSize * aspectRatio;
        const imageUrl = itemData.imageUrl;

        icon.style.cssText = `
            width: ${scaledWidth}px;
            height: ${scaledHeight}px;
            min-width: ${scaledWidth}px;
            min-height: ${scaledHeight}px;
            background-image: url('${imageUrl}');
            background-size: cover;
            background-position: center;
            background-color: #666;
            border-radius: 2px;
            flex: 0 0 auto;
        `;

        itemEl.appendChild(icon);

        // Add item text
        const textWrapper = document.createElement('div');
        textWrapper.style.cssText = `
            flex: 1;
            display: flex;
            flex-direction: column;
            gap: 2px;
        `;
        textWrapper.innerHTML = `
            <div class="folder-label" style="font-size: 0.5rem; opacity: 0.7; font-weight: 700;">ITEM ${itemData.number}</div>
            <div class="folder-label" style="font-size: 9px; font-weight: 600;">${itemData.title.replace(/<br>/g, ' ')}</div>
        `;
        itemEl.appendChild(textWrapper);

        itemsColumn.appendChild(itemEl);
    });
    
    // Third column: Show files for selected item
    const filesColumn = document.createElement('div');
    filesColumn.className = 'column-panel';
    
    const filesHeader = document.createElement('div');
    filesHeader.style.cssText = `
        font-size: 0.7rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.1em;
        color: ${themeFadedColor};
        padding: 8px 0;
        margin-bottom: 8px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    `;
    filesHeader.textContent = 'FILES';
    filesColumn.appendChild(filesHeader);
    
    // Add click handler to items to show their files
    const itemRows = itemsColumn.querySelectorAll('.folder-item');
    let selectedItemNum = null;

    // Get theme color variables for file display
    const fileFaded08 = currentTheme ? currentTheme.hoverGlow.replace(/[\d.]+\)/, '0.08)') : 'rgba(255, 140, 0, 0.08)';
    const fileFaded10 = currentTheme ? currentTheme.hoverGlow.replace(/[\d.]+\)/, '0.1)') : 'rgba(255, 140, 0, 0.1)';
    const fileFaded12 = currentTheme ? currentTheme.hoverGlow.replace(/[\d.]+\)/, '0.12)') : 'rgba(255, 140, 0, 0.12)';
    const fileFaded15 = currentTheme ? currentTheme.hoverGlow.replace(/[\d.]+\)/, '0.15)') : 'rgba(255, 140, 0, 0.15)';
    const fileFaded20 = currentTheme ? currentTheme.hoverGlow.replace(/[\d.]+\)/, '0.2)') : 'rgba(255, 140, 0, 0.2)';
    const fileFaded30 = currentTheme ? currentTheme.hoverGlow.replace(/[\d.]+\)/, '0.3)') : 'rgba(255, 140, 0, 0.3)';
    const fileFaded40 = currentTheme ? currentTheme.hoverGlow.replace(/[\d.]+\)/, '0.4)') : 'rgba(255, 140, 0, 0.4)';
    const fileFaded60 = currentTheme ? currentTheme.hoverGlow.replace(/[\d.]+\)/, '0.6)') : 'rgba(255, 140, 0, 0.6)';
    const fileFaded70 = currentTheme ? currentTheme.hoverGlow.replace(/[\d.]+\)/, '0.7)') : 'rgba(255, 140, 0, 0.7)';
    const fileFaded85 = currentTheme ? currentTheme.hoverGlow.replace(/[\d.]+\)/, '0.85)') : 'rgba(255, 140, 0, 0.85)';

    itemRows.forEach((row, idx) => {
        row.addEventListener('click', (e) => {
            // Remove selection from all items in this column
            itemRows.forEach(r => {
                r.style.background = 'transparent';
                r.style.border = 'none';
                r.style.boxShadow = 'none';
                r.style.borderRadius = 'auto';
                r.classList.remove('selected');
            });

            // Apply selection style to clicked item
            row.style.background = fileFaded15;
            row.style.border = `2px solid ${fileFaded60}`;
            row.style.boxShadow = `0 0 12px ${fileFaded40}, inset 0 0 8px ${fileFaded10}`;
            row.style.borderRadius = '6px';
            row.classList.add('selected');

            // On mobile: single tap opens directly (if has files)
            const itemNum = currentIssueItems[idx]?.number;
            if (isMobile() || isTouchDevice) {
                const key = `${currentIssueNumber}-${itemNum}`;
                if (itemFiles[key]) {
                    setTimeout(() => {
                        openAllFilePanes(itemNum);
                    }, 150);
                }
            }

            // Clear previous files
            while (filesColumn.children.length > 1) {
                filesColumn.removeChild(filesColumn.lastChild);
            }

            selectedItemNum = itemNum;

            // Check if this item has files
            const key = `${currentIssueNumber}-${itemNum}`;
            const files = itemFiles[key];

            if (files && files.length > 0) {
                files.forEach(file => {
                    const fileRow = document.createElement('div');
                    fileRow.style.cssText = `
                        position: relative;
                        display: flex;
                        align-items: center;
                        gap: 12px;
                        padding: 10px 12px;
                        margin: 0 !important;
                        margin-bottom: 6px;
                        border-radius: 6px;
                        cursor: pointer;
                        transition: all 0.3s ease;
                        border: 1px solid ${fileFaded30};
                        background: ${fileFaded08};
                    `;

                    const fileIcon = document.createElement('span');
                    fileIcon.style.cssText = `
                        font-size: 1.1rem;
                        min-width: 24px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                    `;
                    fileIcon.textContent = file.type === 'image' ? '🖼' : '📄';

                    const fileName = document.createElement('span');
                    fileName.style.cssText = `
                        font-size: 0.75rem;
                        color: ${fileFaded85};
                        font-weight: 600;
                        flex: 1;
                        letter-spacing: 0.05em;
                    `;
                    fileName.textContent = file.name;

                    fileRow.appendChild(fileIcon);
                    fileRow.appendChild(fileName);

                    // Click handler - mobile: single tap opens, desktop: click selects
                    fileRow.addEventListener('click', (e) => {
                        e.stopPropagation();
                        filesColumn.querySelectorAll('[data-file-id]').forEach(el => {
                            el.style.background = fileFaded08;
                            el.style.border = `1px solid ${fileFaded30}`;
                        });
                        fileRow.style.background = fileFaded20;
                        fileRow.style.border = `1px solid ${fileFaded70}`;

                        // On mobile: single tap opens directly
                        if (isMobile() || isTouchDevice) {
                            setTimeout(() => {
                                openFileWithSize(itemNum, file.id, file.size);
                            }, 150);
                        }
                    });

                    // Double click to open (desktop only)
                    fileRow.addEventListener('dblclick', (e) => {
                        e.stopPropagation();
                        if (isMobile() || isTouchDevice) return;
                        openFileWithSize(itemNum, file.id, file.size);
                    });

                    // Hover effect
                    fileRow.addEventListener('mouseover', () => {
                        if (!fileRow.style.background.includes('0.2')) {
                            fileRow.style.background = fileFaded12;
                            fileRow.style.filter = `drop-shadow(0 0 8px ${fileFaded30})`;
                        }
                    });

                    fileRow.addEventListener('mouseout', () => {
                        if (!fileRow.style.background.includes('0.2')) {
                            fileRow.style.background = fileFaded08;
                            fileRow.style.filter = 'none';
                        }
                    });

                    fileRow.setAttribute('data-file-id', file.id);
                    filesColumn.appendChild(fileRow);
                });
            } else {
                const emptyFile = document.createElement('div');
                emptyFile.style.cssText = `
                    padding: 12px;
                    font-size: 0.8rem;
                    color: rgba(255, 255, 255, 0.4);
                    text-align: center;
                `;
                emptyFile.textContent = 'No files in this item';
                filesColumn.appendChild(emptyFile);
            }
        });

        // Double-click to open all files (desktop only)
        row.addEventListener('dblclick', (e) => {
            e.stopPropagation();
            if (isMobile() || isTouchDevice) return;

            const itemNum = currentIssueItems[idx]?.number;
            const key = `${currentIssueNumber}-${itemNum}`;
            if (itemFiles[key]) {
                openAllFilePanes(itemNum);
            }
        });
    });
    
    const emptyFile = document.createElement('div');
    emptyFile.style.cssText = `
        padding: 12px;
        font-size: 0.8rem;
        color: rgba(255, 255, 255, 0.4);
        text-align: center;
    `;
    emptyFile.textContent = 'Select an item to view files';
    filesColumn.appendChild(emptyFile);
    
    // Append all columns
    container.appendChild(issuesColumn);
    container.appendChild(itemsColumn);
    container.appendChild(filesColumn);
    
    console.log('Columns reorganization complete');
}

function reorganizeAsGallery(container) {
    console.log('reorganizeAsGallery called');

    // Check if we're on main desktop - use DOM check (paneFoldersContainer only exists in issues)
    const isMainDesktop = !document.getElementById('paneFoldersContainer');

    // For main desktop, build gallery from global items array
    if (isMainDesktop) {
        container.innerHTML = '';
        container.style.cssText = `
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
            gap: 8px;
            padding: 20px;
            overflow-y: auto;
        `;

        // Use global items array (filter to issues 1-10)
        const issueItems = items.filter(item => typeof item.number === 'number' && item.number >= 1 && item.number <= 10);
        console.log('Building gallery from global items array, count:', issueItems.length);

        issueItems.forEach((itemData, i) => {
            const galleryItem = document.createElement('div');
            galleryItem.className = 'folder-item';
            galleryItem.dataset.number = itemData.number;
            galleryItem.dataset.issue = itemData.number;
            galleryItem.style.cssText = `
                position: relative !important;
                left: auto !important;
                top: auto !important;
                aspect-ratio: 1;
                border-radius: 8px;
                overflow: hidden;
                background: rgba(0, 0, 0, 0.1);
                border: 2px solid rgba(0, 0, 0, 0.1);
                cursor: pointer;
            `;
            galleryItem.style.animationDelay = `${i * 0.03}s`;

            // Create icon
            const icon = document.createElement('div');
            icon.className = 'folder-icon';
            icon.style.cssText = `
                width: 100%;
                height: 100%;
                min-width: 100%;
                min-height: 100%;
                background-image: url('${itemData.imageUrl}');
                background-size: cover;
                background-position: center;
                background-color: #666;
                border-radius: 0;
            `;

            // Create label
            const label = document.createElement('div');
            label.className = 'folder-label';
            label.style.cssText = `
                position: absolute !important;
                bottom: 0 !important;
                left: 0 !important;
                right: 0 !important;
                top: auto !important;
                transform: none !important;
                background: linear-gradient(transparent, rgba(0, 0, 0, 0.8));
                padding: 20px 8px 8px;
                text-align: center;
                color: white;
            `;
            label.innerHTML = `
                <span class="folder-number" style="font-size: 0.65rem; display: block; opacity: 0.8;">ISSUE ${itemData.number}</span>
                <span class="folder-title" style="font-size: 0.8rem;">${itemData.title}</span>
            `;

            galleryItem.appendChild(icon);
            galleryItem.appendChild(label);

            // Hover effect
            galleryItem.addEventListener('mouseover', () => {
                galleryItem.style.transform = 'scale(1.03)';
                galleryItem.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.3)';
            });
            galleryItem.addEventListener('mouseout', () => {
                galleryItem.style.transform = 'scale(1)';
                galleryItem.style.boxShadow = 'none';
            });

            // Click to open issue
            galleryItem.addEventListener('click', () => {
                openIssue(itemData.number);
            });

            container.appendChild(galleryItem);
        });

        console.log('Desktop gallery reorganization complete');
        return;
    }

    // For issues, use currentIssueItems array
    console.log('Building gallery from currentIssueItems, count:', currentIssueItems.length);
    if (currentIssueItems.length === 0) {
        console.error('No items found for gallery');
        return;
    }

    // Clear container
    container.innerHTML = '';
    
    // Create main content area (for preview + thumbnails)
    const mainContent = document.createElement('div');
    mainContent.className = 'gallery-main-content';
    
    // Create gallery structure
    const preview = document.createElement('div');
    preview.className = 'gallery-preview';
    
    const info = document.createElement('div');
    info.className = 'gallery-info';
    
    const thumbnails = document.createElement('div');
    thumbnails.className = 'gallery-thumbnails';
    
    // Add first item to preview (large display like Finder)
    const previewItem = document.createElement('div');
    previewItem.className = 'gallery-preview-icon-only';
    previewItem.style.cssText = `
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 100%;
    `;
    
    const previewIcon = document.createElement('div');
    const firstImageUrl = currentIssueItems[0]?.imageUrl;
    const firstAspectRatio = currentIssueItems[0]?.aspectRatio || 1;
    
    // Make preview large - calculate size to fit container
    const previewWidth = Math.min(600, window.innerWidth * 0.5);
    const previewHeight = previewWidth * firstAspectRatio;
    
    previewIcon.style.cssText = `
        width: ${previewWidth}px;
        height: ${previewHeight}px;
        max-width: 90%;
        max-height: 90%;
        border-radius: 8px;
        background-size: cover;
        background-position: center;
        background-image: url('${firstImageUrl}');
        background-color: #666;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
    `;
    previewItem.appendChild(previewIcon);
    preview.appendChild(previewItem);
    
    // Add info for first item
    const firstItemData = currentIssueItems[0];
    if (firstItemData) {
        info.innerHTML = `
            <div class="gallery-info-item">
                <div class="gallery-info-title">${firstItemData.title.replace(/<br>/g, ' ')}</div>
                <div class="gallery-info-value" style="opacity: 0.8">${firstItemData.subtitle}</div>
            </div>
            <div class="gallery-info-divider"></div>
            <div class="gallery-info-item">
                <div class="gallery-info-label">Item Number</div>
                <div class="gallery-info-value">${firstItemData.number}</div>
            </div>
            <div class="gallery-info-item">
                <div class="gallery-info-label">Type</div>
                <div class="gallery-info-value">Magazine Item</div>
            </div>
        `;
    }
    
    // Add all items to thumbnails with proportional sizing
    currentIssueItems.forEach((itemData, index) => {
        if (!itemData) return;
        
        // Get image URL from currentIssueItems
        const imageUrl = itemData.imageUrl;
        
        // Calculate proportional size with aspect ratio - different sizes
        const baseSize = itemData.size || 100;
        const aspectRatio = itemData.aspectRatio || 1;
        const scaledSize = Math.max(baseSize / 2.5, 25); // Scale down but keep proportions
        const scaledWidth = scaledSize;
        const scaledHeight = scaledSize * aspectRatio;
        
        // Create thumbnail container
        const thumbContainer = document.createElement('div');
        thumbContainer.className = 'gallery-thumbnail-item';
        thumbContainer.style.cssText = `
            width: ${scaledWidth}px;
            height: ${scaledHeight}px;
            flex-shrink: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            transition: all 0.2s ease;
            border-radius: 6px;
            border: 3px solid transparent;
            padding: 0;
            background: rgba(0, 0, 0, 0.3);
            overflow: hidden;
        `;
        
        if (index === 0) {
            thumbContainer.classList.add('active');
            thumbContainer.style.borderColor = 'rgba(255, 255, 255, 0.4)';
            thumbContainer.style.background = 'rgba(255, 255, 255, 0.15)';
        }
        
        // Create icon with image
        const thumbIcon = document.createElement('div');
        thumbIcon.style.cssText = `
            width: 100%;
            height: 100%;
            border-radius: 3px;
            background-size: cover;
            background-position: center;
            background-image: url('${imageUrl}');
            background-color: #666;
        `;
        thumbContainer.appendChild(thumbIcon);
        
        // Click handler - preview only
        thumbContainer.addEventListener('click', () => {
            // Update preview with image URL and proper sizing
            preview.innerHTML = '';
            
            const newPreviewContainer = document.createElement('div');
            newPreviewContainer.style.cssText = `
                display: flex;
                align-items: center;
                justify-content: center;
                width: 100%;
                height: 100%;
            `;
            
            const newPreviewIcon = document.createElement('div');
            const clickedAspectRatio = itemData.aspectRatio || 1;
            const previewWidth = Math.min(600, window.innerWidth * 0.5);
            const previewHeight = previewWidth * clickedAspectRatio;
            
            newPreviewIcon.style.cssText = `
                width: ${previewWidth}px;
                height: ${previewHeight}px;
                max-width: 90%;
                max-height: 90%;
                border-radius: 8px;
                background-size: cover;
                background-position: center;
                background-image: url('${imageUrl}');
                background-color: #666;
                box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
            `;
            newPreviewContainer.appendChild(newPreviewIcon);
            preview.appendChild(newPreviewContainer);
            
            // Update info
            if (itemData) {
                info.innerHTML = `
                    <div class="gallery-info-item">
                        <div class="gallery-info-title">${itemData.title.replace(/<br>/g, ' ')}</div>
                        <div class="gallery-info-value" style="opacity: 0.8">${itemData.subtitle}</div>
                    </div>
                    <div class="gallery-info-divider"></div>
                    <div class="gallery-info-item">
                        <div class="gallery-info-label">Item Number</div>
                        <div class="gallery-info-value">${itemData.number}</div>
                    </div>
                    <div class="gallery-info-item">
                        <div class="gallery-info-label">Type</div>
                        <div class="gallery-info-value">Magazine Item</div>
                    </div>
                `;
            }
            
            // Update active thumbnail
            thumbnails.querySelectorAll('.gallery-thumbnail-item').forEach(t => {
                t.classList.remove('active');
                t.style.borderColor = 'transparent';
                t.style.background = 'rgba(0, 0, 0, 0.3)';
            });
            thumbContainer.classList.add('active');
            thumbContainer.style.borderColor = 'rgba(255, 255, 255, 0.4)';
            thumbContainer.style.background = 'rgba(255, 255, 255, 0.15)';
        });
        
        // Double-click handler - open item (on mobile, handled via click)
        thumbContainer.addEventListener('dblclick', (e) => {
            e.stopPropagation();
            if (isMobile() || isTouchDevice) return;

            // Check if this item has files
            const key = `${currentIssueNumber}-${itemData.number}`;
            if (itemFiles[key]) {
                openAllFilePanes(itemData.number);
            }
        });

        // Add mobile long-press or second tap to open files
        let tapCount = 0;
        let tapTimer = null;
        thumbContainer.addEventListener('click', () => {
            if (!isMobile() && !isTouchDevice) return;

            tapCount++;
            if (tapCount === 1) {
                // First tap - already handles preview
                tapTimer = setTimeout(() => {
                    tapCount = 0;
                }, 400);
            } else if (tapCount === 2) {
                // Second tap - open files
                clearTimeout(tapTimer);
                tapCount = 0;
                const key = `${currentIssueNumber}-${itemData.number}`;
                if (itemFiles[key]) {
                    openAllFilePanes(itemData.number);
                }
            }
        });
        
        // Hover effect
        thumbContainer.addEventListener('mouseover', () => {
            if (!thumbContainer.classList.contains('active')) {
                thumbContainer.style.borderColor = 'rgba(255, 255, 255, 0.3)';
            }
        });
        
        thumbContainer.addEventListener('mouseout', () => {
            if (!thumbContainer.classList.contains('active')) {
                thumbContainer.style.borderColor = 'transparent';
            }
        });
        
        thumbnails.appendChild(thumbContainer);
    });
    
    // Append all sections
    mainContent.appendChild(preview);
    mainContent.appendChild(thumbnails);
    container.appendChild(mainContent);
    container.appendChild(info);
    
    console.log('Gallery reorganization complete');
}

// Open issue from inline link (for About ASPEN text links)
function openIssueFromLink(event, issueNumber) {
    event.preventDefault();

    // Close any open panels first
    document.querySelectorAll('.file-panel').forEach(panel => {
        panel.remove();
    });
    // Reset cascade position
    cascadeIndex = 0;

    // Open the issue pane
    openIssuePane(issueNumber);
}

