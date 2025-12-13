#!/usr/bin/env python3
"""
CSS Parser Script
Parses style.css and organizes related CSS classes into categorized files.
Ensures every CSS rule is captured and categorized.
"""

import re
import os
from pathlib import Path

# Define categories with comprehensive patterns and keywords
CATEGORIES = {
    'base_layout': {
        'priority': 1,
        'keywords': [
            'html', 'body', 'box-sizing', 'font-family', 'overflow'
        ],
        'patterns': [
            r'^\s*\*\s*\{',
            r'^\s*html\s*,?\s*body\s*\{',
            r'^\s*html\s*\{',
            r'^\s*body\s*\{'
        ]
    },
    
    'desktop_background': {
        'priority': 2,
        'keywords': [
            'desktop', 'particle', 'grain', 'texture'
        ],
        'patterns': [
            r'\.desktop[^{]*\{',
            r'\.desktop::[^{]*\{',
            r'\.desktop-particles[^{]*\{',
            r'\.particle[^{]*\{',
            r'@keyframes\s+particleFloat',
            r'@keyframes\s+desktopGradientShift',
            r'@keyframes\s+scanlines',
            r'@keyframes\s+vignettePulse'
        ]
    },
    
    'status_bar': {
        'priority': 3,
        'keywords': [
            'status-bar', 'status-logo'
        ],
        'patterns': [
            r'\.status-bar[^{]*\{',
            r'\.status-logo[^{]*\{',
            r'@keyframes\s+logoGlitch',
            r'@keyframes\s+textGlitch'
        ]
    },
    
    'folders': {
        'priority': 4,
        'keywords': [
            'folders-container', 'folder-item', 'folder-icon', 'folder-label',
            'folder-number', 'folder-title', 'folder-subtitle'
        ],
        'patterns': [
            r'\.folders-container[^{]*\{',
            r'\.folder-item[^{]*\{',
            r'\.folder-icon[^{]*\{',
            r'\.folder-label[^{]*\{',
            r'\.folder-number[^{]*\{',
            r'\.folder-title[^{]*\{',
            r'\.folder-subtitle[^{]*\{',
            r'@keyframes\s+folderEntrance',
            r'@keyframes\s+folderFloat'
        ]
    },
    
    'issue_specific': {
        'priority': 5,
        'keywords': [
            'issue-1', 'issue-2', 'issue-3', 'issue-4', 'issue-5',
            'issue-6', 'issue-7', 'issue-8', 'issue-9', 'issue-10'
        ],
        'patterns': [
            r'\.issue-\d+[^{]*\{',
            r'@keyframes\s+issue\d+',
            r'\.issue-\d+-hover[^{]*\{',
            r'\.issue-\d+-view[^{]*\{',
            r'@keyframes\s+psychedelicGlow',
            r'@keyframes\s+paneShake'
        ]
    },
    
    'file_system': {
        'priority': 6,
        'keywords': [
            'file-grid', 'file-item', 'file-icon', 'file-label', 'file-type-badge',
            'file-preview', 'breadcrumb', 'files-column', 'file-icon-wrapper',
            'file-name', 'audio-waveform', 'back-button'
        ],
        'patterns': [
            r'\.file-grid[^{]*\{',
            r'\.file-item[^{]*\{',
            r'\.file-icon[^{]*\{',
            r'\.file-label[^{]*\{',
            r'\.file-type-badge[^{]*\{',
            r'\.file-preview[^{]*\{',
            r'\.breadcrumb[^{]*\{',
            r'\.files-column[^{]*\{',
            r'\.file-name[^{]*\{',
            r'\.audio-waveform[^{]*\{',
            r'\.back-button[^{]*\{',
            r'@keyframes\s+slideInFromRight',
            r'@keyframes\s+slideOutToRight'
        ]
    },
    
    'panels_windows': {
        'priority': 7,
        'keywords': [
            'floating-panels', 'file-panel', 'panel-header', 'panel-content',
            'panel-controls', 'panel-control-btn', 'resize-handle', 'issue-pane',
            'pane-window', 'pane-header', 'pane-content', 'window-container',
            'experience-view', 'content-canvas', 'color-base', 'header-section',
            'textContent', 'text-block', 'byline', 'image-element'
        ],
        'patterns': [
            r'\.floating-panels[^{]*\{',
            r'\.file-panel[^{]*\{',
            r'\.panel-[^{]*\{',
            r'\.issue-pane[^{]*\{',
            r'\.pane-[^{]*\{',
            r'\.window-[^{]*\{',
            r'\.experience-view[^{]*\{',
            r'\.content-[^{]*\{',
            r'\.header-section[^{]*\{',
            r'#textContent[^{]*\{',
            r'\.text-block[^{]*\{',
            r'\.byline[^{]*\{',
            r'\.image-element[^{]*\{',
            r'@keyframes\s+panelAppear',
            r'@keyframes\s+windowSlideIn'
        ]
    },
    
    'view_modes': {
        'priority': 8,
        'keywords': [
            'mode-icons', 'mode-list', 'mode-columns', 'mode-gallery',
            'view-icon-btn', 'view-button', 'view-option', 'gallery-',
            'column-panel', 'list-header', 'icon-folder', 'image-folder'
        ],
        'patterns': [
            r'\.mode-[^{]*\{',
            r'\.view-[^{]*\{',
            r'\.gallery-[^{]*\{',
            r'\.column-[^{]*\{',
            r'\.list-[^{]*\{',
            r'\.icon-[^{]*\{',
            r'\.image-folder[^{]*\{',
            r'@keyframes\s+listCollision',
            r'@keyframes\s+columnWiggle',
            r'@keyframes\s+galleryItemFloat'
        ]
    },
    
    'screensaver': {
        'priority': 9,
        'keywords': [
            'screensaver', 'screensaver-folder', 'screensaver-text',
            'trail', 'colliding', 'hyperspeed', 'chromatic', 'screen-tear'
        ],
        'patterns': [
            r'\.screensaver[^{]*\{',
            r'\.screensaver-[^{]*\{',
            r'\.screen-[^{]*\{',
            r'@keyframes\s+screenGlitch',
            r'@keyframes\s+screenZoom',
            r'@keyframes\s+screenRotate',
            r'@keyframes\s+fadeOutTrail',
            r'@keyframes\s+folderCollisionFlash',
            r'@keyframes\s+tearMove'
        ]
    },
    
    'animations': {
        'priority': 10,
        'keywords': [
            'keyframes', 'animation', 'transform', 'transition'
        ],
        'patterns': [
            r'@keyframes\s+[a-zA-Z][^{]*\{',
            r'@keyframes\s+scaredFolderJump',
            r'@keyframes\s+draggingShake',
            r'@keyframes\s+slideInList',
            r'@keyframes\s+dropInColumns',
            r'@keyframes\s+explodeToPosition',
            r'@keyframes\s+itemClickFlash',
            r'@keyframes\s+glossyGlint',
            r'@keyframes\s+circuitTrace'
        ]
    },
    
    'responsive': {
        'priority': 11,
        'keywords': [
            '@media', 'max-width', 'min-width'
        ],
        'patterns': [
            r'@media\s+[^{]*\{'
        ]
    }
}

