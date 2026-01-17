// ------------------------------------------------------------
// issuePaneClose.js
// Close issue pane and related functions
// Lines 6668-7784 from script-old.js
// ------------------------------------------------------------

// Expose to global scope for inline onclick handlers
window.openIssueFromLink = openIssueFromLink;

// Close issue pane
function closeIssuePane(skipHistoryUpdate = false) {
    const pane = document.getElementById('issuePane');
    const paneContent = document.getElementById('paneContent');
    pane.classList.remove('active');
    selectPaneFolder(null);

    // Close the issue description panel
    closeIssueDescriptionPanel();

    // Views panel stays visible on desktop - don't close it

    // Reset to neutral desktop theme
    restoreNeutralTheme();

    // Keep the current view mode - don't reset it
    // The selected view will be applied when opening the next issue
    // Update button states to reflect current mode
    const viewButtons = document.querySelectorAll('.view-icon-btn');
    viewButtons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.mode === currentViewMode) {
            btn.classList.add('active');
        }
    });

    // Reset scroll position
    if (paneContent) {
        paneContent.scrollTop = 0;
    }

    // Restore any desktop panels that were hidden when opening the issue
    if (desktopPanelsHidden) {
        const hiddenPanels = document.querySelectorAll('.file-panel[data-hidden-for-issue="true"]');
        hiddenPanels.forEach(panel => {
            panel.style.display = '';
            delete panel.dataset.hiddenForIssue;
        });
        desktopPanelsHidden = false;
    }

    // Show the main description panel when returning to desktop
    const mainDescPanel = document.querySelector('.main-description-panel');
    if (mainDescPanel) {
        mainDescPanel.style.display = '';
    }

    // Hide all issue panels (panels opened while viewing an issue)
    // These have IDs like "panel-issue5-item2-file0"
    // They will be shown again if user returns to the same issue
    const issuePanels = document.querySelectorAll('.file-panel[id^="panel-issue"]');
    issuePanels.forEach(panel => {
        panel.style.display = 'none';
    });

    // Clear current issue
    currentIssueNumber = null;

    // Clear URL hash (unless triggered by popstate - browser back button)
    if (!skipHistoryUpdate && window.location.hash) {
        history.pushState({ issue: null }, '', window.location.pathname);
    }

    // CRITICAL FIX: Refresh the desktop view mode
    // When returning to desktop, we need to re-apply the current view mode
    // to ensure the desktop items are shown (not the issue items from the pane)
    // and that they are in the correct mode (Gallery, List, etc.)
    setTimeout(() => {
        // Force a refresh of the view mode on the desktop container
        if (typeof switchViewMode === 'function') {
            switchViewMode(currentViewMode);
        }
    }, 50); // Small delay to allow pane to hide first
}

// Restore neutral desktop theme
function restoreNeutralTheme() {
    const body = document.body;
    const issuePane = document.getElementById('issuePane');
    const statusBar = document.querySelector('.status-bar');

    // Remove all issue classes from body and issuePane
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

    // Restore neutral desktop background
    if (body) {
        body.style.background = '#F2F3F5';
        body.style.transition = 'background 0.5s ease';
    }

    // Restore neutral status bar
    if (statusBar) {
        statusBar.style.background = '#F2F3F5';
        statusBar.style.borderBottomColor = 'rgba(11, 11, 13, 0.08)';
    }

    // Clear issue date display
    const issueDateDisplay = document.getElementById('issueDateDisplay');
    if (issueDateDisplay) {
        issueDateDisplay.textContent = '';
    }

    // Reset CSS variables to neutral desktop colors
    document.documentElement.style.setProperty('--theme-primary', '#222222');
    document.documentElement.style.setProperty('--theme-secondary', 'rgba(100, 100, 100, 0.8)');
    document.documentElement.style.setProperty('--theme-accent', 'rgba(255, 140, 0, 0.6)');
    document.documentElement.style.setProperty('--theme-hover-glow', 'rgba(255, 140, 0, 0.3)');
    document.documentElement.style.setProperty('--theme-selected-glow', 'rgba(255, 140, 0, 0.5)');

    // Restore neutral particles
    const particles = document.querySelectorAll('.particle');
    const neutralParticleColors = ['rgba(255, 255, 255, 0.03)', 'rgba(255, 255, 255, 0.04)', 'rgba(255, 255, 255, 0.03)', 'rgba(255, 255, 255, 0.02)', 'rgba(255, 255, 255, 0.035)'];
    particles.forEach((particle, index) => {
        particle.style.background = `radial-gradient(circle, ${neutralParticleColors[index]} 0%, transparent 70%)`;
    });
}

// Click on modal backdrop to close (not on window content)
document.addEventListener('DOMContentLoaded', () => {
    const pane = document.getElementById('issuePane');
    const paneWindow = document.querySelector('.pane-window');

    pane.addEventListener('click', (e) => {
        if (e.target === pane) {
            closeIssuePane();
        }
    });

    if (paneWindow) {
        paneWindow.addEventListener('click', (e) => {
            e.stopPropagation();
        });
    }
});

// Track item click handler - opens vinyl audio player panel
document.addEventListener('click', (e) => {
    const trackItem = e.target.closest('.track-item[data-audio-url]');
    if (trackItem) {
        e.preventDefault();
        e.stopPropagation();

        const audioUrl = trackItem.dataset.audioUrl;
        const trackTitle = trackItem.dataset.trackTitle;
        const trackDuration = trackItem.dataset.trackDuration;

        // Get position for the new panel near the clicked item
        const rect = trackItem.getBoundingClientRect();
        const x = rect.right + 20;
        const y = rect.top - 50;

        // Call the vinyl audio player function
        if (typeof openAudioPlayerPanelAtPosition === 'function') {
            openAudioPlayerPanelAtPosition(trackTitle, trackDuration, audioUrl, x, y);
        }
    }
});

// ESC key to close pane
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const pane = document.getElementById('issuePane');
        if (pane.classList.contains('active')) {
            closeIssuePane();
        }
    }

    // View mode keyboard shortcuts (only when pane is open)
    const pane = document.getElementById('issuePane');
    if (pane.classList.contains('active')) {
        const modes = ['icons', 'list', 'columns', 'gallery'];
        const key = parseInt(e.key);

        if (key >= 1 && key <= 4) {
            const mode = modes[key - 1];
            switchViewMode(mode);

            // Update active state in icon buttons
            const viewButtons = document.querySelectorAll('.view-icon-btn');
            viewButtons.forEach(btn => {
                btn.classList.remove('active');
                if (btn.dataset.mode === mode) {
                    btn.classList.add('active');
                }
            });
        }
    }
});

