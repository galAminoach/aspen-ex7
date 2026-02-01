// ------------------------------------------------------------
// paintMode.js
// Coloring book feature - paint on the page with issue colors
// ------------------------------------------------------------

let paintModeActive = false;
let paintCanvas = null;
let paintCtx = null;
let isPainting = false;
let lastX = 0;
let lastY = 0;
let brushSize = 20;

// Get the current issue's paint color (accent color)
function getPaintColor() {
    if (currentIssueNumber && issueThemes[currentIssueNumber]) {
        return issueThemes[currentIssueNumber].accentColor;
    }
    // Default color for desktop (no issue open)
    return '#FF6B00';
}

// Initialize paint mode
function initPaintMode() {
    // Create canvas overlay
    paintCanvas = document.createElement('canvas');
    paintCanvas.id = 'paintCanvas';
    paintCanvas.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        pointer-events: none;
        z-index: 99999;
        opacity: 0.7;
    `;
    document.body.appendChild(paintCanvas);

    // Set canvas size
    resizePaintCanvas();
    paintCtx = paintCanvas.getContext('2d');

    // Listen for window resize
    window.addEventListener('resize', resizePaintCanvas);
}

function resizePaintCanvas() {
    if (paintCanvas) {
        // Store existing drawing
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');
        tempCanvas.width = paintCanvas.width;
        tempCanvas.height = paintCanvas.height;
        if (paintCanvas.width > 0 && paintCanvas.height > 0) {
            tempCtx.drawImage(paintCanvas, 0, 0);
        }

        // Resize
        paintCanvas.width = window.innerWidth;
        paintCanvas.height = window.innerHeight;

        // Restore drawing
        if (tempCanvas.width > 0 && tempCanvas.height > 0) {
            paintCtx = paintCanvas.getContext('2d');
            paintCtx.drawImage(tempCanvas, 0, 0);
        }
    }
}

// Toggle paint mode
function togglePaintMode() {
    paintModeActive = !paintModeActive;

    if (paintModeActive) {
        enablePaintMode();
    } else {
        disablePaintMode();
    }

    return paintModeActive;
}

function enablePaintMode() {
    if (!paintCanvas) {
        initPaintMode();
    }

    paintCanvas.style.pointerEvents = 'auto';
    document.body.classList.add('paint-mode-active');

    // Add paint event listeners
    paintCanvas.addEventListener('mousedown', startPainting);
    paintCanvas.addEventListener('mousemove', paint);
    paintCanvas.addEventListener('mouseup', stopPainting);
    paintCanvas.addEventListener('mouseleave', stopPainting);

    // Touch support
    paintCanvas.addEventListener('touchstart', handleTouchStart);
    paintCanvas.addEventListener('touchmove', handleTouchMove);
    paintCanvas.addEventListener('touchend', stopPainting);

    // Show paint indicator
    showPaintIndicator();
}

function disablePaintMode() {
    if (paintCanvas) {
        paintCanvas.style.pointerEvents = 'none';

        // Remove event listeners
        paintCanvas.removeEventListener('mousedown', startPainting);
        paintCanvas.removeEventListener('mousemove', paint);
        paintCanvas.removeEventListener('mouseup', stopPainting);
        paintCanvas.removeEventListener('mouseleave', stopPainting);
        paintCanvas.removeEventListener('touchstart', handleTouchStart);
        paintCanvas.removeEventListener('touchmove', handleTouchMove);
        paintCanvas.removeEventListener('touchend', stopPainting);
    }

    document.body.classList.remove('paint-mode-active');
    hidePaintIndicator();
}

function startPainting(e) {
    isPainting = true;
    [lastX, lastY] = [e.offsetX, e.offsetY];

    // Draw a dot at click point
    paintCtx.beginPath();
    paintCtx.arc(lastX, lastY, brushSize / 2, 0, Math.PI * 2);
    paintCtx.fillStyle = getPaintColor();
    paintCtx.fill();
}

function paint(e) {
    if (!isPainting) return;

    const color = getPaintColor();

    paintCtx.beginPath();
    paintCtx.moveTo(lastX, lastY);
    paintCtx.lineTo(e.offsetX, e.offsetY);
    paintCtx.strokeStyle = color;
    paintCtx.lineWidth = brushSize;
    paintCtx.lineCap = 'round';
    paintCtx.lineJoin = 'round';
    paintCtx.stroke();

    [lastX, lastY] = [e.offsetX, e.offsetY];
}

function stopPainting() {
    isPainting = false;
}

// Touch handlers
function handleTouchStart(e) {
    e.preventDefault();
    const touch = e.touches[0];
    const rect = paintCanvas.getBoundingClientRect();
    isPainting = true;
    lastX = touch.clientX - rect.left;
    lastY = touch.clientY - rect.top;

    // Draw a dot at touch point
    paintCtx.beginPath();
    paintCtx.arc(lastX, lastY, brushSize / 2, 0, Math.PI * 2);
    paintCtx.fillStyle = getPaintColor();
    paintCtx.fill();
}

function handleTouchMove(e) {
    if (!isPainting) return;
    e.preventDefault();

    const touch = e.touches[0];
    const rect = paintCanvas.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;

    const color = getPaintColor();

    paintCtx.beginPath();
    paintCtx.moveTo(lastX, lastY);
    paintCtx.lineTo(x, y);
    paintCtx.strokeStyle = color;
    paintCtx.lineWidth = brushSize;
    paintCtx.lineCap = 'round';
    paintCtx.lineJoin = 'round';
    paintCtx.stroke();

    [lastX, lastY] = [x, y];
}

// Clear the canvas
function clearPaintCanvas() {
    if (paintCtx && paintCanvas) {
        paintCtx.clearRect(0, 0, paintCanvas.width, paintCanvas.height);
    }
}

// Paint mode indicator
function showPaintIndicator() {
    let indicator = document.getElementById('paintIndicator');
    if (!indicator) {
        indicator = document.createElement('div');
        indicator.id = 'paintIndicator';
        indicator.innerHTML = `
            <div class="paint-indicator-content">
                <span class="paint-brush-icon">🖌️</span>
                <span class="paint-label">PAINT MODE</span>
                <div class="paint-controls">
                    <button class="paint-btn clear-btn" onclick="clearPaintCanvas()" title="Clear canvas">Clear</button>
                    <button class="paint-btn exit-btn" onclick="togglePaintMode()" title="Exit paint mode">Exit</button>
                </div>
            </div>
        `;
        document.body.appendChild(indicator);
    }
    indicator.style.display = 'flex';
    updatePaintIndicatorColor();
}

function hidePaintIndicator() {
    const indicator = document.getElementById('paintIndicator');
    if (indicator) {
        indicator.style.display = 'none';
    }
}

function updatePaintIndicatorColor() {
    const indicator = document.getElementById('paintIndicator');
    if (indicator) {
        const color = getPaintColor();
        indicator.style.setProperty('--paint-color', color);
    }
}

// Update paint color when issue changes
function updatePaintColorForIssue() {
    if (paintModeActive) {
        updatePaintIndicatorColor();
    }
}

// Keyboard shortcut: Press 'P' to toggle paint mode
document.addEventListener('keydown', (e) => {
    // Don't trigger if typing in an input
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    if (e.key === 'p' || e.key === 'P') {
        togglePaintMode();
    }

    // Press 'C' to clear canvas while in paint mode
    if ((e.key === 'c' || e.key === 'C') && paintModeActive) {
        clearPaintCanvas();
    }

    // Bracket keys to adjust brush size
    if (e.key === '[' && paintModeActive) {
        brushSize = Math.max(5, brushSize - 5);
    }
    if (e.key === ']' && paintModeActive) {
        brushSize = Math.min(100, brushSize + 5);
    }
});

// ============================================
// COLORING BOOK PANEL PAINTING
// Paint directly on coloring book panels with light blue
// ============================================

const coloringBookBrushColor = 'rgba(135, 206, 235, 0.4)'; // Light blue with 40% opacity
const coloringBookBrushSize = 12;

// Add paint canvas to a coloring book panel
function addPaintCanvasToPanel(panel) {
    // Try different content containers for different view modes
    let content = panel.querySelector('.panel-content') ||
                  panel.querySelector('.panel-body') ||
                  panel.querySelector('.gallery-panel-display') ||
                  panel.querySelector('.file-content-preview') ||
                  panel.querySelector('.content-wrapper') ||
                  panel; // fallback to panel itself

    if (content.querySelector('.coloring-canvas')) return;

    // Create canvas
    const canvas = document.createElement('canvas');
    canvas.className = 'coloring-canvas';

    // Position canvas over the content with brush circle cursor
    canvas.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: auto;
        z-index: 10;
        cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'%3E%3Ccircle cx='16' cy='16' r='10' fill='none' stroke='%23000' stroke-width='1'/%3E%3C/svg%3E") 16 16, crosshair;
    `;

    // Ensure content is positioned for absolute canvas
    content.style.position = 'relative';
    content.appendChild(canvas);

    // Set canvas size to match content
    const resizeCanvas = () => {
        const rect = content.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.height;
    };
    resizeCanvas();

    // Get context
    const ctx = canvas.getContext('2d');
    let isDrawing = false;
    let lastX = 0;
    let lastY = 0;

    // Mouse events
    canvas.addEventListener('mousedown', (e) => {
        isDrawing = true;
        const rect = canvas.getBoundingClientRect();
        lastX = e.clientX - rect.left;
        lastY = e.clientY - rect.top;

        // Draw dot at start
        ctx.beginPath();
        ctx.arc(lastX, lastY, coloringBookBrushSize / 2, 0, Math.PI * 2);
        ctx.fillStyle = coloringBookBrushColor;
        ctx.fill();
    });

    canvas.addEventListener('mousemove', (e) => {
        if (!isDrawing) return;

        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        ctx.beginPath();
        ctx.moveTo(lastX, lastY);
        ctx.lineTo(x, y);
        ctx.strokeStyle = coloringBookBrushColor;
        ctx.lineWidth = coloringBookBrushSize;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();

        lastX = x;
        lastY = y;
    });

    canvas.addEventListener('mouseup', () => { isDrawing = false; });
    canvas.addEventListener('mouseleave', () => { isDrawing = false; });

    // Touch events
    canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        isDrawing = true;
        const touch = e.touches[0];
        const rect = canvas.getBoundingClientRect();
        lastX = touch.clientX - rect.left;
        lastY = touch.clientY - rect.top;

        ctx.beginPath();
        ctx.arc(lastX, lastY, coloringBookBrushSize / 2, 0, Math.PI * 2);
        ctx.fillStyle = coloringBookBrushColor;
        ctx.fill();
    });

    canvas.addEventListener('touchmove', (e) => {
        if (!isDrawing) return;
        e.preventDefault();

        const touch = e.touches[0];
        const rect = canvas.getBoundingClientRect();
        const x = touch.clientX - rect.left;
        const y = touch.clientY - rect.top;

        ctx.beginPath();
        ctx.moveTo(lastX, lastY);
        ctx.lineTo(x, y);
        ctx.strokeStyle = coloringBookBrushColor;
        ctx.lineWidth = coloringBookBrushSize;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();

        lastX = x;
        lastY = y;
    });

    canvas.addEventListener('touchend', () => { isDrawing = false; });

    // Handle resize
    const resizeObserver = new ResizeObserver(() => {
        // Store drawing
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');
        tempCanvas.width = canvas.width;
        tempCanvas.height = canvas.height;
        if (canvas.width > 0 && canvas.height > 0) {
            tempCtx.drawImage(canvas, 0, 0);
        }

        // Resize
        resizeCanvas();

        // Restore drawing
        if (tempCanvas.width > 0 && tempCanvas.height > 0) {
            ctx.drawImage(tempCanvas, 0, 0);
        }
    });
    resizeObserver.observe(content);
}

// Initialize coloring book painting for existing and new panels
function initColoringBookPainting() {
    // Add to existing coloring book panels (both floating panels and accordion panels)
    document.querySelectorAll('.file-panel.coloring-book-panel, .accordion-panel.coloring-book-panel, .coloring-book-panel').forEach(panel => {
        addPaintCanvasToPanel(panel);
    });

    // Watch for new panels being added
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            mutation.addedNodes.forEach((node) => {
                if (node.nodeType === 1) { // Element node
                    if (node.classList && node.classList.contains('coloring-book-panel')) {
                        addPaintCanvasToPanel(node);
                    }
                    // Also check children for any type of coloring book panel
                    node.querySelectorAll && node.querySelectorAll('.coloring-book-panel').forEach(panel => {
                        addPaintCanvasToPanel(panel);
                    });
                }
            });
        });
    });

    observer.observe(document.body, { childList: true, subtree: true });
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initColoringBookPainting);
} else {
    initColoringBookPainting();
}
