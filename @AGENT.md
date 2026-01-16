# Agent Build Instructions - ASPEN Magazine Archive

## Project Overview

**ASPEN Magazine Archive** - An interactive desktop-style interface showcasing all 10 issues of ASPEN Magazine (1965-1971). Built with vanilla HTML, CSS, and JavaScript (no frameworks).

---

## Project Setup

```bash
# No dependencies required - vanilla HTML/CSS/JS project
# Just clone and serve

# Make build script executable (first time only)
chmod +x build.sh
```

---

## Build Commands

**CRITICAL**: After modifying ANY file in `scripts/` or `styles/`, you MUST run:

```bash
./build.sh
```

This concatenates all JavaScript modules into `script.js`. **Never edit `script.js` directly** - it's auto-generated.

---

## Development Server

```bash
# Start local server
python3 -m http.server 8080

# Then open: http://localhost:8080
```

---

## Running Tests

```bash
# This project uses manual browser testing
# Open index.html and verify:

# 1. Desktop loads with all 10 issues + 3 About docs
# 2. Issue pane opens with correct theme on double-click
# 3. View modes switch correctly (Icons/List/Columns/Gallery)
# 4. File panels open on double-click
# 5. Screensaver activates after 30s idle (or double-press 's')
# 6. Back button navigation works
# 7. Mobile/touch interactions work
```

---

## File Structure

```
aspen-ex7/
├── build.sh              # Build script - concatenates modules → script.js
├── index.html            # Main HTML page
├── script.js             # BUILT OUTPUT (DO NOT EDIT DIRECTLY)
│
├── scripts/              # JavaScript modules (EDIT THESE)
│   ├── data/             # Data objects (issueContents, desktopItems, itemFiles, etc.)
│   ├── utils/            # Utilities (deviceDetection, storage)
│   ├── core/             # Core functionality (desktop, issuePane, viewModes, etc.)
│   └── features/         # Feature modules (fileSystem, screensaver, uiEffects, etc.)
│
├── styles/               # CSS files (26 files)
│   ├── base_layout.css   # Foundation styles
│   ├── issue_1.css - issue_10.css  # Issue-specific themes
│   └── ...               # Panel and component styles
│
└── images/               # Image assets
```

---

## Module Load Order

The build script concatenates modules in this specific order (dependencies must come first):

1. `utils/deviceDetection.js` - No dependencies
2. `core/dragMode.js` - Uses deviceDetection
3. `utils/storage.js` - No dependencies
4. `data/*` - Data objects
5. `core/*` - Core functionality (uses data)
6. `features/*` - Features (uses core)
7. `core/initialization.js` - Must be last (starts the app)

**Important**: If adding a new module, add it to the `MODULES` array in `build.sh` in the correct position.

---

## Key Learnings

- **Global scope**: All variables and functions are global (no ES6 modules)
- **Module order matters**: Defined in `build.sh` - dependencies must come first
- **Issue themes**: Applied when body has class `issue-N-active`
- **Always run `./build.sh`** after any JS changes
- CSS themes are in separate files (`issue_1.css` through `issue_10.css`)

---

## Feature Development Quality Standards

**CRITICAL**: All new features MUST meet the following requirements before being considered complete.

### Build Requirements

- [ ] Run `./build.sh` after any changes to `scripts/`
- [ ] Verify build completes without errors
- [ ] Test in browser that changes work as expected

### Browser Testing Checklist

Since this is a vanilla JS project without automated tests, manually verify:

- [ ] Desktop loads correctly with all folder icons
- [ ] Issue panes open with correct themes
- [ ] All view modes work (Icons, List, Columns, Gallery)
- [ ] File panels open and are draggable
- [ ] Screensaver activates and deactivates properly
- [ ] URL hash navigation works (back/forward buttons)
- [ ] No console errors in browser DevTools
- [ ] Mobile/touch interactions work (if applicable)