def read_css_file(file_path):
    """Read the CSS file and return its content."""
    try:
        with open(file_path, 'r', encoding='utf-8') as file:
            return file.read()
    except FileNotFoundError:
        print(f"Error: File '{file_path}' not found.")
        return None
    except Exception as e:
        print(f"Error reading file: {e}")
        return None

def extract_css_blocks(css_content):
    """
    Extract CSS blocks more robustly to ensure nothing is missed.
    Handles nested braces, comments, and complex selectors.
    """
    blocks = []
    current_block = ""
    brace_count = 0
    in_block = False
    in_comment = False
    i = 0
    
    while i < len(css_content):
        char = css_content[i]
        
        # Handle multi-line comments
        if not in_comment and i < len(css_content) - 1 and css_content[i:i+2] == '/*':
            if not in_block and current_block.strip():
                # Save any accumulated content before comment
                blocks.append(current_block.strip())
                current_block = ""
            current_block += char
            in_comment = True
        elif in_comment and i < len(css_content) - 1 and css_content[i:i+2] == '*/':
            current_block += char
            i += 1  # Skip the next character
            current_block += css_content[i]
            in_comment = False
            if not in_block:
                # Comment block complete
                blocks.append(current_block.strip())
                current_block = ""
        else:
            current_block += char
            
            if not in_comment:
                if char == '{':
                    brace_count += 1
                    if not in_block:
                        in_block = True
                elif char == '}':
                    brace_count -= 1
                    if in_block and brace_count == 0:
                        # End of CSS block
                        blocks.append(current_block.strip())
                        current_block = ""
                        in_block = False
        
        i += 1
    
    # Add any remaining content
    if current_block.strip():
        blocks.append(current_block.strip())
    
    # Filter out empty blocks and standalone comments
    filtered_blocks = []
    for block in blocks:
        block = block.strip()
        if block and not (block.startswith('/*') and block.endswith('*/') and '{' not in block):
            filtered_blocks.append(block)
    
    return filtered_blocks

