// ========================================
// BRAILLE TRAIL - Interactive Nature Walk
// 23 stations of sensory discovery
// Location: scripts/features/brailleTrail.js
// ========================================

// Station data with sensory information
const brailleTrailStations = {
    1: {
        title: "Highway End of Trail",
        direction: "Start",
        senses: ["touch"],
        image: null,
        text: `Welcome to the Roaring Fork Braille Trail! This trail through a spruce and fir forest is designed with two ideas in mind: that people need to know the feel of nature, and that the natural world needs people who understand it and will speak out for its protection.

Though you are in the midst of some of the wildest country in America, you will be safe. You will be guided by a wire. There are wires on both sides of the path.`,
        sensoryNote: "Feel the wire between your fingers—your guide through the wilderness."
    },
    2: {
        title: "Bridge Entrance",
        direction: "Left",
        senses: ["sound", "touch"],
        image: null,
        text: `Nature speaks to all of us. Each of you will bring back different impressions. Each of you will feel things differently, detect different odors, and hear different songs cast on the air by the birds or insects.

To put you completely at ease: there are no poisonous plants, insects, or reptiles. You are about to cross a thirty-foot bridge over the Roaring Fork River.`,
        sensoryNote: "Listen for the rush of water below. Feel the wooden planks beneath your feet."
    },
    3: {
        title: "Mid-Bridge",
        direction: "Left",
        senses: ["sound"],
        image: null,
        text: `The Roaring Fork is a mountain stream that tumbles over rocks, rapids, and waterfalls in its quest for the sea. Its waters come from melting snows and mountain storms, from altitudes above 14,000 feet—from the rooftop of America.

Sixty miles from here, at Glenwood Springs, the Roaring Fork adds its waters to the famous Colorado River.`,
        sensoryNote: "Close your eyes. Can you hear the river telling its story of mountains and glaciers?"
    },
    4: {
        title: "End of Bridge",
        direction: "Right",
        senses: ["touch", "smell"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide4.jpg",
        text: `Reach out and feel the foliage of the fir trees. Its needles or leaves are flat and blunt-pointed, not at all prickly. Crush a leaf in your fingers and smell the balsam aroma.

Vegetation, identified by its fragrance and feel, can serve anyone as a cheap altimeter. Here you are at an altitude of 10,400 feet.`,
        sensoryNote: "Crush a needle gently. The balsam scent is the mountain's perfume."
    },
    5: {
        title: "The Spruce",
        direction: "8 steps, right",
        senses: ["touch", "smell"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide5.jpg",
        text: `Meet the spruce. It is not so friendly as the fir. The leaves, or needles, are prickly. The stems from which the old needles have fallen are rough with little pegs.

Spruce needles seem to be four-sided when you roll them in your fingers. There is a different smell, also—spruce is less fragrant. Spruce and fir live together around the world in cool climates with abundant snow.`,
        sensoryNote: "Roll a spruce needle between your fingers. Feel its four sides."
    },
    6: {
        title: "Common Juniper",
        direction: "15 steps, right",
        senses: ["touch"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide6.jpg",
        text: `Handle the common juniper with care—it is even more prickly than the spruce. Never a tree, it spraggles about at the edges of the forest like a poorly arranged bouquet.

Summer and winter, it provides a haven where small animals like squirrels and snowshoe rabbits can secrete themselves, guarded by its prickly needles.`,
        sensoryNote: "The prickliest friend you'll meet. Nature's barbed-wire shelter for small creatures."
    },
    7: {
        title: "Forest Floor",
        direction: "11 steps, left",
        senses: ["touch"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide7.jpg",
        text: `The spruce and fir have laid a carpet before you. Kneel down and finger the forest floor. Feel the millions of needles, the deep cushion they have built.

It insulates the soil, holds moisture, and covers the mountains with a blanket of protection. The water of the Roaring Fork is clean and sparkling. The spruce and fir help keep it that way.`,
        sensoryNote: "Kneel. Sink your fingers into the needle carpet. Centuries of patience beneath your hands."
    },
    8: {
        title: "Squirrel Midden",
        direction: "7 steps, left",
        senses: ["touch", "sound"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide8.jpg",
        text: `You are being watched—by a dozen eyes, at least. Squirrels and birds live in this woods.

At the foot of this marker, you will find a squirrel "midden." Plunge your hands into it. It is cool and flaky, made up of dismembered spruce and fir cones. Each has been handled by a hungry squirrel searching for the seeds hidden beneath the cone scales.`,
        sensoryNote: "Plunge your hands in. Cool, flaky evidence of a thousand squirrel meals."
    },
    9: {
        title: "Wind and Water",
        direction: "18 steps, left",
        senses: ["sound"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide9.jpg",
        text: `Is the noise you hear the wind or the river? The roar of the Roaring Fork is muted now by the many trees that separate you from the river.

On windy days, the wind may make a greater noise.`,
        sensoryNote: "Stop. Listen. Can you tell which is wind, which is water?"
    },
    10: {
        title: "Old Tree Stump",
        direction: "11 steps, right",
        senses: ["touch"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide10.jpg",
        text: `Kneel down and feel the remains of an old tree. It did not die a natural death—the forests along the Roaring Fork were cut during the last century, but the stumps remain.

Feel the top carefully with your fingers. Can you feel the concentric rings? Each ring is a year's growth. Count them if you have the patience. (200 years, approximately)`,
        sensoryNote: "200 rings. 200 years of life beneath your fingertips."
    },
    11: {
        title: "Between Two Trees",
        direction: "4 steps, right and left",
        senses: ["touch"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide11a.jpg",
        text: `The trail narrows here to pass between two trees. Feel the trunk of the spruce on the left—it is scaly and rough.

Then feel the trunk of the fir on the right. It is smooth and has little bumps which are often like blisters. They contain balsam oil, a rich, clear liquid used to mount biological specimens on microscope slides.`,
        sensoryNote: "Left hand: rough spruce. Right hand: smooth fir. Compare them."
    },
    12: {
        title: "Lichen Rock",
        direction: "11 steps, left",
        senses: ["touch"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide12.jpg",
        text: `A rock is an unlikely place to start a garden, yet many wild gardens begin there. Feel the rock at your feet—it is not all rock.

Part of it is covered with plant growth—a lichen, which is not really a single plant, but a company of plants, living and working together. It takes cooperation to make a living on granite.`,
        sensoryNote: "Feel where rock becomes life. The oldest partnership on Earth."
    },
    13: {
        title: "Protected Rock",
        direction: "12 steps, left",
        senses: ["touch"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide13.jpg",
        text: `The rock before you is protected from wind and sun. It receives a constant rain of organic matter from the trees above—needles, tiny flakings from twigs and bark, pollen and fallen flowers.

Drought-resistant, acid-loving plants like blueberries grow on the rock. On such poor "land" they will make only tiny blueberries.`,
        sensoryNote: "The rock wears a coat made by the forest. Layer upon layer."
    },
    14: {
        title: "Moldering Wood",
        direction: "13 steps, left",
        senses: ["smell", "touch"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide14.jpg",
        text: `Perhaps you noticed a different feel in the path. You are standing on the moldering corpses of old trees.

The wood has rotted with the help of moisture and the continual digestive action of molds which convert dead wood into living tissue, occasionally even mushrooms. Smell the wet wood. No cleaner smell exists. Marvel that decay can be so clean.`,
        sensoryNote: "Smell the wet wood. Death becoming life. The cleanest scent in the forest."
    },
    15: {
        title: "Listening Log",
        direction: "20 steps, left",
        senses: ["sound"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide15.jpg",
        text: `Here is a log to sit on. Rest and listen for the sounds of the spruce and fir forest.

You may hear the chattering of the squirrel, the distant calling of an olive-sided flycatcher, the chicadee calling his name, or the dry nasal note of the nuthatch. Softest of all, audible only to the keenest ears, is the whispering flight of the hawk moth as it hovers at the mouth of a purple gentian, drinking.`,
        sensoryNote: "Sit. Close your eyes. The forest is performing for you."
    },
    16: {
        title: "Sphagnum Moss",
        direction: "16 steps, right",
        senses: ["touch", "smell"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide16.jpg",
        text: `At your feet is a rug. It is cool and full of water. It is a moss, called "sphagnum" or "peat" moss.

Put your hands into the ever-wet, ever-cool tangle. Little wonder gardeners use this moss to hold water around the roots of plants. The next few feet are covered with creeping wintergreen. You may get a taste of wintergreen from its leaves.`,
        sensoryNote: "Plunge your hands in. Cool, wet, ancient. The moss remembers ice ages."
    },
    17: {
        title: "Porcupine Wound",
        direction: "9 steps, right",
        senses: ["touch"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide17.jpg",
        text: `At the base of this tree you will find a large wound in the trunk. It was put there by a porcupine, an animal characteristic of the spruce-fir forest.

They subsist on the bark of trees in winter. Don't worry about encountering a porcupine—he will run, or rather, waddle, away from you. The next trail segment goes downhill toward the Roaring Fork.`,
        sensoryNote: "Feel where the porcupine dined. A wound that tells a story."
    },
    18: {
        title: "River's Edge",
        direction: "12 steps, left",
        senses: ["touch", "sound"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide18.jpg",
        text: `The descent will remind you that a river is a living, working thing. It is continually deepening its valley.

By carefully bending down you can put your hands in the cool water. You can feel stones polished and smoothed by water and washing sand. These will be washed to the Colorado, through the Grand Canyon, to the Gulf of California and the Pacific.`,
        sensoryNote: "Touch the water. These stones are on their way to the sea."
    },
    19: {
        title: "Sandy Bench",
        direction: "1 step, right",
        senses: ["touch"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide19.jpg",
        text: `You may sit down on a little bench of soil—very sandy, deposited here during a period of high water.

You can identify three kinds of bushes here. The willow, about waist high—tell it by its smooth, varnished stems. The bog birch, a little taller, stem less smooth, almost sandy. The shrubby cinquefoil, knee height—brush your hand across the tops and feel the feathery foliage.`,
        sensoryNote: "Three textures: varnished, sandy, feathery. Learn the bushes by hand."
    },
    20: {
        title: "Lodgepole Pine",
        direction: "15 steps, left",
        senses: ["touch"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide20.jpg",
        text: `One tree that we have not mentioned stands before you. Grasp the bushy branches that feel for all the world like a bottle-brush. This is the lodgepole pine.

Feel each cluster of needles—there are two in a cluster. Some pines have five. Feel along the branches for developing cones. The lodgepole grows where fires have swept through; its cones only open on the hottest, driest days, or when fire comes close.`,
        sensoryNote: "Bottle-brush branches. Two needles together. The fire-born tree."
    },
    21: {
        title: "The Bog",
        direction: "10 steps, left",
        senses: ["touch"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide21.jpg",
        text: `Jump on the soil. Note how springy it is. You are walking across the lower end of a bog, a wet area built up by gradual addition of mats of moss and soil.

Kneel down facing the wire. You can run your hand over plants with triangular, three-sided stems—these are the sedges. There is a couplet that helps us remember: "Sedges have edges, and rushes are round."`,
        sensoryNote: "Jump! Feel the earth bounce. Find a sedge—feel its three edges."
    },
    22: {
        title: "Box of Cones",
        direction: "13 steps, right",
        senses: ["touch"],
        image: null,
        text: `Before you is a box of cones—the fruiting bodies of the evergreens. They are of different sizes and shapes.

Spruce cones may be two or three inches long. When new or wet, they're rolled up tightly like a cigar; dried out, the scales open to release the seeds. In the boxes are cones of spruce, fir, and lodgepole pine. In smaller boxes are their seeds. Can you identify them?`,
        sensoryNote: "Wet cone: tight cigar. Dry cone: open flower. Nature's packaging."
    },
    23: {
        title: "The Largest Tree",
        direction: "15 steps, left",
        senses: ["touch"],
        image: "https://www.ubu.com/aspen/aspen4/images/trailGuide23.jpg",
        text: `This is the last station. The largest tree along the Braille Trail stands in front of you. Reach around it.

A tree is a remarkable thing, structured to solve many problems, yet somehow attractive to human beings and to many other forms of life. Some trees stand alone, but most are part of a forest, as each of us is part of a community of living things. We are all interdependent.

In our management of the earth we must make room for our neighbors who were here long before we came.`,
        sensoryNote: "Embrace the tree. The trail ends. The lesson continues."
    }
};

// Sensory icons
const senseIcons = {
    touch: `<svg viewBox="0 0 24 24" class="sense-icon touch"><path d="M12 2C9.24 2 7 4.24 7 7v5c0 1.1.9 2 2 2h1v7h4v-7h1c1.1 0 2-.9 2-2V7c0-2.76-2.24-5-5-5zm1 12h-2v-2h2v2zm0-4h-2V7c0-.55.45-1 1-1s1 .45 1 1v3z"/></svg>`,
    smell: `<svg viewBox="0 0 24 24" class="sense-icon smell"><path d="M12 4c-4.41 0-8 3.59-8 8s3.59 8 8 8 8-3.59 8-8-3.59-8-8-8zm0 14c-3.31 0-6-2.69-6-6s2.69-6 6-6 6 2.69 6 6-2.69 6-6 6zm-1-9c0-.55.45-1 1-1s1 .45 1 1c0 1.1-.9 2-2 2v1h2v-1c1.1 0 2-.9 2-2 0-1.66-1.34-3-3-3s-3 1.34-3 3h2z"/></svg>`,
    sound: `<svg viewBox="0 0 24 24" class="sense-icon sound"><path d="M12 3v10.55A4 4 0 1014 17V7h4V3h-6z"/></svg>`
};

// Current station state
let currentTrailStation = 0;

// Navigate to a specific station
function brailleTrailGo(stationNum) {
    const panel = document.querySelector('.braille-trail-walk');
    if (!panel) return;

    currentTrailStation = stationNum;
    panel.dataset.station = stationNum;

    const introEl = panel.querySelector('.trail-intro');
    const displayEl = panel.querySelector('.trail-station-display');
    const navEl = panel.querySelector('.trail-nav');

    if (stationNum === 0) {
        // Show intro, hide station display
        if (introEl) introEl.style.display = '';
        if (displayEl) displayEl.style.display = 'none';
        if (navEl) navEl.style.display = 'none';
        updateTrailMap(0);
        return;
    }

    const station = brailleTrailStations[stationNum];
    if (!station) return;

    // Hide intro, show station display
    if (introEl) introEl.style.display = 'none';
    if (displayEl) displayEl.style.display = '';
    if (navEl) navEl.style.display = '';

    // Build simple station content
    let html = `
        <h3><strong>${stationNum}.</strong> ${station.title}</h3>
        <p class="byline">${station.direction}</p>
    `;

    if (station.image) {
        html += `<img src="${station.image}" alt="${station.title}" style="width: 100%; max-width: 200px; display: block; margin: 10px 0;">`;
    }

    html += station.text.split('\n\n').map(p => `<p>${p}</p>`).join('');

    // Add sensory note
    html += `<p style="font-style: italic; margin-top: 12px; padding-top: 10px; border-top: 1px solid #eee; font-size: 0.9em;">${station.sensoryNote}</p>`;

    if (stationNum === 23) {
        html += `<p style="margin-top: 15px;"><a href="#" onclick="brailleTrailGo(0); return false;">← Walk Again</a></p>`;
    }

    displayEl.innerHTML = html;

    // Update nav
    const countEl = panel.querySelector('.trail-nav-count');
    const prevEl = panel.querySelector('.trail-nav-prev');
    const nextEl = panel.querySelector('.trail-nav-next');

    if (countEl) countEl.textContent = `${stationNum} / 23`;
    if (prevEl) prevEl.style.visibility = stationNum > 1 ? '' : 'hidden';
    if (nextEl) nextEl.style.visibility = stationNum < 23 ? '' : 'hidden';

    // Update map if visible
    updateTrailMap(stationNum);
}

// Update the trail map to highlight current station
function updateTrailMap(stationNum) {
    const mapStations = document.querySelectorAll('.trail-map-svg .trail-station');
    mapStations.forEach(circle => {
        const num = parseInt(circle.dataset.station);
        circle.classList.remove('active', 'visited');
        if (num === stationNum) {
            circle.classList.add('active');
        } else if (num < stationNum) {
            circle.classList.add('visited');
        }
    });
}

// Navigation functions
function brailleTrailNext() {
    if (currentTrailStation < 23) {
        brailleTrailGo(currentTrailStation + 1);
    }
}

function brailleTrailPrev() {
    if (currentTrailStation > 0) {
        brailleTrailGo(currentTrailStation - 1);
    }
}

// Initialize trail when panel opens
function initBrailleTrail(panel) {
    if (!panel) return;
    const app = panel.querySelector('.braille-trail-app');
    if (app) {
        currentTrailStation = 0;
        // App is already set up via HTML, just ensure state
        brailleTrailGo(0);
    }
}

// Auto-init when a braille trail panel is created
document.addEventListener('DOMContentLoaded', () => {
    // Watch for new panels
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            mutation.addedNodes.forEach((node) => {
                if (node.nodeType === 1) {
                    const trailApp = node.querySelector?.('.braille-trail-app');
                    if (trailApp) {
                        initBrailleTrail(node);
                    }
                }
            });
        });
    });

    observer.observe(document.body, { childList: true, subtree: true });
});
