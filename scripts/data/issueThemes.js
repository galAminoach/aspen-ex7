// ------------------------------------------------------------
// issueThemes.js
// Issue themes and visual identity
// Lines 3904-4457 from script-old.js
// ------------------------------------------------------------

// Open item
function openItem(itemNumber) {
    // Handle document files separately - open as floating panels
    if (itemNumber === 'doc1' || itemNumber === 'doc2' || itemNumber === 'doc3') {
        const docFiles = {
            'doc1': {
                name: 'About ASPEN.txt',
                type: 'text',
                content: `<h1>About ASPEN</h1>

<p>Aspen was conceived by Phyllis Johnson, a former editor for Women's Wear Daily and Advertising Age. While wintering in Aspen, Colorado, she got the idea for a multimedia magazine, designed by artists, that would showcase "culture along with play." So in the winter of 1965, she published her first issue. "We wanted to get away from the bound magazine format, which is really quite restrictive," said Johnson.</p>
<p>Each issue had a new designer and editor. "Aspen," Johnson said, "should be a time capsule of a certain period, point of view, or person." The subject matter of <a href="#" class="issue-link" data-issue="1" onclick="openIssueFromLink(event, 1)"><span class="issue-link-icon issue-1-icon"></span>issue number 1</a> and <a href="#" class="issue-link" data-issue="2" onclick="openIssueFromLink(event, 2)"><span class="issue-link-icon issue-2-icon"></span>issue number 2</a> stayed close to the magazine's namesake ski spa.</p>

<p>Andy Warhol and David Dalton broke that mold with <a href="#" class="issue-link" data-issue="3" onclick="openIssueFromLink(event, 3)"><span class="issue-link-icon issue-3-icon"></span>issue number 3</a>, the superb Pop Art issue. Quentin Fiore designed <a href="#" class="issue-link" data-issue="4" onclick="openIssueFromLink(event, 4)"><span class="issue-link-icon issue-4-icon"></span>issue number 4</a>, a McLuhanesque look at our media-made society. The next issue, a double <a href="#" class="issue-link" data-issue="5" onclick="openIssueFromLink(event, 5)"><span class="issue-link-icon issue-5-icon"></span>issue number 5+6</a>, was an imaginative, wide-ranging look at conceptual art, minimalist art, and postmodern critical theory.</p>

<p><a href="#" class="issue-link" data-issue="6" onclick="openIssueFromLink(event, 6)"><span class="issue-link-icon issue-6-icon"></span>Issue number 6A</a> was a review of the performance art scene centered at New York's Judson Gallery. <a href="#" class="issue-link" data-issue="7" onclick="openIssueFromLink(event, 7)"><span class="issue-link-icon issue-7-icon"></span>Issue number 7</a> explored new voices in British arts and culture. <a href="#" class="issue-link" data-issue="8" onclick="openIssueFromLink(event, 8)"><span class="issue-link-icon issue-8-icon"></span>Issue number 8</a>, designed by George Maciunas and edited by Dan Graham, was dominated by artists of the Fluxus group. <a href="#" class="issue-link" data-issue="9" onclick="openIssueFromLink(event, 9)"><span class="issue-link-icon issue-9-icon"></span>Issue number 9</a> plumbed the art and literature of the psychedelic drug movement. The last Aspen, <a href="#" class="issue-link" data-issue="10" onclick="openIssueFromLink(event, 10)"><span class="issue-link-icon issue-10-icon"></span>issue number 10</a>, was devoted to Asian art and philosophy.</p>

<p>Perhaps Aspen was a folly, but it was a vastly pleasurable one, with a significant place in art history. Its contents are all but lost: few copies of Aspen have survived. The aim of this web site is to make these contents accessible again.</p>`
            },
            'doc2': {
                name: 'About the Recordings.txt',
                type: 'text',
                content: `<h1>About the Phonograph Recordings</h1>
<h3>What's in the Audio Exhibits</h3>

<p>One of the most distinctive features of ASPEN Magazine was its inclusion of "flexidisc" phonograph recordings. Nearly every issue contained at least one recording, making ASPEN a pioneering multimedia publication that integrated sound into the reading experience.</p>

<h2>| The Format</h2>
<p>Flexidiscs were thin, flexible vinyl records that could fit into a magazine box without taking up much space. ASPEN used 8-inch flexidiscs as the primary format, though some issues also included standard 7-inch records. The format allowed for experimental recording and was perfect for the magazine's avant-garde aesthetic.</p>

<h2>| The Recordings</h2>
<p>ASPEN published 13 flexidiscs featuring 24 different artists. All recordings were created specifically for ASPEN, except for two: a jazz performance by the Bill Evans Trio and a reading by William S. Burroughs. The collection included:</p>

<h2>| Experimental Music</h2>
<p>John Cage: "Fontana Mix - Feed" (November 6, 1967) • Morton Feldman: "The King of Denmark" • La Monte Young: Multiple experimental compositions • Philip Glass: Minimalist compositions • John Tavener: "Three Songs for Surrealists" • Jackson MacLow: Chance-based compositions</p>

<h2>| Jazz and Popular Music</h2>
<p>Bill Evans Trio: Live jazz performance • John Cale (Velvet Underground): Guitar flexidisc with locked-groove experimental piece • Jazz performances from the Aspen Jazz Party</p>

<h2>| Spoken Word and Literature</h2>
<p>William S. Burroughs: Readings • Christopher Logue: Poetry readings • Various experimental poets and performers</p>

<h2>| Electronic and Avant-Garde</h2>
<p>La Monte Young: Pure electronic experimentation • Fluxus artists: Chance operations and sonic exploration • Experimental sound and performance pieces</p>

<h2>| Psychedelic and Contemporary</h2>
<p>Yoko Ono: Previously unreleased songs (Issue 7) • John Lennon: Contributions (Issue 7) • Spontaneous Sound: Improvised psychedelic recordings (Issue 9) • Musical scores and experimental pieces by various artists</p>

<h2>| The Listening Experience</h2>
<p>Each recording was carefully integrated with the visual and textual content of its issue. Some came with printed scores and instructions for listening. Others were meant to be experienced as standalone sonic events. The recordings transformed ASPEN from a visual publication into a truly multimedia experience.</p>

<h2>| The Artists</h2>
<p>The roster of artists who created recordings for ASPEN reads like a who's who of avant-garde and experimental music: John Cage, one of the century's most influential composers; La Monte Young, a pioneering minimalist; Morton Feldman, the serialist master; and many others who were pushing the boundaries of what music and sound could be.</p>

<h2>| Historical Significance</h2>
<p>ASPEN's phonograph recordings are historically important documents of 1960s experimental music and performance art. Many recordings were never released commercially and exist only in ASPEN issues. The collection represents a crucial moment in the history of sound art, when artists were discovering new ways to integrate audio into the broader art world.</p>

<h2>| Where They Are Now</h2>
<p>The complete audio archive of ASPEN is available at UbuWeb, presented in both RealAudio and MP3 formats. A total of forty audio exhibits preserve these groundbreaking recordings for contemporary audiences.</p>`
            },
            'doc3': {
                name: 'About the Films.txt',
                type: 'text',
                content: `<h1>About the Films</h1>
<h3>What's in the Movie Exhibits</h3>

<p>ASPEN Magazine pioneered the inclusion of actual movie film in a magazine format. Each issue containing films included reels of Super-8 movie film that readers could project in their homes, transforming ASPEN into an immersive visual and cinematic experience.</p>

<h2>The Format</h2>
<p>ASPEN used Super-8 format, the popular home movie standard of the era. The films came as separate reels packed in the magazine box, ready to be projected. This was revolutionary—for the first time, a magazine could deliver actual moving images that the reader could experience as a complete film.</p>

<h2>The Filmmakers and Films</h2>
<p>ASPEN featured films by some of the most important avant-garde filmmakers of the 1960s:</p>

<h3>Andy Warhol</h3>
<p>"Kiss" (Issue 3): A flip-book version was also included • Other experimental films captured Warhol's radical approach to cinema</p>

<h3>Jack Smith</h3>
<p>"Buzzards Over Bagdad" (Issue 3): An avant-garde film examining surrealism and visual excess • Influential work in experimental cinema</p>

<h3>Robert Rauschenberg</h3>
<p>Experimental films exploring visual art and cinema • Works that challenged traditional film narrative</p>

<h3>Hans Richter</h3>
<p>Abstract and experimental cinema • Pioneer of visual music in film</p>

<h3>Robert Morris</h3>
<p>Conceptual and minimalist films • "Los Angeles Project" and other environmental works</p>

<h3>Various Experimental Filmmakers</h3>
<p>Nam June Paik: Video art and experimental cinema • Other avant-garde directors working in performance and experimental film</p>

<h2>The Film Experiences</h2>
<p>Each film was a complete artistic statement. Some were abstract, some were documentations of performances, some explored the very nature of film itself. By including actual films, ASPEN created a multimedia experience that couldn't be replicated in print.</p>

<h2>Thematic Connections</h2>
<p>The films in each ASPEN issue were carefully selected to complement the overall theme and vision of that edition. In the Pop Art issue (Issue 3), Warhol's films reflected the magazine's focus on visual culture and repetition. In the Fluxus issue, the films documented performance and conceptual art practices.</p>

<h2>The Visual Language</h2>
<p>These films represent a crucial moment in avant-garde cinema when filmmakers were moving away from narrative toward pure visual experimentation. Artists like Warhol, Rauschenberg, and others were using film as a medium for exploring time, repetition, and the nature of the image itself.</p>

<h2>Preservation and Legacy</h2>
<p>Super-8 film is fragile and degrades over time. Many ASPEN films survive in archives and museums, though some are at risk of being lost. The Whitechapel Gallery, MACBA in Barcelona, and other institutions preserve complete sets of ASPEN issues, ensuring that future generations can access these cinematic works.</p>

<h2>Broader Impact</h2>
<p>ASPEN's inclusion of films demonstrated that a magazine could be a multi-sensory experience integrating vision, sound, and 
time. This concept influenced how we think about art 
publications, multimedia experiences, and the integration of 
different media formats. The magazine became a prototype for 
multimedia art and publishing that continues to inspire 
contemporary artists and designers.

ACCESSING THE FILMS:
While the original Super-8 reels are rare and valuable, many 
ASPEN films have been digitized and can be viewed at UbuWeb, 
the comprehensive online archive of ASPEN Magazine's complete 
contents.`
            }
        };
        
        const doc = docFiles[itemNumber];
        if (doc) {
            createFloatingPanelForDocument(doc, itemNumber);
        }
        return;
    }
    
    currentItem = items.find(i => i.number === itemNumber);
    if (!currentItem) return;

    // Open the issue pane with content
    openIssuePane(itemNumber);
}