// Open Goeralegan view with FLUORO-inspired design
// Content database - All Issues (Organized by Issue Number -> Item Number)
const contentDB = {
    9: {
        // ISSUE 9 - THE PSYCHEDELIC ISSUE
        1: {
            number: 'ITEM 1',
            title: 'Dream of Goeralegan',
            subtitle: 'Don Snyder',
            text: `Ancestral events sealed in another mystery, some exotic time ago, when I gazed close-eyed through an open columned portico — to broad white limestone places, an ancient sun's rays glinting from austere lines spaced evenly by twin goliath ziggurate masts, translucent glassy stone, rising on the thick jungle rim — reflects bluish windy light on moving forms below — gathering, slowly, this hovering process — ceremoniously stroking my yellow ohs, looking out I see again the yellow parrot bird flapping at the broad-leafed tree which intrudes long branches into my strong shaded room — it is a time we knew would come — Some appear — now speaking to me our special tongue words of that which waits to be done — a woman in yellow cloth sings — and I am then — another place with soft and even light, frames out figures clustered in small groups on the wide stone overhang; a cliff, high and everywhere — distance, unprotected, steeped with danger, yet familiar as she who comes to call me as long before — within this shadowed house of heavy wood, gives me some things, and I grow ever larger — singing, their choired voices chant my phrases as I begin to write, echoed over and again by her singular voice — I write the magics of "Goeralegan."`
        },
        2: {
            number: 'ITEM 2',
            title: 'From The Invasion of Thunderbolt Pagoda',
            subtitle: 'Ira Cohen & Bill Devore',
            text: `A series of six perforated postcards featuring color photographs from the experimental film "The Invasion of Thunderbolt Pagoda." The images capture kaleidoscopic mylar chamber reflections, creating otherworldly transformations of faces and bodies. Accordion-folded with captions on reverse, these photographs document a landmark work of psychedelic cinema and visual experimentation from 1968. The mylar chamber technique produced infinite reflections and distortions, creating images that seem to exist between dimensions.`
        },
        3: {
            number: 'ITEM 3',
            title: 'Musical Scores and Glyphs',
            subtitle: 'Aymon de Sales',
            text: `A single sheet measuring 25-3/4 by 11 inches, folded twice vertically in accordion style. This piece combines Mayan-inspired glyphs with abstract musical notation, creating a visual language that bridges ancient symbolic systems and contemporary experimental music. The drawings suggest both archaeological artifact and avant-garde score, inviting multiple interpretations. The work exemplifies the psychedelic era's fascination with non-Western aesthetic systems and the dissolution of boundaries between visual art and musical composition.`
        },
        4: {
            number: 'ITEM 4',
            title: 'Triptych',
            subtitle: 'Dale Wilbourn',
            text: `A three-panel composition presented as a single sheet (27-1/2 by 8-1/2 inches) folded vertically twice. The triptych features surreal photographic and graphic imagery exploring themes of transformation, consciousness, and visual perception. The accordion-fold format allows the work to be experienced as three distinct moments or as a continuous narrative. The panels create a journey through altered states of visual reality, embodying the psychedelic aesthetic of the era.`
        },
        5: {
            number: 'ITEM 5',
            title: 'Lumagraphs',
            subtitle: 'Don Snyder',
            text: `A sheet of perforated, gummed stamps featuring color photographs of female nudes created using experimental lighting techniques. These "lumagraphs" explore the intersection of photography, light manipulation, and the human form. The stamp format transforms fine art photography into a democratic, distributable medium—a conceptual gesture typical of the era's challenge to traditional art hierarchies. Each image captures light as a tangible, sculptural presence interacting with the body.`
        },
        6: {
            number: 'ITEM 6',
            title: 'Benno Friedman\'s Westerns',
            subtitle: 'Benno Friedman',
            text: `Classic Western film frames subjected to chemical staining and color transformation. Friedman takes iconic imagery from American Western cinema and alters it through experimental darkroom processes, creating surreal, psychedelic reinterpretations of the genre. The chemical interventions dissolve the familiar into the strange, commenting on media, mythology, and altered perception. Cowboys and landscapes become abstract color fields, their narrative content transformed into pure visual experience.`
        },
        7: {
            number: 'ITEM 7',
            title: 'Letter to Diane and Shelley',
            subtitle: 'Vali Myers',
            text: `A personal correspondence combining text, drawings, and photographs. Vali Myers—artist, dancer, and bohemian icon—shares intimate reflections on creativity, nature, and the artistic life. The letter format makes the reader a privileged witness to Myers' visionary worldview. Photographs by Diane Rochlin document Myers' environment and aesthetic. This piece exemplifies the era's blurring of boundaries between art object, personal document, and spiritual testimony.`
        },
        8: {
            number: 'ITEM 8',
            title: 'Poetry Sheet',
            subtitle: 'Gerard Malanga',
            text: `A single sheet featuring verse by Gerard Malanga, Paolo Lionni, Nikki Grand, Harvey Cohen, and John Cale. The reverse side presents photo transformations and experimental typography. This collection brings together voices from the Velvet Underground circle, the Warhol Factory, and the broader New York underground poetry scene. The visual-textual integration reflects the era's multimedia approach to literature, where poems existed as much as visual objects as linguistic constructions.`
        },
        9: {
            number: 'ITEM 9',
            title: 'The Soul of the Word',
            subtitle: 'Marian Zazeela',
            text: `Text and calligraphic designs exploring the spiritual and visual dimensions of language. Zazeela, longtime collaborator with La Monte Young, presents words as both semantic content and visual phenomena. Her calligraphy transforms letters into meditative objects, suggesting connections between writing systems, consciousness, and sacred art. The piece investigates how visual form can embody spiritual meaning, drawing on traditions from Islamic calligraphy to abstract expressionism.`
        },
        10: {
            number: 'ITEM 10',
            title: 'Dream Music',
            subtitle: 'Terry Riley',
            text: `An essay by La Monte Young on oneiric music and the relationship between dreams and sound. The reverse features a circular musical score by minimalist composer Terry Riley. This double-sided piece connects the emerging minimalist movement with expanded consciousness practices. Riley's circular score suggests music without beginning or end—a continuous present tense that mirrors both dream logic and psychedelic temporality. The graphic score can be read from any starting point, in any direction.`
        },
        11: {
            number: 'ITEM 11',
            title: 'Audio: Joyous Lake',
            subtitle: 'Christopher Tree',
            text: `A two-sided phonograph recording featuring instrumental and vocal compositions. Side A presents spontaneous improvisational music recorded during psychedelic sessions. Side B features Christopher Tree's visionary vocal performances. These recordings document the era's experimental approach to music-making, where consciousness exploration and sonic exploration merged. The music moves between structure and freedom, rhythm and drone, voice and instrument in fluid, unpredictable ways.`
        },
        12: {
            number: 'ITEM 12',
            title: 'Sentimental Metaphrastic',
            subtitle: 'Lionel Ziprin',
            text: `A poem by Lionel Ziprin with photograph by Tom Carroll. Ziprin—poet, mystic, and Lower East Side visionary—presents text that operates on multiple levels simultaneously: linguistic, spiritual, and typographical. Carroll's photograph provides a visual counterpoint to the verbal complexity. The work exemplifies the kabbalistic strain in 1960s underground poetry, where language becomes a technology for accessing hidden dimensions of reality and consciousness.`
        }
    },

    1: {
        // ISSUE 1 - THE BLACK BOX (1965)
        1: {
            number: 'ITEM 1',
            title: 'Box',
            text: `The inaugural issue arrives in a distinctive black hinged box measuring 9-1/2 × 12-1/2 × 3/4 inches, marked with the letter A. This elegant container sets the tone for ASPEN's multimedia approach—packaging as art object, magazine as experience. The black box immediately signals departure from traditional magazine format, promising something experimental and precious within. Designed by George Lois with Tom Courtos and Ralph Tuzzo, it establishes ASPEN's identity as a "magazine in a box."`
        },
        2: {
            number: 'ITEM 2',
            title: 'Jazz: A Cool Duel',
            subtitle: 'Various Contributors',
            text: `Three jazz musicians offer contrasting perspectives on America's indigenous art form. Freddie Fisher champions Dixieland's traditional roots and collective improvisation. Jon Hendricks advocates for contemporary jazz's harmonic sophistication and individual expression. Chuck Israels provides a broad overview connecting jazz's evolution to larger cultural currents. This multi-voice format exemplifies ASPEN's dialogic approach—presenting multiple viewpoints rather than singular authority.`
        },
        3: {
            number: 'ITEM 3',
            title: 'Jazz Recording',
            subtitle: 'Bill Evans Trio & Others',
            text: `A two-sided flexidisc phonograph recording. Side A features traditional jazz from the 1964 Aspen Jazz Party, capturing the spontaneity and collective energy of festival performance. Side B presents the Bill Evans Trio in a Verve Records release, showcasing Evans' lyrical piano style and the trio's intimate interplay. The recording demonstrates ASPEN's commitment to sonic documentation—making live performance accessible through the magazine format.`
        },
        4: {
            number: 'ITEM 4',
            title: 'Cross-Country Skiing',
            subtitle: 'Denis Higgins & John Henry Auran',
            text: `An exploration of Nordic skiing's aesthetics and technique. Denis Higgins and John Henry Auran examine cross-country skiing as both athletic discipline and meditative practice. The piece considers movement through winter landscape, the rhythm of stride and glide, and skiing's connection to mountain environment. Reflects ASPEN's namesake location and the magazine's early focus on mountain culture and winter sports.`
        },
        5: {
            number: 'ITEM 5',
            title: 'Stillwater Ranch',
            subtitle: 'Peggy Clifford',
            text: `Peggy Clifford profiles Stillwater ranch and architect-planner Frederic Benedict. The feature examines how thoughtful design responds to mountain topography and climate. Benedict's approach integrates buildings with landscape rather than imposing upon it—a philosophy aligned with emerging environmental consciousness. The profile connects architecture, nature, and lifestyle, themes central to ASPEN's vision of "culture along with play."`
        },
        6: {
            number: 'ITEM 6',
            title: 'The White-Tailed Ptarmigan',
            subtitle: 'Timothy Thomas & Tony Gauba',
            text: `Timothy Thomas and Tony Gauba examine the white-tailed ptarmigan's remarkable adaptations to alpine habitat. The bird's seasonal plumage changes, behavioral patterns, and ecological niche demonstrate evolutionary ingenuity. This natural history piece reflects ASPEN's attention to mountain ecology and the magazine's role as cultural guide to the Aspen region's natural and human environment.`
        },
        7: {
            number: 'ITEM 7',
            title: 'Design Conference Excerpts',
            subtitle: 'Various Speakers',
            text: `Thirteen excerpts from the 15th International Design Conference in Aspen. Speakers including Stewart L. Udall, Philip M. Hauser, and others address technology's impact on society, urban planning challenges, and design philosophy. The collection captures mid-1960s optimism about design's potential to solve social problems, while acknowledging emerging concerns about technology's unintended consequences. Represents ASPEN's connection to the international design community.`
        },
        8: {
            number: 'ITEM 8',
            title: 'Publisher Letter',
            subtitle: 'Phyllis Johnson',
            text: `Phyllis Johnson's letter to subscribers introduces ASPEN's vision and rationale. She explains the magazine's departure from traditional bound format, its commitment to showcasing "culture along with play," and her ambition for each issue to serve as "a time capsule of a certain period, point of view, or person." This founding statement establishes the editorial philosophy that would guide ASPEN through its evolution from regional magazine to avant-garde art publication.`
        },
        9: {
            number: 'ITEM 9',
            title: 'Advertisement Portfolio',
            subtitle: 'Various Advertisers',
            text: `A folder containing promotional materials from IBM, Fabergé, Grant's, Xerox, Adele Simpson, and the Seven Arts Book Society. These advertisements document mid-1960s consumer culture and corporate design aesthetics. Later issues would eliminate advertising entirely, but this first issue reflects ASPEN's initial hybrid identity—part lifestyle magazine, part art publication. The ads themselves become historical artifacts.`
        }
    },

    2: {
        // ISSUE 2 - THE WHITE BOX (1966)
        1: {
            number: 'ITEM 1',
            title: 'The White Box',
            subtitle: 'Frank Kirk & Tony Angotti',
            text: `The container itself: a white hinged box measuring 9-1/2 × 12-1/2 × 3/4 inches. Designed by Frank Kirk with Tony Angotti, the white box provides visual and conceptual counterpoint to Issue 1's black box. The pristine white surface suggests purity, possibility, and minimalist aesthetic. This second issue contains seven unnumbered items with no advertisements—a move toward ASPEN's future as pure art publication.`
        },
        2: {
            number: 'ITEM 2',
            title: 'Scriabin: Again and Again',
            subtitle: 'Faubion Bowers',
            text: `Faubion Bowers examines Russian composer Alexander Scriabin's life, work, and visionary philosophy. Scriabin's late compositions pursued mystical synthesis of sound, color, and spiritual transformation. Bowers explores Scriabin's synesthetic theories and his unfinished "Mysterium"—a multimedia work intended to transfigure human consciousness. The essay positions Scriabin as proto-psychedelic visionary decades before the 1960s counterculture.`
        },
        3: {
            number: 'ITEM 3',
            title: 'Works by Alexander Scriabin',
            subtitle: 'Daniel Kunin',
            text: `Phonograph recording of Scriabin compositions performed by Daniel Kunin. Recorded March 23, 1966 at Steinway Hall, the flexidisc features Prelude E Major (Op. 11, No. 9), Prelude G Flat Major (Op. 11, No. 13), Prelude D Flat Major (Op. 11, No. 15), and the Tenth Sonata across two sides. Kunin's performances illuminate Scriabin's harmonic innovations and mystical intensity. The recording extends ASPEN's multimedia approach—uniting critical text with direct musical experience.`
        },
        4: {
            number: 'ITEM 4',
            title: 'Ski Racing: Edging the Possible',
            subtitle: 'Martin Luray',
            text: `Martin Luray explores downhill skiing's mystique, examining the sport's combination of technical precision, physical courage, and psychological focus. The piece considers skiing's relationship to speed, gravity, and controlled risk. Luray captures the racer's experience of line selection, edge control, and split-second decision-making. Continues ASPEN's engagement with mountain sports culture and athletic performance as aesthetic experience.`
        },
        5: {
            number: 'ITEM 5',
            title: 'The Robert Murrays',
            subtitle: 'Peggy Clifford',
            text: `Peggy Clifford profiles the Robert Murray residence, a mountain home demonstrating site-responsive design principles. The architecture integrates with topography rather than dominating it, using materials and forms that complement natural surroundings. The Murrays' lifestyle reflects values of simplicity, connection to nature, and thoughtful consumption. The profile continues ASPEN's attention to mountain living and design philosophy.`
        },
        6: {
            number: 'ITEM 6',
            title: 'Farewell to a Canyon',
            subtitle: 'Anonymous',
            text: `An unsigned account documenting Glenwood Canyon's transformation through development. The anonymous author laments the loss of natural beauty to infrastructure projects. Written during early environmental movement emergence, the piece reflects growing awareness of development's costs. The anonymity suggests collective rather than individual voice—speaking for a community witnessing irreversible landscape change. Prescient environmental consciousness before Earth Day 1970.`
        },
        7: {
            number: 'ITEM 7',
            title: 'The Young Outs vs. The Establishment',
            subtitle: 'Various Speakers',
            text: `Seventeen excerpts from Aspen Film Conference papers. Speakers including Lionel Trilling, Jean Renoir, Eva Marie Saint, and others address cinema's cultural role, generation gaps in film aesthetics, and tensions between commercial and artistic filmmaking. The collection captures mid-1960s debates about film's direction as medium and art form. Reflects ASPEN's positioning at intersection of high culture, popular culture, and emerging counterculture.`
        }
    },

    3: {
        // ISSUE 3 - POP ART ISSUE (1966)
        1: {
            number: 'ITEM 1',
            title: 'Detergent Box Container',
            subtitle: 'Andy Warhol & David Dalton',
            text: `Designed by Andy Warhol and David Dalton, the container mimics a detergent box—a brilliant Pop Art gesture. The format transforms commercial packaging into art object while making art object resemble commercial packaging. This conceptual joke embodies Pop Art's core concerns: consumer culture, mechanical reproduction, and the dissolution of boundaries between art and commerce. The box itself is the first "work" in the issue.`
        },
        2: {
            number: 'ITEM 2',
            title: 'Music, Man, That\'s Where It\'s At',
            subtitle: 'Various Contributors',
            text: `A folder designed like a rock band press kit, containing Items 3-6. The packaging mimics music industry promotional materials—another Pop Art appropriation of commercial forms. The folder promises insider access to rock and roll culture while playfully maintaining the distance of critique. Design aesthetic borrows from concert posters, album covers, and fan magazines.`
        },
        3: {
            number: 'ITEM 3',
            title: 'The View from the Bandstand',
            subtitle: 'Lou Reed',
            text: `Lou Reed offers the musician's perspective on rock culture. Reed, then with the Velvet Underground, provides insider view of performance, recording, and the New York underground music scene. His account captures rock's artistic possibilities beyond entertainment—music as avant-garde practice. Reed's presence connects ASPEN to the Warhol Factory circle and the experimental rock emerging from New York's downtown scene.`
        },
        4: {
            number: 'ITEM 4',
            title: 'The View from the Critic\'s Desk',
            subtitle: 'Robert Shelton',
            text: `Music critic Robert Shelton examines rock's evolution and cultural significance. Shelton, who championed Bob Dylan's early career, analyzes rock's transformation from teenage entertainment to serious art form. The essay considers rock's relationship to folk tradition, poetry, and social commentary. Represents critical establishment's growing recognition of rock's artistic legitimacy.`
        },
        5: {
            number: 'ITEM 5',
            title: 'The View from the Dance Floor',
            subtitle: 'Bob Chamberlain',
            text: `Bob Chamberlain provides the fan's perspective—rock experienced through dancing, concert-going, and record collecting. This view emphasizes rock's participatory nature and its role in youth culture and identity formation. Chamberlain captures the visceral, communal experience of rock beyond its sonic qualities. Completes the issue's multiple-perspective approach to rock culture.`
        },
        6: {
            number: 'ITEM 6',
            title: 'Peter Walker & John Cale Recording',
            subtitle: 'Peter Walker & John Cale',
            text: `Phonograph recording featuring Peter Walker's "White Wind" and John Cale's "Loop." Walker's piece demonstrates acoustic guitar's experimental possibilities. Cale's contribution features viola drone and repetition—minimalist techniques applied to rock instrumentation. Cale's presence links classical avant-garde (his work with La Monte Young) to rock experimentation (Velvet Underground). The recording embodies Pop Issue's attention to musical boundary-crossing.`
        },
        7: {
            number: 'ITEM 7',
            title: 'Homeward Bound: The Rand House',
            subtitle: 'Bob Chamberlain',
            text: `Bob Chamberlain profiles a contemporary residence, examining how Pop aesthetic influences domestic architecture and interior design. The piece considers how consumer culture shapes living spaces and lifestyle choices. Connects Pop Art's engagement with commercial culture to everyday life. Architecture becomes another site where art and commerce intersect.`
        },
        8: {
            number: 'ITEM 8',
            title: 'Art Reproductions',
            subtitle: 'Various Artists',
            text: `Twelve art reproductions from Thomas Powers' collection featuring works by Rosenquist, Riley, Lichtenstein, Warhol, Oldenburg, Johns, de Kooning, and others. The selection surveys Pop Art and contemporary painting. Reproductions themselves raise Pop questions about originality, reproduction, and art's circulation. In ASPEN's format, these images become possessable artworks—democratic distribution challenging gallery/museum exclusivity.`
        },
        9: {
            number: 'ITEM 9',
            title: 'Underground Film Flip Book',
            subtitle: 'Jack Smith & Andy Warhol',
            text: `A flip book featuring snippets from underground films by Jack Smith and Andy Warhol. The format transforms cinema into handheld object—film as physical, manipulable medium. Smith's surreal imagery and Warhol's deadpan observation compress into sequential still images. The flip book format references early cinema while adapting underground film to magazine distribution. Cinema becomes another reproducible, distributable art form.`
        },
        10: {
            number: 'ITEM 10',
            title: 'Ten Trip Ticket Book',
            subtitle: 'Various Speakers',
            text: `Excerpts from Berkeley LSD Conference papers by fourteen presenters. Contributors discuss psychedelic experiences, consciousness research, therapeutic applications, and cultural implications. The collection captures early LSD discourse before prohibition—when psychedelics remained topics for academic and therapeutic investigation. Represents counterculture's emergence into public discussion. Presages Issue 9's full psychedelic focus.`
        },
        11: {
            number: 'ITEM 11',
            title: 'The Plastic Exploding Inevitable',
            subtitle: 'Warhol Factory',
            text: `The Warhol Factory's underground newspaper documenting the Exploding Plastic Inevitable multimedia performances. Combines Velvet Underground music, Warhol films, Gerard Malanga's dancing, and light shows into total sensory environment. The newspaper format transforms performance into document. Captures Factory aesthetic—amateur production values concealing sophisticated conceptual operations. Historic document of landmark multimedia performances.`
        },
        12: {
            number: 'ITEM 12',
            title: 'Advertisements',
            subtitle: 'Various Advertisers',
            text: `Loose advertisements for various brands and services. Following Issue 3, ASPEN would eliminate advertising entirely. These ads become the last commercial content, marking transition from lifestyle magazine to pure art publication. In Pop Art context, advertisements gain additional resonance—are they being critiqued or celebrated? The ambiguity is precisely Pop's point.`
        }
    },

    4: {
        // ISSUE 4 - McLUHAN ISSUE (1967)
        1: {
            number: 'ITEM 1',
            title: 'Box Container',
            subtitle: 'Quentin Fiore',
            text: `Designed by Quentin Fiore, the hinged box (9-1/2 × 12-1/2 × 3/4 inches) features circuit board imagery and wraparound text opening with McLuhan's famous declaration: "All media work us over completely... The medium is the massage." The container itself embodies McLuhan's media theory—packaging as message, design as content. Fiore, McLuhan's collaborator on "The Medium is the Massage," brings that book's visual sensibility to ASPEN's format.`
        },
        2: {
            number: 'ITEM 2',
            title: 'The Medium Is the Massage',
            subtitle: 'Marshall McLuhan & Quentin Fiore',
            text: `A poster-sized mosaic of pages adapted from McLuhan and Fiore's groundbreaking book. The work presents McLuhan's media theory through visual-verbal collage: fragmented text, photographic images, typographical experiments. The format performs McLuhan's argument—demonstrating how visual media reshape perception and understanding. Reading becomes viewing; linear argument becomes associative experience. A manifesto for the electronic age in visual form.`
        },
        3: {
            number: 'ITEM 3',
            title: 'The TV Generation',
            subtitle: 'Various Contributors',
            text: `Features a color photograph from the Tribal Stomp at San Francisco's Avalon Ballroom—documenting psychedelic dance culture and light show aesthetics. Reverse side includes Grace Glueck's "New Mix for New Mex," an interview excerpt with Allen Cohen from the San Francisco Oracle, and an excerpt from "Inner Space" by Dropper Ishmael. The piece connects McLuhan's media theory to emerging counterculture—both exploring consciousness transformation through new forms of perception and communication.`
        },
        4: {
            number: 'ITEM 4',
            title: 'Diary',
            subtitle: 'John Cage',
            text: `John Cage's "How to Improve the World (You Will Only Make Matters Worse)" presents chance-generated observations, aphorisms, and provocations. Cage applies compositional principles to writing—using randomness, juxtaposition, and non-linear structure. The text performs Cage's philosophy: embracing accident, questioning intention, finding meaning in contingency. McLuhan and Cage share interest in media's effects on consciousness—both examine how forms of communication shape thought itself.`
        },
        5: {
            number: 'ITEM 5',
            title: 'The Electronics of Music',
            subtitle: 'Faubion Bowers & Daniel Kunin',
            text: `Essay examining electronic music's development, aesthetic principles, and cultural implications. Bowers and Kunin explore how electronic technology transforms musical composition, performance, and listening. The piece connects to McLuhan's media theory—new technologies create new sensory experiences and new forms of consciousness. Electronic music exemplifies media's power to reshape perception and expression.`
        },
        6: {
            number: 'ITEM 6',
            title: 'A Recorded Sampler of Electronic Music',
            subtitle: 'Mario Davidovsky & Gordon Mumma',
            text: `Phonograph recording featuring electronic compositions by Mario Davidovsky and Gordon Mumma. Davidovsky's work combines acoustic instruments with electronic sounds—exploring the meeting point of human performance and machine-generated sound. Mumma's pieces investigate feedback systems and electronic circuitry as compositional elements. The recording makes electronic music's radical sonic possibilities directly accessible, extending ASPEN's multimedia format.`
        },
        7: {
            number: 'ITEM 7',
            title: 'The Braille Trail',
            subtitle: 'Bob Lewis & Alfred Etter',
            text: `Description of a nature trail designed for blind visitors. Bob Lewis and Alfred Etter document how tactile and auditory information can create rich environmental experience. The piece exemplifies McLuhan's interest in sensory ratios—how different media emphasize different senses. The Braille Trail reconfigures nature appreciation for non-visual perception, demonstrating how changing the medium changes the message.`
        },
        8: {
            number: 'ITEM 8',
            title: 'Psycles',
            subtitle: 'Danny Lyon',
            text: `Excerpts from Danny Lyon's "The Bikeriders," documenting the Chicago Outlaws motorcycle club through photographs and first-person accounts. Bob Chamberlain's prefatory meditation frames the work. Lyon's documentary approach captures outlaw motorcycle culture's codes, rituals, and values. The piece connects to McLuhan's interest in tribal identities emerging within electronic culture—motorcycle clubs as contemporary tribes with their own media forms and communication systems.`
        },
        9: {
            number: 'ITEM 9',
            title: 'Advertisements Folder',
            subtitle: 'Various Advertisers',
            text: `Contains multiple promotional materials from major brands and cultural organizations. These are the final advertisements in ASPEN's history. In McLuhan Issue context, ads become objects of study—exemplifying how commercial messages shape consciousness and desire. The advertising folder allows readers to examine media's persuasive techniques while maintaining critical distance. After this issue, ASPEN eliminates advertising entirely.`
        }
    },

    5: {
        // ISSUE 5+6 - MINIMALISM ISSUE (1967)
        1: {
            number: 'ITEM 1',
            title: 'White Two-Piece Box',
            subtitle: 'Brian O\'Doherty, David Dalton, Lynn Letterman',
            text: `White two-piece box (8-1/4" × 8-1/4" × 2-1/8") housing all contents. Edited by Brian O'Doherty with art direction by David Dalton and Lynn Letterman. The square format and minimal aesthetic reflect the issue's focus on conceptual and minimalist art. The white box suggests gallery space—neutral container allowing contents to speak. The double issue designation (5+6) indicates expanded scope and ambition.`
        },
        2: {
            number: 'ITEM 2',
            title: 'Contents',
            subtitle: 'Brian O\'Doherty',
            text: `Editor's descriptive guide to the issue's contents. O'Doherty, art critic and artist, frames the issue's engagement with conceptual art, minimalism, and postmodern theory. The contents list itself becomes conceptual gesture—documentation as art, description as critical practice. Prepares reader for issue's challenging, theory-inflected approach to art and culture.`
        },
        3: {
            number: 'ITEM 3',
            title: 'Three Essays',
            subtitle: 'Barthes, Kubler, Sontag',
            text: `Post-modern critical texts by Roland Barthes ("The Death of the Author"), George Kubler ("Style and the Representation of Historical Time"), and Susan Sontag ("The Aesthetics of Silence"). These foundational essays articulate emerging post-structuralist and conceptual art theories. Barthes challenges authorial authority; Kubler examines art history's temporal structures; Sontag explores silence, absence, and negation in contemporary art. Together they provide theoretical framework for understanding minimalism's radical ambitions.`
        },
        4: {
            number: 'ITEM 4',
            title: 'Beckett/Gabo & Pevsner Recording',
            subtitle: 'Samuel Beckett, Naum Gabo, Antoine Pevsner',
            text: `Phonograph recording featuring Samuel Beckett's "Text for Nothing #8" and "The Realistic Manifesto" by constructivist artists Naum Gabo and Antoine Pevsner. Beckett's text explores language's limits and consciousness's fragmentation—themes resonant with minimalism's reductive aesthetic. The Realistic Manifesto connects early 20th-century modernism to 1960s minimalism, establishing historical continuity. Voice recordings make literary and theoretical texts into sonic experiences.`
        },
        5: {
            number: 'ITEM 5',
            title: 'Burroughs/Robbe-Grillet Recording',
            subtitle: 'William S. Burroughs, Alain Robbe-Grillet',
            text: `Phonograph recording featuring William S. Burroughs reading from "Nova Express" and Alain Robbe-Grillet reading from "Jealousy." Burroughs' cut-up technique and Robbe-Grillet's objective description both challenge traditional narrative. Their experimental approaches to language parallel minimalism's challenge to traditional art-making. The recordings preserve authorial voices while transforming texts into temporal, performed experiences.`
        },
        6: {
            number: 'ITEM 6',
            title: 'Feldman/Cage Recording',
            subtitle: 'Morton Feldman, John Cage',
            text: `Phonograph recording of Morton Feldman's "The King of Denmark" and John Cage's "Fontana Mix-Feed." Feldman's piece explores quiet sounds, long durations, and subtle variations—musical minimalism. Cage's work uses chance operations and electronic manipulation. Both composers investigate sound itself rather than conventional musical expression. The recording makes avant-garde composition directly accessible.`
        },
        7: {
            number: 'ITEM 7-11, 25-27',
            title: 'Maze Model Parts',
            subtitle: 'Tony Smith',
            text: `Eight cardboard components forming Tony Smith's three-dimensional sculptural model "Maze." Readers assemble the work themselves—transforming from viewer to participant. The DIY format democratizes sculpture while investigating form, space, and modular construction. Smith's minimalist sculpture becomes reproducible, distributable object. Assembly instructions make artistic process transparent and participatory.`
        },
        8: {
            number: 'ITEM 12',
            title: 'Merce Cunningham Recording',
            subtitle: 'Merce Cunningham',
            text: `Spoken word recording of Merce Cunningham discussing dance and choreography. Cunningham, longtime Cage collaborator, explains his chance-based choreographic methods and his view of dance as pure movement rather than narrative or emotion. His approach parallels minimalism's investigation of fundamental elements—in dance's case, the body moving through space and time. The recording documents crucial figure in post-war avant-garde.`
        },
        9: {
            number: 'ITEM 13',
            title: 'Duchamp and Huelsenbeck Recording',
            subtitle: 'Marcel Duchamp, Richard Huelsenbeck',
            text: `Spoken word recording featuring Marcel Duchamp's "The Creative Act" and Richard Huelsenbeck's Dada poetry readings. Duchamp's essay articulates conceptual art's founding principles—art as idea rather than object. Huelsenbeck's performances preserve Dada's anarchic energy and sound poetry experiments. The recording connects 1960s conceptualism to its Dada precedents, establishing historical lineage.`
        },
        10: {
            number: 'ITEM 14',
            title: 'The Russian Desert',
            subtitle: 'Douglas MacAgy',
            text: `Essay by Douglas MacAgy examining Russian art history, particularly constructivism and suprematism. MacAgy traces minimalism's roots in early 20th-century Russian avant-garde. The essay provides historical context for 1960s minimalism—showing how Malevich, Tatlin, and Rodchenko anticipated contemporary concerns with geometric abstraction, material presence, and art's social function.`
        },
        11: {
            number: 'ITEM 15-19',
            title: 'Visual/Conceptual Works',
            subtitle: 'Various Artists',
            text: `Collection including Michael Butor's bilingual poem "Conditionnement"/"Repair," Dan Graham's conceptual poetry, Sol Lewitt's installation documentation, Mel Bochner's three-dimensional grid study, and Brian O'Doherty's performance piece. Each work investigates systems, structures, and conceptual frameworks rather than traditional aesthetic pleasure. Together they demonstrate conceptual art's diverse practices and shared concerns with process, documentation, and dematerialization.`
        },
        12: {
            number: 'ITEM 20-21',
            title: 'Musical Scores',
            subtitle: 'Morton Feldman, John Cage',
            text: `Printed musical scores by Feldman and Cage. The scores themselves become visual objects—notation as graphic design. Feldman's score shows his approach to duration and density. Cage's graphic score challenges traditional notation. By including scores alongside recordings, ASPEN presents multiple ways of experiencing musical works—as sound, as visual object, as conceptual instruction.`
        },
        13: {
            number: 'ITEM 22',
            title: 'Drawings',
            subtitle: 'Tony Smith',
            text: `Tony Smith's documentation of "Maze" project—drawings revealing the sculpture's geometric logic and modular construction. The drawings complement the cardboard model, showing different ways of understanding three-dimensional form. Documentation becomes artwork; process becomes content. Exemplifies minimalism's interest in making artistic decisions visible and systematic.`
        },
        14: {
            number: 'ITEM 23',
            title: 'Translation',
            subtitle: 'Richard Howard',
            text: `Richard Howard's English translation of Alain Robbe-Grillet excerpt from "Jealousy." The translation accompanies the recording, allowing readers to follow Robbe-Grillet's precise, objective prose. Howard, major translator of French literature, makes nouveau roman accessible to English readers. The combination of recording and printed translation creates multimedia reading experience.`
        },
        15: {
            number: 'ITEM 24',
            title: 'Film Reel',
            subtitle: 'Richter, Moholy-Nagy, Morris, VanDerBeek, Rauschenberg',
            text: `Super-8mm film reel featuring four short films by Hans Richter, László Moholy-Nagy, Robert Morris with Stan VanDerBeek, and Robert Rauschenberg. The selection spans avant-garde film history from 1920s abstract cinema to 1960s minimalist performance documentation. Morris and Rauschenberg connect minimalist sculpture to time-based media. The reel demonstrates ASPEN's multimedia ambition—including actual film alongside recordings, texts, and objects.`
        },
        16: {
            number: 'ITEM 28',
            title: 'Advertisements Folder',
            subtitle: 'Various',
            text: `Multiple promotional materials and subscription forms. Final advertising materials in ASPEN's run. The folder's minimal design reflects issue's overall aesthetic. After this double issue, ASPEN fully commits to ad-free publication. The presence of commercial materials in this conceptually rigorous issue creates productive tension between art and commerce.`
        }
    },

    6: {
        // ISSUE 6A - PERFORMANCE ART ISSUE (1968-69)
        1: {
            number: 'ITEM 1',
            title: 'Envelope',
            subtitle: 'Ralph Ortiz',
            text: `Mailing envelope (7.5 x 10.5 inches) designed by Ralph Ortiz. Unlike previous boxed issues, Issue 6A arrives as portfolio in envelope—reflecting its documentary nature and guerrilla aesthetic. The envelope format suggests informal distribution, democratic access, and performance art's ephemeral character. Ortiz, destruction artist and performance pioneer, sets tone for issue focused on Judson Gallery's experimental performance scene.`
        },
        2: {
            number: 'ITEM 2',
            title: 'Peace Object',
            subtitle: 'Lil Picard',
            text: `Collage and notes by Lil Picard dated October 20, 1967. Picard's assemblage combines found materials, text fragments, and visual elements. Her "Peace Object" responds to Vietnam War, connecting performance art to political activism. The work exemplifies Fluxus-influenced approach—art as social intervention, aesthetic gesture as political statement. Picard's contribution represents female voice in male-dominated performance art scene.`
        },
        3: {
            number: 'ITEM 3',
            title: 'Sky/Change',
            subtitle: 'Geoffrey Hendricks',
            text: `Geoffrey Hendricks' notes on a projected sky environment from Fall 1967. Hendricks proposes large-scale environmental work using sky as medium. The piece exists as proposal and documentation rather than realized object—exemplifying conceptual art's dematerialization. Hendricks' sky pieces connect earth art, conceptual art, and performance, investigating scale, duration, and natural phenomena as artistic materials.`
        },
        4: {
            number: 'ITEM 4',
            title: 'No',
            subtitle: 'Kate Millett',
            text: `Kate Millett's event notes for Judson Gallery performance (October 21, 1967). Millett, later famous for "Sexual Politics," presents early performance work. Her piece "No" likely addresses gender, power, and refusal. The documentation preserves ephemeral performance through description and instruction. Connects early feminist consciousness to performance art's investigation of body, identity, and social roles.`
        },
        5: {
            number: 'ITEM 5',
            title: 'Push and Pull: A Furniture Comedy for Hans Hoffman',
            subtitle: 'Allan Kaprow',
            text: `Allan Kaprow's performance description. Kaprow, inventor of "Happenings," creates participatory event using furniture as sculptural material. The title references Hans Hofmann's push-pull theory of pictorial space—Kaprow translates painting concepts to three-dimensional performance. His work emphasizes process, participation, and everyday materials. Documentation describes actions rather than showing results—performance exists in description and memory.`
        },
        6: {
            number: 'ITEM 6',
            title: 'Program Notes for "Soft Transformations"',
            subtitle: 'Nam June Paik, Charlotte Moorman, Takahiko Iimura, Jud Yalkut',
            text: `Documentation of evening featuring Nam June Paik and Charlotte Moorman's collaboration, Takahiko Iimura's work, and films by Jud Yalkut. Paik and Moorman's performances combine music, video, and body art—pioneering video art and multimedia performance. The program represents intersection of performance, technology, and expanded cinema. Documents crucial moment in video art's emergence.`
        },
        7: {
            number: 'ITEM 7',
            title: 'The Diagram of Projection of "White Calligraphy"',
            subtitle: 'Takahiko Iimura',
            text: `Takahiko Iimura's performance notes from Judson Gallery, October 1967. Iimura's work investigates light, projection, and space—cinema without film, performance without performers. His diagrams show how projected light becomes sculptural medium. The piece connects minimalism, conceptual art, and expanded cinema. Documentation makes invisible light patterns visible through diagram and description.`
        },
        8: {
            number: 'ITEM 8',
            title: 'Summer in Easthampton Letter',
            subtitle: 'Ken Jacobs',
            text: `Ken Jacobs' descriptive letter to John Hendricks regarding film experimentation during summer in East Hampton. Jacobs discusses technical processes, aesthetic discoveries, and creative community. The correspondence format makes private artistic discussion public. Jacobs' shadow play and projection experiments anticipate his later "Nervous System" performances. Letter preserves moment of artistic discovery and technical innovation.`
        },
        9: {
            number: 'ITEM 9',
            title: 'Viking Dada',
            subtitle: 'Al Hansen',
            text: `Al Hansen's illustrated collage on provo action. Hansen, Fluxus artist and happening pioneer, documents European anarchist youth movement. His collage technique—combining found images, text, and drawing—extends Dada collage tradition. The piece connects 1960s political activism to historical avant-garde. Hansen's work bridges abstract expressionism, happenings, Fluxus, and political art.`
        },
        10: {
            number: 'ITEM 10',
            title: 'Divisions and Rubble',
            subtitle: 'Carolee Schneemann',
            text: `Carolee Schneemann's performance notes from Judson Gallery. Schneemann, pioneering feminist performance artist, uses body as material and medium. Her performances investigate gender, sexuality, and embodiment. "Divisions and Rubble" likely addresses fragmentation, destruction, and reconstruction. Documentation preserves challenging, controversial work addressing taboo subjects through visceral performance.`
        },
        11: {
            number: 'ITEM 11',
            title: 'Heavy Yoga',
            subtitle: 'Steve Rose',
            text: `Steve Rose's performance description from November 28, 1967. "Heavy Yoga" suggests fusion of Eastern spiritual practices with Western performance art. The piece likely investigates physical endurance, consciousness alteration, and body-mind relationships. Reflects performance art's engagement with non-Western philosophies and practices. Documentation describes durational performance and its effects.`
        },
        12: {
            number: 'ITEM 12',
            title: 'Destruction Theater Manifesto',
            subtitle: 'Ralph Ortiz',
            text: `Ralph Ortiz's performance notes and theoretical statement. Ortiz's "destruction art" uses violent gestures—smashing objects, destroying materials—as cathartic performance. His manifesto articulates destruction's creative and therapeutic potential. The work addresses violence, anger, and transformation. Connects to Vienna Actionism and other aggressive performance practices. Destruction becomes creation; violence becomes ritual.`
        },
        13: {
            number: 'ITEM 13',
            title: 'Labyrinths and Psychological Stress',
            subtitle: 'Jean Toche',
            text: `Jean Toche's performance documentation. Toche, Guerrilla Art Action Group co-founder, creates work investigating psychological states and social control. His labyrinth performances trap participants in disorienting spaces, examining anxiety, confusion, and power dynamics. The work combines minimalist spatial investigation with psychological experimentation. Documentation describes both physical structure and psychological effects.`
        },
        14: {
            number: 'ITEM 14',
            title: 'Deteriorations',
            subtitle: 'Bici Hendricks',
            text: `Bici Hendricks' notes documenting performance focused on decay, entropy, and transformation. "Deteriorations" likely investigates natural processes—decomposition, aging, breakdown. The work reflects conceptual art's interest in time-based change and system theory. Connects to Robert Smithson's entropy investigations and process art's emphasis on transformation over static objects.`
        },
        15: {
            number: 'ITEM 15',
            title: 'Some Notes',
            subtitle: 'Jon Hendricks',
            text: `Jon Hendricks' concluding notes dated February 7, 1969. As editor, Hendricks reflects on Judson Gallery scene and performance art's development. His notes provide context for documented works and assess performance art's significance. The editorial voice frames diverse performances as coherent movement. Documents crucial moment in performance art history—transition from happenings to conceptual performance.`
        }
    },

    7: {
        // ISSUE 7 - BRITISH ISSUE (1970)
        1: {
            number: 'ITEM 1',
            title: 'Box',
            subtitle: 'Richard Smith & John Kosh',
            text: `Hinged container designed by Richard Smith, ships flat and assembles to contain sections 2-14. Edited by Mario Amaya, designed by John Kosh. The collapsible box format references British Pop Art and mod aesthetics. Smith, British Pop painter, brings his understanding of commercial design and fine art to the container. The flat-pack design anticipates contemporary concerns with shipping, storage, and democratic distribution.`
        },
        2: {
            number: 'ITEM 2',
            title: 'British Knickers',
            subtitle: 'Ossie Clark',
            text: `A sewing pattern by fashion designer Ossie Clark. The inclusion of clothing pattern extends ASPEN's democratic, participatory approach—readers can create their own garments. Clark, leading figure in "Swinging London" fashion, represents British style's international influence. The pattern transforms haute couture into DIY project, connecting high fashion to countercultural values of self-sufficiency and creative participation.`
        },
        3: {
            number: 'ITEM 3',
            title: 'Order Form',
            subtitle: 'Various',
            text: `Standard subscription and ordering materials. The administrative document gains artistic resonance within ASPEN's conceptual framework. Order forms, like all printed matter in the issue, become design objects. The prosaic function sits alongside experimental art, continuing ASPEN's investigation of different types of printed communication and their aesthetic dimensions.`
        },
        4: {
            number: 'ITEM 4',
            title: 'The Gay Atomic Coloring Book',
            subtitle: 'Eduardo Paolozzi',
            text: `Illustrated coloring book by Pop Art pioneer Eduardo Paolozzi. The format appropriates children's activity books for adult artistic and political commentary. Paolozzi's collage aesthetic combines technological imagery, mass media references, and surreal juxtapositions. The participatory format invites readers to complete the work through coloring—democratizing art-making while investigating visual culture, technology, and atomic age anxieties.`
        },
        5: {
            number: 'ITEM 5',
            title: 'Five Essays and One Fiction',
            subtitle: 'Various Contributors',
            text: `24-page book featuring analytical essays on contemporary British culture including contributions on the London scene, subcultures, cinema, and poetry, plus an excerpt from J.G. Ballard's novel "Crash!" The collection surveys British cultural production across multiple domains. Ballard's proto-cyberpunk fiction explores technology, sexuality, and human psychology—prescient investigation of media culture's effects on consciousness and desire. The essays contextualize experimental fiction within broader cultural movements.`
        },
        6: {
            number: 'ITEM 6',
            title: 'Souvenirs 1',
            subtitle: 'Peter Blake',
            text: `Kitsch items curated by Pop Art founder Peter Blake. Blake's selection of tourist ephemera and mass-produced souvenirs investigates British popular culture and collective memory. The objects—postcards, trinkets, commercial ephemera—become art through curatorial framing. Blake's approach questions distinctions between high and low culture, original and reproduction, art object and commodity. The souvenirs document British identity as constructed through commercial imagery.`
        },
        7: {
            number: 'ITEM 7',
            title: 'Souvenirs 2',
            subtitle: 'Peter Blake',
            text: `Additional kitsch items curated by Peter Blake. The second collection extends Blake's investigation of British popular culture through found objects and mass-produced imagery. Together, the two souvenir selections create archive of vernacular culture—the unofficial Britain of seaside holidays, commemorative plates, and tourist attractions. Blake elevates everyday objects to artistic status through selection and presentation.`
        },
        8: {
            number: 'ITEM 8',
            title: 'The Lennon Diary 1969',
            subtitle: 'John Lennon',
            text: `Facsimile pocket diary written by John Lennon in November 1968, presenting speculative future entries for 1969. Lennon's diary combines autobiography, fiction, and conceptual art. The future-diary format creates temporal paradox—past text describing future events, written past present. Lennon's entries document Beatles' dissolution, personal relationships, and cultural commentary. The handwritten facsimile preserves intimacy while allowing mass distribution—personal document as published artwork.`
        },
        9: {
            number: 'ITEM 9',
            title: 'Lyrics Folder',
            subtitle: 'Various',
            text: `Enclosure for items 10-11 with printed text from recordings. The folder allows readers to follow lyrics while listening to phonograph recordings. The visual-sonic combination creates multimedia reading-listening experience. Typography and layout transform song lyrics into visual poetry. The folder format frames popular music as literary text deserving close reading and critical attention.`
        },
        10: {
            number: 'ITEM 10',
            title: 'Phonograph Recording 1',
            subtitle: 'John Tavener & Christopher Logue',
            text: `Recording featuring John Tavener's "Three Songs for Surrealists" and Christopher Logue's poetry performances. Tavener, avant-garde classical composer, sets surrealist texts to experimental vocal music. Logue, experimental poet and screenwriter, performs his own work. The pairing connects literary experiment to musical innovation. Both artists investigate language's sonic dimensions—words as sound material beyond semantic content.`
        },
        11: {
            number: 'ITEM 11',
            title: 'Phonograph Recording 2',
            subtitle: 'Yoko Ono & John Lennon',
            text: `Recording featuring Yoko Ono's previously unreleased vocal performances and John Lennon's "Radio Play." Ono's avant-garde vocalizations extend her Fluxus practice—using voice as pure sound, untethered from language. Lennon's piece investigates radio as medium and form. The collaboration documents their artistic partnership and mutual influence. Ono's experimental approach challenges pop music conventions; Lennon applies avant-garde strategies to popular formats.`
        },
        12: {
            number: 'ITEM 12',
            title: 'Europa & Her Bull',
            subtitle: 'John Furnival',
            text: `Typographical triptych by concrete poet John Furnival. The work uses letterforms as visual material, investigating typography's aesthetic and conceptual possibilities. Furnival's treatment of the Europa myth through concrete poetry connects classical subject to contemporary form. Text becomes image; reading becomes viewing. The triptych format references traditional painting while using language as primary medium.`
        },
        13: {
            number: 'ITEM 13',
            title: 'Wave/rock',
            subtitle: 'Ian Hamilton Finlay',
            text: `Concrete poetry by Ian Hamilton Finlay. Finlay, pioneering concrete and visual poet, investigates language's material properties. His minimal texts compress meaning into few words, investigating typography, spacing, and visual arrangement. The nautical references connect to Finlay's lifelong engagement with maritime themes. Concrete poetry makes language physical—words as objects in space rather than transparent vehicles for meaning.`
        },
        14: {
            number: 'ITEM 14',
            title: 'Notes on Rumpelstiltskin',
            subtitle: 'David Hockney',
            text: `Illustrations and notes by David Hockney on the Rumpelstiltskin fairy tale. Hockney, major British Pop painter, interprets traditional narrative through contemporary visual sensibility. His drawings combine precise observation with playful fantasy. The notes add conceptual dimension to visual imagery. Hockney's treatment of fairy tale connects childhood narrative to adult artistic practice, investigating storytelling across verbal and visual media.`
        }
    },

    8: {
        // ISSUE 8 - FLUXUS ISSUE (1970-71)
        1: {
            number: 'ITEM 1',
            title: 'Folder',
            subtitle: 'Jo Baer',
            text: `Editorial materials with cover painting by minimalist painter Jo Baer. Edited by Dan Graham, designed by George Maciunas. The folder format reflects Fluxus aesthetic—democratic, unpretentious, accessible. Baer's minimal painting provides visual anchor for issue exploring Fluxus movement's interdisciplinary practices. Maciunas, Fluxus founder, brings movement's design sensibility to ASPEN—clean typography, functional layout, anti-art stance.`
        },
        2: {
            number: 'ITEM 2',
            title: 'In Place of a Lecture',
            subtitle: 'Eleanor Antin & David Antin',
            text: `"Three Musics for Two Voices" by Eleanor and David Antin. The Antins, conceptual artists and poets, create text-performance investigating language, voice, and dialogue. Their work blurs boundaries between poetry, performance, and conceptual art. The piece addresses artistic collaboration, gender dynamics, and verbal interaction. The lecture format ironically frames anti-academic content—challenging institutional knowledge production.`
        },
        3: {
            number: 'ITEM 3',
            title: 'Hot/Cold Book',
            subtitle: 'Terry Atkinson & Michael Baldwin',
            text: `Comparative terms and hierarchies by Art & Language founders Terry Atkinson and Michael Baldwin. The conceptual work investigates how language structures thought and establishes categories. Binary oppositions reveal cultural assumptions and power relations. Art & Language's linguistic investigations parallel Fluxus interest in scores, instructions, and conceptual frameworks. The work questions what art can be—privileging idea over object.`
        },
        4: {
            number: 'ITEM 4',
            title: 'Musical Score',
            subtitle: 'Philip Glass',
            text: `"1 + 1 for One Player and Amplified Table-Top" by minimalist composer Philip Glass. The score exemplifies Glass's systematic, additive approach to composition. Simple mathematical processes generate complex musical structures. The amplified table-top makes everyday object into instrument. Glass's minimalism connects to Fluxus event scores and conceptual art's investigation of systems, rules, and processes.`
        },
        5: {
            number: 'ITEM 5',
            title: 'Phonograph Recording',
            subtitle: 'Jackson MacLow & La Monte Young',
            text: `Two compositions—Jackson MacLow's chance-generated poetry performance and La Monte Young's drone study. MacLow uses chance operations to generate text, removing authorial control. Young's sustained tones investigate acoustic phenomena and listening itself. Both artists employ systematic procedures producing unexpected results. The pairing connects experimental poetry to avant-garde music through shared conceptual approaches.`
        },
        6: {
            number: 'ITEM 6',
            title: 'Sculptures/Audio',
            subtitle: 'Richard Serra & Steve Reich',
            text: `Richard Serra's sculptural project description and Steve Reich's audio study documentation. Serra's process-based approach investigates material properties, gravity, and physical forces. Reich's phase pieces use systematic procedures to generate complex sonic textures. Both artists emphasize process over product, system over expression. The pairing connects minimalist sculpture to minimal music through shared methodologies.`
        },
        7: {
            number: 'ITEM 7',
            title: 'Notes',
            subtitle: 'La Monte Young',
            text: `La Monte Young's technical notes on oscillating sound environments. Young's investigations of sustained tones, harmonic overtones, and acoustic phenomena pioneer sound installation art. His precise documentation of frequencies, durations, and acoustic spaces treats sound as sculptural material. The notes make invisible sonic phenomena visible through measurement and description. Science and art merge in Young's systematic explorations.`
        },
        8: {
            number: 'ITEM 8',
            title: 'Three Distributions',
            subtitle: 'Yvonne Rainer',
            text: `Movement and visual materials by choreographer Yvonne Rainer. Rainer's postmodern dance investigates ordinary movement, pedestrian gesture, and tasklike activity. Her work rejects virtuosity and theatrical spectacle. "Three Distributions" likely documents choreographic scores or performance instructions. Rainer's conceptual approach parallels Fluxus event scores—dance as idea, movement as system. Documentation replaces ephemeral performance.`
        },
        9: {
            number: 'ITEM 9',
            title: 'Art & Vision',
            subtitle: 'Jo Baer',
            text: `Essay by minimalist painter Jo Baer on perception principles. Baer's theoretical writing articulates minimalism's phenomenological concerns—how viewers experience art objects in real space and time. Her investigation of edge, field, and optical effects connects painting to perceptual psychology. The essay demonstrates artists' engagement with theory—making practice transparent through critical reflection.`
        },
        10: {
            number: 'ITEM 10',
            title: 'Poetry Instructions',
            subtitle: 'Jackson MacLow',
            text: `Jackson MacLow's guide to simultaneous performance poetry with detachable cards. The cards provide instructions for chance-based, multi-voiced poetry performances. MacLow's scores democratize poetry—anyone can perform by following procedures. Chance operations remove authorial control. Simultaneous voices create complex sonic textures. The participatory format transforms readers into performers, activating conceptual scores through realization.`
        },
        11: {
            number: 'ITEM 11',
            title: 'Environmental Works',
            subtitle: 'Dennis Oppenheim & Robert Morris',
            text: `Large-scale projects by earthwork artist Dennis Oppenheim and sculptor Robert Morris. Oppenheim's landscape interventions use earth as medium, investigating scale, duration, and site. Morris's environmental pieces extend sculpture into architectural space. Both artists move art outside gallery/museum contexts. Documentation becomes primary artwork—photographs and texts making inaccessible works accessible. Earth art's engagement with ecology, process, and temporality resonates with Fluxus anti-object stance.`
        },
        12: {
            number: 'ITEM 12',
            title: 'Narrative Text',
            subtitle: 'Robert Smithson',
            text: `Robert Smithson's geophotographic fiction. Smithson, pioneering earth artist and theorist, creates hybrid text combining geology, photography, and narrative. His writing investigates entropy, deep time, and geological processes. Smithson's conceptual approach connects earth art to literary experiment. The text performs entropy through fragmentation, digression, and dissolution of conventional structure. Writing becomes another site for artistic investigation.`
        },
        13: {
            number: 'ITEM 13',
            title: 'Photography',
            subtitle: 'Edward Ruscha',
            text: `Edward Ruscha's parking lot documentation. Ruscha's deadpan photographs of vernacular landscape extend his conceptual photography practice. His systematic documentation of ordinary subjects—gas stations, apartments, parking lots—treats photography as information system rather than aesthetic medium. The serial format and neutral style connect to conceptual art's investigation of administrative aesthetics, systems, and indexical documentation. Photography as data collection rather than expressive art.`
        },
        14: {
            number: 'ITEM 14',
            title: 'Subscription Form',
            subtitle: 'Various',
            text: `Standard administrative document. The subscription form's inclusion within conceptual art context transforms functional object into aesthetic consideration. All printed matter becomes potential artwork. The form's typography, layout, and language gain artistic significance through framing. Reflects Fluxus and conceptual art's investigation of different communication modes and their visual, social, and economic dimensions.`
        }
    },

    10: {
        // ISSUE 10 - ASIA ISSUE (1971)
        1: {
            number: 'ITEM 1',
            title: 'Clearing Autumn Skies Over Mountains and Valleys',
            subtitle: 'Kuo Hsi & Allen Atwell',
            text: `Painting by Chinese master Kuo Hsi (1020-1090) with essay by Allen Atwell. The Northern Song landscape exemplifies classical Chinese painting's philosophical and aesthetic principles. Atwell's essay explicates the work's cultural context, symbolic meanings, and artistic techniques. The inclusion introduces readers to Asian artistic traditions, connecting historical masterworks to contemporary art concerns with perception, nature, and spiritual dimensions of aesthetic experience.`
        },
        2: {
            number: 'ITEM 2',
            title: 'Thou Art That',
            subtitle: 'Michael Thomas & Kenneth Metzner',
            text: `Essay on Hinduism by Michael Thomas with five temple sculpture photographs by Kenneth Metzner. The text examines Hindu philosophical concepts, religious practices, and artistic traditions. Metzner's photographs document temple architecture and sculpture. Together, text and images introduce Hindu thought and art. The piece reflects counterculture's engagement with Eastern philosophy and ASPEN's final issue's focus on Asian spiritual and artistic traditions.`
        },
        3: {
            number: 'ITEM 3',
            title: 'The Yama Tanka',
            subtitle: 'Allen Atwell',
            text: `Essay on Tibetan hanging scroll by Allen Atwell. The thangka's iconography, symbolism, and ritual function receive detailed examination. Tibetan Buddhist art's complex visual language and spiritual purposes connect to contemporary interest in Tibetan Buddhism and meditation practices. The essay makes esoteric religious art accessible to Western readers while respecting its cultural and spiritual contexts.`
        },
        4: {
            number: 'ITEM 4',
            title: 'Indian Miniature Paintings',
            subtitle: 'Allen Atwell',
            text: `Text and photographs by Allen Atwell examining Indian miniature painting traditions. The essay explores diverse regional styles, narrative subjects, and technical methods. Indian miniatures' intricate detail, vibrant color, and narrative density demonstrate non-Western painting traditions. Atwell's selection and commentary introduce readers to major works and historical development of this rich artistic tradition.`
        },
        5: {
            number: 'ITEM 5',
            title: 'First Time Round',
            subtitle: 'Gary Snyder',
            text: `Zen retreat diaries by Beat poet and environmental activist Gary Snyder. Snyder's journal entries document meditation practice, Buddhist study, and contemplative experience. His writing connects Beat generation, environmental consciousness, and Buddhist practice. The diaries provide intimate view of Western practitioner engaging seriously with Zen Buddhism. Snyder's poetry and prose demonstrate how Asian philosophy influenced American counterculture and literature.`
        },
        6: {
            number: 'ITEM 6',
            title: 'Monkeys',
            subtitle: 'Hasegawa Tokaku',
            text: `Screen by Japanese master Hasegawa Tokaku (1539-1610) with unsigned note. The folding screen exemplifies Japanese painting's decorative beauty and observational precision. Monkeys—favorite subject in Japanese art—demonstrate Tokaku's ability to capture animal behavior and character. The screen format allows large-scale composition while remaining domestic object. Introduction to Japanese screen painting's aesthetic principles and cultural significance.`
        },
        7: {
            number: 'ITEM 7',
            title: 'Waves',
            subtitle: 'Ogata Korin',
            text: `Screen by Japanese decorative artist Ogata Korin (1658-1716) with Metropolitan Museum note. Korin's stylized wave patterns demonstrate Japanese decorative art's abstraction and rhythmic composition. His designs influenced modern art through simplified forms and bold patterns. The screen shows how Japanese artists abstracted natural forms into decorative motifs. Publication note connects ASPEN to museum collections and institutional knowledge.`
        },
        8: {
            number: 'ITEM 8',
            title: 'The Idea In the Brush and the Brush In the Idea',
            subtitle: 'Ching Ying',
            text: `Calligraphy with essay by Ching Ying. The piece examines Chinese calligraphy's aesthetic principles, philosophical dimensions, and technical mastery. Calligraphy as supreme Chinese art form demonstrates how writing becomes visual art. The essay explicates brushwork, composition, and expressive qualities. Connects to Western interest in abstract expressionism and gestural mark-making. Shows how different cultures conceptualize relationships between writing and visual art.`
        },
        9: {
            number: 'ITEM 9',
            title: 'A Mountain Village in Clearing Mist',
            subtitle: 'Ying Yu-Chien & Osvald Siren',
            text: `Painting by Chinese master Ying Yu-Chien with unsigned note and essay by art historian Osvald Sirén. The Chan Buddhist painting exemplifies "abbreviated" or spontaneous ink style. Minimal brushstrokes suggest landscape emerging from mist. Sirén's scholarship provides art historical context. The work demonstrates Chinese painting's spiritual dimensions and technical virtuosity. Connects to Zen aesthetics and minimal art's investigation of restraint and suggestion.`
        },
        10: {
            number: 'ITEM 10',
            title: 'Tagasode (Whose Sleeves?)',
            subtitle: 'Anonymous',
            text: `17th-century anonymous Japanese screen with unsigned note. "Tagasode" (whose sleeves?) screens depict kimono draped over clothing racks—suggesting absent wearers. The genre investigates presence through absence, identity through clothing. Decorative beauty combines with conceptual sophistication. The screens demonstrate Japanese art's ability to transform everyday subjects into aesthetic experiences. Anonymous authorship reflects traditional attitudes toward artistic creation.`
        },
        11: {
            number: 'ITEM 11',
            title: 'Noh and Kyogen Plays',
            subtitle: 'Anonymous',
            text: `17th-century anonymous Japanese screen with unsigned note. The screen depicts theatrical performance—Noh's austere drama and Kyogen's comic interludes. Japanese theater's stylization, restraint, and symbolic gestures influenced Western avant-garde theater. The screen documents performance while serving as decorative object. Demonstrates connections between visual art, performance, and cultural documentation in Japanese tradition.`
        },
        12: {
            number: 'ITEM 12',
            title: 'Treatise on Understanding',
            subtitle: 'Tung Ch\'i-ch\'ang',
            text: `Calligraphy by Chinese master Tung Ch'i-ch'ang (1555-1636) with kite-folding instructions. Tung's calligraphy exemplifies literati painting tradition—scholar-artists pursuing calligraphy, painting, and poetry. His theoretical writings influenced Chinese art history and criticism. The unexpected kite-folding instructions add playful, participatory element. Final ASPEN issue combines high art appreciation with hands-on activity, maintaining magazine's democratic, multimedia spirit through its conclusion.`
        }
    }
};