def categorize_css_block(block):
    """
    Determine which category a CSS block belongs to.
    Uses priority system to ensure proper categorization.
    """
    block_lower = block.lower()
    
    # Sort categories by priority (lower number = higher priority)
    sorted_categories = sorted(CATEGORIES.items(), key=lambda x: x[1]['priority'])
    
    # Check each category in priority order
    for category, config in sorted_categories:
        # Check patterns first (more specific)
        for pattern in config['patterns']:
            if re.search(pattern, block, re.IGNORECASE | re.MULTILINE):
                return category
        
        # Check keywords (less specific)
        for keyword in config['keywords']:
            if keyword.lower() in block_lower:
                return category
    
    return 'uncategorized'

def create_output_directory(output_dir):
    """Create output directory if it doesn't exist."""
    Path(output_dir).mkdir(parents=True, exist_ok=True)

def write_categorized_files(categorized_blocks, output_dir):
    """Write categorized CSS blocks to separate files."""
    create_output_directory(output_dir)
    
    for category, blocks in categorized_blocks.items():
        if not blocks:
            continue
            
        filename = f"{category}.css"
        filepath = os.path.join(output_dir, filename)
        
        with open(filepath, 'w', encoding='utf-8') as file:
            file.write(f"/* {category.replace('_', ' ').title()} Styles */\n\n")
            
            for i, block in enumerate(blocks):
                file.write(block)
                # Add extra newline between blocks for readability
                if i < len(blocks) - 1:
                    file.write('\n\n')
                else:
                    file.write('\n')
        
        print(f"Created: {filepath} ({len(blocks)} blocks)")

def write_verification_file(all_blocks, categorized_blocks, output_dir):
    """Write a verification file to ensure no CSS is lost."""
    filepath = os.path.join(output_dir, "_verification.txt")
    
    total_categorized = sum(len(blocks) for blocks in categorized_blocks.values())
    
    with open(filepath, 'w', encoding='utf-8') as file:
        file.write("CSS PARSING VERIFICATION REPORT\n")
        file.write("=" * 50 + "\n\n")
        file.write(f"Total CSS blocks found: {len(all_blocks)}\n")
        file.write(f"Total blocks categorized: {total_categorized}\n")
        file.write(f"Blocks match: {'YES' if len(all_blocks) == total_categorized else 'NO'}\n\n")
        
        if len(all_blocks) != total_categorized:
            file.write("WARNING: Some blocks may have been lost!\n\n")
        
        file.write("CATEGORY BREAKDOWN:\n")
        file.write("-" * 30 + "\n")
        for category, blocks in sorted(categorized_blocks.items()):
            file.write(f"{category}: {len(blocks)} blocks\n")
        
        # List first few characters of each block for verification
        file.write("\n\nBLOCK PREVIEW (first 100 chars of each block):\n")
        file.write("-" * 50 + "\n")
        for i, block in enumerate(all_blocks):
            preview = block.replace('\n', ' ').strip()[:100]
            file.write(f"{i+1:3d}: {preview}...\n")

