# Stein School: the sources of the presentation

These are the sources of *A Moveable Feast of Learning: Dreaming a School Through the Lost Generation*
(EDU 703, American Jewish University): a 3D walk-through of an imagined school, shown as one HTML page.
It opens without a password.

## Where the page lives

| Build | Goes to |
|---|---|
| `../Stein_School.html` | the root of this repository, served by GitHub Pages at `https://hbleiberg.github.io/Stein_School/Stein_School.html` |
| `dist/open.html` | nowhere. It is the presentation alone, for the tests |

The published page is the presentation with its own Content-Security-Policy, `noindex`, a note in the head and an
empty favicon added.

Older copies still sit behind the password and are not made by this build: `Stein_School/Stein_School.html` in
`Hbleiberg/Hebrew_Blender` (served at `https://ivritsuite.com/Stein_School/Stein_School.html`, with the encrypted
archive of these sources beside it) and the claude.ai artifact `https://claude.ai/artifact/KKMx57mooj4E3Dn5Fm4fuy`.
To bring the artifact up to date, publish `dist/open.html` as a new version of it.

## What is here

- `src/` is the page.
  - `05-stops.js`: every stop of the tour and its text, the quick version's list (`QUICK`) and the times shown
    on the start buttons (`TOUR_INFO`). **Edit the words here.**
  - `04-world.js`, `03-fittings.js`, `02-art.js`: the building, what stands in it, and the drawn textures.
    Every room is under a glass roof (`glassGable` in `03-fittings.js`, called at the end of `shell()`); only the
    courtyard is open to the sky. The playground in the east yard is `playground()`, placed by `PLAY` so that the
    last stop's view from above shows all of it. The building's doors are under *The doors*, below, and its
    dedication plates under *The brass plates*.
  - `06-app.js`: camera, card, plan, list, navigation and the free walk. `01-core.js`: the geometry batches everything is built from.
  - `index.html` and `style.css`: the page's frame.
  - `paper.html`: the paper itself (the final EDU 703 paper, from its Word file), shown by the **Read the paper**
    button. The button sits alone in the corner the plan leaves free (top right; top left on a narrow screen) and opens
    the paper in a modal dialog (`#paper` in `index.html`, `openPaper` in `06-app.js`). While it is open the tour's keys
    do nothing, so the arrow keys scroll the paper; Close, Escape or a click beside it closes it. The build puts
    `paper.html` where `index.html` says `<!--PAPER-->`. Its headings start at `h2`, under the dialog's `h1`, and its
    ids start `paper-`. **Change the paper's words there.**
- `build.js` is the build.
- `test/` holds the headless tests.

