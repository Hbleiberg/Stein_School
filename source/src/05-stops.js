/* ---------- the tour: every stop is a place in the building and a couple of sentences from the paper ---------- */
const HE = t => '<span class="he" lang="he" dir="rtl">' + t + '</span>';
const SECTIONS = ['Arrival', 'Four teachers from Paris', "The school's philosophy", 'Pedagogy', 'Teachers', 'Telling the story', 'Conclusion'];
const ROOMS = [ // map labels: [text, x, z]
  ['Gallery', 3.2, 6], ['Library', -7.6, -10], ['Atelier', 7.4, -10], ['Early childhood', -17.3, -13], ['Writing workshop', 17.3, -13],
  ['Courtyard', 0, -32.5], ['Faculty salon', -17.8, -38], ['Chavruta', 17.3, -38], ['The Salon', 0, -51.4]
];
// The brass plates ("In honor of ..."), in the order 04-world.js hangs them. Trees: the six orange trees of the
// courtyard, the west row from the hall end to the Salon end, then the east row. Rooms: early childhood, writing
// workshop, chavruta, faculty salon. Offices: the two by the front door, west then east. Hall: the Salon.
const HONORS = {
  trees: ['Orly Dromi', 'Romina Naparstek', 'Marta Nemesh', 'Mary Passell', 'Heather Spencer', 'Wendy Grellert'],
  rooms: ['Jessica Robins', 'Chanie Pawliger', 'Kira Kjaersgaard', 'Cindy Stephens'],
  offices: ['Laura Gordon', 'Bailey Brandt'],
  hall: 'Dr. Bruce Powell'
};
const STOPS = [
  { id: 'start', sec: 0, kind: 'title', place: 'EDU 703 · Philosophy of Jewish Education', title: 'A Moveable Feast of Learning',
    html: '<p class="sub">Dreaming a School Through the Lost Generation</p><p class="by">Harrison Bleiberg · American Jewish University</p>',
    pos: [1.1, 2.0, 32.8], look: [0.3, 2.7, 12], t: 0.02, sh: [0, 14, 46] },

  { id: 'front-door', sec: 0, place: 'The front door', title: '27 rue de Fleurus',
    html: '<p>On Saturday evenings in the 1920s, a small Paris apartment became one of the most important classrooms of the twentieth century. It had no curriculum, no bell schedule, and no grades. It had walls crowded with paintings, a hostess who asked hard questions, and young writers who arrived unsure of themselves and left a little braver.</p>',
    shift: 0.7, pos: [0.4, 1.45, 23.5], look: [0.6, 3.1, 12], t: 0.04, sh: [0, 14, 30] },

  { id: 'searching', sec: 0, place: 'The entrance gallery', title: 'A Searching Generation',
    html: '<p>Gertrude Stein called her young writers a lost generation, and she meant it as a rebuke. I read it differently. To be lost is to be in the middle of a search, and the search is where learning happens.</p><p>Four of them are my philosophers. None wrote about education, but each built something that functioned like a school.</p>',
    pos: [0, 1.45, 10.3], look: [0, 1.6, 0], via: [[0, 13.4]], t: 0.06, shift: 0.5 },

  { id: 'stein', sec: 1, place: 'Four teachers from Paris', title: 'Gertrude Stein',
    html: '<p>Stein’s mission was to make people see again. She believed that language, like a painting, gets worn smooth with use until we stop noticing it. Her salon was a school with no tuition and no diploma, built on conversation, exposure to great work, honest critique, and the belief that a beginner might be a genius in the making.</p>',
    pos: [-0.9, 1.45, 9.9], look: [-4.85, 1.75, 8.1], t: 0.10 },

  { id: 'hemingway', sec: 1, place: 'Four teachers from Paris', title: 'Ernest Hemingway',
    html: '<p>Hemingway’s mission was truthfulness. When writing felt impossible, he would tell himself that all he had to do was write one true sentence, and then build from there. His iceberg theory adds a warning: what is left unsaid carries weight, but only if the writer actually knows it.</p>',
    pos: [1.3, 1.45, 8.0], look: [4.7, 1.5, 6.3], t: 0.13 },

  { id: 'fitzgerald', sec: 1, place: 'Four teachers from Paris', title: 'F. Scott Fitzgerald',
    html: '<p><em>The Great Gatsby</em> is a book about hope: a boy who writes himself a schedule and believes he can become someone. Fitzgerald also knew how hope can erode. He wrote that a first-rate intelligence can hold two opposed ideas at the same time and still function, like knowing things are hopeless and being determined to make them otherwise.</p>',
    pos: [-1.3, 1.45, 5.6], look: [-4.7, 1.6, 3.9], t: 0.16 },

  { id: 'beach', sec: 1, place: 'Four teachers from Paris', title: 'Sylvia Beach',
    html: '<p>In 1919 Beach opened Shakespeare and Company, a bookshop and lending library that became a home for writers without money. She let a poor young Hemingway borrow books before he could pay, and in 1922 she published <em>Ulysses</em> when no established publisher would touch it. Her philosophy was hospitality: open the door, lend the book, believe in the person before the world does.</p>',
    pos: [1.3, 1.45, 3.9], look: [4.7, 1.5, 2.0], t: 0.19 },

  { id: 'fruit-and-peel', sec: 1, place: 'The end of the gallery', title: 'The Fruit and the Peel',
    html: '<p>I cannot write honestly about these four as a Jewish educator without naming uncomfortable truths. Hemingway and Fitzgerald have been criticized for antisemitic stereotypes and for their treatment of women; Stein survived the Nazi occupation partly through the protection of a Vichy official.</p><p>A school that presents only spotless heroes teaches children to stop thinking the first time a hero disappoints them. This one teaches them to eat the fruit and throw away the peel.</p>',
    pos: [-1.0, 1.45, 3.0], look: [-3.5, 0.9, 1.15], t: 0.22 },

  { id: 'the-school', sec: 2, place: 'The heart of the building', title: 'The Stein School',
    html: '<p>A Jewish day school serving children from age three through fifth grade, named for the woman whose salon is its model. The building is designed around a central library and studio, with classrooms opening onto it, so that a child walking to class always passes through a room full of books and work in progress.</p>',
    pos: [0, 1.55, 1.6], look: [0, 1.95, -14], t: 0.27, shift: 0.35, sh: [0, -12, 34] },

  { id: 'ontology', sec: 2, place: 'Ontology · the portrait wall', title: 'What Is a Child?',
    html: '<p>A child is an author in a continuous present: not an empty vessel or an unfinished adult, but a whole person composing a self and a world as they go. Every child is created <i>b’tzelem Elohim</i>, with a dignity that does not depend on achievement.</p><p>And the world can be known. A five-year-old who looks closely at a rose and draws it has learned something true that no worksheet could give her.</p>',
    pos: [-1.3, 1.45, -1.3], look: [3.4, 1.35, -3.7], via: [[0, 0.2]], t: 0.30 },

  { id: 'epistemology', sec: 2, place: 'Epistemology · the drafting table', title: 'How Do We Come to Know?',
    html: '<p>If a child is an author, then knowing is a kind of composing. Knowledge is built through drafting and revision: Hemingway’s papers hold 47 versions of a single ending. Knowledge is social, argued out in conversation and in <i>chavruta</i>. And knowledge is an iceberg: what a child can show on a test or a worksheet is only the visible eighth.</p>',
    pos: [-1.3, 1.45, -3.7], look: [-4.35, 1.0, -5.95], t: 0.33 },

  { id: 'axiology', sec: 2, place: 'Axiology · the six signs', title: 'What Is Worth Valuing?',
    html: '<p>The school’s values come directly from its four teachers, each paired with a Jewish value that gives it roots.</p><ul class="pairs">' +
      '<li><b>Truth</b>' + HE('אֱמֶת') + '<span class="tr">Emet</span></li>' +
      '<li><b>Courage</b>' + HE('אֹמֶץ לֵב') + '<span class="tr">Ometz lev</span></li>' +
      '<li><b>Hope</b>' + HE('תִּקְוָה') + '<span class="tr">Tikvah</span></li>' +
      '<li><b>Hospitality</b>' + HE('הַכְנָסַת אוֹרְחִים') + '<span class="tr">Hachnasat orchim</span></li>' +
      '<li><b>Wonder</b>' + HE('בְּרָכוֹת') + '<span class="tr">Brachot</span></li>' +
      '<li><b>Wise wrestling</b>' + HE('מַחֲלֹקֶת לְשֵׁם שָׁמַיִם') + '<span class="tr">Machloket l’shem shamayim</span></li>' +
      '</ul><p>Children learn that they can cherish a text and argue with it, admire a person and name their failings.</p>',
    pos: [0, 1.42, -1.0], look: [0, 1.6, -11], t: 0.36, shift: 0.3 },

  { id: 'mission', sec: 2, place: 'The north wall', title: 'Mission',
    html: '<p>The Stein School is a Jewish day school where every child is treated as an author. We gather children in a community of curiosity and honest conversation, teach them to see the world freshly and speak about it truthfully, and send them out with the courage to revise, the hope to keep reaching, and the wisdom to wrestle with what they inherit.</p>',
    pos: [-4.4, 1.45, -14.0], look: [-7, 2.05, -20], via: [[0, -9.5], [-2.2, -12.8]], t: 0.39 },

  { id: 'vision', sec: 2, place: 'Looking out to the water', title: 'Vision',
    html: '<p>We imagine a generation that is not lost but searching: young people who notice beauty in ordinary things, tell the truth with kindness, keep the door open for the stranger, love Jewish tradition enough to argue with it, and believe that the world, like a draft, can always be made better.</p>',
    pos: [0, 1.5, -13.6], look: [0, 2.3, -41.8], t: 0.42, shift: 0.3, sh: [0, -30, 34], live: true },

  { id: 'morning-salon', sec: 3, place: 'Early childhood classroom', title: 'The Morning Salon',
    html: '<p>Every class begins its day with a Morning Salon instead of a traditional circle time, built around a piece of real work: a painting, a verse of Torah, a single leaf. The teacher’s questions are simple and Steinian. What do you notice? What do you notice now that you didn’t notice a minute ago? What does it make you wonder?</p>',
    pos: [-12.2, 1.4, -15.7], look: [-16.4, 0.6, -11.6], via: [[-2.5, -16.3], [-8.6, -16.5], [-10.8, -16.4]], t: 0.45 },

  { id: 'one-true-sentence', sec: 3, place: 'The writing workshop', title: 'One True Sentence',
    html: '<p>Writing workshop, in English and in Hebrew, begins with the invitation to write one true sentence about something the child actually saw, felt, or knows. Revision is not a punishment for a bad first draft. It is what writers do. Every classroom displays drafts beside final pieces, and even the alef-bet gets the close, fresh look Stein gave the rose.</p>',
    pos: [13.0, 1.42, -15.5], look: [14.65, 1.75, -6.2], via: [[-10.8, -16.4], [-8.6, -16.5], [8.6, -16.5], [10.9, -16.6]], t: 0.48 },

  { id: 'atelier', sec: 3, place: 'The atelier', title: 'Making as Thinking',
    html: '<p>At the center of the building is a studio staffed by an atelierista, a trained artist who works alongside classroom teachers, as in the Reggio Emilia model. A kindergarten study of the creation story might become a clay model of each day; a fourth-grade study of the Exodus, a stop-motion film. Making is one of the ways knowledge is composed.</p>',
    pos: [8.4, 1.45, -15.3], look: [5.6, 0.9, -10.2], via: [[10.9, -16.6], [9.2, -16.3]], t: 0.51 },

  { id: 'library', sec: 3, place: 'The lending library', title: 'Beach’s Open Door',
    html: '<p>Modeled on Shakespeare and Company, the library is the warmest room in the building. Every student has a lending card, and the policy is borrow before you’re ready: any child may check out any book, even one that seems too hard. Older students apprentice as librarians, so every child experiences both receiving hospitality and offering it.</p>',
    pos: [-5.6, 1.42, -8.2], look: [-8.0, 1.05, -2.8], via: [[6, -16.2], [-2.6, -16.0], [-3.7, -13.0], [-3.8, -9.6], [-4.9, -8.4]], t: 0.54 },

  { id: 'iceberg', sec: 3, place: 'The documentation wall', title: 'Iceberg Assessment',
    html: '<p>Because what a child shows is only the visible part of what they know, assessment is designed to reach below the surface: portfolios of drafts and studio work, teachers’ observation notebooks, and narrative reports in plain and truthful language. Standardized and skills-based measures still have a place, but they are the tip of the iceberg, never the whole of it.</p>',
    pos: [-4.5, 1.42, -25.4], look: [-10, 1.6, -28.5], via: [[-4.6, -8.8], [-3.6, -10.5], [-2.9, -17.6], [-3.0, -21], [-4.2, -23.6]], t: 0.57 },

  { id: 'green-light', sec: 3, place: 'The pond', title: 'The Green Light Project',
    html: '<p>Every student, every year, sets a Green Light: one goal they are reaching toward, with their own plan of small daily steps. A pre-K child might reach toward writing their Hebrew name; a fifth grader toward chanting a Torah portion or organizing a food drive. Children learn the Fitzgerald lesson in a gentle form: sometimes we fall short, and we keep reaching anyway.</p>',
    pos: [0, 1.45, -21.5], look: [0, 2.15, -41.8], via: [[-3.4, -23.0]], t: 0.60, shift: 0.2, sh: [0, -32, 34], live: true },

  { id: 'grace', sec: 3, place: 'The middot wall', title: 'Grace Under Pressure',
    html: '<p>The school teaches courage explicitly. Teachers name moments of grace under pressure when they see them: a child who tries a hard problem, apologizes to a friend, or reads aloud despite being nervous. When something goes wrong, the school’s response is not “Don’t worry about it” but “How do we do the next thing well?”</p>',
    pos: [4.4, 1.42, -26.2], look: [10, 1.6, -26.7], via: [[3.7, -22.4]], t: 0.64 },

  { id: 'chavruta', sec: 3, place: 'The chavruta room', title: 'Wrestling in Pairs',
    html: '<p>Starting in kindergarten, children study in pairs, the traditional <i>chavruta</i> model, wrestling with Torah stories, books, historical figures, and science questions. As they grow older, they learn to do what Rabbi Meir did: to name what they admire in a text or a person, and to name what they reject. A fifth-grade unit on heroes asks students to research a figure’s gifts and flaws, then present both honestly.</p>',
    pos: [11.5, 1.42, -41.4], look: [16.4, 0.9, -36.8], via: [[4.35, -30], [4.35, -36.6], [7.4, -38.0], [10.4, -38.15], [11.3, -39.6]], t: 0.68 },

  { id: 'kabbalat-shabbat', sec: 3, place: 'The Salon', title: 'Kabbalat Shabbat as a Weekly Salon',
    html: '<p>Every Friday, the whole school gathers to welcome Shabbat. Alongside songs and blessings, one class each week hosts the gathering as a salon: presenting work from the atelier, reading true sentences, or sharing a Green Light update. Like the Saturday evenings at 27 rue de Fleurus, it is the moment when the community sees the work in progress and celebrates it together.</p>',
    pos: [3.0, 1.55, -45.4], look: [0, 1.2, -56.2], via: [[10.6, -38.3], [8.6, -38.4], [8.4, -41.4], [5.0, -42.6], [2.3, -42.9], [2.4, -44.6]], t: 0.76 },

  { id: 'teachers', sec: 4, place: 'The faculty salon', title: 'Hiring Salon Hosts',
    html: '<p>Stein did not just host the salon. She was the salon. In the same way, the school’s philosophy will live or die in its teachers. I would look for five qualities above all:</p><ol class="five"><li>Makers and learners</li><li>Truth-tellers with warmth</li><li>Iceberg-readers</li><li>Hosts</li><li>People who can hold two ideas</li></ol>',
    pos: [-11.6, 1.45, -35.8], look: [-16.4, 0.9, -38.5], via: [[1.4, -44.2], [-1.2, -43.0], [-5.2, -43.1], [-8.4, -41.6], [-8.6, -38.5], [-10.5, -38.0]], t: 0.80 },

  { id: 'hiring', sec: 4, place: 'The faculty salon', title: 'One True Question',
    html: '<p>The hiring process is itself a small salon. Candidates teach a Morning Salon with real children, share something they have made or studied out of love, and respond to a real piece of student writing. Then they answer one true question: “Tell me one true sentence about a time you failed a student, and what you learned.”</p>',
    pos: [-13.0, 1.45, -34.3], look: [-17.4, 1.55, -43.9], t: 0.82 },

  { id: 'families', sec: 5, place: 'The welcome table', title: 'For Families',
    html: '<p>Families choosing a school are really asking two questions: Will my child be known? And who will my child become? So admissions is a salon, not a slideshow, and every hallway shows work in progress beside finished work. Every new family receives a library card and an invitation to borrow books, an immediate, tangible sign of Beach’s open door.</p>',
    pos: [-7.85, 1.42, -37.3], look: [-9.35, 0.95, -33.4], via: [[-11.2, -37.6], [-9.6, -38.0]], t: 0.86 },

  { id: 'donors', sec: 5, place: 'The courtyard at dusk', title: 'The Moveable Feast',
    html: '<p>People do not give to institutions; they give to stories they want to be part of. The school’s annual gala is an evening salon, where donors move from room to room hearing children read true sentences. They can name the Lending Library, the Atelier, or the Salon, or give to the Open Door Fund, which ensures that no family is turned away for financial reasons.</p>',
    pos: [-4.3, 1.5, -39.0], look: [1.5, 1.25, -24], via: [[-6.0, -38.4]], t: 0.94, sh: [0, -30, 34], live: true },

  { id: 'boats', sec: 6, place: 'The water’s edge', title: 'Boats with the Current',
    html: '<p><em>The Great Gatsby</em> ends with people rowing hard against a current that keeps carrying them back into the past. I want to build a school that rewrites that ending. Here children are still boats, and there is still a current. But the current is a community: a salon that sees them, a library that lends before they can pay, and teachers who tell them the truth with love.</p>',
    pos: [0.5, 0.98, -23.1], look: [0, 1.9, -41.8], via: [[-4.1, -34], [-4.05, -26], [-3.5, -23.3]], t: 0.98, shift: 0.2, sh: [0, -32, 34], live: true },

  { id: 'feast', sec: 6, place: 'Above the school', title: 'A Moveable Feast',
    html: '<p>This is the school I would have wanted as a child in Alabama, and the school I want for the children I teach now: a place where a three-year-old’s drawing of a leaf is taken seriously, and a ten-year-old learns that her one true sentence matters.</p><p>It is a moveable feast. Wherever these children go, I hope it goes with them.</p>',
    pos: [-27, 31, 29], look: [3, 8, -28], via: [[0.4, 9, -24.5], [-9, 22, -6]], t: 1.0, shift: 0.5, sh: [0, -20, 82], fly: true, live: true }
];

