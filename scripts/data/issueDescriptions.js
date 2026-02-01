// ------------------------------------------------------------
// issueDescriptions.js
// Issue descriptions shown in panels
// Lines 2995-3058 from script-old.js
// ------------------------------------------------------------

// Issue descriptions - shown in collapsible panel when opening each issue
const issueDescriptions = {
    1: {
        label: 'NO.1',
        title: 'The Ski/Culture Issue',
        date: '1965',
        description: 'Nine unnumbered items, including advertisements folder. Designed by George Lois, Tom Courtos, and Ralph Tuzzo. Published 1965 by Roaring Fork Press, NYC. A black hinged box (9-1/2 by 12-1/2 by 3/4 inches) containing diverse topics—from jazz perspectives and winter sports to wildlife and design.'
    },
    2: {
        label: 'NO.2',
        title: 'The White Box',
        date: '1966',
        description: 'Seven unnumbered items; no advertisements. Designed by Frank Kirk, with Tony Angotti. Published 1966 by Roaring Fork Press, NYC. A white hinged box containing essays on Scriabin, phonograph recordings, articles about skiing and mountain life, and excerpts from the Aspen Film Conference.'
    },
    3: {
        label: 'NO.3',
        title: 'The Pop Art Issue',
        date: 'December 1966',
        description: 'Eleven items, all but two of them numbered (items 9 and 10 unnumbered in the original), plus loose advertisements. Designed by Andy Warhol and David Dalton. Published December 1966 by Roaring Fork Press, NYC.'
    },
    4: {
        label: 'NO.4',
        title: 'The McLuhan Issue',
        date: 'Spring 1967',
        description: 'Nine numbered components. Designed by Quentin Fiore. A hinged box illustrated with circuit board imagery, centering on Marshall McLuhan\'s media theory: "All media work us over completely."'
    },
    5: {
        label: 'NO.5+6',
        title: 'The Minimalism Issue',
        date: 'Fall-Winter 1967',
        description: 'Twenty-eight numbered items. Edited and designed by Brian O\'Doherty. A two-piece white box (8-1/4 by 8-1/4 by 2-1/8 inches) containing essays, recordings, cardboard models, and a super-8 film reel.'
    },
    6: {
        label: 'NO.6A',
        title: 'The Performance Art Issue',
        date: 'Winter 1968-69',
        description: 'Fifteen items; no advertisements. Edited by Jon Hendricks. Focused on performance art with contributions documenting experimental performances at the Judson Gallery, October 1967.'
    },
    7: {
        label: 'NO.7',
        title: 'The British Issue',
        date: 'Spring-Summer 1970',
        description: 'Fourteen numbered items. Edited by Mario Amaya, designed by John Kosh. Box designed by Richard Smith. British-focused edition including sewing patterns, essays, a coloring book, vinyl recordings, and works by John Lennon, Yoko Ono, and David Hockney.'
    },
    8: {
        label: 'NO.8',
        title: 'The Fluxus Issue',
        date: 'Fall-Winter 1970-71',
        description: 'Fourteen numbered items; no advertisements. Edited by Dan Graham, designed by George Maciunas. A unified collection of Fluxus and experimental art featuring Philip Glass, La Monte Young, Jackson MacLow, and Robert Smithson.'
    },
    9: {
        label: 'NO.9',
        title: 'The Psychedelic Issue',
        date: 'Winter-Spring 1971',
        description: 'Thirteen numbered items. Edited by Angus MacLise and Hetty MacLise. Multimedia content including visual art, photography, musical scores, poetry, and phonograph recordings.'
    },
    10: {
        label: 'NO.10',
        title: 'The Asia Issue',
        date: '1971',
        description: 'Fifteen numbered items; no advertisements. Themed around Asian art and culture with Chinese landscape paintings, Indian and Tibetan art, Japanese screens, and Zen philosophical texts.'
    }
};

// Helper function to get the display label for an issue number
function getIssueLabel(issueNumber) {
    const issueData = issueDescriptions[issueNumber];
    return issueData ? issueData.label : `Issue ${issueNumber}`;
}

