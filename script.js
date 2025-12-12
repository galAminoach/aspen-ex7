// ASPEN Magazine Digital Archive - Main JavaScript

// Sample data for the 10 issues
const items = [
    {
        number: 1,
        title: 'Black Box',
        subtitle: 'George Lois',
        imageUrl: 'https://ubu.com/aspen/aspen1/images/index1illo1.gif',
        size: 140,
        aspectRatio: 0.95
    },
    {
        number: 2,
        title: 'White Box',
        subtitle: 'Phyllis Johnson',
        imageUrl: 'https://ubu.com/aspen/aspen2/images/index2illo1.gif',
        size: 220,
        aspectRatio: 1.0
    },
    {
        number: 3,
        title: 'Pop Art Issue',
        subtitle: 'Andy Warhol',
        imageUrl: 'https://ubu.com/aspen/aspen3/images/index3illo1.gif',
        size: 200,
        aspectRatio: 1.05
    },
    {
        number: 4,
        title: 'McLuhan Issue',
        subtitle: 'Quentin Fiore',
        imageUrl: 'https://ubu.com/aspen/aspen4/images/index4illo1.gif',
        size: 90,
        aspectRatio: 1.15
    },
    {
        number: 5,
        title: 'Minimalism Issue',
        subtitle: 'Brian O\'Doherty',
        imageUrl: 'https://ubu.com/aspen/aspen5and6/images/index5and6illo1.gif',
        size: 170,
        aspectRatio: 0.85
    },
    {
        number: 6,
        title: 'Performance Art Issue',
        subtitle: 'Mario Amaya',
        imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif',
        size: 240,
        aspectRatio: 0.7
    },
    {
        number: 7,
        title: 'British Issue',
        subtitle: 'Mario Amaya',
        imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo1.gif',
        size: 150,
        aspectRatio: 1.1
    },
    {
        number: 8,
        title: 'Fluxus Issue',
        subtitle: 'Dan Graham',
        imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo1.gif',
        size: 85,
        aspectRatio: 0.8
    },
    {
        number: 9,
        title: 'Psychedelic Issue',
        subtitle: 'Angus MacLise',
        imageUrl: 'https://ubu.com/aspen/aspen9/images/index9illo1.gif',
        size: 210,
        aspectRatio: 1.2
    },
    {
        number: 10,
        title: 'Japanese Issue',
        subtitle: 'Jon Hendricks',
        imageUrl: 'https://ubu.com/aspen/aspen10/images/box_10.jpg',
        size: 145,
        aspectRatio: 0.9
    }
];

// Global variables
let currentViewMode = 'icons';
let selectedFolder = null;
let screensaverTimeout;
let screensaverActive = false;

// Initialize the desktop
function initDesktop() {
    const container = document.getElementById('foldersContainer');
    if (!container) return;
    
    container.innerHTML = '';
    
    items.forEach((item, index) => {
        const folderElement = createFolderElement(item, index);
        container.appendChild(folderElement);
    });
}

// Create a folder element
function createFolderElement(item, index) {
    const folder = document.createElement('div');
    folder.className = 'folder-item clickable';
    folder.style.setProperty('--item-index', index);
    
    // Random positioning
    const x = Math.random() * (window.innerWidth - 200);
    const y = Math.random() * (window.innerHeight - 200) + 100;
    
    folder.style.left = x + 'px';
    folder.style.top = y + 'px';
    
    const size = item.size || 120;
    const width = size;
    const height = size / (item.aspectRatio || 1);
    
    folder.innerHTML = `
        <div class="folder-icon" style="width: ${width}px; height: ${height}px; background-image: url('${item.imageUrl}');">
        </div>
        <div class="folder-label" style="top: ${height + 10}px;">
            <div class="folder-number">ASPEN ${item.number}</div>
            <div class="folder-title">${item.title}</div>
            <div class="folder-subtitle">${item.subtitle}</div>
        </div>
    `;
    
    // Add click handler
    folder.addEventListener('click', () => openIssue(item));
    
    return folder;
}

// Open an issue
function openIssue(item) {
    const issuePane = document.getElementById('issuePane');
    const paneTitle = document.getElementById('paneTitle');
    
    if (issuePane && paneTitle) {
        paneTitle.textContent = `ASPEN ${item.number} - ${item.title}`;
        issuePane.style.display = 'flex';
        
        // Load content for this issue
        loadIssueContent(item);
    }
}

