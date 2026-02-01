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
document.addEventListener('click', function (e) {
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

// Manual function removed-no longer needed without dropdown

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

// Dropdown event listeners removed-no longer needed with icon buttons

function switchViewMode(mode) {
    console.log('Switching to mode:', mode);

    // Check if we are in item deep-dive view
    const paneContent = document.getElementById('paneContent');
    if (paneContent && paneContent.classList.contains('item-view-active')) {
        // Exit item view first (which re-renders the issue pane)
        // We set the NEW mode first so openIssuePane renders correctly
        currentViewMode = mode;
        if (window.exitItemView) {
            exitItemView();
            // exitItemView calls openIssuePane, which will render using currentViewMode
            // Update UI buttons below
        }
    }

    currentViewMode = mode;

    // Update view button icon
    updateViewIcon(mode);

    // Update active state on header view buttons
    if (typeof updateHeaderViewButtons === 'function') {
        updateHeaderViewButtons();
    }

    // Check if limits of issue or on main desktop
    const issuePane = document.getElementById('issuePane');
    const isIssuePaneActive = issuePane && issuePane.classList.contains('active');

    // If main desktop (issue pane not active)
    const isMainDesktop = !isIssuePaneActive;

    let container;
    const paneWindow = document.querySelector('.pane-window');

    // If on main desktop, use the foldersContainer
    if (isMainDesktop) {
        container = document.getElementById('foldersContainer');
        if (!container) {
            console.log('No container found');
            return;
        }
        // Add pane-folders-container class so the existing CSS works
        container.classList.add('pane-folders-container');
    } else {
        // In an issue
        container = document.getElementById('paneFoldersContainer');
    }

    console.log('Container found, switching mode, isMainDesktop:', isMainDesktop);

    // Issue-specific view transition effects
    if (paneWindow) {
        let animationName = '';
        let duration = 0.3;

        switch (currentIssueNumber) {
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
    // For desktop in icons mode: use only folders-container (so doc labels show)
    // For desktop in other modes: add pane-folders-container (so CSS rules apply)
    // For issues: always use pane-folders-container
    if (isMainDesktop) {
        if (mode === 'icons') {
            container.className = 'folders-container';
        } else {
            container.className = 'folders-container pane-folders-container';
        }
    } else {
        container.className = 'pane-folders-container';
    }
    container.classList.add(`mode-${mode}`);

    // Store original HTML before any reorganization (only once)
    if (!container.dataset.originalHtml) {
        container.dataset.originalHtml = container.innerHTML;
    }

    // Show/hide description panels based on view mode (only in icons view)
    const issueDescriptionPanel = document.querySelector('.issue-description-panel');
    const mainDescriptionPanel = document.querySelector('.main-description-panel');

    // Issue description panel: only show in icons view when in an issue pane
    if (issueDescriptionPanel) {
        issueDescriptionPanel.style.display = (mode === 'icons' && !isMainDesktop) ? '' : 'none';
    }
    // Main description panel: only show in icons view when on main desktop
    if (mainDescriptionPanel) {
        mainDescriptionPanel.style.display = (mode === 'icons' && isMainDesktop) ? '' : 'none';
    }

    // Restore panels from gallery area when leaving gallery view
    // if (currentViewMode !== 'gallery' || mode !== 'gallery') {
    //     restoreFilePanelsFromGalleryArea();
    // }

    // Save the currently open item number before switching views
    // This allows us to restore the open item state in the new view
    const savedOpenItemNumber = (typeof currentOpenItemNumber !== 'undefined') ? currentOpenItemNumber : null;

    // Close floating panels when switching away from icons view (but remember the item)
    if (!isMainDesktop && savedOpenItemNumber !== null) {
        // Close all floating panels for the current issue
        const panelSelector = `[id^="panel-issue${currentIssueNumber}-item"]`;
        const panels = document.querySelectorAll(panelSelector);
        panels.forEach(panel => panel.remove());
    }

    // Reorganize based on mode
    if (mode === 'icons') {
        // Restore original layout
        if (container.dataset.originalHtml) {
            container.innerHTML = container.dataset.originalHtml;
            // Clear any inline styles from other view modes
            container.style.cssText = '';
            // Re-attach event listeners to restored items
            reattachItemEventListeners(container);
            // Apply any saved positions
            if (isMainDesktop && typeof applySavedDesktopPositions === 'function') {
                applySavedDesktopPositions();
            } else if (!isMainDesktop && typeof applySavedIssuePositions === 'function' && currentIssueNumber) {
                applySavedIssuePositions(currentIssueNumber);
            }
        }
        // Enable ambient behaviors for icons
        if (window.startAmbientBehaviors && !isMainDesktop) {
            startAmbientBehaviors(currentIssueNumber || 'general');
        }
        // Restore breadcrumb to issue level (no item selected) when switching to icons
        if (!isMainDesktop && savedOpenItemNumber === null && typeof restorePaneTitleToIssue === 'function') {
            restorePaneTitleToIssue(currentIssueNumber);
        }
    } else if (mode === 'list') {
        // Disable ambient behaviors for list (strict layout)
        if (window.stopAmbientBehaviors) {
            stopAmbientBehaviors();
        }
        reorganizeAsList(container, isMainDesktop);
    } else if (mode === 'columns') {
        // Disable ambient behaviors for columns (strict layout)
        if (window.stopAmbientBehaviors) {
            stopAmbientBehaviors();
        }
        reorganizeAsColumns(container, isMainDesktop);
    } else if (mode === 'gallery') {
        // Ensure ambient behaviors are handled correctly (maybe disabled or specific)
        if (window.startAmbientBehaviors && !isMainDesktop) {
            // For gallery, we might want to keep it or use a specific mode,
            // but usually gallery items are fixed. Let's disable for safety or test.
            // Actually gallery has its own "swim" animation in CSS, so JS ambient might interfere.
            if (window.stopAmbientBehaviors) stopAmbientBehaviors();
        }
        reorganizeAsGallery(container, isMainDesktop);
    }

    // Restore the open item state in the new view (issue pane only)
    if (!isMainDesktop && savedOpenItemNumber !== null) {
        restoreOpenItemInView(mode, savedOpenItemNumber, container);
    }

    console.log('Mode switch complete');
}

// Restore the open item state when switching between view modes
function restoreOpenItemInView(mode, itemNumber, container) {
    // Small delay to ensure the view is fully rendered
    setTimeout(() => {
        if (mode === 'icons') {
            // In icons view, re-open the floating panels
            const key = `${currentIssueNumber}-${itemNumber}`;
            if (itemFiles[key] && typeof openAllFilePanes === 'function') {
                openAllFilePanes(itemNumber);
            }
        } else if (mode === 'list') {
            // In list view, find and expand the item's accordion
            const listItem = container.querySelector(`.folder-item[data-number="${itemNumber}"]`);
            if (listItem) {
                // Select the item
                container.querySelectorAll('.folder-item').forEach(el => el.classList.remove('selected'));
                listItem.classList.add('selected');
                // Expand the file tree
                const key = `${currentIssueNumber}-${itemNumber}`;
                if (itemFiles[key] && typeof toggleListExpansion === 'function') {
                    toggleListExpansion(listItem, itemNumber, currentIssueNumber);
                }
                // Scroll into view
                listItem.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        } else if (mode === 'columns') {
            // In columns view, select the item and populate files column
            // Use specific selector to avoid matching issues in the first column
            const itemsColumn = container.querySelector('#paneColumnsItems');
            const itemEl = itemsColumn?.querySelector(`.pane-column-item[data-number="${itemNumber}"]`);
            if (itemEl) {
                // Simulate a click to select and populate files
                itemEl.click();
                // Scroll into view
                itemEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        } else if (mode === 'gallery') {
            // In gallery view, select the item in the thumbnails and show in preview
            const thumbnail = container.querySelector(`.gallery-thumbnails .folder-item[data-number="${itemNumber}"]`);
            if (thumbnail) {
                thumbnail.click();
            }
        }

        // Restore currentOpenItemNumber since it may have been cleared
        if (typeof currentOpenItemNumber !== 'undefined') {
            currentOpenItemNumber = itemNumber;
        }
    }, 100);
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

// Helper function to detect content type from item files (same logic as issuePane.js)
function getItemContentType(issueNum, itemNum, itemData) {
    // Check for explicit iconType in item definition first
    if (itemData && itemData.iconType) {
        return itemData.iconType;
    }

    const itemKey = `${issueNum}-${itemNum}`;
    const files = itemFiles[itemKey];
    let contentType = null;

    // Skip coloring-book-panel items - they should use the item's imageUrl instead of an icon
    if (files && files.length > 0 && !(files[0].panelType && files[0].panelType.includes('coloring-book'))) {
        const firstFile = files[0];
        if (firstFile.panelType) {
            if (firstFile.panelType.includes('audio')) contentType = 'audio';
            else if (firstFile.panelType.includes('video')) contentType = 'video';
            else if (firstFile.panelType.includes('long-form')) contentType = 'form';
            else if (firstFile.panelType.includes('letterprint')) contentType = 'letterprint';
            else if (firstFile.panelType.includes('image')) contentType = 'image';
        }
        if (!contentType && firstFile.type) {
            if (firstFile.type === 'audio') contentType = 'audio';
            else if (firstFile.type === 'video') contentType = 'video';
            else if (firstFile.type === 'ticket') contentType = 'ticket';
            else if (firstFile.type === 'image') contentType = 'image';
        }
    }
    return contentType;
}

// Helper function to create an icon element with proper content type styling
function createItemIcon(itemData, issueNum, scaledWidth, scaledHeight) {
    const icon = document.createElement('div');
    icon.className = 'folder-icon';

    const contentType = getItemContentType(issueNum, itemData.number, itemData);

    if (contentType) {
        // Create file-icon-wrapper for CSS-based icons (same as issuePane.js)
        const iconWrapper = document.createElement('div');
        iconWrapper.className = 'file-icon-wrapper';
        iconWrapper.style.cssText = `
            width: ${scaledWidth}px;
            height: ${scaledHeight}px;
        `;

        icon.style.cssText = `
            width: ${scaledWidth}px;
            height: ${scaledHeight}px;
            min-width: ${scaledWidth}px;
            min-height: ${scaledHeight}px;
            background: transparent;
            border: none;
            display: flex;
            align-items: center;
            justify-content: center;
            flex: 0 0 auto;
            border-radius: 4px;
        `;

        icon.appendChild(iconWrapper);
        icon.dataset.contentType = contentType;
        icon.classList.add(`content-type-${contentType}`);
    } else {
        // Use image URL for items without specific content type
        icon.style.cssText = `
            width: ${scaledWidth}px;
            height: ${scaledHeight}px;
            min-width: ${scaledWidth}px;
            min-height: ${scaledHeight}px;
            background-image: url('${itemData.imageUrl}');
            background-size: cover;
            background-position: center;
            background-color: #666;
            flex: 0 0 auto;
            border-radius: 4px;
        `;
    }

    return { icon, contentType };
}

function reorganizeAsIcons(container) {
    console.log('reorganizeAsIcons called-restoring original free-form layout');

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
    console.log('Icons mode-images restored for', items.length, 'items');
}

// Reattach event listeners to folder items (for drag, select, etc.)
function reattachItemEventListeners(container) {
    const items = container.querySelectorAll('.folder-item');
    const isMainDesktop = container.id === 'foldersContainer';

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

                // Initialize sorting drag
                if (window.startMobileDrag) {
                    startMobileDrag(item, itemTouchStartX, itemTouchStartY);
                }

                // Bring item to top when starting drag
                maxZIndex += 10;
                item.style.zIndex = maxZIndex;
            } else {
                // Start long press timer to enter global drag mode
                itemLongPressTimer = setTimeout(() => {
                    enterGlobalDragMode();

                    // Automatically start dragging if still holding? 
                    // Usually user lifts finger after wiggle starts, then grabs again.
                    // But if they hold, we could start drag. For now, let's just enter mode.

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

                // Use mobile sorting logic if available
                if (window.handleMobileDragMove && mobileGridState.isActive) {
                    // We pass absolute client coordinates to internal logic if needed, 
                    // or just delta. mobileSorting uses delta from original position.
                    // But wait, mobileSorting.js handleMobileDragMove takes: (item, deltaX, deltaY)
                    handleMobileDragMove(item, dx, dy, touch.clientX, touch.clientY);
                } else {
                    // Fallback to simple free drag
                    item.style.left = (itemTouchStartLeft + dx) + 'px';
                    item.style.top = (itemTouchStartTop + dy) + 'px';
                }
            }
        }, { passive: false });

        item.addEventListener('touchend', (e) => {
            clearTimeout(itemLongPressTimer);

            if (itemIsBeingDragged) {
                itemIsBeingDragged = false;
                item.classList.remove('dragging');

                // End sorting drag
                if (window.endMobileDrag) {
                    endMobileDrag(item);
                }

                if (isMainDesktop) {
                    // Save position logic for desktop could be added here if needed
                }
                return;
            }

            // If in drag mode but not dragging, do nothing (stay in drag mode)
            if (isGlobalDragMode) return;

            if (explodeTouchMoved) return; // Was a scroll, not a tap

            e.preventDefault();
            e.stopPropagation();

            const itemNumber = isNaN(parseInt(item.dataset.number)) ? item.dataset.number : parseInt(item.dataset.number);

            if (isMainDesktop) {
                // Main Desktop Logic
                item.classList.add('selected');
                setTimeout(() => {
                    openItem(itemNumber);
                }, 100);
            } else {
                // Issue Pane Logic
                const key = `${currentIssueNumber}-${itemNumber}`;

                item.classList.add('selected');
                if (itemFiles[key]) {
                    setTimeout(() => {
                        openAllFilePanes(itemNumber);
                    }, 100);
                }
            }
        });

        item.addEventListener('touchcancel', () => {
            clearTimeout(itemLongPressTimer);
            itemIsBeingDragged = false;
            item.classList.remove('dragging');
            if (window.endMobileDrag) {
                endMobileDrag(item);
            }
        });

        // Drag functionality-disabled on mobile
        let isDragging = false;
        let dragStarted = false;
        let wasDragged = false; // Flag to prevent click after drag
        let startX, startY, startLeft, startTop;
        const DRAG_THRESHOLD = 5; // pixels to move before starting drag

        // Click handler - single click opens everywhere (if not dragging)
        item.addEventListener('click', (e) => {
            e.stopPropagation();

            // If in drag mode, don't open
            if (isGlobalDragMode) return;

            // If we just finished dragging, don't open
            if (wasDragged) return;

            const itemNumber = isNaN(parseInt(item.dataset.number)) ? item.dataset.number : parseInt(item.dataset.number);

            // Single click always opens (in all views, including icons view)
            // Mobile, touch, or desktop - single click opens
            item.classList.add('selected');

            if (isMainDesktop) {
                setTimeout(() => {
                    openItem(itemNumber);
                }, 150);
            } else {
                const key = `${currentIssueNumber}-${itemNumber}`;
                if (itemFiles[key]) {
                    setTimeout(() => {
                        openAllFilePanes(itemNumber);
                    }, 150);
                }
            }
        });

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

            // Don't start dragging yet-just record start position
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
                // Set wasDragged if actual dragging occurred (moved beyond threshold)
                if (dragStarted) {
                    wasDragged = true;
                    // Clear the flag after a brief delay (after click event fires)
                    setTimeout(() => { wasDragged = false; }, 50);
                }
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

function reorganizeAsList(container, isMainDesktop) {
    console.log('reorganizeAsList called, isMainDesktop:', isMainDesktop);

    // Clear container
    container.innerHTML = '';

    // Explicitly clean classes to avoid mode-icons remaining
    container.classList.remove('mode-icons', 'mode-columns', 'mode-gallery');
    container.classList.add('mode-list');

    // Set container style for list layout - minimal, let CSS handle magazine layout
    container.style.cssText = `
        display: block;
        overflow-y: auto;
        height: 100%;
        box-sizing: border-box;
    `;

    // Determine items source
    const activeItems = isMainDesktop
        ? items.filter(item => typeof item.number === 'number' && item.number >= 1 && item.number <= 10)
        : currentIssueItems;

    console.log(`Building list from ${isMainDesktop ? 'global items' : 'currentIssueItems'}, count:`, activeItems.length);

    // Build items from activeItems array
    activeItems.forEach((itemData, i) => {
        try {
            console.log(`Processing item ${i}:`, itemData.number, itemData.title);
            // Wrapper for the item and its potential expanded list
            // We will insert the list item, and the file list will be inserted after it
            const listItem = document.createElement('div');
            listItem.className = 'folder-item';
            listItem.dataset.number = itemData.number;

            if (isMainDesktop) {
                listItem.dataset.issue = itemData.number;
            }

            listItem.style.animationDelay = `${i * 0.04}s`;

        // Minimal inline styling - let CSS handle magazine layout
        listItem.style.cursor = 'pointer';

        // Context-specific color only
        if (isMainDesktop) {
            listItem.style.color = 'rgba(0, 0, 0, 0.8)';
        } else {
            // Apply theme color for issues
            const theme = issueThemes[currentIssueNumber];
            if (theme && theme.primaryColor) {
                listItem.style.color = theme.primaryColor;
            }
        }

        // Create arrow for tree view (only in Issue Pane)
        if (!isMainDesktop) {
            const arrow = document.createElement('div');
            arrow.className = 'folder-arrow';
            // Minimal inline style - let CSS position it
            arrow.innerHTML = `
                <span style="
                    display: block;
                    width: 8px;
                    height: 8px;
                    border-right: 2px solid currentColor;
                    border-bottom: 2px solid currentColor;
                    transform: rotate(-45deg);
                    opacity: 0.7;
                "></span>
            `;
            listItem.appendChild(arrow);
        }

        // Create content wrapper for magazine layout
        const contentWrapper = document.createElement('div');
        contentWrapper.className = 'folder-item-content';

        // Create icon
        let icon;
        let contentType = null;

        if (isMainDesktop) {
            icon = document.createElement('div');
            icon.className = 'folder-icon';
            const imageUrl = itemData.imageUrl;
            // Magazine layout - let CSS handle sizing
            icon.style.cssText = `
                background-image: url('${imageUrl}');
                background-size: cover;
                background-position: center;
                background-color: #ccc;
            `;
        } else {
            // For issues - magazine layout with larger images
            const baseSize = itemData.size || 100;
            const aspectRatio = itemData.aspectRatio || 1;

            // Use helper function to create icon
            const iconResult = createItemIcon(itemData, currentIssueNumber, baseSize, baseSize * aspectRatio);
            icon = iconResult.icon;
            contentType = iconResult.contentType;

            // Add content type classes (same as issuePane.js)
            if (contentType) {
                // Add classes to listItem (folder-item), NOT to icon
                listItem.classList.add('file-item', contentType);
                listItem.classList.add(`item-${itemData.number}`);
                listItem.dataset.contentType = contentType;
                // CRITICAL: Set data-icon-type for CSS icon selectors
                listItem.dataset.iconType = contentType;
            }
            // Remove inline sizing to let CSS handle it
            icon.style.width = '';
            icon.style.height = '';
            icon.style.minWidth = '';
            icon.style.minHeight = '';
        }

        // Label - magazine layout with subtitle
        const label = document.createElement('div');
        label.className = 'folder-label';

        if (isMainDesktop) {
            const titleText = itemData.title || 'Untitled';
            const subtitle = itemData.subtitle || itemData.description || '';
            label.innerHTML = `
                <span class="folder-number">${getIssueLabel(itemData.number).toUpperCase()}</span>
                <h2 class="folder-title">${titleText}</h2>
                ${subtitle ? `<p class="folder-subtitle">${subtitle}</p>` : ''}
            `;
        } else {
            const titleText = (itemData.title || itemData.name || 'Unknown').replace(/<br>/g, ' ');
            const subtitle = itemData.subtitle || itemData.description || '';
            label.innerHTML = `
                <span class="folder-number">ITEM ${itemData.number}</span>
                <h2 class="folder-title">${titleText}</h2>
                ${subtitle ? `<p class="folder-subtitle">${subtitle}</p>` : ''}
            `;
        }

        contentWrapper.appendChild(icon);
        contentWrapper.appendChild(label);
        listItem.appendChild(contentWrapper);

        // Events - use CSS classes for hover
        listItem.addEventListener('mouseover', () => {
            if (!listItem.classList.contains('selected')) {
                listItem.classList.add('hovered');
            }
        });
        listItem.addEventListener('mouseout', () => {
            listItem.classList.remove('hovered');
        });

        listItem.addEventListener('click', (e) => {
            e.stopPropagation();

            // Clear selection from all other items and add to this one
            container.querySelectorAll('.folder-item').forEach(el => {
                el.classList.remove('selected');
            });
            listItem.classList.add('selected');

            if (isMainDesktop) {
                // Main desktop list view: single click opens the issue directly
                setTimeout(() => {
                    if (window.openItem) {
                        openItem(itemData.number);
                    }
                }, 150);
            } else {
                // Issue Pane: TREE VIEW TOGGLE
                // Check if files exist for this item
                const key = `${currentIssueNumber}-${itemData.number}`;
                const files = itemFiles[key];

                if (files && files.length > 0) {
                    toggleListExpansion(listItem, itemData.number, currentIssueNumber, itemData);
                }
            }
        });

        // Double-click to open
        listItem.addEventListener('dblclick', (e) => {
            e.stopPropagation();
            if (isMobile() || isTouchDevice) return;

            if (isMainDesktop) {
                // Desktop: double-click opens the issue
                if (window.openItem) {
                    openItem(itemData.number);
                }
            } else {
                // Issue pane: double-click behaves like click -> toggle
                const key = `${currentIssueNumber}-${itemData.number}`;
                if (itemFiles[key]) {
                    toggleListExpansion(listItem, itemData.number, currentIssueNumber, itemData);
                }
            }
        });

        container.appendChild(listItem);
        } catch (error) {
            console.error(`Error processing item ${i}:`, itemData, error);
        }
    });
    console.log('List reorganization complete');
}

// Helper function to generate file content HTML
function generateFileContent(file, issueNumber) {
    let contentHTML = '';

    if (file.type === 'image' && file.url) {
        contentHTML = `
            <img src="${file.url}" class="panel-image" alt="${file.name}" style="width: 100%; height: auto; object-fit: cover; display: block;">
            ${file.caption ? `<div class="panel-image-caption">${file.caption}</div>` : ''}
            ${file.content ? file.content : ''}
        `;
    } else if (file.type === 'text' || (file.content && !file.url)) {
        const textContent = file.content || `[Text file: ${file.name}]`;
        const hasWrapper = file.panelType || (file.content && file.content.includes('panel-text'));
        contentHTML = hasWrapper ? textContent : `<div class="panel-text">${textContent}</div>`;
    } else if (file.type === 'audio' || (file.name && file.name.match(/\.(mp3|wav|aac|flac|ogg)$/i))) {
        const bars = Array(8).fill(0).map((_, i) =>
            `<div class="audio-bar" style="animation-delay: ${i * 0.05}s;"></div>`
        ).join('');
        contentHTML = `<div class="audio-waveform" style="display: flex; align-items: flex-end; justify-content: center; gap: 4px; height: 60px; padding: 20px;">${bars}</div>`;
    } else if (file.type === 'video' || (file.name && file.name.match(/\.(mp4|avi|mov|mkv|webm)$/i))) {
        contentHTML = `<div class="panel-video" style="display: flex; align-items: center; justify-content: center; font-size: 48px; padding: 40px;">▶</div>`;
    } else if (file.name && file.name.match(/\.pdf$/i)) {
        contentHTML = `<div class="panel-pdf" style="display: flex; align-items: center; justify-content: center; font-size: 48px; padding: 40px;">📄</div>`;
    }

    return `<div class="panel-content">${contentHTML}</div>`;
}

// Accordion Panel Toggle Function for List View
// Shows file tree first, then clicking a file opens ONE full-width panel below it
function toggleListExpansion(itemRow, itemNumber, issueNumber, itemData) {
    const container = itemRow.parentNode;
    const nextSibling = itemRow.nextElementSibling;
    const isExpanded = itemRow.classList.contains('expanded');

    const theme = issueThemes[issueNumber];
    const themeColor = theme ? theme.primaryColor : '#000000';

    // Update breadcrumb to show selected item (even when collapsing, show the item that was interacted with)
    if (typeof updatePaneTitleBreadcrumb === 'function' && itemData) {
        const itemTitle = (itemData.title || itemData.name || '').replace(/<br>/g, ' ').trim();
        updatePaneTitleBreadcrumb(issueNumber, itemNumber, itemTitle);
    }

    if (isExpanded) {
        // Collapse
        itemRow.classList.remove('expanded');
        if (nextSibling && nextSibling.classList.contains('file-list-tree')) {
            // Animate close
            nextSibling.style.maxHeight = '0px';
            nextSibling.style.opacity = '0';
            setTimeout(() => {
                if (nextSibling.parentNode) nextSibling.parentNode.removeChild(nextSibling);
            }, 300);
        }
    } else {
        // Expand - show file tree list
        // Allow multiple items to be open simultaneously (no longer close others)
        itemRow.classList.add('expanded');

        const key = `${issueNumber}-${itemNumber}`;
        const files = itemFiles[key] || [];

        // Get the item title (clean it from HTML tags like <br>)
        const itemTitle = itemData ? (itemData.title || itemData.name || '').replace(/<br>/g, ' ').trim() : '';

        // If only one file, show its content directly with 3-column layout
        if (files.length === 1) {
            const firstFile = files[0];
            // Show content directly without file list
            const contentPanel = document.createElement('div');
            contentPanel.className = 'file-list-tree direct-content';
            contentPanel.style.cssText = `
                max-height: 0;
                opacity: 0;
                overflow: hidden;
                transition: max-height 0.3s ease, opacity 0.3s ease;
            `;

            // Create the accordion panel directly
            const panel = document.createElement('div');
            panel.className = `accordion-panel ${firstFile.panelType || ''}`;
            panel.dataset.fileId = firstFile.id;
            panel.dataset.itemNumber = itemNumber;

            // Apply theme styling
            const theme = issueThemes[issueNumber];
            const themeColor = theme ? theme.primaryColor : '#3d2b0f';
            const themeBg = theme ? (theme.bgColor || '#FFFFFF') : '#FFFFFF';
            const themeBorder = theme ? theme.borderColor || themeColor : '#000000';

            // Extract title from content (h2 or h3)
            let titleText = '';
            let contentWithoutTitle = firstFile.content || '';
            if (firstFile.content) {
                const tempDiv = document.createElement('div');
                tempDiv.innerHTML = firstFile.content;
                const titleEl = tempDiv.querySelector('h2, h3');
                if (titleEl) {
                    titleText = titleEl.textContent;
                    titleEl.remove();
                    contentWithoutTitle = tempDiv.innerHTML;
                }
            }

            // Handle special types (audio, video, letterprint, small-text, long-form, etc.) - no 3-column layout
            const nonDefaultPanelTypes = ['letterprint', 'audio-panel', 'small-text', 'long-form-panel'];
            const hasNonDefaultPanel = firstFile.panelType && nonDefaultPanelTypes.some(pt => firstFile.panelType.includes(pt));
            // Also check for small text panels by size or content class
            const isSmallTextPanel = firstFile.size === 'small' || (firstFile.content && firstFile.content.includes('panel-text small'));

            if (firstFile.type === 'audio' || firstFile.type === 'video' || hasNonDefaultPanel || isSmallTextPanel) {
                // Centered single-column layout for non-default content
                const contentDiv = document.createElement('div');
                contentDiv.className = 'panel-content centered-content';
                contentDiv.innerHTML = firstFile.content || '';

                // Apply theme color via CSS variable
                contentDiv.style.setProperty('--theme-color', themeColor);
                contentDiv.style.color = themeColor;

                panel.appendChild(contentDiv);
            } else {
                // DEFAULT RENDERING: 2-column layout (title | content) - both scroll together
                const gridContainer = document.createElement('div');
                gridContainer.className = 'panel-content grid-layout';

                // Column 1: Title (scrolls with content, not sticky)
                const titleColumn = document.createElement('div');
                titleColumn.className = 'title-column';
                if (titleText) {
                    const titleEl = document.createElement('h3');
                    titleEl.textContent = titleText;
                    titleEl.style.color = themeColor;
                    titleColumn.appendChild(titleEl);
                }
                gridContainer.appendChild(titleColumn);

                // Column 2: Content area with max-width for optimal line length
                const contentArea = document.createElement('div');
                contentArea.className = 'content-area';
                contentArea.style.color = themeColor;

                // Show main image if url exists
                if (firstFile.url) {
                    const img = document.createElement('img');
                    img.src = firstFile.url;
                    img.alt = firstFile.name || 'Image';
                    contentArea.appendChild(img);
                }

                // Show content (without title)
                if (contentWithoutTitle) {
                    const wrapper = document.createElement('div');
                    wrapper.className = 'content-text';
                    wrapper.innerHTML = contentWithoutTitle;

                    contentArea.appendChild(wrapper);
                }

                // Fallback if neither url nor content
                if (!firstFile.url && !contentWithoutTitle) {
                    const fallback = document.createElement('div');
                    fallback.className = 'fallback-message';
                    fallback.innerHTML = `<em>File available. Double-click to open.</em>`;
                    contentArea.appendChild(fallback);
                }

                gridContainer.appendChild(contentArea);
                panel.appendChild(gridContainer);
            }

            panel.style.cssText = `
                border: 1px solid ${themeBorder};
                background: ${themeBg};
                color: ${themeColor};
                border-radius: 4px;
                box-sizing: border-box;
            `;

            contentPanel.appendChild(panel);

            // Insert after itemRow
            if (nextSibling) {
                container.insertBefore(contentPanel, nextSibling);
            } else {
                container.appendChild(contentPanel);
            }

            // Trigger animation - expand to full height (no internal scroll)
            requestAnimationFrame(() => {
                contentPanel.style.maxHeight = Math.max(panel.scrollHeight + 40, 300) + 'px';
                contentPanel.style.opacity = '1';
                setTimeout(() => {
                    // Let panel expand to full content height
                    contentPanel.style.maxHeight = 'none';
                    contentPanel.style.overflow = 'visible';
                }, 350);
            });

            return; // Exit early - don't show file list
        }

        // Multiple files: show file list, but filter out files whose name matches the item title
        const fileList = document.createElement('div');
        fileList.className = 'file-list-tree';
        fileList.style.cssText = `
            max-height: 0;
            opacity: 0;
            overflow: hidden;
            transition: max-height 0.3s ease, opacity 0.3s ease;
        `;

        // Filter out files whose name matches the item title (they're redundant)
        // Also filter out letterprint-image-panel files (they'll be combined with their pages)
        const displayFiles = files.filter(file =>
            file.name.trim().toLowerCase() !== itemTitle.toLowerCase() &&
            file.panelType !== 'letterprint-image-panel'
        );

        // Create a map to find the next letterprint-image for each letterprint-panel
        const letterprintImageMap = {};
        files.forEach((file, idx) => {
            if (file.panelType === 'letterprint-panel') {
                // Look for the next letterprint-image-panel
                const nextFile = files[idx + 1];
                if (nextFile && nextFile.panelType === 'letterprint-image-panel') {
                    letterprintImageMap[file.id] = nextFile;
                }
            }
        });

        // Show non-matching files as clickable rows
        displayFiles.forEach((file, index) => {
                // Create file row (clickable to open panel)
                const fileRow = document.createElement('div');
                fileRow.className = 'tree-file-item';
                fileRow.dataset.fileId = file.id;
                fileRow.dataset.fileIndex = index;
                fileRow.style.cssText = `
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    padding: 8px 0;
                    cursor: pointer;
                    position: relative;
                    color: ${themeColor};
                    font-size: 0.8rem;
                    transition: background 0.2s;
                `;

                // Chevron arrow (same style as item arrows)
                const arrow = document.createElement('div');
                arrow.className = 'file-arrow';
                arrow.style.cssText = `
                    width: 16px;
                    height: 16px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: transform 0.2s ease;
                    flex-shrink: 0;
                `;
                arrow.innerHTML = `
                    <span style="
                        display: block;
                        width: 5px;
                        height: 5px;
                        border-right: 1.5px solid currentColor;
                        border-bottom: 1.5px solid currentColor;
                        transform: rotate(-45deg);
                        opacity: 0.7;
                    "></span>
                `;
                fileRow.appendChild(arrow);

                // File Name (use listName if available, otherwise name)
                const nameEl = document.createElement('div');
                nameEl.textContent = file.listName || file.name;
                nameEl.style.flex = '1';
                fileRow.appendChild(nameEl);

                // Hover effects
                fileRow.addEventListener('mouseover', () => {
                    if (!fileRow.classList.contains('panel-open')) {
                        fileRow.style.background = 'rgba(255, 255, 255, 0.1)';
                    }
                });
                fileRow.addEventListener('mouseout', () => {
                    fileRow.style.background = 'transparent';
                });

                // Click to open accordion panel below this file row
                fileRow.addEventListener('click', (e) => {
                    e.stopPropagation();
                    openAccordionFilePanel(fileRow, file, itemNumber, issueNumber, fileList);
                });

                fileList.appendChild(fileRow);
            });

        // Insert after itemRow
        if (nextSibling) {
            container.insertBefore(fileList, nextSibling);
        } else {
            container.appendChild(fileList);
        }

        // Trigger animation
        requestAnimationFrame(() => {
            fileList.style.maxHeight = fileList.scrollHeight + 'px';
            fileList.style.opacity = '1';
            fileList.style.position = 'relative';

            // After animation completes, remove max-height so panels can expand
            setTimeout(() => {
                fileList.style.maxHeight = 'none';
                fileList.style.overflow = 'visible';
            }, 350);
        });
    }
}

// Open a single full-width accordion panel below a file row
function openAccordionFilePanel(fileRow, file, itemNumber, issueNumber, fileListContainer) {
    const theme = issueThemes[issueNumber];
    const themeColor = theme ? theme.primaryColor : '#FF8C00';
    const themeBg = theme ? (theme.bgColor || '#FFFFFF') : '#FFFFFF';
    const themeBorder = theme ? theme.borderColor || themeColor : '#000000';

    // Check if this row already has a panel open (toggle behavior)
    const isAlreadyOpen = fileRow.classList.contains('panel-open');

    // If clicking the same file that was open, close it
    if (isAlreadyOpen) {
        const existingPanel = fileRow.nextElementSibling;
        if (existingPanel && existingPanel.classList.contains('accordion-panel')) {
            existingPanel.style.maxHeight = '0px';
            existingPanel.style.opacity = '0';
            setTimeout(() => {
                if (existingPanel.parentNode) existingPanel.remove();
            }, 300);
        }
        fileRow.classList.remove('panel-open');
        fileRow.style.background = 'transparent';
        return;
    }

    // Mark this row as having panel open
    fileRow.classList.add('panel-open');
    fileRow.style.background = 'transparent';

    // Create the accordion panel
    const panel = document.createElement('div');
    panel.className = `accordion-panel ${file.panelType || ''}`;
    panel.dataset.fileId = file.id;
    panel.dataset.itemNumber = itemNumber;

    // Extract title from content (h2 or h3)
    let titleText = '';
    let contentWithoutTitle = file.content || '';
    if (file.content) {
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = file.content;
        const titleEl = tempDiv.querySelector('h2, h3');
        if (titleEl) {
            titleText = titleEl.textContent;
            titleEl.remove();
            contentWithoutTitle = tempDiv.innerHTML;
        }
    }

    // Handle special types (audio, video, letterprint, etc.) - no 3-column layout
    const nonDefaultPanelTypes = ['letterprint', 'audio-panel', 'small-text'];
    const hasNonDefaultPanel = file.panelType && nonDefaultPanelTypes.some(pt => file.panelType.includes(pt));
    // Also check for small text panels by size or content class
    const isSmallTextPanel = file.size === 'small' || (file.content && file.content.includes('panel-text small'));

    if (file.type === 'audio' || file.type === 'video') {
        let contentHTML = '';
        if (file.type === 'audio') {
            contentHTML = `
                <div class="media-wrapper">
                    <audio controls>
                        <source src="${file.url || ''}" type="audio/mpeg">
                    </audio>
                </div>
            `;
        } else {
            contentHTML = `
                <video controls>
                    <source src="${file.url || ''}" type="video/mp4">
                </video>
            `;
        }
        if (file.content) {
            contentHTML += `<div class="media-description">${file.content}</div>`;
        }
        panel.innerHTML = `<div class="panel-content media-content">${contentHTML}</div>`;
        panel.style.color = themeColor;
    } else if (hasNonDefaultPanel || isSmallTextPanel) {
        // Centered single-column layout for non-default content (letterprint, small-text, etc.)
        const contentDiv = document.createElement('div');
        contentDiv.className = 'panel-content centered-content';
        contentDiv.style.color = themeColor;

        // If file has a URL (image), show it first
        if (file.url && file.type === 'image') {
            const img = document.createElement('img');
            img.src = file.url;
            img.alt = file.name || 'Image';
            contentDiv.appendChild(img);
        }

        // Then add text content
        if (file.content) {
            const textWrapper = document.createElement('div');
            textWrapper.innerHTML = file.content;
            contentDiv.appendChild(textWrapper);
        }

        // For letterprint panels, find and append the associated image
        if (file.panelType === 'letterprint-panel') {
            const key = `${issueNumber}-${itemNumber}`;
            const allFiles = itemFiles[key] || [];
            const fileIndex = allFiles.findIndex(f => f.id === file.id);
            if (fileIndex !== -1 && fileIndex < allFiles.length - 1) {
                const nextFile = allFiles[fileIndex + 1];
                if (nextFile && nextFile.panelType === 'letterprint-image-panel' && nextFile.url) {
                    const imageEl = document.createElement('img');
                    imageEl.src = nextFile.url;
                    imageEl.alt = nextFile.name || 'Image';
                    imageEl.className = 'letterprint-image';
                    contentDiv.appendChild(imageEl);
                }
            }
        }

        panel.appendChild(contentDiv);
    } else {
        // DEFAULT RENDERING: 2-column layout (title | content)
        const gridContainer = document.createElement('div');
        gridContainer.className = 'panel-content grid-layout with-sticky-title';

        // Column 1: Title (aligned to top)
        const titleColumn = document.createElement('div');
        titleColumn.className = 'title-column';
        if (titleText) {
            const titleEl = document.createElement('h3');
            titleEl.textContent = titleText;
            titleEl.style.color = themeColor;
            titleColumn.appendChild(titleEl);
        }
        gridContainer.appendChild(titleColumn);

        // Column 2: Content area with max-width for optimal line length
        const contentArea = document.createElement('div');
        contentArea.className = 'content-area';
        contentArea.style.color = themeColor;

        // Show main image if url exists
        if (file.url) {
            const img = document.createElement('img');
            img.src = file.url;
            img.alt = file.name || 'Image';
            contentArea.appendChild(img);
        }

        // Show content (without title)
        if (contentWithoutTitle) {
            const wrapper = document.createElement('div');
            wrapper.className = 'content-text';
            wrapper.innerHTML = contentWithoutTitle;

            contentArea.appendChild(wrapper);
        }

        // Fallback if neither url nor content
        if (!file.url && !contentWithoutTitle) {
            const fallback = document.createElement('div');
            fallback.className = 'fallback-message';
            fallback.innerHTML = `<em>File available. Double-click to open.</em>`;
            contentArea.appendChild(fallback);
        }

        gridContainer.appendChild(contentArea);
        panel.appendChild(gridContainer);
    }

    // Style for full-width, animated entrance with fixed height for sticky to work
    panel.style.cssText = `
        width: 100%;
        max-height: 0;
        opacity: 0;
        overflow: hidden;
        background: ${themeBg};
        border: none;
        border-radius: 0px;
        box-shadow: none;
        margin: 0;
        transition: max-height 0.4s ease, opacity 0.3s ease;
        position: relative;
        z-index: 10;
    `;

    // Insert panel after the file row
    const nextFileRow = fileRow.nextElementSibling;
    if (nextFileRow) {
        fileListContainer.insertBefore(panel, nextFileRow);
    } else {
        fileListContainer.appendChild(panel);
    }

    // Animate open
    requestAnimationFrame(() => {
        // Set initial height for animation
        panel.style.maxHeight = '5000px'; // Large enough for any content
        panel.style.opacity = '1';

        // After animation, let panel expand to full content height (no internal scroll)
        setTimeout(() => {
            panel.style.maxHeight = 'none';
            panel.style.overflow = 'visible';

            // Update parent file list to accommodate panel
            fileListContainer.style.maxHeight = 'none';
            fileListContainer.style.overflow = 'visible';
        }, 400);
    });
}

function getFileIconChar(type) {
    if (type === 'image') return '🖼';
    if (type === 'audio') return '🔊';
    if (type === 'video') return '▶';
    if (type === 'text') return '📄';
    return '📋';
}


function reorganizeAsColumns(container, isMainDesktop) {
    console.log('reorganizeAsColumns called, isMainDesktop:', isMainDesktop);

    // For main desktop, create a proper 3-column finder-style layout with interactive navigation
    if (isMainDesktop) {
        container.innerHTML = '';
        container.style.cssText = `
        display: flex;
        flex-direction: row;
        gap: 0;
        height: 100%;
        overflow-x: auto;
        padding-left: 40px;
        `;

        // Track selected issue and item for column navigation
        let selectedIssueNum = null;
        let selectedItemNum = null;

        // Column 1: All Issues (categories)
        const issuesColumn = document.createElement('div');
        issuesColumn.className = 'column-panel';
        issuesColumn.id = 'desktopColumnsIssues';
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

        // Column 2: Items (will be populated on issue click)
        const itemsColumn = document.createElement('div');
        itemsColumn.className = 'column-panel';
        itemsColumn.id = 'desktopColumnsItems';
        itemsColumn.style.cssText = `
        min-width: 280px;
        border-right: 1px solid rgba(0, 0, 0, 0.1);
        display: flex;
        flex-direction: column;
        padding: 12px;
        overflow-y: auto;
        `;

        const itemsHeader = document.createElement('div');
        itemsHeader.className = 'items-column-header';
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
        itemsPlaceholder.className = 'column-placeholder';
        itemsPlaceholder.style.cssText = `
        padding: 12px;
        font-size: 0.8rem;
        color: rgba(0, 0, 0, 0.4);
        text-align: center;
        `;
        itemsPlaceholder.textContent = 'Select an issue to view items';
        itemsColumn.appendChild(itemsPlaceholder);

        // Column 3: Files (will be populated on item click)
        const filesColumn = document.createElement('div');
        filesColumn.className = 'column-panel';
        filesColumn.id = 'desktopColumnsFiles';
        filesColumn.style.cssText = `
            // flex: 1;
            // min-width: 280px;
            // display: flex;
            // flex-direction: column;
            // padding: 12px;
            // overflow-y: auto;
            `;

        const filesHeader = document.createElement('div');
        filesHeader.className = 'files-column-header';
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
        filesPlaceholder.className = 'column-placeholder';
        const initialTheme = issueThemes[currentIssueNumber] || issueThemes[1];
        const initialThemeColor = initialTheme?.primaryColor || '#333333';
        filesPlaceholder.style.cssText = `
        padding: 12px;
        font-size: 0.8rem;
        color: ${initialThemeColor};
        opacity: 0.6;
        text-align: center;
        `;
        filesPlaceholder.textContent = 'Select an item to view files';
        filesColumn.appendChild(filesPlaceholder);

        // Function to populate items column for a given issue
        function populateItemsColumn(issueNum) {
            // Clear items column (keep header)
            while (itemsColumn.children.length > 1) {
                itemsColumn.removeChild(itemsColumn.lastChild);
            }
            // Clear files column (keep header)
            while (filesColumn.children.length > 1) {
                filesColumn.removeChild(filesColumn.lastChild);
            }

            // Add files placeholder back
            const newFilesPlaceholder = document.createElement('div');
            newFilesPlaceholder.className = 'column-placeholder';
            const placeholderTheme = issueThemes[issueNum] || issueThemes[1];
            const placeholderColor = placeholderTheme?.primaryColor || '#333333';
            newFilesPlaceholder.style.cssText = `
        padding: 12px;
        font-size: 0.8rem;
        color: ${placeholderColor};
        opacity: 0.6;
        text-align: center;
        `;
            newFilesPlaceholder.textContent = 'Select an item to view files';
            filesColumn.appendChild(newFilesPlaceholder);

            // Get issue contents
            const issueItems = issueContents[issueNum] || [];
            if (issueItems.length === 0) {
                const emptyMsg = document.createElement('div');
                emptyMsg.style.cssText = `
        padding: 12px;
        font-size: 0.8rem;
        color: rgba(0, 0, 0, 0.4);
        text-align: center;
        `;
                emptyMsg.textContent = 'No items in this issue';
                itemsColumn.appendChild(emptyMsg);
                return;
            }

            // Get theme colors for this issue
            const theme = issueThemes[issueNum];
            const themeColor = theme?.primaryColor || '#333333';

            // Update items header color
            const itemsHeaderEl = itemsColumn.querySelector('.items-column-header');
            if (itemsHeaderEl) {
                itemsHeaderEl.style.color = themeColor;
                itemsHeaderEl.style.borderBottomColor = themeColor + '33';
            }

            issueItems.forEach((itemData, idx) => {
                const itemEl = document.createElement('div');
                itemEl.className = 'folder-item desktop-column-item';
                itemEl.dataset.number = itemData.number;
                itemEl.dataset.issue = issueNum;
                itemEl.style.cssText = `
        position: relative!important;
        left: auto!important;
        top: auto!important;
        display: flex!important;
        flex-direction: row;
        align-items: center;
        gap: 12px;
        padding: 8px;
        margin-bottom: 2px;
        border-radius: 6px;
        cursor: pointer;
        transition: all 0.2s ease;
        color: rgba(0, 0, 0, 0.8);
        `;

                // Create icon with content type detection (same as icons view)
                const baseSize = itemData.size || 100;
                const aspectRatio = itemData.aspectRatio || 1;
                const scaledSize = Math.max(baseSize * 0.25, 24);
                const scaledWidth = scaledSize;
                const scaledHeight = scaledSize * aspectRatio;

                // Use helper function to create icon with proper content type
                const { icon, contentType } = createItemIcon(itemData, issueNum, scaledWidth, scaledHeight);

                // Add content type classes to item element for CSS styling
                if (contentType) {
                    itemEl.classList.add('file-item', contentType, `item-${itemData.number}`);
                    itemEl.dataset.contentType = contentType;
                    // CRITICAL: Set data-icon-type for CSS icon selectors
                    itemEl.dataset.iconType = contentType;
                }

                // Create label
                const label = document.createElement('div');
                label.className = 'folder-label';
                label.style.paddingLeft = '20px';
                label.style.cssText = `
        position: relative!important;
        top: auto!important;
        left: auto!important;
        transform: none!important;
        text-align: left;
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 2px;
        `;
                label.innerHTML = `
            <span class="folder-number" style = "font-size: 0.65rem; opacity: 0.6;" > ITEM ${itemData.number}</span >
                <span class="folder-title" style="font-size: 0.8rem; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; display: block;">${itemData.title.replace(/<br>/g, ' ')}</span>
        `;

                itemEl.appendChild(icon);
                itemEl.appendChild(label);

                // Hover effect - use CSS class
                itemEl.addEventListener('mouseover', () => {
                    if (!itemEl.classList.contains('selected')) {
                        itemEl.classList.add('hovered');
                    }
                });
                itemEl.addEventListener('mouseout', () => {
                    itemEl.classList.remove('hovered');
                });

                // Click handler-populate files column
                itemEl.addEventListener('click', (e) => {
                    e.stopPropagation();

                    // Update selection styling - use class for CSS-based styling
                    itemsColumn.querySelectorAll('.desktop-column-item').forEach(el => {
                        el.classList.remove('selected');
                    });
                    itemEl.classList.add('selected');

                    selectedItemNum = itemData.number;
                    populateFilesColumn(issueNum, itemData.number, themeColor);
                });

                // Double-click to open issue and item
                itemEl.addEventListener('dblclick', (e) => {
                    e.stopPropagation();
                    if (isMobile() || isTouchDevice) return;
                    // Open the issue first, then open the files
                    openIssue(issueNum);
                    setTimeout(() => {
                        const key = `${issueNum}-${itemData.number}`;
                        if (itemFiles[key]) {
                            openAllFilePanes(itemData.number);
                        }
                    }, 500);
                });

                itemsColumn.appendChild(itemEl);
            });
        }

        // Function to populate files column for a given item
        function populateFilesColumn(issueNum, itemNum, themeColor) {
            // Clear files column (keep header)
            while (filesColumn.children.length > 1) {
                filesColumn.removeChild(filesColumn.lastChild);
            }

            // Update files header color
            const filesHeaderEl = filesColumn.querySelector('.files-column-header');
            if (filesHeaderEl) {
                filesHeaderEl.style.color = themeColor;
                filesHeaderEl.style.borderBottomColor = themeColor + '33';
            }

            const key = `${issueNum}-${itemNum}`;
            const files = itemFiles[key];

            if (!files || files.length === 0) {
                const emptyMsg = document.createElement('div');
                emptyMsg.style.cssText = `
        padding: 12px;
        font-size: 0.8rem;
        color: rgba(0, 0, 0, 0.4);
        text-align: center;
        `;
                emptyMsg.textContent = 'No files in this item';
                filesColumn.appendChild(emptyMsg);
                return;
            }

            files.forEach((file, idx) => {
                const fileRow = document.createElement('div');
                fileRow.className = 'desktop-column-file';
                fileRow.dataset.fileId = file.id;
                fileRow.style.cssText = `
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 12px;
        margin-bottom: 2px;
        border-radius: 4px;
        cursor: pointer;
        transition: all 0.2s ease;
        font-size: 0.8rem;
        color: rgba(0, 0, 0, 0.8);
        `;

                // Just file name, no icon (use listName if available)
                const fileName = document.createElement('span');
                fileName.style.cssText = `
        flex: 1;
        font-weight: 500;
        `;
                fileName.textContent = file.listName || file.name;

                fileRow.appendChild(fileName);

                // Hover effect
                fileRow.addEventListener('mouseover', () => {
                    fileRow.style.background = themeColor + '15';
                });
                fileRow.addEventListener('mouseout', () => {
                    fileRow.style.background = 'transparent';
                });

                // Click to select
                fileRow.addEventListener('click', (e) => {
                    e.stopPropagation();
                    filesColumn.querySelectorAll('.desktop-column-file').forEach(el => {
                        el.style.background = 'transparent';
                        el.style.border = 'none';
                    });
                    fileRow.style.background = themeColor + '20';
                    fileRow.style.border = `1px solid ${themeColor} 40`;

                    // On mobile, single tap opens
                    if (isMobile() || isTouchDevice) {
                        setTimeout(() => {
                            openIssue(issueNum);
                            setTimeout(() => {
                                openFileWithSize(itemNum, file.id, file.size);
                            }, 500);
                        }, 150);
                    }
                });

                // Double-click to open file
                fileRow.addEventListener('dblclick', (e) => {
                    e.stopPropagation();
                    if (isMobile() || isTouchDevice) return;
                    // Open the issue first, then open the file
                    openIssue(issueNum);
                    setTimeout(() => {
                        openFileWithSize(itemNum, file.id, file.size);
                    }, 500);
                });

                filesColumn.appendChild(fileRow);
            });
        }

        // Use global items array to build issues list (filter only issues 1-10)
        const issueItemsList = items.filter(item => typeof item.number === 'number' && item.number >= 1 && item.number <= 10);
        console.log('Building columns from global items array, issue count:', issueItemsList.length);

        // Add each issue as a row item
        issueItemsList.forEach((itemData, i) => {
            const issueItem = document.createElement('div');
            issueItem.className = 'folder-item desktop-column-issue';
            issueItem.dataset.number = itemData.number;
            issueItem.dataset.issue = itemData.number;
            issueItem.style.cssText = `
        position: relative!important;
        left: auto!important;
        top: auto!important;
        display: flex!important;
        flex-direction: row;
        align-items: center;
        gap: 12px;
        padding: 8px;
        margin-bottom: 2px;
        border-radius: 6px;
        cursor: pointer;
        transition: all 0.2s ease;
        color: rgba(0, 0, 0, 0.8);
        `;
            issueItem.style.animationDelay = `${i * 0.04}s`;

            // Get theme color for this issue
            const theme = issueThemes[itemData.number];
            const themeColor = theme?.primaryColor || '#333333';

            // Create folder icon (same as desktop)
            const icon = document.createElement('div');
            icon.className = 'folder-icon';
            const baseSize = itemData.size || 100;
            const aspectRatio = itemData.aspectRatio || 1;
            const scaledSize = Math.max(baseSize * 0.15, 28);
            const scaledWidth = scaledSize;
            const scaledHeight = scaledSize * aspectRatio;

            icon.style.cssText = `
        width: ${scaledWidth}px;
        height: ${scaledHeight}px;
        min-width: ${scaledWidth}px;
        min-height: ${scaledHeight}px;
        background-image: url('${itemData.imageUrl}');
        background-size: cover;
        background-position: center;
        background-color: #ccc;
        border-radius: 4px;
        flex: 0 0 auto;
        `;

            // Create label
            const label = document.createElement('div');
            label.className = 'folder-label';
            label.style.paddingLeft = '20px';
            label.style.cssText = `
        position: relative!important;
        top: auto!important;
        left: auto!important;
        transform: none!important;
        text-align: left;
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 2px;
        `;
            label.innerHTML = `
            <span class="folder-number" style = "font-size: 0.65rem; opacity: 0.6;" > ${getIssueLabel(itemData.number).toUpperCase()}</span >
                <span class="folder-title" style="font-size: 0.85rem; font-weight: 600;">${itemData.title}</span>
        `;

            issueItem.appendChild(icon);
            issueItem.appendChild(label);

            // Hover effect - use CSS class
            issueItem.addEventListener('mouseover', () => {
                if (!issueItem.classList.contains('selected')) {
                    issueItem.classList.add('hovered');
                }
            });
            issueItem.addEventListener('mouseout', () => {
                issueItem.classList.remove('hovered');
            });

            // Click handler - single click opens the issue pane directly
            issueItem.addEventListener('click', (e) => {
                e.stopPropagation();

                // Add selection styling to this issue
                issueItem.classList.add('selected');

                // Update selected issue number
                selectedIssueNum = itemData.number;

                // Open the issue pane directly on single click
                setTimeout(() => {
                    openIssuePane(itemData.number);
                }, 150);
            });

            issuesColumn.appendChild(issueItem);
        });

        // Append all columns
        container.appendChild(issuesColumn);
        container.appendChild(itemsColumn);
        container.appendChild(filesColumn);

        console.log('Desktop columns reorganization complete, issues:', issueItemsList.length);
        return;
    }

    // Clear container and set up proper flex layout for columns
    container.innerHTML = '';
    container.style.cssText = `
        display: flex!important;
        flex-direction: row!important;
        gap: 0!important;
        height: 100% !important;
        overflow-x: auto!important;
        `;

    // Use the global currentIssueNumber variable
    const currentIssue = currentIssueNumber;

    // Get theme for current issue
    const currentTheme = currentIssue && issueThemes[currentIssue] ? issueThemes[currentIssue] : null;
    const themeColor = currentTheme ? currentTheme.primaryColor : '#FF8C00';
    const themeFadedColor = currentTheme ? currentTheme.primaryColor : '#FF8C00';

    // Track selected item
    let selectedItemNum = null;

    // First column: Show all available issues with icons (like desktop)
    const issuesColumn = document.createElement('div');
    issuesColumn.className = 'column-panel';
    issuesColumn.id = 'paneColumnsIssues';

    const issuesHeader = document.createElement('div');
    issuesHeader.className = 'issues-column-header';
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

    // Use global items array to build issues list with icons (filter only issues 1-10)
    const issueItemsList = items.filter(item => typeof item.number === 'number' && item.number >= 1 && item.number <= 10);

    issueItemsList.forEach((issueData, i) => {
        const issueNum = issueData.number;
        const isSelected = issueNum === currentIssue;

        // Get this issue's theme color
        const issueTheme = issueThemes[issueNum];
        const issueThemeColor = issueTheme?.primaryColor || '#FF8C00';

        const issueItem = document.createElement('div');
        issueItem.className = 'folder-item pane-column-issue' + (isSelected ? ' selected' : '');
        issueItem.dataset.number = issueNum;
        issueItem.dataset.issue = issueNum;
        issueItem.style.cssText = `
        position: relative!important;
        left: auto!important;
        top: auto!important;
        display: flex!important;
        flex-direction: row;
        align-items: center;
        gap: 12px;
        padding: 8px;
        padding-left: 12px;
        margin-bottom: 2px;
        border-radius: 6px;
        cursor: pointer;
        transition: all 0.2s ease;
        border-left: 3px solid transparent;
        `;

        // Create folder icon (same as desktop, scaled)
        const icon = document.createElement('div');
        icon.className = 'folder-icon';
        const baseSize = issueData.size || 100;
        const aspectRatio = issueData.aspectRatio || 1;
        const scaledSize = Math.max(baseSize * 0.12, 24);
        const scaledWidth = scaledSize;
        const scaledHeight = scaledSize * aspectRatio;

        icon.style.cssText = `
        width: ${scaledWidth}px;
        height: ${scaledHeight}px;
        min-width: ${scaledWidth}px;
        min-height: ${scaledHeight}px;
        background-image: url('${issueData.imageUrl}');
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
        position: relative!important;
        top: auto!important;
        left: auto!important;
        transform: none!important;
        text-align: left;
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 2px;
        `;
        label.innerHTML = `
            <span class="folder-number" style = "font-size: 0.6rem; opacity: 0.7;" > ${getIssueLabel(issueNum).toUpperCase()}</span >
                <span class="folder-title" style="font-size: 0.75rem; font-weight: ${isSelected ? '700' : '500'}; color: ${isSelected ? issueThemeColor : 'inherit'};">${issueData.title}</span>
        `;

        issueItem.appendChild(icon);
        issueItem.appendChild(label);

        // Hover effect - use CSS class
        issueItem.addEventListener('mouseover', () => {
            if (!issueItem.classList.contains('selected')) {
                issueItem.classList.add('hovered');
            }
        });
        issueItem.addEventListener('mouseout', () => {
            issueItem.classList.remove('hovered');
        });

        // Click to navigate to different issue (stays in columns view)
        issueItem.addEventListener('click', (e) => {
            e.stopPropagation();
            if (issueNum !== currentIssue) {
                // Open the issue pane for this issue-it will use current view mode (columns)
                openIssuePane(issueNum);
            }
        });

        issuesColumn.appendChild(issueItem);
    });

    // Second column: Show current issue items with icons
    const itemsColumn = document.createElement('div');
    itemsColumn.className = 'column-panel';
    itemsColumn.id = 'paneColumnsItems';

    const itemsHeader = document.createElement('div');
    itemsHeader.className = 'items-column-header';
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

    // Third column: Show files for selected item (just names, no icons)
    const filesColumn = document.createElement('div');
    filesColumn.className = 'column-panel';
    filesColumn.id = 'paneColumnsFiles';

    const filesHeader = document.createElement('div');
    filesHeader.className = 'files-column-header';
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

    // Function to populate files column with CONTENT (Issue Pane)
    function populateFilesColumn(itemNum) {
        // Clear files column (keep header)
        while (filesColumn.children.length > 1) {
            filesColumn.removeChild(filesColumn.lastChild);
        }

        const key = `${currentIssueNumber}-${itemNum}`;
        const files = itemFiles[key];

        // Remove centered class by default
        filesColumn.classList.remove('all-non-default-panels');

        if (!files || files.length === 0) {
            const emptyMsg = document.createElement('div');
            emptyMsg.className = 'column-placeholder';
            emptyMsg.style.cssText = `
        padding: 12px;
        font-size: 0.8rem;
        color: ${themeColor};
        opacity: 0.4;
        text-align: center;
        font-style: italic;
        `;
            emptyMsg.textContent = 'No files in this item';
            filesColumn.appendChild(emptyMsg);
            return;
        }

        // Check if ALL files have non-default panel types (letterprint, audio, small text, etc.)
        // Default panels are those WITHOUT a panelType, or with panelType of 'panel-text' or similar default
        const nonDefaultPanelTypes = ['letterprint-panel', 'audio-panel', 'letterprint-image-panel', 'small-text-panel'];
        const allNonDefault = files.every(file => {
            return file.panelType && nonDefaultPanelTypes.some(pt => file.panelType.includes(pt.replace('-panel', '')));
        });

        if (allNonDefault) {
            filesColumn.classList.add('all-non-default-panels');
        }

        files.forEach((file, idx) => {
            const fileContainer = document.createElement('div');
            fileContainer.className = `file-content-preview ${file.panelType || ''}`;
            fileContainer.style.cssText = `
                margin-bottom: 32px;
                padding-bottom: 32px;
                border-bottom: 1px solid rgba(255, 255, 255, 0.15);
            `;

            // Extract title from content (h2 or h3)
            let titleText = '';
            let contentWithoutTitle = file.content || '';
            if (file.content) {
                const tempDiv = document.createElement('div');
                tempDiv.innerHTML = file.content;
                const titleEl = tempDiv.querySelector('h2, h3');
                if (titleEl) {
                    titleText = titleEl.textContent;
                    titleEl.remove();
                    contentWithoutTitle = tempDiv.innerHTML;
                }
            }

            // Handle special types (audio, video) - no 3-column layout
            if (file.type === 'audio' || file.type === 'video') {
                const contentDiv = document.createElement('div');
                contentDiv.className = 'content-wrapper media-content';
                contentDiv.style.color = themeColor;

                if (file.type === 'audio') {
                    contentDiv.innerHTML = `
                        <div class="media-wrapper">
                            <audio controls>
                                <source src="${file.url || ''}" type="audio/mpeg">
                            </audio>
                        </div>
                    `;
                } else {
                    contentDiv.innerHTML = `
                        <video controls>
                            <source src="${file.url || ''}" type="video/mp4">
                        </video>
                    `;
                }
                if (file.content) {
                    const wrapper = document.createElement('div');
                    wrapper.className = 'media-description';
                    wrapper.innerHTML = file.content;
                    contentDiv.appendChild(wrapper);
                }
                fileContainer.appendChild(contentDiv);
            } else {
                // DEFAULT RENDERING: Single column layout for column view

                const contentDiv = document.createElement('div');
                contentDiv.className = 'content-wrapper';
                contentDiv.style.color = themeColor;

                // Show title if exists
                if (titleText) {
                    const titleEl = document.createElement('h3');
                    titleEl.className = 'file-title';
                    titleEl.textContent = titleText;
                    contentDiv.appendChild(titleEl);
                }

                // Show main image if url exists
                if (file.url) {
                    const img = document.createElement('img');
                    img.className = 'file-image';
                    img.src = file.url;
                    contentDiv.appendChild(img);
                }

                // Show content (without title)
                if (contentWithoutTitle) {
                    const wrapper = document.createElement('div');
                    wrapper.className = 'content-text';
                    wrapper.innerHTML = contentWithoutTitle;

                    contentDiv.appendChild(wrapper);
                }

                // Fallback if neither url nor content
                if (!file.url && !contentWithoutTitle) {
                    const fallback = document.createElement('div');
                    fallback.className = 'fallback-message';
                    fallback.innerHTML = `<em>File available. Double-click to open.</em>`;
                    contentDiv.appendChild(fallback);
                }

                fileContainer.appendChild(contentDiv);
            }

            // Click handler to open full file
            fileContainer.addEventListener('dblclick', function (e) {
                e.stopPropagation();
                createFloatingPanel(file, itemNum);
            });

            filesColumn.appendChild(fileContainer);
        });
    }

    // Add current issue items to second column
    console.log('Building items column from currentIssueItems, count:', currentIssueItems.length);
    currentIssueItems.forEach((itemData, idx) => {
        const itemEl = document.createElement('div');
        itemEl.className = 'folder-item pane-column-item';
        itemEl.dataset.number = itemData.number;
        itemEl.style.cssText = `
        position: relative!important;
        left: auto!important;
        top: auto!important;
        display: flex!important;
        flex-direction: row;
        align-items: center;
        gap: 12px;
        padding: 8px;
        margin-bottom: 2px;
        border-radius: 6px;
        cursor: pointer;
        transition: all 0.2s ease;
        `;

        // Create the icon with content type detection (same as icons view)
        const baseSize = itemData.size || 100;
        const aspectRatio = itemData.aspectRatio || 1;
        const scaledSize = Math.max(baseSize * 0.25, 24);
        const scaledWidth = scaledSize;
        const scaledHeight = scaledSize * aspectRatio;

        // Use helper function to create icon with proper content type
        const { icon, contentType } = createItemIcon(itemData, currentIssue, scaledWidth, scaledHeight);

        // Add content type classes to item element for CSS styling
        if (contentType) {
            itemEl.classList.add('file-item', contentType, `item-${itemData.number}`);
            itemEl.dataset.contentType = contentType;
            // CRITICAL: Set data-icon-type for CSS icon selectors
            itemEl.dataset.iconType = contentType;
        }

        itemEl.appendChild(icon);

        // Add item text-use folder-label class so CSS handles the color per issue
        const textWrapper = document.createElement('div');
        textWrapper.className = 'folder-label';
        textWrapper.style.cssText = `
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 2px;
        `;
        textWrapper.innerHTML = `
            <span class="folder-number" style = "font-size: 0.6rem; opacity: 0.7;" > ITEM ${itemData.number}</span >
                <span class="folder-title" style="font-size: 0.75rem; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; display: block;">${itemData.title.replace(/<br>/g, ' ')}</span>
        `;
        itemEl.appendChild(textWrapper);

        // Hover effect - use CSS class
        itemEl.addEventListener('mouseover', () => {
            if (!itemEl.classList.contains('selected')) {
                itemEl.classList.add('hovered');
            }
        });
        itemEl.addEventListener('mouseout', () => {
            itemEl.classList.remove('hovered');
        });

        // Click handler-populate files column
        itemEl.addEventListener('click', (e) => {
            e.stopPropagation();

            // Update selection styling - use class for CSS-based styling
            itemsColumn.querySelectorAll('.pane-column-item').forEach(el => {
                el.classList.remove('selected');
            });
            itemEl.classList.add('selected');

            selectedItemNum = itemData.number;
            populateFilesColumn(itemData.number);

            // Update breadcrumb to show selected item
            if (typeof updatePaneTitleBreadcrumb === 'function') {
                updatePaneTitleBreadcrumb(currentIssueNumber, itemData.number, itemData.title.replace(/<br>/g, ' '));
            }

            // On mobile: single tap opens directly (if has files)
            if (isMobile() || isTouchDevice) {
                const key = `${currentIssueNumber}-${itemData.number}`;
                if (itemFiles[key]) {
                    setTimeout(() => {
                        openAllFilePanes(itemData.number);
                    }, 150);
                }
            }
        });

        // Double-click in columns view - files are already shown in third column, no action needed
        itemEl.addEventListener('dblclick', (e) => {
            e.stopPropagation();
            // In columns view, single click populates the files column - double click does nothing extra
        });

        itemsColumn.appendChild(itemEl);
    });

    // Add placeholder for files column
    const filesPlaceholder = document.createElement('div');
    filesPlaceholder.className = 'column-placeholder';
    const paneTheme = issueThemes[currentIssueNumber] || issueThemes[1];
    const paneThemeColor = paneTheme?.primaryColor || '#FFFFFF';
    filesPlaceholder.style.cssText = `
        padding: 12px;
        font-size: 0.8rem;
        color: ${paneThemeColor};
        opacity: 0.6;
        text-align: center;
        font-style: italic;
        `;
    filesPlaceholder.textContent = 'Select an item to view files';
    filesColumn.appendChild(filesPlaceholder);

    // Append all columns
    container.appendChild(issuesColumn);
    container.appendChild(itemsColumn);
    container.appendChild(filesColumn);

    console.log('Issue pane columns reorganization complete');
}

function reorganizeAsGallery(container, isMainDesktop) {
    console.log('reorganizeAsGallery called, isMainDesktop:', isMainDesktop);

    // For main desktop, build gallery with same layout as issues (preview + info + thumbnails)
    if (isMainDesktop) {
        container.innerHTML = '';

        // Use global items array (filter to issues 1-10)
        const issueItems = items.filter(item => typeof item.number === 'number' && item.number >= 1 && item.number <= 10);
        console.log('Building desktop gallery from global items array, count:', issueItems.length);

        // Create main content area (for preview + thumbnails)
        const mainContent = document.createElement('div');
        mainContent.className = 'gallery-main-content';

        // Create gallery structure-no background colors (transparent)
        const preview = document.createElement('div');
        preview.className = 'gallery-preview';
        preview.style.background = 'transparent';

        const info = document.createElement('div');
        info.className = 'gallery-info';
        info.style.cssText = 'color: #333; background: transparent;';

        const thumbnails = document.createElement('div');
        thumbnails.className = 'gallery-thumbnails';
        thumbnails.style.background = 'transparent';

        // Add first item to preview-use proper folder-item structure
        const firstItemData = issueItems[0];
        const previewItem = document.createElement('div');
        previewItem.className = 'folder-item';
        previewItem.dataset.issue = firstItemData?.number;
        previewItem.dataset.number = firstItemData?.number;
        previewItem.style.cssText = `
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 100%;
        position: relative;
        `;

        const previewIcon = document.createElement('div');
        previewIcon.className = 'folder-icon';
        const firstImageUrl = firstItemData?.imageUrl;
        const firstAspectRatio = firstItemData?.aspectRatio || 1;
        const previewWidth = Math.min(500, window.innerWidth * 0.4);
        const previewHeight = previewWidth * firstAspectRatio;

        previewIcon.style.cssText = `
        width: ${previewWidth}px;
        height: ${previewHeight}px;
        max-width: 90%;
        max-height: 90%;
        background-size: cover;
        background-position: center;
        background-image: url('${firstImageUrl}');
        background-color: #ccc;
        `;
        previewItem.appendChild(previewIcon);
        preview.appendChild(previewItem);

        // Add info for first item-use subtitle as year
        if (firstItemData) {
            info.innerHTML = `
            <div class="gallery-info-item" >
                    <div class="gallery-info-title" style="color: #333;">${firstItemData.title}</div>
                    <div class="gallery-info-value" style="opacity: 0.7; color: #333;">${firstItemData.subtitle || ''}</div>
                </div >
                <div class="gallery-info-divider" style="background: rgba(0, 0, 0, 0.1);"></div>
                <div class="gallery-info-item">
                    <div class="gallery-info-label" style="color: #666;">ISSUE NUMBER</div>
                    <div class="gallery-info-value" style="color: #333;">${firstItemData.number}</div>
                </div>
                <div class="gallery-info-item">
                    <div class="gallery-info-label" style="color: #666;">YEAR</div>
                    <div class="gallery-info-value" style="color: #333;">${firstItemData.subtitle || ''}</div>
                </div>
        `;
        }

        // Add all items to thumbnails with uniform sizing
        const desktopThumbSize = 60; // Fixed uniform size for all thumbnails
        issueItems.forEach((itemData, index) => {
            if (!itemData) return;

            const imageUrl = itemData.imageUrl;

            // Use proper folder-item structure so CSS styling is inherited
            const thumbContainer = document.createElement('div');
            thumbContainer.className = 'gallery-thumbnail-item folder-item';
            thumbContainer.dataset.issue = itemData.number;
            thumbContainer.dataset.number = itemData.number;
            thumbContainer.style.cssText = `
        width: ${desktopThumbSize}px;
        height: ${desktopThumbSize}px;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.2s ease;
        border: 3px solid transparent;
        padding: 0;
        background: transparent;
        overflow: visible;
        position: relative;
        `;

            if (index === 0) {
                thumbContainer.classList.add('active');
                thumbContainer.style.borderColor = 'rgba(0, 0, 0, 0.3)';
            }

            // Use proper folder-icon class so issue-specific CSS is applied
            const thumbIcon = document.createElement('div');
            thumbIcon.className = 'folder-icon';
            thumbIcon.style.cssText = `
        width: 100%;
        height: 100%;
        background-size: cover;
        background-position: center;
        background-image: url('${imageUrl}');
        background-color: #ccc;
        `;
            thumbContainer.appendChild(thumbIcon);
            
            // Click handler - single click opens the issue directly in gallery view
            thumbContainer.addEventListener('click', (e) => {
                e.stopPropagation();

                // Add selection styling
                thumbContainer.classList.add('active');
                thumbContainer.style.borderColor = 'rgba(0, 0, 0, 0.3)';

                // Open issue after brief visual feedback
                setTimeout(() => {
                    if (window.openIssuePane) {
                        openIssuePane(itemData.number);
                    } else if (window.openItem) {
                        openItem(itemData.number);
                    }
                }, 150);

                // Update preview-use proper folder-item structure
                preview.innerHTML = '';
                const newPreviewContainer = document.createElement('div');
                newPreviewContainer.className = 'folder-item';
                newPreviewContainer.dataset.issue = itemData.number;
                newPreviewContainer.dataset.number = itemData.number;
                newPreviewContainer.style.cssText = `
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 100%;
        position: relative;
        `;

                const newPreviewIcon = document.createElement('div');
                newPreviewIcon.className = 'folder-icon';
                const clickedAspectRatio = itemData.aspectRatio || 1;
                const newPreviewWidth = Math.min(500, window.innerWidth * 0.4);
                const newPreviewHeight = newPreviewWidth * clickedAspectRatio;

                newPreviewIcon.style.cssText = `
        width: ${newPreviewWidth}px;
        height: ${newPreviewHeight}px;
        max-width: 90%;
        max-height: 90%;
        background-size: cover;
        background-position: center;
        background-image: url('${imageUrl}');
        background-color: #ccc;
        `;
                newPreviewContainer.appendChild(newPreviewIcon);
                preview.appendChild(newPreviewContainer);

                // Update info-use subtitle as year
                info.innerHTML = `
            <div class="gallery-info-item" >
                        <div class="gallery-info-title" style="color: #333;">${itemData.title}</div>
                        <div class="gallery-info-value" style="opacity: 0.7; color: #333;">${itemData.subtitle || ''}</div>
                    </div >
                    <div class="gallery-info-divider" style="background: rgba(0, 0, 0, 0.1);"></div>
                    <div class="gallery-info-item">
                        <div class="gallery-info-label" style="color: #666;">ISSUE NUMBER</div>
                        <div class="gallery-info-value" style="color: #333;">${itemData.number}</div>
                    </div>
                    <div class="gallery-info-item">
                        <div class="gallery-info-label" style="color: #666;">YEAR</div>
                        <div class="gallery-info-value" style="color: #333;">${itemData.subtitle || ''}</div>
                    </div>
        `;

                // Update active thumbnail
                thumbnails.querySelectorAll('.gallery-thumbnail-item').forEach(t => {
                    t.classList.remove('active');
                    t.style.borderColor = 'transparent';
                });
                thumbContainer.classList.add('active');
                thumbContainer.style.borderColor = 'rgba(0, 0, 0, 0.3)';
            });

            // Hover effect
            thumbContainer.addEventListener('mouseover', () => {
                if (!thumbContainer.classList.contains('active')) {
                    thumbContainer.style.borderColor = 'rgba(0, 0, 0, 0.2)';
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

    // Create panels area at the top for displaying open file panels in gallery view
    const panelsArea = document.createElement('div');
    panelsArea.className = 'gallery-panels-area';
    panelsArea.id = 'galleryPanelsArea';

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

    // Get first item data for initial display
    const firstItemData = currentIssueItems[0];

    // Add all items to thumbnails with uniform sizing
    const thumbSize = 60; // Fixed uniform size for all thumbnails
    currentIssueItems.forEach((itemData, index) => {
        if (!itemData) return;

        // Create thumbnail container with fixed uniform size
        const thumbContainer = document.createElement('div');
        thumbContainer.className = `gallery-thumbnail-item folder-item issue-${currentIssueNumber}-hover`;
        thumbContainer.style.cssText = `
        width: ${thumbSize}px;
        height: ${thumbSize}px;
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

        // Use helper function to create icon with proper content type (same as other views)
        const { icon: thumbIcon, contentType } = createItemIcon(itemData, currentIssueNumber, thumbSize, thumbSize);

        // Add content type classes (same as issuePane.js)
        if (contentType) {
            thumbContainer.classList.add('file-item', contentType);
            thumbContainer.classList.add(`item-${itemData.number}`);
            thumbContainer.dataset.contentType = contentType;
            // CRITICAL: Set data-icon-type for CSS icon selectors
            thumbContainer.dataset.iconType = contentType;
        }

        // Override icon sizing for gallery thumbnails
        thumbIcon.style.width = '100%';
        thumbIcon.style.height = '100%';
        thumbIcon.style.minWidth = '';
        thumbIcon.style.minHeight = '';
        thumbIcon.style.borderRadius = '3px';

        thumbContainer.appendChild(thumbIcon);

        // Click handler - single click shows item files in preview area (gallery-style navigation)
        thumbContainer.addEventListener('click', (e) => {
            e.stopPropagation();

            // Update active thumbnail styling - use CSS class
            thumbnails.querySelectorAll('.gallery-thumbnail-item').forEach(t => {
                t.classList.remove('selected');
            });
            thumbContainer.classList.add('selected');

            // Update breadcrumb to show selected item
            if (typeof updatePaneTitleBreadcrumb === 'function') {
                const itemTitle = (itemData.title || itemData.name || '').replace(/<br>/g, ' ').trim();
                updatePaneTitleBreadcrumb(currentIssueNumber, itemData.number, itemTitle);
            }

            // Get files for this item
            const key = `${currentIssueNumber}-${itemData.number}`;
            const files = itemFiles[key] || [];

            // Show files in preview area with gallery navigation
            showFilesInGalleryPreview(preview, info, files, itemData, currentIssueNumber);
        });

        // Hover effect - use CSS class
        thumbContainer.addEventListener('mouseover', () => {
            if (!thumbContainer.classList.contains('selected')) {
                thumbContainer.classList.add('hovered');
            }
        });

        thumbContainer.addEventListener('mouseout', () => {
            thumbContainer.classList.remove('hovered');
        });

        thumbnails.appendChild(thumbContainer);
    });

    // Append all sections
    container.appendChild(panelsArea);
    mainContent.appendChild(preview);
    mainContent.appendChild(thumbnails);
    container.appendChild(mainContent);
    container.appendChild(info);

    // Move any existing open file panels into the gallery panels area
    moveFilePanelsToGalleryArea();

    // Show first item's files in preview area (instead of showing background image)
    if (firstItemData) {
        const firstKey = `${currentIssueNumber}-${firstItemData.number}`;
        const firstFiles = itemFiles[firstKey] || [];
        showFilesInGalleryPreview(preview, info, firstFiles, firstItemData, currentIssueNumber);

        // Mark first thumbnail as selected
        const firstThumb = thumbnails.querySelector('.gallery-thumbnail-item');
        if (firstThumb) {
            firstThumb.classList.add('selected');
        }

        // Update breadcrumb to show first item
        if (typeof updatePaneTitleBreadcrumb === 'function') {
            const itemTitle = (firstItemData.title || firstItemData.name || '').replace(/<br>/g, ' ').trim();
            updatePaneTitleBreadcrumb(currentIssueNumber, firstItemData.number, itemTitle);
        }
    }

    console.log('Gallery reorganization complete');
}

// Show item files in the gallery preview area with swipe carousel navigation
function showFilesInGalleryPreview(preview, info, files, itemData, issueNumber) {
    // Clear preview and cleanup previous listeners
    if (preview._cleanupKeyboard) {
        preview._cleanupKeyboard();
    }
    if (preview._cleanupScroll) {
        preview._cleanupScroll();
    }
    preview.innerHTML = '';

    // Get theme colors
    const theme = issueThemes[issueNumber] || {};
    const themeColor = theme.primaryColor || '#0a0a0a';

    // If no files, show item image as fallback
    if (!files || files.length === 0) {
        const noFilesContainer = document.createElement('div');
        noFilesContainer.style.cssText = `
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            width: 100%;
            height: 100%;
        `;
        noFilesContainer.innerHTML = `
            <div style="margin-bottom: 16px; font-size: 48px; opacity: 0.3;">📄</div>
            <div>No files available for this item</div>
        `;
        preview.appendChild(noFilesContainer);

        // Update info with no navigation
        updateGalleryInfoWithNav(info, itemData, 0, 0, themeColor, null, null, null);
        return;
    }

    // Track current file index
    let currentFileIndex = 0;

    // Create all file panels in a continuous scroll
    const panelElements = [];
    files.forEach((file, index) => {
        const panelContainer = document.createElement('div');
        panelContainer.className = `gallery-panel-container ${file.panelType || ''}`;
        panelContainer.dataset.index = index;

        // Create panel display for the file
        const panelDisplay = document.createElement('div');
        const isLetterprint = file.panelType && file.panelType.includes('letterprint');
        const isSmallPanel = file.size === 'small';
        panelDisplay.className = 'gallery-panel-display' + (isLetterprint ? ' gallery-letterprint-panel' : '') + (isSmallPanel ? ' small-panel' : '') + (file.panelType ? ` ${file.panelType}` : '');

        // Panel body
        const panelBody = document.createElement('div');
        panelBody.className = 'panel-body';

        // Render content based on file type
        // Handle special types first (audio, video), then default rendering
        if (file.type === 'audio') {
            const audioContainer = document.createElement('div');
            audioContainer.className = 'media-wrapper';
            audioContainer.innerHTML = `
                <audio controls>
                    <source src="${file.url || ''}" type="audio/mpeg">
                </audio>
            `;
            panelBody.appendChild(audioContainer);
            if (file.content) {
                const textDiv = document.createElement('div');
                textDiv.className = 'content-text media-description';
                textDiv.innerHTML = file.content;
                panelBody.appendChild(textDiv);
            }
        } else if (file.type === 'video') {
            const videoContainer = document.createElement('div');
            videoContainer.className = 'media-wrapper';
            videoContainer.innerHTML = `
                <video controls>
                    <source src="${file.url || ''}" type="video/mp4">
                </video>
            `;
            panelBody.appendChild(videoContainer);
            if (file.content) {
                const textDiv = document.createElement('div');
                textDiv.className = 'content-text media-description';
                textDiv.innerHTML = file.content;
                panelBody.appendChild(textDiv);
            }
        } else {
            // DEFAULT RENDERING: Similar typography to column view but single column layout

            // Show main image if url exists
            if (file.url) {
                const img = document.createElement('img');
                img.className = 'gallery-main-image';
                img.src = file.url;
                img.alt = file.name || 'Image';
                img.draggable = false;
                panelBody.appendChild(img);
            }

            // Show content with same typography as column view
            if (file.content) {
                const textDiv = document.createElement('div');
                textDiv.className = 'content-text';
                textDiv.innerHTML = file.content;

                panelBody.appendChild(textDiv);
            }

            // Fallback if neither url nor content
            if (!file.url && !file.content) {
                const fallback = document.createElement('div');
                fallback.className = 'fallback-message';
                fallback.innerHTML = `<em>File available. Double-click to open.</em>`;
                panelBody.appendChild(fallback);
            }
        }

        panelDisplay.appendChild(panelBody);
        panelContainer.appendChild(panelDisplay);
        preview.appendChild(panelContainer);
        panelElements.push(panelContainer);
    });

    // Function to scroll to a specific panel
    function scrollToPanel(index) {
        if (index < 0 || index >= files.length) return;
        currentFileIndex = index;
        panelElements[index].scrollIntoView({ behavior: 'smooth', block: 'start' });
        updateInfoPanel();
    }

    // Function to update the info panel
    function updateInfoPanel() {
        const file = files[currentFileIndex];
        updateGalleryInfoWithNav(info, itemData, currentFileIndex + 1, files.length, themeColor, file.name, goToPrev, goToNext);
    }

    // Navigation functions
    function goToPrev() {
        if (currentFileIndex > 0) {
            scrollToPanel(currentFileIndex - 1);
        }
    }

    function goToNext() {
        if (currentFileIndex < files.length - 1) {
            scrollToPanel(currentFileIndex + 1);
        }
    }

    // Scroll detection to update current panel indicator
    function handleScroll() {
        const previewRect = preview.getBoundingClientRect();
        const previewTop = previewRect.top;

        // Find which panel is most visible
        let closestIndex = 0;
        let closestDistance = Infinity;

        panelElements.forEach((panel, index) => {
            const panelRect = panel.getBoundingClientRect();
            const panelTop = panelRect.top - previewTop;
            const distance = Math.abs(panelTop);

            if (distance < closestDistance) {
                closestDistance = distance;
                closestIndex = index;
            }
        });

        if (closestIndex !== currentFileIndex) {
            currentFileIndex = closestIndex;
            updateInfoPanel();
        }
    }

    preview.addEventListener('scroll', handleScroll);
    preview._cleanupScroll = () => {
        preview.removeEventListener('scroll', handleScroll);
    };

    // Keyboard navigation
    function handleKeyNav(e) {
        // Only respond if gallery view is active
        const galleryPreview = document.querySelector('.gallery-preview');
        if (!galleryPreview) return;

        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            e.preventDefault();
            goToPrev();
        } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
            e.preventDefault();
            goToNext();
        }
    }

    document.addEventListener('keydown', handleKeyNav);
    preview._cleanupKeyboard = () => {
        document.removeEventListener('keydown', handleKeyNav);
    };

    // Update info panel for first file (with navigation)
    updateInfoPanel();
}

// Update gallery info panel with navigation arrows
function updateGalleryInfoWithNav(info, itemData, currentFile, totalFiles, themeColor, fileName, onPrev, onNext) {
    const hasMultipleFiles = totalFiles > 1;

    // Navigation row with arrows and counter
    const navRow = hasMultipleFiles ? `
        <div class="gallery-info-item">
            <div class="gallery-info-label">FILE</div>
            <div class="gallery-file-nav">
                <button class="gallery-info-nav-btn" id="gallery-prev-btn" title="Previous (Arrow keys)">←</button>
                <span class="gallery-file-counter">${currentFile} / ${totalFiles}</span>
                <button class="gallery-info-nav-btn" id="gallery-next-btn" title="Next (Arrow keys)">→</button>
            </div>
        </div>
    ` : (totalFiles > 0 ? `
        <div class="gallery-info-item">
            <div class="gallery-info-label">FILE</div>
            <div class="gallery-info-value">${fileName || `File ${currentFile}`}</div>
        </div>
    ` : '');

    info.innerHTML = `
        <div class="gallery-info-item">
            <div class="gallery-info-title">${itemData.title.replace(/<br>/g, ' ')}</div>
            <div class="gallery-info-value" style="opacity: 0.8">${itemData.subtitle || ''}</div>
        </div>
        <div class="gallery-info-divider"></div>
        <div class="gallery-info-item">
            <div class="gallery-info-label">ITEM NUMBER</div>
            <div class="gallery-info-value">${itemData.number}</div>
        </div>
        ${navRow ? '<div class="gallery-info-divider"></div>' + navRow : ''}
    `;

    // Attach event listeners to nav buttons
    if (hasMultipleFiles && onPrev && onNext) {
        const prevBtn = info.querySelector('#gallery-prev-btn');
        const nextBtn = info.querySelector('#gallery-next-btn');

        if (prevBtn) {
            prevBtn.onclick = onPrev;
            prevBtn.disabled = currentFile === 1;
        }
        if (nextBtn) {
            nextBtn.onclick = onNext;
            nextBtn.disabled = currentFile === totalFiles;
        }
    }
}

// Move file panels to gallery area when in gallery view (legacy - keeping for backwards compat)
function moveFilePanelsToGalleryArea() {
    const galleryPanelsArea = document.getElementById('galleryPanelsArea');
    if (!galleryPanelsArea) return;

    // Find all open file panels for the current issue
    const openPanels = document.querySelectorAll(`.file-panel[id^="panel-issue${currentIssueNumber}-"]`);

    if (openPanels.length === 0) {
        galleryPanelsArea.style.display = 'none';
        return;
    }

    galleryPanelsArea.style.display = 'flex';

    // Move panels to gallery area and style them for neat grid display
    openPanels.forEach((panel, index) => {
        // Store original styles so we can restore them when leaving gallery view
        if (!panel.dataset.originalStyles) {
            panel.dataset.originalStyles = panel.style.cssText;
            panel.dataset.originalParent = panel.parentElement?.id || 'floatingPanelsContainer';
        }

        // Reset panel styles for gallery display
        panel.style.position = 'relative';
        panel.style.left = 'auto';
        panel.style.top = 'auto';
        panel.style.transform = 'none';
        panel.style.margin = '8px';
        panel.style.maxWidth = '300px';
        panel.style.maxHeight = '250px';
        panel.style.overflow = 'auto';
        panel.style.flexShrink = '0';

        // Move to gallery panels area
        galleryPanelsArea.appendChild(panel);
    });
}

// Restore file panels from gallery area back to floating container
function restoreFilePanelsFromGalleryArea() {
    const galleryPanelsArea = document.getElementById('galleryPanelsArea');
    if (!galleryPanelsArea) return;

    const floatingContainer = document.getElementById('floatingPanelsContainer');
    if (!floatingContainer) return;

    // Get all panels in the gallery area
    const panels = galleryPanelsArea.querySelectorAll('.file-panel');

    panels.forEach(panel => {
        // Restore original styles if saved
        if (panel.dataset.originalStyles) {
            panel.style.cssText = panel.dataset.originalStyles;
            delete panel.dataset.originalStyles;
            delete panel.dataset.originalParent;
        }

        // Move back to floating container
        floatingContainer.appendChild(panel);
    });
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
