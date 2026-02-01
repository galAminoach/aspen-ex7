// ------------------------------------------------------------
// structuralPlay.js
// Interactive game for Structural Play #3 by Brian O'Doherty
// ------------------------------------------------------------

// Dialogue lines from the performance
const structuralPlayDialogue = [
    { speaker: 'A', line: '"Do you know who I am?"' },
    { speaker: 'B', line: '"Do you know who I am?"' },
    { speaker: 'A', line: '"I know who you are."' },
    { speaker: 'B', line: '"I know who you are."' },
    { speaker: 'A', line: '"You know who I am."' },
    { speaker: 'B', line: '"You know who I am."' },
    { speaker: 'A', line: '"I am not who you think I am."' },
    { speaker: 'B', line: '"I am not who you think I am."' },
    { speaker: 'A', line: '"Who are you?"' },
    { speaker: 'B', line: '"Who are you?"' },
    { speaker: 'A', line: '"I am who I am."' },
    { speaker: 'B', line: '"I am who I am."' },
    { speaker: '', line: '(Five seconds of silence)' },
    { speaker: '', line: '— END —' }
];

let currentDialogueIndex = 0;
let performerAPlaced = false;
let performerBPlaced = false;

// Initialize the game when panel is opened
function initStructuralPlay(panelElement) {
    const grid = panelElement.querySelector('.game-grid');
    const performerA = panelElement.querySelector('#performerA');
    const performerB = panelElement.querySelector('#performerB');
    const cells = panelElement.querySelectorAll('.grid-cell');

    if (!grid || !performerA || !performerB) return;

    // Reset state
    currentDialogueIndex = 0;
    performerAPlaced = false;
    performerBPlaced = false;

    // Make performers draggable
    setupDragAndDrop(performerA, cells, 'A');
    setupDragAndDrop(performerB, cells, 'B');

    // Update dialogue display
    updateDialogue(panelElement);
}

function setupDragAndDrop(performer, cells, performerType) {
    performer.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', performerType);
        performer.style.opacity = '0.5';
    });

    performer.addEventListener('dragend', (e) => {
        performer.style.opacity = '1';
    });

    cells.forEach(cell => {
        cell.addEventListener('dragover', (e) => {
            e.preventDefault();
            cell.style.background = 'rgba(0, 0, 0, 0.15)';
        });

        cell.addEventListener('dragleave', (e) => {
            cell.style.background = '';
        });

        cell.addEventListener('drop', (e) => {
            e.preventDefault();
            cell.style.background = '';

            const type = e.dataTransfer.getData('text/plain');
            const performer = type === 'A' ?
                document.getElementById('performerA') :
                document.getElementById('performerB');

            if (!performer) return;

            // Check if cell is already occupied
            if (cell.querySelector('.performer')) {
                return;
            }

            // Move performer to cell
            cell.appendChild(performer);
            performer.classList.add('placed');
            cell.classList.add('occupied');

            if (type === 'A') {
                performerAPlaced = true;
            } else {
                performerBPlaced = true;
            }
        });
    });

    // Also allow click to place
    performer.addEventListener('click', (e) => {
        if (performer.classList.contains('placed')) {
            // If already placed, allow re-selecting
            const cell = performer.parentElement;
            if (cell.classList.contains('grid-cell')) {
                cell.classList.remove('occupied');
            }
            // Move back to performers area
            const performersArea = document.querySelector('.game-performers');
            if (performersArea) {
                performersArea.appendChild(performer);
                performer.classList.remove('placed');
                if (performerType === 'A') {
                    performerAPlaced = false;
                } else {
                    performerBPlaced = false;
                }
            }
        }
    });
}

function advanceDialogue() {
    currentDialogueIndex++;
    if (currentDialogueIndex >= structuralPlayDialogue.length) {
        currentDialogueIndex = 0;
    }

    // Find the game panel
    const gamePanel = document.querySelector('.game-panel-content');
    if (gamePanel) {
        updateDialogue(gamePanel.closest('.file-panel') || gamePanel.closest('.accordion-panel') || gamePanel);
    }
}

function updateDialogue(panelElement) {
    const dialogueEl = panelElement.querySelector('.game-dialogue');
    if (!dialogueEl) return;

    const current = structuralPlayDialogue[currentDialogueIndex];

    let html = '';
    if (current.speaker) {
        html += `<p class="dialogue-speaker">PERFORMER ${current.speaker}</p>`;
    }
    html += `<p class="dialogue-line">${current.line}</p>`;

    dialogueEl.innerHTML = html;

    // Animate the dialogue change
    dialogueEl.style.opacity = '0';
    setTimeout(() => {
        dialogueEl.style.transition = 'opacity 0.5s ease';
        dialogueEl.style.opacity = '1';
    }, 50);
}

function resetStructuralPlay() {
    // Find performers and move them back
    const performerA = document.getElementById('performerA');
    const performerB = document.getElementById('performerB');
    const performersArea = document.querySelector('.game-performers');
    const cells = document.querySelectorAll('.grid-cell');

    // Clear all cells
    cells.forEach(cell => {
        cell.classList.remove('occupied');
    });

    // Move performers back
    if (performerA && performersArea) {
        performersArea.appendChild(performerA);
        performerA.classList.remove('placed');
    }
    if (performerB && performersArea) {
        performersArea.appendChild(performerB);
        performerB.classList.remove('placed');
    }

    // Reset dialogue
    currentDialogueIndex = 0;
    const gamePanel = document.querySelector('.game-panel-content');
    if (gamePanel) {
        updateDialogue(gamePanel.closest('.file-panel') || gamePanel.closest('.accordion-panel') || gamePanel);
    }

    performerAPlaced = false;
    performerBPlaced = false;
}

// Watch for game panels being added to the DOM
function initStructuralPlayObserver() {
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            mutation.addedNodes.forEach((node) => {
                if (node.nodeType === 1) {
                    // Check if it's a game panel
                    if (node.classList && node.classList.contains('game-panel')) {
                        initStructuralPlay(node);
                    }
                    // Check children
                    const gamePanel = node.querySelector && node.querySelector('.game-panel');
                    if (gamePanel) {
                        initStructuralPlay(gamePanel);
                    }
                    // Also check for game-panel-content directly
                    const gameContent = node.querySelector && node.querySelector('.game-panel-content');
                    if (gameContent) {
                        initStructuralPlay(gameContent.closest('.file-panel') || gameContent.closest('.accordion-panel') || gameContent.parentElement);
                    }
                }
            });
        });
    });

    observer.observe(document.body, { childList: true, subtree: true });
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initStructuralPlayObserver);
} else {
    initStructuralPlayObserver();
}
