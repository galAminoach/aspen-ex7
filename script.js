// Items database with varied sizes and rotations for edgy look
        // Content for each issue
        const issueContents = {
            1: [
                { number: 1, title: 'The Container', subtitle: 'George Lois, Tom Courtos, Ralph Tuzzo', imageUrl: 'https://ubu.com/aspen/aspen1/images/index1illo1.gif', size: 140, aspectRatio: 1.1 },
                { number: 2, title: 'Jazz: A Cool Duel', subtitle: 'Various Contributors', imageUrl: 'https://ubu.com/aspen/aspen1/images/index1illo2.gif', size: 100, aspectRatio: 0.9 },
                { number: 3, title: 'Jazz Recording', subtitle: 'Bill Evans Trio & Others', imageUrl: 'https://ubu.com/aspen/aspen1/images/index1illo3.gif', size: 120, aspectRatio: 1.0 },
                { number: 4, title: 'Cross-Country Skiing', subtitle: 'Denis Higgins & John Henry Auran', imageUrl: 'https://ubu.com/aspen/aspen1/images/index1illo1.gif', size: 90, aspectRatio: 1.2 },
                { number: 5, title: 'Stillwater Ranch', subtitle: 'Peggy Clifford', imageUrl: 'https://ubu.com/aspen/aspen1/images/index1illo2.gif', size: 130, aspectRatio: 0.85 },
                { number: 6, title: 'The White-Tailed<br>Ptarmigan', subtitle: 'Timothy Thomas & Tony Gauba', imageUrl: 'https://ubu.com/aspen/aspen1/images/index1illo3.gif', size: 110, aspectRatio: 1.15 },
                { number: 7, title: 'Design Conference<br>Excerpts', subtitle: 'Various Speakers', imageUrl: 'https://ubu.com/aspen/aspen1/images/index1illo1.gif', size: 150, aspectRatio: 0.95 },
                { number: 8, title: 'Publisher Letter', subtitle: 'Phyllis Johnson', imageUrl: 'https://ubu.com/aspen/aspen1/images/index1illo2.gif', size: 85, aspectRatio: 1.3 },
                { number: 9, title: 'Advertisement<br>Portfolio', subtitle: 'Various Advertisers', imageUrl: 'https://ubu.com/aspen/aspen1/images/index1illo3.gif', size: 95, aspectRatio: 1.0 }
            ],
            2: [
                { number: 1, title: 'The White Box', subtitle: 'Frank Kirk & Tony Angotti', imageUrl: 'https://ubu.com/aspen/aspen2/images/index2illo1.gif', size: 130, aspectRatio: 0.9 },
                { number: 2, title: 'Scriabin: Again<br>and Again', subtitle: 'Faubion Bowers', imageUrl: 'https://ubu.com/aspen/aspen2/images/index2illo2.gif', size: 140, aspectRatio: 1.1 },
                { number: 3, title: 'Works by Alexander<br>Scriabin', subtitle: 'Daniel Kunin', imageUrl: 'https://ubu.com/aspen/aspen2/images/index2illo1.gif', size: 100, aspectRatio: 1.0 },
                { number: 4, title: 'Ski Racing:<br>Edging the Possible', subtitle: 'Martin Luray', imageUrl: 'https://ubu.com/aspen/aspen2/images/index2illo2.gif', size: 120, aspectRatio: 0.85 },
                { number: 5, title: 'The Robert Murrays', subtitle: 'Peggy Clifford', imageUrl: 'https://ubu.com/aspen/aspen2/images/index2illo1.gif', size: 110, aspectRatio: 1.2 },
                { number: 6, title: 'Farewell to<br>a Canyon', subtitle: 'Anonymous', imageUrl: 'https://ubu.com/aspen/aspen2/images/index2illo2.gif', size: 95, aspectRatio: 1.15 },
                { number: 7, title: 'The Young Outs vs.<br>The Establishment', subtitle: 'Various Speakers', imageUrl: 'https://ubu.com/aspen/aspen2/images/index2illo1.gif', size: 150, aspectRatio: 0.9 }
            ],
            3: [
                { number: 1, title: 'Detergent Box<br>Container', subtitle: 'Andy Warhol & David Dalton', imageUrl: 'https://ubu.com/aspen/aspen3/images/index3illo1.gif', size: 160, aspectRatio: 1.25 },
                { number: 2, title: 'Music, Man,<br>That\'s Where It\'s At', subtitle: 'Various Contributors', imageUrl: 'https://ubu.com/aspen/aspen3/images/index3illo2.gif', size: 120, aspectRatio: 0.95 },
                { number: 3, title: 'The View from<br>the Bandstand', subtitle: 'Lou Reed', imageUrl: 'https://ubu.com/aspen/aspen3/images/index3illo3.gif', size: 140, aspectRatio: 1.1 },
                { number: 4, title: 'The View from<br>the Critic\'s Desk', subtitle: 'Robert Shelton', imageUrl: 'https://ubu.com/aspen/aspen3/images/index3illo4.gif', size: 110, aspectRatio: 1.0 },
                { number: 5, title: 'The View from<br>the Dance Floor', subtitle: 'Bob Chamberlain', imageUrl: 'https://ubu.com/aspen/aspen3/images/index3illo5.gif', size: 100, aspectRatio: 1.2 },
                { number: 6, title: 'Peter Walker &<br>John Cale Recording', subtitle: 'Peter Walker & John Cale', imageUrl: 'https://ubu.com/aspen/aspen3/images/index3illo1.gif', size: 130, aspectRatio: 0.9 },
                { number: 7, title: 'Homeward Bound:<br>The Rand House', subtitle: 'Bob Chamberlain', imageUrl: 'https://ubu.com/aspen/aspen3/images/index3illo2.gif', size: 90, aspectRatio: 1.15 },
                { number: 8, title: 'Art Reproductions', subtitle: 'Various Artists', imageUrl: 'https://ubu.com/aspen/aspen3/images/index3illo3.gif', size: 170, aspectRatio: 1.0 },
                { number: 9, title: 'Underground Film<br>Flip Book', subtitle: 'Jack Smith & Andy Warhol', imageUrl: 'https://ubu.com/aspen/aspen3/images/index3illo4.gif', size: 95, aspectRatio: 1.3 },
                { number: 10, title: 'Ten Trip<br>Ticket Book', subtitle: 'Various Speakers', imageUrl: 'https://ubu.com/aspen/aspen3/images/index3illo5.gif', size: 125, aspectRatio: 0.85 },
                { number: 11, title: 'The Plastic Exploding<br>Inevitable', subtitle: 'Warhol Factory', imageUrl: 'https://ubu.com/aspen/aspen3/images/index3illo1.gif', size: 150, aspectRatio: 1.1 },
                { number: 12, title: 'Advertisements', subtitle: 'Various Advertisers', imageUrl: 'https://ubu.com/aspen/aspen3/images/index3illo2.gif', size: 80, aspectRatio: 1.0 },
                { number: 'doc1', title: 'Issue 3<br>Text File', subtitle: '', imageUrl: 'ℹ', size: 85, aspectRatio: 1.0 },
                { number: 'doc2', title: 'Issue 3<br>Recording File', subtitle: '', imageUrl: '♫', size: 85, aspectRatio: 1.0 },
                { number: 'doc3', title: 'Issue 3<br>Video File', subtitle: '', imageUrl: '▶', size: 85, aspectRatio: 1.0 }
            ],
            4: [
                { number: 1, title: 'Box Container', subtitle: 'Quentin Fiore', imageUrl: 'https://ubu.com/aspen/aspen4/images/index4illo1.gif', size: 140, aspectRatio: 0.8 },
                { number: 2, title: 'The Medium Is<br>the Massage', subtitle: 'Marshall McLuhan & Quentin Fiore', imageUrl: 'https://ubu.com/aspen/aspen4/images/index4illo2.gif', size: 170, aspectRatio: 1.2 },
                { number: 3, title: 'The TV Generation', subtitle: 'Various Contributors', imageUrl: 'https://ubu.com/aspen/aspen4/images/index4illo3.gif', size: 120, aspectRatio: 0.95 },
                { number: 4, title: 'Diary', subtitle: 'John Cage', imageUrl: 'https://ubu.com/aspen/aspen4/images/index4illo1.gif', size: 110, aspectRatio: 1.1 },
                { number: 5, title: 'The Electronics<br>of Music', subtitle: 'Faubion Bowers & Daniel Kunin', imageUrl: 'https://ubu.com/aspen/aspen4/images/index4illo2.gif', size: 100, aspectRatio: 0.9 },
                { number: 6, title: 'A Recorded Sampler<br>of Electronic Music', subtitle: 'Mario Davidovsky & Gordon Mumma', imageUrl: 'https://ubu.com/aspen/aspen4/images/index4illo3.gif', size: 130, aspectRatio: 1.0 },
                { number: 7, title: 'The Braille Trail', subtitle: 'Bob Lewis & Alfred Etter', imageUrl: 'https://ubu.com/aspen/aspen4/images/index4illo1.gif', size: 85, aspectRatio: 1.15 },
                { number: 8, title: 'Psycles', subtitle: 'Danny Lyon', imageUrl: 'https://ubu.com/aspen/aspen4/images/index4illo2.gif', size: 150, aspectRatio: 0.85 },
                { number: 9, title: 'Advertisements<br>Folder', subtitle: 'Various Advertisers', imageUrl: 'https://ubu.com/aspen/aspen4/images/index4illo3.gif', size: 95, aspectRatio: 1.25 }
            ],
            5: [
                { number: 1, title: 'White Two-Piece Box', subtitle: 'Brian O\'Doherty, David Dalton, Lynn Letterman', imageUrl: 'https://ubu.com/aspen/aspen5and6/images/index5and6illo1.gif', size: 140, aspectRatio: 1.15 },
                { number: 2, title: 'Contents', subtitle: 'Brian O\'Doherty', imageUrl: 'https://ubu.com/aspen/aspen5and6/images/index5and6illo2.gif', size: 90, aspectRatio: 1.0 },
                { number: 3, title: 'Three Essays', subtitle: 'Barthes, Kubler, Sontag', imageUrl: 'https://ubu.com/aspen/aspen5and6/images/index5and6illo3.gif', size: 170, aspectRatio: 0.95 },
                { number: 4, title: 'Beckett/Gabo &<br>Pevsner Recording', subtitle: 'Samuel Beckett, Naum Gabo, Antoine Pevsner', imageUrl: 'https://ubu.com/aspen/aspen5and6/images/index5and6illo4.gif', size: 120, aspectRatio: 1.1 },
                { number: 5, title: 'Burroughs/Robbe-<br>Grillet Recording', subtitle: 'William S. Burroughs, Alain Robbe-Grillet', imageUrl: 'https://ubu.com/aspen/aspen5and6/images/index5and6illo5.gif', size: 130, aspectRatio: 0.9 },
                { number: 6, title: 'Feldman/Cage<br>Recording', subtitle: 'Morton Feldman, John Cage', imageUrl: 'https://ubu.com/aspen/aspen5and6/images/index5and6illo6.gif', size: 110, aspectRatio: 1.2 },
                { number: 7, title: 'Maze Model Parts', subtitle: 'Tony Smith', imageUrl: 'https://ubu.com/aspen/aspen5and6/images/index5and6illo7.jpg', size: 160, aspectRatio: 1.0 },
                { number: 8, title: 'Merce Cunningham<br>Recording', subtitle: 'Merce Cunningham', imageUrl: 'https://ubu.com/aspen/aspen5and6/images/index5and6illo8.gif', size: 100, aspectRatio: 0.85 },
                { number: 9, title: 'Duchamp and<br>Huelsenbeck Recording', subtitle: 'Marcel Duchamp, Richard Huelsenbeck', imageUrl: 'https://ubu.com/aspen/aspen5and6/images/index5and6illo9.gif', size: 140, aspectRatio: 1.15 },
                { number: 10, title: 'The Russian Desert', subtitle: 'Douglas MacAgy', imageUrl: 'https://ubu.com/aspen/aspen5and6/images/index5and6illo1.gif', size: 95, aspectRatio: 0.95 },
                { number: 11, title: 'Visual/Conceptual<br>Works', subtitle: 'Various Artists', imageUrl: 'https://ubu.com/aspen/aspen5and6/images/index5and6illo2.gif', size: 180, aspectRatio: 1.1 },
                { number: 12, title: 'Musical Scores', subtitle: 'Morton Feldman, John Cage', imageUrl: 'https://ubu.com/aspen/aspen5and6/images/index5and6illo3.gif', size: 85, aspectRatio: 1.3 },
                { number: 13, title: 'Drawings', subtitle: 'Tony Smith', imageUrl: 'https://ubu.com/aspen/aspen5and6/images/index5and6illo4.gif', size: 105, aspectRatio: 0.9 },
                { number: 14, title: 'Translation', subtitle: 'Richard Howard', imageUrl: 'https://ubu.com/aspen/aspen5and6/images/index5and6illo5.gif', size: 90, aspectRatio: 1.0 },
                { number: 15, title: 'Film Reel', subtitle: 'Richter, Moholy-Nagy, Morris, VanDerBeek, Rauschenberg', imageUrl: 'https://ubu.com/aspen/aspen5and6/images/index5and6illo6.gif', size: 150, aspectRatio: 1.2 },
                { number: 16, title: 'Advertisements<br>Folder', subtitle: 'Various', imageUrl: 'https://ubu.com/aspen/aspen5and6/images/index5and6illo7.jpg', size: 80, aspectRatio: 0.85 }
            ],
            6: [
                { number: 1, title: 'Envelope', subtitle: 'Ralph Ortiz', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 120, aspectRatio: 0.75 },
                { number: 2, title: 'Peace Object', subtitle: 'Lil Picard', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 90, aspectRatio: 1.0 },
                { number: 3, title: 'Sky/Change', subtitle: 'Geoffrey Hendricks', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 110, aspectRatio: 1.2 },
                { number: 4, title: 'No', subtitle: 'Kate Millett', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 85, aspectRatio: 0.9 },
                { number: 5, title: 'Push and Pull:<br>A Furniture Comedy', subtitle: 'Allan Kaprow', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 140, aspectRatio: 1.1 },
                { number: 6, title: 'Program Notes<br>for "Soft Transformations"', subtitle: 'Nam June Paik, Charlotte Moorman, Takahiko Iimura, Jud Yalkut', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 160, aspectRatio: 0.85 },
                { number: 7, title: 'The Diagram of<br>Projection', subtitle: 'Takahiko Iimura', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 95, aspectRatio: 1.0 },
                { number: 8, title: 'Summer in<br>Easthampton Letter', subtitle: 'Ken Jacobs', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 105, aspectRatio: 1.15 },
                { number: 9, title: 'Viking Dada', subtitle: 'Al Hansen', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 130, aspectRatio: 0.95 },
                { number: 10, title: 'Divisions and Rubble', subtitle: 'Carolee Schneemann', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 100, aspectRatio: 1.2 },
                { number: 11, title: 'Heavy Yoga', subtitle: 'Steve Rose', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 115, aspectRatio: 0.85 },
                { number: 12, title: 'Destruction Theater<br>Manifesto', subtitle: 'Ralph Ortiz', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 145, aspectRatio: 1.0 },
                { number: 13, title: 'Labyrinths and<br>Psychological Stress', subtitle: 'Jean Toche', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 125, aspectRatio: 1.1 },
                { number: 14, title: 'Deteriorations', subtitle: 'Bici Hendricks', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 90, aspectRatio: 0.9 },
                { number: 15, title: 'Some Notes', subtitle: 'Jon Hendricks', imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif', size: 110, aspectRatio: 1.25 }
            ],
            7: [
                { number: 1, title: 'Box', subtitle: 'Richard Smith & John Kosh', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo1.gif', size: 130, aspectRatio: 1.3 },
                { number: 2, title: 'British Knickers', subtitle: 'Ossie Clark', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo2.gif', size: 100, aspectRatio: 0.95 },
                { number: 3, title: 'Order Form', subtitle: 'Various', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo3.gif', size: 80, aspectRatio: 1.0 },
                { number: 4, title: 'The Gay Atomic<br>Coloring Book', subtitle: 'Eduardo Paolozzi', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo4.gif', size: 160, aspectRatio: 1.2 },
                { number: 5, title: 'Five Essays and<br>One Fiction', subtitle: 'Various Contributors', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo1.gif', size: 140, aspectRatio: 0.9 },
                { number: 6, title: 'Souvenirs 1', subtitle: 'Peter Blake', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo2.gif', size: 110, aspectRatio: 1.1 },
                { number: 7, title: 'Souvenirs 2', subtitle: 'Peter Blake', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo3.gif', size: 95, aspectRatio: 1.15 },
                { number: 8, title: 'The Lennon<br>Diary 1969', subtitle: 'John Lennon', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo4.gif', size: 170, aspectRatio: 1.0 },
                { number: 9, title: 'Lyrics Folder', subtitle: 'Various', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo1.gif', size: 90, aspectRatio: 0.85 },
                { number: 10, title: 'Phonograph<br>Recording 1', subtitle: 'John Tavener & Christopher Logue', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo2.gif', size: 120, aspectRatio: 1.25 },
                { number: 11, title: 'Phonograph<br>Recording 2', subtitle: 'Yoko Ono & John Lennon', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo3.gif', size: 150, aspectRatio: 0.95 },
                { number: 12, title: 'Europa & Her Bull', subtitle: 'John Furnival', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo4.gif', size: 105, aspectRatio: 1.3 },
                { number: 13, title: 'Wave/rock', subtitle: 'Ian Hamilton Finlay', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo1.gif', size: 85, aspectRatio: 1.1 },
                { number: 14, title: 'Notes on<br>Rumpelstiltskin', subtitle: 'David Hockney', imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo2.gif', size: 135, aspectRatio: 0.9 }
            ],
            8: [
                { number: 1, title: 'Folder', subtitle: 'Jo Baer', imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo1.gif', size: 120, aspectRatio: 0.85 },
                { number: 2, title: 'In Place of a Lecture', subtitle: 'Eleanor Antin & David Antin', imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo2.gif', size: 140, aspectRatio: 1.0 },
                { number: 3, title: 'Hot/Cold Book', subtitle: 'Terry Atkinson & Michael Baldwin', imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo1.gif', size: 100, aspectRatio: 1.2 },
                { number: 4, title: 'Musical Score', subtitle: 'Philip Glass', imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo2.gif', size: 110, aspectRatio: 0.9 },
                { number: 5, title: 'Phonograph<br>Recording', subtitle: 'Jackson MacLow & La Monte Young', imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo1.gif', size: 130, aspectRatio: 1.1 },
                { number: 6, title: 'Sculptures/Audio', subtitle: 'Richard Serra & Steve Reich', imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo2.gif', size: 150, aspectRatio: 0.95 },
                { number: 7, title: 'Notes', subtitle: 'La Monte Young', imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo1.gif', size: 85, aspectRatio: 1.15 },
                { number: 8, title: 'Three Distributions', subtitle: 'Yvonne Rainer', imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo2.gif', size: 95, aspectRatio: 1.0 },
                { number: 9, title: 'Art & Vision', subtitle: 'Jo Baer', imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo1.gif', size: 125, aspectRatio: 1.25 },
                { number: 10, title: 'Poetry Instructions', subtitle: 'Jackson MacLow', imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo2.gif', size: 105, aspectRatio: 0.85 },
                { number: 11, title: 'Environmental Works', subtitle: 'Dennis Oppenheim & Robert Morris', imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo1.gif', size: 160, aspectRatio: 1.1 },
                { number: 12, title: 'Narrative Text', subtitle: 'Robert Smithson', imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo2.gif', size: 135, aspectRatio: 0.9 },
                { number: 13, title: 'Photography', subtitle: 'Edward Ruscha', imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo1.gif', size: 145, aspectRatio: 1.2 },
                { number: 14, title: 'Subscription Form', subtitle: 'Mail Order', imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo2.gif', size: 90, aspectRatio: 1.0 }
            ],
            9: [
                { number: 1, title: 'Dream of<br>Goeralegan', subtitle: 'Don Snyder', imageUrl: 'https://ubu.com/aspen/aspen9/images/goeleregan02.gif', size: 200, aspectRatio: 1.25 },
                { number: 2, title: 'From The Invasion of<br>Thunderbolt Pagoda', subtitle: 'Ira Cohen & Bill Devore', imageUrl: 'https://ubu.com/aspen/aspen9/images/invasionTitle.gif', size: 90, aspectRatio: 1.4 },
                { number: 3, title: 'Musical Scores<br>and Glyphs', subtitle: 'Aymon de Sales', imageUrl: 'https://ubu.com/aspen/aspen9/images/musical_small.gif', size: 180, aspectRatio: 0.75 },
                { number: 4, title: 'Triptych', subtitle: 'Dale Wilbourn', imageUrl: 'https://ubu.com/aspen/aspen9/images/triptych1.jpg', size: 125, aspectRatio: 1.35 },
                { number: 5, title: 'Lumagraphs', subtitle: 'Don Snyder', imageUrl: 'https://ubu.com/aspen/aspen9/images/luma01.jpg', size: 85, aspectRatio: 0.85 },
                { number: 6, title: 'Benno<br>Friedman\'s Westerns', subtitle: 'Benno Friedman', imageUrl: 'https://ubu.com/aspen/aspen9/images/benno_01.jpg', size: 70, aspectRatio: 1.15 },
                { number: 7, title: 'Letter to<br>Diane and Shelley', subtitle: 'Vali Myers', imageUrl: 'https://ubu.com/aspen/aspen9/images/vali1.jpg', size: 155, aspectRatio: 0.7 },
                { number: 8, title: 'Poetry Sheet', subtitle: 'Gerard Malanga', imageUrl: 'https://ubu.com/aspen/aspen9/images/poetryMalanga_02.jpg', size: 80, aspectRatio: 1.3 },
                { number: 9, title: 'The Soul of the Word', subtitle: 'Marian Zazeela', imageUrl: 'https://ubu.com/aspen/aspen9/images/soul1.gif', size: 145, aspectRatio: 0.8 },
                { number: 10, title: 'Dream Music', subtitle: 'Terry Riley', imageUrl: 'https://ubu.com/aspen/aspen9/images/riley.gif', size: 100, aspectRatio: 1.2 },
                { number: 11, title: 'Audio: Joyous Lake', subtitle: 'Christopher Tree', imageUrl: 'https://ubu.com/aspen/aspen9/images/audio9a.gif', size: 170, aspectRatio: 0.9 },
                { number: 12, title: 'Sentimental<br>Metaphrastic', subtitle: 'Lionel Ziprin', imageUrl: 'https://ubu.com/aspen/aspen9/images/sentimental1.jpg', size: 105, aspectRatio: 1.1 }
            ],
            10: [
                { number: 1, title: 'Clearing Autumn Skies', subtitle: 'Kuo Hsi & Allen Atwell', imageUrl: 'https://ubu.com/aspen/aspen10/images/box_10.jpg', size: 140, aspectRatio: 0.95 },
                { number: 2, title: 'Thou Art That', subtitle: 'Michael Thomas & Kenneth Metzner', imageUrl: 'https://ubu.com/aspen/aspen10/images/box_10.jpg', size: 110, aspectRatio: 1.1 },
                { number: 3, title: 'The Yama Tanka', subtitle: 'Allen Atwell', imageUrl: 'https://ubu.com/aspen/aspen10/images/box_10.jpg', size: 100, aspectRatio: 0.9 },
                { number: 4, title: 'Indian Miniature<br>Paintings', subtitle: 'Allen Atwell', imageUrl: 'https://ubu.com/aspen/aspen10/images/box_10.jpg', size: 130, aspectRatio: 1.2 },
                { number: 5, title: 'First Time Round', subtitle: 'Gary Snyder', imageUrl: 'https://ubu.com/aspen/aspen10/images/box_10.jpg', size: 150, aspectRatio: 0.85 },
                { number: 6, title: 'Monkeys', subtitle: 'Hasegawa Tokaku', imageUrl: 'https://ubu.com/aspen/aspen10/images/box_10.jpg', size: 120, aspectRatio: 1.0 },
                { number: 7, title: 'Waves', subtitle: 'Ogata Korin', imageUrl: 'https://ubu.com/aspen/aspen10/images/box_10.jpg', size: 95, aspectRatio: 1.15 },
                { number: 8, title: 'The Idea In the<br>Brush', subtitle: 'Ching Ying', imageUrl: 'https://ubu.com/aspen/aspen10/images/box_10.jpg', size: 105, aspectRatio: 1.25 },
                { number: 9, title: 'A Mountain Village<br>in Clearing Mist', subtitle: 'Ying Yu-Chien & Osvald Siren', imageUrl: 'https://ubu.com/aspen/aspen10/images/box_10.jpg', size: 135, aspectRatio: 0.9 },
                { number: 10, title: 'Tagasode<br>(Whose Sleeves?)', subtitle: 'Anonymous', imageUrl: 'https://ubu.com/aspen/aspen10/images/box_10.jpg', size: 115, aspectRatio: 1.1 },
                { number: 11, title: 'Noh and<br>Kyogen Plays', subtitle: 'Anonymous', imageUrl: 'https://ubu.com/aspen/aspen10/images/box_10.jpg', size: 125, aspectRatio: 0.95 },
                { number: 12, title: 'Treatise on<br>Understanding', subtitle: 'Tung Ch\'i-ch\'ang', imageUrl: 'https://ubu.com/aspen/aspen10/images/box_10.jpg', size: 145, aspectRatio: 1.0 }
            ]
        };

        // ASPEN MAGAZINE - All 10 Issues (1965-1971)
        const items = [
            {
                number: 1,
                title: 'Black Box',
                subtitle: 'George Lois',
                imageUrl: 'https://ubu.com/aspen/aspen1/images/index1illo1.gif',
                size: 120,
                aspectRatio: 1.4  // slightly tall box
            },
            {
                number: 2,
                title: 'White Box',
                subtitle: 'Phyllis Johnson',
                imageUrl: 'https://ubu.com/aspen/aspen2/images/index2illo1.gif',
                size: 180,
                aspectRatio: 1.0  // LARGE square box
            },
            {
                number: 3,
                title: 'Pop Art Issue',
                subtitle: 'Andy Warhol',
                imageUrl: 'https://ubu.com/aspen/aspen3/images/index3illo1.gif',
                size: 210,
                aspectRatio: 1.2  // large, slightly wide
            },
            {
                number: 4,
                title: 'McLuhan Issue',
                subtitle: 'Quentin Fiore',
                imageUrl: 'https://ubu.com/aspen/aspen4/images/index4illo1.gif',
                size: 90,
                aspectRatio: 1.15  // small, slightly wide
            },
            {
                number: 5,
                title: 'Minimalism Issue',
                subtitle: 'Brian O\'Doherty',
                imageUrl: 'https://ubu.com/aspen/aspen5and6/images/index5and6illo1.gif',
                size: 110,
                aspectRatio: 0.7  // medium-large, slightly tall
            },
            {
                number: 6,
                title: 'Performance Art Issue',
                subtitle: 'Mario Amaya',
                imageUrl: 'https://ubu.com/aspen/aspen6A/images/index6Aillo1.gif',
                size: 240,
                aspectRatio: 0.9  // LARGE, tall portfolio format
            },
            {
                number: 7,
                title: 'British Issue',
                subtitle: 'Mario Amaya',
                imageUrl: 'https://ubu.com/aspen/aspen7/images/index7illo1.gif',
                size: 200,
                aspectRatio: 0.9  // medium, slightly wide
            },
            {
                number: 8,
                title: 'Fluxus Issue',
                subtitle: 'Dan Graham',
                imageUrl: 'https://ubu.com/aspen/aspen8/images/index8illo1.gif',
                size: 70,
                aspectRatio: 1.6  // small, slightly tall
            },
            {
                number: 9,
                title: 'Psychedelic Issue',
                subtitle: 'Angus MacLise',
                imageUrl: 'https://ubu.com/aspen/aspen9/images/index9illo1.gif',
                size: 220,
                aspectRatio: 0.9  // large, wide format
            },
            {
                number: 10,
                title: 'Japanese Issue',
                subtitle: 'Jon Hendricks',
                imageUrl: 'https://ubu.com/aspen/aspen10/images/box_10.jpg',
                size: 120,
                aspectRatio: 1.95  // medium, slightly tall
            },
            {
                number: 'doc1',
                title: 'About ASPEN',
                // subtitle: 'What it was and how it began',

                subtitle: '',
                imageUrl: 'ℹ',  // info symbol (different style)
                size: 85,
                aspectRatio: 1.0 // square
            },
            {
                number: 'doc2',
                title: 'About The<br>Phonograph<br>Recordings',
                // subtitle: 'What's in the audio exhibits',

                subtitle: '',
                imageUrl: '♫',  // beamed musical notes
                size: 85,
                aspectRatio: 1.0  // square
            },
            {
                number: 'doc3',
                title: 'About The <br>Films',
                // subtitle: 'What\'s in the movie exhibits',

                subtitle: '',
                imageUrl: '▶',  // play button
                size: 85,
                aspectRatio: 1.0  // square
            }
        ];

        // FILES SYSTEM - Files within items (keyed by 'issueNumber-itemNumber')
        const itemFiles = {
            '9-2': [
                {
                    id: 'invasion-1',
                    name: 'Maya wakes to pigeons',
                    type: 'image',
                    extension: 'jpg',
                    url: 'https://ubu.com/aspen/aspen9/images/invasion1.jpg',
                    caption: 'Maya wakes to pigeons in a ghostly light.',
                    size: 'medium'  // small, medium, large
                },
                {
                    id: 'invasion-2',
                    name: 'Lightnings descend',
                    type: 'image',
                    extension: 'jpg',
                    url: 'https://ubu.com/aspen/aspen9/images/invasion2.jpg',
                    caption: 'Lightnings descend in cascades of liquid gold.',
                    size: 'large'
                },
                {
                    id: 'invasion-3',
                    name: 'Palace of light',
                    type: 'image',
                    extension: 'jpg',
                    url: 'https://ubu.com/aspen/aspen9/images/invasion3.jpg',
                    caption: 'The Palace of Light opens its portals.',
                    size: 'small'
                },
                {
                    id: 'invasion-4',
                    name: 'Celestial spheres',
                    type: 'image',
                    extension: 'jpg',
                    url: 'https://ubu.com/aspen/aspen9/images/invasion4.jpg',
                    caption: 'Celestial spheres rotate in sacred geometry.',
                    size: 'medium'
                },
                {
                    id: 'invasion-5',
                    name: 'Metamorphosis begins',
                    type: 'image',
                    extension: 'jpg',
                    url: 'https://ubu.com/aspen/aspen9/images/invasion5.jpg',
                    caption: 'Metamorphosis begins in the eternal moment.',
                    size: 'large'
                },
                {
                    id: 'invasion-6',
                    name: 'Return to source',
                    type: 'image',
                    extension: 'jpg',
                    url: 'https://ubu.com/aspen/aspen9/images/invasion6.jpg',
                    caption: 'Return to source. All beginnings are here.',
                    size: 'medium'
                },
                {
                    id: 'metadata-txt',
                    name: 'Metadata.txt',
                    type: 'text',
                    extension: 'txt',
                    content: `<h1>From The Invasion of Thunderbolt Pagoda</h1>

<h3>Credits</h3>
<p><strong>Photography:</strong> Ira Cohen and Bill Devore<br>
<strong>Year:</strong> 1971<br>
<strong>Issue:</strong> ASPEN 9 - The Psychedelic Issue</p>

<h2>Format</h2>
<p><strong>Six Perforated Postcards</strong><br>
Accordion-folded with captions on reverse</p>

<h2>About This Work</h2>
<p>This series documents the visionary experience of the Invasion of Thunderbolt Pagoda, a meditation on transformation and transcendence captured through psychedelic color photography.</p>

<p>The postcards serve as individual meditations, each revealing a layer of spiritual metamorphosis. The perforations allow viewers to separate and collect individual moments of enlightenment.</p>

<h2>Visual Language</h2>
<p>The color palette shifts through warm oranges, cool blues, and luminous magentas—representing the passage through different states of consciousness.</p>

<p><strong>Editors:</strong> Angus MacLise and Hetty MacLise</p>`,
                    size: 'small'
                },
                {
                    id: 'notes-txt',
                    name: 'Artist Notes.txt',
                    type: 'text',
                    extension: 'txt',
                    content: `<h1>Artist Statement</h1>
<h3>Ira Cohen and Bill DeVore</h3>

<h2>The Vision</h2>
<p>The Invasion of Thunderbolt Pagoda represents a collaborative journey into the visual language of transcendence. Working with psychedelic color film processes, we sought to capture the ineffable experience of spiritual awakening.</p>

<h2>Portal to Consciousness</h2>
<p>Each image is a portal—a gateway into the consciousness-expanding realm where the mundane world dissolves into pure light and geometric harmony. The "Thunderbolt Pagoda" exists both as a physical location and as a metaphorical structure—a mandala of enlightenment.</p>

<h2>The Format as Medium</h2>
<p>The accordion-fold format allows viewers to experience the work both as a singular meditation and as a sequence of revelations. Like the petals of a lotus, each postcard unfolds to reveal new dimensions.</p>

<h2>Technical Process</h2>
<p>The technical process involved extensive work with color saturation, light diffusion, and temporal layering to create images that seem to vibrate with their own inner luminescence.</p>

<h2>Spirit of ASPEN</h2>
<p>This work was created in the spirit of ASPEN Magazine's mission: to be "the first three-dimensional magazine," expanding beyond the flat page into experiential, multi-sensory art.</p>`,
                    size: 'medium'
                }
            ],
            '2-2': [
                {
                    id: 'jazz-1',
                    name: 'Jazz Document',
                    type: 'text',
                    extension: 'txt',
                    content: `<h1>Jazz: A Cool Duel</h1>
<h3>From ASPEN Issue 2</h3>

<h2>About This Contribution</h2>
<p>Issue 2 of ASPEN Magazine featured various jazz-related content, exploring the intersection of music, art, and culture in the mid-1960s.</p>

<h2>The Cool Duel</h2>
<p>This piece represents the innovative spirit of ASPEN's approach to multimedia magazine publishing, combining text, sound, and visual elements in unique ways.</p>

<p><em>Content placeholder - Full original content to be added</em></p>`,
                    size: 'large'
                }
            ],
            '8-14': [
                {
                    id: 'subscription-form',
                    name: 'Subscription Form',
                    type: 'text',
                    extension: 'html',
                    panelSize: { width: 420, height: 580 },
                    panelStyle: { border: '3px dashed #333', background: '#f5f5f0', boxShadow: 'none' },
                    content: `<div class="subscription-form-container" style="font-family: 'Courier New', monospace; max-width: 380px; margin: 0 auto; padding: 15px;">
    <div class="masthead" style="text-align: center; margin-bottom: 30px; border-bottom: 1px dotted #333; padding-bottom: 20px;">
        <div style="font-size: 2.5em; font-weight: bold; letter-spacing: 0.1em;">Aspen</div>
        <div style="font-size: 1.8em; margin-left: 0.5em;">spen</div>
        <div style="font-size: 1.3em; margin-left: 1em;">pen</div>
        <div style="font-size: 1em; margin-left: 1.5em;">en</div>
        <div style="font-size: 0.8em; margin-left: 2em;">n</div>
    </div>

    <div class="form-section" style="margin-bottom: 30px; padding-bottom: 20px; border-bottom: 1px dotted #333;">
        <h3 style="font-size: 0.9em; text-transform: uppercase; letter-spacing: 0.15em; margin-bottom: 15px;">Multimedia Education Kits</h3>
        <div style="margin: 10px 0;">
            <label style="display: flex; align-items: flex-start; gap: 10px; cursor: pointer;">
                <span style="font-size: 1.2em; line-height: 1;">[ ]</span>
                <span style="font-size: 0.85em; line-height: 1.4;">I would like information about the availability of multimedia educational kits on subjects including: <br><input type="text" style="border: none; border-bottom: 1px solid #333; background: transparent; width: 80%; margin-top: 5px; font-family: inherit;" placeholder="_______________"></span>
            </label>
        </div>
        <div style="margin: 10px 0;">
            <label style="display: flex; align-items: flex-start; gap: 10px; cursor: pointer;">
                <span style="font-size: 1.2em; line-height: 1;">[ ]</span>
                <span style="font-size: 0.85em; line-height: 1.4;">I would be interested in receiving a complete catalog of available multimedia materials.</span>
            </label>
        </div>
    </div>

    <div class="form-section" style="margin-bottom: 30px;">
        <h3 style="font-size: 0.9em; text-transform: uppercase; letter-spacing: 0.15em; margin-bottom: 15px;">Subscription Rates</h3>

        <div style="margin: 15px 0;">
            <label style="display: flex; align-items: flex-start; gap: 10px; cursor: pointer;">
                <span style="font-size: 1.2em; line-height: 1;">[ ]</span>
                <span style="font-size: 0.85em; line-height: 1.4;"><strong>One Year (4 issues)</strong> — $14.00<br><span style="font-size: 0.8em; color: #666;">You save $2.00 off single copy price</span></span>
            </label>
        </div>

        <div style="margin: 15px 0;">
            <label style="display: flex; align-items: flex-start; gap: 10px; cursor: pointer;">
                <span style="font-size: 1.2em; line-height: 1;">[ ]</span>
                <span style="font-size: 0.85em; line-height: 1.4;"><strong>Two Years (8 issues)</strong> — $25.00<br><span style="font-size: 0.8em; color: #666;">You save $7.00 off single copy price</span></span>
            </label>
        </div>

        <div style="margin: 20px 0; padding: 15px; background: #e8e8e0; border: 1px solid #ccc;">
            <h4 style="font-size: 0.85em; margin-bottom: 10px; text-transform: uppercase;">Gift Subscription</h4>
            <p style="font-size: 0.8em; line-height: 1.5;">Send ASPEN to a friend at the special gift rate of <strong>$10.95</strong> per year.</p>
            <div style="margin-top: 10px;">
                <div style="font-size: 0.8em;">Gift recipient: <input type="text" style="border: none; border-bottom: 1px solid #333; background: transparent; width: 60%; font-family: inherit;" placeholder="_______________"></div>
            </div>
        </div>
    </div>

    <div class="mailing-info" style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px dotted #333;">
        <p style="font-size: 0.9em; font-weight: bold; margin-bottom: 5px;">Mail to:</p>
        <p style="font-size: 0.85em; line-height: 1.6;">
            ASPEN Magazine<br>
            Box 4249, Grand Central Station<br>
            New York, N.Y. 10017
        </p>
    </div>

    <div class="form-footer" style="margin-top: 25px; padding-top: 15px; border-top: 1px dotted #333; font-size: 0.75em; color: #666; text-align: center;">
        <p>Issue 8 — The Fluxus Issue — Edited by Dan Graham</p>
    </div>
</div>`,
                    size: 'large'
                }
            ]
        };

        let currentItem = null;
        let selectedFolderNumber = null;

        // Initialize desktop
        function initDesktop() {
            const container = document.getElementById('foldersContainer');

            // Clear existing folders to prevent duplicates
            container.innerHTML = '';

            const containerWidth = container.offsetWidth;
            const containerHeight = container.offsetHeight;

            // Calculate responsive scale factor based on viewport width
            // Base scale is for 1920px width
            const baseWidth = 1920;
            const currentWidth = window.innerWidth;
            let scaleFactor = currentWidth / baseWidth;
            
            // Apply scaling limits to prevent folders from being too small or too large
            scaleFactor = Math.max(0.4, Math.min(scaleFactor, 1.2));
            
            // Further adjust for very small screens
            if (currentWidth <= 768) {
                scaleFactor = Math.max(0.5, currentWidth / 1200);
            }
            if (currentWidth <= 480) {
                scaleFactor = Math.max(0.35, currentWidth / 1400);
            }
            
            // Define positions for 10 folders + 3 documents - closer together for more crowding
            const positions = [
                { x: 0.15, y: 0.20 },  // Aspen 1 - upper left
                { x: 0.38, y: 0.14 },  // Aspen 2 - upper center-left
                { x: 0.62, y: 0.18 },  // Aspen 3 - upper right (large/prominent)
                { x: 0.48, y: 0.38 },  // Aspen 4 - center
                { x: 0.20, y: 0.48 },  // Aspen 5+6 - middle left
                { x: 0.75, y: 0.45 },  // Aspen 6A - middle right
                { x: 0.40, y: 0.62 },  // Aspen 7 - lower center-left
                { x: 0.68, y: 0.70 },  // Aspen 8 - lower right
                { x: 0.18, y: 0.76 },  // Aspen 9 - bottom left (LARGE/prominent)
                { x: 0.54, y: 0.84 },  // Aspen 10 - bottom center-right
                { x: 0.86, y: 0.28 },  // About ASPEN - right side
                { x: 0.86, y: 0.52 },  // Audio Exhibits - right middle
                { x: 0.86, y: 0.76 }   // Film Exhibits - right bottom
            ];

            items.forEach((item, i) => {
                const folderItem = document.createElement('div');
                // Add issue-specific hover class for issues 1-10
                const hoverClass = (item.number >= 1 && item.number <= 10) ? `issue-${item.number}-hover` : '';
                folderItem.className = `folder-item clickable ${hoverClass}`.trim();
                folderItem.dataset.number = item.number;
                // Add data-issue attribute for styling (issues 1-10)
                if (item.number >= 1 && item.number <= 10) {
                    folderItem.dataset.issue = item.number;
                }
                folderItem.style.setProperty('--item-index', i);

                // Apply responsive scaling to folder size
                const size = item.size * scaleFactor;
                const aspectRatio = item.aspectRatio;
                const iconWidth = size;
                const iconHeight = size * aspectRatio;

                const pos = positions[i];
                const left = pos.x * containerWidth - iconWidth / 2;
                const top = pos.y * containerHeight - iconHeight / 2;

                folderItem.style.cssText = `
                    left: ${left}px;
                    top: ${top}px;
                    --item-index: ${i};
                `;

                const folderIcon = document.createElement('div');
                folderIcon.className = 'folder-icon';

                // For document files, show as light blue icon with symbol
                if (item.number === 'doc1' || item.number === 'doc2' || item.number === 'doc3') {
                    // Add data attribute for editorial icon styling
                    if (item.imageUrl === 'ℹ') {
                        folderItem.dataset.iconType = 'info';
                    } else if (item.imageUrl === '♫') {
                        folderItem.dataset.iconType = 'audio';
                    } else if (item.imageUrl === '▶') {
                        folderItem.dataset.iconType = 'video';
                    }

                    folderIcon.style.cssText = `
                        width: ${iconWidth}px;
                        height: ${iconHeight}px;
                        // background: none;
                        border:  #000000ff;
                        border-radius: 8px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        box-sizing: border-box;
                        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2), 0 0 20px rgba(168, 216, 234, 0.4);
                        font-size: ${iconWidth * 0.5}px;
                        color: #0055FF;
                    `;

                    folderIcon.textContent = item.imageUrl;
                } else {
                    folderIcon.style.cssText = `
                        width: ${iconWidth}px;
                        height: ${iconHeight}px;
                        background-image: url('${item.imageUrl}');
                        background-color: #666;
                    `;
                    
                    // Add image preloading to ensure it displays
                    const img = new Image();
                    img.onload = () => {
                        folderIcon.style.backgroundImage = `url('${item.imageUrl}')`;
                    };
                    img.onerror = () => {
                        folderIcon.style.backgroundColor = '#999';
                        folderIcon.innerHTML = '<div style="color: white; font-size: 24px; font-weight: bold;">?</div>';
                    };
                    img.src = item.imageUrl;
                }

                const folderLabel = document.createElement('div');
                folderLabel.className = 'folder-label';
                // Position label below the folder accounting for rotation
                folderLabel.style.top = `${iconHeight + 12}px`;
                
                // Calculate responsive font sizes
                const baseFontSize = scaleFactor;

                // For documents, show title below (like issues)
                if (item.number === 'doc1' || item.number === 'doc2' || item.number === 'doc3') {
                    const titleParts = item.title.split('<br>').map(part => `<span>${part}</span>`).join('<br>');
                    folderLabel.innerHTML = `
                        <span class="folder-title" style="font-size: ${0.9 * baseFontSize}rem;">${titleParts}</span>
                    `;
                } else {
                    // Wrap each part between <br> tags in a span to prevent unwanted line breaks
                    const titleParts = item.title.split('<br>').map(part => `<span>${part}</span>`).join('<br>');
                    
                    folderLabel.innerHTML = `
                        <span class="folder-number" style="font-size: ${0.8 * baseFontSize}rem;">ISSUE ${item.number}</span>
                        <span class="folder-title" style="font-size: ${1.0 * baseFontSize}rem;">${titleParts}</span>
                        <span class="folder-subtitle" style="font-size: ${0.8 * baseFontSize}rem;">${item.subtitle}</span>
                    `;
                }

                folderItem.appendChild(folderIcon);
                folderItem.appendChild(folderLabel);

                // Click handlers
                folderItem.addEventListener('click', (e) => {
                    e.stopPropagation();
                    selectFolder(item.number);
                });

                folderItem.addEventListener('dblclick', (e) => {
                    e.stopPropagation();
                    openItem(item.number);
                });

                // Drag functionality
                let isDragging = false;
                let startX, startY, startLeft, startTop;

                folderItem.addEventListener('mousedown', (e) => {
                    if (e.target.classList.contains('folder-label') || 
                        e.target.classList.contains('folder-number') || 
                        e.target.classList.contains('folder-title') || 
                        e.target.classList.contains('folder-subtitle')) {
                        return;
                    }
                    
                    isDragging = true;
                    folderItem.classList.add('dragging');
                    startX = e.clientX;
                    startY = e.clientY;
                    startLeft = folderItem.offsetLeft;
                    startTop = folderItem.offsetTop;
                    e.preventDefault();
                });

                document.addEventListener('mousemove', (e) => {
                    if (!isDragging) return;
                    
                    const dx = e.clientX - startX;
                    const dy = e.clientY - startY;
                    folderItem.style.left = (startLeft + dx) + 'px';
                    folderItem.style.top = (startTop + dy) + 'px';
                });

                document.addEventListener('mouseup', () => {
                    if (isDragging) {
                        isDragging = false;
                        folderItem.classList.remove('dragging');
                    }
                });

                container.appendChild(folderItem);
            });
        }

        // Select folder
        function selectFolder(folderNumber) {
            document.querySelectorAll('.folder-item').forEach(item => {
                item.classList.remove('selected');
            });

            if (folderNumber !== null) {
                const folderItem = document.querySelector(`.folder-item[data-number="${folderNumber}"]`);
                if (folderItem) {
                    folderItem.classList.add('selected');
                    selectedFolderNumber = folderNumber;
                }
            } else {
                selectedFolderNumber = null;
            }
        }

        // Desktop click handler to deselect folders
        const desktop = document.querySelector('.desktop');
        const foldersContainer = document.getElementById('foldersContainer');
        
        desktop.addEventListener('click', (e) => {
            // Only deselect if clicking on desktop background, not on a folder
            if (e.target === desktop || e.target === foldersContainer) {
                selectFolder(null);
            }
        });

        foldersContainer.addEventListener('click', (e) => {
            // Stop propagation for folder clicks
            if (e.target.closest('.folder-item')) {
                e.stopPropagation();
            }
        });

        // Close dropdown when clicking on blue background
        document.addEventListener('click', (e) => {
            const issuePane = document.getElementById('issuePane');
            const viewButton = document.querySelector('.view-mode-button');
            const dropdown = document.querySelector('.view-options');
            
            // Close dropdown if clicking outside it
            if (dropdown && !dropdown.contains(e.target) && !viewButton.contains(e.target)) {
                dropdown.remove();
            }

            // Close pane if clicking on pane background (not on content)
            if (issuePane && issuePane.classList.contains('active')) {
                if (e.target === issuePane.querySelector('.pane-background')) {
                    closeIssuePane();
                }
            }
        });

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

<h2>The Format</h2>
<p>Flexidiscs were thin, flexible vinyl records that could fit into a magazine box without taking up much space. ASPEN used 8-inch flexidiscs as the primary format, though some issues also included standard 7-inch records. The format allowed for experimental recording and was perfect for the magazine's avant-garde aesthetic.</p>

<h2>The Recordings</h2>
<p>ASPEN published 13 flexidiscs featuring 24 different artists. All recordings were created specifically for ASPEN, except for two: a jazz performance by the Bill Evans Trio and a reading by William S. Burroughs. The collection included:</p>

<h3>Experimental Music</h3>
<p>John Cage: "Fontana Mix - Feed" (November 6, 1967) • Morton Feldman: "The King of Denmark" • La Monte Young: Multiple experimental compositions • Philip Glass: Minimalist compositions • John Tavener: "Three Songs for Surrealists" • Jackson MacLow: Chance-based compositions</p>

<h3>Jazz and Popular Music</h3>
<p>Bill Evans Trio: Live jazz performance • John Cale (Velvet Underground): Guitar flexidisc with locked-groove experimental piece • Jazz performances from the Aspen Jazz Party</p>

<h3>Spoken Word and Literature</h3>
<p>William S. Burroughs: Readings • Christopher Logue: Poetry readings • Various experimental poets and performers</p>

<h3>Electronic and Avant-Garde</h3>
<p>La Monte Young: Pure electronic experimentation • Fluxus artists: Chance operations and sonic exploration • Experimental sound and performance pieces</p>

<h3>Psychedelic and Contemporary</h3>
<p>Yoko Ono: Previously unreleased songs (Issue 7) • John Lennon: Contributions (Issue 7) • Spontaneous Sound: Improvised psychedelic recordings (Issue 9) • Musical scores and experimental pieces by various artists</p>

<h2>The Listening Experience</h2>
<p>Each recording was carefully integrated with the visual and textual content of its issue. Some came with printed scores and instructions for listening. Others were meant to be experienced as standalone sonic events. The recordings transformed ASPEN from a visual publication into a truly multimedia experience.</p>

<h2>The Artists</h2>
<p>The roster of artists who created recordings for ASPEN reads like a who's who of avant-garde and experimental music: John Cage, one of the century's most influential composers; La Monte Young, a pioneering minimalist; Morton Feldman, the serialist master; and many others who were pushing the boundaries of what music and sound could be.</p>

<h2>Historical Significance</h2>
<p>ASPEN's phonograph recordings are historically important documents of 1960s experimental music and performance art. Many recordings were never released commercially and exist only in ASPEN issues. The collection represents a crucial moment in the history of sound art, when artists were discovering new ways to integrate audio into the broader art world.</p>

<h2>Where They Are Now</h2>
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
                    panel.className = 'file-panel';
                    panel.id = `panel-${docId}-${index}`;
                    panel.dataset.groupId = docId;

                    // Small size for text panels from desktop with scroll
                    const sizes = [
                        { w: 600, h: 450 },
                        { w: 620, h: 480 },
                        { w: 480, h: 420 },
                        { w: 700, h: 460 },
                    ];
                    const size = sizes[Math.floor(Math.random() * sizes.length)];
                    panel.style.width = size.w + 'px';
                    panel.style.maxHeight = size.h + 'px';

                    // Center on screen
                    const centerX = (window.innerWidth - size.w) / 2;
                    const centerY = (window.innerHeight - size.h) / 2;
                    panel.style.left = centerX + 'px';
                    panel.style.top = centerY + 'px';
                    panel.style.zIndex = 10000 + index;
                    panel.style.overflow = 'auto';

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
                                <button class="panel-control-btn minimize" title="Minimize"></button>
                                <button class="panel-control-btn maximize" title="Fullscreen"></button>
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
                        <div class="resize-handle corner"></div>
                    `;
                    
                    container.appendChild(panel);
                    
                    const closeBtn = panel.querySelector('.panel-control-btn.close');
                    const maxBtn = panel.querySelector('.panel-control-btn.maximize');
                    
                    closeBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        closeFilePanel(panel.id);
                    });
                    
                    maxBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        togglePanelFullscreen(panel.id);
                    });
                    
                    makeElementDraggable(panel);
                }, index * 100);
            });
        }

        // Open issue pane
        let currentIssueItems = [];
        let currentIssueNumber = null;

        // ISSUE THEMES - Complete visual identity for each issue
        const issueThemes = {
            1: { // Black Box - Bold monochrome with blue accent
                name: 'Black Box',
                primaryColor: '#FFFFFF',
                secondaryColor: '#000000',
                accentColor: '#126DFF',
                backgroundColor: '#000000',
                statusBarBg: 'rgba(0, 0, 0, 0.95)',
                hoverGlow: 'rgba(255, 255, 255, 0.9)',
                selectedGlow: 'rgba(18, 109, 255, 1)',
                particleColors: ['rgba(255, 255, 255, 0.08)', 'rgba(18, 109, 255, 0.1)', 'rgba(255, 255, 255, 0.06)'],
                animationSpeed: 'slow',
                animationStyle: 'sharp'
            },
            2: { // White Box - Paper whites, warm gray, faint graphite
                name: 'White Box',
                primaryColor: '#4A4A4A',
                secondaryColor: '#FAFAF8',
                accentColor: '#B8B8B0',
                backgroundColor: '#FAFAF8',
                statusBarBg: 'rgba(250, 250, 248, 0.95)',
                hoverGlow: 'rgba(74, 74, 74, 0.15)',
                selectedGlow: 'rgba(184, 184, 176, 0.4)',
                particleColors: ['rgba(184, 184, 176, 0.06)', 'rgba(74, 74, 74, 0.04)', 'rgba(200, 200, 196, 0.05)'],
                animationSpeed: 'gentle',
                animationStyle: 'soft'
            },
            3: { // Pop Art - Saturated CMYK, loud retail colors
                name: 'Pop Art',
                primaryColor: '#FF006E',
                secondaryColor: '#00D9FF',
                accentColor: '#FFED00',
                backgroundColor: '#FF1493',
                statusBarBg: 'rgba(255, 20, 147, 0.95)',
                hoverGlow: 'rgba(255, 0, 110, 0.9)',
                selectedGlow: 'rgba(255, 237, 0, 0.9)',
                particleColors: ['rgba(0, 217, 255, 0.2)', 'rgba(255, 0, 110, 0.2)', 'rgba(255, 237, 0, 0.18)'],
                animationSpeed: 'fast',
                animationStyle: 'pop'
            },
            4: { // McLuhan - White/black + signal accents (cobalt, yellow, phosphor green)
                name: 'McLuhan',
                primaryColor: '#00FF41',
                secondaryColor: '#0047AB',
                accentColor: '#FFED00',
                backgroundColor: '#FFFFFF',
                statusBarBg: 'rgba(255, 255, 255, 0.95)',
                hoverGlow: 'rgba(0, 255, 65, 0.7)',
                selectedGlow: 'rgba(0, 71, 171, 0.8)',
                particleColors: ['rgba(0, 255, 65, 0.12)', 'rgba(0, 71, 171, 0.1)', 'rgba(255, 237, 0, 0.1)'],
                animationSpeed: 'glitchy',
                animationStyle: 'digital'
            },
            5: { // Minimalism - Pure white + hairline black + neutral grays
                name: 'Minimalism',
                primaryColor: '#000000',
                secondaryColor: '#A8A8A8',
                accentColor: '#FFFFFF',
                backgroundColor: '#FFFFFF',
                statusBarBg: 'rgba(255, 255, 255, 0.95)',
                hoverGlow: 'rgba(0, 0, 0, 0.15)',
                selectedGlow: 'rgba(168, 168, 168, 0.3)',
                particleColors: ['rgba(0, 0, 0, 0.03)', 'rgba(168, 168, 168, 0.04)', 'rgba(230, 230, 230, 0.05)'],
                animationSpeed: 'precise',
                animationStyle: 'geometric'
            },
            6: { // Performance - Off-white, kraft, stamps (red/blue), photocopy gray
                name: 'Performance Art',
                primaryColor: '#D93025',
                secondaryColor: '#4285F4',
                accentColor: '#665544',
                backgroundColor: '#F5F2E8',
                statusBarBg: 'rgba(245, 242, 232, 0.95)',
                hoverGlow: 'rgba(217, 48, 37, 0.6)',
                selectedGlow: 'rgba(66, 133, 244, 0.7)',
                particleColors: ['rgba(217, 48, 37, 0.1)', 'rgba(66, 133, 244, 0.08)', 'rgba(102, 85, 68, 0.06)'],
                animationSpeed: 'dramatic',
                animationStyle: 'theatrical'
            },
            7: { // British - Mod brights + muted print-era tones
                name: 'British',
                primaryColor: '#E6332A',
                secondaryColor: '#0072CE',
                accentColor: '#FFD300',
                backgroundColor: '#F0EDE5',
                statusBarBg: 'rgba(240, 237, 229, 0.95)',
                hoverGlow: 'rgba(230, 51, 42, 0.5)',
                selectedGlow: 'rgba(0, 114, 206, 0.6)',
                particleColors: ['rgba(230, 51, 42, 0.08)', 'rgba(0, 114, 206, 0.1)', 'rgba(255, 211, 0, 0.08)'],
                animationSpeed: 'refined',
                animationStyle: 'elegant'
            },
            8: { // Fluxus - Manila tan, black ink, rubber-stamp red/blue
                name: 'Fluxus',
                primaryColor: '#000000',
                secondaryColor: '#D93025',
                accentColor: '#4285F4',
                backgroundColor: '#E8D5B7',
                statusBarBg: 'rgba(232, 213, 183, 0.95)',
                hoverGlow: 'rgba(0, 0, 0, 0.5)',
                selectedGlow: 'rgba(217, 48, 37, 0.7)',
                particleColors: ['rgba(0, 0, 0, 0.12)', 'rgba(217, 48, 37, 0.15)', 'rgba(66, 133, 244, 0.12)'],
                animationSpeed: 'chaotic',
                animationStyle: 'playful'
            },
            9: { // Psychedelic - SOLID BLUE background (ORIGINAL)
                name: 'Psychedelic',
                primaryColor: '#00FF00',
                secondaryColor: '#FF00FF',
                accentColor: '#00FFFF',
                backgroundColor: '#0066FF',
                statusBarBg: 'rgba(0, 102, 255, 0.95)',
                hoverGlow: 'rgba(0, 255, 0, 0.8)',
                selectedGlow: 'rgba(0, 255, 255, 0.8)',
                particleColors: ['rgba(0, 255, 0, 0.25)', 'rgba(0, 255, 255, 0.2)', 'rgba(255, 0, 255, 0.25)', 'rgba(255, 100, 0, 0.2)'],
                animationSpeed: 'psychedelic',
                animationStyle: 'fluid'
            },
            10: { // Japanese - Paper beige, ink black, muted indigo, vermilion seal
                name: 'Japanese',
                primaryColor: '#1A1A1A',
                secondaryColor: '#CC3333',
                accentColor: '#4A5568',
                backgroundColor: '#E8DCC8',
                statusBarBg: 'rgba(232, 220, 200, 0.95)',
                hoverGlow: 'rgba(204, 51, 51, 0.5)',
                selectedGlow: 'rgba(74, 85, 104, 0.6)',
                particleColors: ['rgba(26, 26, 26, 0.08)', 'rgba(204, 51, 51, 0.12)', 'rgba(74, 85, 104, 0.08)'],
                animationSpeed: 'zen',
                animationStyle: 'balanced'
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
                2: { // White Box - Dark text on white/cream
                    border: 'rgba(51, 51, 51, 0.95)',
                    glow1: 'rgba(100, 100, 255, 0.7)',
                    glow2: 'rgba(224, 224, 255, 0.5)',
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
                body.style.transition = 'background 0.5s ease';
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

        function openIssuePane(issueNumber) {
            currentIssueNumber = issueNumber;
            applyIssueTheme(issueNumber);
            const pane = document.getElementById('issuePane');
            const paneTitle = document.getElementById('paneTitle');
            const paneContent = document.getElementById('paneContent');

            const issue = items.find(i => i.number === issueNumber);
            if (!issue) return;

            paneTitle.textContent = `ISSUE ${issueNumber} — ${issue.title.toUpperCase()}`;
            
            // Clear previous content
            paneContent.innerHTML = '<div class="pane-folders-container mode-icons" id="paneFoldersContainer"></div>';
            
            // Show pane first
            pane.classList.add('active');
            
            // Wait for pane to render, then populate
            setTimeout(() => {
                const content = issueContents[issueNumber] || [];
                currentIssueItems = content; // Store for view mode switching
                const container = document.getElementById('paneFoldersContainer');
                const containerWidth = container.offsetWidth;
                const containerHeight = container.offsetHeight;
                
                // Calculate responsive scale factor (same as desktop)
                const baseWidth = 1920;
                const currentWidth = window.innerWidth;
                let scaleFactor = currentWidth / baseWidth;
                scaleFactor = Math.max(0.4, Math.min(scaleFactor, 1.2));
                
                if (currentWidth <= 768) {
                    scaleFactor = Math.max(0.5, currentWidth / 1200);
                }
                if (currentWidth <= 480) {
                    scaleFactor = Math.max(0.35, currentWidth / 1400);
                }
                
                // Generate positions for content folders - MESSY BUT ORGANIZED LAYOUT
                // Similar to desktop: grid-based with controlled randomness
                const numItems = content.length;

                // Create a flexible grid based on number of items
                const cols = Math.ceil(Math.sqrt(numItems * 1.5));
                const rows = Math.ceil(numItems / cols);
                const cellWidth = containerWidth / cols;
                const cellHeight = containerHeight / rows;

                // Shuffle items for variety
                const shuffledIndices = Array.from({length: numItems}, (_, i) => i);
                for (let i = shuffledIndices.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [shuffledIndices[i], shuffledIndices[j]] = [shuffledIndices[j], shuffledIndices[i]];
                }

                content.forEach((item, i) => {
                    const folderItem = document.createElement('div');
                    folderItem.className = `folder-item clickable issue-${issueNumber}-hover`;
                    folderItem.dataset.number = item.number;
                    folderItem.dataset.issue = issueNumber;  // Add data-issue for consistent styling
                    folderItem.dataset.index = i;
                    folderItem.dataset.imageUrl = item.imageUrl;  // Store URL in data attribute

                    // Apply responsive scaling to folder size (same as desktop)
                    const baseSize = item.size || 100;
                    const size = baseSize * scaleFactor;
                    const aspectRatio = item.aspectRatio || 1;
                    const iconWidth = size;
                    const iconHeight = size * aspectRatio;

                    // Semi-random positioning within grid cells
                    const gridIndex = shuffledIndices[i];
                    const gridCol = gridIndex % cols;
                    const gridRow = Math.floor(gridIndex / cols);

                    // Center position of this grid cell
                    const cellCenterX = (gridCol + 0.5) * cellWidth;
                    const cellCenterY = (gridRow + 0.5) * cellHeight;

                    // Add randomness within the cell with varying scatter
                    // Some items scatter more than others for organic feel
                    const scatterFactor = 0.4 + Math.random() * 0.4; // Range: 0.4 to 0.8
                    const randomOffsetX = (Math.random() - 0.5) * cellWidth * scatterFactor;
                    const randomOffsetY = (Math.random() - 0.5) * cellHeight * scatterFactor;

                    // Calculate final position, centered on the icon
                    let left = cellCenterX + randomOffsetX - iconWidth / 2;
                    let top = cellCenterY + randomOffsetY - iconHeight / 2;

                    // Keep within bounds with padding
                    const padding = 20;
                    left = Math.max(padding, Math.min(containerWidth - iconWidth - padding, left));
                    top = Math.max(padding, Math.min(containerHeight - iconHeight - padding, top));

                    folderItem.style.cssText = `
                        left: ${left}px;
                        top: ${top}px;
                    `;
                    folderItem.dataset.originalLeft = left;
                    folderItem.dataset.originalTop = top;

                    const folderIcon = document.createElement('div');
                    folderIcon.className = 'folder-icon';

                    // For document files, show as mint icon with symbol
                    if (item.number === 'doc1' || item.number === 'doc2' || item.number === 'doc3') {
                        // Add data attribute for editorial icon styling
                        if (item.imageUrl === 'ℹ') {
                            folderItem.dataset.iconType = 'info';
                        } else if (item.imageUrl === '♫') {
                            folderItem.dataset.iconType = 'audio';
                        } else if (item.imageUrl === '▶') {
                            folderItem.dataset.iconType = 'video';
                        }

                        folderIcon.style.cssText = `
                            width: ${iconWidth}px;
                            height: ${iconHeight}px;
                            background: #00FFAA;
                            border: none;
                            border-radius: 8px;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            box-sizing: border-box;
                            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3), 0 0 20px rgba(0, 255, 170, 0.4);
                            font-size: ${iconWidth * 0.5}px;
                            color: #0055FF;
                        `;

                        folderIcon.textContent = item.imageUrl;
                    } else {
                        folderIcon.style.cssText = `
                            width: ${iconWidth}px;
                            height: ${iconHeight}px;
                            background-image: url('${item.imageUrl}');
                            background-color: #666;
                        `;

                        // Add image preloading
                        const img = new Image();
                        img.onload = () => {
                            folderIcon.style.backgroundImage = `url('${item.imageUrl}')`;
                        };
                        img.onerror = () => {
                            folderIcon.style.backgroundColor = '#999';
                            folderIcon.innerHTML = '<div style="color: white; font-size: 24px; font-weight: bold;">?</div>';
                        };
                        img.src = item.imageUrl;
                    }

                    const folderLabel = document.createElement('div');
                    folderLabel.className = 'folder-label';
                    folderLabel.style.top = `${iconHeight + 12}px`;

                    // Calculate responsive font sizes (same as desktop)
                    const baseFontSize = scaleFactor;

                    // For documents, show title below (like issues)
                    if (item.number === 'doc1' || item.number === 'doc2' || item.number === 'doc3') {
                        const titleParts = item.title.split('<br>').map(part => `<span>${part}</span>`).join('<br>');
                        folderLabel.innerHTML = `
                            <span class="folder-title" style="font-size: ${0.8 * baseFontSize}rem;">${titleParts}</span>
                        `;
                    } else {
                        // Wrap each part between <br> tags in a span to prevent unwanted line breaks
                        const titleParts = item.title.split('<br>').map(part => `<span>${part}</span>`).join('<br>');

                        folderLabel.innerHTML = `
                            <span class="folder-number" style="font-size: ${0.65 * baseFontSize}rem;">ITEM ${item.number}</span>
                            <span class="folder-title" style="font-size: ${0.8 * baseFontSize}rem;">${titleParts}</span>
                            <span class="folder-subtitle" style="font-size: ${0.65 * baseFontSize}rem;">${item.subtitle}</span>
                        `;
                    }

                    folderItem.appendChild(folderIcon);
                    folderItem.appendChild(folderLabel);

                    // Add staggered animation delay
                    folderItem.style.animationDelay = `${i * 0.05}s`;

                    // Add click to select
                    folderItem.addEventListener('click', (e) => {
                        e.stopPropagation();
                        selectPaneFolder(item.number);
                    });

                    // Add double-click to open all file panes
                    folderItem.addEventListener('dblclick', (e) => {
                        e.stopPropagation();
                        const itemNumber = item.number;
                        // Check if this item has files
                        const key = `${currentIssueNumber}-${itemNumber}`;
                        if (itemFiles[key]) {
                            // Open ALL file panes at once
                            openAllFilePanes(itemNumber);
                        }
                    });

                    // Add drag functionality (only in icons mode)
                    let isDragging = false;
                    let dragStarted = false;
                    let startX, startY, startLeft, startTop;
                    const DRAG_THRESHOLD = 5; // pixels to move before starting drag

                    folderItem.addEventListener('mousedown', (e) => {
                        if (currentViewMode !== 'icons') return; // Only drag in icons mode

                        if (e.target.classList.contains('folder-label') ||
                            e.target.classList.contains('folder-number') ||
                            e.target.classList.contains('folder-title') ||
                            e.target.classList.contains('folder-subtitle')) {
                            return;
                        }

                        // Don't start dragging yet - just record start position
                        dragStarted = false;
                        startX = e.clientX;
                        startY = e.clientY;
                        startLeft = folderItem.offsetLeft;
                        startTop = folderItem.offsetTop;
                        isDragging = true;
                    });

                    document.addEventListener('mousemove', (e) => {
                        if (!isDragging) return;

                        const dx = e.clientX - startX;
                        const dy = e.clientY - startY;
                        const distance = Math.sqrt(dx * dx + dy * dy);

                        // Only start actual dragging if moved beyond threshold
                        if (!dragStarted && distance < DRAG_THRESHOLD) return;

                        if (!dragStarted) {
                            dragStarted = true;
                            folderItem.classList.add('dragging');
                        }

                        folderItem.style.left = (startLeft + dx) + 'px';
                        folderItem.style.top = (startTop + dy) + 'px';
                    });

                    document.addEventListener('mouseup', () => {
                        if (isDragging) {
                            isDragging = false;
                            dragStarted = false;
                            folderItem.classList.remove('dragging');
                        }
                    });

                    container.appendChild(folderItem);
                });
            }, 100);
        }

        // Select folder in pane
        let selectedPaneFolderNumber = null;
        function selectPaneFolder(folderNumber) {
            document.querySelectorAll('.pane-content .folder-item').forEach(item => {
                item.classList.remove('selected');
            });

            if (folderNumber !== null) {
                const folderItem = document.querySelector(`.pane-content .folder-item[data-number="${folderNumber}"]`);
                if (folderItem) {
                    folderItem.classList.add('selected');
                    selectedPaneFolderNumber = folderNumber;
                }
            } else {
                selectedPaneFolderNumber = null;
            }
        }

        // Click on pane content to deselect AND close dropdown
        document.addEventListener('click', (e) => {
            const pane = document.getElementById('issuePane');
            const paneContent = document.getElementById('paneContent');
            const paneWindow = document.querySelector('.pane-window');
            const viewContainer = document.querySelector('.view-mode-container');
            const viewDropdown = document.getElementById('viewDropdown');
            
            // Check if we're in the active pane
            if (!pane || !pane.classList.contains('active')) return;
            
            // Check if click is on the pane window but not on specific elements
            if (paneWindow && paneWindow.contains(e.target)) {
                // Check if click is on folder
                const clickedFolder = e.target.closest('.folder-item');
                
                // Check if click is on view button/dropdown
                const clickedView = viewContainer && viewContainer.contains(e.target);
                
                // If clicked on blue background (paneContent/paneWindow but not folder or view)
                if (!clickedFolder && !clickedView && paneContent && paneContent.contains(e.target)) {
                    // Deselect all folders
                    selectPaneFolder(null);
                    
                    // Close dropdown if open
                    if (viewDropdown && viewDropdown.classList.contains('active')) {
                        viewDropdown.classList.remove('active');
                    }
                }
            }
        });
        
        // Also add direct handler to pane-folders-container for icon mode
        document.addEventListener('click', function(e) {
            const pane = document.getElementById('issuePane');
            if (!pane || !pane.classList.contains('active')) return;
            
            const paneFoldersContainer = document.getElementById('paneFoldersContainer');
            if (!paneFoldersContainer) return;
            
            // Check if clicking directly on the container background (not on a folder)
            if (e.target === paneFoldersContainer) {
                selectPaneFolder(null);
            }
        });

        // View mode management
        let currentViewMode = 'icons';
        let galleryCurrentIndex = 0;
        
        // Navigation state tracking
        let navigationStack = []; // Track where we are: issues > items > files
        let currentViewModePerContext = {}; // Remember view mode per context

        // Manual function removed - no longer needed without dropdown

        function setViewModeManual(mode) {
            console.log('=== setViewModeManual called with mode:', mode);
            
            switchViewMode(mode);
            
            // Update active state on icon buttons
            const viewButtons = document.querySelectorAll('.view-icon-btn');
            console.log('Found view icon buttons:', viewButtons.length);
            viewButtons.forEach(btn => {
                btn.classList.remove('active');
                if (btn.dataset.mode === mode) {
                    btn.classList.add('active');
                    console.log('Set active on mode:', mode);
                }
            });
        }

        // Dropdown event listeners removed - no longer needed with icon buttons

        function switchViewMode(mode) {
            console.log('Switching to mode:', mode);
            currentViewMode = mode;
            const container = document.getElementById('paneFoldersContainer');
            const paneWindow = document.querySelector('.pane-window');
            
            if (!container) {
                console.error('Container not found!');
                return;
            }

            console.log('Container found, switching mode');

            // Issue-specific view transition effects
            if (paneWindow) {
                let animationName = '';
                let duration = 0.3;

                switch(currentIssueNumber) {
                    case 1: // Black Box - Sharp cut
                        animationName = 'issue1ViewTransition';
                        duration = 0.2;
                        break;
                    case 2: // White Box - Gentle fade
                        animationName = 'issue2ViewTransition';
                        duration = 0.5;
                        break;
                    case 3: // Pop Art - Snap/pop
                        animationName = 'issue3ViewTransition';
                        duration = 0.15;
                        break;
                    case 4: // McLuhan - Glitch
                        animationName = 'issue4ViewTransition';
                        duration = 0.25;
                        break;
                    case 5: // Minimalism - Precise slide
                        animationName = 'issue5ViewTransition';
                        duration = 0.4;
                        break;
                    case 6: // Performance - Dramatic curtain
                        animationName = 'issue6ViewTransition';
                        duration = 0.5;
                        break;
                    case 7: // British - Refined
                        animationName = 'issue7ViewTransition';
                        duration = 0.45;
                        break;
                    case 8: // Fluxus - Chaotic
                        animationName = 'issue8ViewTransition';
                        duration = 0.35;
                        break;
                    case 9: // Psychedelic - INTENSE SHAKE (ORIGINAL)
                        animationName = 'paneShake';
                        duration = 0.4;
                        break;
                    case 10: // Japanese - Zen slide
                        animationName = 'issue10ViewTransition';
                        duration = 0.6;
                        break;
                    default:
                        animationName = 'issue2ViewTransition'; // Gentle default
                        duration = 0.3;
                }

                paneWindow.style.animation = `${animationName} ${duration}s cubic-bezier(0.68, -0.55, 0.265, 1.55)`;
                setTimeout(() => {
                    paneWindow.style.animation = '';
                }, duration * 1000);
            }

            // Update view button icon
            updateViewIcon(mode);

            // Remove all mode classes
            container.className = 'pane-folders-container';
            container.classList.add(`mode-${mode}`);

            // Store original HTML before any reorganization (only once)
            if (!container.dataset.originalHtml) {
                container.dataset.originalHtml = container.innerHTML;
            }

            // Reorganize based on mode
            if (mode === 'icons') {
                // Restore original layout
                if (container.dataset.originalHtml) {
                    container.innerHTML = container.dataset.originalHtml;
                    // Re-attach event listeners to restored items
                    reattachItemEventListeners(container);
                }
            } else if (mode === 'list') {
                reorganizeAsList(container);
            } else if (mode === 'columns') {
                reorganizeAsColumns(container);
            } else if (mode === 'gallery') {
                reorganizeAsGallery(container);
            }
            
            console.log('Mode switch complete');
        }

        function updateViewIcon(mode) {
            const viewIcon = document.querySelector('.view-icon svg');
            if (!viewIcon) return;

            const icons = {
                icons: '<rect x="1" y="1" width="5" height="5" fill="currentColor"/><rect x="10" y="1" width="5" height="5" fill="currentColor"/><rect x="1" y="10" width="5" height="5" fill="currentColor"/><rect x="10" y="10" width="5" height="5" fill="currentColor"/>',
                list: '<rect x="1" y="2" width="14" height="2" fill="currentColor"/><rect x="1" y="7" width="14" height="2" fill="currentColor"/><rect x="1" y="12" width="14" height="2" fill="currentColor"/>',
                columns: '<rect x="1" y="1" width="4" height="14" fill="currentColor"/><rect x="6" y="1" width="4" height="14" fill="currentColor"/><rect x="11" y="1" width="4" height="14" fill="currentColor"/>',
                gallery: '<rect x="2" y="2" width="12" height="12" fill="currentColor"/><rect x="1" y="1" width="14" height="14" stroke="currentColor" fill="none"/>'
            };

            viewIcon.innerHTML = icons[mode] || icons.icons;
        }

        function reorganizeAsIcons(container) {
            console.log('reorganizeAsIcons called - restoring original free-form layout');
            
            // Calculate responsive scale factor (same as desktop)
            const baseWidth = 1920;
            const currentWidth = window.innerWidth;
            let scaleFactor = currentWidth / baseWidth;
            scaleFactor = Math.max(0.4, Math.min(scaleFactor, 1.2));
            
            if (currentWidth <= 768) {
                scaleFactor = Math.max(0.5, currentWidth / 1200);
            }
            if (currentWidth <= 480) {
                scaleFactor = Math.max(0.35, currentWidth / 1400);
            }
            
            // Restore images on all icons
            const items = container.querySelectorAll('.folder-item');
            items.forEach((item, i) => {
                const icon = item.querySelector('.folder-icon');
                if (icon && currentIssueItems[i]) {
                    const itemData = currentIssueItems[i];
                    const imageUrl = itemData.imageUrl;
                    const baseSize = itemData.size || 100;
                    const aspectRatio = itemData.aspectRatio || 1;
                    // Apply responsive scaling
                    const iconWidth = baseSize * scaleFactor;
                    const iconHeight = iconWidth * aspectRatio;
                    
                    // Reset to scaled size with aspect ratio
                    icon.style.width = iconWidth + 'px';
                    icon.style.height = iconHeight + 'px';
                    icon.style.minWidth = iconWidth + 'px';
                    icon.style.minHeight = iconHeight + 'px';
                    icon.style.backgroundImage = `url('${imageUrl}')`;
                    icon.style.backgroundSize = 'cover';
                    icon.style.backgroundPosition = 'center';
                    icon.style.backgroundColor = '#ccc';
                    icon.style.flex = 'none';
                    
                    // Update label position and font sizes
                    const label = item.querySelector('.folder-label');
                    if (label) {
                        label.style.top = `${iconHeight + 12}px`;
                        const baseFontSize = scaleFactor;
                        const numberSpan = label.querySelector('.folder-number');
                        const titleSpan = label.querySelector('.folder-title');
                        const subtitleSpan = label.querySelector('.folder-subtitle');
                        if (numberSpan) numberSpan.style.fontSize = `${0.65 * baseFontSize}rem`;
                        if (titleSpan) titleSpan.style.fontSize = `${0.8 * baseFontSize}rem`;
                        if (subtitleSpan) subtitleSpan.style.fontSize = `${0.65 * baseFontSize}rem`;
                    }
                }
            });
            console.log('Icons mode - images restored for', items.length, 'items');
        }

        // Reattach event listeners to folder items (for drag, select, etc.)
        function reattachItemEventListeners(container) {
            const items = container.querySelectorAll('.folder-item');
            
            items.forEach(item => {
                // Issue-specific hover effects are now handled by CSS classes
                // (issue-1-hover through issue-10-hover)
                // Additional dynamic effects for Fluxus and Psychedelic issues
                item.addEventListener('mouseenter', (e) => {
                    // Add random hue rotation for Fluxus (Issue 8)
                    if (currentIssueNumber === 8) {
                        item.style.setProperty('--random-hue', `${Math.random() * 360}deg`);
                    }
                    // Add cycling hue rotation for Psychedelic (Issue 9)
                    if (currentIssueNumber === 9) {
                        let hue = 0;
                        const interval = setInterval(() => {
                            item.style.setProperty('--psychedelic-hue', `${hue}deg`);
                            hue = (hue + 10) % 360;
                        }, 50);
                        item.dataset.hueInterval = interval;
                    }
                });

                item.addEventListener('mouseleave', (e) => {
                    // Clear any intervals
                    if (item.dataset.hueInterval) {
                        clearInterval(parseInt(item.dataset.hueInterval));
                        delete item.dataset.hueInterval;
                    }
                });

                // Click to select
                item.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const itemNumber = parseInt(item.dataset.number);

                    // FLASH EFFECT on click - Issue-specific animation
                    item.style.animation = `issue${currentIssueNumber}ClickFlash 0.3s ease-out`;
                    setTimeout(() => {
                        item.style.animation = '';
                    }, 300);

                    selectPaneFolder(itemNumber);
                });

                // Double-click to open files (if item has files)
                item.addEventListener('dblclick', (e) => {
                    e.stopPropagation();
                    const itemNumber = parseInt(item.dataset.number);

                    // Check if this item has files
                    const key = `${currentIssueNumber}-${itemNumber}`;
                    if (itemFiles[key]) {
                        // Open ALL file panes at once
                        openAllFilePanes(itemNumber);
                    }
                });

                // Drag functionality
                let isDragging = false;
                let dragStarted = false;
                let startX, startY, startLeft, startTop;
                const DRAG_THRESHOLD = 5; // pixels to move before starting drag

                item.addEventListener('mousedown', (e) => {
                    if (currentViewMode !== 'icons') return; // Only drag in icons mode

                    if (e.target.classList.contains('folder-label') ||
                        e.target.classList.contains('folder-number') ||
                        e.target.classList.contains('folder-title') ||
                        e.target.classList.contains('folder-subtitle')) {
                        return;
                    }

                    // Don't start dragging yet - just record start position
                    dragStarted = false;
                    startX = e.clientX;
                    startY = e.clientY;
                    startLeft = item.offsetLeft;
                    startTop = item.offsetTop;
                    isDragging = true;
                });

                document.addEventListener('mousemove', (e) => {
                    if (!isDragging) return;

                    const dx = e.clientX - startX;
                    const dy = e.clientY - startY;
                    const distance = Math.sqrt(dx * dx + dy * dy);

                    // Only start actual dragging if moved beyond threshold
                    if (!dragStarted && distance < DRAG_THRESHOLD) return;

                    if (!dragStarted) {
                        dragStarted = true;
                        item.classList.add('dragging');
                        // CRAZY EFFECT: Make nearby folders "scared" and run away
                        makeNearbyFoldersScared(item);
                    }

                    item.style.left = (startLeft + dx) + 'px';
                    item.style.top = (startTop + dy) + 'px';
                    
                    // Update scared folders as we move
                    makeNearbyFoldersScared(item);
                });

                document.addEventListener('mouseup', () => {
                    if (isDragging) {
                        isDragging = false;
                        dragStarted = false;
                        item.classList.remove('dragging');

                        // Remove scared effect from all folders
                        container.querySelectorAll('.folder-item').forEach(f => {
                            f.classList.remove('nearby-dragging');
                            f.style.setProperty('--scare-x', '0px');
                            f.style.setProperty('--scare-y', '0px');
                            f.style.setProperty('--scare-rotate', '0deg');
                        });
                    }
                });
            });
        }

        // CRAZY EFFECT: Make folders "run away" when dragging nearby
        function makeNearbyFoldersScared(draggedItem) {
            const container = document.getElementById('paneFoldersContainer');
            if (!container) return;
            
            const draggedRect = draggedItem.getBoundingClientRect();
            const draggedCenterX = draggedRect.left + draggedRect.width / 2;
            const draggedCenterY = draggedRect.top + draggedRect.height / 2;
            
            const scareRadius = 200; // Pixels radius to scare folders
            
            container.querySelectorAll('.folder-item').forEach(folder => {
                if (folder === draggedItem) return;
                
                const folderRect = folder.getBoundingClientRect();
                const folderCenterX = folderRect.left + folderRect.width / 2;
                const folderCenterY = folderRect.top + folderRect.height / 2;
                
                const distance = Math.sqrt(
                    Math.pow(folderCenterX - draggedCenterX, 2) + 
                    Math.pow(folderCenterY - draggedCenterY, 2)
                );
                
                if (distance < scareRadius) {
                    // Calculate direction to run away
                    const angle = Math.atan2(folderCenterY - draggedCenterY, folderCenterX - draggedCenterX);
                    const pushDistance = (scareRadius - distance) / 3;
                    
                    const scareX = Math.cos(angle) * pushDistance;
                    const scareY = Math.sin(angle) * pushDistance;
                    const scareRotate = (Math.random() - 0.5) * 10;
                    
                    folder.style.setProperty('--scare-x', `${scareX}px`);
                    folder.style.setProperty('--scare-y', `${scareY}px`);
                    folder.style.setProperty('--scare-rotate', `${scareRotate}deg`);
                    folder.classList.add('nearby-dragging');
                } else {
                    folder.classList.remove('nearby-dragging');
                    folder.style.setProperty('--scare-x', '0px');
                    folder.style.setProperty('--scare-y', '0px');
                    folder.style.setProperty('--scare-rotate', '0deg');
                }
            });
        }

        function reorganizeAsList(container) {
            console.log('reorganizeAsList called');
            const items = Array.from(container.querySelectorAll('.folder-item'));
            console.log('Found items:', items.length);
            
            // Clear container
            container.innerHTML = '';
            
            // Add list header
            const header = document.createElement('div');
            header.className = 'list-header';
            header.innerHTML = `
                <div class="list-header-icon"></div>
                <div class="list-header-name">Name</div>
            `;
            container.appendChild(header);
            
            // Re-add items with scaled icons
            items.forEach((item, i) => {
                item.style.animationDelay = `${i * 0.04}s`;
                item.style.cssText += `
                    position: relative !important;
                    left: auto !important;
                    top: auto !important;
                    display: flex !important;
                    align-items: center;
                    gap: 12px;
                    width: 100% !important;
                    margin-bottom: 8px !important;
                `;
                
                // Get icon and scale it
                const icon = item.querySelector('.folder-icon');
                if (icon && currentIssueItems[i]) {
                    const itemData = currentIssueItems[i];
                    const baseSize = itemData.size || 100;
                    const aspectRatio = itemData.aspectRatio || 1;
                    const scaledSize = Math.max(baseSize * 0.25, 20);
                    const scaledWidth = scaledSize;
                    const scaledHeight = scaledSize * aspectRatio;
                    const imageUrl = itemData.imageUrl;
                    
                    icon.style.width = scaledWidth + 'px';
                    icon.style.height = scaledHeight + 'px';
                    icon.style.minWidth = scaledWidth + 'px';
                    icon.style.minHeight = scaledHeight + 'px';
                    icon.style.backgroundImage = `url('${imageUrl}')`;
                    icon.style.backgroundSize = 'cover';
                    icon.style.backgroundPosition = 'center';
                    icon.style.backgroundColor = '#666';
                    icon.style.flex = '0 0 auto';
                    icon.style.borderRadius = '4px';
                }
                
                // Show label with title only (compact)
                const label = item.querySelector('.folder-label');
                if (label) {
                    label.style.cssText = `
                        position: relative !important;
                        left: auto !important;
                        transform: none !important;
                        flex: 1;
                        max-width: none;
                        white-space: normal;
                        text-align: left;
                        background: none;
                        padding: 0;
                    `;
                }
                
                container.appendChild(item);
            });
            console.log('List reorganization complete');
        }

        function reorganizeAsColumns(container) {
            console.log('reorganizeAsColumns called');
            const items = Array.from(container.querySelectorAll('.folder-item'));
            console.log('Found items:', items.length);
            
            // Clear container
            container.innerHTML = '';
            
            // Get current issue number from pane title
            const paneTitle = document.getElementById('paneTitle');
            const issueMatch = paneTitle?.textContent.match(/ISSUE (\d+)/);
            const currentIssue = issueMatch ? parseInt(issueMatch[1]) : null;
            
            // First column: Show all available issues
            const issuesColumn = document.createElement('div');
            issuesColumn.className = 'column-panel';
            
            // Get theme for current issue
            const currentTheme = currentIssue && issueThemes[currentIssue] ? issueThemes[currentIssue] : null;
            const themeColor = currentTheme ? currentTheme.primaryColor : '#FF8C00';
            const themeFadedColor = currentTheme ? currentTheme.hoverGlow.replace(/[\d.]+\)/, '0.6)') : 'rgba(255, 140, 0, 0.6)';
            const themeMoreFadedColor = currentTheme ? currentTheme.hoverGlow.replace(/[\d.]+\)/, '0.7)') : 'rgba(255, 140, 0, 0.7)';

            const issuesHeader = document.createElement('div');
            issuesHeader.style.cssText = `
                font-size: 0.7rem;
                font-weight: 700;
                text-transform: uppercase;
                letter-spacing: 0.1em;
                color: ${themeFadedColor};
                padding: 8px 0;
                margin-bottom: 8px;
                border-bottom: 1px solid rgba(255, 255, 255, 0.1);
            `;
            issuesHeader.textContent = 'ISSUES';
            issuesColumn.appendChild(issuesHeader);
            
            // Add issue items to first column (simulate showing issues)
            const allIssues = Object.keys(issueContents);
            allIssues.forEach(issueNum => {
                const issueItem = document.createElement('div');
                const selectedBg = currentTheme ? currentTheme.hoverGlow.replace(/[\d.]+\)/, '0.2)') : 'rgba(255, 140, 0, 0.2)';
                const selectedBorder = currentTheme ? currentTheme.hoverGlow.replace(/[\d.]+\)/, '0.6)') : 'rgba(255, 140, 0, 0.6)';
                issueItem.style.cssText = `
                    padding: 8px 12px;
                    margin-bottom: 2px;
                    border-radius: 4px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    font-size: 0.8rem;
                    background: ${issueNum == currentIssue ? selectedBg : 'transparent'};
                    color: ${issueNum == currentIssue ? themeColor : 'rgba(255, 255, 255, 0.7)'};
                    border: ${issueNum == currentIssue ? `1px solid ${selectedBorder}` : 'none'};
                `;
                issueItem.textContent = `Issue ${issueNum}`;
                issueItem.addEventListener('hover', () => {
                    issueItem.style.background = 'rgba(255, 255, 255, 0.1)';
                });
                issuesColumn.appendChild(issueItem);
            });
            
            // Second column: Show current issue items
            const itemsColumn = document.createElement('div');
            itemsColumn.className = 'column-panel';
            
            const itemsHeader = document.createElement('div');
            itemsHeader.style.cssText = `
                font-size: 0.7rem;
                font-weight: 700;
                text-transform: uppercase;
                letter-spacing: 0.1em;
                color: ${themeFadedColor};
                padding: 8px 0;
                margin-bottom: 8px;
                border-bottom: 1px solid rgba(255, 255, 255, 0.1);
            `;
            itemsHeader.textContent = 'ITEMS';
            itemsColumn.appendChild(itemsHeader);
            
            // Add current issue items to second column
            items.forEach((item, i) => {
                const itemClone = item.cloneNode(true);
                itemClone.style.cssText = `
                    position: relative !important;
                    left: auto !important;
                    top: auto !important;
                    display: flex !important;
                    align-items: center;
                    gap: 12px;
                    padding: 8px;
                    margin: 0 !important;
                    margin-bottom: 2px;
                    border-radius: 4px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                `;
                
                // Style the icon for columns view - scale based on item size
                const icon = itemClone.querySelector('.folder-icon');
                if (icon && currentIssueItems[i]) {
                    const itemData = currentIssueItems[i];
                    const baseSize = itemData?.size || 100;
                    const aspectRatio = itemData?.aspectRatio || 1;
                    const scaledSize = Math.max(baseSize * 0.2, 18);
                    const scaledWidth = scaledSize;
                    const scaledHeight = scaledSize * aspectRatio;
                    const imageUrl = itemData.imageUrl;
                    
                    icon.style.width = scaledWidth + 'px';
                    icon.style.height = scaledHeight + 'px';
                    icon.style.minWidth = scaledWidth + 'px';
                    icon.style.minHeight = scaledHeight + 'px';
                    icon.style.backgroundImage = `url('${imageUrl}')`;
                    icon.style.backgroundSize = 'cover';
                    icon.style.backgroundPosition = 'center';
                    icon.style.backgroundColor = '#666';
                    icon.style.borderRadius = '2px';
                    icon.style.flex = '0 0 auto';
                }
                
                // Hide the label
                const label = itemClone.querySelector('.folder-label');
                if (label) {
                    label.style.display = 'none';
                }
                
                // Add item text
                const itemData = currentIssueItems[items.indexOf(item)];
                if (itemData) {
                    const textWrapper = document.createElement('div');
                    textWrapper.style.cssText = `
                        flex: 1;
                        display: flex;
                        flex-direction: column;
                        gap: 2px;
                    `;
                    textWrapper.innerHTML = `
                        <div class="folder-label" style="font-size: 0.5rem; opacity: 0.7; font-weight: 700;">ITEM ${itemData.number}</div>
                        <div class="folder-label" style="font-size: 9px; font-weight: 600;">${itemData.title.replace(/<br>/g, ' ')}</div>
                    `;
                    itemClone.appendChild(textWrapper);
                }
                
                itemsColumn.appendChild(itemClone);
            });
            
            // Third column: Show files for selected item
            const filesColumn = document.createElement('div');
            filesColumn.className = 'column-panel';
            
            const filesHeader = document.createElement('div');
            filesHeader.style.cssText = `
                font-size: 0.7rem;
                font-weight: 700;
                text-transform: uppercase;
                letter-spacing: 0.1em;
                color: ${themeFadedColor};
                padding: 8px 0;
                margin-bottom: 8px;
                border-bottom: 1px solid rgba(255, 255, 255, 0.1);
            `;
            filesHeader.textContent = 'FILES';
            filesColumn.appendChild(filesHeader);
            
            // Add click handler to items to show their files
            const itemRows = itemsColumn.querySelectorAll('.folder-item');
            let selectedItemNum = null;

            // Get theme color variables for file display
            const themeFaded08 = currentTheme ? currentTheme.hoverGlow.replace(/[\d.]+\)/, '0.08)') : 'rgba(255, 140, 0, 0.08)';
            const themeFaded10 = currentTheme ? currentTheme.hoverGlow.replace(/[\d.]+\)/, '0.1)') : 'rgba(255, 140, 0, 0.1)';
            const themeFaded12 = currentTheme ? currentTheme.hoverGlow.replace(/[\d.]+\)/, '0.12)') : 'rgba(255, 140, 0, 0.12)';
            const themeFaded15 = currentTheme ? currentTheme.hoverGlow.replace(/[\d.]+\)/, '0.15)') : 'rgba(255, 140, 0, 0.15)';
            const themeFaded20 = currentTheme ? currentTheme.hoverGlow.replace(/[\d.]+\)/, '0.2)') : 'rgba(255, 140, 0, 0.2)';
            const themeFaded30 = currentTheme ? currentTheme.hoverGlow.replace(/[\d.]+\)/, '0.3)') : 'rgba(255, 140, 0, 0.3)';
            const themeFaded40 = currentTheme ? currentTheme.hoverGlow.replace(/[\d.]+\)/, '0.4)') : 'rgba(255, 140, 0, 0.4)';
            const themeFaded60 = currentTheme ? currentTheme.hoverGlow.replace(/[\d.]+\)/, '0.6)') : 'rgba(255, 140, 0, 0.6)';
            const themeFaded70 = currentTheme ? currentTheme.hoverGlow.replace(/[\d.]+\)/, '0.7)') : 'rgba(255, 140, 0, 0.7)';
            const themeFaded85 = currentTheme ? currentTheme.hoverGlow.replace(/[\d.]+\)/, '0.85)') : 'rgba(255, 140, 0, 0.85)';

            itemRows.forEach((row, idx) => {
                row.addEventListener('click', () => {
                    // Remove selection from all items in this column
                    itemRows.forEach(r => {
                        r.style.background = 'transparent';
                        r.style.border = 'none';
                        r.style.boxShadow = 'none';
                        r.style.borderRadius = 'auto';
                        r.classList.remove('selected');
                    });

                    // Apply selection style to clicked item
                    row.style.background = themeFaded15;
                    row.style.border = `2px solid ${themeFaded60}`;
                    row.style.boxShadow = `0 0 12px ${themeFaded40}, inset 0 0 8px ${themeFaded10}`;
                    row.style.borderRadius = '6px';

                    // Clear previous files
                    while (filesColumn.children.length > 1) {
                        filesColumn.removeChild(filesColumn.lastChild);
                    }

                    // Get the item number
                    const itemNum = currentIssueItems[idx]?.number;
                    selectedItemNum = itemNum;

                    // Check if this item has files
                    const key = `${currentIssueNumber}-${itemNum}`;
                    const files = itemFiles[key];

                    if (files && files.length > 0) {
                        files.forEach(file => {
                            const fileRow = document.createElement('div');
                            fileRow.style.cssText = `
                                position: relative;
                                display: flex;
                                align-items: center;
                                gap: 12px;
                                padding: 10px 12px;
                                margin: 0 !important;
                                margin-bottom: 6px;
                                border-radius: 6px;
                                cursor: pointer;
                                transition: all 0.3s ease;
                                border: 1px solid ${themeFaded30};
                                background: ${themeFaded08};
                            `;

                            const fileIcon = document.createElement('span');
                            fileIcon.style.cssText = `
                                font-size: 1.1rem;
                                min-width: 24px;
                                display: flex;
                                align-items: center;
                                justify-content: center;
                            `;
                            fileIcon.textContent = file.type === 'image' ? '🖼' : '📄';

                            const fileName = document.createElement('span');
                            fileName.style.cssText = `
                                font-size: 0.75rem;
                                color: ${themeFaded85};
                                font-weight: 600;
                                flex: 1;
                                letter-spacing: 0.05em;
                            `;
                            fileName.textContent = file.name;

                            fileRow.appendChild(fileIcon);
                            fileRow.appendChild(fileName);

                            // Single click to select
                            fileRow.addEventListener('click', (e) => {
                                e.stopPropagation();
                                filesColumn.querySelectorAll('[data-file-id]').forEach(el => {
                                    el.style.background = themeFaded08;
                                    el.style.border = `1px solid ${themeFaded30}`;
                                });
                                fileRow.style.background = themeFaded20;
                                fileRow.style.border = `1px solid ${themeFaded70}`;
                            });

                            // Double click to open
                            fileRow.addEventListener('dblclick', (e) => {
                                e.stopPropagation();
                                openFileWithSize(itemNum, file.id, file.size);
                            });

                            // Hover effect
                            fileRow.addEventListener('mouseover', () => {
                                if (!fileRow.style.background.includes('0.2')) {
                                    fileRow.style.background = themeFaded12;
                                    fileRow.style.filter = `drop-shadow(0 0 8px ${themeFaded30})`;
                                }
                            });

                            fileRow.addEventListener('mouseout', () => {
                                if (!fileRow.style.background.includes('0.2')) {
                                    fileRow.style.background = themeFaded08;
                                    fileRow.style.filter = 'none';
                                }
                            });

                            fileRow.setAttribute('data-file-id', file.id);
                            filesColumn.appendChild(fileRow);
                        });
                    } else {
                        const emptyFile = document.createElement('div');
                        emptyFile.style.cssText = `
                            padding: 12px;
                            font-size: 0.8rem;
                            color: rgba(255, 255, 255, 0.4);
                            text-align: center;
                        `;
                        emptyFile.textContent = 'No files in this item';
                        filesColumn.appendChild(emptyFile);
                    }
                });
            });;
            
            const emptyFile = document.createElement('div');
            emptyFile.style.cssText = `
                padding: 12px;
                font-size: 0.8rem;
                color: rgba(255, 255, 255, 0.4);
                text-align: center;
            `;
            emptyFile.textContent = 'Select an item to view files';
            filesColumn.appendChild(emptyFile);
            
            // Append all columns
            container.appendChild(issuesColumn);
            container.appendChild(itemsColumn);
            container.appendChild(filesColumn);
            
            console.log('Columns reorganization complete');
        }

        function reorganizeAsGallery(container) {
            console.log('reorganizeAsGallery called');
            const items = Array.from(container.querySelectorAll('.folder-item'));
            console.log('Found items:', items.length);
            if (items.length === 0) {
                console.error('No items found for gallery');
                return;
            }
            
            // Clear container
            container.innerHTML = '';
            
            // Create main content area (for preview + thumbnails)
            const mainContent = document.createElement('div');
            mainContent.className = 'gallery-main-content';
            
            // Create gallery structure
            const preview = document.createElement('div');
            preview.className = 'gallery-preview';
            
            const info = document.createElement('div');
            info.className = 'gallery-info';
            
            const thumbnails = document.createElement('div');
            thumbnails.className = 'gallery-thumbnails';
            
            // Add first item to preview (large display like Finder)
            const previewItem = document.createElement('div');
            previewItem.className = 'gallery-preview-icon-only';
            previewItem.style.cssText = `
                display: flex;
                align-items: center;
                justify-content: center;
                width: 100%;
                height: 100%;
            `;
            
            const previewIcon = document.createElement('div');
            const firstImageUrl = currentIssueItems[0]?.imageUrl;
            const firstAspectRatio = currentIssueItems[0]?.aspectRatio || 1;
            
            // Make preview large - calculate size to fit container
            const previewWidth = Math.min(600, window.innerWidth * 0.5);
            const previewHeight = previewWidth * firstAspectRatio;
            
            previewIcon.style.cssText = `
                width: ${previewWidth}px;
                height: ${previewHeight}px;
                max-width: 90%;
                max-height: 90%;
                border-radius: 8px;
                background-size: cover;
                background-position: center;
                background-image: url('${firstImageUrl}');
                background-color: #666;
                box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
            `;
            previewItem.appendChild(previewIcon);
            preview.appendChild(previewItem);
            
            // Add info for first item
            const firstItemData = currentIssueItems[0];
            if (firstItemData) {
                info.innerHTML = `
                    <div class="gallery-info-item">
                        <div class="gallery-info-title">${firstItemData.title.replace(/<br>/g, ' ')}</div>
                        <div class="gallery-info-value" style="opacity: 0.8">${firstItemData.subtitle}</div>
                    </div>
                    <div class="gallery-info-divider"></div>
                    <div class="gallery-info-item">
                        <div class="gallery-info-label">Item Number</div>
                        <div class="gallery-info-value">${firstItemData.number}</div>
                    </div>
                    <div class="gallery-info-item">
                        <div class="gallery-info-label">Type</div>
                        <div class="gallery-info-value">Magazine Item</div>
                    </div>
                `;
            }
            
            // Add all items to thumbnails with proportional sizing
            items.forEach((item, index) => {
                const itemData = currentIssueItems[index];
                if (!itemData) return;
                
                // Get image URL from currentIssueItems
                const imageUrl = itemData.imageUrl;
                
                // Calculate proportional size with aspect ratio - different sizes
                const baseSize = itemData.size || 100;
                const aspectRatio = itemData.aspectRatio || 1;
                const scaledSize = Math.max(baseSize / 2.5, 25); // Scale down but keep proportions
                const scaledWidth = scaledSize;
                const scaledHeight = scaledSize * aspectRatio;
                
                // Create thumbnail container
                const thumbContainer = document.createElement('div');
                thumbContainer.className = 'gallery-thumbnail-item';
                thumbContainer.style.cssText = `
                    width: ${scaledWidth}px;
                    height: ${scaledHeight}px;
                    flex-shrink: 0;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    transition: all 0.2s ease;
                    border-radius: 6px;
                    border: 3px solid transparent;
                    padding: 0;
                    background: rgba(0, 0, 0, 0.3);
                    overflow: hidden;
                `;
                
                if (index === 0) {
                    thumbContainer.classList.add('active');
                    thumbContainer.style.borderColor = 'rgba(255, 255, 255, 0.4)';
                    thumbContainer.style.background = 'rgba(255, 255, 255, 0.15)';
                }
                
                // Create icon with image
                const thumbIcon = document.createElement('div');
                thumbIcon.style.cssText = `
                    width: 100%;
                    height: 100%;
                    border-radius: 3px;
                    background-size: cover;
                    background-position: center;
                    background-image: url('${imageUrl}');
                    background-color: #666;
                `;
                thumbContainer.appendChild(thumbIcon);
                
                // Click handler - preview only
                thumbContainer.addEventListener('click', () => {
                    // Update preview with image URL and proper sizing
                    preview.innerHTML = '';
                    
                    const newPreviewContainer = document.createElement('div');
                    newPreviewContainer.style.cssText = `
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        width: 100%;
                        height: 100%;
                    `;
                    
                    const newPreviewIcon = document.createElement('div');
                    const clickedAspectRatio = itemData.aspectRatio || 1;
                    const previewWidth = Math.min(600, window.innerWidth * 0.5);
                    const previewHeight = previewWidth * clickedAspectRatio;
                    
                    newPreviewIcon.style.cssText = `
                        width: ${previewWidth}px;
                        height: ${previewHeight}px;
                        max-width: 90%;
                        max-height: 90%;
                        border-radius: 8px;
                        background-size: cover;
                        background-position: center;
                        background-image: url('${imageUrl}');
                        background-color: #666;
                        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
                    `;
                    newPreviewContainer.appendChild(newPreviewIcon);
                    preview.appendChild(newPreviewContainer);
                    
                    // Update info
                    if (itemData) {
                        info.innerHTML = `
                            <div class="gallery-info-item">
                                <div class="gallery-info-title">${itemData.title.replace(/<br>/g, ' ')}</div>
                                <div class="gallery-info-value" style="opacity: 0.8">${itemData.subtitle}</div>
                            </div>
                            <div class="gallery-info-divider"></div>
                            <div class="gallery-info-item">
                                <div class="gallery-info-label">Item Number</div>
                                <div class="gallery-info-value">${itemData.number}</div>
                            </div>
                            <div class="gallery-info-item">
                                <div class="gallery-info-label">Type</div>
                                <div class="gallery-info-value">Magazine Item</div>
                            </div>
                        `;
                    }
                    
                    // Update active thumbnail
                    thumbnails.querySelectorAll('.gallery-thumbnail-item').forEach(t => {
                        t.classList.remove('active');
                        t.style.borderColor = 'transparent';
                        t.style.background = 'rgba(0, 0, 0, 0.3)';
                    });
                    thumbContainer.classList.add('active');
                    thumbContainer.style.borderColor = 'rgba(255, 255, 255, 0.4)';
                    thumbContainer.style.background = 'rgba(255, 255, 255, 0.15)';
                });
                
                // Double-click handler - open item
                thumbContainer.addEventListener('dblclick', (e) => {
                    e.stopPropagation();
                    openItem(itemData.number);
                });
                
                // Hover effect
                thumbContainer.addEventListener('mouseover', () => {
                    if (!thumbContainer.classList.contains('active')) {
                        thumbContainer.style.borderColor = 'rgba(255, 255, 255, 0.3)';
                    }
                });
                
                thumbContainer.addEventListener('mouseout', () => {
                    if (!thumbContainer.classList.contains('active')) {
                        thumbContainer.style.borderColor = 'transparent';
                    }
                });
                
                thumbnails.appendChild(thumbContainer);
            });
            
            // Append all sections
            mainContent.appendChild(preview);
            mainContent.appendChild(thumbnails);
            container.appendChild(mainContent);
            container.appendChild(info);
            
            console.log('Gallery reorganization complete');
        }

        // Open issue from inline link (for About ASPEN text links)
        function openIssueFromLink(event, issueNumber) {
            event.preventDefault();

            // Close any open panels first
            document.querySelectorAll('.file-panel').forEach(panel => {
                panel.remove();
            });

            // Open the issue pane
            openIssuePane(issueNumber);
        }

        // Expose to global scope for inline onclick handlers
        window.openIssueFromLink = openIssueFromLink;

        // Close issue pane
        function closeIssuePane() {
            const pane = document.getElementById('issuePane');
            const paneContent = document.getElementById('paneContent');
            pane.classList.remove('active');
            selectPaneFolder(null);

            // Reset to neutral desktop theme
            restoreNeutralTheme();

            // Reset view mode to icons
            currentViewMode = 'icons';
            const viewButtons = document.querySelectorAll('.view-icon-btn');
            viewButtons.forEach(btn => {
                btn.classList.remove('active');
                if (btn.dataset.mode === 'icons') {
                    btn.classList.add('active');
                }
            });

            // Reset scroll position
            if (paneContent) {
                paneContent.scrollTop = 0;
            }

            // Clear current issue
            currentIssueNumber = null;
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
                body.style.background = 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 50%, #1a1a1a 100%)';
                body.style.transition = 'background 0.5s ease';
            }

            // Restore neutral status bar
            if (statusBar) {
                statusBar.style.background = '#F2F3F5';
                statusBar.style.borderBottomColor = 'rgba(11, 11, 13, 0.08)';
            }

            // Reset CSS variables to neutral desktop colors
            document.documentElement.style.setProperty('--theme-primary', '#0055FF');
            document.documentElement.style.setProperty('--theme-secondary', 'rgba(200, 200, 200, 0.8)');
            document.documentElement.style.setProperty('--theme-accent', 'rgba(255, 140, 0, 0.6)');
            document.documentElement.style.setProperty('--theme-hover-glow', 'rgba(255, 140, 0, 0.5)');
            document.documentElement.style.setProperty('--theme-selected-glow', 'rgba(255, 140, 0, 0.8)');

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
                    title: 'The Container',
                    subtitle: 'George Lois, Tom Courtos, Ralph Tuzzo',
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

        // ============================================
        // FILE SYSTEM - Double-click file opening and preview
        // ============================================

        let currentItemFolder = null;
        let currentViewTypeInFolder = 'columns'; // 'columns', 'icons'

        // Helper function to determine file type class
        function getFileTypeClass(file) {
            if (file.type === 'image') return 'file-image';
            if (file.type === 'text') return 'file-text';
            if (file.type === 'audio') return 'file-audio';
            if (file.type === 'video') return 'file-video';
            if (file.type === 'pdf') return 'file-pdf';
            return 'file-text'; // default
        }

        // Helper function to create a file element
        function createFileElement(file, itemNumber) {
            const fileEl = document.createElement('div');
            fileEl.className = `file-item ${getFileTypeClass(file)}`;
            fileEl.setAttribute('data-file-id', file.id);
            
            // Set sizing based on file size property
            const sizeMap = {
                small: 100,
                medium: 130,
                large: 160
            };
            const fileSize = sizeMap[file.size] || 100;
            
            fileEl.style.cssText = `
                width: ${fileSize}px;
                height: ${fileSize}px;
            `;
            
            // Set background for image files using CSS variable
            if (file.type === 'image') {
                fileEl.style.setProperty('--file-bg', `url('${file.url}')`);
                fileEl.style.setProperty('--file-preview', `url('${file.url}')`);
                fileEl.style.backgroundImage = `url('${file.url}')`;
                fileEl.style.backgroundSize = 'cover';
                fileEl.style.backgroundPosition = 'center';
            }
            
            // Create label
            const label = document.createElement('div');
            label.className = 'file-label';
            const fileName = file.name.replace(/\.[^/.]+$/, "");
            label.textContent = fileName;
            fileEl.appendChild(label);
            
            // Single-click to select
            fileEl.addEventListener('click', (e) => {
                e.stopPropagation();
                document.querySelectorAll('.file-item, .image-folder-item').forEach(el => {
                    el.classList.remove('selected');
                });
                fileEl.classList.add('selected');
            });
            
            // Double-click to open
            fileEl.addEventListener('dblclick', (e) => {
                e.stopPropagation();
                openFileWithSize(itemNumber, file.id, file.size);
            });
            
            return fileEl;
        }

        // Helper function: Navigate to item and display its files with current view mode
        function navigateToItem(itemNumber) {
            const currentMode = currentViewMode;

            // Update breadcrumb with current issue theme colors
            const paneTitle = document.getElementById('paneTitle');
            const theme = issueThemes[currentIssueNumber];
            const primaryColor = theme ? theme.primaryColor : '#FF8C00';
            const primaryColorFaded = theme ? theme.primaryColor.replace(')', ', 0.7)').replace('rgb', 'rgba').replace('#', 'rgba(') : 'rgba(255, 140, 0, 0.7)';
            const primaryColorMoreFaded = theme ? theme.primaryColor.replace(')', ', 0.4)').replace('rgb', 'rgba').replace('#', 'rgba(') : 'rgba(255, 140, 0, 0.4)';

            paneTitle.innerHTML = `<span style="cursor: pointer; display: inline-flex; align-items: center; gap: 8px; transition: all 0.2s ease;" id="navBreadcrumb">
                <span style="color: var(--theme-primary, ${primaryColor}); opacity: 0.7;">ISSUE ${currentIssueNumber}</span>
                <span style="color: var(--theme-primary, ${primaryColor}); opacity: 0.4;">›</span>
                <span style="color: var(--theme-primary, ${primaryColor});">ITEM ${itemNumber}</span>
            </span>`;

            const breadcrumb = document.getElementById('navBreadcrumb');
            breadcrumb.addEventListener('click', () => {
                exitItemView();
            });
            breadcrumb.addEventListener('mouseover', () => {
                breadcrumb.style.filter = `drop-shadow(0 0 12px ${theme ? theme.hoverGlow : 'rgba(255, 140, 0, 0.6)'})`;
            });
            breadcrumb.addEventListener('mouseout', () => {
                breadcrumb.style.filter = 'none';
            });
            
            // Display files in current view mode
            const container = document.getElementById('paneFoldersContainer');
            const key = `${currentIssueNumber}-${itemNumber}`;
            const files = itemFiles[key];

            if (!files || files.length === 0) {
                container.innerHTML = '<div style="padding: 20px; text-align: center; color: rgba(255,255,255,0.5);">No files in this item</div>';
                return;
            }
            
            // Clear and display based on view mode
            container.innerHTML = '';
            
            switch(currentMode) {
                case 'icons':
                    displayFilesAsIcons(itemNumber, files, container);
                    break;
                case 'list':
                    displayFilesAsList(itemNumber, files, container);
                    break;
                case 'columns':
                    displayFilesAsColumns(itemNumber, files, container);
                    break;
                case 'gallery':
                    displayFilesAsGallery(itemNumber, files, container);
                    break;
            }
            
            // Mark that we're in item view
            currentItemFolder = itemNumber;
        }

        // Exit item view and return to issues
        function exitItemView() {
            const paneTitle = document.getElementById('paneTitle');
            paneTitle.textContent = 'ISSUE CONTENTS';
            
            const container = document.getElementById('paneFoldersContainer');
            container.innerHTML = '';
            
            // Re-display issues in current view mode
            displayIssueContents(currentViewMode);
            currentItemFolder = null;
        }

        function closeFilePreview() {
            const panel = document.getElementById('filePreviewPanel');
            panel.classList.remove('active');
        }

        // Escape HTML to prevent injection
        function escapeHtml(text) {
            const map = {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#039;'
            };
            return text.replace(/[&<>"']/g, m => map[m]);
        }

        // Display files as icons grid
        function displayFilesAsIcons(itemNumber, files, container) {
            container.classList.add('mode-icons');
            
            const grid = document.createElement('div');
            grid.style.cssText = `
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
                grid-auto-rows: minmax(120px, auto);
                gap: 16px;
                padding: 16px;
                overflow-y: auto;
                flex: 1;
            `;
            
            files.forEach(file => {
                const fileEl = createFileElement(file, itemNumber);
                grid.appendChild(fileEl);
            });
            
            container.appendChild(grid);
        }

        // Display files as list
        function displayFilesAsList(itemNumber, files, container) {
            // Get current issue theme
            const paneTitle = document.getElementById('paneTitle');
            const issueMatch = paneTitle?.textContent.match(/ISSUE (\d+)/);
            const currentIssueNumber = issueMatch ? parseInt(issueMatch[1]) : null;
            const theme = currentIssueNumber && issueThemes[currentIssueNumber] ? issueThemes[currentIssueNumber] : null;
            const themeColor = theme ? theme.primaryColor : '#FF8C00';
            const themeFaded10 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.1)') : 'rgba(255, 140, 0, 0.1)';
            const themeFaded50 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.5)') : 'rgba(255, 140, 0, 0.5)';
            const themeFaded90 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.9)') : 'rgba(255, 140, 0, 0.9)';
            const themeFaded15 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.15)') : 'rgba(255, 140, 0, 0.15)';
            const themeFaded08 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.08)') : 'rgba(255, 140, 0, 0.08)';

            container.classList.add('mode-list');

            const list = document.createElement('div');
            list.style.cssText = `
                display: flex;
                flex-direction: column;
                gap: 0;
                overflow-y: auto;
                flex: 1;
            `;

            files.forEach(file => {
                const row = document.createElement('div');
                row.style.cssText = `
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 10px 16px;
                    border-bottom: 1px solid ${themeFaded10};
                    cursor: pointer;
                    transition: all 0.2s ease;
                    user-select: none;
                `;

                // File type icon
                const typeIcon = document.createElement('div');
                typeIcon.style.cssText = `
                    font-size: 1.2rem;
                    min-width: 24px;
                    text-align: center;
                `;

                if (file.type === 'image') {
                    typeIcon.textContent = '🖼';
                } else if (file.type === 'text') {
                    typeIcon.textContent = '📄';
                } else if (file.type === 'audio') {
                    typeIcon.textContent = '🔊';
                } else if (file.type === 'video') {
                    typeIcon.textContent = '▶';
                } else if (file.type === 'pdf') {
                    typeIcon.textContent = '📑';
                } else {
                    typeIcon.textContent = '📋';
                }

                // File name
                const nameEl = document.createElement('div');
                nameEl.style.cssText = `
                    flex: 1;
                    color: ${themeFaded90};
                    font-size: 0.8rem;
                    font-weight: 600;
                    letter-spacing: 0.05em;
                    text-transform: uppercase;
                `;
                nameEl.textContent = file.name;

                // File size/type indicator
                const sizeEl = document.createElement('div');
                sizeEl.style.cssText = `
                    color: ${themeFaded50};
                    font-size: 0.7rem;
                    min-width: 60px;
                    text-align: right;
                `;
                sizeEl.textContent = file.extension.toUpperCase();

                row.appendChild(typeIcon);
                row.appendChild(nameEl);
                row.appendChild(sizeEl);

                // Interactions
                row.addEventListener('click', (e) => {
                    e.stopPropagation();
                    list.querySelectorAll('div[style*="flex"]').forEach(r => {
                        r.style.background = 'transparent';
                    });
                    row.style.background = themeFaded15;
                });

                row.addEventListener('dblclick', () => {
                    openFileWithSize(itemNumber, file.id, file.size);
                });

                row.addEventListener('mouseover', () => {
                    if (!row.style.background.includes('0.15')) {
                        row.style.background = themeFaded08;
                    }
                });

                row.addEventListener('mouseout', () => {
                    if (!row.style.background.includes('0.15')) {
                        row.style.background = 'transparent';
                    }
                });

                list.appendChild(row);
            });

            container.appendChild(list);
        }

        // Display files as columns (Finder style)
        function displayFilesAsColumns(itemNumber, files, container) {
            // Get current issue theme
            const paneTitle = document.getElementById('paneTitle');
            const issueMatch = paneTitle?.textContent.match(/ISSUE (\d+)/);
            const currentIssueNumber = issueMatch ? parseInt(issueMatch[1]) : null;
            const theme = currentIssueNumber && issueThemes[currentIssueNumber] ? issueThemes[currentIssueNumber] : null;
            const themeColor = theme ? theme.primaryColor : '#FF8C00';
            const themeFaded05 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.05)') : 'rgba(255, 140, 0, 0.05)';
            const themeFaded10 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.1)') : 'rgba(255, 140, 0, 0.1)';
            const themeFaded15 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.15)') : 'rgba(255, 140, 0, 0.15)';
            const themeFaded20 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.2)') : 'rgba(255, 140, 0, 0.2)';
            const themeFaded50 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.5)') : 'rgba(255, 140, 0, 0.5)';
            const themeFaded60 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.6)') : 'rgba(255, 140, 0, 0.6)';
            const themeFaded85 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.85)') : 'rgba(255, 140, 0, 0.85)';

            container.classList.add('mode-columns');

            const columnsView = document.createElement('div');
            columnsView.style.cssText = `
                display: flex;
                height: 100%;
                gap: 1px;
                background: ${themeFaded10};
                overflow: hidden;
            `;

            // Files column
            const filesColumn = document.createElement('div');
            filesColumn.style.cssText = `
                flex: 1;
                display: flex;
                flex-direction: column;
                border-right: 1px solid ${themeFaded20};
                background: #0066FF;
            `;

            // Column header
            const header = document.createElement('div');
            header.style.cssText = `
                padding: 8px 12px;
                font-size: 0.7rem;
                font-weight: 700;
                color: ${themeFaded60};
                text-transform: uppercase;
                letter-spacing: 0.08em;
                border-bottom: 1px solid ${themeFaded20};
            `;
            header.textContent = 'FILES';
            filesColumn.appendChild(header);

            // Files list
            const filesList = document.createElement('div');
            filesList.style.cssText = `
                flex: 1;
                overflow-y: auto;
                padding: 8px;
                display: flex;
                flex-direction: column;
                gap: 4px;
            `;

            files.forEach(file => {
                const fileRow = document.createElement('div');
                fileRow.style.cssText = `
                    padding: 8px 12px;
                    border-radius: 4px;
                    cursor: pointer;
                    transition: all 0.2s ease;
                    font-size: 0.75rem;
                    color: ${themeFaded85};
                    font-weight: 600;
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                    border: 1px solid transparent;
                    background: ${themeFaded05};
                `;
                fileRow.textContent = file.name;

                fileRow.addEventListener('click', () => {
                    filesList.querySelectorAll('div').forEach(f => {
                        f.style.background = themeFaded05;
                        f.style.border = '1px solid transparent';
                    });
                    fileRow.style.background = themeFaded15;
                    fileRow.style.border = `1px solid ${themeFaded50}`;
                });

                fileRow.addEventListener('dblclick', () => {
                    openFileWithSize(itemNumber, file.id, file.size);
                });

                fileRow.addEventListener('mouseover', () => {
                    fileRow.style.background = themeFaded10;
                });

                fileRow.addEventListener('mouseout', () => {
                    if (!fileRow.style.border.includes('0.5')) {
                        fileRow.style.background = themeFaded05;
                    }
                });

                filesList.appendChild(fileRow);
            });

            filesColumn.appendChild(filesList);
            columnsView.appendChild(filesColumn);
            container.appendChild(columnsView);
        }

        // Display files as gallery (carousel)
        function displayFilesAsGallery(itemNumber, files, container) {
            // Get current issue theme
            const paneTitle = document.getElementById('paneTitle');
            const issueMatch = paneTitle?.textContent.match(/ISSUE (\d+)/);
            const currentIssueNumber = issueMatch ? parseInt(issueMatch[1]) : null;
            const theme = currentIssueNumber && issueThemes[currentIssueNumber] ? issueThemes[currentIssueNumber] : null;
            const themeColor = theme ? theme.primaryColor : '#FF8C00';
            const themeFaded08 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.08)') : 'rgba(255, 140, 0, 0.08)';
            const themeFaded20 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.2)') : 'rgba(255, 140, 0, 0.2)';
            const themeFaded30 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.3)') : 'rgba(255, 140, 0, 0.3)';
            const themeFaded40 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.4)') : 'rgba(255, 140, 0, 0.4)';
            const themeFaded80 = theme ? theme.hoverGlow.replace(/[\d.]+\)/, '0.8)') : 'rgba(255, 140, 0, 0.8)';

            container.classList.add('mode-gallery');

            let currentIndex = 0;

            const gallery = document.createElement('div');
            gallery.style.cssText = `
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                height: 100%;
                gap: 16px;
            `;

            // Main preview
            const preview = document.createElement('div');
            preview.style.cssText = `
                width: 300px;
                height: 300px;
                background: ${themeFaded08};
                border: 2px solid ${themeFaded30};
                border-radius: 8px;
                display: flex;
                align-items: center;
                justify-content: center;
                overflow: hidden;
            `;

            function updatePreview() {
                const file = files[currentIndex];
                preview.innerHTML = '';

                if (file.type === 'image') {
                    const img = document.createElement('img');
                    img.src = file.url;
                    img.style.cssText = `
                        max-width: 100%;
                        max-height: 100%;
                        object-fit: contain;
                    `;
                    preview.appendChild(img);
                } else if (file.type === 'text') {
                    preview.innerHTML = `<div style="font-size: 3rem;">📄</div>`;
                }
            }

            updatePreview();

            // File info
            const info = document.createElement('div');
            info.style.cssText = `
                text-align: center;
                color: ${themeFaded80};
                font-size: 0.75rem;
                text-transform: uppercase;
                letter-spacing: 0.05em;
            `;
            info.textContent = `${files[currentIndex].name} (${currentIndex + 1} of ${files.length})`;

            // Navigation
            const nav = document.createElement('div');
            nav.style.cssText = `
                display: flex;
                gap: 16px;
            `;

            const prevBtn = document.createElement('button');
            prevBtn.textContent = '←';
            prevBtn.style.cssText = `
                background: ${themeFaded20};
                border: 1px solid ${themeFaded40};
                color: ${themeColor};
                padding: 8px 16px;
                border-radius: 4px;
                cursor: pointer;
                transition: all 0.2s ease;
            `;
            prevBtn.addEventListener('click', () => {
                currentIndex = (currentIndex - 1 + files.length) % files.length;
                updatePreview();
                info.textContent = `${files[currentIndex].name} (${currentIndex + 1} of ${files.length})`;
            });

            const nextBtn = document.createElement('button');
            nextBtn.textContent = '→';
            nextBtn.style.cssText = `
                background: ${themeFaded20};
                border: 1px solid ${themeFaded40};
                color: ${themeColor};
                padding: 8px 16px;
                border-radius: 4px;
                cursor: pointer;
                transition: all 0.2s ease;
            `;
            nextBtn.addEventListener('click', () => {
                currentIndex = (currentIndex + 1) % files.length;
                updatePreview();
                info.textContent = `${files[currentIndex].name} (${currentIndex + 1} of ${files.length})`;
            });

            nav.appendChild(prevBtn);
            nav.appendChild(nextBtn);

            gallery.appendChild(preview);
            gallery.appendChild(info);
            gallery.appendChild(nav);

            container.appendChild(gallery);
        }

        // Display files in columns view (third column) as image folders
        function displayFilesInColumnsMode(itemNumber, containerSelector) {
            // Get current issue theme
            const paneTitle = document.getElementById('paneTitle');
            const issueMatch = paneTitle?.textContent.match(/ISSUE (\d+)/);
            const currentIssueNumber = issueMatch ? parseInt(issueMatch[1]) : null;
            const theme = currentIssueNumber && issueThemes[currentIssueNumber] ? issueThemes[currentIssueNumber] : null;
            const themeColor = theme ? theme.primaryColor : '#FF8C00';
            const themeSecondary = theme ? theme.secondaryColor : '#FFB400';

            const key = `${currentIssueNumber}-${itemNumber}`;
            const files = itemFiles[key];
            if (!files) return;

            // Create or get files column
            let filesColumn = document.querySelector('.files-column.active');
            if (!filesColumn) {
                const container = document.querySelector(containerSelector);
                filesColumn = document.createElement('div');
                filesColumn.className = 'files-column active';
                container.appendChild(filesColumn);
            } else {
                filesColumn.innerHTML = '';
            }

            // Add breadcrumb
            const breadcrumb = document.createElement('div');
            breadcrumb.className = 'breadcrumb';
            breadcrumb.innerHTML = `
                <span class="breadcrumb-item" onclick="clearFilesColumnView()">ITEM ${itemNumber}</span>
                <span class="breadcrumb-separator">›</span>
                <span class="breadcrumb-item">FILES</span>
            `;
            filesColumn.appendChild(breadcrumb);

            // Create grid for image folders
            const fileGrid = document.createElement('div');
            fileGrid.style.cssText = `
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(90px, 1fr));
                grid-auto-rows: minmax(100px, auto);
                gap: 12px;
                padding: 12px;
                overflow-y: auto;
                flex: 1;
            `;

            // Add files as image folders
            files.forEach(file => {
                const folderItem = document.createElement('div');
                folderItem.className = 'image-folder-item';

                // Set sizing
                const sizeMap = {
                    small: 80,
                    medium: 100,
                    large: 130
                };
                const folderSize = sizeMap[file.size] || 100;

                folderItem.style.cssText = `
                    width: ${folderSize}px;
                    height: ${folderSize}px;
                `;

                // Set background image for image files using CSS variable
                if (file.type === 'image') {
                    folderItem.style.setProperty('--folder-bg', `url('${file.url}')`);
                } else {
                    // For text files, set gradient using theme colors
                    folderItem.style.background = `linear-gradient(135deg, ${themeColor} 0%, ${themeSecondary} 100%)`;
                }

                // Create label
                const label = document.createElement('div');
                label.className = 'image-folder-label';
                const fileName = file.name.replace(/\.[^/.]+$/, "");
                label.textContent = fileName;
                folderItem.appendChild(label);

                // Click to select
                folderItem.addEventListener('click', (e) => {
                    e.stopPropagation();
                    fileGrid.querySelectorAll('.image-folder-item').forEach(f => {
                        f.classList.remove('selected');
                    });
                    folderItem.classList.add('selected');
                });

                // Double-click to open ALL files in this item
                folderItem.addEventListener('dblclick', (e) => {
                    e.stopPropagation();
                    openAllFilePanes(itemNumber);
                });

                fileGrid.appendChild(folderItem);
            });

            filesColumn.appendChild(fileGrid);
        }

        function openAllFilePanes(itemNumber) {
            const key = `${currentIssueNumber}-${itemNumber}`;
            const files = itemFiles[key];
            if (!files) {
                console.log(`No files found for issue ${currentIssueNumber}, item ${itemNumber}`);
                return;
            }
            
            // Get the pane window dimensions to calculate good positions
            const paneWindow = document.querySelector('.pane-window');
            if (!paneWindow) return;
            
            const paneRect = paneWindow.getBoundingClientRect();
            const paneLeft = paneRect.left;
            const paneTop = paneRect.top;
            const paneWidth = paneRect.width;
            const paneHeight = paneRect.height;
            const centerX = paneLeft + paneWidth / 2;
            const centerY = paneTop + paneHeight / 2;
            
            // Open each file with calculated position
            files.forEach((file, index) => {
                setTimeout(() => {
                    // First file (index 0) - large and centered
                    if (index === 0) {
                        const position = {
                            x: centerX - 450, // Center horizontally
                            y: centerY - 300, // Move down further to prevent cutoff
                            z: 10050
                        };
                        createFloatingPanelAtPosition(file, itemNumber, position);
                    } else {
                        // Other files - smaller, scattered around the center
                        const angle = (index / (files.length - 1)) * Math.PI * 2;
                        const radius = 500;
                        const x = centerX + Math.cos(angle) * radius - 150;
                        const y = centerY + Math.sin(angle) * radius - 150;
                        
                        const position = {
                            x: Math.max(paneLeft + 20, Math.min(x, paneLeft + paneWidth - 300)),
                            y: Math.max(paneTop + 60, Math.min(y, paneTop + paneHeight - 200)),
                            z: 10010 + index * 10
                        };
                        createFloatingPanelAtPosition(file, itemNumber, position);
                    }
                }, index * 50); // 50ms stagger
            });
        }

        function createFloatingPanelAtPosition(file, itemNumber, position) {
            const container = document.getElementById('floatingPanelsContainer');
            if (!container) {
                console.error('Floating panels container not found!');
                return;
            }
            
            // Determine file type for color coding
            let fileType = 'document';
            if (file.type === 'image') {
                fileType = 'image';
            } else if (file.type === 'text' || (file.name && file.name.match(/\.(txt|md|text)$/i))) {
                fileType = 'text';
            } else if (file.name && file.name.match(/\.pdf$/i)) {
                fileType = 'pdf';
            } else if (file.name && file.name.match(/\.(mp3|wav|aac|flac|ogg)$/i)) {
                fileType = 'audio';
            } else if (file.name && file.name.match(/\.(mp4|avi|mov|mkv|webm)$/i)) {
                fileType = 'video';
            }
            
            // Get colors based on current issue theme
            const colors = getPanelColorsForIssue(currentIssueNumber);
            
            // Determine size based on z-index (main panel has z-index 10050)
            // Allow custom panel size via file.panelSize property
            let randomSize;
            if (file.panelSize) {
                randomSize = file.panelSize;
            } else if (position.z === 10050) {
                // Main/large panel - much bigger
                randomSize = { width: 1400, height: 1400 };
            } else {
                // Smaller secondary panels - increased sizes for better readability
                const smallSizes = [
                    { width: 480, height: 500 },
                    { width: 500, height: 480 },
                    { width: 460, height: 550 },
                    { width: 490, height: 520 },
                ];
                randomSize = smallSizes[Math.floor(Math.random() * smallSizes.length)];
            }
            
            // Use provided z-index for correct stacking order
            const zIndex = position.z;
            
            // Create panel element
            const panel = document.createElement('div');
            panel.className = 'file-panel';
            panel.id = `panel-${panelCounter++}`;
            panel.style.left = position.x + 'px';
            panel.style.top = position.y + 'px';
            panel.style.zIndex = zIndex;
            panel.style.width = randomSize.width + 'px';
            panel.style.maxHeight = randomSize.height + 'px';
            
            // Set custom color properties
            panel.style.setProperty('--panel-border-color', colors.border);
            panel.style.setProperty('--panel-glow-color-1', colors.glow1);
            panel.style.setProperty('--panel-glow-color-2', colors.glow2);
            panel.style.setProperty('--panel-bg-gradient', colors.bg);
            panel.style.setProperty('--panel-shadow-color', colors.shadow);

            // Apply custom panel styles if provided
            if (file.panelStyle) {
                Object.assign(panel.style, file.panelStyle);
            }
            
            // File type determination and content generation
            let contentHTML = '';
            
            if (file.type === 'image') {
                if (file.url) {
                    // Create image element to measure dimensions for auto-sizing
                    const img = new Image();
                    img.onload = function() {
                        // Calculate panel size based on image aspect ratio
                        const imgAspectRatio = this.width / this.height;
                        
                        // Variable image sizes - more differentiation in sizes and proportions
                        const imageSizes = [
                            { maxW: 180, maxH: 200 }, // small square
                            { maxW: 150, maxH: 280 }, // very tall/narrow
                            { maxW: 320, maxH: 180 }, // wide panoramic
                            { maxW: 200, maxH: 250 }, // medium portrait
                            { maxW: 280, maxH: 200 }, // medium landscape
                            { maxW: 140, maxH: 220 }, // small tall
                            { maxW: 260, maxH: 160 }, // wide
                            { maxW: 170, maxH: 240 }, // tall portrait
                            { maxW: 240, maxH: 240 }, // larger square
                            { maxW: 160, maxH: 160 }, // tiny square
                            { maxW: 300, maxH: 170 }, // extra wide
                            { maxW: 190, maxH: 280 }, // extra tall
                        ];
                        
                        // Pick a random size
                        const sizeChoice = imageSizes[Math.floor(Math.random() * imageSizes.length)];
                        
                        let imgWidth = sizeChoice.maxW;
                        let imgHeight = imgWidth / imgAspectRatio;
                        
                        if (imgHeight > sizeChoice.maxH) {
                            imgHeight = sizeChoice.maxH;
                            imgWidth = imgHeight * imgAspectRatio;
                        }
                        
                        // Add space for caption, padding, and header
                        const totalPanelWidth = imgWidth + 40; // increased padding
                        const totalPanelHeight = imgHeight + 120; // more space for caption + padding + header
                        
                        panel.style.width = totalPanelWidth + 'px';
                        panel.style.maxHeight = totalPanelHeight + 'px';
                    };
                    img.src = file.url;
                    
                    contentHTML = `
                        <img src="${file.url}" class="panel-image" alt="${file.name}">
                        ${file.caption ? `<div class="panel-image-caption">${file.caption}</div>` : ''}
                    `;
                }
            } else if (file.type === 'text' || (file.name && file.name.match(/\.(txt|md|text)$/i))) {
                const textContent = file.content || `[Text file: ${file.name}]`;
                contentHTML = `<div class="panel-text">${textContent}</div>`;
            } else if (file.name && file.name.match(/\.pdf$/i)) {
                contentHTML = `<div class="panel-pdf">📄 PDF</div>`;
            } else if (file.name && file.name.match(/\.(mp3|wav|aac|flac|ogg)$/i)) {
                const bars = Array(8).fill(0).map((_, i) => 
                    `<div class="audio-bar" style="animation-delay: ${i * 0.05}s;"></div>`
                ).join('');
                contentHTML = `
                    <div class="audio-waveform">${bars}</div>
                `;
            } else if (file.name && file.name.match(/\.(mp4|avi|mov|mkv|webm)$/i)) {
                contentHTML = `<div class="panel-video">▶</div>`;
            }
            
            // Build panel HTML
            panel.innerHTML = `
                <div class="panel-header">
                    <div class="panel-controls">
                        <button class="panel-control-btn close" title="Close"></button>
                        <button class="panel-control-btn minimize" title="Minimize"></button>
                        <button class="panel-control-btn maximize" title="Fullscreen"></button>
                    </div>
                </div>
                <div class="panel-content">
                    ${contentHTML}
                </div>
                <div class="resize-handle right"></div>
                <div class="resize-handle bottom"></div>
                <div class="resize-handle corner"></div>
            `;
            
            // Add to container
            container.appendChild(panel);
            
            // Add event listeners for buttons
            const closeBtn = panel.querySelector('.panel-control-btn.close');
            const maxBtn = panel.querySelector('.panel-control-btn.maximize');
            
            closeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                closeFilePanel(panel.id);
            });
            
            maxBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                togglePanelFullscreen(panel.id);
            });
            
            // Make draggable
            makeElementDraggable(panel);
            
            // Store the size info on the file object for thumbnail matching
            file.panelSize = randomSize;
        }

        function openFileWithSize(itemNumber, fileId, sizeHint) {
            console.log('openFileWithSize called:', itemNumber, fileId, sizeHint);
            const key = `${currentIssueNumber}-${itemNumber}`;
            const files = itemFiles[key];
            if (!files) {
                console.error('No files found for issue', currentIssueNumber, 'item:', itemNumber);
                return;
            }

            const file = files.find(f => f.id === fileId);
            if (!file) {
                console.error('File not found with id:', fileId);
                return;
            }

            console.log('Creating floating panel for file:', file);
            // Create floating panel
            createFloatingPanel(file, itemNumber);
        }

        let panelCounter = 0;
        let maxZIndex = 10000;

        // Panel size options - much smaller with bigger differences
        const panelSizeOptions = [
            { width: 200, height: 180, label: 'tiny' },
            { width: 240, height: 200, label: 'small' },
            { width: 160, height: 280, label: 'narrow-tall' },
            { width: 280, height: 160, label: 'wide-short' },
            { width: 220, height: 240, label: 'small-square' },
            { width: 180, height: 140, label: 'very-small' },
            { width: 300, height: 220, label: 'medium-wide' },
            { width: 160, height: 320, label: 'very-tall' },
        ];

        function createFloatingPanel(file, itemNumber) {
            const container = document.getElementById('floatingPanelsContainer');
            if (!container) {
                console.error('Floating panels container not found!');
                return;
            }
            
            // Generate random position
            const minX = 50;
            const minY = 150;
            const maxX = window.innerWidth - 200;
            const maxY = window.innerHeight - 200;
            
            const x = Math.random() * (maxX - minX) + minX;
            const y = Math.random() * (maxY - minY) + minY;
            
            // Generate VARIABLE sizes (much smaller)
            const randomSize = panelSizeOptions[Math.floor(Math.random() * panelSizeOptions.length)];
            
            // Always use the HIGHEST z-index so new panels appear on top
            maxZIndex += 10;
            const zIndex = maxZIndex;
            
            // Create panel element
            const panel = document.createElement('div');
            panel.className = 'file-panel';
            panel.id = `panel-${panelCounter++}`;
            panel.style.left = x + 'px';
            panel.style.top = y + 'px';
            panel.style.zIndex = zIndex;
            panel.style.width = randomSize.width + 'px';
            panel.style.maxHeight = randomSize.height + 'px';
            
            // File type determination and content generation
            let fileType = 'document';
            let contentHTML = '';
            
            if (file.type === 'image') {
                fileType = 'image';
                if (file.url) {
                    // Create image element to measure dimensions
                    const img = new Image();
                    img.onload = function() {
                        // Calculate minimum panel size based on image aspect ratio
                        const imgAspectRatio = this.width / this.height;
                        // Base on a reasonable minimum but respect aspect ratio
                        const maxImgWidth = 280;
                        const maxImgHeight = 240;
                        
                        let imgWidth = maxImgWidth;
                        let imgHeight = imgWidth / imgAspectRatio;
                        
                        if (imgHeight > maxImgHeight) {
                            imgHeight = maxImgHeight;
                            imgWidth = imgHeight * imgAspectRatio;
                        }
                        
                        // Add space for caption and padding
                        const panelWidth = Math.max(200, imgWidth + 30);
                        const panelHeight = Math.max(180, imgHeight + 70); // extra for caption
                        
                        panel.style.width = panelWidth + 'px';
                        panel.style.maxHeight = panelHeight + 'px';
                    };
                    img.src = file.url;
                    
                    contentHTML = `
                        <img src="${file.url}" class="panel-image" alt="${file.name}">
                        ${file.caption ? `<div class="panel-image-caption">${file.caption}</div>` : ''}
                    `;
                }
            } else if (file.type === 'text' || (file.name && file.name.match(/\.(txt|md|text)$/i))) {
                fileType = 'text';
                const textContent = file.content || `[Text file: ${file.name}]`;
                contentHTML = `<div class="panel-text">${textContent}</div>`;
            } else if (file.name && file.name.match(/\.pdf$/i)) {
                fileType = 'pdf';
                contentHTML = `<div class="panel-pdf">📄 PDF</div>`;
            } else if (file.name && file.name.match(/\.(mp3|wav|aac|flac|ogg)$/i)) {
                fileType = 'audio';
                const bars = Array(8).fill(0).map((_, i) => 
                    `<div class="audio-bar" style="animation-delay: ${i * 0.05}s;"></div>`
                ).join('');
                contentHTML = `
                    <div class="audio-waveform">${bars}</div>
                `;
            } else if (file.name && file.name.match(/\.(mp4|avi|mov|mkv|webm)$/i)) {
                fileType = 'video';
                contentHTML = `<div class="panel-video">▶</div>`;
            }

            // Build panel HTML
            panel.innerHTML = `
                <div class="panel-header">
                    <div class="panel-controls">
                        <button class="panel-control-btn close" title="Close"></button>
                        <button class="panel-control-btn minimize" title="Minimize"></button>
                        <button class="panel-control-btn maximize" title="Fullscreen"></button>
                    </div>
                </div>
                <div class="panel-content">
                    ${contentHTML}
                </div>
                <div class="resize-handle right"></div>
                <div class="resize-handle bottom"></div>
                <div class="resize-handle cornxer"></div>
            `;
            
            // Add event listeners for buttons
            const closeBtn = panel.querySelector('.panel-control-btn.close');
            const maxBtn = panel.querySelector('.panel-control-btn.maximize');
            
            closeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                closeFilePanel(panel.id);
            });
            
            maxBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                togglePanelFullscreen(panel.id);
            });
            
            // Add to container
            container.appendChild(panel);

            // Make draggable
            makeElementDraggable(panel);

            // Store the size info on the file object for thumbnail matching
            file.panelSize = randomSize;
        }

        function closeFilePanel(panelId) {
            const panel = document.getElementById(panelId);
            if (panel) {
                panel.remove();
            }
        }

        function togglePanelFullscreen(panelId) {
            const panel = document.getElementById(panelId);
            if (!panel) return;
            
            panel.classList.toggle('fullscreen');
            
            // Store original position/size if entering fullscreen
            if (panel.classList.contains('fullscreen')) {
                if (!panel.dataset.origLeft) {
                    panel.dataset.origLeft = panel.style.left;
                    panel.dataset.origTop = panel.style.top;
                    panel.dataset.origWidth = panel.style.width;
                    panel.dataset.origHeight = panel.style.maxHeight;
                }
            } else {
                // Restore original position/size when exiting fullscreen
                if (panel.dataset.origLeft) {
                    panel.style.left = panel.dataset.origLeft;
                    panel.style.top = panel.dataset.origTop;
                    panel.style.width = panel.dataset.origWidth;
                    panel.style.maxHeight = panel.dataset.origHeight;
                }
            }
        }

        let draggedElement = null;
        let dragOffsetX = 0;
        let dragOffsetY = 0;
        let resizeMode = null;
        let resizeStartX = 0;
        let resizeStartY = 0;
        let resizeStartWidth = 0;
        let resizeStartHeight = 0;

        function makeElementDraggable(element) {
            const header = element.querySelector('.panel-header');
            
            // Dragging from header
            header.addEventListener('mousedown', (e) => {
                draggedElement = element;
                dragOffsetX = e.clientX - element.offsetLeft;
                dragOffsetY = e.clientY - element.offsetTop;
                
                element.classList.add('dragging');
                element.style.cursor = 'grabbing';
                
                // Bring panel to top when dragging starts
                maxZIndex += 10;
                element.style.zIndex = maxZIndex;
                
                document.addEventListener('mousemove', dragElement);
                document.addEventListener('mouseup', stopDragging);
            });

            // Resizing from edges
            const resizeHandles = element.querySelectorAll('.resize-handle');
            resizeHandles.forEach(handle => {
                handle.addEventListener('mousedown', (e) => {
                    e.preventDefault();
                    
                    resizeMode = handle.className.split(' ')[1]; // 'right', 'bottom', or 'corner'
                    resizeStartX = e.clientX;
                    resizeStartY = e.clientY;
                    resizeStartWidth = element.offsetWidth;
                    resizeStartHeight = element.offsetHeight;
                    
                    element.classList.add('dragging');
                    
                    // Bring to top
                    maxZIndex += 10;
                    element.style.zIndex = maxZIndex;
                    
                    document.addEventListener('mousemove', resizeElement);
                    document.addEventListener('mouseup', stopResizing);
                });
            });
        }

        function dragElement(e) {
            if (!draggedElement) return;
            
            const x = e.clientX - dragOffsetX;
            const y = e.clientY - dragOffsetY;
            
            draggedElement.style.left = x + 'px';
            draggedElement.style.top = y + 'px';
        }

        function resizeElement(e) {
            if (!resizeMode) return;
            
            const deltaX = e.clientX - resizeStartX;
            const deltaY = e.clientY - resizeStartY;
            
            let newWidth = resizeStartWidth;
            let newHeight = resizeStartHeight;
            
            if (resizeMode === 'right' || resizeMode === 'corner') {
                newWidth = Math.max(160, resizeStartWidth + deltaX); // minimum width
            }
            
            if (resizeMode === 'bottom' || resizeMode === 'corner') {
                newHeight = Math.max(140, resizeStartHeight + deltaY); // minimum height
            }
            
            draggedElement.style.width = newWidth + 'px';
            draggedElement.style.maxHeight = newHeight + 'px';
        }

        function stopDragging() {
            if (draggedElement) {
                draggedElement.classList.remove('dragging');
                draggedElement.style.cursor = 'grab';
                draggedElement = null;
            }
            
            document.removeEventListener('mousemove', dragElement);
            document.removeEventListener('mouseup', stopDragging);
        }

        function stopResizing() {
            if (draggedElement) {
                draggedElement.classList.remove('dragging');
                draggedElement = null;
            }
            resizeMode = null;
            
            document.removeEventListener('mousemove', resizeElement);
            document.removeEventListener('mouseup', stopResizing);
        }

        // ============================================
        // FILE PREVIEW CLOSE & NAVIGATION
        // ============================================

        function clearFilesColumnView() {
            const filesColumn = document.querySelector('.files-column.active');
            if (filesColumn) {
                filesColumn.remove();
            }
        }

        // Icon view for Item folder (shows files as icon folders)
        function displayFilesInIconView(itemNumber, containerSelector) {
            const key = `${currentIssueNumber}-${itemNumber}`;
            const files = itemFiles[key];
            if (!files) return;

            const container = document.querySelector(containerSelector);
            container.innerHTML = '';

            // Pre-assign random panel sizes to each file so thumbnails match
            files.forEach(file => {
                file.panelSize = panelSizeOptions[Math.floor(Math.random() * panelSizeOptions.length)];
            });

            // Update the pane title with breadcrumb navigation using current issue theme
            const paneTitle = document.getElementById('paneTitle');
            const theme = issueThemes[currentIssueNumber];
            const primaryColor = theme ? theme.primaryColor : '#FF8C00';

            // Create breadcrumb with minimal style - entire thing is clickable to go back
            paneTitle.innerHTML = `<span style="cursor: pointer; display: inline-flex; align-items: center; gap: 8px; transition: all 0.2s ease;" id="navBreadcrumb">
                <span style="color: var(--theme-primary, ${primaryColor}); opacity: 0.7;">ISSUE ${currentIssueNumber}</span>
                <span style="color: var(--theme-primary, ${primaryColor}); opacity: 0.4;">›</span>
                <span style="color: var(--theme-primary, ${primaryColor});">ITEM ${itemNumber}</span>
            </span>`;

            const breadcrumb = document.getElementById('navBreadcrumb');
            breadcrumb.addEventListener('click', exitIconFolderView);
            breadcrumb.addEventListener('mouseover', () => {
                // breadcrumb.style.filter = `drop-shadow(0 0 12px ${theme ? theme.hoverGlow : 'rgba(255, 140, 0, 0.6)'})`;
            });
            breadcrumb.addEventListener('mouseout', () => {
                breadcrumb.style.filter = 'none';
            });

            // Create file grid view
            const fileGridView = document.createElement('div');
            fileGridView.className = 'file-grid-view active';

            // Grid of files
            const grid = document.createElement('div');
            grid.className = 'file-grid';

            files.forEach(file => {
                const fileItem = document.createElement('div');
                fileItem.className = 'file-item';
                
                // Determine file type
                let fileTypeForClass = 'document';
                
                if (file.type === 'image') {
                    fileTypeForClass = 'image';
                } else if (file.name && file.name.match(/\.(txt|md|text)$/i)) {
                    fileTypeForClass = 'text';
                } else if (file.name && file.name.match(/\.(pdf)$/i)) {
                    fileTypeForClass = 'pdf';
                } else if (file.name && file.name.match(/\.(mp3|wav|aac|flac|ogg)$/i)) {
                    fileTypeForClass = 'audio';
                } else if (file.name && file.name.match(/\.(mp4|avi|mov|mkv|webm)$/i)) {
                    fileTypeForClass = 'video';
                } else if (file.type === 'folder') {
                    fileTypeForClass = 'folder';
                }
                
                fileItem.classList.add(fileTypeForClass);

                // Icon wrapper with proportions matching the panel size
                const iconWrapper = document.createElement('div');
                iconWrapper.className = 'file-icon-wrapper';
                
                // Calculate aspect ratio based on panel size
                if (file.panelSize) {
                    const aspectRatio = file.panelSize.width / file.panelSize.height;
                    iconWrapper.style.aspectRatio = aspectRatio;
                }
                
                // For image files, set background image
                if (fileTypeForClass === 'image' && file.url) {
                    iconWrapper.style.backgroundImage = `url('${file.url}')`;
                    iconWrapper.style.backgroundSize = 'cover';
                    iconWrapper.style.backgroundPosition = 'center';
                }
                
                // Type badge
                const badge = document.createElement('div');
                badge.className = 'file-type-badge';
                
                const badgeTexts = {
                    image: 'IMG',
                    text: 'TXT',
                    pdf: 'PDF',
                    audio: 'MP3',
                    video: 'VID',
                    document: 'DOC',
                    folder: 'FOL'
                };
                
                badge.textContent = badgeTexts[fileTypeForClass] || 'FILE';
                iconWrapper.appendChild(badge);

                // Label
                const label = document.createElement('div');
                label.className = 'file-label';
                const fileName = file.name.replace(/\.[^/.]+$/, "");
                label.textContent = fileName;

                fileItem.appendChild(iconWrapper);
                fileItem.appendChild(label);

                // Click to select
                fileItem.addEventListener('click', () => {
                    document.querySelectorAll('.file-item').forEach(f => f.classList.remove('selected'));
                    fileItem.classList.add('selected');
                });

                // Double-click to open
                fileItem.addEventListener('dblclick', (e) => {
                    console.log('Double-click detected on file:', file.name, file);
                    openFileWithSize(itemNumber, file.id, file.size);
                });

                grid.appendChild(fileItem);
            });

            fileGridView.appendChild(grid);
            container.appendChild(fileGridView);
            currentItemFolder = itemNumber;
            currentViewTypeInFolder = 'icons';
        }

        function exitIconFolderView() {
            const fileGridView = document.querySelector('.file-grid-view.active');
            if (fileGridView) {
                fileGridView.remove();
            }
            // Restore original pane title
            const paneTitle = document.getElementById('paneTitle');
            paneTitle.textContent = 'ISSUE CONTENTS';
            currentItemFolder = null;
        }

        // ============================================
        // SCREENSAVER SYSTEM - BOUNCING FOLDERS
        // ============================================
        
        let screensaverTimeout;
        let screensaverActive = false;
        const SCREENSAVER_DELAY = 30000; // 30 seconds
        const screensaverEl = document.getElementById('screensaver');
        let screensaverFolders = [];
        let animationFrameId;

        // Double-click 's' key to trigger screensaver
        let lastSKeyTime = 0;

        function resetScreensaverTimer() {
            if (screensaverActive) {
                deactivateScreensaver();
            }
            
            clearTimeout(screensaverTimeout);
            screensaverTimeout = setTimeout(() => {
                activateScreensaver();
            }, SCREENSAVER_DELAY);
        }

        function activateScreensaver() {
            if (screensaverActive) return;
            screensaverActive = true;
            screensaverEl.classList.add('active');
            screensaverEl.innerHTML = '';
            screensaverStartTime = Date.now();

            // Apply issue-specific screensaver theme if in an issue
            if (currentIssueNumber && issueThemes[currentIssueNumber]) {
                const theme = issueThemes[currentIssueNumber];
                screensaverEl.style.background = theme.backgroundColor;
                screensaverEl.classList.add(`screensaver-issue-${currentIssueNumber}`);
            } else {
                // Neutral desktop screensaver
                screensaverEl.style.background = '#FFFFFF';
                screensaverEl.className = 'screensaver active';
            }

            // Clone folder elements from current context (issue pane or desktop)
            let foldersToClone;
            if (currentIssueNumber && document.querySelector('.issue-pane.active')) {
                // If we're in an issue, clone folders from the active issue pane
                foldersToClone = document.querySelectorAll('.issue-pane.active .folder-item');
            } else {
                // Otherwise clone from main desktop
                foldersToClone = document.querySelectorAll('.folders-container .folder-item');
            }

            screensaverFolders = [];

            foldersToClone.forEach((originalFolder, index) => {
                // Clone the folder element
                const folderClone = originalFolder.cloneNode(true);
                folderClone.classList.add('screensaver-folder');
                folderClone.classList.remove('dragging', 'selected', 'nearby-dragging');
                
                // Get the folder dimensions
                const icon = folderClone.querySelector('.folder-icon');
                const iconWidth = icon ? (icon.offsetWidth || 120) : 120;
                const iconHeight = icon ? (icon.offsetHeight || 120) : 120;
                
                // Random starting position
                const folderData = {
                    element: folderClone,
                    x: Math.random() * (window.innerWidth - iconWidth),
                    y: Math.random() * (window.innerHeight - iconHeight),
                    vx: 0,
                    vy: 0,
                    width: iconWidth,
                    height: iconHeight + 60
                };
                
                // Position the folder
                folderClone.style.left = folderData.x + 'px';
                folderClone.style.top = folderData.y + 'px';
                
                screensaverEl.appendChild(folderClone);
                screensaverFolders.push(folderData);
            });
            
            // Start animation loop
            animateScreensaver();
        }

        function deactivateScreensaver() {
            if (!screensaverActive) return;
            screensaverActive = false;
            screensaverEl.classList.remove('active');
            
            // Clear all folders
            screensaverEl.innerHTML = '';
            screensaverFolders = [];
            
            // Cancel animation
            if (animationFrameId) {
                cancelAnimationFrame(animationFrameId);
            }
        }

        let screensaverStartTime = Date.now();
        
        function animateScreensaver() {
            if (!screensaverActive) return;

            const now = Date.now();
            const timeElapsed = (now - screensaverStartTime) / 1000; // seconds

            // ISSUE-SPECIFIC MOVEMENT PARAMETERS
            let baseSpeed, turbulence, chaosLevel, bounceEnergy, movementStyle;

            switch(currentIssueNumber) {
                case 1: // Black Box - Sharp, mechanical, precise bounces
                    baseSpeed = 5;
                    turbulence = 0;
                    bounceEnergy = -1; // Perfect reflection
                    movementStyle = 'mechanical';
                    break;
                case 2: // White Box - Slow, gentle, floating
                    baseSpeed = 1.5;
                    turbulence = 0.1;
                    bounceEnergy = -0.95; // Slight damping
                    movementStyle = 'gentle';
                    break;
                case 3: // Pop Art - Fast, snappy, energetic
                    baseSpeed = 6;
                    turbulence = 0.5;
                    bounceEnergy = -1.2; // Extra bounce
                    movementStyle = 'snappy';
                    break;
                case 4: // McLuhan - Glitchy, stuttering, digital
                    baseSpeed = 4;
                    turbulence = 0.8;
                    bounceEnergy = -1;
                    movementStyle = 'glitchy';
                    break;
                case 5: // Minimalism - Grid-based, precise, slow
                    baseSpeed = 2;
                    turbulence = 0;
                    bounceEnergy = -1;
                    movementStyle = 'grid';
                    break;
                case 6: // Performance - Dramatic, sweeping, theatrical
                    baseSpeed = 4.5;
                    turbulence = 0.4;
                    bounceEnergy = -1.1;
                    movementStyle = 'theatrical';
                    break;
                case 7: // British - Refined, steady, dignified
                    baseSpeed = 2.5;
                    turbulence = 0.15;
                    bounceEnergy = -0.98;
                    movementStyle = 'refined';
                    break;
                case 8: // Fluxus - Chaotic, unpredictable, random
                    baseSpeed = 3 + Math.random() * 4;
                    turbulence = 1.5;
                    bounceEnergy = -0.8 - Math.random() * 0.4;
                    movementStyle = 'chaotic';
                    break;
                case 9: // Psychedelic - Flowing, wavy, trippy
                    chaosLevel = Math.min(timeElapsed / 10, 0.3);
                    baseSpeed = 3.5 + chaosLevel * 1;
                    turbulence = 0.3 + chaosLevel * 0.2;
                    bounceEnergy = -1;
                    movementStyle = 'psychedelic';
                    break;
                case 10: // Japanese - Zen, smooth, flowing
                    baseSpeed = 2.2;
                    turbulence = 0.05;
                    bounceEnergy = -1;
                    movementStyle = 'zen';
                    break;
                default: // Neutral desktop - moderate
                    baseSpeed = 3;
                    turbulence = 0.2;
                    bounceEnergy = -1;
                    movementStyle = 'normal';
            }

            // Update each folder
            screensaverFolders.forEach((folder, i) => {
                // Initial velocity if not set
                if (folder.vx === 0 && folder.vy === 0) {
                    folder.vx = (Math.random() - 0.5) * 10;
                    folder.vy = (Math.random() - 0.5) * 10;
                }

                // Apply movement style-specific behaviors
                if (movementStyle === 'glitchy' && Math.random() < 0.05) {
                    // Sudden position jumps
                    folder.x += (Math.random() - 0.5) * 20;
                    folder.y += (Math.random() - 0.5) * 20;
                } else if (movementStyle === 'psychedelic') {
                    // Wavy sine-wave movement
                    folder.x += Math.sin(timeElapsed + i) * 0.5;
                    folder.y += Math.cos(timeElapsed + i) * 0.5;
                } else if (movementStyle === 'zen') {
                    // Slow curves
                    folder.x += Math.sin(timeElapsed * 0.5 + i) * 0.3;
                    folder.y += Math.cos(timeElapsed * 0.3 + i) * 0.3;
                } else if (movementStyle === 'grid' && Math.random() < 0.01) {
                    // Snap to grid occasionally
                    folder.x = Math.round(folder.x / 50) * 50;
                    folder.y = Math.round(folder.y / 50) * 50;
                }

                // Add turbulence
                if (turbulence > 0 && Math.random() < 0.03) {
                    folder.vx += (Math.random() - 0.5) * turbulence * 2;
                    folder.vy += (Math.random() - 0.5) * turbulence * 2;
                }

                // Apply speed
                folder.x += folder.vx * (baseSpeed / 3.5);
                folder.y += folder.vy * (baseSpeed / 3.5);

                // Bounce off edges
                if (folder.x < 0 || folder.x > window.innerWidth - folder.width) {
                    folder.vx *= bounceEnergy;
                    folder.vx += (Math.random() - 0.5) * turbulence;
                    folder.x = Math.max(0, Math.min(folder.x, window.innerWidth - folder.width));
                }
                if (folder.y < 0 || folder.y > window.innerHeight - folder.height) {
                    folder.vy *= bounceEnergy;
                    folder.vy += (Math.random() - 0.5) * turbulence;
                    folder.y = Math.max(0, Math.min(folder.y, window.innerHeight - folder.height));
                }

                folder.element.style.left = folder.x + 'px';
                folder.element.style.top = folder.y + 'px';
            });

            // ISSUE 9 COLLISION DETECTION - Psychedelic Flash
            if (currentIssueNumber === 9) {
                screensaverFolders.forEach((folder1, i) => {
                    screensaverFolders.forEach((folder2, j) => {
                        if (i >= j) return; // Avoid checking same pair twice

                        // Simple bounding box collision detection
                        const dx = folder1.x - folder2.x;
                        const dy = folder1.y - folder2.y;
                        const distance = Math.sqrt(dx * dx + dy * dy);
                        const minDistance = (folder1.width + folder2.width) / 2;

                        // If folders are colliding
                        if (distance < minDistance) {
                            // Add colliding class to both folders
                            folder1.element.classList.add('colliding');
                            folder2.element.classList.add('colliding');

                            // Remove the class after animation duration (0.6s)
                            setTimeout(() => {
                                folder1.element.classList.remove('colliding');
                                folder2.element.classList.remove('colliding');
                            }, 600);

                            // Optional: Make them bounce off each other
                            const angle = Math.atan2(dy, dx);
                            const force = (minDistance - distance) * 0.1;

                            folder1.vx += Math.cos(angle) * force;
                            folder1.vy += Math.sin(angle) * force;
                            folder2.vx -= Math.cos(angle) * force;
                            folder2.vy -= Math.sin(angle) * force;
                        }
                    });
                });
            }

            animationFrameId = requestAnimationFrame(animateScreensaver);
        }

        // Event listeners for activity detection
        document.addEventListener('mousemove', resetScreensaverTimer);
        document.addEventListener('mousedown', resetScreensaverTimer);
        document.addEventListener('keydown', resetScreensaverTimer);
        document.addEventListener('touchstart', resetScreensaverTimer);
        document.addEventListener('wheel', resetScreensaverTimer);

        // Click on screensaver to dismiss
        screensaverEl.addEventListener('click', () => {
            resetScreensaverTimer();
        });

        // Start the timer when page loads
        resetScreensaverTimer();

        // ============================================
        // LOGO GLITCH ON MOUSE MOVEMENT
        // ============================================
        
        const logo = document.getElementById('logo');
        let lastMouseX = 0;
        let lastMouseY = 0;
        let logoGlitchTimeout;

        document.addEventListener('mousemove', (e) => {
            if (!logo) return;
            
            const deltaX = Math.abs(e.clientX - lastMouseX);
            const deltaY = Math.abs(e.clientY - lastMouseY);
            const totalMovement = deltaX + deltaY;
            
            // Trigger glitch on significant mouse movement
            if (totalMovement > 100) {
                // Prevent too frequent triggers
                clearTimeout(logoGlitchTimeout);
                logoGlitchTimeout = setTimeout(() => {
                    logo.classList.add('glitch');
                    setTimeout(() => {
                        logo.classList.remove('glitch');
                    }, 500);
                }, 100);
                
                lastMouseX = e.clientX;
                lastMouseY = e.clientY;
            }
        });

        // Also trigger on click
        if (logo) {
            logo.addEventListener('click', (e) => {
                e.preventDefault();
                logo.classList.add('glitch');
                setTimeout(() => {
                    logo.classList.remove('glitch');
                }, 500);
            });
        }

        // ESC key to close all floating panels
        // Double-click 's' key to trigger screensaver
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const allPanels = document.querySelectorAll('.file-panel');
                allPanels.forEach(panel => {
                    panel.style.opacity = '0';
                    panel.style.pointerEvents = 'none';
                    setTimeout(() => {
                        panel.remove();
                    }, 300);
                });

                // Also close file preview if open
                const preview = document.querySelector('.file-preview-panel');
                if (preview) {
                    preview.classList.remove('active');
                }
            }

            // Double-click 's' to activate screensaver
            if (e.key === 's') {
                const currentTime = Date.now();
                activateScreensaver();
                lastSKeyTime = currentTime;
            }
        });

        // Initialize
        initDesktop();

        // Handle window resize - reinitialize folders with new sizes
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                // Reinitialize desktop folders with new responsive sizes
                const desktopContainer = document.getElementById('foldersContainer');
                if (desktopContainer) {
                    desktopContainer.innerHTML = '';
                    initDesktop();
                }
                
                // Reinitialize pane folders if pane is open
                const paneContainer = document.getElementById('paneFoldersContainer');
                if (paneContainer && currentViewMode === 'icons') {
                    // Reapply responsive scaling to existing folders
                    reorganizeAsIcons(paneContainer);
                }
            }, 250); // Debounce resize events
        });