# Folder Frame Silhouettes System

## Overview

The Folder Frame Silhouettes System creates **10 distinct visual identities** for each ASPEN magazine issue by applying unique shapes, borders, shadows, and hover effects to folder containers on the desktop interface.

This system goes beyond simple cover image differentiation to create memorable, tactile interactions that reflect each issue's thematic identity.

---

## Design Philosophy

Each folder frame is designed to:

1. **Not rely solely on cover images** - The frame itself tells a story
2. **Reflect the issue's theme** - Black Box is sharp and rigid, Pop Art is rounded and playful
3. **Create distinct silhouettes** - Immediately recognizable shapes (tabs, notches, warped edges)
4. **Provide tactile feedback** - Signature hover animations give each issue personality
5. **Maintain accessibility** - Keyboard focus styles and reduced-motion support

---

## Technical Implementation

### Architecture

The system uses:

- **CSS Custom Properties** for maintainability and easy customization
- **Pseudo-elements** (`::before`, `::after`) for decorative shapes without extra HTML
- **CSS clip-path** for complex silhouettes (clipped corners, envelopes)
- **CSS animations** for signature hover effects
- **Cascade layering** to override base styles per issue

### Key CSS Variables

```css
.folder-icon {
    --frame-radius: 8px;              /* Border radius */
    --frame-clip-path: none;          /* Complex shapes */
    --frame-stroke-width: 2px;        /* Border width */
    --frame-stroke-color: rgba(...);  /* Border color */
    --frame-shadow: ...;              /* Box shadow / depth */
    --frame-bg: #e8e9eb;              /* Background color */
    --fx-opacity: 0;                  /* Effect opacity */
    --fx-color: rgba(...);            /* Effect color */
}
```

---

## Issue-by-Issue Breakdown

### Issue 1: Black Box
**Theme:** Bold monochrome with blue accent
**Frame Style:** Sharp, minimal, rigid

**Silhouette:**
- Almost sharp rectangle (2px radius)
- 3px thick border with subtle white stroke
- Thick, hard-edged shadow (rigid depth cue)

**Hover Effect:**
- **Glossy edge glint** - A shine sweeps across the surface like polished metal
- Animation: `glossyGlint` - horizontal gradient sweep

**CSS Highlights:**
```css
--frame-radius: 2px;
--frame-shadow: 0 4px 0 rgba(0, 0, 0, 0.9), /* Hard stepped shadow */
                0 8px 12px rgba(0, 0, 0, 0.7);
```

---

### Issue 2: White Box
**Theme:** Soft, minimal, zen-like
**Frame Style:** Gentle, rounded, refined

**Silhouette:**
- Soft rounded corners (12px radius)
- 1px hairline border
- Minimal shadow with inner highlight

**Hover Effect:**
- **Inner emboss** - The frame appears to press inward slightly
- Subtle inset shadow creates tactile depth

**CSS Highlights:**
```css
--frame-radius: 12px;
box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.06),
            inset 0 -1px 0 rgba(255, 255, 255, 0.9);
```

---

### Issue 3: Pop / Fab
**Theme:** Saturated CMYK, loud retail colors
**Frame Style:** Consumer packaging, sticker-like, playful

**Silhouette:**
- Very rounded (24px radius) like a product sticker
- 5px thick white border
- Layered shadow for depth

**Hover Effect:**
- **Press/pop** - Frame compresses like a physical button
- `transform: scale(0.97) translateY(2px)` on hover
- Shadow reduces to simulate pressing down

**CSS Highlights:**
```css
--frame-radius: 24px;
--frame-stroke-width: 5px;
transform: scale(0.97) translateY(2px); /* on hover */
```

---

### Issue 4: McLuhan
**Theme:** Media theory, digital/analog, circuit boards
**Frame Style:** Circuit card with clipped corner, tech aesthetic