### Git Workflow Requirements

Before moving to the next feature, ALL changes must be:

1. **Committed with Clear Messages**:
   ```bash
   git add .
   git commit -m "feat(module): descriptive message following conventional commits"
   ```
   - Use conventional commit format: `feat:`, `fix:`, `docs:`, `refactor:`, `style:`
   - Include scope when applicable: `feat(screensaver):`, `fix(viewModes):`, `style(issue3):`
   - Write descriptive messages that explain WHAT changed and WHY

2. **Pushed to Remote Repository**:
   ```bash
   git push origin <branch-name>
   ```
   - Never leave completed features uncommitted
   - Push regularly to maintain backup

3. **Branch Hygiene**:
   - Work on feature branches when possible
   - Branch naming: `feature/<feature-name>`, `fix/<issue-name>`

4. **Ralph Integration**:
   - Update @fix_plan.md with new tasks before starting work
   - Mark items complete in @fix_plan.md upon completion
   - Update CLAUDE.md if development patterns change

### Documentation Requirements

1. **Code Comments**:
   - Add comments for complex logic
   - Update comments when implementation changes
   - Remove outdated comments immediately

2. **CLAUDE.md Maintenance**:
   - Update if new modules are added to build.sh
   - Keep function reference table current
   - Update file structure if it changes

3. **This File (@AGENT.md)**:
   - Update "Key Learnings" with new insights
   - Add new build patterns if discovered
   - Keep troubleshooting section current

---

## Common Tasks Reference

| Task | File to Edit | Notes |
|------|--------------|-------|
| Add item to issue | `scripts/data/issueContents.js` | Then run `./build.sh` |
| Add files to item | `scripts/data/itemFiles.js` | Then run `./build.sh` |
| Change issue theme colors | `scripts/data/issueThemes.js` + `styles/issue_N.css` | |
| Modify file panels | `scripts/features/fileSystem.js` | Then run `./build.sh` |
| Change view modes | `scripts/core/viewModes.js` | Then run `./build.sh` |
| Edit screensaver | `scripts/features/screensaver.js` | Then run `./build.sh` |
| Add new JS feature | Create in `scripts/features/` | Add to `build.sh` MODULES array |
| Change desktop layout | `scripts/core/desktop.js` | Then run `./build.sh` |

---

## Key Functions Reference

| Function | Location | Purpose |
|----------|----------|---------|
| `initDesktop()` | core/desktop.js | Initialize main desktop |
| `openIssuePane(n)` | core/issuePane.js | Open issue N |
| `closeIssuePane()` | core/issuePaneClose.js | Close current issue |
| `switchViewMode(mode)` | core/viewModes.js | Change view mode |
| `createFloatingPanel()` | features/fileSystem.js | Create file panel |
| `activateScreensaver()` | features/screensaver.js | Start screensaver |

---

## Feature Completion Checklist

Before marking ANY feature as complete, verify:

- [ ] `./build.sh` runs without errors
- [ ] Changes tested in browser (Chrome, Firefox, Safari if possible)
- [ ] No console errors in DevTools
- [ ] Mobile/touch interactions still work
- [ ] All changes committed with conventional commit messages
- [ ] All commits pushed to remote repository
- [ ] @fix_plan.md task marked as complete (if applicable)
- [ ] CLAUDE.md updated if new modules or patterns introduced
- [ ] Inline code comments added for complex logic

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Changes not appearing | Run `./build.sh` and hard refresh browser (Cmd+Shift+R) |
| Build fails | Check for syntax errors in modified files |
| Module not found | Ensure it's added to MODULES array in `build.sh` |
| Theme not applying | Verify body has `issue-N-active` class |
| Function undefined | Check module load order in `build.sh` |
| Drag not working | Check deviceDetection.js and dragMode.js |

---

**Enforcement**: AI agents should automatically run `./build.sh` after any code changes and verify the build succeeds before considering a task complete.
