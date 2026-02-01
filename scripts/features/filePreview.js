// ------------------------------------------------------------
// filePreview.js
// File preview close and navigation
// Lines 9826-9977 from script-old.js
// ------------------------------------------------------------

// ============================================
// FILE PREVIEW CLOSE & NAVIGATION
// ============================================

function clearFilesColumnView() {
    const filesColumn = document.querySelector('.files-column.active');
    if (filesColumn) {
        filesColumn.remove();
    }
}

// Icon view for Item folder (shows files as icon folders)
function displayFilesInIconView(itemNumber, containerSelector) {
    const key = `${currentIssueNumber}-${itemNumber}`;
    const files = itemFiles[key];
    if (!files) return;

    const container = document.querySelector(containerSelector);
    container.innerHTML = '';

    // Pre-assign random panel sizes to each file so thumbnails match
    files.forEach(file => {
        file.panelSize = panelSizeOptions[Math.floor(Math.random() * panelSizeOptions.length)];
    });

    // Get item name from issueContents
    const issueItems = issueContents[currentIssueNumber] || [];
    const currentItem = issueItems.find(i => i.number === itemNumber);
    const itemName = currentItem ? currentItem.title.replace(/<br>/g, ' ') : '';
    const displayItemName = itemName ? `${itemNumber}. ${itemName}` : `Item ${itemNumber}`;

    // Update the pane title with breadcrumb navigation using current issue theme
    const paneTitle = document.getElementById('paneTitle');
    const theme = issueThemes[currentIssueNumber];
    const primaryColor = theme ? theme.primaryColor : '#000000';

    // Create breadcrumb with minimal style - entire thing is clickable to go back
    paneTitle.innerHTML = `<span style="cursor: pointer; display: inline-flex; align-items: center; gap: 8px; transition: all 0.2s ease;" id="navBreadcrumb">
        <span style="color: var(--theme-primary, ${primaryColor}); opacity: 0.7;">${getIssueLabel(currentIssueNumber).toUpperCase()}</span>
        <span style="color: var(--theme-primary, ${primaryColor}); opacity: 0.4;">›</span>
        <span style="color: var(--theme-primary, ${primaryColor});">${displayItemName}</span>
    </span>`;

    const breadcrumb = document.getElementById('navBreadcrumb');
    breadcrumb.addEventListener('click', exitIconFolderView);
    breadcrumb.addEventListener('mouseover', () => {
        // breadcrumb.style.filter = `drop-shadow(0 0 12px ${theme ? theme.hoverGlow : 'rgba(255, 140, 0, 0.6)'})`;
    });
    breadcrumb.addEventListener('mouseout', () => {
        breadcrumb.style.filter = 'none';
    });

    // Create file grid view
    const fileGridView = document.createElement('div');
    fileGridView.className = 'file-grid-view active';

    // Grid of files
    const grid = document.createElement('div');
    grid.className = 'file-grid';

    files.forEach(file => {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        
        // Determine file type
        let fileTypeForClass = 'document';
        
        if (file.type === 'image') {
            fileTypeForClass = 'image';
        } else if (file.name && file.name.match(/\.(txt|md|text)$/i)) {
            fileTypeForClass = 'text';
        } else if (file.name && file.name.match(/\.(pdf)$/i)) {
            fileTypeForClass = 'pdf';
        } else if (file.name && file.name.match(/\.(mp3|wav|aac|flac|ogg)$/i)) {
            fileTypeForClass = 'audio';
        } else if (file.name && file.name.match(/\.(mp4|avi|mov|mkv|webm)$/i)) {
            fileTypeForClass = 'video';
        } else if (file.type === 'folder') {
            fileTypeForClass = 'folder';
        }
        
        fileItem.classList.add(fileTypeForClass);

        // Icon wrapper with proportions matching the panel size
        const iconWrapper = document.createElement('div');
        iconWrapper.className = 'file-icon-wrapper';
        
        // Calculate aspect ratio based on panel size
        if (file.panelSize) {
            const aspectRatio = file.panelSize.width / file.panelSize.height;
            iconWrapper.style.aspectRatio = aspectRatio;
        }
        
        // For image files, set background image
        if (fileTypeForClass === 'image' && file.url) {
            iconWrapper.style.backgroundImage = `url('${file.url}')`;
            iconWrapper.style.backgroundSize = 'cover';
            iconWrapper.style.backgroundPosition = 'center';
        }
        
        // Type badge
        const badge = document.createElement('div');
        badge.className = 'file-type-badge';
        
        const badgeTexts = {
            image: 'IMG',
            text: 'TXT',
            pdf: 'PDF',
            audio: 'MP3',
            video: 'VID',
            document: 'DOC',
            folder: 'FOL'
        };
        
        badge.textContent = badgeTexts[fileTypeForClass] || 'FILE';
        iconWrapper.appendChild(badge);

        // Label
        const label = document.createElement('div');
        label.className = 'file-label';
        const fileName = file.name.replace(/\.[^/.]+$/, "");
        label.textContent = fileName;

        fileItem.appendChild(iconWrapper);
        fileItem.appendChild(label);

        // Click to select
        fileItem.addEventListener('click', () => {
            document.querySelectorAll('.file-item').forEach(f => f.classList.remove('selected'));
            fileItem.classList.add('selected');
        });

        // Double-click to open
        fileItem.addEventListener('dblclick', (e) => {
            console.log('Double-click detected on file:', file.name, file);
            openFileWithSize(itemNumber, file.id, file.size);
        });

        grid.appendChild(fileItem);
    });

    fileGridView.appendChild(grid);
    container.appendChild(fileGridView);
    currentItemFolder = itemNumber;
    currentViewTypeInFolder = 'icons';
}

function exitIconFolderView() {
    const fileGridView = document.querySelector('.file-grid-view.active');
    if (fileGridView) {
        fileGridView.remove();
    }
    // Restore original pane title
    const paneTitle = document.getElementById('paneTitle');
    paneTitle.textContent = 'ISSUE CONTENTS';
    currentItemFolder = null;
}