**Silhouette:**
- 4px radius base
- **Clipped corner** (top-right) using `clip-path: polygon(...)`
- Creates a notch/chip effect like a circuit board

**Hover Effect:**
- **Scanline sweep** - Green horizontal line sweeps down the surface
- Animation: `scanlineSweep` - gradient moves vertically
- Evokes CRT monitor or circuit testing

**CSS Highlights:**
```css
clip-path: polygon(0 0, calc(100% - 20px) 0, 100% 20px, 100% 100%, 0 100%);
background: linear-gradient(to bottom,
    transparent, rgba(0, 255, 65, 0.6), transparent);
```

---

### Issue 5 & 6: Minimalism
**Theme:** Strict geometry, measurement, precision
**Frame Style:** Pure square, architectural, blueprint-like

**Silhouette:**
- 0px radius (perfect square)
- 1px hairline black border
- No shadow (flat)

**Hover Effect:**
- **Measurement ticks** - Ruler markings appear on top and left edges
- Repeating linear gradients create tick marks
- Evokes architectural drawings and technical diagrams

**CSS Highlights:**
```css
--frame-radius: 0;
background: repeating-linear-gradient(to right,
    transparent 0, transparent 9px,
    rgba(0, 0, 0, 0.3) 9px, rgba(0, 0, 0, 0.3) 10px);
```

---

### Issue 6A: Performance (Alternative)
**Theme:** Event posters, mail art
**Frame Style:** Envelope with triangular flap

**Note:** This is an alternative design for Issue 6. Currently commented out in favor of the minimalist square design. Uncomment in [folder_frames.css](styles/folder_frames.css:175-212) to use.

**Silhouette:**
- Envelope shape with triangular flap at top
- Flap created using `::before` pseudo-element with `clip-path: polygon(0 0, 100% 0, 50% 100%)`

**Hover Effect:**
- **Flap lift** - The envelope flap rotates upward slightly
- `transform: rotateX(-15deg) translateY(-3px)` on hover
- Simulates opening an envelope

---

### Issue 7: British
**Theme:** Flat-pack design, utilitarian
**Frame Style:** Folded corner, crease lines

**Silhouette:**
- 4px radius base
- **Folded corner** (top-right) using clip-path
- Triangular shadow overlay creates fold illusion

**Hover Effect:**
- **Crease shadow** - Vertical crease lines appear
- Linear gradients create fold/crease shadows
- Simulates cardboard packaging being handled

**CSS Highlights:**
```css
clip-path: polygon(0 0, calc(100% - 24px) 0, 100% 24px, 100% 100%, 0 100%);
/* Fold triangle */
::after {
    background: linear-gradient(135deg, rgba(0,0,0,0.15), rgba(0,0,0,0.05));
    clip-path: polygon(100% 0, 100% 100%, 0 0);
}
```

---

### Issue 8: Fluxus
**Theme:** Xerox art, rubber stamps, DIY aesthetic
**Frame Style:** File folder with tab, stamped

**Silhouette:**
- 3px radius base
- **File folder tab** at top-left using `::before` pseudo-element
- Tab extends above the main frame

**Hover Effect:**
- **Stamp appears** - Red "COPY" stamp materializes with bounce
- **Xerox wobble** - Very subtle shaking (3 iterations)
- Animation: `stampAppear` (scale + rotation), `xeroxWobble` (micro-movements)

**CSS Highlights:**
```css
::before { /* Tab */
    top: -8px; left: 8px;
    width: 60px; height: 16px;
    border-radius: 4px 4px 0 0;
}
::after { /* Stamp */
    content: 'COPY';
    border: 2px solid rgba(220, 38, 38, 0.6);
    transform: rotate(-12deg);
}
```

---

### Issue 9: Psychedelic
**Theme:** Warped perception, vibrant colors, liquid forms
**Frame Style:** Organic warped shape with pulsing glow