function createFloatingPanelForDocument(doc, docId) {
    // Check if panel for this doc is already open
    const existingPanel = document.querySelector(`[id^="panel-${docId}-"]`);
    if (existingPanel) {
        console.log(`Panel for ${docId} already open`);
        return;
    }

    const container = document.getElementById('floatingPanelsContainer');

    // Define the files to open based on docId
    const filesMap = {
        'doc1': [
            { name: 'About ASPEN', type: 'text', content: doc.content },
        ],
        'doc2': [
            { name: 'Audio Exhibits', type: 'text', content: doc.content },
        ],
        'doc3': [
            { name: 'Film Exhibits', type: 'text', content: doc.content },
        ]
    };
    
    const files = filesMap[docId] || [{ name: doc.name, type: 'text', content: doc.content }];

    // Get colors based on current issue theme (use default for desktop documents)
    const colors = getPanelColorsForIssue(currentIssueNumber);
    
    // Open all files
    files.forEach((file, index) => {
        setTimeout(() => {
            const panel = document.createElement('div');
            // Add panel-animated class for issue-specific opening animations
            // Add about-panel class for distinct styling (larger, bolder text)
            panel.className = 'file-panel panel-animated about-panel';
            panel.id = `panel-${docId}-${index}`;
            panel.dataset.groupId = docId;

            // Fixed size for About panels - consistent every time
            const size = { w: 600, h: 480 };

            // On mobile, don't set any sizing - CSS handles full width and auto height
            if (!isMobile()) {
                panel.style.width = size.w + 'px';
                panel.style.maxHeight = size.h + 'px';
                // Check for saved position, otherwise center on screen
                const savedPos = getSavedPosition('panel', panel.id);
                if (savedPos) {
                    panel.style.left = savedPos.left;
                    panel.style.top = savedPos.top;
                } else {
                    const centerX = (window.innerWidth - size.w) / 2;
                    const centerY = (window.innerHeight - size.h) / 2;
                    panel.style.left = centerX + 'px';
                    panel.style.top = centerY + 'px';
                }
                panel.style.overflow = 'auto';
            }
            panel.style.zIndex = 10000 + index;

            panel.style.setProperty('--panel-border-color', colors.border);
            panel.style.setProperty('--panel-glow-color-1', colors.glow1);
            panel.style.setProperty('--panel-glow-color-2', colors.glow2);
            panel.style.setProperty('--panel-bg-gradient', colors.bg);
            panel.style.setProperty('--panel-shadow-color', colors.shadow);
            
            // Extract first line as heading
            const lines = file.content.split('\n');
            const heading = lines[0];
            const bodyContent = lines.slice(2).join('\n');
            
            panel.innerHTML = `
                <div class="panel-header">
                    <div class="panel-controls">
                        <button class="panel-control-btn close" title="Close"></button>
                        <!-- COMMENTED OUT: Yellow minimize and green maximize buttons (not functional)
                        <button class="panel-control-btn minimize" title="Minimize"></button>
                        <button class="panel-control-btn maximize" title="Fullscreen"></button>
                        -->
                    </div>
                </div>
                <div class="panel-content">
                    <div class="panel-text" style="white-space: normal;">
                        <div class="panel-text-heading">${heading}</div>
                        ${bodyContent}
                    </div>
                </div>
                <div class="resize-handle right"></div>
                <div class="resize-handle bottom"></div>
                <div class="resize-handle corner"><svg class="resize-grip-svg" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 1L1 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M15 6L6 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M15 11L11 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M15 15L15 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></div>
            `;

            container.appendChild(panel);

            const closeBtn = panel.querySelector('.panel-control-btn.close');
            // COMMENTED OUT: Maximize button logic (not functional)
            // const maxBtn = panel.querySelector('.panel-control-btn.maximize');

            closeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                closeFilePanel(panel.id);
            });

            // COMMENTED OUT: Maximize button event listener (not functional)
            // maxBtn.addEventListener('click', (e) => {
            //     e.stopPropagation();
            //     togglePanelFullscreen(panel.id);
            // });

            makeElementDraggable(panel);
        }, index * 100);
    });
}