Not committed, because each is made again on the spot (the repository's `.gitignore` lists them): `test/node_modules/`,
`dist/`, `shots/`.

## The free walk

The title card's third button. The visitor walks: arrow keys or W A S D (Shift goes faster), a click or tap on the
ground, a drag to look. Notes and End walk take the place of Back and Next. With Notes on (the button, or N), a
numbered circle lies on the ground at each stop of the full version that is a place to stand, standing in one shows
that stop's card, and the plan shows the stops; a stop picked on the plan or in the list sets the walker down there.
The address is `#free-walk`. It needs the 3D view, so without it the button is not offered.

- Its words are `FREE` and `TOUR_INFO.free` in `05-stops.js`. The two buttons' labels are in `src/index.html`.
- The walker keeps 30 cm from anything solid between shin and head height (`solidCells`, `buildGrid` in `06-app.js`).
  A new piece of furniture blocks the way by itself; a stop moved to within 30 cm of something is reported by
  `test/free.js`.
- `window.__tour.step(seconds)` runs the walk without waiting for frames. The tests need it: their software
  renderer draws about one frame a second, and the walk moves by frames.

## The doors

- **Garage doors** (`garageDoor` in `03-fittings.js`, called at the end of `shell()`): glass doors on the two wide
  openings onto the courtyard, shown rolled up. Each lies overhead inside its room, on tracks hung under the roof
  beams. No part of it reaches below head height or is in the solid batch, so a walker passes under it. The motto
  over the opening sits low on its lintel, so that the raised door's edge never crosses it. `LIFTS` in `04-world.js`
  gives the plan its two dashed outlines: change it with the calls.
- **Closed doors** (`closedDoor`): a bathroom door on the north wall of each classroom, and an office door either
  side of the entrance gallery. They are fixed to the wall and lead nowhere, because the blocks behind them are not
  built inside. The salon-style hang in the gallery stands half a metre further north than it did, to make room.
- **The door to the playground** (`gardenDoor` in `04-world.js`): glazed double doors in the writing workshop's east
  wall, where its northern window was (`PDOOR`). The doorway is an opening in `WALL_SPEC`. The two leaves are
  separate meshes (`DYN.door`), not part of the merged geometry: on a free walk `swingDoor` in `06-app.js` opens
  them when the walker is within 3 m and shuts them again behind them, and they are never in the walker's way.
  `playWalk` lays the gravel walk from the doorstep to the playground's gate. `test/free.js` checks that walk with
  the same curve, so change the two together.
- A wall's lining (`dado`) is a solid strip: where a wall gets a doorway, stop the lining either side of it, or it
  bars the door.

## The brass plates

Thirteen dedication plates, each reading "In honor of" over a name.

- **The names** are `HONORS` in `05-stops.js`: six for the orange trees, four for the rooms, two for the front
  offices, one for the Salon. The comment above the list says which place each position in it stands for.
  **Change a name there.**
- **Where they hang** (`honorPlate` in `03-fittings.js`, called from `04-world.js`):
  - on each orange tree's planter, on the face that looks towards the hall (`courtyard()`);
  - on the wall beside each of the four rooms' doorways, at eye level: the two classrooms from the hall
    (`heart()`), the faculty salon and the chavruta room from the courtyard (`courtyard()`);
  - beside each front office door (`gallery()`);
  - on the wall east of the Salon's opening onto the courtyard, a size larger (`courtyard()`).
- **The drawing** is `texHonor` in `02-art.js`. All thirteen are cut in one size of letter, the largest at which
  the longest name fits, so a longer name makes the lettering on every plate smaller.
- A plate is not solid and stands 2 cm off its wall. `test/free.js` checks that there are thirteen, that no name
  appears twice, and that the ground in front of each is free to stand on.
- Beside the west office door the plate sits in the corner the paintings leave free. That is why both office
  plates hang a little above eye level, and why the small painting nearest that door hangs 8 cm lower than it did.

## The look

- **Round and faceted things** (`01-core.js`): `cyl` and `ico` are smooth, with detail by size. Pass `facet: 1` for
  something that should show flat faces (pencils, the iceberg, crumpled paper). `foliage` and `hedgeCoat` add leaves;
  they draw from their own random numbers (`LEAFR`), so they never move anything else in the building.
- **Phones and tablets** (`COARSE`) get fewer leaves.
- **Light** (`06-app.js`): soft shadow edges (`softShadows`) and a contact-shading pass (`AO`, on WebGL2 without a touch
  screen). `adapt()` drops the contact shading when frames are slow. `window.__noContact` switches it off for a test.
- **The playground** (`playground()` in `04-world.js`) is built from bent and sawn parts at the end of `03-fittings.js`:
  `rod`, `tube` and `curveOf` for bars, `bentBoard` for the slide, `cutout` for the duck and the whale. The hopscotch's
  numbers and Hebrew letters are `texHopscotch` in `02-art.js`.
- **The library** (`heart()` and `bookcaseTrim()` in `04-world.js`): `SUBJECTS` are the signs on the cornice, `COVERS` in
  `02-art.js` the books that stand face out. `book` in `03-fittings.js` draws every book in the building; its markings
  have their own random numbers (`BOOKR`). `pad` is upholstery.
- **The atelier** (`heart()` and `materialsTrim()`): `MATERIALS` are the signs over the cases and `KINDS` what each case
  holds; `bin`, `pot` and `brush` in `03-fittings.js` fill every shelf of bins in the building and have their own random
  numbers (`BINR`). `sevenDays` is the clay, `partedSea` the film set, `texStudio` the children's pictures.
- **The writing workshop** (`eastClass()`): the children's sentences are `DRAFTS` in `02-art.js` (first draft, revision, final
  piece), and they fill both the board and the pages on the tables. `ALEFBET` holds the frieze's words, `texNoticed` the
  cards on the west wall, `PUBLISHED` the titles on the ledges. `writeLines` sets English and Hebrew, each its own way.
- **The early childhood classroom** (`westClass()`): `texRug` is the rug, `texQuestions` the chalkboard, `SEEN` the children's
  leaf drawings and what they said, `HOOKS` the names and pictures over the coats, `texToday` the day board. The loop of
  bare `rr` calls stands in for random numbers an older heap of blocks used; leave it, or everything built later moves.
- **The Salon** (`salon()`): `texWelcome` is the mural, with the refrain of Lekha Dodi (no holy name is written in the room);
  `texHosts` names the hosting class and what it has brought; `texFridayArt` draws the pictures on the walls, eleven subjects.
- **The entrance gallery** (`gallery()`): `texModern` is Stein's wall, eight invented pictures (none copies a real painting);
  `texSchedule` is the boy's schedule as *The Great Gatsby* prints it; `texEndings` the forty-seven endings; `texParis` a
  sketch map, not to scale; `texPeel` the saying about Rabbi Meir (Hagigah 15b); `texRunner` the carpet from the front door.
