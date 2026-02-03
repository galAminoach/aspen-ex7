// Issue contents data
const issueContents = {
    1: [
        // GROUNDBREAKERS - Clean iPhone-like grid: uniform sizes, neat arrangement
        { number: 1, title: 'Box', imageUrl: 'images/desktop/issue1.gif', size: 100, aspectRatio: 1.0 },
        { number: 2, title: 'Jazz: A Cool Duel', imageUrl: 'https://www.ubu.com/aspen/aspen1/images/jazz1.jpg', size: 100, aspectRatio: 1.0 },
        { number: 3, title: 'Two Sides of Jazz', imageUrl: 'https://ubu.com/aspen/aspen1/images/index1illo3.gif', size: 100, aspectRatio: 1.0 },
        { number: 4, title: 'Ski-Roaming,<br>Lift-Shunning', imageUrl: 'https://www.ubu.com/aspen/aspen1/images/skiRoaming3.jpg', size: 100, aspectRatio: 1.0 },
        { number: 5, title: 'A Sanctuary for Deer,<br>Peacocks, and People', imageUrl: 'https://www.ubu.com/aspen/aspen1/images/sanctuary1.jpg', size: 100, aspectRatio: 1.0 },
        { number: 6, title: 'The Hide-and-Seek<br>Bird of the Timberline', imageUrl: 'https://www.ubu.com/aspen/aspen1/images/ptarmiganWhite.jpg', size: 100, aspectRatio: 1.0 },
        { number: 7, title: 'Configurations of<br>the New World', imageUrl: 'https://www.ubu.com/aspen/aspen1/images/configurations1.jpg', size: 100, aspectRatio: 1.0 },
        { number: 8, title: 'A Letter from<br>Phyllis Johnson', imageUrl: 'https://ubu.com/aspen/aspen1/images/index1illo2.gif', size: 100, aspectRatio: 1.0 },
        { number: 9, title: 'Our Ad Gallery', imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Crect width="100" height="100" fill="%23000000"/%3E%3C/svg%3E', size: 100, aspectRatio: 1.0 }
    ],
    2: [
        // WHITE BOX - Minimalist, clean: small uniform sizes, gallery-like
        { number: 1, title: 'The White Box', imageUrl: 'https://ubu.com/aspen/aspen2/images/index2illo1.gif', size: 75, aspectRatio: 0.8 },
        { number: 2, title: 'Scriabin: Again<br>and Again', imageUrl: 'https://www.ubu.com/aspen/aspen2/images/scriabin1.jpg', size: 75, aspectRatio: 0.8 },
        { number: 3, title: 'Works by Alexander<br>Scriabin', imageUrl: 'https://www.ubu.com/aspen/aspen2/images/index2illo2.gif', size: 75, aspectRatio: 0.8 },
        { number: 4, title: 'Ski Racing:<br>Edging the Possible', imageUrl: 'https://www.ubu.com/aspen/aspen2/images/skiRacing1.jpg', size: 75, aspectRatio: 0.8 },
        { number: 5, title: 'The Robert Murrays', imageUrl: 'https://www.ubu.com/aspen/aspen2/images/adaptable4.jpg', size: 75, aspectRatio: 0.8 },
        { number: 6, title: 'Farewell to<br>a Canyon', imageUrl: 'https://www.ubu.com/aspen/aspen2/images/canyon1.jpg', size: 75, aspectRatio: 0.8 },
        { number: 7, title: 'The Young Outs vs.<br>The Establishment', imageUrl: 'https://www.ubu.com/aspen/aspen2/images/youngOuts8.jpg', size: 75, aspectRatio: 0.8 }
    ],
    3: [
        // POP ART - Bold geometric composition: 3 size tiers (large/medium/small) with square aspect ratios
        { number: 1, title: 'Box', imageUrl: 'images/desktop/issue3.gif', size: 200, aspectRatio: 1.25 },
        { number: 2, title: 'Music, Man,<br>That\'s Where It\'s At', imageUrl: 'images/issue3/aspen-letter-item2.png?v=2', size: 80, aspectRatio: 1.0 },
        { number: 3, title: 'The View from<br>the Bandstand', imageUrl: 'images/issue3/aspen-letter-item3.png?v=3', size: 110, aspectRatio: 1.0 },
        { number: 4, title: 'The View from<br>the Critic\'s Desk', imageUrl: 'images/issue3/aspen-letter-item4.png?v=4', size: 95, aspectRatio: 1.0 },
        { number: 5, title: 'The View from<br>the Dance Floor', imageUrl: 'images/issue3/aspen-letter-item5.png?v=5', size: 130, aspectRatio: 1.0 },
        { number: 6, title: 'Peter Walker &<br>John Cale Recording', imageUrl: 'images/issue3/aspen-audio-item6.png?v=100', size: 85, aspectRatio: 1.0 },
        { number: 7, title: 'Homeward Bound:<br>The Rand House', imageUrl: 'https://www.ubu.com/aspen/aspen3/images/randHouse1.jpg', size: 120, aspectRatio: 1.0 },
        { number: 8, title: "12 Paintings from<br>the Powers' Collection", mobileTitle: "Powers' Collection", imageUrl: 'https://www.ubu.com/aspen/aspen3/images/powersLichtenstein.gif', size: 160, aspectRatio: 1.0 },
        { number: 9, title: 'Underground Film<br>Flip Book', imageUrl: 'https://www.ubu.com/aspen/aspen3/images/flipbookImages/kiss02.gif', size: 90, aspectRatio: 1.0 },
        { number: 10, title: 'Ten Trip<br>Ticket Book', imageUrl: 'images/issue3/aspen-ticket-item10.png', size: 105, aspectRatio: 1.0 },
        { number: 11, title: 'The Plastic Exploding<br>Inevitable', imageUrl: 'https://www.ubu.com/aspen/aspen3/images/index3illo5.gif', size: 145, aspectRatio: 1.0 },
        { number: 12, title: 'Advertisements', imageUrl: 'https://www.ubu.com/aspen/advertisements/images/aspen4Ad_01.jpg', size: 75, aspectRatio: 1.0 }
    ],
    4: [
        // MCLUHAN - Media/technology focus: medium-large with emphasis on key media works
        { number: 1, title: 'Box Container', imageUrl: 'https://ubu.com/aspen/aspen4/images/index4illo1.gif', size: 120, aspectRatio: 0.8 },
        { number: 2, title: 'The Medium Is<br>the Massage', imageUrl: 'https://www.ubu.com/aspen/aspen4/images/massage1.gif', size: 90, aspectRatio: 1.3 },
        { number: 3, title: 'The TV Generation', imageUrl: 'https://www.ubu.com/aspen/aspen4/images/tvGeneration.jpg', size: 140, aspectRatio: 0.95 },
        { number: 4, title: 'Diary', imageUrl: 'https://ubu.com/aspen/aspen4/images/index4illo3.gif', size: 100, aspectRatio: 1.1 },
        { number: 5, title: 'The Electronics<br>of Music', imageUrl: ' https://www.ubu.com/aspen/aspen4/images/electronics2.jpg', size: 130, aspectRatio: 0.9 },
        { number: 6, title: 'A Recorded Sampler<br>of Electronic Music', imageUrl: 'images/issue3/aspen-audio-item6.png?v=100', size: 150, aspectRatio: 1.0 },
        { number: 7, title: 'The Braille Trail', imageUrl: 'https://www.ubu.com/aspen/aspen4/images/brailleCover.jpg', size: 180, aspectRatio: 1.15 },
        { number: 8, title: 'Psycles', imageUrl: 'https://www.ubu.com/aspen/aspen4/images/psycles1a.gif', size: 160, aspectRatio: 0.85 },
        { number: 9, title: 'Advertisements<br>Folder', imageUrl: 'https://www.ubu.com/aspen/advertisements/images/aspen5and6Ad.gif', size: 85, aspectRatio: 1.25 }
    ],
    5: [
        // MINIMALISM - Strict uniform squares, maximum white space, mathematical precision
        { number: 1, title: 'White Two-Piece Box', imageUrl: 'images/desktop/issue5.gif', size: 50, aspectRatio: 1.0 },
        { number: 2, title: 'Contents', imageUrl: 'images/issue5+6/item2.gif', size: 50, aspectRatio: 1.0 },
        { number: 3, title: 'Three Essays', imageUrl: 'images/issue5+6/item3.gif', size: 50, aspectRatio: 1.0 },
        { number: 4, title: 'Beckett/Gabo &<br>Pevsner Recording', imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Ccircle cx="50" cy="50" r="48" fill="%23000"/%3E%3Ccircle cx="50" cy="50" r="4" fill="%23fff"/%3E%3C/svg%3E', size: 50, aspectRatio: 1.0 },
        { number: 5, title: 'Burroughs/Robbe-<br>Grillet Recording', imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Ccircle cx="50" cy="50" r="48" fill="%23000"/%3E%3Ccircle cx="50" cy="50" r="4" fill="%23fff"/%3E%3C/svg%3E', size: 50, aspectRatio: 1.0 },
        { number: 6, title: 'Feldman/Cage<br>Recording', imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Ccircle cx="50" cy="50" r="48" fill="%23000"/%3E%3Ccircle cx="50" cy="50" r="4" fill="%23fff"/%3E%3C/svg%3E', size: 50, aspectRatio: 1.0 },
        { number: 7, title: 'Maze Model Parts', imageUrl: 'images/issue5+6/item7.gif', size: 50, aspectRatio: 1.0 },
        { number: 8, title: 'Merce Cunningham<br>Recording', imageUrl: 'images/issue5+6/item8.gif', size: 50, aspectRatio: 1.0 },
        { number: 9, title: 'Duchamp and<br>Huelsenbeck Recording', imageUrl: 'images/issue5+6/item9.gif', size: 50, aspectRatio: 1.0 },
        { number: 10, title: 'The Russian Desert', imageUrl: 'images/issue5+6/item10.gif', size: 50, aspectRatio: 1.0 },
        { number: 11, title: 'Visual/Conceptual<br>Works', imageUrl: 'images/issue5+6/item11.gif', size: 50, aspectRatio: 1.0 },
        { number: 12, title: 'Musical Scores', imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Ccircle cx="50" cy="50" r="48" fill="%23000"/%3E%3Ccircle cx="50" cy="50" r="4" fill="%23fff"/%3E%3C/svg%3E', size: 50, aspectRatio: 1.0 },
        { number: 13, title: 'Drawings', imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Ccircle cx="50" cy="50" r="48" fill="%23000"/%3E%3Ccircle cx="50" cy="50" r="4" fill="%23fff"/%3E%3C/svg%3E', size: 50, aspectRatio: 1.0 },
        { number: 14, title: 'Translation', imageUrl: 'images/issue5+6/item14.gif', size: 50, aspectRatio: 1.0 },
        { number: 15, title: 'Film Reel', imageUrl: 'images/issue5+6/item15.gif', size: 50, aspectRatio: 1.0 },
        { number: 16, title: 'Conditionnement /<br>Repair', imageUrl: 'images/issue5+6/item16.gif', size: 50, aspectRatio: 1.0 },
        { number: 17, title: 'Serial Project #1', iconType: 'series', size: 50, aspectRatio: 1.0 },
        { number: 18, title: 'Seven Translucent<br>Tiers', imageUrl: 'images/issue5+6/item18.gif', size: 50, aspectRatio: 1.0 },
        { number: 19, title: 'Structural Play #3', imageUrl: 'images/issue5+6/item19.gif', size: 50, aspectRatio: 1.0 },
        { number: 20, title: 'The King of<br>Denmark', imageUrl: 'images/issue5+6/item20.gif', size: 50, aspectRatio: 1.0 },
        { number: 21, title: 'Fontana Mix', imageUrl: 'images/issue5+6/item21.gif', size: 50, aspectRatio: 1.0 },
        { number: 22, title: 'Maze Model<br>Part 1', imageUrl: 'images/issue5+6/item22.gif', size: 50, aspectRatio: 1.0 },
        { number: 23, title: 'Maze Model<br>Part 2', imageUrl: 'images/issue5+6/item23.gif', size: 50, aspectRatio: 1.0 },
        { number: 24, title: 'Maze Model<br>Part 3', imageUrl: 'images/issue5+6/item24.jpg', size: 50, aspectRatio: 1.0 },
        { number: 25, title: 'Maze Model<br>Part 4', imageUrl: 'images/issue5+6/item11.gif', size: 50, aspectRatio: 1.0 },
        { number: 26, title: 'Maze Model<br>Part 5', imageUrl: 'images/issue5+6/item10.gif', size: 50, aspectRatio: 1.0 },
        { number: 27, title: 'Maze Model<br>Part 6', imageUrl: 'images/issue5+6/item7.gif', size: 50, aspectRatio: 1.0 },
        { number: 28, title: 'Advertisements<br>Folder', imageUrl: 'images/issue5+6/item15.gif', size: 50, aspectRatio: 1.0 }
    ],
    6: [
        // PERFORMANCE ART - Energetic, dynamic: varied sizes reflecting performance energy
        { number: 1, title: 'Envelope', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 130, aspectRatio: 0.75 },
        { number: 2, title: 'Peace Object', imageUrl: 'https://ubu.com/aspen/aspen6A/images/peace1.gif', size: 85, aspectRatio: 1.0 },
        { number: 3, title: 'Sky/Change', imageUrl: 'https://ubu.com/aspen/aspen6A/images/sky.jpg', size: 145, aspectRatio: 1.2 },
        { number: 4, title: 'No', imageUrl: 'https://ubu.com/aspen/aspen6A/images/no.gif', size: 75, aspectRatio: 0.9 },
        { number: 5, title: 'Push and Pull:<br>A Furniture Comedy', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 165, aspectRatio: 1.1 },
        { number: 6, title: 'Program Notes<br>for "Soft Transformations"', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 155, aspectRatio: 0.85 },
        { number: 7, title: 'The Diagram of<br>Projection', imageUrl: 'https://ubu.com/aspen/aspen6A/images/calligraphy.gif', size: 90, aspectRatio: 1.0 },
        { number: 8, title: 'Summer in<br>Easthampton Letter', imageUrl: 'https://ubu.com/aspen/aspen6A/images/easthamptonStamps.gif', size: 100, aspectRatio: 1.15 },
        { number: 9, title: 'Viking Dada', imageUrl: 'https://ubu.com/aspen/aspen6A/images/vikingDada1.gif', size: 140, aspectRatio: 0.95 },
        { number: 10, title: 'Divisions and Rubble', imageUrl: 'https://ubu.com/aspen/aspen6A/images/divisions1.gif', size: 120, aspectRatio: 1.2 },
        { number: 11, title: 'Heavy Yoga', imageUrl: 'https://ubu.com/aspen/aspen6A/images/heavyYoga_01.gif', size: 95, aspectRatio: 0.85 },
        { number: 12, title: 'Destruction Theater<br>Manifesto', imageUrl: 'https://ubu.com/aspen/aspen6A/images/destruction1.gif', size: 170, aspectRatio: 1.0 },
        { number: 13, title: 'Labyrinths and<br>Psychological Stress', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 110, aspectRatio: 1.1 },
        { number: 14, title: 'Deteriorations', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 80, aspectRatio: 0.9 },
        { number: 15, title: 'Some Notes', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 105, aspectRatio: 1.25 }
    ],
    7: [
        // BRITISH - Elegant, refined: medium sizes with subtle variation, sophisticated
        { number: 1, title: 'Box', imageUrl: 'images/desktop/issue7.gif', size: 110, aspectRatio: 1.3 },
        { number: 2, title: 'British Knickers', imageUrl: 'https://ubu.com/aspen/aspen7/images/knickers.gif', size: 100, aspectRatio: 1.3 },
        { number: 3, title: 'Order Form', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo3.gif', size: 85, aspectRatio: 1.0 },
        { number: 4, title: 'The Gay Atomic<br>Coloring Book', imageUrl: 'https://ubu.com/aspen/aspen7/images/gayAtomic1.gif', size: 130, aspectRatio: 1.2 },
        { number: 5, title: 'Five Essays and<br>One Fiction', iconType: 'essays', size: 115, aspectRatio: 0.9 },
        { number: 6, title: 'Souvenirs 1', imageUrl: 'https://ubu.com/aspen/aspen7/images/souv1postcard.jpg', size: 105, aspectRatio: 1.1 },
        { number: 7, title: 'Souvenirs 2', imageUrl: 'https://ubu.com/aspen/aspen7/images/souv2woman.jpg', size: 95, aspectRatio: 1.15 },
        { number: 8, title: 'The Lennon<br>Diary 1969', imageUrl: 'https://ubu.com/aspen/aspen7/images/diary/diary1.gif', size: 140, aspectRatio: 1 },
        { number: 9, title: 'Lyrics Folder', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo4.gif', size: 90, aspectRatio: 0.85 },
        { number: 10, title: 'Phonograph<br>Recording 1', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo2.gif', size: 110, aspectRatio: 1.25 },
        { number: 11, title: 'Phonograph<br>Recording 2', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo2.gif', size: 110, aspectRatio: 1.25 },
        { number: 12, title: 'Europa & Her Bull', imageUrl: 'https://ubu.com/aspen/aspen7/images/europaTower.gif', size: 100, aspectRatio: 1.3 },
        { number: 13, title: 'Wave/rock', imageUrl: 'https://ubu.com/aspen/aspen6A/images/labyrinths2.gif', size: 85, aspectRatio: 1.1 },
        { number: 14, title: 'Notes on<br>Rumpelstiltskin', imageUrl: 'https://ubu.com/aspen/aspen6A/images/deteriorations2.gif', size: 120, aspectRatio: 0.9 }
    ],
    8: [
        // CONCEPTUAL ART - Large uniform squares: bold, monumental, anti-aesthetic uniformity
        { number: 1, title: 'Folder', imageUrl: 'https://ubu.com/aspen/aspen8/images/folderMandala.gif', size: 140, aspectRatio: 1.0 },
        { number: 2, title: 'In Place of a Lecture', imageUrl: 'https://ubu.com/aspen/aspen8/images/threeMusics.gif', size: 140, aspectRatio: 1.0 },
        { number: 3, title: 'Hot/Cold Book', imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo1.gif', size: 140, aspectRatio: 1.0 },
        { number: 4, title: 'Musical Score', imageUrl: 'https://ubu.com/aspen/aspen8/images/onePlusOne.gif', size: 140, aspectRatio: 1.0 },
        { number: 5, title: 'Phonograph<br>Recording', imageUrl: 'images/issue3/aspen-audio-item6.png?v=100', size: 140, aspectRatio: 1.0 },
        { number: 6, title: 'Sculptures/Audio', imageUrl: 'https://ubu.com/aspen/aspen8/images/leadShot.gif', size: 140, aspectRatio: 1.0 },
        { number: 7, title: 'Notes', imageUrl: 'https://ubu.com/aspen/aspen8/images/waveform.gif', size: 140, aspectRatio: 1.0 },
        { number: 8, title: 'Three Distributions', imageUrl: 'https://ubu.com/aspen/aspen8/images/slides/2b.gif', size: 140, aspectRatio: 1.0 },
        { number: 9, title: 'Art & Vision', imageUrl: 'https://ubu.com/aspen/aspen8/images/machBands1.gif', size: 140, aspectRatio: 1.0 },
        { number: 10, title: 'Poetry Instructions', imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo2.gif', size: 140, aspectRatio: 1.0 },
        { number: 11, title: 'Environmental Works', imageUrl: 'https://ubu.com/aspen/aspen8/images/cropA.gif', size: 140, aspectRatio: 1.0 },
        { number: 12, title: 'Narrative Text', imageUrl: 'https://ubu.com/aspen/aspen8/images/strataIllo1.gif', size: 140, aspectRatio: 1.0 },
        { number: 13, title: 'Photography', imageUrl: 'https://ubu.com/aspen/aspen8/images/parking3.jpg', size: 140, aspectRatio: 1.0 },
        { number: 14, title: 'Subscription Form', imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo2.gif', size: 140, aspectRatio: 1.0 }
    ],
    9: [
        // PSYCHEDELIC - Organic, flowing: varied sizes with natural, dreamy variation
        { number: 1, title: 'Dream of<br>Goeralegan', imageUrl: 'images/issue9/item1.gif', size: 165, aspectRatio: 1.1, noContent: true },
        { number: 2, title: 'From The Invasion of<br>Thunderbolt Pagoda', mobileTitle: 'Thunderbolt Pagoda', imageUrl: 'https://ubu.com/aspen/aspen9/images/invasion1.jpg', size: 100, aspectRatio: 1.4 },
        { number: 3, title: 'Musical Scores<br>and Glyphs', imageUrl: 'images/issue9/item3.png', size: 145, aspectRatio: 0.75, noContent: true },
        { number: 4, title: 'Triptych', imageUrl: 'https://ubu.com/aspen/aspen9/images/triptych1.jpg', size: 120, aspectRatio: 1.4, noContent: true },
        { number: 5, title: 'Lumagraphs', imageUrl: 'images/issue9/item5.jpg', size: 90, aspectRatio: 1.1, noContent: true },
        { number: 6, title: 'Benno<br>Friedman\'s Westerns', imageUrl: 'https://ubu.com/aspen/aspen9/images/benno_02.jpg', size: 110, aspectRatio: 1.15, noContent: true },
        { number: 7, title: 'Letter to<br>Diane and Shelley', imageUrl: 'https://ubu.com/aspen/aspen9/images/vali3.jpg', size: 155, aspectRatio: 0.7, noContent: true },
        { number: 8, title: 'Poetry Sheet', imageUrl: 'https://ubu.com/aspen/aspen9/images/poetryMalanga_02.jpg', size: 85, aspectRatio: 1.3, noContent: true },
        { number: 9, title: 'The Soul of the Word', imageUrl: 'https://ubu.com/aspen/aspen9/images/soul1.gif', size: 175, aspectRatio: 0.9, noContent: true },
        { number: 10, title: 'Dream Music', imageUrl: 'https://ubu.com/aspen/aspen9/images/riley.gif', size: 105, aspectRatio: 1, noContent: true },
        { number: 11, title: 'Audio: Joyous Lake', imageUrl: 'https://ubu.com/aspen/aspen9/images/audio9a.gif', size: 150, aspectRatio: 0.9, noContent: true },
        { number: 12, title: 'Sentimental<br>Metaphrastic', imageUrl: 'https://ubu.com/aspen/aspen9/images/sentimental1.jpg', size: 75, aspectRatio: 1.1, noContent: true }
    ],
    10: [
        // JAPANESE - Small, harmonious: zen-like consistency, tranquil uniform sizes
        { number: 1, title: 'Clearing Autumn Skies', imageUrl: 'https://ubu.com/aspen/aspen10/images/autumn_3000w.jpg', size: 90, aspectRatio: 0.95 },
        { number: 2, title: 'Thou Art That', imageUrl: 'https://ubu.com/aspen/aspen10/images/thou_2.jpg', size: 85, aspectRatio: 1.3 },
        { number: 3, title: 'The Yama Tanka', imageUrl: 'https://ubu.com/aspen/aspen10/images/yama.jpg', size: 85, aspectRatio: 1.3 },
        { number: 4, title: 'Indian Miniature<br>Paintings', imageUrl: 'https://ubu.com/aspen/aspen10/images/mini_01.jpg', size: 95, aspectRatio: 1.2 },
        { number: 5, title: 'First Time Round', imageUrl: 'https://ubu.com/aspen/aspen10/images/box_10.jpg', size: 85, aspectRatio: 0.85 },
        { number: 6, title: 'Monkeys', imageUrl: 'https://ubu.com/aspen/aspen10/images/monkeys_detail.jpg', size: 80, aspectRatio: 1.4 },
        { number: 7, title: 'Waves', imageUrl: 'https://ubu.com/aspen/aspen10/images/waves.jpg', size: 80, aspectRatio: 1 },
        { number: 8, title: 'The Idea In the<br>Brush', imageUrl: 'https://ubu.com/aspen/aspen10/images/brush_1.jpg', size: 85, aspectRatio: 1.25 },
        { number: 9, title: 'A Mountain Village<br>in Clearing Mist', imageUrl: 'https://ubu.com/aspen/aspen10/images/mountain.jpg', size: 95, aspectRatio: 0.5 },
        { number: 10, title: 'Tagasode<br>(Whose Sleeves?)', imageUrl: 'https://ubu.com/aspen/aspen10/images/tagasode.jpg', size: 80, aspectRatio: 1.1 },
        { number: 11, title: 'Noh and<br>Kyogen Plays', imageUrl: 'https://ubu.com/aspen/aspen10/images/noh.jpg', size: 90, aspectRatio: 0.95 },
        { number: 12, title: 'Treatise on<br>Understanding', imageUrl: 'https://ubu.com/aspen/aspen10/images/treatise.jpg', size: 85, aspectRatio: 1.0 },
        { number: 14, title: 'Subscription Form', iconType: 'form', noContent: true, size: 100, aspectRatio: 1.0 }
    ]
};

// Define items that should not open panels
// Format: { issueNumber: { itemNumber: 'never' | 'icons-only' | 'not-gallery' } }
const restrictedItems = {
    1: {
        3: 'never',  // Issue 1, Item 3 - never opens
        4: 'not-gallery'  // Issue 1, Item 4 - opens in all views except gallery
    },
    2: {
        // Items 1 and 2 open in all views (default behavior - not listed)
        // Item 3 - opens only in icons view
        3: 'icons-only',
        // Items 4-7 never open
        4: 'never',
        5: 'never',
        6: 'never',
        7: 'never'
    },
    3: {
        3: 'not-gallery', // Item 3 - opens in all views except gallery
        4: 'not-gallery', // Item 4 - opens in all views except gallery
        5: 'not-gallery', // Item 5 - opens in all views except gallery
        6: 'icons-only',  // Item 6 - opens only in icons view
        7: 'never',       // Item 7 - never opens
        9: 'never',       // Item 9 - never opens
        10: 'never',      // Item 10 - never opens
        11: 'never'       // Item 11 - never opens
    },
    4: {
        // Only items 1, 2, 7, 12 open in all views
        2: 'icons-only',  
        3: 'never',
        4: 'never',
        5: 'never',
        6: 'never',
        8: 'never',
        9: 'never'
    },
    5: {
        // Only items 1, 16 open in all views; item 17 opens except gallery
        2: 'never',
        3: 'never',
        4: 'never',
        5: 'never',
        6: 'never',
        7: 'never',
        8: 'never',
        9: 'never',
        10: 'never',
        11: 'never',
        12: 'never',
        13: 'never',
        14: 'never',
        15: 'never',
        17: 'not-gallery',
        18: 'never',
        19: 'never',
        20: 'never',
        21: 'never',
        22: 'never',
        23: 'never',
        24: 'never',
        25: 'never',
        26: 'never',
        27: 'never',
        28: 'never'
    },
    6: {
        // Only items 1, 16, 17 open in all views (but issue 6 only has 15 items)
        // So only item 1 opens
        2: 'never',
        3: 'never',
        4: 'never',
        5: 'never',
        6: 'never',
        7: 'never',
        8: 'never',
        9: 'never',
        10: 'never',
        11: 'never',
        12: 'never',
        13: 'never',
        14: 'never',
        15: 'never'
    },
    7: {
        // Items 1, 3, 4 open in all views
        // Item 2 opens only in icons and gallery views (not list/columns)
        // Item 10 opens only in icons view
        2: 'icons-and-gallery',
        5: 'never',
        6: 'never',
        7: 'never',
        8: 'never',
        9: 'never',
        10: 'icons-only',
        11: 'never',
        12: 'never',
        13: 'never',
        14: 'never'
    },
    9: {
        // Only item 2 opens, in icons and gallery views
        1: 'never',
        2: 'icons-and-gallery',
        3: 'never',
        4: 'never',
        5: 'never',
        6: 'never',
        7: 'never',
        8: 'never',
        9: 'never',
        10: 'never',
        11: 'never',
        12: 'never'
    },
    10: {
        // Nothing opens in any view
        1: 'never',
        2: 'never',
        3: 'never',
        4: 'never',
        5: 'never',
        6: 'never',
        7: 'never',
        8: 'never',
        9: 'never',
        10: 'never',
        11: 'never',
        12: 'never',
        14: 'never'
    },
    8: {
        // Only item 14 opens, and only in icons view
        1: 'never',
        2: 'never',
        3: 'never',
        4: 'never',
        5: 'never',
        6: 'never',
        7: 'never',
        8: 'never',
        9: 'never',
        10: 'never',
        11: 'never',
        12: 'never',
        13: 'never',
        14: 'icons-only'
    }
};

// Check if an item is restricted from opening
function isItemRestricted(issueNumber, itemNumber) {
    // Convert to numbers to ensure proper matching
    const issueNum = parseInt(issueNumber, 10);
    const itemNum = parseInt(itemNumber, 10);

    const issueRestrictions = restrictedItems[issueNum];
    if (!issueRestrictions) return false;

    const restriction = issueRestrictions[itemNum];
    if (!restriction) return false;

    if (restriction === 'never') return true;

    if (restriction === 'icons-only') {
        // Check current view mode - only allow in icons view
        const viewMode = typeof currentViewMode !== 'undefined' ? currentViewMode : 'icons';
        return viewMode !== 'icons';
    }

    if (restriction === 'icons-and-gallery') {
        // Check current view mode - only allow in icons and gallery views
        const viewMode = typeof currentViewMode !== 'undefined' ? currentViewMode : 'icons';
        return viewMode !== 'icons' && viewMode !== 'gallery';
    }

    if (restriction === 'not-gallery') {
        // Check current view mode - allow in all views except gallery
        const viewMode = typeof currentViewMode !== 'undefined' ? currentViewMode : 'icons';
        return viewMode === 'gallery';
    }

    return false;
}