def generate_summary(categorized_blocks, total_original_blocks):
    """Generate a comprehensive summary of the categorization."""
    print("\n" + "="*70)
    print("CSS CATEGORIZATION SUMMARY")
    print("="*70)
    
    total_categorized = sum(len(blocks) for blocks in categorized_blocks.values())
    
    print(f"Original CSS blocks found: {total_original_blocks}")
    print(f"Total blocks categorized: {total_categorized}")
    print(f"Verification: {'✓ ALL BLOCKS CAPTURED' if total_original_blocks == total_categorized else '✗ BLOCKS MISSING!'}")
    print("-" * 70)
    
    for category, blocks in sorted(categorized_blocks.items()):
        count = len(blocks)
        percentage = (count / total_categorized * 100) if total_categorized > 0 else 0
        print(f"{category.replace('_', ' ').title():<25}: {count:>3} blocks ({percentage:>5.1f}%)")
    
    print("-" * 70)
    print(f"Total: {total_categorized} blocks")
    
    if categorized_blocks.get('uncategorized'):
        print(f"\n⚠️  WARNING: {len(categorized_blocks['uncategorized'])} blocks were uncategorized!")
        print("Consider reviewing and adding patterns for these blocks.")

def main():
    """Main function to parse CSS and categorize styles."""
    input_file = "style.css"
    output_dir = "categorized_css"
    
    print(f"🔍 Parsing CSS file: {input_file}")
    print("=" * 50)
    
    # Read CSS file
    css_content = read_css_file(input_file)
    if css_content is None:
        return
    
    print(f"📄 File size: {len(css_content):,} characters")
    
    # Extract CSS blocks
    print("\n📦 Extracting CSS blocks...")
    css_blocks = extract_css_blocks(css_content)
    print(f"✅ Found {len(css_blocks)} CSS blocks")
    
    # Debug: Show first few blocks
    print("\n🔍 First 3 blocks preview:")
    for i, block in enumerate(css_blocks[:3]):
        preview = block.replace('\n', ' ').strip()[:80]
        print(f"  {i+1}: {preview}...")
    
    # Categorize blocks
    print(f"\n🏷️  Categorizing {len(css_blocks)} CSS blocks...")
    categorized_blocks = {category: [] for category in CATEGORIES.keys()}
    categorized_blocks['uncategorized'] = []
    
    for i, block in enumerate(css_blocks):
        category = categorize_css_block(block)
        categorized_blocks[category].append(block)
        
        # Show progress for large files
        if (i + 1) % 50 == 0:
            print(f"  Processed {i + 1}/{len(css_blocks)} blocks...")
    
    # Verify all blocks are accounted for
    total_categorized = sum(len(blocks) for blocks in categorized_blocks.values())
    if total_categorized != len(css_blocks):
        print(f"⚠️  WARNING: Block count mismatch! Original: {len(css_blocks)}, Categorized: {total_categorized}")
    else:
        print(f"✅ All {len(css_blocks)} blocks successfully categorized!")
    
    # Write categorized files
    print(f"\n📁 Writing categorized files to '{output_dir}' directory...")
    write_categorized_files(categorized_blocks, output_dir)
    
    # Write verification file
    print("📋 Creating verification file...")
    write_verification_file(css_blocks, categorized_blocks, output_dir)
    
    # Generate summary
    generate_summary(categorized_blocks, len(css_blocks))
    
    # Show uncategorized blocks if any
    if categorized_blocks.get('uncategorized'):
        print(f"\n🔍 UNCATEGORIZED BLOCKS ({len(categorized_blocks['uncategorized'])}):")
        print("-" * 50)
        for i, block in enumerate(categorized_blocks['uncategorized'][:5]):  # Show first 5
            preview = block.replace('\n', ' ').strip()[:100]
            print(f"  {i+1}: {preview}...")
        if len(categorized_blocks['uncategorized']) > 5:
            print(f"  ... and {len(categorized_blocks['uncategorized']) - 5} more")
    
    print(f"\n🎉 Categorization complete! Check the '{output_dir}' directory for results.")
    print(f"📋 Review '_verification.txt' to ensure all CSS was captured.")

if __name__ == "__main__":
    main()