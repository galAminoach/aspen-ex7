# Ralph Fix Plan - ASPEN Magazine Archive

## High Priority

- [ ] **#1: Consistent Screensaver** - Make the screensaver look the same as the home page screensaver across all pages, no matter the current page
- [ ] **#2: Mobile Icons Broken** - Fix mobile view broken icons after force refresh (shows `?` instead of actual images)
- [ ] **#3: Mobile Scrolling Issues** - Fix mobile scrolling: stuck after single scroll, enable scrolling inside opened window panels

## Medium Priority

- [ ] **#4: Issue Opening Animations** - Create unique opening animations per issue theme (for all view modes, each issue should have distinct animation)
- [ ] **#5: Consolidate View Modes** - Remove duplicate view mode implementation (desktop vs issue) - use the issue's implementation for both
- [ ] **#6: Consistent Issue Icons** - Make issue icons look the same across all views while keeping distinct home page styling (e.g., issue 7's dog-ear fold should apply to all items in that issue)
- [ ] **#7: View-Specific Item Opening** - Create distinct item-opening mechanics for list/column/gallery views (like macOS Finder behavior)

## Low Priority

- [ ] **#8: FloatingPanel Position** - Fix `floatingPanelsContainer` position for columns/list views (open at top-right instead of top-left)
- [ ] **#9: View Buttons After Back** - Fix view mode buttons becoming unusable after browser back navigation without refresh
- [ ] **#10: Icon Labels on Hover** - Show icon labels on hover/selected in icon-view mode

## Completed

(none yet)

## Questions

(add questions here if blocked)

## Notes

- Run `./build.sh` after any JS changes in `scripts/`
- Test in browser after each fix (Chrome DevTools for mobile testing)
- Reference `CLAUDE.md` for architecture details and module locations
- Reference `my-requirements.md` for original requirement descriptions
