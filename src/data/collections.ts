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
