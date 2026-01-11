// ------------------------------------------------------------
// ambientBehaviors.js
// Ambient movement and behavior system for ASPEN Magazine
// Separates GENERAL (all Aspen) from SPECIFIC (per-issue) behaviors
// ------------------------------------------------------------

// ============================================
// AMBIENT BEHAVIORS SYSTEM
// ============================================
// This system creates the "alive" feeling in the interface.
//
// GENERAL BEHAVIORS: Apply to all of Aspen (neutral desktop)
// - Subtle breathing/floating of folders
// - Micro-movements that make the interface feel organic
// - The "colony of bacteria" effect on the main desktop
//
// SPECIFIC BEHAVIORS: Apply only when inside a particular issue
// - Each issue has its own movement personality
// - Movement characteristics match the artistic theme
// ============================================

let ambientAnimationFrame = null;
let ambientActive = false;
let ambientStartTime = Date.now();
let currentAmbientMode = 'general'; // 'general' or issue number (1-10)

// ============================================
// BEHAVIOR DEFINITIONS
// ============================================

// GENERAL BEHAVIOR: The neutral "Aspen" personality
// This is the default state - organic, alive, like a colony of bacteria
const GENERAL_BEHAVIOR = {
    name: 'Aspen Archive',
    description: 'Organic floating - like organisms swimming in a petri dish',

    // Movement parameters
    breathing: {
        enabled: true,
        amplitude: 4.0,      // How much folders "breathe" (scale) - MORE VISIBLE
        frequency: 0.12,     // How fast (lower = slower breathing)
        phaseOffset: true    // Each folder breathes at different phase
    },

    drift: {
        enabled: true,
        maxOffset: 12,       // Maximum pixels of drift - MUCH MORE VISIBLE
        speed: 0.25,         // How fast they drift - FASTER
        returnForce: 0.008   // How strongly they return to origin - WEAKER for more float
    },

    microMovement: {
        enabled: true,
        jitter: 1.5,         // Random micro-movement amplitude - MORE VISIBLE
        frequency: 0.7       // How often jitter occurs
    },

    // UNIQUE: Sine swimming for the "bacteria colony" effect
    sineSwimming: {
        enabled: true,
        xAmplitude: 6,       // Horizontal wave amplitude
        yAmplitude: 4,       // Vertical wave amplitude
        xFrequency: 0.15,    // Slow horizontal wave
        yFrequency: 0.12,    // Slow vertical wave
        phaseOffset: true    // Each folder swims at different phase
    },

    // Visual parameters
    glowPulse: {
        enabled: false,
        intensity: 0,
        frequency: 0
    }
};

