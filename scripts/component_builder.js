/**
 * Component Builder - Interactive Functionality
 * Issue 4 McLuhan Theme
 */

class ComponentBuilder {
    constructor() {
        this.currentZoom = 100;
        this.currentViewport = 'desktop-1440';
        this.activeVariant = 'brand-aware';
        this.expandedSections = new Set(['refs']);

        this.init();
    }

    init() {
        this.setupCollapsibleSections();
        this.setupTreeItems();
        this.setupCanvasControls();
        this.setupVariantTabs();
        this.setupActions();
        this.setupKeyboardShortcuts();

        console.log('Component Builder initialized');
    }

    /* ============================================
       COLLAPSIBLE SECTIONS
    ============================================ */

    setupCollapsibleSections() {
        const sectionButtons = document.querySelectorAll('.section-header .collapse-btn');

        sectionButtons.forEach(button => {
            const section = button.dataset.section;

            // Set initial state
            if (this.expandedSections.has(section)) {
                button.dataset.expanded = 'true';
                const content = document.getElementById(`${section}-content`);
                if (content) {
                    content.classList.remove('collapsed');
                }
            }

            button.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggleSection(section);
            });
        });
    }

    toggleSection(section) {
        const button = document.querySelector(`[data-section="${section}"]`);
        const content = document.getElementById(`${section}-content`);

        if (!button || !content) return;

        const isExpanded = this.expandedSections.has(section);

        if (isExpanded) {
            this.expandedSections.delete(section);
            button.dataset.expanded = 'false';
            content.classList.add('collapsed');
        } else {
            this.expandedSections.add(section);
            button.dataset.expanded = 'true';
            content.classList.remove('collapsed');
        }
    }

    /* ============================================
       TREE ITEMS
    ============================================ */

    setupTreeItems() {
        // Add button functionality
        const addButtons = document.querySelectorAll('.add-btn');
        addButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const type = btn.dataset.type;
                this.addTreeItem(type);
            });
        });

        // Menu button functionality
        const menuButtons = document.querySelectorAll('.menu-btn');
        menuButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.showContextMenu(btn);
            });
        });

        // Tree item clicks
        const treeRows = document.querySelectorAll('.tree-row');
        treeRows.forEach(row => {
            row.addEventListener('click', () => {
                this.selectTreeItem(row);
            });
        });
    }

    addTreeItem(type) {
        const timestamp = Date.now();
        const name = type === 'ref' ? `NewRef${timestamp}` : `NewProp${timestamp}`;

        console.log(`Adding new ${type}: ${name}`);

        // Create chromatic flash effect
        this.triggerChromaticFlash();

        // Here you would add the actual tree item to the DOM
        // For now, just log it
        alert(`Added new ${type}: ${name}`);
    }

    selectTreeItem(row) {
        // Remove previous selection
        document.querySelectorAll('.tree-row').forEach(r => {
            r.style.background = '';
        });

        // Add selection
        row.style.background = 'rgba(0, 71, 171, 0.1)';

        const itemName = row.querySelector('.item-name').textContent;
        console.log('Selected:', itemName);
    }

    showContextMenu(button) {
        console.log('Show context menu');
        // Simple alert for demo - in production, show actual context menu
        const options = ['Edit', 'Duplicate', 'Delete', 'Rename'];
        const choice = prompt(`Choose action:\n${options.join('\n')}`);
        if (choice) {
            console.log('Action:', choice);
        }
    }

    /* ============================================
       CANVAS CONTROLS
    ============================================ */

    setupCanvasControls() {
        // Zoom control
        const zoomSelect = document.querySelector('.zoom-select');
        if (zoomSelect) {
            zoomSelect.addEventListener('change', (e) => {
                const zoom = parseInt(e.target.value);
                this.setZoom(zoom);
            });
        }

        // Viewport control
        const viewportSelect = document.querySelector('.viewport-select');
        if (viewportSelect) {
            viewportSelect.addEventListener('change', (e) => {
                const viewport = e.target.value;
                this.setViewport(viewport);
            });
        }

        // Component selector
        const componentSelect = document.querySelector('.component-selector');
        if (componentSelect) {
            componentSelect.addEventListener('change', (e) => {
                this.loadComponent(e.target.value);
            });
        }

        // Refresh button
        const refreshBtn = document.querySelector('.canvas-btn[title="Refresh"]');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => {
                this.refreshPreview();
            });
        }
    }

    setZoom(zoom) {
        this.currentZoom = zoom;
        const content = document.getElementById('canvasContent');
        if (content) {
            content.style.transform = `scale(${zoom / 100})`;
            content.style.transformOrigin = 'center center';
        }
        console.log('Zoom:', zoom + '%');

        this.triggerChromaticFlash();
    }

    setViewport(viewport) {
        this.currentViewport = viewport;
        const content = document.getElementById('canvasContent');

        if (content) {
            // Adjust width based on viewport
            const widths = {
                'Mobile 375': '375px',
                'Tablet 768': '768px',
                'Desktop 1440': '1440px',
                'Wide 1920': '1920px'
            };

            const width = widths[viewport] || '1440px';
            content.style.maxWidth = width;
        }

        console.log('Viewport:', viewport);
        this.triggerChromaticFlash();
    }

    loadComponent(componentName) {
        console.log('Loading component:', componentName);
        this.triggerChromaticFlash();

        // Simulate loading
        const preview = document.querySelector('.component-preview');
        if (preview) {
            preview.style.opacity = '0.5';
            setTimeout(() => {
                preview.style.opacity = '1';
            }, 300);
        }
    }

    refreshPreview() {
        console.log('Refreshing preview...');
        const canvasContent = document.getElementById('canvasContent');

        if (canvasContent) {
            // Animate refresh
            canvasContent.style.animation = 'issue4ViewTransition 0.4s ease';

            setTimeout(() => {
                canvasContent.style.animation = '';
            }, 400);
        }

        this.triggerChromaticFlash();
    }

    /* ============================================
       VARIANT MANAGEMENT
    ============================================ */

    setupVariantTabs() {
        const tabs = document.querySelectorAll('.tab');

        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                this.switchVariant(tab.dataset.variant);
            });
        });

        // Add variant button
        const addVariantBtn = document.querySelector('.add-variant-btn');
        if (addVariantBtn) {
            addVariantBtn.addEventListener('click', () => {
                this.addVariant();
            });
        }
    }

    switchVariant(variantId) {
        // Update active tab
        document.querySelectorAll('.tab').forEach(tab => {
            tab.classList.remove('active');
        });

        const activeTab = document.querySelector(`[data-variant="${variantId}"]`);
        if (activeTab) {
            activeTab.classList.add('active');
        }

        this.activeVariant = variantId;
        console.log('Switched to variant:', variantId);

        this.triggerChromaticFlash();
    }

    addVariant() {
        const name = prompt('Enter variant name:');
        if (name) {
            console.log('Adding variant:', name);

            // Create new tab
            const tabsList = document.querySelector('.tabs-list');
            const newTab = document.createElement('button');
            newTab.className = 'tab';
            newTab.dataset.variant = name.toLowerCase().replace(/\s+/g, '-');
            newTab.textContent = name;

            newTab.addEventListener('click', () => {
                this.switchVariant(newTab.dataset.variant);
            });

            tabsList.appendChild(newTab);

            this.triggerChromaticFlash();
        }
    }

    /* ============================================
       ACTIONS
    ============================================ */

    setupActions() {
        // Generate variant
        const generateBtn = document.querySelector('.generate-btn');
        if (generateBtn) {
            generateBtn.addEventListener('click', () => {
                this.generateVariant();
            });
        }

        // Enhance
        const enhanceBtn = document.querySelector('.enhance-btn');
        if (enhanceBtn) {
            enhanceBtn.addEventListener('click', () => {
                this.enhanceVariant();
            });
        }

        // Testing
        const testingBtn = document.querySelector('.testing-btn');
        if (testingBtn) {
            testingBtn.addEventListener('click', () => {
                this.runTests();
            });
        }
    }

    generateVariant() {
        console.log('Generating variant...');

        const btn = document.querySelector('.generate-btn');
        if (btn) {
            btn.innerHTML = '<span class="icon">⚡</span> Generating...';
            btn.disabled = true;

            // Simulate generation
            setTimeout(() => {
                btn.innerHTML = '<span class="icon">⚡</span> Generate variant';
                btn.disabled = false;

                this.updateCodeEditor();
                this.triggerChromaticFlash();
            }, 2000);
        }
    }

    enhanceVariant() {
        console.log('Enhancing variant...');

        const btn = document.querySelector('.enhance-btn');
        if (btn) {
            btn.innerHTML = '<span class="icon">✨</span> Enhancing...';
            btn.disabled = true;

            // Simulate enhancement
            setTimeout(() => {
                btn.innerHTML = '<span class="icon">✨</span> Enhance';
                btn.disabled = false;

                this.triggerChromaticFlash();
                alert('Variant enhanced with AI optimizations!');
            }, 1500);
        }
    }

    runTests() {
        console.log('Running tests...');

        const btn = document.querySelector('.testing-btn');
        if (btn) {
            let progress = 0;
            const total = 342;

            const interval = setInterval(() => {
                progress += Math.floor(Math.random() * 20) + 5;
                if (progress >= total) {
                    progress = total;
                    clearInterval(interval);
                    btn.innerHTML = '<span class="icon">✓</span> Tests complete';
                    setTimeout(() => {
                        btn.innerHTML = '<span class="icon">○</span> Testing... 4/342';
                    }, 2000);
                } else {
                    btn.innerHTML = `<span class="icon">○</span> Testing... ${progress}/${total}`;
                }
            }, 100);
        }

        this.animateTestResults();
    }

    animateTestResults() {
        const testItems = document.querySelectorAll('.test-item');

        testItems.forEach((item, index) => {
            setTimeout(() => {
                item.style.animation = 'issue4ViewTransition 0.3s ease';
                setTimeout(() => {
                    item.style.animation = '';
                }, 300);
            }, index * 100);
        });
    }

    updateCodeEditor() {
        console.log('Updating code editor...');

        const codeContent = document.querySelector('.code-content');
        if (codeContent) {
            codeContent.style.animation = 'issue4ViewTransition 0.3s ease';
            setTimeout(() => {
                codeContent.style.animation = '';
            }, 300);
        }
    }

    /* ============================================
       EFFECTS
    ============================================ */

    triggerChromaticFlash() {
        const body = document.body;

        // Add flash class
        body.style.animation = 'issue4ClickFlash 0.2s ease';

        setTimeout(() => {
            body.style.animation = '';
        }, 200);
    }

    /* ============================================
       KEYBOARD SHORTCUTS
    ============================================ */

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Cmd/Ctrl + R - Refresh preview
            if ((e.metaKey || e.ctrlKey) && e.key === 'r') {
                e.preventDefault();
                this.refreshPreview();
            }

            // Cmd/Ctrl + G - Generate variant
            if ((e.metaKey || e.ctrlKey) && e.key === 'g') {
                e.preventDefault();
                this.generateVariant();
            }

            // Cmd/Ctrl + T - Run tests
            if ((e.metaKey || e.ctrlKey) && e.key === 't') {
                e.preventDefault();
                this.runTests();
            }

            // Cmd/Ctrl + E - Enhance
            if ((e.metaKey || e.ctrlKey) && e.key === 'e') {
                e.preventDefault();
                this.enhanceVariant();
            }

            // Cmd/Ctrl + + - Zoom in
            if ((e.metaKey || e.ctrlKey) && e.key === '=') {
                e.preventDefault();
                const newZoom = Math.min(this.currentZoom + 25, 200);
                this.setZoom(newZoom);
                document.querySelector('.zoom-select').value = newZoom + '%';
            }

            // Cmd/Ctrl + - - Zoom out
            if ((e.metaKey || e.ctrlKey) && e.key === '-') {
                e.preventDefault();
                const newZoom = Math.max(this.currentZoom - 25, 50);
                this.setZoom(newZoom);
                document.querySelector('.zoom-select').value = newZoom + '%';
            }
        });
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.componentBuilder = new ComponentBuilder();
});

// Prevent default zoom on Cmd/Ctrl + +/-
window.addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
    }
}, { passive: false });
