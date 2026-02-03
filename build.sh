#!/bin/bash
# ============================================
# ASPEN Magazine - Build Script
# ============================================
# Concatenates module files back into script.js
#
# Usage: ./build.sh
# ============================================

set -e

OUTPUT_FILE="script.js"
SCRIPTS_DIR="scripts"

GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m'

echo "============================================"
echo "  ASPEN Magazine Build Script"
echo "============================================"
echo ""
echo -e "${GREEN}Building from modules...${NC}"
echo ""

# Remove existing output
rm -f "$OUTPUT_FILE"

# Module order (MUST match original script-old.js order)
MODULES=(
    "$SCRIPTS_DIR/utils/deviceDetection.js"
    "$SCRIPTS_DIR/core/mobileSorting.js"
    "$SCRIPTS_DIR/core/dragMode.js"
    "$SCRIPTS_DIR/utils/storage.js"
    "$SCRIPTS_DIR/data/issueContents.js"
    "$SCRIPTS_DIR/data/desktopItems.js"
    "$SCRIPTS_DIR/data/itemFiles.js"
    "$SCRIPTS_DIR/data/issueDescriptions.js"
    "$SCRIPTS_DIR/data/issueThemes.js"
    "$SCRIPTS_DIR/core/descriptionPanel.js"
    "$SCRIPTS_DIR/core/viewsPanel.js"
    "$SCRIPTS_DIR/core/desktop.js"
    "$SCRIPTS_DIR/core/issuePane.js"
    "$SCRIPTS_DIR/core/viewModes.js"
    "$SCRIPTS_DIR/core/issuePaneClose.js"
    "$SCRIPTS_DIR/features/fileSystem.js"
    "$SCRIPTS_DIR/features/filePreview.js"
    "$SCRIPTS_DIR/features/ambientBehaviors.js"
    "$SCRIPTS_DIR/features/screensaver.js"
    "$SCRIPTS_DIR/features/paintMode.js"
    "$SCRIPTS_DIR/features/structuralPlay.js"
    "$SCRIPTS_DIR/features/uiEffects.js"
    "$SCRIPTS_DIR/features/brailleTrail.js"
    "$SCRIPTS_DIR/features/imageEffects.js"
    "$SCRIPTS_DIR/core/initialization.js"
)

# Concatenate modules
for module in "${MODULES[@]}"; do
    if [ -f "$module" ]; then
        module_name=$(basename "$module" .js)
        echo "  ✓ Adding: $module"
        
        # Concatenate the full file
        cat "$module" >> "$OUTPUT_FILE"
        echo "" >> "$OUTPUT_FILE"
    else
        echo -e "${RED}  ✗ Missing: $module${NC}"
        exit 1
    fi
done

echo ""
echo -e "${GREEN}Modules concatenated successfully${NC}"
echo ""
echo "============================================"
echo -e "${GREEN}Build complete!${NC}"
LINES=$(wc -l < "$OUTPUT_FILE" | tr -d ' ')
SIZE=$(ls -lh "$OUTPUT_FILE" | awk '{print $5}')
echo "  Output: $OUTPUT_FILE"
echo "  Lines:  $LINES"
echo "  Size:   $SIZE"
echo "============================================"
echo ""
echo "To test: open index.html in browser"
echo "         or run: python3 -m http.server 8080"