// ISSUE-SPECIFIC BEHAVIORS
// Each issue has a distinct movement personality that reflects its artistic character
const ISSUE_BEHAVIORS = {

    // ════════════════════════════════════════════════════════════
    // ISSUE 1: BLACK BOX
    // Character: Sharp, mechanical, precise, brutalist
    // Like a machine - controlled, deliberate movements
    // ════════════════════════════════════════════════════════════
    1: {
        name: 'Black Box',
        description: 'Mechanical precision - sharp, deliberate, no randomness',

        breathing: {
            enabled: true,
            amplitude: 2.0,      // Synchronized breathing - VISIBLE
            frequency: 0.06,     // Very slow - machine-like
            phaseOffset: false   // ALL folders breathe in SYNC (mechanical)
        },

        drift: {
            enabled: false       // NO drift - machines are precise
        },

        microMovement: {
            enabled: false       // NO jitter - machines don't jitter
        },

        // UNIQUE: Sharp "step" movements - sudden jumps
        stepMovement: {
            enabled: true,
            probability: 0.015,  // More frequent so you can see it
            stepSize: 8,         // Bigger steps - 8px jumps
            duration: 80         // Quick snap
        },

        glowPulse: {
            enabled: true,
            intensity: 0.4,
            frequency: 0.1,
            color: 'rgba(255, 255, 255, 0.5)'
        }
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 2: WHITE BOX
    // Character: Scholarly, archival, gentle, paper-like
    // Like pages settling - soft, quiet, almost still
    // ════════════════════════════════════════════════════════════
    2: {
        name: 'White Box',
        description: 'Scholarly stillness - gentle settling, paper-like quiet',

        breathing: {
            enabled: true,
            amplitude: 0.4,      // Gentle breathing
            frequency: 0.05,     // Very slow - contemplative
            phaseOffset: true
        },

        drift: {
            enabled: true,
            maxOffset: 1.5,      // Minimal drift
            speed: 0.02,         // Very slow
            returnForce: 0.05    // Gently returns
        },

        microMovement: {
            enabled: false       // Too refined for jitter
        },

        // UNIQUE: Occasional opacity flutter (like old paper)
        opacityFlutter: {
            enabled: true,
            probability: 0.01,
            range: [0.92, 1.0],
            duration: 800
        },

        glowPulse: {
            enabled: false
        }
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 3: POP ART
    // Character: Energetic, snappy, explosive, attention-grabbing
    // Like a comic book - POW! BAM! Sudden movements
    // ════════════════════════════════════════════════════════════
    3: {
        name: 'Pop Art',
        description: 'Comic energy - snappy, explosive, attention-grabbing',

        breathing: {
            enabled: true,
            amplitude: 6.0,      // EXAGGERATED breathing - very visible
            frequency: 0.4,      // FAST pulsing
            phaseOffset: true
        },

        drift: {
            enabled: true,
            maxOffset: 15,       // BIG drift
            speed: 0.3,          // FAST movement
            returnForce: 0.1     // Snappy bounce back
        },

        microMovement: {
            enabled: true,
            jitter: 3.0,         // LOTS of jitter - energetic
            frequency: 0.9       // Very frequent
        },

        // UNIQUE: Random "pop" moments - sudden scale burst - POW!
        popBurst: {
            enabled: true,
            probability: 0.025,   // More frequent pops
            scale: 1.2,           // 20% bigger burst
            duration: 200,
            easing: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)'
        },

        // UNIQUE: Color saturation pulses
        saturationPulse: {
            enabled: true,
            frequency: 0.5,
            range: [1.0, 1.5]     // More saturated
        },

        glowPulse: {
            enabled: true,
            intensity: 0.6,
            frequency: 0.6,
            color: 'rgba(255, 0, 110, 0.7)'
        }
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 4: McLUHAN
    // Character: Digital, glitchy, terminal-like, media-saturated
    // Like a CRT monitor - scan lines, glitches, digital artifacts
    // ════════════════════════════════════════════════════════════
    4: {
        name: 'McLuhan',
        description: 'Digital glitch - terminal aesthetics, scan line artifacts',

        breathing: {
            enabled: true,
            amplitude: 2.5,       // Visible stepped breathing
            frequency: 0.15,
            phaseOffset: true,
            // UNIQUE: Stepped breathing (digital quantization)
            stepped: true,
            steps: 4              // Fewer steps = more obvious stepping
        },

        drift: {
            enabled: true,
            maxOffset: 6,
            speed: 0.12,
            returnForce: 0.04
        },

        microMovement: {
            enabled: true,
            jitter: 1.5,          // More digital jitter
            frequency: 0.5
        },

        // UNIQUE: Glitch displacement - THE KEY FEATURE
        glitchDisplacement: {
            enabled: true,
            probability: 0.06,    // 6% - much more frequent glitches
            maxOffset: 20,        // BIG glitches - 20px displacement
            duration: 100,        // Quick glitch
            chromatic: true       // RGB channel split
        },

        // UNIQUE: Scanline pass effect
        scanlineEffect: {
            enabled: true,
            frequency: 0.03,
            opacity: 0.12
        },

        glowPulse: {
            enabled: true,
            intensity: 0.5,
            frequency: 0.25,
            color: 'rgba(0, 255, 65, 0.6)'
        }
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 5: MINIMALISM
    // Character: Precise, grid-based, mathematical, restrained
    // Like a blueprint - everything aligned, measured, intentional
    // ════════════════════════════════════════════════════════════
    5: {
        name: 'Minimalism',
        description: 'Grid precision - mathematical, aligned, measured',

        breathing: {
            enabled: true,
            amplitude: 1.0,      // Subtle but visible
            frequency: 0.04,     // Very slow - contemplative
            phaseOffset: false   // ALL synchronized (geometric order)
        },

        drift: {
            enabled: false       // ZERO drift - pure stillness
        },

        microMovement: {
            enabled: false       // ZERO randomness - pure order
        },

        // No unique effects - minimalism is about absence
        // The contrast with other issues IS the effect

        glowPulse: {
            enabled: false       // Too decorative for minimalism
        }
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 6: PERFORMANCE ART
    // Character: Theatrical, dramatic, expressive, presence
    // Like a stage - spotlight moments, dramatic pauses
    // ════════════════════════════════════════════════════════════
    6: {
        name: 'Performance Art',
        description: 'Theatrical presence - dramatic, expressive, spotlight moments',

        breathing: {
            enabled: true,
            amplitude: 1.0,      // Noticeable - like a performer breathing
            frequency: 0.1,
            phaseOffset: true
        },

        drift: {
            enabled: true,
            maxOffset: 4,
            speed: 0.08,
            returnForce: 0.02
        },

        microMovement: {
            enabled: true,
            jitter: 0.4,
            frequency: 0.3
        },

        // UNIQUE: Spotlight effect - random folder gets "attention"
        spotlightMoment: {
            enabled: true,
            probability: 0.004,
            duration: 1500,
            brightnessBoost: 1.15,
            scaleBoost: 1.02
        },

        // UNIQUE: Dramatic rotation sway
        dramaticSway: {
            enabled: true,
            amplitude: 1.5,      // Degrees
            frequency: 0.08
        },

        glowPulse: {
            enabled: true,
            intensity: 0.25,
            frequency: 0.15,
            color: 'rgba(217, 48, 37, 0.3)'
        }
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 7: BRITISH
    // Character: Refined, elegant, mod, sophisticated floating
    // Like paper in gentle wind - dignified, effortless
    // ════════════════════════════════════════════════════════════
    7: {
        name: 'British',
        description: 'Refined floating - elegant, dignified, effortless lift',

        breathing: {
            enabled: true,
            amplitude: 0.6,
            frequency: 0.08,
            phaseOffset: true
        },

        drift: {
            enabled: true,
            maxOffset: 3,
            speed: 0.05,         // Slow, dignified
            returnForce: 0.015   // Gentle return
        },

        microMovement: {
            enabled: false       // Too common for British refinement
        },

        // UNIQUE: Gentle float - subtle Y-axis lift
        gentleFloat: {
            enabled: true,
            amplitude: 2,        // 2px up/down
            frequency: 0.06
        },

        // UNIQUE: 3D tilt - perspective rotation
        perspectiveTilt: {
            enabled: true,
            maxAngle: 3,         // Degrees
            frequency: 0.04
        },

        glowPulse: {
            enabled: true,
            intensity: 0.15,
            frequency: 0.08,
            color: 'rgba(0, 114, 206, 0.2)'
        }
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 8: FLUXUS
    // Character: Chaotic, playful, unpredictable, xerox artifacts
    // Like a copy machine gone wild - random, playful errors
    // ════════════════════════════════════════════════════════════
    8: {
        name: 'Fluxus',
        description: 'Playful chaos - xerox wobble, random stamps, copy errors',

        breathing: {
            enabled: true,
            amplitude: 0.9,
            frequency: 0.12,
            phaseOffset: true,
            // UNIQUE: Irregular breathing (human-like, imperfect)
            irregular: true,
            irregularRange: [0.7, 1.3]
        },

        drift: {
            enabled: true,
            maxOffset: 6,        // Larger, messier drift
            speed: 0.12,
            returnForce: 0.01    // Weak return - stays messy
        },

        microMovement: {
            enabled: true,
            jitter: 1.2,         // Lots of jitter
            frequency: 0.9       // Frequent
        },

        // UNIQUE: Xerox wobble - rotation jitter
        xeroxWobble: {
            enabled: true,
            amplitude: 2,        // Degrees
            frequency: 0.3,
            probability: 0.4
        },

        // UNIQUE: Copy stutter - brief freeze then jump
        copyStutter: {
            enabled: true,
            probability: 0.006,
            freezeDuration: 100,
            jumpDistance: 4
        },

        glowPulse: {
            enabled: false       // Not in Fluxus aesthetic
        }
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 9: PSYCHEDELIC
    // Character: Liquid, morphing, flowing, trippy
    // Like lava lamp blobs - organic, continuous, hypnotic
    // ════════════════════════════════════════════════════════════
    9: {
        name: 'Psychedelic',
        description: 'Liquid flow - morphing, pulsing, hypnotic waves',

        breathing: {
            enabled: true,
            amplitude: 8.0,      // VERY strong breathing - trippy
            frequency: 0.25,     // Pulsing rhythm
            phaseOffset: true,
            // UNIQUE: Wave-like breathing across folders
            waveDirection: true
        },

        drift: {
            enabled: true,
            maxOffset: 25,       // HUGE flowing drift
            speed: 0.2,
            returnForce: 0.005   // Very weak return - keeps flowing forever
        },

        microMovement: {
            enabled: true,
            jitter: 2.0,
            frequency: 0.8
        },

        // UNIQUE: Sine wave swimming - MAXIMUM EFFECT
        sineSwimming: {
            enabled: true,
            xAmplitude: 15,      // Big horizontal waves
            yAmplitude: 12,      // Big vertical waves
            xFrequency: 0.2,     // Slow hypnotic movement
            yFrequency: 0.15,
            phaseOffset: true
        },

        // UNIQUE: Hue rotation pulse - colors shift!
        hueRotation: {
            enabled: true,
            frequency: 0.15,
            range: [-30, 30]     // Bigger color shifts
        },

        // UNIQUE: Blob morphing (border-radius animation)
        blobMorph: {
            enabled: true,
            frequency: 0.2
        },

        glowPulse: {
            enabled: true,
            intensity: 0.7,
            frequency: 0.4,
            color: 'rgba(255, 0, 255, 0.5)',
            multiColor: true,
            colors: ['rgba(255, 0, 255, 0.5)', 'rgba(0, 255, 255, 0.5)', 'rgba(255, 255, 0, 0.5)']
        }
    },

    // ════════════════════════════════════════════════════════════
    // ISSUE 10: JAPANESE / ZEN
    // Character: Balanced, meditative, deliberate, wabi-sabi
    // Like leaves on water - gentle, purposeful, accepting imperfection
    // ════════════════════════════════════════════════════════════
    10: {
        name: 'Japanese',
        description: 'Zen balance - meditative, gentle, purposeful stillness',

        breathing: {
            enabled: true,
            amplitude: 0.5,
            frequency: 0.04,     // Very slow - meditative
            phaseOffset: true
        },

        drift: {
            enabled: true,
            maxOffset: 2,        // Minimal, controlled
            speed: 0.03,         // Very slow
            returnForce: 0.008   // Very gentle return
        },

        microMovement: {
            enabled: false       // Too chaotic for zen
        },

        // UNIQUE: Gentle ink flow - slow horizontal drift
        inkFlow: {
            enabled: true,
            direction: 'horizontal',
            speed: 0.02,
            amplitude: 1.5
        },

        // UNIQUE: Paper settle - very subtle rotation to rest
        paperSettle: {
            enabled: true,
            maxRotation: 0.5,    // Half degree
            settleDuration: 3000
        },

        // UNIQUE: Opacity meditation - slow fade cycles
        opacityMeditation: {
            enabled: true,
            frequency: 0.02,
            range: [0.95, 1.0]
        },

        glowPulse: {
            enabled: true,
            intensity: 0.1,
            frequency: 0.03,
            color: 'rgba(204, 51, 51, 0.15)'  // Vermilion seal color
        }
    }
};

// ============================================
// AMBIENT STATE TRACKING
// ============================================

// Store original positions and current states for each folder
let folderStates = new Map();

function initializeFolderState(folder, index) {
    const rect = folder.getBoundingClientRect();
    const transform = window.getComputedStyle(folder).transform;

    folderStates.set(folder, {
        index: index,
        originalX: 0,
        originalY: 0,
        currentOffsetX: 0,
        currentOffsetY: 0,
        currentScale: 1,
        currentRotation: 0,
        currentOpacity: 1,
        currentHue: 0,
        velocityX: 0,
        velocityY: 0,
        phase: Math.random() * Math.PI * 2,  // Random starting phase
        spotlightActive: false,
        glitchActive: false,
        lastUpdate: Date.now()
    });
}

// ============================================
// MAIN AMBIENT ANIMATION LOOP
// ============================================

function startAmbientBehaviors(mode = 'general') {
    if (ambientActive) {
        stopAmbientBehaviors();
    }

    currentAmbientMode = mode;
    ambientActive = true;
    ambientStartTime = Date.now();

    // Initialize folder states
    const folders = getFoldersForCurrentContext();
    folders.forEach((folder, index) => {
        if (!folderStates.has(folder)) {
            initializeFolderState(folder, index);
        }
    });

    // Start animation loop
    animateAmbient();
}

function stopAmbientBehaviors() {
    ambientActive = false;
    if (ambientAnimationFrame) {
        cancelAnimationFrame(ambientAnimationFrame);
        ambientAnimationFrame = null;
    }

    // Reset all folders to original state
    folderStates.forEach((state, folder) => {
        if (folder && folder.style) {
            folder.style.transform = '';
            folder.style.opacity = '';
            folder.style.filter = '';
        }
    });
}

function getFoldersForCurrentContext() {
    // Get folders based on current context (desktop or issue pane)
    if (currentIssueNumber && document.querySelector('.issue-pane.active')) {
        return document.querySelectorAll('.issue-pane.active .folder-item');
    } else {
        return document.querySelectorAll('.folders-container .folder-item');
    }
}

function animateAmbient() {
    if (!ambientActive) return;

    const now = Date.now();
    const elapsed = (now - ambientStartTime) / 1000;  // Time in seconds

    // Get current behavior based on mode
    const behavior = currentAmbientMode === 'general'
        ? GENERAL_BEHAVIOR
        : (ISSUE_BEHAVIORS[currentAmbientMode] || GENERAL_BEHAVIOR);

    const folders = getFoldersForCurrentContext();

    folders.forEach((folder, index) => {
        let state = folderStates.get(folder);
        if (!state) {
            initializeFolderState(folder, index);
            state = folderStates.get(folder);
        }

        // Skip if folder is being dragged
        if (folder.classList.contains('dragging')) return;

        // Apply all active behaviors
        applyBehaviors(folder, state, behavior, elapsed, index, folders.length);

        // Apply the computed transform
        applyTransformToFolder(folder, state, behavior);
    });

    ambientAnimationFrame = requestAnimationFrame(animateAmbient);
}

// ============================================
// BEHAVIOR APPLICATION
// ============================================

function applyBehaviors(folder, state, behavior, elapsed, index, totalFolders) {
    // Reset deltas
    let deltaX = 0;
    let deltaY = 0;
    let deltaScale = 0;
    let deltaRotation = 0;
    let deltaOpacity = 0;
    let deltaHue = 0;
    let deltaSaturation = 0;
    let deltaBrightness = 0;

    // BREATHING
    if (behavior.breathing && behavior.breathing.enabled) {
        const breathPhase = behavior.breathing.phaseOffset
            ? elapsed * behavior.breathing.frequency * Math.PI * 2 + state.phase
            : elapsed * behavior.breathing.frequency * Math.PI * 2;

        let breathValue = Math.sin(breathPhase);

        // Stepped breathing (Issue 4 - digital)
        if (behavior.breathing.stepped) {
            const steps = behavior.breathing.steps || 8;
            breathValue = Math.round(breathValue * steps) / steps;
        }

        // Irregular breathing (Issue 8 - Fluxus)
        if (behavior.breathing.irregular) {
            const range = behavior.breathing.irregularRange || [0.7, 1.3];
            const irregularMultiplier = range[0] + Math.random() * (range[1] - range[0]);
            if (Math.random() < 0.05) {
                breathValue *= irregularMultiplier;
            }
        }

        // Wave direction (Issue 9 - Psychedelic)
        if (behavior.breathing.waveDirection) {
            const wavePhase = elapsed * 0.5 + (index / totalFolders) * Math.PI * 2;
            breathValue = Math.sin(wavePhase);
        }

        deltaScale = breathValue * behavior.breathing.amplitude * 0.02;
    }

    // DRIFT
    if (behavior.drift && behavior.drift.enabled) {
        // Add random velocity changes
        state.velocityX += (Math.random() - 0.5) * behavior.drift.speed * 0.1;
        state.velocityY += (Math.random() - 0.5) * behavior.drift.speed * 0.1;

        // Apply return force (spring back to origin)
        state.velocityX -= state.currentOffsetX * behavior.drift.returnForce;
        state.velocityY -= state.currentOffsetY * behavior.drift.returnForce;

        // Damping
        state.velocityX *= 0.98;
        state.velocityY *= 0.98;

        // Update position
        state.currentOffsetX += state.velocityX;
        state.currentOffsetY += state.velocityY;

        // Clamp to max offset
        state.currentOffsetX = Math.max(-behavior.drift.maxOffset,
                                        Math.min(behavior.drift.maxOffset, state.currentOffsetX));
        state.currentOffsetY = Math.max(-behavior.drift.maxOffset,
                                        Math.min(behavior.drift.maxOffset, state.currentOffsetY));

        deltaX = state.currentOffsetX;
        deltaY = state.currentOffsetY;
    }

    // MICRO-MOVEMENT (Jitter)
    if (behavior.microMovement && behavior.microMovement.enabled) {
        if (Math.random() < behavior.microMovement.frequency * 0.1) {
            deltaX += (Math.random() - 0.5) * behavior.microMovement.jitter;
            deltaY += (Math.random() - 0.5) * behavior.microMovement.jitter;
        }
    }

    // SINE SWIMMING (Issue 9 - Psychedelic)
    if (behavior.sineSwimming && behavior.sineSwimming.enabled) {
        const phaseX = behavior.sineSwimming.phaseOffset ? state.phase : 0;
        const phaseY = behavior.sineSwimming.phaseOffset ? state.phase + Math.PI / 4 : 0;

        deltaX += Math.sin(elapsed * behavior.sineSwimming.xFrequency + phaseX) * behavior.sineSwimming.xAmplitude;
        deltaY += Math.cos(elapsed * behavior.sineSwimming.yFrequency + phaseY) * behavior.sineSwimming.yAmplitude;
    }

    // GENTLE FLOAT (Issue 7 - British)
    if (behavior.gentleFloat && behavior.gentleFloat.enabled) {
        deltaY += Math.sin(elapsed * behavior.gentleFloat.frequency * Math.PI * 2 + state.phase)
                  * behavior.gentleFloat.amplitude;
    }

    // INK FLOW (Issue 10 - Japanese)
    if (behavior.inkFlow && behavior.inkFlow.enabled) {
        if (behavior.inkFlow.direction === 'horizontal') {
            deltaX += Math.sin(elapsed * behavior.inkFlow.speed * Math.PI * 2 + state.phase)
                      * behavior.inkFlow.amplitude;
        }
    }

    // DRAMATIC SWAY (Issue 6 - Performance)
    if (behavior.dramaticSway && behavior.dramaticSway.enabled) {
        deltaRotation = Math.sin(elapsed * behavior.dramaticSway.frequency * Math.PI * 2 + state.phase)
                        * behavior.dramaticSway.amplitude;
    }

    // PERSPECTIVE TILT (Issue 7 - British)
    if (behavior.perspectiveTilt && behavior.perspectiveTilt.enabled) {
        deltaRotation = Math.sin(elapsed * behavior.perspectiveTilt.frequency * Math.PI * 2 + state.phase)
                        * behavior.perspectiveTilt.maxAngle;
    }

    // XEROX WOBBLE (Issue 8 - Fluxus)
    if (behavior.xeroxWobble && behavior.xeroxWobble.enabled) {
        if (Math.random() < behavior.xeroxWobble.probability) {
            deltaRotation += (Math.random() - 0.5) * behavior.xeroxWobble.amplitude;
        }
    }

    // PAPER SETTLE (Issue 10 - Japanese)
    if (behavior.paperSettle && behavior.paperSettle.enabled) {
        const settlePhase = elapsed * (1000 / behavior.paperSettle.settleDuration);
        deltaRotation = Math.sin(settlePhase + state.phase) * behavior.paperSettle.maxRotation
                        * Math.exp(-elapsed * 0.1);
    }

    // GLOW PULSE
    if (behavior.glowPulse && behavior.glowPulse.enabled) {
        const glowPhase = elapsed * behavior.glowPulse.frequency * Math.PI * 2 + state.phase;
        const glowValue = (Math.sin(glowPhase) + 1) / 2;  // 0 to 1
        state.glowIntensity = glowValue * behavior.glowPulse.intensity;
        state.glowColor = behavior.glowPulse.color;

        // Multi-color glow (Issue 9)
        if (behavior.glowPulse.multiColor && behavior.glowPulse.colors) {
            const colorIndex = Math.floor(elapsed * 0.5) % behavior.glowPulse.colors.length;
            state.glowColor = behavior.glowPulse.colors[colorIndex];
        }
    }

    // OPACITY FLUTTER (Issue 2 - White Box)
    if (behavior.opacityFlutter && behavior.opacityFlutter.enabled) {
        if (Math.random() < behavior.opacityFlutter.probability) {
            const range = behavior.opacityFlutter.range;
            deltaOpacity = range[0] + Math.random() * (range[1] - range[0]) - 1;
        }
    }

    // OPACITY MEDITATION (Issue 10 - Japanese)
    if (behavior.opacityMeditation && behavior.opacityMeditation.enabled) {
        const opacityPhase = elapsed * behavior.opacityMeditation.frequency * Math.PI * 2 + state.phase;
        const range = behavior.opacityMeditation.range;
        const opacityValue = range[0] + ((Math.sin(opacityPhase) + 1) / 2) * (range[1] - range[0]);
        deltaOpacity = opacityValue - 1;
    }

    // HUE ROTATION (Issue 9 - Psychedelic)
    if (behavior.hueRotation && behavior.hueRotation.enabled) {
        const huePhase = elapsed * behavior.hueRotation.frequency * Math.PI * 2 + state.phase;
        const range = behavior.hueRotation.range;
        deltaHue = range[0] + ((Math.sin(huePhase) + 1) / 2) * (range[1] - range[0]);
    }

    // SATURATION PULSE (Issue 3 - Pop Art)
    if (behavior.saturationPulse && behavior.saturationPulse.enabled) {
        const satPhase = elapsed * behavior.saturationPulse.frequency * Math.PI * 2 + state.phase;
        const range = behavior.saturationPulse.range;
        deltaSaturation = range[0] + ((Math.sin(satPhase) + 1) / 2) * (range[1] - range[0]);
    }

    // STEP MOVEMENT (Issue 1 - Black Box)
    if (behavior.stepMovement && behavior.stepMovement.enabled) {
        if (Math.random() < behavior.stepMovement.probability && !state.stepActive) {
            state.stepActive = true;
            state.stepTargetX = (Math.random() - 0.5) * behavior.stepMovement.stepSize * 2;
            state.stepTargetY = (Math.random() - 0.5) * behavior.stepMovement.stepSize * 2;
            setTimeout(() => {
                state.stepActive = false;
                state.stepTargetX = 0;
                state.stepTargetY = 0;
            }, behavior.stepMovement.duration);
        }
        if (state.stepActive) {
            deltaX += state.stepTargetX || 0;
            deltaY += state.stepTargetY || 0;
        }
    }

    // POP BURST (Issue 3 - Pop Art)
    if (behavior.popBurst && behavior.popBurst.enabled) {
        if (Math.random() < behavior.popBurst.probability && !state.popActive) {
            state.popActive = true;
            state.popScale = behavior.popBurst.scale;
            setTimeout(() => {
                state.popActive = false;
                state.popScale = 1;
            }, behavior.popBurst.duration);
        }
        if (state.popActive) {
            deltaScale += (state.popScale || 1) - 1;
        }
    }

    // GLITCH DISPLACEMENT (Issue 4 - McLuhan)
    if (behavior.glitchDisplacement && behavior.glitchDisplacement.enabled) {
        if (Math.random() < behavior.glitchDisplacement.probability && !state.glitchActive) {
            state.glitchActive = true;
            state.glitchOffsetX = (Math.random() - 0.5) * behavior.glitchDisplacement.maxOffset * 2;
            state.glitchOffsetY = (Math.random() - 0.5) * behavior.glitchDisplacement.maxOffset * 2;
            setTimeout(() => {
                state.glitchActive = false;
                state.glitchOffsetX = 0;
                state.glitchOffsetY = 0;
            }, behavior.glitchDisplacement.duration);
        }
        if (state.glitchActive) {
            deltaX += state.glitchOffsetX || 0;
            deltaY += state.glitchOffsetY || 0;
        }
    }

    // SPOTLIGHT MOMENT (Issue 6 - Performance)
    if (behavior.spotlightMoment && behavior.spotlightMoment.enabled) {
        if (Math.random() < behavior.spotlightMoment.probability && !state.spotlightActive) {
            state.spotlightActive = true;
            state.spotlightBrightness = behavior.spotlightMoment.brightnessBoost;
            state.spotlightScale = behavior.spotlightMoment.scaleBoost;
            setTimeout(() => {
                state.spotlightActive = false;
                state.spotlightBrightness = 1;
                state.spotlightScale = 1;
            }, behavior.spotlightMoment.duration);
        }
        if (state.spotlightActive) {
            deltaScale += (state.spotlightScale || 1) - 1;
            deltaBrightness += (state.spotlightBrightness || 1) - 1;
        }
    }

    // COPY STUTTER (Issue 8 - Fluxus)
    if (behavior.copyStutter && behavior.copyStutter.enabled) {
        if (Math.random() < behavior.copyStutter.probability && !state.stutterActive) {
            state.stutterActive = true;
            state.stutterFrozen = true;
            setTimeout(() => {
                state.stutterFrozen = false;
                state.currentOffsetX += (Math.random() - 0.5) * behavior.copyStutter.jumpDistance * 2;
                state.currentOffsetY += (Math.random() - 0.5) * behavior.copyStutter.jumpDistance * 2;
                state.stutterActive = false;
            }, behavior.copyStutter.freezeDuration);
        }
    }

    // Store computed values
    state.deltaX = deltaX;
    state.deltaY = deltaY;
    state.deltaScale = deltaScale;
    state.deltaRotation = deltaRotation;
    state.deltaOpacity = deltaOpacity;
    state.deltaHue = deltaHue;
    state.deltaSaturation = deltaSaturation || 1;
    state.deltaBrightness = deltaBrightness || 0;
}

function applyTransformToFolder(folder, state, behavior) {
    if (state.stutterFrozen) return;  // Don't update during stutter freeze

    const translateX = state.deltaX || 0;
    const translateY = state.deltaY || 0;
    const scale = 1 + (state.deltaScale || 0);
    const rotation = state.deltaRotation || 0;

    // Build transform string
    let transform = '';
    if (translateX !== 0 || translateY !== 0) {
        transform += `translate(${translateX.toFixed(2)}px, ${translateY.toFixed(2)}px) `;
    }
    if (scale !== 1) {
        transform += `scale(${scale.toFixed(4)}) `;
    }
    if (rotation !== 0) {
        transform += `rotate(${rotation.toFixed(2)}deg) `;
    }

    // Build filter string
    let filter = '';
    if (state.deltaHue && state.deltaHue !== 0) {
        filter += `hue-rotate(${state.deltaHue.toFixed(1)}deg) `;
    }
    if (state.deltaSaturation && state.deltaSaturation !== 1) {
        filter += `saturate(${state.deltaSaturation.toFixed(2)}) `;
    }
    if (state.deltaBrightness && state.deltaBrightness !== 0) {
        filter += `brightness(${(1 + state.deltaBrightness).toFixed(2)}) `;
    }

    // Apply glow via box-shadow if needed
    if (state.glowIntensity && state.glowIntensity > 0 && state.glowColor) {
        const icon = folder.querySelector('.folder-icon');
        if (icon) {
            const glowStrength = state.glowIntensity * 20;
            icon.style.boxShadow = `0 0 ${glowStrength}px ${state.glowColor}`;
        }
    }

    // Apply opacity
    const opacity = 1 + (state.deltaOpacity || 0);

    // Apply styles
    if (transform.trim()) {
        folder.style.transform = transform.trim();
    }
    if (filter.trim()) {
        folder.style.filter = filter.trim();
    }
    if (opacity !== 1) {
        folder.style.opacity = opacity.toFixed(3);
    }
}

// ============================================
// PUBLIC API
// ============================================

// Switch ambient mode (called when entering/leaving an issue)
function setAmbientMode(mode) {
    currentAmbientMode = mode;

    // Reset folder states for new mode
    folderStates.forEach((state, folder) => {
        state.currentOffsetX = 0;
        state.currentOffsetY = 0;
        state.velocityX = 0;
        state.velocityY = 0;
        state.phase = Math.random() * Math.PI * 2;
    });
}

// Get behavior description for current mode (for debugging/display)
function getCurrentBehaviorDescription() {
    const behavior = currentAmbientMode === 'general'
        ? GENERAL_BEHAVIOR
        : (ISSUE_BEHAVIORS[currentAmbientMode] || GENERAL_BEHAVIOR);
    return {
        name: behavior.name,
        description: behavior.description
    };
}

// Initialize ambient behaviors on page load
function initAmbientBehaviors() {
    // Start with general behavior for desktop
    startAmbientBehaviors('general');

    console.log('[Ambient] Initialized with GENERAL behavior:', GENERAL_BEHAVIOR.description);
}

// Export for use in other modules
window.GENERAL_BEHAVIOR = GENERAL_BEHAVIOR;
window.ISSUE_BEHAVIORS = ISSUE_BEHAVIORS;
window.startAmbientBehaviors = startAmbientBehaviors;
window.stopAmbientBehaviors = stopAmbientBehaviors;
window.setAmbientMode = setAmbientMode;
window.initAmbientBehaviors = initAmbientBehaviors;
window.getCurrentBehaviorDescription = getCurrentBehaviorDescription;