// Psychedelic color palettes (rhythm-based)
const colorSequence = [
    { bg: '#FF0000', text: '#000000', accent: '#CC0000' },
    { bg: '#00FF00', text: '#000000', accent: '#00CC00' },
    { bg: '#ff35bf', text: '#000000', accent: '#0088CC' },
    { bg: '#ffbf00', text: '#000000', accent: '#FFAA00' }
];

let currentColorIndex = 0;
let scrollProgress = 0;

// Open Goeralegan view with popup window
function openGoeralegonView() {
    const content = contentDB[1];
    if (!content) return;

    document.querySelector('.desktop').classList.remove('active');
    document.getElementById('experienceView').classList.add('active');

    initializeExperience(content);
}

function initializeExperience(content) {
    const headerSection = document.getElementById('headerSection');
    const contentSection = document.getElementById('contentSection');

    // Update window title
    document.getElementById('windowTitle').textContent = content.title;

    // Build header
    headerSection.innerHTML = `
        <div class="header-number">${content.number}</div>
        <div class="header-title">${content.title}</div>
        <div class="header-subtitle">by ${content.subtitle}</div>
    `;

    // Build text content FIRST
    contentSection.innerHTML = '<div id="textContent"></div>';
    const textContainer = document.getElementById('textContent');

    // Display text as one continuous block
    const textBlock = document.createElement('div');
    textBlock.className = 'text-block';
    textBlock.innerHTML = `<p>${content.text}</p>`;
    textContainer.appendChild(textBlock);

    // Add byline
    const byline = document.createElement('div');
    byline.className = 'byline';
    byline.innerHTML = `— ${content.subtitle}`;
    textContainer.appendChild(byline);

    // Add all images directly after text
    const images = [
        'https://ubu.com/aspen/aspen9/images/goeleregan01.gif',
        'https://ubu.com/aspen/aspen9/images/goeleregan02.gif',
        'https://ubu.com/aspen/aspen9/images/goeleregan03.gif',
        'https://ubu.com/aspen/aspen9/images/goeleregan04.gif',
        'https://ubu.com/aspen/aspen9/images/goeleregan05.gif'
    ];

    images.forEach(imgSrc => {
        const imageElement = document.createElement('div');
        imageElement.className = 'image-element';
        imageElement.innerHTML = `<img src="${imgSrc}" alt="Goeralegan">`;
        contentSection.appendChild(imageElement);
    });

    attachListeners(contentSection);
}