**Silhouette:**
- **Variable border-radius** creates warped, organic shape
- `border-radius: 30% 70% 70% 30% / 40% 60% 40% 60%`
- Multi-color glow halo (magenta, cyan, yellow)

**Hover Effect:**
- **Border warp** - Shape morphs continuously
- **Glow pulse** - Halo color shifts through spectrum
- Animations: `psychedelicGlow` (color cycle), `borderWarp` (shape morph)

**CSS Highlights:**
```css
border-radius: 30% 70% 70% 30% / 40% 60% 40% 60%;
box-shadow: 0 0 20px rgba(255, 0, 255, 0.4),
            0 0 40px rgba(0, 255, 255, 0.3),
            inset 0 0 20px rgba(255, 255, 0, 0.1);
@keyframes borderWarp { /* Shape continuously morphs */ }
```

---

### Issue 10: Asia
**Theme:** Calm minimalism, paper craft, traditional seals
**Frame Style:** Paper card with fiber texture and seal stamp

**Silhouette:**
- 6px radius (soft but not excessive)
- 1px subtle border
- Off-white gradient background (paper tone)

**Hover Effect:**
- **Seal stamp appears** - Red circular seal materializes at bottom-right
- **Paper fiber texture** - Subtle cross-hatch pattern (always visible)
- Animation: `sealStampAppear` (scale + rotation)

**CSS Highlights:**
```css
background: linear-gradient(135deg,
    rgba(255,253,250,1), rgba(250,248,245,1));
::after { /* Paper texture */
    background: repeating-linear-gradient(0deg, ...),
                repeating-linear-gradient(90deg, ...);
}
::before { /* Seal stamp on hover */
    width: 32px; height: 32px;
    border: 2px solid rgba(220, 38, 38, 0.4);
    border-radius: 50%;
}
```

---

## Accessibility Features

### Keyboard Focus

All folders have clear focus indicators for keyboard navigation:

```css
.folder-item:focus-visible .folder-icon {
    outline: 3px solid currentColor;
    outline-offset: 4px;
}
```

### High Contrast Mode

Increased outline thickness for better visibility:

```css
@media (prefers-contrast: high) {
    .folder-item:focus-visible .folder-icon {
        outline-width: 4px;
        outline-offset: 6px;
    }
}
```

### Reduced Motion

Respects user's motion preferences:

```css
@media (prefers-reduced-motion: reduce) {
    /* Disables all animations */
    animation: none !important;
    transition-duration: 0.01ms !important;

    /* Shows stamps/seals immediately without animation */
    opacity: 1;
    transform: initial;
}
```

---

## Animation Catalog

| Issue | Animation Name | Description | Type |
|-------|---------------|-------------|------|
| 1 | `glossyGlint` | Horizontal shine sweep | Gradient translation |
| 2 | (emboss) | Inset shadow on hover | Static box-shadow change |
| 3 | (press/pop) | Scale down + translate | Transform |
| 4 | `scanlineSweep` | Vertical line sweep | Gradient translation |
| 5/6 | (ticks) | Ruler marks appear | Background reveal |
| 7 | (crease) | Fold shadows appear | Background reveal |
| 8 | `stampAppear`, `xeroxWobble` | Stamp bounce, micro-shake | Scale + rotation, translate |
| 9 | `psychedelicGlow`, `borderWarp` | Color pulse, shape morph | Box-shadow, border-radius |
| 10 | `sealStampAppear` | Seal stamp bounce | Scale + rotation |

---

## File Structure

```
styles/
├── folder_frames.css        # Main frame system (this file)
├── folders.css               # Base folder layout and positioning
├── issue_1.css              # Issue 1 theme (colors, typography)
├── issue_2.css              # Issue 2 theme
├── issue_3.css              # Issue 3 theme (includes Pop frame reference)
├── ...                      # Other issue themes
└── base_layout.css          # Global base styles
```

---

## Usage Examples

### Applying a Frame Style Directly

