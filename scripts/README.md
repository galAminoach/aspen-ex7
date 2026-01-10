# ASPEN Magazine - Modular Scripts

This directory contains the modular JavaScript files split from `script-old.js`.

## Directory Structure

```
scripts/
├── data/           # Data objects and content
│   ├── issueContents.js
│   ├── desktopItems.js
│   ├── itemFiles.js
│   ├── issueDescriptions.js
│   └── issueThemes.js
├── utils/          # Utility functions
│   ├── deviceDetection.js
│   └── storage.js
├── core/           # Core application logic
│   ├── dragMode.js
│   ├── descriptionPanel.js
│   ├── viewsPanel.js
│   ├── desktop.js
│   ├── issuePane.js
│   ├── issuePaneClose.js
│   ├── viewModes.js
│   └── initialization.js
└── features/       # Feature modules
    ├── fileSystem.js
    ├── filePreview.js
    ├── screensaver.js
    └── uiEffects.js
```

## Module Descriptions

### utils/deviceDetection.js
Mobile/tablet detection and touch capability
- Lines 1-31 from original

### core/dragMode.js
Global drag mode for mobile devices
- Lines 32-95 from original

### utils/storage.js
Position saving/loading with localStorage
- Lines 96-131 from original

### data/issueContents.js
Issue contents data structure
- Lines 132-285 from original

### data/desktopItems.js
Desktop items array for main page
- Lines 286-302 from original

### data/itemFiles.js
Item files database (documents per issue item)
- Lines 303-2994 from original

### data/issueDescriptions.js
Issue descriptions shown in panels
- Lines 2995-3058 from original

### core/descriptionPanel.js
Issue description panel functions
- Lines 3059-3120 from original

### core/viewsPanel.js
Views panel (view mode selector)
- Lines 3121-3271 from original

### core/desktop.js
Desktop initialization, folder positioning, selection
- Lines 3272-3903 from original

### data/issueThemes.js
Issue themes and visual identity
- Lines 3904-4457 from original

### core/issuePane.js
Open issue pane functionality
- Lines 4458-4928 from original

### core/viewModes.js
View modes: icons, list, columns, gallery
- Lines 4929-6667 from original

### core/issuePaneClose.js
Close issue pane and related functions
- Lines 6668-7784 from original

### features/fileSystem.js
File system: panels, dragging, display modes
- Lines 7785-9825 from original

### features/filePreview.js
File preview close and navigation
- Lines 9826-9977 from original

### features/screensaver.js
Screensaver system with bouncing folders
- Lines 9978-10269 from original

### features/uiEffects.js
UI effects: logo glitch on mouse movement
- Lines 10270-10342 from original

### core/initialization.js
Page initialization and URL hash navigation
- Lines 10343-10659 from original

## Building

To build `script.js` from these modules:

```bash
./build.sh          # Build from modules
./build.sh original # Use script-old.js directly (fallback)
```

## Editing

1. Edit the module files in this directory
2. Run `./build.sh` to rebuild script.js
3. Test in browser

## Important Notes

- The modules are concatenated in a specific order (dependencies matter)
- Do NOT add import/export statements - these are plain JS files
- Variables and functions are in global scope (no module isolation)
- After editing, always rebuild and test before committing