// Load issue content
function loadIssueContent(item) {
    const paneContent = document.getElementById('paneContent');
    if (!paneContent) return;
    
    paneContent.innerHTML = `
        <div style="padding: 40px; text-align: center; color: white;">
            <h2>ASPEN ${item.number}</h2>
            <h3>${item.title}</h3>
            <p>Curated by ${item.subtitle}</p>
            <br>
            <p>This issue contains various multimedia content including text, images, audio recordings, and experimental art pieces.</p>
            <br>
            <img src="${item.imageUrl}" style="max-width: 300px; max-height: 300px; object-fit: contain;" alt="Issue ${item.number}">
        </div>
    `;
}

// Close issue pane
function closeIssuePane() {
    const issuePane = document.getElementById('issuePane');
    if (issuePane) {
        issuePane.style.display = 'none';
    }
}

// Set view mode
function setViewMode(mode) {
    currentViewMode = mode;
    
    // Update button states
    document.querySelectorAll('.view-mode-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.mode === mode) {
            btn.classList.add('active');
        }
    });
    
    // Update content display based on mode
    console.log('View mode set to:', mode);
}

// Close file preview
function closeFilePreview() {
    const preview = document.getElementById('filePreviewPanel');
    if (preview) {
        preview.classList.remove('active');
    }
}

// Screensaver functionality
function startScreensaver() {
    screensaverActive = true;
    const screensaver = document.getElementById('screensaver');
    if (screensaver) {
        screensaver.style.display = 'block';
        
        // Create floating folders for screensaver
        const folders = items.slice(0, 5); // Use first 5 items
        folders.forEach((item, index) => {
            const folderEl = createScreensaverFolder(item, index);
            screensaver.appendChild(folderEl);
        });
    }
}

function createScreensaverFolder(item, index) {
    const folder = document.createElement('div');
    folder.className = 'screensaver-folder';
    folder.style.cssText = `
        position: absolute;
        width: 80px;
        height: 80px;
        background-image: url('${item.imageUrl}');
        background-size: cover;
        background-position: center;
        border-radius: 8px;
        opacity: 0.7;
        left: ${Math.random() * window.innerWidth}px;
        top: ${Math.random() * window.innerHeight}px;
        animation: float 10s ease-in-out infinite;
        animation-delay: ${index * 0.5}s;
    `;
    return folder;
}

function stopScreensaver() {
    screensaverActive = false;
    const screensaver = document.getElementById('screensaver');
    if (screensaver) {
        screensaver.style.display = 'none';
        screensaver.innerHTML = '';
    }
}

function resetScreensaverTimer() {
    if (screensaverActive) {
        stopScreensaver();
    }
    
    clearTimeout(screensaverTimeout);
    screensaverTimeout = setTimeout(startScreensaver, 30000); // 30 seconds
}

// Logo glitch effect
function initLogoGlitch() {
    const logo = document.getElementById('logo');
    if (!logo) return;
    
    let lastMouseX = 0;
    let lastMouseY = 0;
    let logoGlitchTimeout;

    document.addEventListener('mousemove', (e) => {
        const deltaX = Math.abs(e.clientX - lastMouseX);
        const deltaY = Math.abs(e.clientY - lastMouseY);
        const totalMovement = deltaX + deltaY;
        
        if (totalMovement > 100) {
            clearTimeout(logoGlitchTimeout);
            logoGlitchTimeout = setTimeout(() => {
                logo.classList.add('glitch');
                setTimeout(() => {
                    logo.classList.remove('glitch');
                }, 500);
            }, 100);
            
            lastMouseX = e.clientX;
            lastMouseY = e.clientY;
        }
    });

    logo.addEventListener('click', (e) => {
        e.preventDefault();
        logo.classList.add('glitch');
        setTimeout(() => {
            logo.classList.remove('glitch');
        }, 500);
    });
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    initDesktop();
    initLogoGlitch();
    resetScreensaverTimer();
});

// Activity detection for screensaver
document.addEventListener('mousemove', resetScreensaverTimer);
document.addEventListener('mousedown', resetScreensaverTimer);
document.addEventListener('keydown', resetScreensaverTimer);
document.addEventListener('touchstart', resetScreensaverTimer);
document.addEventListener('wheel', resetScreensaverTimer);

// ESC key to close panels
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeIssuePane();
        closeFilePreview();
        if (screensaverActive) {
            resetScreensaverTimer();
        }
    }
});

// Window resize handler
window.addEventListener('resize', () => {
    if (!screensaverActive) {
        setTimeout(initDesktop, 250);
    }
});

console.log('ASPEN Magazine Digital Archive loaded successfully!');