- **The courtyard** (`courtyard()`, and `courtyardTrim()`, which is built last so that nothing else in the school shifts):
  `texDoc` is the documentation wall (one question followed for a day), `texMiddot` the moments of courage, `texLights` the
  children's Green Lights, `texVine` the verse from Micah, `texRing` Stein's ring of roses. All the children's words are invented.
  `sailboatModel`, `bench` and `lampPost` (`03-fittings.js`) are shared with the gallery, the front walk and the playground.
- **The faculty salon** (`faculty()`, and `facultyTrim()`, which is built last so that nothing else in the school shifts):
  `texCorkboard` is the hiring process in the four steps of the stop's card, `texQuality` the five qualities, `texMyTeacher` the
  teachers as their students draw them, `texMostOfAll` Rabbi Hanina's saying (Ta'anit 7a). The children's words are invented.
- **The chavruta room** (`chavruta()`, and `chavrutaTrim()`, which is built last): a table for each of the four things the stop's card
  names (`ASK` holds their titles and questions), and `texHero` for the fifth-grade unit: what we admire, what we reject.
  Hebrew: `texWrestle` is Genesis 32:25, `texFriend` Avot 1:6, the heading of `texDisagree` Eruvin 13b. The children's words are invented.
- **The central hall** (in `heart()`, and `hallTrim()`, which is built last): `SELVES` lists the portrait wall's children, one line each
  (name, materials, colors, hair, extras; the empty line is the looking glass). `drawRose` draws one rose at five levels of looking.
  `texCompass` lies with its north to the north wall. The names, the notes and the drafts are invented.
- **The front of the school** (`frontGarden()`, and `frontTrim()`, which is built last): the step, the mezuzah on the right as you go in,
  the flowers, `bicycle`, the little library, the chalkboard (`texSandwich`) and the gate. The words on the gate's piers are from Shalom Aleichem.
- **The quarter round the school** (`quarter()`): the four streets, `row` upon `row` of houses (`maison`; `fine` ones face the school, the rest
  are roofs and top floors), the shops, the café and `tour`, the tower. It has its own random numbers. `roofTrim()` is what stands on the
  school's own roofs: the kitchen garden, the sukkah and the solar panels. The houses are out of a walker's reach.
- **Oranges**: seven to a tree, on an even spiral, each tree turned by a random angle (`03-fittings.js`).

## Build

1. `cd test && npm ci` (Node 20.9 or later; built with Node 22).
2. `node build.js` from this folder. It writes the published page, `../Stein_School.html`, and the test build,
   `dist/open.html`.

## Test

Run from `test/`. A script prints `ok` / `FAIL` lines or the values it measured, and its first lines list its options.

| Script | Checks |
|---|---|
| `mini.js`, `ui.js` | address links, the card, keyboard, list, drag, the walk box (on by default, walking even under reduced motion), the reading version without 3D |
| `free.js` | the free walk: its button, keys, click and tap, walls, doors and the playground gate, the doors that stay shut, the raised garage doors, the door to the playground and the walk from it, the thirteen brass plates, the Notes circles and their cards, the plan and the list, the address link, leaving; on a phone; without 3D (seven minutes; `--shots` saves pictures) |
| `paper.js` | the Read the paper button and its dialog: all of the paper is there, it scrolls, the tour's keys stay still, Close, Escape and a click beside it close it, focus comes back; on a laptop and a phone, with and without 3D, and on a free walk (`--shots` saves pictures) |
| `frames.js` | every walk to the next stop, in both versions, driven frame by frame with the clock in the test's hands: at 60, 50 and 120 frames a second, with the frame times rounded as browsers round them, each walk arrives and no frame throws (a minute: the drawing itself is switched off) |
| `quick.js` | both versions walked end to end (about 25 minutes with software rendering) |
| `coplanar.js` | surfaces that share a plane and would flicker on a real graphics card |
| `shot.js`, `sheet.js`, `cmp.js` | renders of the stops, a contact sheet of them, and a pixel comparison of two sets |
| `timing.js` | how long each version takes to present |
| `site.js <port>` | the published page, served from this repository's root as GitHub Pages serves it: its policy, no password, the 3D, the fonts, and nothing refused |

`mini.js`, `ui.js`, `free.js`, `frames.js`, `paper.js`, `quick.js`, `shot.js` and `coplanar.js` open `dist/open.html`.
The tests start `/usr/bin/google-chrome` with software rendering; set `CHROME=/path/to/chrome` to use another.
They do not cover Safari or a real graphics card.

## Publish

1. `node build.js`, then at least `mini.js`, `ui.js`, `free.js`, `frames.js` and `paper.js`.
2. Serve the repository's root (`python3 -m http.server 8080` from there) and run `site.js 8080`.
3. Commit `Stein_School.html` together with the source changes that made it. GitHub Pages publishes the `main` branch,
   so the page changes once the commit is on `main`.