/* ---------- the quick version: the same walk with fewer stops and shorter text (five to six minutes; test/timing.js) ----------
   Each entry starts from a stop of the full tour (base) and may change its words; via is the walk from the previous quick stop. */
const QUICK = [
  { base: 'start' },

  { base: 'front-door',
    html: '<p>On Saturday evenings in the 1920s, a small Paris apartment became one of the most important classrooms of the twentieth century. It had no curriculum, no bell schedule, and no grades. It had paintings on the walls, a hostess who asked hard questions, and young writers who left a little braver.</p>' },

  { base: 'searching', id: 'four-teachers', title: 'Four Teachers from Paris',
    html: '<p>Gertrude Stein called her young writers a lost generation. I read lost as searching, and the search is where learning happens.</p><p>Four of them, brilliant and flawed, are my philosophers.</p>' },

  { base: 'stein',
    html: '<p>Stein’s mission was to make people see again. Her salon was a school with no tuition and no diploma, built on conversation, exposure to great work, honest critique, and the belief that a beginner might be a genius in the making.</p>' },

  { base: 'hemingway',
    html: '<p>Hemingway’s mission was truthfulness. When writing felt impossible, he would tell himself that all he had to do was write one true sentence, and then build from there.</p>' },

  { base: 'fitzgerald',
    html: '<p><em>The Great Gatsby</em> is a book about hope: a boy who writes himself a schedule and believes he can become someone. Fitzgerald also knew how hope can erode, and wrote that a first-rate intelligence can hold two opposed ideas at the same time and still function.</p>' },

  { base: 'beach',
    html: '<p>In 1919 Beach opened Shakespeare and Company, a bookshop and lending library that became a home for writers without money. Her philosophy was hospitality: open the door, lend the book, believe in the person before the world does.</p>' },

  { base: 'axiology', id: 'school', place: 'The heart of the building', title: 'The Stein School', via: [[0.5, 1.5], [0, 0.2]],
    html: '<p>A Jewish day school for children from age three through fifth grade, built around a central library and studio.</p><p>Its philosophy gives three answers. A child is an author, created <i>b’tzelem Elohim</i>. Knowing is a kind of composing, built through drafts and argued out in pairs. And six values matter most, each drawn from a Paris teacher and rooted in a Jewish one.</p>' },

  { base: 'mission' },

  { base: 'morning-salon', via: [[-6.5, -16.2], [-8.6, -16.5], [-10.8, -16.4]],
    html: '<p>Every class begins its day with a Morning Salon instead of a traditional circle time, built around one piece of real work: a painting, a verse of Torah, a single leaf. The teacher’s questions are simple and Steinian. What do you notice? What does it make you wonder?</p>' },

  { base: 'one-true-sentence',
    html: '<p>Writing workshop, in English and in Hebrew, begins with one true sentence about something the child actually saw, felt, or knows. Revision is not a punishment for a bad first draft. It is what writers do, so every classroom displays drafts beside final pieces.</p>' },

  { base: 'library', via: [[10.9, -16.6], [9.0, -16.4], [6, -16.2], [-2.6, -16.0], [-3.7, -13.0], [-3.8, -9.6], [-4.9, -8.4]],
    html: '<p>Modeled on Shakespeare and Company, the library is the warmest room in the building. The policy is borrow before you’re ready: any child may check out any book, even one that seems too hard. Families can borrow too.</p>' },

  { base: 'green-light', via: [[-4.6, -8.8], [-3.6, -10.5], [-2.9, -17.6], [-1.6, -20.4]],
    html: '<p>Every student, every year, sets a Green Light: one goal they are reaching toward, with their own plan of small daily steps. Children learn the Fitzgerald lesson in a gentle form: sometimes we fall short, and we keep reaching anyway.</p>' },

  { base: 'teachers', id: 'people', title: 'Teachers, Families, Donors', via: [[-4.0, -22.6], [-4.3, -30], [-4.3, -36.6], [-7.4, -38.0], [-10.4, -38.0]],
    html: '<p>The school’s philosophy will live or die in its teachers. I would hire for five qualities: makers and learners, truth-tellers with warmth, iceberg-readers, hosts, and people who can hold two ideas.</p><p>Families ask whether their child will be known. Donors give to stories they want to be part of, and this school has an unusually good one.</p>' },

  { base: 'boats', via: [[-10.5, -38.0], [-6.0, -38.3], [-4.2, -35], [-4.1, -26], [-3.5, -23.3]],
    html: '<p><em>The Great Gatsby</em> ends with people rowing hard against a current that keeps carrying them back into the past. I want to build a school that rewrites that ending. Here children are still boats, and there is still a current. But the current is a community.</p>' },

  { base: 'feast',
    html: '<p>This is the school I would have wanted as a child in Alabama, and the school I want for the children I teach now.</p><p>It is a moveable feast. Wherever these children go, I hope it goes with them.</p>' }
];
const QSTOPS = QUICK.map((q, k) => {
  const s = Object.assign({}, STOPS.find(f => f.id === q.base), q);
  s.id = k ? 'quick-' + (q.id || q.base) : 'quick-start';
  return s;
});
const TOURS = { full: STOPS, quick: QSTOPS };
const TOUR_INFO = { full: { name: 'Full presentation', time: 'about 15 minutes' }, quick: { name: 'Quick version', time: '5 to 6 minutes' }, free: { name: 'Free walk', time: 'Explore on your own' } };

/* ---------- free walk: no stops, the visitor walks. This card opens it and goes away at the first step.
   With Notes switched on, a numbered circle lies on the ground at every stop of the full tour that is a place to
   stand (not the title, not the view from above), and standing in one shows that stop's card. ---------- */
const FREE = { place: 'Free walk', title: 'Explore on Your Own',
  html: '<p>Walk with the arrow keys or W A S D, or click or tap the spot you want to go to. Drag to look around.</p><p>Switch on <b>Notes</b> to see a numbered circle on the ground at each stop of the full presentation. Step into a circle to read its note.</p>' };