function attachListeners(contentSection) {
    const scrollContainer = document.getElementById('contentScroll');

    scrollContainer.addEventListener('scroll', () => {
        const canvas = document.getElementById('contentCanvas');
        scrollProgress = scrollContainer.scrollTop / (canvas.offsetHeight - scrollContainer.clientHeight);

        // Update color based on scroll progress
        const colorIndex = Math.floor(scrollProgress * colorSequence.length);
        if (colorIndex < colorSequence.length) {
            currentColorIndex = colorIndex;
            updateVisuals();
        }

        // Update scroll indicator
        const indicator = document.getElementById('scrollIndicator');
        indicator.textContent = `${Math.floor(scrollProgress * 100)}%`;
        indicator.style.opacity = 0.4 + Math.sin(Date.now() / 400) * 0.2;
    }, { passive: true });

    // Click anywhere to shift colors
    document.getElementById('contentScroll').addEventListener('click', (e) => {
        if (e.target.classList.contains('window-button')) return;
        triggerColorShift(e);
    });
}

function triggerColorShift(e) {
    const newIndex = Math.floor(Math.random() * colorSequence.length);
    currentColorIndex = newIndex;
    updateVisuals();

    // Create color burst at click
    createBurst(e.clientX, e.clientY);
}

function updateVisuals() {
    const colors = colorSequence[currentColorIndex];

    document.getElementById('colorBase').style.backgroundColor = colors.bg;

    // Update all text colors
    document.querySelectorAll('.header-number, .header-title, .header-subtitle').forEach(el => {
        el.style.color = colors.text;
    });

    document.querySelectorAll('.text-block p, .byline').forEach(el => {
        el.style.color = colors.text;
    });
}

function createBurst(x, y) {
    const colors = colorSequence[currentColorIndex];
    const burst = document.createElement('div');
    burst.className = 'color-burst';
    burst.style.cssText = `
        left: ${x}px;
        top: ${y}px;
        width: 80px;
        height: 80px;
        background: radial-gradient(circle, ${colors.accent} 0%, transparent 70%);
        animation: burstAnim 0.7s ease-out forwards;
    `;

    document.body.appendChild(burst);
    setTimeout(() => burst.remove(), 700);
}

// Add burst animation
const burstStyle = document.createElement('style');
burstStyle.innerHTML = `
    @keyframes burstAnim {
        0% {
            width: 80px;
            height: 80px;
            opacity: 1;
            transform: translate(-50%, -50%);
        }
        100% {
            width: 400px;
            height: 400px;
            opacity: 0;
            transform: translate(-50%, -50%);
        }
    }
`;
document.head.appendChild(burstStyle);

// Initialize visuals
updateVisuals();

// Close content
function closeContent() {
    document.querySelector('.desktop').classList.add('active');
    document.getElementById('experienceView').classList.remove('active');
    currentItem = null;
    currentViewMode = 'preview';
}

