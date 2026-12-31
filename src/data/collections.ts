// The Conditions of Progress. The path, its chapters and the words around it. Which essays stand on it is read from their own front matter, so nothing unpublished is named here.
export const CONDITIONS = {
  id: 'conditions-of-progress',
  title: 'The Conditions of Progress',
  line: 'Reflections on technology, human ambition, and the world we could build.',
  question: 'Why do some technological breakthroughs become transformative realities, while others never escape the laboratory, the pitch deck, or the prototype?',
  letter: [
    'I spent several years close to a technology that worked. The computers sat in a bath of clear oil, without fans, and the physics was on our side. It was also rare, and it had been rare since the 1980s. For a long time I took this for a delay. I now think it was the subject.',
    'California gave me the same question from the other side. For a year and a half I lived among people who invent for a living, in a region that can finance almost anything and has trouble finishing a railway. I came home with the feeling that we are generous with the word breakthrough, and careless about everything that has to happen after it.',
    'These essays are about that everything: machines, permits, homes, visas, second chances, spare parts, trust. My reports say what I saw. Here I say what I make of it, and at the end of each essay, what would prove me wrong.',
  ],
  // From the summit of an invention down to ordinary life.
  ends: ['It works once', 'It works everywhere'],
  chapters: {
    distance: { title: 'The distance', line: 'Between a thing that works and a thing that matters.' },
    matter: { title: 'Matter', line: 'What intelligence weighs, draws and gives off.' },
    ground: { title: 'Ground', line: 'Tracks, permits and front doors.' },
    people: { title: 'People', line: 'Who gets to try, where, and how many times.' },
    together: { title: 'Together', line: 'Systems that hold, and people who agree.' },
  } as Record<string, { title: string; line: string }>,
};
/** The ten places on the descent, in units of a 1000 by 360 sheet. The last stretch is the longest. */
export const PATH: [number, number][] = [[92, 62], [168, 104], [246, 128], [330, 186], [412, 206], [506, 246], [598, 262], [700, 288], [806, 300], [918, 312]];

/** The essay offered to someone who has never been here. */
export const START = 'intelligence-is-becoming-abundant-infrastructure-is-not';
/** Three short ways through the library, each in reading order. */
export const WAYS = [
  { title: 'From the machine room', line: 'For those who like to know what a thing weighs.', slugs: ['what-an-immersion-tank-taught-me-about-ai', START, 'can-more-computing-mean-less-environmental-damage'] },
  { title: 'About the people who try', line: 'Who is allowed to, where, and what a refusal costs.', slugs: ['what-silicon-valley-taught-me-about-ambition', 'the-economics-of-being-allowed-to-fail', 'human-potential-does-not-have-a-passport'] },
  { title: 'Between two continents', line: 'What each could borrow from the other, without the flattery.', slugs: ['the-last-mile-of-progress', 'why-we-can-build-artificial-intelligence-but-not-a-railway', 'what-europe-can-learn-from-californias-culture-of-experimentation'] },
];
/** The four questions that hold the essays together. They order this page only: the subjects of the site are elsewhere, and unchanged. An essay named nowhere here falls under the last heading. */
export const PILLARS = [
  { id: 'physical', title: 'The physical foundations of progress', question: 'What does a machine need around it before it is of any use?',
    path: ['the-last-mile-of-progress', START, 'can-more-computing-mean-less-environmental-damage'],
    notes: ['what-an-immersion-tank-taught-me-about-ai', 'the-future-will-not-run-entirely-in-the-cloud', 'the-people-who-build-civilization-rarely-become-famous', 'we-are-living-through-the-second-age-of-engineering', 'highway-1-the-road-that-defines-california', 'a-climate-fellowship-in-the-middle-of-the-ai-boom'] },
  { id: 'institutions', title: 'The institutions of progress', question: 'Who has to say yes, and what would help them to say it well?',
    path: ['why-we-can-build-artificial-intelligence-but-not-a-railway', 'housing-is-innovation-infrastructure', 'what-europe-can-learn-from-californias-culture-of-experimentation'],
    notes: ['judging-innovation-beyond-the-pitch', 'reading-about-power-at-stanford', 'berkeley-is-not-stanford', 'the-invisible-university-of-silicon-valley', 'what-californias-vineyards-can-teach-silicon-valley'] },
  { id: 'people', title: 'Human potential', question: 'Who gets to try, and how many times?',
    path: ['human-potential-does-not-have-a-passport', 'the-economics-of-being-allowed-to-fail'],
    notes: ['california-is-still-the-american-dream', 'what-silicon-valley-taught-me-about-ambition', 'what-thirty-hackathons-taught-me-about-silicon-valley', 'why-the-most-valuable-people-in-silicon-valley-are-not-specialists', 'raising-money-for-core-the-world-behind-the-application-forms'] },
  { id: 'civilization', title: 'The future of civilization', question: 'Do we hold together as our systems grow?',
    path: ['the-hidden-cost-of-fragile-progress', 'the-coordination-problem-of-an-intelligent-civilization'],
    notes: ['core-virtual-earth', 'america-at-250-reflecting-on-independence-innovation-and-the-future', 'prometheus-in-the-shadow-of-starship'] },
];
