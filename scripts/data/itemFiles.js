// ------------------------------------------------------------
// itemFiles.js
// Item files database (documents per issue item)
// Lines 303-2994 from script-old.js
// ------------------------------------------------------------

// Item files (documents attached to specific items in issues)
const itemFiles = {

    // ========================================
    // ISSUE 1: THE BLACK BOX
    // ========================================
    '1-1': [
        {
            id: 'box-1-description',
            name: 'Box',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 400, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>Box.</strong> Black hinged box (9-1/2 by 12-1/2 by 3/4 inches) printed with a large letter A on both sides. The first issue's container established ASPEN's distinctive multimedia format.</p>
            </div>`,
            size: 'small'
        }
    ],
    '1-2': [
        {
            id: 'jazz-cool-duel',
            name: 'Jazz: A Cool Duel',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 540, height: 600 },
            content: `<div class="panel-text">
                <h2>Jazz: A Cool Duel</h2>
                <p class="byline">Three essays on jazz</p>
                <p>A folder containing three perspectives on jazz music, exploring the tensions between traditional and contemporary approaches:</p>
                <h3>Contributors:</h3>
                <p><strong>Freddie Fisher</strong> — Defense of Dixieland jazz traditions</p>
                <p><strong>Jon Hendricks</strong> — The evolution of vocal jazz and scat singing</p>
                <p><strong>Chuck Israels</strong> — Contemporary jazz innovations and the future of the form</p>
                <p>Together, these essays capture the debates animating jazz in the mid-1960s, as traditional and avant-garde approaches competed for cultural legitimacy.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '1-3': [
        {
            id: 'audio-1',
            name: 'Two Sides of Jazz',
            type: 'text',
            extension: 'txt',
            panelType: 'audio-panel',
            panelSize: { width: 420, height: 480 },
            content: `<div class="audio-panel">
                <div class="audio-body">
                    <section class="audio-artist-section">
                        <div class="artist-header">
                            <div class="album-art-container">
                                <img src="https://ubu.com/aspen/aspen1/images/index1illo3.gif" alt="Vinyl Record" class="audio-album-art">
                                <div class="audio-vinyl-deco"></div>
                            </div>
                            <div class="artist-info">
                                <h2 class="artist-name">Two Sides of Jazz</h2>
                                <p class="album-title"><strong>Phonograph Recording</strong></p>
                                <p class="album-credits">Recorded at the 1964 Aspen Jazz Party</p>
                            </div>
                        </div>
                        <div class="track-list">
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title"><strong>Side A:</strong> Aspen Jazz Party 1964</span>
                                </div>
                            </div>
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title"><strong>Side B:</strong> Bill Evans Trio</span>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>`,
            size: 'medium'
        }
    ],
    '1-4': [
        {
            id: 'ski-roaming',
            name: 'Ski-Roaming',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 520, height: 560 },
            content: `<div class="panel-text">
                <h2>Ski-Roaming, Lift-Shunning, Mountain-Touring</h2>
                <p class="byline">by Denis Higgins and John Henry Auran</p>
                <p>An exploration of cross-country skiing and ski touring as alternatives to the increasingly commercialized downhill skiing industry.</p>
                <p>The authors celebrate the meditative qualities of backcountry skiing—the silence of untouched snow, the self-reliance of navigating without lifts, the connection to landscape achieved through effort.</p>
                <p>This piece reflects Aspen's origins as a skiing community while questioning the direction of resort development.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '1-5': [
        {
            id: 'sanctuary',
            name: 'A Sanctuary',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 520, height: 580 },
            content: `<div class="panel-text">
                <h2>A Sanctuary for Deer, Peacocks, and People</h2>
                <p class="byline">by Peggy Clifford</p>
                <p>A profile of Stillwater ranch, designed by architect-planner Frederic Benedict. The ranch represents an approach to land use that harmonizes human habitation with wildlife conservation.</p>
                <p>Clifford documents how Benedict created a living environment where deer roam freely, peacocks display on lawns, and human residents share space with nature rather than dominating it.</p>
                <p>The piece anticipates environmental consciousness that would become central to 1970s culture.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '1-6': [
        {
            id: 'ptarmigan',
            name: 'Hide-and-Seek Bird',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 520, height: 560 },
            content: `<div class="panel-text">
                <h2>The Hide-and-Seek Bird of the Timberline</h2>
                <p class="byline">by Timothy Thomas and Tony Gauba</p>
                <p>A naturalist study of the white-tailed ptarmigan, a remarkable bird that changes its plumage to match seasonal snowfall.</p>
                <p>The authors examine the ptarmigan's behavior, habitat, and remarkable camouflage abilities. Found above the timberline in the Colorado Rockies, this bird represents the delicate alpine ecosystem surrounding Aspen.</p>
                <p>The piece combines scientific observation with appreciation for mountain wilderness.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '1-7': [
        {
            id: 'configurations',
            name: 'Configurations',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 560, height: 680 },
            content: `<div class="panel-text">
                <h2>Configurations of the New World</h2>
                <p class="byline">13 excerpts from Aspen Design Conference papers</p>
                <p>A collection of excerpts from presentations at the International Design Conference in Aspen (IDCA), featuring leading thinkers on technology, planning, and leadership.</p>
                <h3>Notable Contributors:</h3>
                <p><strong>Buckminster Fuller</strong> — On comprehensive anticipatory design science</p>
                <p><strong>Richard Neutra</strong> — Architecture as environmental stewardship</p>
                <p><strong>Herbert Bayer</strong> — Visual communication in the modern age</p>
                <p>The conference brought together designers, architects, and futurists to envision human society's relationship with technology and environment.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '1-8': [
        {
            id: 'letter-phyllis',
            name: 'Letter from Phyllis',
            type: 'text',
            extension: 'txt',
            panelType: 'letterprint-panel',
            panelSize: { width: 500, height: 600 },
            content: `<div class="letterprint-panel">
                <div class="panel-content">
                    <header class="letterprint-letterhead">
                        <div class="letterprint-title-block">
                            <h1 class="letterprint-title">A Letter from the Publisher</h1>
                            <p class="letterprint-byline">by <span class="autor">Phyllis Johnson</span></p>
                        </div>
                    </header>
                    <article class="letterprint-body">
                        <p>Dear Reader,</p>
                        <p>ASPEN is an experiment in publishing—a magazine in a box. Each issue will contain articles, recordings, artworks, and objects that together create an experience no conventional magazine can offer.</p>
                        <p>We believe the future of publishing lies in engaging multiple senses, in creating experiences rather than merely conveying information. The magazine you hold is not just something to read, but something to play, to assemble, to explore.</p>
                        <p>From our mountain home in Aspen, Colorado, we send you this first collection. We hope it delights, provokes, and inspires.</p>
                        <div class="letterprint-signature">Phyllis Johnson<br>Publisher, ASPEN Magazine</div>
                    </article>
                    <footer class="letterprint-colophon">
                        <strong>ASPEN No. 1</strong>
                        <p>The Black Box Issue • 1965</p>
                    </footer>
                </div>
            </div>`,
            size: 'medium'
        }
    ],
    '1-9': [
        {
            id: 'ad-gallery-1',
            name: 'Our Ad Gallery',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 440, height: 280 },
            content: `<div class="panel-text small">
                <p><strong>Our Ad Gallery.</strong> A black folder containing corporate advertisements that reflect mid-1960s design aesthetics.</p>
                <p>Featured advertisers include IBM, Fabergé, Grant's, Xerox, Adele Simpson, and Seven Arts Book Society—companies who saw ASPEN's readership as sophisticated consumers of culture and technology.</p>
            </div>`,
            size: 'small'
        }
    ],

    // ========================================
    // ISSUE 2: THE WHITE BOX
    // ========================================
    '2-1': [
        {
            id: 'box-2-description',
            name: 'Box',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 400, height: 180 },
            content: `<div class="panel-text small">
                <p><strong>Box.</strong> A white hinged box (9-1/2 by 12-1/2 by 3/4 inches) serving as the container. Contains sections 2 through 7, with no advertisements.</p>
            </div>`,
            size: 'small'
        }
    ],
    '2-2': [
        {
            id: 'scriabin-essay',
            name: 'Scriabin Essay',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 520, height: 600 },
            content: `<div class="panel-text">
                <h2>Scriabin: Again and Again</h2>
                <p class="byline">by Faubion Bowers</p>
                <p>Alexander Scriabin (1871-1915) was a Russian composer who lived in relative obscurity but made groundbreaking contributions to music. He introduced eroticism into classical composition, pioneered left-hand piano works, and explored synesthetic concepts linking music with color and light.</p>
                <p>Scriabin created music incorporating "fire," "color," and "light" imagery, experimenting with modernistic harmonies that predated Schoenberg. His pieces carried titles like "Desire" and "Danced Caress," imbued with mystical and philosophical dimensions.</p>
                <p>He maintained friendships with major figures including Rachmaninoff and Koussevitsky. Despite his elegant, polite demeanor, Scriabin was intensely ambitious about artistic matters.</p>
                <p>Initially condemned as an "enemy of socialism" in Soviet Russia, Scriabin was eventually rehabilitated. By the mid-1960s, performers like Horowitz and Richter were championing his work, marking a significant cultural revival.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '2-3': [
        {
            id: 'scriabin-recording',
            name: 'Scriabin Recording',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 400, height: 450 },
            content: `<div class="audio-panel">
                <div class="audio-body">
                    <section class="audio-artist-section">
                        <div class="artist-header">
                            <div class="album-art-container">
                                <img src="https://ubu.com/aspen/aspen2/images/index2illo1.gif" alt="Vinyl Record" class="audio-album-art">
                                <div class="audio-vinyl-deco"></div>
                            </div>
                            <div class="artist-info">
                                <h2 class="artist-name">Daniel Kunin</h2>
                                <p class="album-title">performs <strong>Works by Alexander Scriabin</strong></p>
                                <p class="album-credits">Recorded March 23, 1966 at Steinway Hall</p>
                            </div>
                        </div>
                        <div class="track-list">
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title"><strong>Side A:</strong> Preludes</span>
                                </div>
                            </div>
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title"><strong>Side B:</strong> Sonata</span>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>`,
            size: 'medium'
        }
    ],
    '2-4': [
        {
            id: 'ski-racing-essay',
            name: 'Ski Racing',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 520, height: 580 },
            content: `<div class="panel-text">
                <h2>Ski Racing: Edging the Possible</h2>
                <p class="byline">by Martin Luray</p>
                <p>This piece explores the psychology and motivations behind competitive ski racing, examining why athletes pursue such a dangerous sport and what drives their obsessive dedication.</p>
                <p>Ski racing centers on one concept: <em>challenge</em>. Athletes constantly pursue "staying on the edge of what is possible," pushing physical and mental boundaries to discover their own limits.</p>
                <p>What it takes: Intense, solitary training over years. Absolute concentration during races. Mental dexterity as much as physical strength. Exceptional willpower and will to win.</p>
                <blockquote>"The only moment I really love is during a race, and afterwards I fall into a sort of a hole." — Francois Bonlieu</blockquote>
                <p>The article draws parallels between ski racing and mountain climbing, noting both demand total absorption and personal limit-testing.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '2-5': [
        {
            id: 'robert-murrays',
            name: 'The Robert Murrays',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 240 },
            content: `<div class="panel-text small">
                <p><strong>The Robert Murrays.</strong> Peggy Clifford visits a mountain home and its residents in this profile piece exploring life in Aspen's artistic community.</p>
            </div>`,
            size: 'small'
        }
    ],
    '2-6': [
        {
            id: 'farewell-canyon',
            name: 'Farewell to a Canyon',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 520, height: 560 },
            content: `<div class="panel-text">
                <h2>Farewell to a Canyon</h2>
                <p class="byline">Anonymous</p>
                <p>This article documents the planned destruction of Glenwood Canyon in Colorado to make way for an Interstate highway.</p>
                <p>Glenwood Canyon is described as a spectacular twelve-mile gorge carved by the Colorado River near Glenwood Springs. Its beauty once inspired the state legislature to ban billboards there, and even inspired the Vista Dome train design.</p>
                <p>Highway officials planned to convert the narrow, winding canyon road into a four-lane interstate expressway, requiring blasting through cliffs and removing riverside vegetation.</p>
                <p>The author argues that the existing road's curves provide "surprise views at every curve," and that an interstate would destroy cottonwoods, Russian olives, and other native vegetation.</p>
                <blockquote>"We'd rather ruin a beautiful canyon" for minor savings per motorist.</blockquote>
            </div>`,
            size: 'medium'
        }
    ],
    '2-7': [
        {
            id: 'young-outs',
            name: 'Film Conference',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 560, height: 640 },
            content: `<div class="panel-text">
                <h2>The Young Outs vs. The Establishment</h2>
                <p class="byline">17 excerpts from Aspen Film Conference papers</p>
                <p>This collection presents excerpts from the Aspen Film Conference, examining tensions between established Hollywood and emerging young filmmakers.</p>
                <h3>Notable Contributors:</h3>
                <p><strong>Lionel Trilling</strong> (Critic): Warns that cinema risks becoming merely fashionable rather than truly challenging.</p>
                <p><strong>Norman Corwin</strong> (Dramatist): Contrasts the artistic security of young filmmakers with the cautious Establishment constrained by financial fears.</p>
                <p><strong>Robert Blumofe</strong> (United Artists VP): Defends the Establishment's position, explaining financial constraints.</p>
                <p><strong>Jean Renoir</strong> (Director): Emphasizes flexibility during production and respect for actors' psychological fragility.</p>
                <p><strong>Arthur Knight</strong> (Critic): Discusses how artistic innovation naturally provokes resistance but eventually becomes accepted.</p>
            </div>`,
            size: 'medium'
        }
    ],

    // ========================================
    // ISSUE 3: THE POP ART ISSUE
    // ========================================
    '3-1': [
        {
            id: 'box-description',
            name: 'Box',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 560, height: 260 },
            content: `<div class="panel-text small" style="display: flex; gap: 24px; align-items: flex-start;">
                <img src="https://ubu.com/aspen/aspen3/images/index3illo1.gif" alt="Aspen Issue 3 Box" style="width: 160px; height: auto; flex-shrink: 0;">
                <p><strong>Box.</strong> Hinged box, 9-1/2 by 12-1/2 by 3/4 inches. Imitates a brand-name detergent box on front and back. An ad for Verve Records is printed inside the bottom. Contains sections 2 through 11, and ads.</p>
            </div>`,
            size: 'small'
        }
    ],
    '3-3': [
        {
            id: 'bandstand-page-1',
            name: 'Page 1',
            type: 'text',
            extension: 'txt',
            panelType: 'letterprint-panel',
            panelSize: { width: 530, height: 650 },
            content: `<div class="letterprint-panel">
                <div class="panel-content">
                    <header class="letterprint-letterhead">
                     <div class="letterprint-title-block">
                        <h1 class="letterprint-title">The View from the Bandstand</h1>
                        <p class="letterprint-byline">by <span class="autor">Lou Reed</span></p>
                    </div>
                    </header>

                   

                    <article class="letterprint-body">
                    <div class="letterhead-tagline">Sheet 1 of 4</div>

                     <div class="letterprint-verse">
                            <p>Life among the Poobahs or ""I love you Eddie, but so does Betty, 'cause you're such a handsome guy.... "</p>   
                    </div>

                        <p>Of course it had to happen, it really had to happen, it was the natural end to Beethoven's Ninth. Everyone was getting sicker and looking like a wolverine while the people pushed colleges. Dirty buildings with lawns for people to lie on blankets. Well-groomed wasps or purposefully disheveled sensitives reading Spengler. But meanwhile everything was dead. Writing was dead, movies were dead. Everybody sat like an unpeeled orange. But the music was so beautiful.</p>

                        <p>All the bastards that you were supposed to feel sorry for and fight wars for were screaming, "Look at the freaks in Central Park with transistors up their heads. " Tom Wolfe drew clever cartoons and people admired his vocabulary, forgetting he was dead and sucking blood. William B. Williams, circa 1400, appeared on David Susskind, benevolent, genial ("Please don't hate me, I must play the devil's advocate") trying to put down Phil Spector, maker of the beautiful music with those beautiful drum tag endings, Phillie's drummers reaching at the end of each chorus for the moment. And William B. wanted to tell Phil about coloured music, with his slick parted hair and tie pins and Nat King Cole mumblings.</p>

                        <p>And through all those years were those beautiful rock groups, tweeting and chirping like mesmerized sparrows, and if you weren't dead, you psyched in now, because it was now and no one had made a good book, a good movie, just bullshit over and over. Only the music, and now Robert Lowell, up for a poetry prize without a decent word ever written. The only decent poetry of this century was that recorded on rock-and-roll records. Everybody knew that. Who you going to rap with. Little Bobby Lowell or Richard Penniman alias Little Richard, our thrice-retired preacher. The incomparable E. McDaniels, otherwise known as Bo Diddley.</p>

                        <p>Giving Robert Lowell any kind of poetry prize is obscene. Ditto worrying about Ezra Pound. And the Yale Poetry series. The colleges are meant to kill. Four years in which to kill you. And if you don't extend your stay, the draft, by and for old people, waits to kill you. Kill your instincts, your love, the music. The music is the only live, living thing. Draft only those over forty. It's their war, let them kill each other.</p>

                        <p>The music going on and on. When Johnny Ace died, everyone was sad. Black arm bands in school. The early fifties, the first race music to make it to N. Y. white station. Alan Freed, the great father, clipped, fast speech and table pounding. The Jesters, Diablos, Coney Island Kids, Elica and the Rockaways. Old people in Hollywood rock-and-roll movies wearing their pants around their nipples.</p>
                    
                        <div class="letterprint-verse">
                            <p>	""OOOOooooooohhhh wwwwhhhheeeeeee oooohhh, it's later for you baby. "</p> 
                            <p>	""Fred you can't go to N.Y. and expect to live on $75 a week. "</p>     
                    </div>
                       
                    </article>

                    <div class="letterprint-page-number">— 1 —</div>
                </div>
            </div>`,
            size: 'medium'
        },
        {
            id: 'bandstand-page-2',
            name: 'Page 2',
            type: 'text',
            extension: 'txt',
            panelType: 'letterprint-panel',
            panelSize: { width: 530, height: 650 },
            content: `<div class="letterprint-panel">
                <div class="panel-content">
                    <div class="letterhead-tagline">Sheet 2 of 4</div>

                    <article class="letterprint-body">
                    <p> The dead way of doing it, it, the word it, no talking, titillation, but no coming across. And William B. Williams knows coloured music. The only poetry of the last 20 years was and is in the music on the radio. The colleges have to be destroyed. They're dangerous. Music appreciation courses. Metaphysical poetry. Theology. Playboy jazz polls. Tests. Papers. Psychological tests. Doctors trying to "cure" the freaks while they gulp pills. Rushing with the music. It's the music that kept us all intact. It's the music that kept us from going crazy. Folk music. That's music on the radio. You should have two radios. In case one gets broken. Live music is bad these days because records are better. Life in a speaker. </p>

                    <p>Rock-and-roll gobbled up all influences. Better blues musicians than the folk blues people. Better electronic music than the electronic people (i.e. England's the Who; N.Y. 's Velvet Underground.) Classical music's so simple. Really, anyone can write it. Anyone. It's a phase like teething. If you tie a contact mike to a new-born baby and spin it by the umbilical cord, think of the sound. The freaks are winning, there's no doubt about it, everyone better empty their pockets.</p>

                    <p>In the fifties there was the four chord school, C, Am, F, G. If you knew these you could play 400 songs and the top 20 - "Blanche, " "Why Don't You Write Me, " "In the Still of the Night. " Elvis was three chords, E, A, B. 7 billion groups, the music was inescapable, it sank into everyone's blood and Fender was the guitar. Then for awhile bullshit music. Pat Boone. Pat Boone imitating, covering every Fats Domino and Little Richard Record, putting down the freaks. White bucks and Columbia Teachers College ("I'd rather see my children dead than live under communism"). Balding Pat.</p>

                        <div class="letterprint-divider line"> </div>
                        <div class="letterprint-verse">
                        <p>woke up this morning with a feeling of despair
looking for my baby and she wasn't there
heard someone knockin and much to my surprise
there stood my baby lookin in my eyes
crazy little momma come knock knock knockin
just like she did before
ya ya ya ya ya
ya ya ya ya ya yae yi yayayayayaya
eeeeeeeeeeeeeeeeeeeeeeeeeiaeeeee</p>  
                      </div>

                      <p> How can they give Robert Lowell a poetry prize. Richard Wilbur. It's a joke. What about the EXCELLENTS, Martha end the Vandellas (Holland, Dozier, Holland; Jeff Barry, Wile Greenwich; Bachrach and David; Carol King and Gerry Goffin, the best song-writing teams in America. ) Will none of the powers that be realize what Brian Wilson did with THE CHORDS. Phil Spector being made out to be some kind of aberration when he put out the best record ever made, "You've Lost that Lovin Feeling. "</p>

                      <p>We all made love to the music. And the word love was used and used and used in all the music. Over used, again and again, because that's where it was at. Still lingering idiots over Cole Porter, cheap cocktail sentiment and wit, Julie Styne, Irving Berlin, Rodgers and Hammerstein.</p>

                        
                            <p>Rock-and-roll is honest. It's the only honest thing left. When a kid stands up and sings, he means it. There's no pretense, no academic garbage, no grant money. Just the truth.</p>
                    <div class="letterprint-quote">
                    <p> ""Shake it up baby."</p>
                    </div>
                                                                 

                      </article>

                    <div class="letterprint-page-number">— 2 —</div>
                </div>
            </div>`,
            size: 'medium'
        },
        {
            id: 'bandstand-page-3',
            name: 'Page 3',
            type: 'text',
            extension: 'txt',
            panelType: 'letterprint-panel',
            panelSize: { width: 530, height: 650 },
            content: `<div class="letterprint-panel">
                <div class="panel-content">
                    <div class="letterhead-tagline">Sheet 3 of 4</div>

                    <article class="letterprint-body">
                    <p>Bo Diddley, unheralded genius of our time, who developed guitar techniques and sounds that just now are being appropriated.</p>
                    <p>Today you know music when you play. But there'd be nothing now without then. And there was a reaction against the Broadway music, middle of the road radio cretin music. How sad Richie Valens died. Give him a prize.</p>
                        
                    <div class="letterprint-verse">
                            <p>	""ooohhhhhh Donna '/br'ooohhhhhh Donna"</p>
                        </div>

                        <p>Have you ever listened to "You've Lost That Lovin Feeling, " where the girls are saying oohhhh and suddenly, naturally, just right, come in with "Baby, " against Bill Medley's building vocal line. Repetition. Every head in America must know the last three drum choruses of "Dawn" by the Four Seasons. Paradiddles. Repetition.</p>

                        <p>Repetition is so fantastic, anti-glop. Listening to a dial tone in Bb, until American Tel & Tel messed and turned it into a mediocre whistle, was fine. Short waves minus an antenna give off various noises, band wave pops and drones, hums, that can be tuned at will and which are very beautiful. Eastern music is allowed to have repetition. That's ok for glops with strawhats and dulcimers between their blue legs... they don't listen to it, or see it, but they sanction it. Andy Warhol's movies are so repetitious sometimes, so so beautiful. Probably the only interesting films made in the U. S. Rock-and-roll films. Over and over and over. Reducing things to their final joke. Which is so pretty.</p>

                        <div class="letterprint-verse">
                            <p>	""Sally go 'round the roses '/br'roses they won't hurt you"</p>
                        </div>

                        הייתי פה

                        <div class="letterprint-divider ornament">★ ★ ★</div>

                        <p>The glops don't understand any of this. The glops are the people who run things. The professors and the critics and the people who give out awards. They don't understand that something important is happening. They can't hear it. Their ears are full of their own importance.</p>

                        <p>Pat Boone is a criminal. He took "Tutti Frutti" and made it safe for white people. He took the soul out of it and left nothing. That's what happens when the glops get hold of something real. They bleach it. They neuter it. They kill it.</p>
                    </article>

                    <div class="letterprint-page-number">— 3 —</div>
                </div>
            </div>`,
            size: 'medium'
        },
        {
            id: 'bandstand-page-4',
            name: 'Page 4',
            type: 'text',
            extension: 'txt',
            panelType: 'letterprint-panel',
            panelSize: { width: 480, height: 600 },
            content: `<div class="letterprint-panel">
                <div class="panel-content">
                    <div class="letterhead-tagline">Sheet 4 of 4</div>

                    <article class="letterprint-body">
                        <p>Andy Warhol understands repetition. His movies are about repetition. Eight hours of the Empire State Building. That's beautiful. That's what rock-and-roll does too—it repeats. It hypnotizes. It takes you somewhere else through the sheer power of repetition.</p>

                        <p>The colleges are useless. They don't teach anything worth knowing. They're just day care for grown-ups. If you want to learn something, go to a club. Listen to a band. That's where the education is. That's where the truth is being told.</p>

                        <div class="letterprint-divider line"></div>

                        <p>The tradition is breaking. All those old forms—poetry readings, gallery openings, academic journals—they're dead. Nobody cares anymore. The only thing that matters is what's happening right now, in the music, on the streets.</p>

                        <p>The Velvet Underground plays truth. Every note is true. There's no compromise, no selling out, no making it safe. Just the raw thing itself. That's what matters. That's all that matters.</p>

                        <div class="letterprint-quote">
                            <p>The sensory experience of rock-and-roll is more important than all the poetry ever written. When you feel that beat, when you hear that sound—that's when you know you're alive.</p>
                        </div>

                        <div class="letterprint-signature">Lou Reed</div>
                    </article>

                    <footer class="letterprint-colophon">
                        <strong>ASPEN No. 3 — Section 3</strong>
                        <p>Four sheets, 8½ × 11 inches, stapled at corner</p>
                        <p>The Pop Art Issue • Designed by Andy Warhol & David Dalton</p>
                    </footer>
                </div>
            </div>`,
            size: 'medium'
        },
        {
            id: 'bandstand-image-1',
            name: 'Bandstand Image 1',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/bandstand1.gif',
            // caption: 'The View from the Bandstand - Image 1',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 320, height: 400 }
        },
        {
            id: 'bandstand-image-2',
            name: 'Bandstand Image 2',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/bandstand2.gif',
            // caption: 'The View from the Bandstand - Image 2',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 320, height: 400 }
        },
        {
            id: 'bandstand-image-3',
            name: 'Bandstand Image 3',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/bandstand3.gif',
            // caption: 'The View from the Bandstand - Image 3',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 320, height: 400 }
        },
        {
            id: 'bandstand-image-4',
            name: 'Bandstand Image 4',
            type: 'image',
            extension: 'jpg',
            url: 'https://ubu.com/aspen/aspen3/images/bandstand4.jpg',
            // caption: 'The View from the Bandstand - Image 4',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 320, height: 400 }
        }
    ],
    '3-2': [
        {
            id: 'music-man-folder',
            name: 'Music, Man',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>Music, Man, That's Where It's At.</strong> Folder, enclosing items 3 through 6; resembles a contemporary press kit for a rock and roll band.</p>
            </div>`,
            size: 'small'
        }
    ],
    '3-4': [
        {
            id: 'critics-desk-page-1',
            name: 'Page 1',
            type: 'text',
            extension: 'txt',
            panelType: 'letterprint-panel',
            panelSize: { width: 530, height: 650 },
            content: `<div class="letterprint-panel">
                <div class="panel-content">
                    <header class="letterprint-letterhead">
                     <div class="letterprint-title-block">
                        <h1 class="letterprint-title">The View from the Critic's Desk</h1>
                        <p class="letterprint-byline">by <span class="autor">Robert Shelton</span></p>
                    </div>
                    </header>

                    <article class="letterprint-body">
                    <div class="letterhead-tagline">Sheet 1 of 3</div>

                        <p>Shelton's essay celebrates the emergence of poet-musicians revolutionizing popular music in the mid-1960s. He argues that genuine avant-garde artistry now flourishes in pop music rather than academia, as serious poets like Bob Dylan reach mass audiences through rock and folk compositions.</p>

                        <p>The author documents a cultural shift where artists blur traditional boundaries—poets perform with rock bands, painters use cameras, and musicians write illustrated books. He describes 1966 rock concerts as "total art forms" combining music, poetry, dance, lighting, and film projections.</p>

                        <div class="letterprint-verse">
                            <p>"More people are listening to poetry at the moment than have in the history of mankind."</p>
                        </div>

                        <p>The essay argues that the place to find new poetry is on a pop record, as artists like Dylan bring modern poetry to the largest audience in history. This represents a fundamental transformation of cultural consciousness.</p>

                    </article>

                    <div class="letterprint-page-number">— 1 —</div>
                </div>
            </div>`,
            size: 'medium'
        },
        {
            id: 'critics-desk-page-2',
            name: 'Page 2',
            type: 'text',
            extension: 'txt',
            panelType: 'letterprint-panel',
            panelSize: { width: 530, height: 650 },
            content: `<div class="letterprint-panel">
                <div class="panel-content">
                    <div class="letterhead-tagline">Sheet 2 of 3</div>

                    <article class="letterprint-body">
                        <p><strong>Bob Dylan</strong> receives extensive analysis as the voice bringing modern poetry to the largest audience. Shelton traces Dylan's evolution from protest songs to more personal, introspective material, noting his linguistic sophistication:</p>

                        <div class="letterprint-quote">
                            <p>"Woody Guthrie was a genius, but he wrote on only one level."</p>
                        </div>

                        <p>Dylan's work operates on multiple levels simultaneously, combining social commentary with deeply personal imagery. His influence has transformed what's possible in popular music.</p>

                        <p><strong>Eric Andersen</strong> emerges as a romantic lyricist addressing social phoniness and the search for authenticity in a conformist world.</p>

                        <p><strong>The Fugs</strong> represent the avant-garde shock poetry set to rock—direct descendants of Beat poetry translated into musical form, challenging bourgeois sensibilities.</p>

                        <p><strong>Simon & Garfunkel</strong> explore themes of alienation with sophisticated harmonies and literary lyrics that bridge folk and rock traditions.</p>

                    </article>

                    <div class="letterprint-page-number">— 2 —</div>
                </div>
            </div>`,
            size: 'medium'
        },
        {
            id: 'critics-desk-page-3',
            name: 'Page 3',
            type: 'text',
            extension: 'txt',
            panelType: 'letterprint-panel',
            panelSize: { width: 530, height: 650 },
            content: `<div class="letterprint-panel">
                <div class="panel-content">
                    <div class="letterhead-tagline">Sheet 3 of 3</div>

                    <article class="letterprint-body">
                        <p><strong>Allen Ginsberg</strong> provides the crucial link between poetry, music, and raga rock fusion—the Beat generation's greatest poet now chanting mantras alongside rock musicians.</p>

                        <p>Other significant figures include <strong>Leonard Cohen</strong>, the Canadian poet-novelist turned singer; <strong>Rod McKuen</strong>, bridging popular and serious poetry; <strong>Phil Ochs</strong>, the political songster; and <strong>Richard Farina</strong>, whose early death cut short a brilliant career.</p>

                        <div class="letterprint-divider line"> </div>

                        <p>The essay concludes that we are witnessing an unprecedented moment in cultural history. The barriers between high and low art have collapsed. Poetry is no longer the province of little magazines and university quarterlies but thunders from transistor radios and fills concert halls.</p>

                        <div class="letterprint-verse">
                            <p>"Rock concerts have become total art forms—combining music, poetry, dance, lights, and film into multimedia celebrations."</p>
                        </div>

                        <p>This is the democratization of poetry through technology and popular culture. The revolution will be broadcast.</p>

                    </article>

                    <div class="letterprint-page-number">— 3 —</div>
                </div>
            </div>`,
            size: 'medium'
        },
        {
            id: 'critics-desk-image-1',
            name: 'Critics Desk Image 1',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/criticsDesk1.gif',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 320, height: 400 }
        },
        {
            id: 'critics-desk-image-2',
            name: 'Critics Desk Image 2',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/criticsDesk2.gif',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 320, height: 400 }
        },
        {
            id: 'critics-desk-image-3',
            name: 'Critics Desk Image 3',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/criticsDesk3.gif',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 320, height: 400 }
        },
        {
            id: 'critics-desk-image-4',
            name: 'Critics Desk Image 4',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/criticsDesk4.gif',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 320, height: 400 }
        }
    ],
    '3-5': [
        {
            id: 'dance-floor-page-1',
            name: 'Page 1',
            type: 'text',
            extension: 'txt',
            panelType: 'letterprint-panel',
            panelSize: { width: 530, height: 650 },
            content: `<div class="letterprint-panel">
                <div class="panel-content">
                    <header class="letterprint-letterhead">
                     <div class="letterprint-title-block">
                        <h1 class="letterprint-title">The View from the Dance Floor</h1>
                        <p class="letterprint-byline">by <span class="autor">Bob Chamberlain</span></p>
                    </div>
                    </header>

                    <article class="letterprint-body">
                    <div class="letterhead-tagline">Sheet 1 of 3</div>

                        <p>Chamberlain's piece captures an evening at San Francisco's Avalon Ballroom, describing the sensory and communal experience of a psychedelic dance event. The narrative follows the author from arrival through various performances, primarily focusing on The Blues Project.</p>

                        <div class="letterprint-verse">
                            <p>"IT'S ALL OKAY"</p>
                        </div>

                        <p>The author describes the venue's physical features—mirrors, chandeliers, spring dance floor, and elaborate light shows with strobe effects and ultraviolet installations. The atmosphere is electric, transformative.</p>

                        <p>A recurring message emphasizes that everyone belongs in this space. The environment is inclusive, non-judgmental—people of all backgrounds dance together in the pulsing light.</p>

                    </article>

                    <div class="letterprint-page-number">— 1 —</div>
                </div>
            </div>`,
            size: 'medium'
        },
        {
            id: 'dance-floor-page-2',
            name: 'Page 2',
            type: 'text',
            extension: 'txt',
            panelType: 'letterprint-panel',
            panelSize: { width: 530, height: 650 },
            content: `<div class="letterprint-panel">
                <div class="panel-content">
                    <div class="letterhead-tagline">Sheet 2 of 3</div>

                    <article class="letterprint-body">
                        <p>The piece features vivid sketches of various attendees—a young child who mirrors dancers' movements, learning the vocabulary of the body. A girl discovering her own body's potential for movement, transcending self-consciousness.</p>

                        <p>An African student dances to what Chamberlain calls "some interminable tribal epic"—the music triggering deep ancestral memories, connecting present to past.</p>

                        <div class="letterprint-divider line"> </div>

                        <p>The author explores how strobelight effects create sequential imagery—motion decomposed into frames, reality flickering between presence and absence. The light show synchronizes with the music, creating what he calls a shared artistic experience.</p>

                        <div class="letterprint-quote">
                            <p>"The boundaries between performer and audience dissolve in the pulsing light."</p>
                        </div>

                        <p>People sketch, paint faces with fluorescent paint, and play instruments alongside the band. The distinction between artist and spectator becomes meaningless.</p>

                    </article>

                    <div class="letterprint-page-number">— 2 —</div>
                </div>
            </div>`,
            size: 'medium'
        },
        {
            id: 'dance-floor-page-3',
            name: 'Page 3',
            type: 'text',
            extension: 'txt',
            panelType: 'letterprint-panel',
            panelSize: { width: 530, height: 650 },
            content: `<div class="letterprint-panel">
                <div class="panel-content">
                    <div class="letterhead-tagline">Sheet 3 of 3</div>

                    <article class="letterprint-body">
                        <p>Even the private security and police become absorbed into the scene, normalized through exposure rather than confrontation. The venue serves non-alcoholic refreshments—this is not about escape through substances but transformation through sensation.</p>

                        <p>Despite initial hesitation, dancers discover collective experience, forming human chains and moving as one organism. Individual identity merges with the crowd.</p>

                        <div class="letterprint-verse">
                            <p>"We are all dancing the same dance, breathing the same breath, feeling the same pulse."</p>
                        </div>

                        <p>The essay concludes with the author's observation that this event represents an emerging cultural shift toward outdoor, multi-band gatherings and community-centered celebration.</p>

                        <div class="letterprint-divider line"> </div>

                        <p>This is the future being born on the dance floor—not revolution through rhetoric but transformation through rhythm. The body knows what the mind cannot articulate.</p>

                    </article>

                    <div class="letterprint-page-number">— 3 —</div>
                </div>
            </div>`,
            size: 'medium'
        },
        {
            id: 'dance-floor-image-1',
            name: 'Dance Floor Image 1',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/danceFloor1.gif',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 320, height: 400 }
        },
        {
            id: 'dance-floor-image-2',
            name: 'Dance Floor Image 2',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/danceFloor2.gif',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 320, height: 400 }
        },
        {
            id: 'dance-floor-image-3',
            name: 'Dance Floor Image 3',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/danceFloor3.gif',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 320, height: 400 }
        },
        {
            id: 'dance-floor-image-4',
            name: 'Dance Floor Image 4',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/danceFloor4.gif',
            panelType: 'letterprint-image-panel',
            panelSize: { width: 320, height: 400 }
        }
    ],
    '3-6': [
        {
            id: 'audio-peter-walker',
            name: 'Peter Walker - White Wind',
            type: 'text',
            extension: 'txt',
            panelType: 'audio-text-panel',
            panelSize: { width: 480, height: 520 },
            content: `<div class="audio-text-panel">
                <p class="audio-intro-text"><em>Today, pop music is adventuring in all directions. Influenced by Indian raga music, the amplifiers are coming off some guitars and more strings are being put on — as in this record, where western instruments are used in an eastern manner, producing "American folk raga."</em></p>

                <div class="audio-content-row">
                    <div class="vinyl-image">
                        <img src="https://ubu.com/aspen/aspen3/images/index3illo1.gif" alt="Vinyl Record">
                    </div>
                    <div class="audio-details">
                        <p class="audio-artist">Peter Walker</p>
                        <p class="audio-track-title"><strong>White Wind</strong></p>
                        <p class="audio-credits">Peter Walker, Guitar; Monty Dunn, Drums; Bruce Longhorne, Bass Tambourine; Alex Lukeman, 12-String Drone</p>
                        <p class="audio-duration">6 mins. 18 secs.</p>
                        <p class="audio-download"><span class="play-icon">▶</span> <a href="https://ubu.com/aspen/aspen3/audio/walker.mp3" target="_blank">mp3</a> <span class="file-info">1.8 MB file, bitrate 40 Kbits/sec</span></p>
                    </div>
                </div>
            </div>`,
            size: 'medium'
        },
        {
            id: 'audio-john-cale',
            name: 'Velvet Underground - Loop',
            type: 'text',
            extension: 'txt',
            panelType: 'audio-text-panel',
            panelSize: { width: 480, height: 580 },
            content: `<div class="audio-text-panel">
                <p class="audio-intro-text"><em>On the electronic front, there's the free-wheeling manipulation of dials in control rooms; sub-sonic sounds that you feel, not hear; machine noises; feedback; tape echo; anything!</em></p>

                <div class="audio-content-row">
                    <div class="vinyl-image">
                        <img src="https://ubu.com/aspen/aspen3/images/index3illo1.gif" alt="Vinyl Record">
                    </div>
                    <div class="audio-details">
                        <p class="audio-artist">Velvet Underground</p>
                        <p class="audio-track-title"><strong>Loop</strong></p>
                        <p class="audio-credits">John Cale, Guitar and Feedback</p>
                        <p class="audio-duration">7 mins. 14 secs.</p>
                        <p class="audio-download"><span class="play-icon">▶</span> <a href="https://ubu.com/aspen/aspen3/audio/cale.mp3" target="_blank">mp3</a> <span class="file-info">2 MB file, bitrate 40 Kbits/sec</span></p>
                    </div>
                </div>

                <p class="audio-note"><em>On the original flexi-disc, the last groove in this record is a "locked groove," repeating ad infinitum; for this web version, we let it loop for about 45 seconds.</em></p>
            </div>`,
            size: 'medium'
        }
    ],
    '3-7': [
        {
            id: 'rand-house',
            name: 'The Rand House',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 520, height: 580 },
            content: `<div class="panel-text">
                <h2>Homeward Bound: The Rand House</h2>
                <p class="byline">by Bob Chamberlain</p>
                <p>An interview with Chuck (32) and his Parisian wife Lydia (26) about building their own home near Aspen, Colorado, at the junction of Conundrum and Castle Creeks.</p>
                <p>They used lodge pole pine beams from nearby forests and stones from local rock slides. Their philosophy emphasized natural materials—wood, glass, and stone—while avoiding plaster, paint, and plywood.</p>
                <p>Neither had prior building experience. They spent one summer on the foundation and stone walls (over 7 feet tall), and another getting the roof installed.</p>
                <p>The house includes a redwood bathroom, an unplanned sun porch, and a circular stairway. They furnished it with artifacts collected during world travels—Indian statuary, Moroccan brass, Afghan rugs.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '3-8': [
        {
            id: 'powers-collection-intro',
            name: 'Powers Collection',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 500, height: 400 },
            content: `<div class="panel-text">
                <h2>Twelve Paintings from the Powers' Collection</h2>
                <p class="byline">Annotated by Thomas Powers</p>
                <p>Twelve cards reproducing artworks in the collection of Thomas Powers, annotated with comments by the artists and the collector.</p>
                <p>This collection represents the cutting edge of 1960s art: Pop Art, Op Art, Abstract Expressionism, and Minimalism all represented through high-quality reproductions.</p>
                <p><em>Open the individual cards below to view each artwork.</em></p>
            </div>`,
            size: 'medium'
        },
        {
            id: 'powers-rosenquist',
            name: '1. James Rosenquist - Lanai',
            type: 'image',
            extension: 'jpg',
            url: 'https://ubu.com/aspen/aspen3/images/powersRosenquist.jpg',
            panelSize: { width: 400, height: 580 },
            content: `<div class="panel-text small">
                <h3>James Rosenquist</h3>
                <p><strong>Lanai</strong></p>
                <p>An 18' × 5' painting featuring peaches, a spoon, an upside-down car, wallpaper, a nude figure, and a pencil. Rosenquist discusses using objects to explore space and color rather than create representational imagery. The work invites viewer participation through layers of personal interpretation, contrasting warm peaches with cold, metallic figures.</p>
            </div>`
        },
        {
            id: 'powers-riley',
            name: '2. Bridget Riley - Intake',
            type: 'image',
            extension: 'jpg',
            url: 'https://ubu.com/aspen/aspen3/images/powersRiley.gif',
            panelSize: { width: 400, height: 580 },
            content: `<div class="panel-text small">
                <h3>Bridget Riley</h3>
                <p><strong>Intake</strong></p>
                <p>A black and white optical art piece employing geometric lines to create visual movement. Riley creates effects through eye parallax and retinal stimulation. The large-scale work remains visually engaging on a wall, with constant motion that fascinates rather than disorients viewers.</p>
            </div>`
        },
        {
            id: 'powers-laing',
            name: '3. Gerald Laing - AA-D',
            type: 'image',
            extension: 'jpg',
            url: 'https://ubu.com/aspen/aspen3/images/powersLaing.jpg',
            panelSize: { width: 400, height: 580 },
            content: `<div class="panel-text small">
                <h3>Gerald Laing</h3>
                <p><strong>AA-D</strong></p>
                <p>A formal figurative painting of a drag racing car, created 1962-65 and inspired by Renaissance painter Paolo Uccello. Laing hand-draws Benday dots in varying sizes to convey speed and action. The work reflects European fascination with American popular culture and mechanical imagery.</p>
            </div>`
        },
        {
            id: 'powers-lichtenstein',
            name: '4. Roy Lichtenstein - Varoom',
            type: 'image',
            extension: 'jpg',
            url: 'https://ubu.com/aspen/aspen3/images/powersLichtenstein.gif',
            panelSize: { width: 400, height: 580 },
            content: `<div class="panel-text small">
                <h3>Roy Lichtenstein</h3>
                <p><strong>Varoom</strong></p>
                <p>A composition using uniform Benday dots as static background against explosive action created through radiating straight lines, curved forms, and the word "Varoom!" Lichtenstein contrasts the static dotted background with dynamic central imagery to produce visual impact and sense of sudden violence.</p>
            </div>`
        },
        {
            id: 'powers-noland',
            name: '5. Kenneth Noland - Mach II',
            type: 'image',
            extension: 'jpg',
            url: 'https://ubu.com/aspen/aspen3/images/powersNoland.jpg',
            panelSize: { width: 400, height: 580 },
            content: `<div class="panel-text small">
                <h3>Kenneth Noland</h3>
                <p><strong>Mach II</strong></p>
                <p>A monumental triangle-shaped canvas (17' × 9') emphasizing color and form relationships. Noland, a colorist associated with Morris Louis, creates exciting arrangements through color tone, shade, and quantity variations.</p>
            </div>`
        },
        {
            id: 'powers-warhol',
            name: '6. Andy Warhol - 200 Campbell Soup Cans',
            type: 'image',
            extension: 'jpg',
            url: 'https://ubu.com/aspen/aspen3/images/powersWarhol.gif',
            panelSize: { width: 400, height: 600 },
            content: `<div class="panel-text small">
                <h3>Andy Warhol</h3>
                <p><strong>200 Campbell Soup Cans</strong></p>
                <p>A 100" × 72" work featuring repeated Campbell Soup can imagery. Warhol discusses automation and avoiding problem-solving. The work's rhythmic repetition creates continuity impossible at smaller scales, functioning as modern landscape painting with contemporary subject matter.</p>
            </div>`
        },
        {
            id: 'powers-oldenburg',
            name: '7. Claes Oldenburg - Ghost Telephone',
            type: 'image',
            extension: 'jpg',
            url: 'https://ubu.com/aspen/aspen3/images/powersOldenburg.jpg',
            panelSize: { width: 400, height: 600 },
            content: `<div class="panel-text small">
                <h3>Claes Oldenburg</h3>
                <p><strong>Ghost Telephone</strong></p>
                <p>Canvas sketch of a white telephone, created as preliminary work for a vinyl sculpture. Oldenburg describes "ghost" objects as representing invisible labor behind manufactured goods. The worn white form carries nostalgic qualities and suggests societal obsolescence while maintaining sculptural plasticity and abstract qualities.</p>
            </div>`
        },
        {
            id: 'powers-poons',
            name: '8. Larry Poons - Reuben',
            type: 'image',
            extension: 'jpg',
            url: 'https://ubu.com/aspen/aspen3/images/powersPoons.gif',
            panelSize: { width: 400, height: 620 },
            content: `<div class="panel-text small">
                <h3>Larry Poons</h3>
                <p><strong>Reuben (As the Mississippi Flows Down to the Sea)</strong></p>
                <p>A monumental optical painting (13' × 8') featuring numbered ellipses and ovals on colored backgrounds. The work employed detailed graph-paper planning and involved two months of rearrangement. Visual movement results from background-to-oval color relationships and irregular patterning that prevents simultaneous perception.</p>
            </div>`
        },
        {
            id: 'powers-johns',
            name: '9. Jasper Johns - Black Map',
            type: 'image',
            extension: 'jpg',
            url: 'https://ubu.com/aspen/aspen3/images/powers09.jpg',
            panelSize: { width: 400, height: 600 },
            content: `<div class="panel-text small">
                <h3>Jasper Johns</h3>
                <p><strong>Black Map</strong></p>
                <p>A 44" × 70" charcoal map with southeastern states rendered in black oil. Johns varies lettering styles and includes a faint hand form in the western section. The work displays Oriental aesthetic sensibilities through graduated black shades reminiscent of traditional Chinese and Japanese ink techniques.</p>
            </div>`
        },
        {
            id: 'powers-dekooning',
            name: '10. Willem de Kooning - Woman',
            type: 'image',
            extension: 'jpg',
            url: 'https://ubu.com/aspen/aspen3/images/powersDekooning.jpg',
            panelSize: { width: 400, height: 620 },
            content: `<div class="panel-text small">
                <h3>Willem de Kooning</h3>
                <p><strong>Woman</strong></p>
                <p>A work reflecting de Kooning's multi-year exploration of female imagery through sensuous abstraction. Created on newspaper, the painting incorporates visible text including headlines alongside civil rights coverage, merchandise pricing, and births/deaths columns, suggesting violence, commerce, and mortality.</p>
            </div>`
        },
        {
            id: 'powers-hinman',
            name: '11. Charles Hinman - Vertical Waves',
            type: 'image',
            extension: 'jpg',
            url: 'https://ubu.com/aspen/aspen3/images/powersHinman.jpg',
            panelSize: { width: 400, height: 620 },
            content: `<div class="panel-text small">
                <h3>Charles Hinman</h3>
                <p><strong>Vertical Waves</strong></p>
                <p>A shaped canvas approximately 7 feet tall with an angular hinged section. Hinman combines two color systems—acidic green/violet/red on one side, stable red/yellow/blue on the other. The work relates to colorist traditions while exploring three-dimensional painted sculpture emphasizing shifting spatial perception.</p>
            </div>`
        },
        {
            id: 'powers-trova',
            name: '12. Ernest Trova - Wheel Men',
            type: 'image',
            extension: 'jpg',
            url: 'https://ubu.com/aspen/aspen3/images/powersTrova.jpg',
            panelSize: { width: 400, height: 620 },
            content: `<div class="panel-text small">
                <h3>Ernest Trova</h3>
                <p><strong>Wheel Men</strong></p>
                <p>Polished, faceless figures integrated with mechanical wheel forms, reflecting technological age aesthetics. Trova's smooth, streamlined figures contrast with earlier sculptural traditions. Reflecting surfaces incorporate environmental context and viewers into the composition, creating psychological associations between human anatomy and mechanical extensions.</p>
            </div>`
        }
    ],
    '3-9': [
        {
            id: 'flipbook-intro',
            name: 'Flip Book',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 320 },
            content: `<div class="panel-text">
                <h2>Underground Movie Flip Book</h2>
                <p>A reversible 36-page booklet (6 by 3 inches) featuring snippets from two experimental films:</p>
                <p><strong>Jack Smith</strong> — "Buzzards Over Bagdad"</p>
                <p><strong>Andy Warhol</strong> — "Kiss"</p>
                <p>Flip the pages to animate scenes from these avant-garde films. A tactile, interactive engagement with underground cinema.</p>
            </div>`,
            size: 'medium'
        },
        {
            id: 'flipbook-jacksmith-1',
            name: 'Buzzards Over Bagdad 1',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/flip01.gif',
            panelType: 'image-panel',
            panelSize: { width: 300, height: 400 }
        },
        {
            id: 'flipbook-jacksmith-2',
            name: 'Buzzards Over Bagdad 2',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/flip02.gif',
            panelType: 'image-panel',
            panelSize: { width: 300, height: 400 }
        },
        {
            id: 'flipbook-jacksmith-3',
            name: 'Buzzards Over Bagdad 3',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/flip03.gif',
            panelType: 'image-panel',
            panelSize: { width: 300, height: 400 }
        },
        {
            id: 'flipbook-warhol-1',
            name: 'Warhol Kiss 1',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/flip04.gif',
            panelType: 'image-panel',
            panelSize: { width: 300, height: 400 }
        },
        {
            id: 'flipbook-warhol-2',
            name: 'Warhol Kiss 2',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/flip05.gif',
            panelType: 'image-panel',
            panelSize: { width: 300, height: 400 }
        },
        {
            id: 'flipbook-warhol-3',
            name: 'Warhol Kiss 3',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/flip06.gif',
            panelType: 'image-panel',
            panelSize: { width: 300, height: 400 }
        },
        {
            id: 'flipbook-warhol-4',
            name: 'Warhol Kiss 4',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/flip07.gif',
            panelType: 'image-panel',
            panelSize: { width: 300, height: 400 }
        },
        {
            id: 'flipbook-warhol-5',
            name: 'Warhol Kiss 5',
            type: 'image',
            extension: 'gif',
            url: 'https://ubu.com/aspen/aspen3/images/flip08.gif',
            panelType: 'image-panel',
            panelSize: { width: 300, height: 400 }
        }
    ],
    '3-10': [
        {
            id: 'ten-trips-intro',
            name: 'Ten Trip Ticket Book',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 520, height: 480 },
            content: `<div class="panel-text">
                <h2>Ten Trip Ticket Book</h2>
                <p class="byline">Excerpts from 14 papers at the Berkeley Conference on LSD</p>
                <p>Resembling a book of tickets, this publication presents excerpts from fourteen papers presented at the Berkeley Conference on LSD.</p>
                <p>The "ticket book" format frames discussions about psychedelic experiences from scientific, therapeutic, anthropological, and philosophical perspectives.</p>
                <p><em>Open individual tickets below to read each presentation.</em></p>
            </div>`,
            size: 'medium'
        },
        {
            id: 'trip-blum',
            name: 'Richard Blum - Users and Abusers',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 400 },
            content: `<div class="panel-text">
                <h3>Users and Abusers of LSD</h3>
                <p class="byline">by Richard Blum</p>
                <p>A sociological examination of LSD use patterns, distinguishing between therapeutic, spiritual, and recreational contexts.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'trip-usco',
            name: 'USCO - We Are All One',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 400 },
            content: `<div class="panel-text">
                <h3>We Are All One</h3>
                <p class="byline">by USCO</p>
                <p>The artist collective USCO presents their vision of psychedelic consciousness as a path to universal unity and expanded awareness.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'trip-frosch',
            name: 'William Frosch - Adverse Reactions',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 400 },
            content: `<div class="panel-text">
                <h3>Adverse Reactions to LSD</h3>
                <p class="byline">by William Frosch</p>
                <p>Medical analysis of negative psychological responses to LSD, including anxiety reactions and prolonged psychotic episodes.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'trip-eckartsberg',
            name: 'Rolf von Eckartsberg - Descriptive Approach',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 400 },
            content: `<div class="panel-text">
                <h3>A Descriptive Approach to the Psychedelic Experience</h3>
                <p class="byline">by Rolf von Eckartsberg</p>
                <p>Phenomenological methodology for documenting and understanding altered states of consciousness.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'trip-barron',
            name: 'Frank Barron - Stability and Change',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 400 },
            content: `<div class="panel-text">
                <h3>Stability and Change in Human Intelligence and Consciousness</h3>
                <p class="byline">by Frank Barron</p>
                <p>Psychological research on how psychedelics might affect cognitive function and creative potential.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'trip-lohman',
            name: 'Joseph Lohman - Law Enforcement',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 400 },
            content: `<div class="panel-text">
                <h3>LSD: Implications for Law Enforcement</h3>
                <p class="byline">by Joseph D. Lohman</p>
                <p>Analysis of the legal and policing challenges posed by psychedelic substances.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'trip-harner',
            name: 'Michael Harner - Shamanism',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 400 },
            content: `<div class="panel-text">
                <h3>The Role of Psychedelics in Shamanism, Witchcraft, and the Vision Quest</h3>
                <p class="byline">by Michael Harner</p>
                <p>Anthropological perspective on traditional use of consciousness-altering substances in indigenous cultures.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'trip-alpert',
            name: 'Richard Alpert - Conscious Living',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 400 },
            content: `<div class="panel-text">
                <h3>LSD and the Art of Conscious Living</h3>
                <p class="byline">by Richard Alpert</p>
                <p>Alpert (later Ram Dass) on integrating psychedelic insights into everyday spiritual practice.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'trip-kast',
            name: 'Eric Kast - Dying Patient',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 400 },
            content: `<div class="panel-text">
                <h3>LSD and the Dying Patient</h3>
                <p class="byline">by Eric Kast</p>
                <p>Medical research on using LSD to help terminal patients overcome fear and find peace with mortality.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'trip-hoffer',
            name: 'Abram Hoffer - Alcoholism',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 400 },
            content: `<div class="panel-text">
                <h3>LSD Therapy of Alcoholism</h3>
                <p class="byline">by Abram Hoffer</p>
                <p>Clinical research on psychedelic-assisted treatment for alcohol addiction.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'trip-smith',
            name: 'Huston Smith - Religious Experience',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 400 },
            content: `<div class="panel-text">
                <h3>The Significance of Artificially Induced Religious Experience</h3>
                <p class="byline">by Huston Smith</p>
                <p>Philosopher of religion examines whether chemically induced mystical states have genuine spiritual validity.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'trip-naranjo',
            name: 'Claudio Naranjo - Ibogaine',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 400 },
            content: `<div class="panel-text">
                <h3>Therapeutic Uses of Ibogaine</h3>
                <p class="byline">by Claudio Naranjo</p>
                <p>Research on ibogaine, an African psychedelic with potential therapeutic applications.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'trip-lee',
            name: 'Paul Lee - Myth About Drugs',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 400 },
            content: `<div class="panel-text">
                <h3>The Myth About Psychedelic Drugs</h3>
                <p class="byline">by Paul Lee</p>
                <p>Philosophical critique of misconceptions surrounding psychedelics, using Homer's Odyssey as metaphor.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'trip-leary',
            name: 'Timothy Leary - Molecular Revolution',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 400 },
            content: `<div class="panel-text">
                <h3>The Molecular Revolution</h3>
                <p class="byline">by Timothy Leary</p>
                <p>Leary's vision of psychedelics as catalysts for social and spiritual transformation at the molecular level.</p>
            </div>`,
            size: 'small'
        }
    ],
    '3-11': [
        {
            id: 'plastic-exploding-intro',
            name: 'Plastic Exploding Inevitable',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 520, height: 480 },
            content: `<div class="panel-text">
                <h2>The Plastic Exploding Inevitable</h2>
                <p class="byline">Warhol Factory Underground Newspaper</p>
                <p>A one-shot underground newspaper from the Warhol Factory, featuring essays, poetry, and commentary on experimental cinema, avant-garde theater, and counterculture politics.</p>
                <p><em>Open individual articles below to read each contribution.</em></p>
            </div>`,
            size: 'medium'
        },
        {
            id: 'plastic-tavel',
            name: 'Ronald Tavel - The Silver Scum',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 500, height: 440 },
            content: `<div class="panel-text">
                <h3>The Silver Scum</h3>
                <p class="byline">by Ronald Tavel</p>
                <p>Tavel's essay on underground cinema, analyzing the work of independent filmmakers including Kenneth Anger, Andy Warhol, Stan Brakhage, and Jack Smith.</p>
            </div>`,
            size: 'medium'
        },
        {
            id: 'plastic-mekas',
            name: 'Jonas Mekas - Terror and Desperation',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 500, height: 440 },
            content: `<div class="panel-text">
                <h3>The Terror and Desperation of Chelsea Girls Is a Holy Terror</h3>
                <p class="byline">by Jonas Mekas</p>
                <p>Film critic and avant-garde filmmaker Mekas defends Warhol's controversial "Chelsea Girls" as a groundbreaking work of underground cinema.</p>
            </div>`,
            size: 'medium'
        },
        {
            id: 'plastic-evo-slum',
            name: 'East Village Other - Slum Goddess',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 400 },
            content: `<div class="panel-text">
                <h3>Slum Goddess</h3>
                <p class="byline">from East Village Other</p>
                <p>A feature from the underground newspaper documenting the counterculture scene in New York's Lower East Side.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'plastic-malanga',
            name: 'Gerard Malanga - Hustling for Army',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 500, height: 440 },
            content: `<div class="panel-text">
                <h3>Hustling for Army Health Razor Blades & Bomb Drop Yuk Yuk</h3>
                <p class="byline">by Gerard Malanga</p>
                <p>Warhol's assistant and Factory regular surveys modern American poetry from 1945 onward, discussing the Black Mountain School, San Francisco poets, and the New York School.</p>
            </div>`,
            size: 'medium'
        },
        {
            id: 'plastic-ginsberg',
            name: 'Allen Ginsberg - Political Action',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 400 },
            content: `<div class="panel-text">
                <h3>Allen Ginsberg on Political Action</h3>
                <p class="byline">from East Village Other</p>
                <p>The Beat poet's thoughts on activism, poetry, and the role of art in social change.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'plastic-oberhaus',
            name: 'Patricia Oberhaus - Bobby, Barbie and Ken',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 500, height: 440 },
            content: `<div class="panel-text">
                <h3>Bobby, and Barbie and Ken in the Cat's Pink Mouth</h3>
                <p class="byline">by Patricia Oberhaus</p>
                <p>A surrealist prose piece exploring consumer culture and American identity through iconic toy figures.</p>
            </div>`,
            size: 'medium'
        },
        {
            id: 'plastic-wilcock',
            name: 'John Wilcock - EVO Freakout',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 400 },
            content: `<div class="panel-text">
                <h3>EVO Freakout</h3>
                <p class="byline">by John Wilcock</p>
                <p>A report on the East Village Other's counterculture happenings and the underground press movement.</p>
            </div>`,
            size: 'small'
        },
        {
            id: 'plastic-joint-art',
            name: 'LA Free Press - What Is Joint Art?',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 400 },
            content: `<div class="panel-text">
                <h3>What Is Joint Art?</h3>
                <p class="byline">from LA Free Press</p>
                <p>A manifesto on collaborative artistic creation from the Los Angeles underground press.</p>
            </div>`,
            size: 'small'
        }
    ],
    '3-12': [
        {
            id: 'advertisements-3',
            name: 'Advertisements',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 220 },
            content: `<div class="panel-text small">
                <p><strong>Advertisements.</strong> Loose sheets featuring promotional materials from Paraphernalia, Guild Musical Instruments, Vanguard Records, and other contemporary brands and organizations.</p>
            </div>`,
            size: 'small'
        }
    ],

    // ========================================
    // ISSUE 4: THE MCLUHAN ISSUE
    // ========================================
    '4-1': [
        {
            id: 'box-4',
            name: 'Box',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>Box.</strong> Hinged container (9-1/2 × 12-1/2 × 3/4 inches) with circuit board illustration. Contains sections 2 through 9.</p>
            </div>`,
            size: 'small'
        }
    ],
    '4-2': [
        {
            id: 'medium-massage',
            name: 'Medium Is Massage',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 460, height: 280 },
            content: `<div class="panel-text small">
                <p><strong>The Medium Is the Massage.</strong> Poster-sized mosaic (36 by 24 inches) from McLuhan and Quentin Fiore's work of the same title. A visual exploration of media theory concepts, examining how communication mediums shape human experience and perception.</p>
            </div>`,
            size: 'small'
        }
    ],
    '4-3': [
        {
            id: 'tv-generation',
            name: 'TV Generation',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 560, height: 640 },
            content: `<div class="panel-text">
                <h2>The TV Generation</h2>
                <p>This publication explores countercultural communities emerging in response to mass society, featuring three case studies:</p>
                <h3>USCO/Solux Project:</h3>
                <p>A McLuhan-inspired collective of artists and engineers planned a spiritual commune near Taos, New Mexico, designed around Buckminster Fuller's geodesic domes.</p>
                <h3>Haight-Ashbury Scene:</h3>
                <p>San Francisco Oracle editor Allen Cohen describes how the neighborhood organically developed tribal living—multiple residents sharing Victorian flats, raising children communally.</p>
                <h3>Drop City, Colorado:</h3>
                <p>An anarchistic artist community of 14 people living in geodesic domes built from salvaged materials, embracing the "pleasure principle."</p>
                <p>All three communities rejected mainstream society's structures, seeking authentic human connection through tribe-like living.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '4-4': [
        {
            id: 'cage-diary',
            name: 'Cage Diary',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 520, height: 520 },
            content: `<div class="panel-text">
                <h2>Diary: How to Improve the World (You Will Only Make Matters Worse)</h2>
                <p class="byline">by John Cage</p>
                <p>A conceptual diary presented in an unusual physical format—an accordion-folded single sheet (8-7/8 by 35-1/4 inches).</p>
                <p>The title embodies Cage's characteristic irony and paradox. Drawing on an epigraph from "The Medium Is the Massage," Cage explores the tension between good intentions and unintended consequences.</p>
                <p>The work reflects Cage's broader philosophical interests in chance operations, indeterminacy, and the complex interconnectedness of systems where simple interventions yield complex outcomes.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '4-5': [
        {
            id: 'electronics-music',
            name: 'Electronics of Music',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 560, height: 620 },
            content: `<div class="panel-text">
                <h2>The Electronics of Music</h2>
                <p class="byline">by Faubion Bowers and Daniel Kunin</p>
                <p>This article explores how electronic technology fundamentally transformed musical composition in the mid-20th century.</p>
                <p>Traditional composers faced an impasse—orchestral possibilities were exhausted. Schoenberg developed serial composition, while John Cage liberated composers to use any sound.</p>
                <h3>Key Technologies:</h3>
                <p>• <strong>Musique concrète</strong> (French): Recording and manipulating everyday sounds</p>
                <p>• <strong>Electronic synthesis</strong> (German): Building sounds from sine tones</p>
                <p>• <strong>RCA Sound Synthesizer</strong>: Massive machine at Columbia-Princeton</p>
                <p>• <strong>Computer music</strong>: The future frontier</p>
                <p>A tone's eight elements (pitch, length, loudness, reverberation, harmonics, vibrato, attack, decay) became individually manipulable, enabling entirely new sounds.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '4-6': [
        {
            id: 'electronic-sampler',
            name: 'Electronic Sampler',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 420, height: 480 },
            content: `<div class="audio-panel">
                <div class="audio-body">
                    <section class="audio-artist-section">
                        <div class="artist-header">
                            <div class="album-art-container">
                                <img src="https://ubu.com/aspen/aspen4/images/index4illo1.gif" alt="Vinyl Record" class="audio-album-art">
                                <div class="audio-vinyl-deco"></div>
                            </div>
                            <div class="artist-info">
                                <h2 class="artist-name">Electronic Music Sampler</h2>
                                <p class="album-title"><strong>Phonograph Recording</strong></p>
                            </div>
                        </div>
                        <div class="track-list">
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title"><strong>Side A:</strong> Mario Davidovsky</span>
                                </div>
                            </div>
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title"><strong>Side B:</strong> Gordon Mumma</span>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>`,
            size: 'medium'
        }
    ],
    '4-7': [
        {
            id: 'braille-trail',
            name: 'Braille Trail',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 540, height: 580 },
            content: `<div class="panel-text">
                <h2>The Braille Trail</h2>
                <p class="byline">by Bob Lewis and Alfred Etter</p>
                <p>This document describes an experimental nature trail built in Aspen, Colorado at 10,400 feet elevation. The Roaring Fork Braille Trail was created to enable blind and sighted visitors alike to experience nature through touch, smell, and hearing.</p>
                <h3>Features:</h3>
                <p>• 23 stations with detailed descriptions in both Braille and print</p>
                <p>• Guiding wires for safe navigation</p>
                <p>• Diverse environments: spruce-fir forest, glacial moraine, alpine meadow, bog, and stream edge</p>
                <p>The trail teaches visitors to "sense the variety of nature" through direct tactile experience—feeling tree bark and moss, listening to the Roaring Fork River, smelling balsam aroma.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '4-8': [
        {
            id: 'psycles',
            name: 'Psycles',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 540, height: 580 },
            content: `<div class="panel-text">
                <h2>Psycles</h2>
                <p class="byline">by Danny Lyon, prefaced by Bob Chamberlain</p>
                <p>A photo essay documenting outlaw motorcycle culture in 1960s America, particularly the Chicago Outlaws.</p>
                <p>Lyon argues that published coverage of outlaw bikers has "long ago surpassed the reality it claimed to deal with." The 1947 Hollister incident, immortalized in <em>The Wild One</em>, became the blueprint for public perception.</p>
                <p>Rather than a unified "gang," these riders represent diverse personalities bound by passion for motorcycles. Members held jobs, owned homes, or lived transient lives—defying easy categorization.</p>
                <p>The piece includes taped interviews with club members (Cal, Eddie, Sonny, Cockroach, Kid, Kathy, Johnny), revealing perspectives on freedom, belonging, and societal rejection.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '4-9': [
        {
            id: 'advertisements-4',
            name: 'Advertisements',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>Advertisements Folder.</strong> Magenta folder containing various branded materials and promotional items from contemporary organizations.</p>
            </div>`,
            size: 'small'
        }
    ],

    // ========================================
    // ISSUE 5+6: THE MINIMALISM ISSUE
    // ========================================
    '5-1': [
        {
            id: 'box-5',
            name: 'Box',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>White Two-Piece Box.</strong> Contains sections 2 through 28. Edited and designed by Brian O'Doherty, with art direction by David Dalton and Lynn Letterman.</p>
            </div>`,
            size: 'small'
        }
    ],
    '5-2': [
        {
            id: 'contents-5',
            name: 'Contents',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>Contents.</strong> Editor's descriptions of all items in this double issue. A comprehensive guide to the 28 sections contained within.</p>
            </div>`,
            size: 'small'
        }
    ],
    '5-3': [
        {
            id: 'three-essays',
            name: 'Three Essays',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 540, height: 500 },
            content: `<div class="panel-text">
                <h2>Three Essays</h2>
                <p>Essays on post-modern perspectives by three influential thinkers:</p>
                <p><strong>Roland Barthes</strong> — "The Death of the Author"</p>
                <p><strong>George Kubler</strong> — On the shape of time and visual art history</p>
                <p><strong>Susan Sontag</strong> — "The Aesthetics of Silence"</p>
                <p>These texts formed the theoretical foundation for understanding minimalist and conceptual art movements.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '5-4': [
        {
            id: 'audio-5a',
            name: 'Beckett/Gabo Recording',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 420, height: 400 },
            content: `<div class="audio-panel">
                <div class="audio-body">
                    <section class="audio-artist-section">
                        <div class="artist-header">
                            <div class="artist-info">
                                <h2 class="artist-name">Beckett / Gabo & Pevsner</h2>
                                <p class="album-title"><strong>Phonograph Recording</strong></p>
                            </div>
                        </div>
                        <div class="track-list">
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title"><strong>Side A:</strong> Samuel Beckett</span>
                                </div>
                            </div>
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title"><strong>Side B:</strong> Naum Gabo & Antoine Pevsner</span>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>`,
            size: 'medium'
        }
    ],
    '5-5': [
        {
            id: 'audio-5b',
            name: 'Burroughs/Robbe-Grillet',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 420, height: 400 },
            content: `<div class="audio-panel">
                <div class="audio-body">
                    <section class="audio-artist-section">
                        <div class="artist-header">
                            <div class="artist-info">
                                <h2 class="artist-name">Burroughs / Robbe-Grillet</h2>
                                <p class="album-title"><strong>Phonograph Recording</strong></p>
                            </div>
                        </div>
                        <div class="track-list">
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title"><strong>Side A:</strong> William S. Burroughs</span>
                                </div>
                            </div>
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title"><strong>Side B:</strong> Alain Robbe-Grillet</span>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>`,
            size: 'medium'
        }
    ],
    '5-6': [
        {
            id: 'audio-5c',
            name: 'Feldman/Cage Recording',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 420, height: 400 },
            content: `<div class="audio-panel">
                <div class="audio-body">
                    <section class="audio-artist-section">
                        <div class="artist-header">
                            <div class="artist-info">
                                <h2 class="artist-name">Feldman / Cage</h2>
                                <p class="album-title"><strong>Musical recordings realized by Max Neuhaus</strong></p>
                            </div>
                        </div>
                        <div class="track-list">
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title"><strong>Side A:</strong> Morton Feldman</span>
                                </div>
                            </div>
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title"><strong>Side B:</strong> John Cage</span>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>`,
            size: 'medium'
        }
    ],
    '5-7': [
        {
            id: 'maze-model',
            name: 'Maze Model',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 440, height: 260 },
            content: `<div class="panel-text small">
                <p><strong>Maze Model Parts.</strong> Eight cardboard model components designed by Tony Smith. Cut out and assemble to construct a three-dimensional maze sculpture based on Smith's monumental work.</p>
            </div>`,
            size: 'small'
        }
    ],
    '5-8': [
        {
            id: 'audio-5d',
            name: 'Merce Cunningham',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 420, height: 380 },
            content: `<div class="audio-panel">
                <div class="audio-body">
                    <section class="audio-artist-section">
                        <div class="artist-header">
                            <div class="artist-info">
                                <h2 class="artist-name">Merce Cunningham</h2>
                                <p class="album-title"><strong>Phonograph recording about dance</strong></p>
                            </div>
                        </div>
                    </section>
                </div>
            </div>`,
            size: 'medium'
        }
    ],
    '5-9': [
        {
            id: 'audio-5e',
            name: 'Duchamp/Huelsenbeck',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 420, height: 400 },
            content: `<div class="audio-panel">
                <div class="audio-body">
                    <section class="audio-artist-section">
                        <div class="artist-header">
                            <div class="artist-info">
                                <h2 class="artist-name">Duchamp / Huelsenbeck</h2>
                                <p class="album-title"><strong>Phonograph Recording</strong></p>
                            </div>
                        </div>
                        <div class="track-list">
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title"><strong>Side A:</strong> Marcel Duchamp</span>
                                </div>
                            </div>
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title"><strong>Side B:</strong> Richard Huelsenbeck</span>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>`,
            size: 'medium'
        }
    ],
    '5-10': [
        {
            id: 'russian-desert',
            name: 'Russian Desert',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 520, height: 500 },
            content: `<div class="panel-text">
                <h2>The Russian Desert</h2>
                <p class="byline">by Douglas MacAgy</p>
                <p>An essay on Russian art history examining the suppression of avant-garde movements under Soviet rule.</p>
                <p>MacAgy traces the vibrant Russian avant-garde of the early 20th century—Suprematism, Constructivism, and related movements—and their subsequent erasure from official Soviet culture.</p>
                <p>The essay contextualizes how artists like Malevich and Rodchenko influenced Western minimalism despite being virtually unknown in their own country for decades.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '5-11': [
        {
            id: 'visual-conceptual',
            name: 'Visual/Conceptual Works',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 320 },
            content: `<div class="panel-text small">
                <p><strong>Visual/Conceptual Works.</strong> A collection including:</p>
                <p>• <em>Conditionnement/Repair</em> — Poem by Michael Butor translated by Michael Benedikt</p>
                <p>• <em>Poem, March 1966</em> — Conceptual poetry by Dan Graham</p>
                <p>• <em>Serial Project #1</em> — Sol Lewitt installation description</p>
                <p>• <em>Seven Translucent Tiers</em> — 3D grid study by Mel Bochner</p>
                <p>• <em>Structural Play #3</em> — Performance piece by Brian O'Doherty</p>
            </div>`,
            size: 'small'
        }
    ],
    '5-12': [
        {
            id: 'musical-scores',
            name: 'Musical Scores',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 440, height: 260 },
            content: `<div class="panel-text small">
                <p><strong>Musical Scores.</strong></p>
                <p>• <em>The King of Denmark</em> — Score by Morton Feldman</p>
                <p>• <em>Fontana Mix</em> — Score by John Cage</p>
            </div>`,
            size: 'small'
        }
    ],
    '5-13': [
        {
            id: 'drawings',
            name: 'Drawings',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 220 },
            content: `<div class="panel-text small">
                <p><strong>Drawings for The Maze.</strong> Eight model descriptions by Tony Smith, detailing the components of his sculptural maze work.</p>
            </div>`,
            size: 'small'
        }
    ],
    '5-14': [
        {
            id: 'translation',
            name: 'Translation',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 440, height: 220 },
            content: `<div class="panel-text small">
                <p><strong>Translation of Jealousy.</strong> Translation by Richard Howard of recorded excerpt from Robbe-Grillet's work.</p>
            </div>`,
            size: 'small'
        }
    ],
    '5-15': [
        {
            id: 'film-reel',
            name: 'Film Reel',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 440, height: 260 },
            content: `<div class="panel-text small">
                <p><strong>Four Films by Four Artists.</strong> Super-8 film reel containing four clips by experimental filmmakers. Part of ASPEN's commitment to multimedia publishing.</p>
            </div>`,
            size: 'small'
        }
    ],
    '5-16': [
        {
            id: 'advertisements-5',
            name: 'Advertisements',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>Advertisements Folder.</strong> Various promotional materials from contemporary organizations and brands.</p>
            </div>`,
            size: 'small'
        }
    ],

    // ========================================
    // ISSUE 6A: THE PERFORMANCE ART ISSUE
    // ========================================
    '6-1': [
        {
            id: 'envelope-6',
            name: 'Envelope',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>Envelope.</strong> Mailing envelope designed by Ralph Ortiz. Published Winter 1968-69, edited by Jon Hendricks.</p>
            </div>`,
            size: 'small'
        }
    ],
    '6-2': [
        {
            id: 'peace-object',
            name: 'Peace Object',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>Peace Object.</strong> Collage by Lil Picard. A mixed-media work reflecting the counterculture's antiwar sentiments.</p>
            </div>`,
            size: 'small'
        }
    ],
    '6-3': [
        {
            id: 'sky-change',
            name: 'Sky/Change',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 440, height: 240 },
            content: `<div class="panel-text small">
                <p><strong>Sky/Change.</strong> Notes on projected sky environment by Geoffrey Hendricks. A conceptual piece exploring the sky as an artistic medium and site for intervention.</p>
            </div>`,
            size: 'small'
        }
    ],
    '6-4': [
        {
            id: 'no-event',
            name: 'No',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>No.</strong> Event notes arranged by Kate Millett. Performance instructions for a participatory event.</p>
            </div>`,
            size: 'small'
        }
    ],
    '6-5': [
        {
            id: 'push-pull',
            name: 'Push and Pull',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 500, height: 440 },
            content: `<div class="panel-text">
                <h2>Push and Pull: A Furniture Comedy for Hans Hoffman</h2>
                <p class="byline">by Allan Kaprow</p>
                <p>Performance description for a Happening—one of Kaprow's signature participatory art events. Participants rearrange furniture according to instructions, creating unexpected spatial configurations.</p>
                <p>The piece pays homage to painter Hans Hofmann's "push and pull" theory of pictorial space, translating it into three-dimensional action.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '6-6': [
        {
            id: 'soft-transformations',
            name: 'Soft Transformations',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 500, height: 420 },
            content: `<div class="panel-text">
                <h2>Program Notes for "Soft Transformations"</h2>
                <p>Performance notes featuring Nam June Paik and others. Documents an intermedia event combining video, music, and live performance.</p>
                <p>Paik's pioneering video art challenged conventional boundaries between electronic media and live performance.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '6-7': [
        {
            id: 'diagram-projection',
            name: 'Diagram of Projection',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 440, height: 240 },
            content: `<div class="panel-text small">
                <p><strong>The Diagram of Projection of "White Calligraphy".</strong> Performance notes by Takahiko Iimura. Documents the conceptual framework for a projected visual piece.</p>
            </div>`,
            size: 'small'
        }
    ],
    '6-8': [
        {
            id: 'easthampton-letter',
            name: 'Easthampton Letter',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 500, height: 420 },
            content: `<div class="panel-text">
                <h2>Descriptive Letter of Our Summer in Easthampton</h2>
                <p class="byline">by Ken Jacobs</p>
                <p>A letter describing a film experiment conducted over the summer. Jacobs documents his process and reflections on experimental filmmaking.</p>
                <p>The personal, epistolary format reflects the intimate, process-oriented nature of avant-garde art making in the 1960s.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '6-9': [
        {
            id: 'viking-dada',
            name: 'Viking Dada',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 440, height: 240 },
            content: `<div class="panel-text small">
                <p><strong>Viking Dada.</strong> Collage and memos by Al Hansen. A playful yet serious engagement with Dada traditions, combining visual and textual elements.</p>
            </div>`,
            size: 'small'
        }
    ],
    '6-10': [
        {
            id: 'divisions-rubble',
            name: 'Divisions and Rubble',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 500, height: 420 },
            content: `<div class="panel-text">
                <h2>Divisions and Rubble</h2>
                <p class="byline">by Carolee Schneemann</p>
                <p>Performance notes documenting one of Schneemann's visceral, body-centered works. Her performances challenged conventions of the female body in art.</p>
                <p>The piece explores themes of fragmentation, destruction, and transformation.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '6-11': [
        {
            id: 'heavy-yoga',
            name: 'Heavy Yoga',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 220 },
            content: `<div class="panel-text small">
                <p><strong>Heavy Yoga.</strong> Performance description by Steve Rose. Documents a physical performance exploring bodily limits and meditative practice.</p>
            </div>`,
            size: 'small'
        }
    ],
    '6-12': [
        {
            id: 'destruction-theater',
            name: 'Destruction Theater',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 520, height: 480 },
            content: `<div class="panel-text">
                <h2>Destruction Theater Manifesto</h2>
                <p class="byline">by Ralph Ortiz</p>
                <p>Notes outlining Ortiz's philosophy of destruction as creative act. Drawing on Antonin Artaud's Theater of Cruelty, Ortiz advocated for art that confronted audiences viscerally.</p>
                <p>The manifesto articulates how destruction can be a form of renewal and transformation, challenging bourgeois art conventions.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '6-13': [
        {
            id: 'labyrinths',
            name: 'Labyrinths',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 500, height: 420 },
            content: `<div class="panel-text">
                <h2>Labyrinths and Psychological Stress</h2>
                <p class="byline">by Jean Toche</p>
                <p>Performance notes exploring the labyrinth as both physical structure and psychological metaphor. The piece investigates how spatial disorientation produces emotional and cognitive effects.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '6-14': [
        {
            id: 'deteriorations',
            name: 'Deteriorations',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 220 },
            content: `<div class="panel-text small">
                <p><strong>Deteriorations.</strong> Notes by Bici Hendricks. Documents processes of decay and transformation in materials and concepts.</p>
            </div>`,
            size: 'small'
        }
    ],
    '6-15': [
        {
            id: 'some-notes',
            name: 'Some Notes',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 440, height: 260 },
            content: `<div class="panel-text small">
                <p><strong>Some Notes.</strong> Notes by Jon Hendricks with publication details. Contains editor's reflections and information about the issue's production.</p>
            </div>`,
            size: 'small'
        }
    ],

    // ========================================
    // ISSUE 7: THE BRITISH ISSUE
    // ========================================
    '7-3': [
        {
            id: 'order-form',
            name: 'ASPEN Order Form',
            type: 'text',
            extension: 'txt',
            panelType: 'long-form-panel',
            panelSize: { width: 460, height: 740 },
            panelStyle: { border: '3px dashed #1a1a1a' },
            panelTitle: { left: 'Subscription Order', right: 'FORM 7-A · 1970' },
            content: `<div class="form-panel">
<div class="form-body">

<!-- TITLE BLOCK -->
<div class="form-title-block" style="border-bottom: 3px double #E53935;">
<div class="form-logo-stack">ASPEN<br>SPEN<br>PEN<br>EN<br>N</div>
<div class="form-title">SUBSCRIPTION ORDER</div>
</div>

<!-- SUBSCRIBER ID -->
<div class="form-row">
<div class="form-field flex-3">
<div class="form-field-label">NAME</div>
<input type="text" class="form-fill-input">
</div>
<div class="form-field flex-1">
<div class="form-field-label">DATE</div>
<input type="text" class="form-fill-input">
</div>
</div>

<div class="form-field">
<div class="form-field-label">ADDRESS</div>
<input type="text" class="form-fill-input">
</div>

<div class="form-row">
<div class="form-field flex-2">
<div class="form-field-label">CITY</div>
<input type="text" class="form-fill-input">
</div>
<div class="form-field flex-1">
<div class="form-field-label">STATE</div>
<input type="text" class="form-fill-input">
</div>
<div class="form-field flex-1">
<div class="form-field-label">ZIP</div>
<input type="text" class="form-fill-input">
</div>
</div>

<!-- SUBSCRIBER TYPE -->
<div class="form-intro-box form-border-red form-bg-red">
<div class="form-intro-label form-text-red">I AM A:</div>
<div class="form-checkbox-grid form-accent-red">
<label><input type="checkbox"> New Subscriber</label>
<label><input type="checkbox"> Returning Reader</label>
<label><input type="checkbox"> Artist</label>
<label><input type="checkbox"> Collector</label>
<label><input type="checkbox"> Curious Person</label>
<label><input type="checkbox"> Time Traveler</label>
</div>
</div>

<!-- RATES TABLE -->
<div class="form-section">
<div class="form-section-title">SUBSCRIPTION RATES:</div>
<table class="form-rates-table">
<tr>
<td><input type="radio" name="sub">1 Year (4 Issues)</td>
<td>$12.95</td>
</tr>
<tr>
<td><input type="radio" name="sub">2 Years (8 Issues)</td>
<td>$23.95</td>
</tr>
<tr>
<td style="font-size: 11px; color: #666;">Canadian & Foreign Orders</td>
<td style="font-size: 11px; color: #666;">Add $2.00</td>
</tr>
</table>
</div>

<!-- WARNING LABEL -->
<div class="form-warning-box">
<div class="form-warning-title">⚠ CONTENT WARNING</div>
<p>This magazine contains experimental art, avant-garde music, conceptual ideas, and materials that may permanently alter your perception of reality. No refunds for expanded consciousness.</p>
</div>

<!-- SEND CARD -->
<div class="form-field-label" style="margin-top: 10px;">SEND CARD:</div>
<div class="form-checkbox-grid" style="margin-top: 6px;">
<label><input type="checkbox"> Birthday</label>
<label><input type="checkbox"> Holiday</label>
<label><input type="checkbox"> No Occasion</label>
<label><input type="checkbox"> Apology</label>
</div>

<!-- PAYMENT -->
<div class="form-row" style="align-items: flex-end; margin-top: 16px;">
<div class="form-field flex-2">
<div class="form-field-label">AMOUNT ENCLOSED: $</div>
<input type="text" class="form-fill-input">
</div>
<p style="font-family: 'EB Garamond', serif; font-size: 11px; font-style: italic; color: #666; margin: 0 0 8px 0;">(payable in advance)</p>
</div>

<!-- GIFT SECTION -->
<div class="form-gift-box">
<div class="form-gift-label">☐ THIS IS A GIFT FOR:</div>
<div class="form-field">
<div class="form-field-label">RECIPIENT NAME</div>
<input type="text" class="form-fill-input">
</div>
</div>

<!-- FOOTER -->
<div class="form-footer">
<div class="form-mail-label">MAIL TO:</div>
<div class="form-address">ASPEN Magazine · 333 Sixth Avenue · New York, N.Y. 10014</div>
<div class="form-tagline">Single copies & back issues: $4 each · Issues 2 & 3 still available</div>
</div>

</div>
</div>`,
            size: 'medium'
        }
    ],
    '7-10': [
        {
            id: 'audio-tavener',
            name: 'John Tavener',
            type: 'text',
            extension: 'txt',
            panelType: 'audio-panel',
                                panelSize: { width: 400, height: 520 },
            panelTitle: { left: '♫ Audio Tavener', right: 'SIDE A' },
            content: `<div class="audio-panel">
<div class="audio-body">
<section class="audio-artist-section">
<div class="artist-header">
<div class="album-art-container">
<img src="https://ubu.com/aspen/aspen7/images/audio7Aa.gif" alt="Vinyl Record" class="audio-album-art">
<div class="audio-vinyl-deco"></div>
</div>
<div class="artist-info">
<h2 class="artist-name">John Tavener</h2>
<p class="album-title"><strong>Three Songs for Surrealists</strong></p>
<p class="album-credits">Lyrics by Edward Lucie-Smith<br>For <a href="#" class="lyrics-link" onclick="navigateToItem(9); return false;">lyrics</a>, read item 9</p>
</div>
</div>
<div class="track-list">
<div class="track-item" data-audio-url="https://ubu.com/media/sound/aspen/mp3/tavener1.mp3" data-track-title="For Rene Magritte" data-track-duration="2:09">
<div class="track-info">
<span class="track-title"><strong>For Rene Magritte</strong></span>
<span class="track-subtitle">2:09</span>
</div>
<span class="track-play-icon">▶</span>
</div>
<div class="track-item" data-audio-url="https://ubu.com/media/sound/aspen/mp3/tavener2.mp3" data-track-title="For Max Ernst" data-track-duration="3:27">
<div class="track-info">
<span class="track-title"><strong>For Max Ernst</strong></span>
<span class="track-subtitle">3:27</span>
</div>
<span class="track-play-icon">▶</span>
</div>
<div class="track-item" data-audio-url="https://ubu.com/media/sound/aspen/mp3/tavener3.mp3" data-track-title="For Salvador Dali" data-track-duration="3:08">
<div class="track-info">
<span class="track-title"><strong>For Salvador Dali</strong></span>
<span class="track-subtitle">3:08</span>
</div>
<span class="track-play-icon">▶</span>
</div>
</div>
</section>
</div>
<div class="audio-waveform">
<span></span><span></span><span></span><span></span><span></span>
<span></span><span></span><span></span><span></span><span></span>
</div>
</div>`,
            size: 'medium'
        },
        {
            id: 'audio-logue',
            name: 'Christopher Logue',
            type: 'text',
            extension: 'txt',
            panelType: 'audio-panel',
                                panelSize: { width: 400, height: 400 },
            panelTitle: { left: '♫ Audio Logue', right: 'SIDE B' },
            content: `<div class="audio-panel">
<div class="audio-body">
<section class="audio-artist-section">
<div class="artist-header">
<div class="album-art-container">
<img src="https://ubu.com/aspen/aspen7/images/audio7Aa.gif" alt="Album Art" class="audio-album-art">
<div class="audio-vinyl-deco"></div>
</div>
<div class="artist-info">
<h2 class="artist-name">Christopher Logue</h2>
<p class="album-title">reads <strong>New Numbers</strong></p>
</div>
</div>
<div class="track-list">
<div class="track-item" data-audio-url="https://ubu.com/media/sound/aspen/mp3/logue1.mp3" data-track-title="This is the final statement..." data-track-duration="2:39">
<div class="track-info">
<span class="track-title">"This is the final statement..."</span>
<span class="track-subtitle">2:39</span>
</div>
<span class="track-play-icon">▶</span>
</div>
<div class="track-item" data-audio-url="https://ubu.com/media/sound/aspen/mp3/logue2.mp3" data-track-title="A policeman is walking..." data-track-duration="1:07">
<div class="track-info">
<span class="track-title">"A policeman is walking..."</span>
<span class="track-subtitle">1:07</span>
</div>
<span class="track-play-icon">▶</span>
</div>
<div class="track-item" data-audio-url="https://ubu.com/media/sound/aspen/mp3/logue3.mp3" data-track-title="He was a youth from the suburbs..." data-track-duration="4:56">
<div class="track-info">
<span class="track-title">"He was a youth from the suburbs..."</span>
<span class="track-subtitle">4:56</span>
</div>
<span class="track-play-icon">▶</span>
</div>
</div>
</section>
</div>
<div class="audio-waveform">
<span></span><span></span><span></span><span></span><span></span>
<span></span><span></span><span></span><span></span><span></span>
</div>
</div>`,
            size: 'medium'
        }
    ],
    '8-14': [
        {
            id: 'educational-kits-form',
            name: 'Educational Kits Form',
            type: 'text',
            extension: 'txt',
            panelType: 'long-form-panel',
            panelSize: { width: 700, height: 900 },
            panelStyle: { border: '3px dashed #1a1a1a' },
            panelTitle: { left: 'Subscription form', right: 'FORM 8-A · 1971' },
            content: `<div class="form-panel">
<div class="form-body">

<!-- TITLE BLOCK -->
<div class="form-title-block">
<div class="form-logo-stack">ASPEN<br>SPEN<br>PEN<br>EN<br>N</div>
<div class="form-title">EDUCATIONAL KITS INQUIRY</div>
</div>

<!-- INTRO TEXT -->
<div class="form-warning-box">
<div class="form-warning-title">⚡ WOULD LIKE TO KNOW:</div>
<p>Aspen is developing multi-media kits for schools and colleges. If this is something you or an associate are interested in, please let us know.</p>
</div>

<!-- CHECKBOX OPTIONS -->
<div class="form-checkbox-option">
<label>
<input type="checkbox">
<span>Yes, I am very intrigued by the educational possibilities of multi-media text kits, especially for courses in <input type="text" class="form-fill-input medium"> for <input type="text" class="form-fill-input medium">. Please keep me informed of developments.</span>
</label>
</div>

<div class="form-checkbox-option">
<label>
<input type="checkbox">
<span>Yes, I have some definite ideas for multi-media text kits for courses in <input type="text" class="form-fill-input medium"> for <input type="text" class="form-fill-input medium"> and would like to discuss them with you. Maybe we can do something together.</span>
</label>
</div>

<!-- FORM FIELDS -->
<div class="form-field">
<div class="form-field-label">NAME</div>
<input type="text" class="form-fill-input">
</div>

<div class="form-field">
<div class="form-field-label">POSITION</div>
<input type="text" class="form-fill-input">
</div>

<div class="form-field">
<div class="form-field-label">SCHOOL OR COMPANY</div>
<input type="text" class="form-fill-input">
</div>

<div class="form-field">
<div class="form-field-label">ADDRESS</div>
<input type="text" class="form-fill-input">
</div>

<div class="form-row">
<div class="form-field flex-2">
<div class="form-field-label">CITY</div>
<input type="text" class="form-fill-input">
</div>
<div class="form-field flex-1">
<div class="form-field-label">STATE</div>
<input type="text" class="form-fill-input">
</div>
<div class="form-field flex-1">
<div class="form-field-label">ZIP</div>
<input type="text" class="form-fill-input">
</div>
</div>

<!-- FOOTER -->
<div class="form-footer">
<div class="form-mail-label">✂ MAIL TO:</div>
<div class="form-address">ASPEN Magazine · 333 Sixth Avenue · New York, N.Y. 10014</div>
<div class="form-tagline">The Multi-Media Magazine · Aspen Records · Aspen Film Library</div>
</div>

</div>
</div>`,
            size: 'medium'
        },
        {
            id: 'special-order-form',
            name: 'Special Order Form',
            type: 'text',
            extension: 'txt',
            panelType: 'long-form-panel',
            panelSize: { width: 700, height: 900 },
            panelStyle: { border: '3px dashed #1a1a1a' },
            panelTitle: { left: 'Special Order Form', right: 'FORM 8-B · 1971' },
            content: `<div class="form-panel">
<div class="form-body">

<!-- TITLE BLOCK -->
<div class="form-title-block">
<div class="form-logo-stack">ASPEN<br>SPEN<br>PEN<br>EN<br>N</div>
<div class="form-title">SPECIAL ORDER FORM</div>
</div>



<!-- SUBSCRIPTION OPTIONS -->
<div class="form-section">
<div class="form-section-title">Yes, send an ASPEN subscription at the special money-saving rate:</div>

<div class="form-checkbox-option">
<label>
<input type="checkbox">
<span><strong>1 year</strong> (reg $16.00 at single-copy rates) for only <strong class="form-text-red">$12.95</strong> — you save $2.95</span>
</label>
</div>

<div class="form-checkbox-option">
<label>
<input type="checkbox">
<span><strong>2 years</strong> (reg $32.00 at single-copy rates) for only <strong class="form-text-red">$23.90</strong> — you save $8.10</span>
</label>
</div>
</div>

<!-- SUBSCRIBER ID -->
<div class="form-field">
<div class="form-field-label">YOUR NAME</div>
<input type="text" class="form-fill-input">
</div>

<div class="form-field">
<div class="form-field-label">ADDRESS</div>
<input type="text" class="form-fill-input">
</div>

<div class="form-row">
<div class="form-field flex-2">
<div class="form-field-label">CITY</div>
<input type="text" class="form-fill-input">
</div>
<div class="form-field flex-1">
<div class="form-field-label">STATE</div>
<input type="text" class="form-fill-input">
</div>
<div class="form-field flex-1">
<div class="form-field-label">ZIP</div>
<input type="text" class="form-fill-input">
</div>
</div>

<!-- SUBSCRIPTION TYPE -->
<div class="form-checkbox-grid" style="margin-bottom: 20px;">
<label><input type="checkbox"> NEW SUBSCRIPTION</label>
<label><input type="checkbox"> RENEWAL</label>
</div>

<!-- GIFT SECTION -->
<div class="form-gift-box">
<div class="form-gift-label">★ ASPEN MAKES A WONDERFUL GIFT!</div>
<p>— and you can save even more! Once you subscribe you are entitled to give ASPEN gift subscriptions at only $10.95. Enclose name(s) and address(es) of recipients on back of this form with remittance for each. We will send a handsome gift card in your name to announce your thoughtful gift.</p>
<p>I wish to send <input type="text" class="form-fill-input small"> gift subscriptions.</p>
</div>

<!-- FOOTER -->
<div class="form-footer">
<div class="form-mail-label">✂ MAIL THIS SPECIAL FORM WITH REMITTANCE TO:</div>
<div class="form-address">ASPEN, 333 Sixth Avenue, New York, N.Y. 10014</div>
</div>

</div>
</div>`,
            size: 'medium'
        }
    ],
    // Issue 7 remaining items
    '7-1': [
        {
            id: 'box-7',
            name: 'Box',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>Box.</strong> Hinged container designed by Richard Smith, housing all sections of the British Issue.</p>
            </div>`,
            size: 'small'
        }
    ],
    '7-2': [
        {
            id: 'british-knickers',
            name: 'British Knickers',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 440, height: 240 },
            content: `<div class="panel-text small">
                <p><strong>British Knickers.</strong> A sewing pattern created by fashion designer Ossie Clark. This functional artwork allows readers to create their own British-style undergarments.</p>
            </div>`,
            size: 'small'
        }
    ],
    '7-4': [
        {
            id: 'gay-atomic-coloring',
            name: 'Gay Atomic Coloring Book',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 460, height: 280 },
            content: `<div class="panel-text small">
                <p><strong>The Gay Atomic Coloring Book.</strong> Illustrated work featuring drawings by Eduardo Paolozzi. A playful yet critical engagement with nuclear age imagery and pop culture iconography.</p>
            </div>`,
            size: 'small'
        }
    ],
    '7-5': [
        {
            id: 'five-essays',
            name: 'Five Essays',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 540, height: 540 },
            content: `<div class="panel-text">
                <h2>Five Essays and One Fiction</h2>
                <p>A 24-page book containing critical essays about British culture and a fictional excerpt.</p>
                <h3>Contributors:</h3>
                <p>• <strong>Mario Amaya</strong> — Essay on British arts</p>
                <p>• <strong>Michael Instone</strong> — Cultural criticism</p>
                <p>• <strong>Christopher Finch</strong> — Art commentary</p>
                <p>• <strong>David Robinson</strong> — Cultural analysis</p>
                <p>• <strong>Edward Lucie-Smith</strong> — Art criticism</p>
                <p>• <strong>J.G. Ballard</strong> — Fictional excerpt</p>
            </div>`,
            size: 'medium'
        }
    ],
    '7-6': [
        {
            id: 'souvenir-1',
            name: 'Souvenir No. 1',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>Souvenir No. 1.</strong> Kitsch collectible curated by Peter Blake, celebrating British popular culture and its artifacts.</p>
            </div>`,
            size: 'small'
        }
    ],
    '7-7': [
        {
            id: 'souvenir-2',
            name: 'Souvenir No. 2',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>Souvenir No. 2.</strong> Additional kitsch item curated by Peter Blake, continuing the exploration of British popular culture.</p>
            </div>`,
            size: 'small'
        }
    ],
    '7-8': [
        {
            id: 'lennon-diary',
            name: 'Lennon Diary',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 500, height: 480 },
            content: `<div class="panel-text">
                <h2>The Lennon Diary 1969</h2>
                <p class="byline">by John Lennon</p>
                <p>A facsimile pocket diary written by John Lennon in November 1968, presenting his predictions and reflections for 1969.</p>
                <p>This intimate document offers a glimpse into Lennon's mind during a pivotal period—between the White Album and the Abbey Road sessions, during the intensification of his relationship with Yoko Ono.</p>
                <p>The diary format combines personal musings with artistic observations in Lennon's distinctive voice.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '7-9': [
        {
            id: 'lyrics-7',
            name: 'Lyrics',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 440, height: 260 },
            content: `<div class="panel-text small">
                <p><strong>Lyrics.</strong> Folder containing text from phonograph recordings by Yoko Ono, John Lennon, and John Tavener. Includes lyrics for "Three Songs for Surrealists" and spoken word pieces.</p>
            </div>`,
            size: 'small'
        }
    ],
    '7-11': [
        {
            id: 'audio-7b',
            name: 'Phonograph B',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 420, height: 420 },
            content: `<div class="audio-panel">
                <div class="audio-body">
                    <section class="audio-artist-section">
                        <div class="artist-header">
                            <div class="artist-info">
                                <h2 class="artist-name">Yoko Ono & John Lennon</h2>
                                <p class="album-title"><strong>Phonograph Recording B</strong></p>
                            </div>
                        </div>
                        <div class="track-list">
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title">Musical and spoken-word compositions</span>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>`,
            size: 'medium'
        }
    ],
    '7-12': [
        {
            id: 'europa-bull',
            name: 'Europa & Her Bull',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 440, height: 240 },
            content: `<div class="panel-text small">
                <p><strong>Europa & Her Bull.</strong> Typographical artwork by John Furnival. A visual poem exploring classical mythology through experimental typography.</p>
            </div>`,
            size: 'small'
        }
    ],
    '7-13': [
        {
            id: 'wave-rock',
            name: 'Wave/rock',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 220 },
            content: `<div class="panel-text small">
                <p><strong>Wave/rock.</strong> Concrete poetry by Ian Hamilton Finlay. A minimalist visual poem exploring natural forms through typography.</p>
            </div>`,
            size: 'small'
        }
    ],
    '7-14': [
        {
            id: 'rumpelstiltskin',
            name: 'Rumpelstiltskin',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 460, height: 260 },
            content: `<div class="panel-text small">
                <p><strong>Notes on Rumpelstiltskin.</strong> Illustrated work with drawings by David Hockney. A visual reinterpretation of the classic fairy tale.</p>
            </div>`,
            size: 'small'
        }
    ],

    // ========================================
    // ISSUE 8: THE FLUXUS ISSUE - remaining items
    // ========================================
    '8-1': [
        {
            id: 'folder-8',
            name: 'Folder',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 440, height: 260 },
            content: `<div class="panel-text small">
                <p><strong>Folder.</strong> Editorial wrapper with table of contents and artist biographies. Features cover art by Jo Baer and contains all subsequent sections. Designed by George Maciunas, edited by Dan Graham.</p>
            </div>`,
            size: 'small'
        }
    ],
    '8-2': [
        {
            id: 'three-musics',
            name: 'Three Musics',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 500, height: 440 },
            content: `<div class="panel-text">
                <h2>In Place of a Lecture. Three Musics for Two Voices</h2>
                <p class="byline">by Eleanor Antin and David Antin</p>
                <p>A text collaboration exploring musical performance through language. The Antins create a conceptual piece that blurs boundaries between speech, music, and poetry.</p>
                <p>The work reflects the interdisciplinary spirit of Fluxus, treating ordinary language as musical material.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '8-3': [
        {
            id: 'hot-cold-book',
            name: 'Hot/Cold Book',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 520, height: 460 },
            content: `<div class="panel-text">
                <h2>Hot / Cold Book</h2>
                <p class="byline">by Terry Atkinson and Michael Baldwin</p>
                <p>A conceptual work organizing "terms describing similar and opposite physical properties, and hierarchies among them."</p>
                <p>This piece exemplifies the language-based conceptual art emerging from Art & Language group, investigating how words create systems of meaning and opposition.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '8-4': [
        {
            id: 'philip-glass-score',
            name: 'Philip Glass Score',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 460, height: 280 },
            content: `<div class="panel-text small">
                <p><strong>1 + 1 for One Player and Amplified Table-Top.</strong> Musical composition by Philip Glass presenting a notated score for solo performance with amplified percussion elements. An early example of Glass's minimalist approach.</p>
            </div>`,
            size: 'small'
        }
    ],
    '8-5': [
        {
            id: 'audio-8',
            name: 'Phonograph Recording',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 420, height: 420 },
            content: `<div class="audio-panel">
                <div class="audio-body">
                    <section class="audio-artist-section">
                        <div class="artist-header">
                            <div class="artist-info">
                                <h2 class="artist-name">MacLow / Young</h2>
                                <p class="album-title"><strong>Phonograph Recording</strong></p>
                            </div>
                        </div>
                        <div class="track-list">
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title"><strong>Side A:</strong> Jackson MacLow</span>
                                </div>
                            </div>
                            <div class="track-item">
                                <div class="track-info">
                                    <span class="track-title"><strong>Side B:</strong> La Monte Young</span>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>`,
            size: 'medium'
        }
    ],
    '8-6': [
        {
            id: 'lead-shot-pendulum',
            name: 'Lead Shot / Pendulum Music',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 280 },
            content: `<div class="panel-text small">
                <p><strong>Lead Shot / Pendulum Music.</strong> Richard Serra's sculptural project description on one side, paired with Steve Reich's "Pendulum Music" audio study on the reverse. Two minimalist investigations of gravity and time.</p>
            </div>`,
            size: 'small'
        }
    ],
    '8-7': [
        {
            id: 'la-monte-notes',
            name: 'La Monte Young Notes',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 520, height: 480 },
            content: `<div class="panel-text">
                <h2>Notes on Continuous Periodic Composite Sound Waveform Environment Realizations</h2>
                <p class="byline">by La Monte Young</p>
                <p>Theoretical notes on oscillating drone compositions. Young elaborates his philosophy of sustained tones and harmonic relationships.</p>
                <p>This text accompanies the phonograph recording and provides conceptual grounding for his groundbreaking minimalist sound work.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '8-8': [
        {
            id: 'three-distributions',
            name: 'Three Distributions',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 500, height: 440 },
            content: `<div class="panel-text">
                <h2>Three Distributions</h2>
                <p class="byline">by Yvonne Rainer</p>
                <p>A multifaceted work combining schematic drawings, movement documentation, and photographic selections. Rainer documents and analyzes her choreographic practice.</p>
                <p>The piece reflects Rainer's influential approach to postmodern dance, treating movement as information to be distributed and analyzed.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '8-9': [
        {
            id: 'art-vision-mach',
            name: 'Art & Vision',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 520, height: 460 },
            content: `<div class="panel-text">
                <h2>Art & Vision: Mach Bands</h2>
                <p class="byline">by Jo Baer</p>
                <p>An essay examining "physiological rules of perception" through visual phenomena. Baer investigates how the eye and brain process edges and contrast.</p>
                <p>This theoretical text grounds Baer's minimalist painting practice in perceptual science, demonstrating the intellectual rigor underlying her apparently simple canvases.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '8-10': [
        {
            id: 'young-turtle',
            name: 'Young Turtle Asymmetries',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 280 },
            content: `<div class="panel-text small">
                <p><strong>Introduction to the Young Turtle Asymmetries.</strong> Jackson MacLow's guide to chance-based simultaneous performance poetry with detachable instruction cards. A systematic approach to aleatory composition.</p>
            </div>`,
            size: 'small'
        }
    ],
    '8-11': [
        {
            id: 'ecologic-projects',
            name: 'Ecologic Projects',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 520, height: 460 },
            content: `<div class="panel-text">
                <h2>Ecologic Projects</h2>
                <p class="byline">by Dennis Oppenheim and Robert Morris</p>
                <p>Large-scale environmental works exploring landscape intervention. Both artists document earthwork projects that engage directly with natural terrain.</p>
                <p>These pieces represent the emergence of Land Art, moving sculpture beyond the gallery into the environment itself.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '8-12': [
        {
            id: 'strata',
            name: 'Strata',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 500, height: 420 },
            content: `<div class="panel-text">
                <h2>Strata: A Geophotographic Fiction</h2>
                <p class="byline">by Robert Smithson</p>
                <p>A text-based conceptual work examining geological time and photographic documentation. Smithson layers language and image to explore entropy and deep time.</p>
                <p>This piece anticipates Smithson's later earthworks, particularly his interest in sedimentation and crystalline structures.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '8-13': [
        {
            id: 'parking-lot',
            name: 'Parking Lot',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 460, height: 260 },
            content: `<div class="panel-text small">
                <p><strong>Parking Lot.</strong> Edward Ruscha's photographic series from "Thirtyfour Parking Lots" (1967). Aerial photographs document the geometry and emptiness of Los Angeles parking infrastructure.</p>
            </div>`,
            size: 'small'
        }
    ],

    // ========================================
    // ISSUE 9: THE PSYCHEDELIC ISSUE
    // ========================================
    '9-1': [
        {
            id: 'dream-goeralegan',
            name: 'Dream of Goeralegan',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 460, height: 260 },
            content: `<div class="panel-text small">
                <p><strong>Dream of Goeralegan.</strong> Text and illustration by Don Snyder exploring dreamlike imagery. A visionary piece combining prose and visual art.</p>
            </div>`,
            size: 'small'
        }
    ],
    '9-2': [
        {
            id: 'thunderbolt-pagoda',
            name: 'Thunderbolt Pagoda',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 280 },
            content: `<div class="panel-text small">
                <p><strong>From The Invasion of Thunderbolt Pagoda.</strong> Color photographs by Ira Cohen and Bill Devore documenting psychedelic visual material. These mylar-warped images create hallucinatory portraits.</p>
            </div>`,
            size: 'small'
        }
    ],
    '9-3': [
        {
            id: 'musical-scores-glyphs',
            name: 'Musical Scores and Glyphs',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 460, height: 260 },
            content: `<div class="panel-text small">
                <p><strong>Musical Scores and Glyphs.</strong> Mayan-style drawing by Aymon de Sales accompanied by poetic text. Ancient visual language reimagined for psychedelic consciousness.</p>
            </div>`,
            size: 'small'
        }
    ],
    '9-4': [
        {
            id: 'triptych-9',
            name: 'Triptych',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>Triptych.</strong> A three-panel drawing composition by Dale Wilbourn exploring spiritual and visionary imagery.</p>
            </div>`,
            size: 'small'
        }
    ],
    '9-5': [
        {
            id: 'lumagraphs',
            name: 'Lumagraphs',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 460, height: 260 },
            content: `<div class="panel-text small">
                <p><strong>Lumagraphs.</strong> Perforated gummed stamps featuring color photographs of female nudes by Don Snyder. Collectible erotic art in stamp form.</p>
            </div>`,
            size: 'small'
        }
    ],
    '9-6': [
        {
            id: 'friedman-westerns',
            name: 'Friedman Westerns',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 280 },
            content: `<div class="panel-text small">
                <p><strong>Benno Friedman's Westerns.</strong> Classic Western film frames chemically altered by Benno Friedman for artistic effect. Found footage transformed into psychedelic visions.</p>
            </div>`,
            size: 'small'
        }
    ],
    '9-7': [
        {
            id: 'letter-vali',
            name: 'Letter from Vali',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 460, height: 260 },
            content: `<div class="panel-text small">
                <p><strong>Letter to Diane and Shelley from Vali.</strong> Correspondence with text and drawings by Vali, including photographs by Diane Rochlin. An intimate document from the counterculture.</p>
            </div>`,
            size: 'small'
        }
    ],
    '9-8': [
        {
            id: 'poetry-sheet-9',
            name: 'Poetry Sheet',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 500, height: 440 },
            content: `<div class="panel-text">
                <h2>Poetry Sheet</h2>
                <p>Verse by Gerard Malanga, Paolo Lionni, Nikki Grand, Harvey Cohen, and John Cale.</p>
                <p>The reverse side features photograph transformations. Poetry from the Warhol Factory circle and beyond, exploring consciousness expansion through language.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '9-9': [
        {
            id: 'soul-of-word',
            name: 'Soul of the Word',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 460, height: 260 },
            content: `<div class="panel-text small">
                <p><strong>The Soul of the Word.</strong> Calligraphic designs and text by Marian Zazeela. Visual poetry exploring the mystical dimensions of language and form.</p>
            </div>`,
            size: 'small'
        }
    ],
    '9-10': [
        {
            id: 'dream-music',
            name: 'Dream Music',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 500, height: 460 },
            content: `<div class="panel-text">
                <h2>Dream Music</h2>
                <p class="byline">by La Monte Young</p>
                <p>An essay on oneiric music with a circular musical score by Terry Riley on reverse. Young explores the relationship between sustained sound and dream states.</p>
                <p>This theoretical text complements Young's drone compositions, articulating a philosophy of music as consciousness transformation.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '9-11': [
        {
            id: 'audio-9',
            name: 'Phonograph Recording',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 420, height: 380 },
            content: `<div class="audio-panel">
                <div class="audio-body">
                    <section class="audio-artist-section">
                        <div class="artist-header">
                            <div class="artist-info">
                                <h2 class="artist-name">Spontaneous Sound</h2>
                                <p class="album-title"><strong>Phonograph Recording</strong></p>
                                <p class="album-credits">Improvised psychedelic performances</p>
                            </div>
                        </div>
                    </section>
                </div>
            </div>`,
            size: 'medium'
        }
    ],
    '9-12': [
        {
            id: 'sentential-metaphrastic',
            name: 'Sentential Metaphrastic',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 460, height: 260 },
            content: `<div class="panel-text small">
                <p><strong>Sentential Metaphrastic.</strong> Poem by Lionel Ziprin with photograph by Tom Carroll. Mystical poetry engaging Kabbalistic traditions.</p>
            </div>`,
            size: 'small'
        }
    ],
    '9-13': [
        {
            id: 'printed-folder-9',
            name: 'Printed Folder',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>Printed Folder.</strong> 9-3/8 by 12-5/8 inch folder designed by Hetty MacLise enclosing sections 2–13.</p>
            </div>`,
            size: 'small'
        }
    ],
    '9-14': [
        {
            id: 'subscription-9',
            name: 'Subscription Form',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>Subscription Form.</strong> Perforated advertisement for magazine subscriptions.</p>
            </div>`,
            size: 'small'
        }
    ],

    // ========================================
    // ISSUE 10: THE ASIA ISSUE
    // ========================================
    '10-1': [
        {
            id: 'clearing-autumn',
            name: 'Clearing Autumn Skies',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 520, height: 480 },
            content: `<div class="panel-text">
                <h2>Clearing Autumn Skies Over Mountains and Valleys</h2>
                <p class="byline">Commentary by Allen Atwell</p>
                <p>A painting by Kuo Hsi (1020-1090) paired with analytical commentary. This Song Dynasty masterwork exemplifies Chinese landscape painting traditions.</p>
                <p>Atwell's analysis explores the philosophical and aesthetic principles underlying Chinese brush painting.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '10-2': [
        {
            id: 'thou-art-that',
            name: 'Thou Art That',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 520, height: 480 },
            content: `<div class="panel-text">
                <h2>Thou Art That</h2>
                <p class="byline">by Michael Thomas, photographs by Kenneth Metzner</p>
                <p>An exploration of Hindu philosophy accompanied by photographic documentation of Indian temple sculpture.</p>
                <p>The title references the Vedantic concept "Tat Tvam Asi" (Thou Art That), expressing the identity of individual self with cosmic consciousness.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '10-3': [
        {
            id: 'yama-tanka',
            name: 'Yama Tanka',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 500, height: 440 },
            content: `<div class="panel-text">
                <h2>The Yama Tanka</h2>
                <p class="byline">by Allen Atwell</p>
                <p>An examination of a Tibetan hanging scroll depicting Yama, the Lord of Death. Atwell analyzes the iconography and spiritual significance of this thangka painting.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '10-4': [
        {
            id: 'indian-miniatures',
            name: 'Indian Miniatures',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 500, height: 440 },
            content: `<div class="panel-text">
                <h2>Indian Miniature Paintings</h2>
                <p class="byline">by Allen Atwell</p>
                <p>Written analysis and visual documentation of the Indian miniature painting tradition. Atwell explores the techniques, themes, and cultural context of this refined art form.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '10-5': [
        {
            id: 'first-time-round',
            name: 'First Time Round',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 520, height: 500 },
            content: `<div class="panel-text">
                <h2>First Time Round</h2>
                <p class="byline">by Gary Snyder</p>
                <p>Personal journal entries documenting a Zen meditation retreat experience. Snyder—poet, essayist, and environmental activist—shares intimate reflections on practice.</p>
                <p>The piece reflects Snyder's lifelong engagement with Buddhism and Japanese culture, bridging Eastern spirituality and American letters.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '10-6': [
        {
            id: 'monkeys',
            name: 'Monkeys',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 460, height: 260 },
            content: `<div class="panel-text small">
                <p><strong>Monkeys.</strong> A 16th-century screen painting by Hasegawa Tokaku with accompanying notes. This Japanese masterwork depicts monkeys in a natural setting with characteristic Momoyama period style.</p>
            </div>`,
            size: 'small'
        }
    ],
    '10-7': [
        {
            id: 'waves',
            name: 'Waves',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 280 },
            content: `<div class="panel-text small">
                <p><strong>Waves.</strong> A screen artwork by Ogata Korin (1658-1716) with contextual information from the Metropolitan Museum of Art. Korin's stylized waves exemplify Rinpa school aesthetics.</p>
            </div>`,
            size: 'small'
        }
    ],
    '10-8': [
        {
            id: 'idea-brush',
            name: 'Idea in the Brush',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 500, height: 440 },
            content: `<div class="panel-text">
                <h2>The Idea In the Brush and the Brush In the Idea</h2>
                <p class="byline">by Ching Ying</p>
                <p>Calligraphy examples paired with an essay exploring the philosophy of Chinese brushwork. The interplay between concept and execution in traditional calligraphy.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '10-9': [
        {
            id: 'mountain-village',
            name: 'Mountain Village',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 500, height: 440 },
            content: `<div class="panel-text">
                <h2>A Mountain Village in Clearing Mist</h2>
                <p class="byline">Analysis by Osvald Siren</p>
                <p>A painting by Ying Yu-Chien with scholarly analysis. This atmospheric work demonstrates Chinese landscape painting's mastery of empty space and suggestion.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '10-10': [
        {
            id: 'tagasode',
            name: 'Tagasode',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 280 },
            content: `<div class="panel-text small">
                <p><strong>Tagasode (Whose Sleeves?).</strong> An anonymous 17th-century screen painting with explanatory notes. This traditional Japanese subject depicts kimono draped over a rack, suggesting absent presence.</p>
            </div>`,
            size: 'small'
        }
    ],
    '10-11': [
        {
            id: 'noh-kyogen',
            name: 'Noh and Kyogen',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 480, height: 280 },
            content: `<div class="panel-text small">
                <p><strong>Noh and Kyogen Plays.</strong> An anonymous 17th-century screen artwork with accompanying text. Documents traditional Japanese theatrical forms through visual art.</p>
            </div>`,
            size: 'small'
        }
    ],
    '10-12': [
        {
            id: 'treatise-understanding',
            name: 'Treatise on Understanding',
            type: 'text',
            extension: 'txt',
                                panelSize: { width: 500, height: 460 },
            content: `<div class="panel-text">
                <h2>Treatise on Understanding</h2>
                <p class="byline">Calligraphy by Tung Ch'i-ch'ang</p>
                <p>A philosophical text presented in calligraphic form. Includes instructions for kite-making, blending contemplative philosophy with practical craft.</p>
                <p>Tung Ch'i-ch'ang (1555-1636) was one of the most influential Chinese calligraphers and painting theorists.</p>
            </div>`,
            size: 'medium'
        }
    ],
    '10-14': [
        {
            id: 'order-form-10',
            name: 'Order Form',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>Order Form.</strong> Subscription and ordering information for ASPEN magazine.</p>
            </div>`,
            size: 'small'
        }
    ],
    '10-15': [
        {
            id: 'box-10',
            name: 'Box',
            type: 'text',
            extension: 'txt',
            panelSize: { width: 420, height: 200 },
            content: `<div class="panel-text small">
                <p><strong>Box.</strong> Container designed by Nori Sinoto housing all sections of the Asia Issue.</p>
            </div>`,
            size: 'small'
        }
    ]
};

