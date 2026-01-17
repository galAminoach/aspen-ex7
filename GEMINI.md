# CLAUDE.md - Project Context for AI Assistants

## Build Hook (IMPORTANT)

**After modifying any file in `scripts/` or `styles/`, you MUST run:**

```bash
./build.sh
```

This concatenates all JavaScript modules into `script.js`. Always verify the build succeeds before considering a task complete.

---

## Project Overview

**ASPEN Magazine Archive** - An interactive desktop-style interface showcasing all 10 issues of ASPEN Magazine (1965-1971).

Key features:
- Desktop with clickable folder icons for each issue
- Each issue has unique theme (colors, fonts, animations)
- View modes: Icons, List, Columns, Gallery
- File panels open on double-click
- Screensaver with bouncing folders
- Mobile/touch support with drag mode

---

## File Structure

```
week7/
├── build.sh              # Build script - concatenates modules → script.js
├── index.html            # Main HTML page
├── script.js             # BUILT OUTPUT (DO NOT EDIT DIRECTLY)
│
├── scripts/              # JavaScript modules (EDIT THESE)
│   ├── data/             # Data objects
│   │   ├── issueContents.js      # Items in each issue
│   │   ├── desktopItems.js       # Desktop folder icons
│   │   ├── itemFiles.js          # Files attached to items (2600+ lines)
│   │   ├── issueDescriptions.js  # Issue description text
│   │   └── issueThemes.js        # Theme colors/styles per issue
│   │
│   ├── utils/            # Utilities
│   │   ├── deviceDetection.js    # Mobile/tablet/touch detection
│   │   └── storage.js            # localStorage for positions
│   │
│   ├── core/             # Core functionality
│   │   ├── dragMode.js           # Global drag mode for mobile
│   │   ├── descriptionPanel.js   # Issue description panel
│   │   ├── viewsPanel.js         # View mode selector panel
│   │   ├── desktop.js            # Desktop init, folder positioning
│   │   ├── issuePane.js          # Open issue pane
│   │   ├── issuePaneClose.js     # Close issue pane
│   │   ├── viewModes.js          # Icons/List/Columns/Gallery modes
│   │   └── initialization.js     # Page init, URL hash navigation
│   │
│   ├── features/         # Feature modules
│   │   ├── fileSystem.js         # File panels, dragging, display
│   │   ├── filePreview.js        # File preview navigation
│   │   ├── screensaver.js        # Bouncing folders screensaver
│   │   └── uiEffects.js          # Logo glitch effect
│   │
│   └── README.md         # Module documentation
│
├── styles/               # CSS files (26 files)
│   ├── base_layout.css           # Foundation styles
│   ├── desktop_*.css             # Desktop styles
│   ├── issue_1.css - issue_10.css # Issue-specific themes
│   ├── panels.css                # Panel styles
│   ├── *_panel.css               # Specific panel types
│   ├── view_modes.css            # View mode styles
│   └── screensaver.css           # Screensaver styles
│
└── images/               # Image assets
    └── issue3/           # Issue 3 specific images
```

---

## Development Workflow

1. **Edit source files** in `scripts/` or `styles/`
2. **Run build**: `./build.sh`
3. **Test locally**: `python3 -m http.server 8080`
4. **Open**: http://localhost:8080

---

## Architecture Notes

### JavaScript
- **Global scope**: All variables and functions are global (no ES6 modules)
- **Module order matters**: Defined in `build.sh` - dependencies must come first
- **Never edit `script.js`**: It's auto-generated from modules

### Module Load Order (from build.sh)
1. `utils/deviceDetection.js` - No dependencies
2. `core/dragMode.js` - Uses deviceDetection
3. `utils/storage.js` - No dependencies
4. `data/*` - Data objects
5. `core/*` - Core functionality (uses data)
6. `features/*` - Features (uses core)
7. `core/initialization.js` - Must be last (starts the app)

### CSS
- Issue themes (`issue_1.css` - `issue_10.css`) apply when body has class `issue-N-active`
- Panel styles are modular by panel type

---

## Key Functions

| Function | Location | Purpose |
|----------|----------|---------|
| `initDesktop()` | core/desktop.js | Initialize main desktop |
| `openIssuePane(n)` | core/issuePane.js | Open issue N |
| `closeIssuePane()` | core/issuePaneClose.js | Close current issue |
| `switchViewMode(mode)` | core/viewModes.js | Change view mode |
| `createFloatingPanel()` | features/fileSystem.js | Create file panel |
| `activateScreensaver()` | features/screensaver.js | Start screensaver |

---

## Common Tasks

### Add a new item to an issue
Edit `scripts/data/issueContents.js`

### Change issue theme colors
Edit `scripts/data/issueThemes.js` and `styles/issue_N.css`

### Modify file panel behavior
Edit `scripts/features/fileSystem.js`

### Change view mode layout
Edit `scripts/core/viewModes.js`

### Add new screensaver behavior
Edit `scripts/features/screensaver.js`

---

## Testing Checklist

After changes, verify:
- [ ] Desktop loads with all 10 issues + 3 About docs
- [ ] Issue pane opens with correct theme
- [ ] View modes switch correctly (Icons/List/Columns/Gallery)
- [ ] File panels open on double-click
- [ ] Screensaver activates after 30s idle (or double-press 's')
- [ ] Back button navigation works