// Open issue pane
let currentIssueItems = [];
let currentIssueNumber = null;

// ============================================
// ISSUE THEMES - Complete visual identity for each issue
// ============================================
// Each issue has TWO types of properties:
//
// 1. VISUAL IDENTITY (colors, particles, etc.)
//    - These define what the issue LOOKS like
//
// 2. BEHAVIORAL IDENTITY (movement, rhythm, personality)
//    - These define how the issue FEELS/MOVES
//    - Implemented in ambientBehaviors.js
// ============================================

const issueThemes = {
    // ════════════════════════════════════════════════════════════
    // ISSUE 1: BLACK BOX
    // ════════════════════════════════════════════════════════════
    // Visual: Bold monochrome, hard edges, brutalist
    // Behavior: Mechanical precision - like a machine
    // Movement feels: Sharp, deliberate, controlled, no randomness
    1: {
        name: 'Black Box',
        // Visual Identity
        primaryColor: '#FFFFFF',
        secondaryColor: '#000000',
        accentColor: '#126DFF',
        backgroundColor: '#000000',
        statusBarBg: 'rgba(0, 0, 0, 0.95)',
        hoverGlow: 'rgba(255, 255, 255, 0.9)',
        selectedGlow: 'rgba(18, 109, 255, 1)',
        particleColors: ['rgba(255, 255, 255, 0.08)', 'rgba(18, 109, 255, 0.1)', 'rgba(255, 255, 255, 0.06)'],
        // Behavioral Identity
        animationSpeed: 'slow',
        animationStyle: 'sharp',
        behaviorDescription: 'Mechanical precision - sharp, deliberate, no randomness',
        movementCharacter: 'machine'
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 2: WHITE BOX
    // ════════════════════════════════════════════════════════════
    // Visual: Paper whites, warm gray, archival aesthetic
    // Behavior: Scholarly stillness - like pages settling
    // Movement feels: Gentle, quiet, contemplative, paper-like
    2: {
        name: 'White Box',
        // Visual Identity
        primaryColor: '#4A4A4A',
        secondaryColor: '#FAFAF8',
        accentColor: '#B8B8B0',
        backgroundColor: '#FAFAF8',
        statusBarBg: 'rgba(250, 250, 248, 0.95)',
        hoverGlow: 'rgba(74, 74, 74, 0.15)',
        selectedGlow: 'rgba(184, 184, 176, 0.4)',
        particleColors: ['rgba(184, 184, 176, 0.06)', 'rgba(74, 74, 74, 0.04)', 'rgba(200, 200, 196, 0.05)'],
        // Behavioral Identity
        animationSpeed: 'gentle',
        animationStyle: 'soft',
        behaviorDescription: 'Scholarly stillness - gentle settling, paper-like quiet',
        movementCharacter: 'paper'
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 3: POP ART
    // ════════════════════════════════════════════════════════════
    // Visual: Saturated CMYK, comic book explosions
    // Behavior: Comic energy - like a comic book panel
    // Movement feels: Snappy, explosive, POW! BAM!, attention-grabbing
    3: {
        name: 'Pop Art',
        // Visual Identity
        primaryColor: '#FFED00',
        secondaryColor: '#00D9FF',
        accentColor: '#FFED00',
        backgroundColor: '#FF1493',
        statusBarBg: 'rgba(255, 20, 147, 0.95)',
        hoverGlow: 'rgba(255, 0, 110, 0.9)',
        selectedGlow: 'rgba(255, 237, 0, 0.9)',
        particleColors: ['rgba(0, 217, 255, 0.2)', 'rgba(255, 0, 110, 0.2)', 'rgba(255, 237, 0, 0.18)'],
        // Behavioral Identity
        animationSpeed: 'fast',
        animationStyle: 'pop',
        behaviorDescription: 'Comic energy - snappy, explosive, attention-grabbing',
        movementCharacter: 'comic'
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 4: McLUHAN
    // ════════════════════════════════════════════════════════════
    // Visual: Terminal green, phosphor glow, circuit board
    // Behavior: Digital glitch - like a CRT monitor
    // Movement feels: Glitchy, scanlines, digital artifacts, stuttering
    4: {
        name: 'McLuhan',
        // Visual Identity
        primaryColor: '#00FF41',
        secondaryColor: '#0047AB',
        accentColor: '#FFED00',
        backgroundColor: '#FFFFFF',
        statusBarBg: 'rgba(255, 255, 255, 0.95)',
        hoverGlow: 'rgba(0, 255, 65, 0.7)',
        selectedGlow: 'rgba(0, 71, 171, 0.8)',
        particleColors: ['rgba(0, 255, 65, 0.12)', 'rgba(0, 71, 171, 0.1)', 'rgba(255, 237, 0, 0.1)'],
        // Behavioral Identity
        animationSpeed: 'glitchy',
        animationStyle: 'digital',
        behaviorDescription: 'Digital glitch - terminal aesthetics, scan line artifacts',
        movementCharacter: 'terminal'
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 5: MINIMALISM
    // ════════════════════════════════════════════════════════════
    // Visual: Pure white, hairline black, mathematical grid
    // Behavior: Grid precision - like a blueprint
    // Movement feels: Mathematical, aligned, measured, intentional
    5: {
        name: 'Minimalism',
        // Visual Identity
        primaryColor: '#000000',
        secondaryColor: '#A8A8A8',
        accentColor: '#FFFFFF',
        backgroundColor: '#FFFFFF',
        statusBarBg: 'rgba(255, 255, 255, 0.95)',
        hoverGlow: 'rgba(0, 0, 0, 0.15)',
        selectedGlow: 'rgba(168, 168, 168, 0.3)',
        particleColors: ['rgba(0, 0, 0, 0.03)', 'rgba(168, 168, 168, 0.04)', 'rgba(230, 230, 230, 0.05)'],
        // Behavioral Identity
        animationSpeed: 'precise',
        animationStyle: 'geometric',
        behaviorDescription: 'Grid precision - mathematical, aligned, measured',
        movementCharacter: 'blueprint'
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 6: PERFORMANCE ART
    // ════════════════════════════════════════════════════════════
    // Visual: Off-white kraft, red/blue stamps, photocopy gray
    // Behavior: Theatrical presence - like a stage performance
    // Movement feels: Dramatic, expressive, spotlight moments
    6: {
        name: 'Performance Art',
        // Visual Identity
        primaryColor: '#D93025',
        secondaryColor: '#4285F4',
        accentColor: '#665544',
        backgroundColor: '#F5F2E8',
        statusBarBg: 'rgba(245, 242, 232, 0.95)',
        hoverGlow: 'rgba(217, 48, 37, 0.6)',
        selectedGlow: 'rgba(66, 133, 244, 0.7)',
        particleColors: ['rgba(217, 48, 37, 0.1)', 'rgba(66, 133, 244, 0.08)', 'rgba(102, 85, 68, 0.06)'],
        // Behavioral Identity
        animationSpeed: 'dramatic',
        animationStyle: 'theatrical',
        behaviorDescription: 'Theatrical presence - dramatic, expressive, spotlight moments',
        movementCharacter: 'stage'
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 7: BRITISH
    // ════════════════════════════════════════════════════════════
    // Visual: Mod brights, muted print-era tones, dog-ear fold
    // Behavior: Refined floating - like paper in gentle wind
    // Movement feels: Elegant, dignified, effortless lift
    7: {
        name: 'British',
        // Visual Identity
        primaryColor: '#E6332A',
        secondaryColor: '#0072CE',
        accentColor: '#FFD300',
        backgroundColor: '#F0EDE5',
        statusBarBg: 'rgba(240, 237, 229, 0.95)',
        hoverGlow: 'rgba(230, 51, 42, 0.5)',
        selectedGlow: 'rgba(0, 114, 206, 0.6)',
        particleColors: ['rgba(230, 51, 42, 0.08)', 'rgba(0, 114, 206, 0.1)', 'rgba(255, 211, 0, 0.08)'],
        // Behavioral Identity
        animationSpeed: 'refined',
        animationStyle: 'elegant',
        behaviorDescription: 'Refined floating - elegant, dignified, effortless lift',
        movementCharacter: 'wind'
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 8: FLUXUS
    // ════════════════════════════════════════════════════════════
    // Visual: Manila tan, black ink, rubber-stamp aesthetic
    // Behavior: Playful chaos - like a xerox machine gone wild
    // Movement feels: Random, wobbling, copy errors, playful
    8: {
        name: 'Fluxus',
        // Visual Identity
        primaryColor: '#000000',
        secondaryColor: '#D93025',
        accentColor: '#4285F4',
        backgroundColor: '#E8D5B7',
        statusBarBg: 'rgba(232, 213, 183, 0.95)',
        hoverGlow: 'rgba(0, 0, 0, 0.5)',
        selectedGlow: 'rgba(217, 48, 37, 0.7)',
        particleColors: ['rgba(0, 0, 0, 0.12)', 'rgba(217, 48, 37, 0.15)', 'rgba(66, 133, 244, 0.12)'],
        // Behavioral Identity
        animationSpeed: 'chaotic',
        animationStyle: 'playful',
        behaviorDescription: 'Playful chaos - xerox wobble, random stamps, copy errors',
        movementCharacter: 'xerox'
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 9: PSYCHEDELIC
    // ════════════════════════════════════════════════════════════
    // Visual: Neon colors on blue, liquid blob shapes
    // Behavior: Liquid flow - like lava lamp blobs
    // Movement feels: Swimming, morphing, pulsing, hypnotic waves
    9: {
        name: 'Psychedelic',
        // Visual Identity
        primaryColor: '#00FF00',
        secondaryColor: '#FF00FF',
        accentColor: '#00FFFF',
        backgroundColor: '#0066FF',
        statusBarBg: 'rgba(0, 102, 255, 0.95)',
        hoverGlow: 'rgba(0, 255, 0, 0.8)',
        selectedGlow: 'rgba(0, 255, 255, 0.8)',
        particleColors: ['rgba(0, 255, 0, 0.25)', 'rgba(0, 255, 255, 0.2)', 'rgba(255, 0, 255, 0.25)', 'rgba(255, 100, 0, 0.2)'],
        // Behavioral Identity
        animationSpeed: 'psychedelic',
        animationStyle: 'fluid',
        behaviorDescription: 'Liquid flow - morphing, pulsing, hypnotic waves',
        movementCharacter: 'lava'
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 10: JAPANESE / ZEN
    // ════════════════════════════════════════════════════════════
    // Visual: Paper beige, ink black, vermilion seal
    // Behavior: Zen balance - like leaves on water
    // Movement feels: Meditative, gentle, purposeful, accepting imperfection
    10: {
        name: 'Japanese',
        // Visual Identity
        primaryColor: '#1A1A1A',
        secondaryColor: '#CC3333',
        accentColor: '#e80000',
        backgroundColor: '#E8DCC8',
        statusBarBg: 'rgba(232, 220, 200, 0.95)',
        hoverGlow: 'rgba(204, 51, 51, 0.5)',
        selectedGlow: 'rgba(177, 29, 0, 0.6)',
        particleColors: ['rgba(26, 26, 26, 0.08)', 'rgba(204, 51, 51, 0.12)', 'rgba(74, 85, 104, 0.08)'],
        // Behavioral Identity
        animationSpeed: 'zen',
        animationStyle: 'balanced',
        behaviorDescription: 'Zen balance - meditative, gentle, purposeful stillness',
        movementCharacter: 'water'
    }
};

// Get panel colors based on current issue theme
function getPanelColorsForIssue(issueNumber) {
    // Define panel color schemes that match each issue's visual language
    const panelSchemes = {
        1: { // Black Box - White on black
            border: 'rgba(255, 255, 255, 0.95)',
            glow1: 'rgba(255, 255, 255, 0.9)',
            glow2: 'rgba(255, 255, 255, 0.5)',
            bg: '#1a1a1a',
            shadow: 'rgba(255, 255, 255, 0.6)'
        },
        2: { // White Box - Dark text on white/cream, warm gray tones
            border: 'rgba(51, 51, 51, 0.95)',
            glow1: 'rgba(51, 51, 51, 0.3)',
            glow2: 'rgba(100, 100, 100, 0.2)',
            bg: '#f5f5f5',
            shadow: 'rgba(51, 51, 51, 0.4)'
        },
        3: { // Pop Art - Hot pink/magenta
            border: 'rgba(255, 0, 102, 0.95)',
            glow1: 'rgba(255, 0, 102, 0.9)',
            glow2: 'rgba(255, 0, 102, 0.5)',
            bg: '#FF1493',
            shadow: 'rgba(255, 0, 102, 0.6)'
        },
        4: { // McLuhan - Terminal green on dark
            border: 'rgba(0, 255, 0, 0.95)',
            glow1: 'rgba(0, 255, 0, 0.9)',
            glow2: 'rgba(0, 255, 0, 0.5)',
            bg: '#001a00',
            shadow: 'rgba(0, 255, 0, 0.6)'
        },
        5: { // British - Royal blue/gold
            border: 'rgba(0, 51, 153, 0.95)',
            glow1: 'rgba(0, 51, 153, 0.9)',
            glow2: 'rgba(218, 165, 32, 0.5)',
            bg: '#000033',
            shadow: 'rgba(0, 51, 153, 0.6)'
        },
        6: { // American - Red, white, blue
            border: 'rgba(178, 34, 52, 0.95)',
            glow1: 'rgba(178, 34, 52, 0.9)',
            glow2: 'rgba(60, 59, 110, 0.5)',
            bg: '#1a1a33',
            shadow: 'rgba(178, 34, 52, 0.6)'
        },
        7: { // Italian - Green/white/red
            border: 'rgba(0, 146, 70, 0.95)',
            glow1: 'rgba(0, 146, 70, 0.9)',
            glow2: 'rgba(206, 43, 55, 0.5)',
            bg: '#001a0d',
            shadow: 'rgba(0, 146, 70, 0.6)'
        },
        8: { // French - Tricolor blue
            border: 'rgba(0, 35, 149, 0.95)',
            glow1: 'rgba(0, 35, 149, 0.9)',
            glow2: 'rgba(237, 41, 57, 0.5)',
            bg: '#00112a',
            shadow: 'rgba(0, 35, 149, 0.6)'
        },
        9: { // Psychedelic - Neon green on blue
            border: 'rgba(0, 255, 0, 0.95)',
            glow1: 'rgba(0, 255, 0, 0.9)',
            glow2: 'rgba(0, 255, 255, 0.5)',
            bg: '#0066FF',
            shadow: 'rgba(0, 255, 0, 0.6)'
        },
        10: { // Letters - Red/orange
            border: 'rgba(255, 69, 0, 0.95)',
            glow1: 'rgba(255, 69, 0, 0.9)',
            glow2: 'rgba(255, 140, 0, 0.5)',
            bg: '#1a0a00',
            shadow: 'rgba(255, 69, 0, 0.6)'
        }
    };

    // Return the scheme for this issue, or default to amber
    return panelSchemes[issueNumber] || {
        border: 'rgba(255, 140, 0, 0.95)',
        glow1: 'rgba(255, 140, 0, 0.9)',
        glow2: 'rgba(255, 140, 0, 0.5)',
        bg: '#0055FF',
        // shadow: 'rgba(255, 140, 0, 0.6)'
    };
}

// Apply issue theme - Complete visual transformation
function applyIssueTheme(issueNumber) {
    const theme = issueThemes[issueNumber];
    if (!theme) return;

    const issuePane = document.getElementById('issuePane');
    const paneWindow = document.querySelector('.pane-window');
    const paneHeader = document.querySelector('.pane-header');
    const paneTitle = document.getElementById('paneTitle');
    const paneContent = document.getElementById('paneContent');
    const statusBar = document.querySelector('.status-bar');
    const body = document.body;

    // Remove all previous issue classes from body and issuePane
    if (body) {
        for (let i = 1; i <= 10; i++) {
            body.classList.remove(`issue-${i}-active`);
        }
    }
    if (issuePane) {
        for (let i = 1; i <= 10; i++) {
            issuePane.classList.remove(`issue-${i}-active`);
        }
    }

    // Add current issue class to body and issue pane
    if (body) {
        body.classList.add(`issue-${issueNumber}-active`);
        // No transition - instant theme change
        body.style.transition = 'none';
    }

    // Apply theme to issue pane
    if (issuePane) {
        issuePane.classList.add(`issue-${issueNumber}-active`);
    }

    // Apply theme to pane window
    if (paneWindow) {
        paneWindow.style.background = 'transparent';
    }

    // Apply theme to pane content area
    if (paneContent) {
        paneContent.style.background = 'transparent';
    }

    // Apply status bar theme - transparent overlay that blends with background
    if (statusBar) {
        statusBar.style.background = 'rgba(0, 0, 0, 0.3)';
        statusBar.style.borderBottomColor = `${theme.primaryColor}33`; // 20% opacity
    }

    // Apply pane header theme - transparent overlay that blends with background
    if (paneHeader) {
        paneHeader.style.background = 'rgba(0, 0, 0, 0.3)';
        paneHeader.style.borderBottomColor = `${theme.primaryColor}33`;
    }

    if (paneTitle) {
        paneTitle.style.color = theme.primaryColor;
    }

    // Apply theme CSS variables
    document.documentElement.style.setProperty('--theme-primary', theme.primaryColor);
    document.documentElement.style.setProperty('--theme-secondary', theme.secondaryColor);
    document.documentElement.style.setProperty('--theme-accent', theme.accentColor);
    document.documentElement.style.setProperty('--theme-bg', theme.backgroundColor);
    document.documentElement.style.setProperty('--theme-hover-glow', theme.hoverGlow);
    document.documentElement.style.setProperty('--theme-selected-glow', theme.selectedGlow);

    // Update desktop particles with theme colors
    updateParticlesForTheme(theme);
}

// Update particle colors based on theme
function updateParticlesForTheme(theme) {
    const particles = document.querySelectorAll('.particle');
    if (theme.particleColors && particles.length > 0) {
        particles.forEach((particle, index) => {
            const colorIndex = index % theme.particleColors.length;
            particle.style.background = `radial-gradient(circle, ${theme.particleColors[colorIndex]} 0%, transparent 70%)`;
        });
    }
}