For testing or prototyping:

```html
<div class="folder-icon frame-pop">
    <!-- Content -->
</div>
```

### Issue-Based Application

Frames automatically apply when body class changes:

```html
<body class="issue-3-active">
    <div class="folder-icon">
        <!-- This will have Pop/Fab frame -->
    </div>
</body>
```

### View-Based Application

```html
<div class="issue-7-view">
    <div class="folder-icon">
        <!-- This will have British folded-corner frame -->
    </div>
</div>
```

---

## Customization Guide

### Changing a Frame's Border Radius

Edit the CSS variable in [folder_frames.css](styles/folder_frames.css):

```css
body.issue-3-active .folder-icon {
    --frame-radius: 30px; /* Increase roundness */
}
```

### Adding a New Hover Effect

1. Define the animation:
```css
@keyframes myNewEffect {
    0% { transform: scale(1); }
    50% { transform: scale(1.05); }
    100% { transform: scale(1); }
}
```

2. Apply on hover:
```css
body.issue-X-active .folder-item:hover .folder-icon {
    animation: myNewEffect 0.6s ease-in-out infinite;
}
```

### Creating a Completely New Silhouette

Use the base system:

```css
body.issue-X-active .folder-icon {
    /* Shape */
    --frame-radius: 8px;
    --frame-clip-path: polygon(...); /* If complex shape needed */

    /* Border */
    --frame-stroke-width: 2px;
    --frame-stroke-color: rgba(...);

    /* Shadow/Depth */
    --frame-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);

    /* Background */
    --frame-bg: #color;
}
```

---

## Browser Compatibility

- **Modern browsers:** Full support (Chrome, Firefox, Safari, Edge)
- **clip-path:** Supported in all modern browsers
- **CSS Custom Properties:** Supported in all modern browsers
- **Pseudo-elements:** Universal support
- **prefers-reduced-motion:** Supported in modern browsers

### Fallbacks

The system gracefully degrades:
- If `clip-path` is unsupported, frames revert to border-radius shapes
- If animations are disabled, static hover states still apply
- If custom properties fail, browser uses fallback values

---

## Performance Considerations

- **GPU Acceleration:** `transform` and `opacity` animations use GPU
- **Minimal Repaints:** Pseudo-elements avoid DOM manipulation
- **Efficient Selectors:** Direct class selectors minimize cascade
- **Conditional Animation:** Only active on hover, respects reduced-motion

---

## Future Enhancements

Potential additions:

1. **Texture overlays** - Grain, noise, or paper textures per issue
2. **Interactive sounds** - Audio feedback on hover (optional)
3. **3D transforms** - Perspective and rotation effects
4. **Color theming** - Dynamic color shifting based on context
5. **Spring physics** - More natural bounce animations using cubic-bezier curves

---

## Credits

**Design System:** Folder Frame Silhouettes
**Implementation:** Pure CSS (no JavaScript required for frames)
**Accessibility:** WCAG 2.1 AA compliant
**License:** Part of ASPEN Magazine Collection project

---

## Quick Reference

| Issue | Shape | Radius | Border | Shadow | Hover |
|-------|-------|--------|--------|--------|-------|
| 1 | Sharp rect | 2px | 3px thick | Hard edge | Glint |
| 2 | Soft round | 12px | 1px hairline | Minimal | Emboss |
| 3 | Very round | 24px | 5px thick | Layered | Press |
| 4 | Clipped corner | 4px | 2px | Medium | Scanline |
| 5/6 | Square | 0px | 1px hairline | None | Ticks |
| 7 | Folded corner | 4px | 2px | Medium | Crease |
| 8 | File tab | 3px | 2px | Medium | Stamp |
| 9 | Warped organic | Variable | 3px | Glow | Warp |
| 10 | Paper card | 6px | 1px | Soft | Seal |

---

**Last Updated:** 2025-12-13
**Version:** 1.0.0
