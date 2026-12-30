# Leaf

A continuous, song-locked WebGL2 film. One self-contained HTML file; the viewer loads any song and the film is laid over it.
It was choreographed on "Say Yes to Heaven (Anyma Remix)" (222.07 s), which is recognised and keeps its hand-made grid. `original/Leaf_1.html` is the first version and is never edited.

Build: `node tools/build.mjs` writes `Leaf_2.html`. Sources are plain JS files in `src/`, concatenated in name order into one scope.

## The rule that broke version 1
Never put an integer literal in a GLSL vector constructor. `vec3(-sign(x),0,0)` and `vec3(0,-sign(x),0)` in the same shader
become two HLSL overloads with one name (`vec3_ctor_int_int`), D3D's compiler reports X3067 "ambiguous function call", and
ANGLE only finds out at the first draw, after link reported success, then drops the whole context. Write `0.`, `1.`.
`tools/build.mjs` refuses to build if it finds one. A shader is "working" only after a real draw and a readback.

## The place (everything is ONE object, at different distances)
- A **page** is one experienced reality. 3.2 x 2.0 units. The room is printed on one.
- A **book** is pages bound all the way round a spine: a wheel, radius ~4.4. Its spine is an axle.
- Books are strung on **spindles**; neighbouring books' pages interleave like gear teeth and hand pages to each other.
- Thousands of spindles lie radially round a hub: a round plaza of turning rollers (radius 2000, `iris` in the code), paved in blocks. The surrounding folds rise into hills (`skyline`).
  Tiers stand across the second plain (`last` in `31_land`); the straight pleats (`yard` in `26_city`) only while she can be seen there (105.4-107) and with `one` off. Keep it from looking like an eye. No rays, concentric rings or bare dark middle.
  With `wheel` nothing is left of this plain after 107.06 but its ground and our own book.
  Approach low over its own skyline (`AWAY_` in `29_where`, `diveP`).
- Beyond the first plain, the sheets rise in banks (`CITY`) and run all the way down to the press. A belt of prints parts into **ribbons**.
  An opening in a folded seam leads into the valley (`HALL`). Behind us the seam closes. Hanging and rising sheets (`ARCH`) frame the way to
  the mirrored plain and the last room.
- These are stretches of one land, not places one could tell apart: see "One land" below. Whatever is named here also stands, small, in all the others.
- The lamp in the home room is the one warm light among cold ones. The last room is mirrored because it belongs to the mirrored plain.
- Nothing is a billboard or a transparent portrait.

## What the world is made of (owner's direction, 2026-12-26)
A person can recognise their own position in a whole run of things. They can also feel someone else deciding what happens next.
Treat the human shape in a later description as one possible interpretation of that feeling. Keep the viewer's body in the ordinary room.
Leave humanoid outlines, heads, faces, onlookers, operators, levers, spoked wheels and buildings out of the world beyond it.
One exception, by the owner's wish of 2026-12-28: the wheel at 107-112. It is our own book, seen from outside (see "The wheel" below).

Use all three ideas together.

- **Living material.** The room's striped paper continues through the book, the roll and the landscape. A ridge is a continuous folded sheet.
  Adjacent spans share their endpoints, depth axes and detail level. Keep the thickness, the dark returns and the strain along a crease.
- **Repeated perspectives.** Each print is a place the viewer could be looking from. The seven `SHOTS` in `21_pages` render the room from slightly
  displaced positions with different clock and book states. The sequence reverses at either end. On the wall four strips across and two high
  share the picture, each seeing its own part from a slightly different seat. Preserve the original central and mirrored prints.
- **Distributed agency.** The paper makes space in advance, hesitates on one side, then closes behind us. A movement can travel back down
  the line after we move. Before a sighting the distant banks turn toward the viewer, hold and settle. Give the action a direction and a delay.
  Only the transport ratchets with the beat. All reactions must survive seeking and calm mode.

At bars 31-44 we are a place in the queue, then in the roll. The adjacent creases stay fixed beside us as everything else turns.
A second roll closes into ours at 41.75. `turnedTo` in `28_ride` takes the angle from the smoothed camera. Keep the clearance in `STOCK.draw`
and the loading flight in `line`. Calm mode keeps a quarter turn and skips the glance back. At bars 68-76 we occupy the missing strip in a wall.
Keep the sky openings clear. A sagging line below them reads as a smile, a closed lens as a mask.

## The place is turned too (`29_turn`; added 2026-12-26, the owner has not ruled on it yet)
We lie on a page, and something turns it. The camera used to fly straight ahead over ground that lay still. People report being hauled down, sideways or backwards, and a turn that
stops half way and stays; almost nobody reports flying forward.

| bars | what is turned | how it has hold of us |
|---|---|---|
| 8 | the first page, by its lower corner, so that the fold climbs the room from our feet | |
| 44-51 | the plain rolls up behind us and goes over our heads. With `one` it is a page like the one we lie on, with our own room on it (see below) | our own page is lifted on the left and rolls right over, then the view leans that way and stays there |
| 57.8-62.5 | the hills shut like a book along the line we drop on, the left first | the view gives way half a bar after them |
| 75-83.5 | we are. It pulls us out of the wall, turns us to face it and drags us off, backwards along the belt, then sideways along the strips. Once round, slowly, always the same way; only the seam is met face on | from outside, the wall is one picture of our own room, and the place that was ours is in its chair. It comes down behind us, column by column |
| 83-93 | the valley's left side gets up as the seam opens, stands over us and is laid open before the sighting | the view leans from 77.2 to 85.8 |
| 96.5-98.2 | it gets up again as we are drawn out backwards, the far end first, and stops half way | |
| 101.5-105.2 | the land we saw first goes up behind us as the next one is laid down | the view gives way half a bar after it |
| 107-111.7 | without `wheel`: half of the last plain stands up beside us like a page, and is laid down. With it that ground lies folded between two pages of the wheel and is laid down with them (111.3-112.2), though never quite flat | our own page |

- It has hold of us before it turns the place: first our page, then the view. Right after a sighting (57.8, 101.5) the place begins, because until then the view has to be still. At 96.5-98.2 nothing goes before it.
  It takes one side, holds, and lets go. The view does not rock from side to side.
- The room stays printed on the land. It is **one** picture, a quarter of the horizon wide, whole from a single point of the camera's way (`SEAT`). Each ridge shows its part from the
  next seat, so the room comes apart as we move on and is folded up together with the land. In the valley the crease runs through it: lamp and window go up with the side that is turned,
  the chair stays. Only the two sheets we fall between (60-63) carry it more than once. The last plain carries none: its folds are too small and too many for a picture.
  Looking the picture up is what costs, so the shader does it only where it shows.
- `PAPER` says how much of it is there: it comes strip by strip, the nearest first, and has drained out before every sighting.
- **None of it may touch a sighting.** Within the four windows the picture must be the same to the byte with and without it: `node tools/lab.mjs labs/turn.js`. The lean is
  put on after the camera path has been smoothed; smoothed in, it reached into the sightings on a fast song. After the second one the two dark places take until 97.2 to fade, with `one` until 96.4; until then
  no fold may stand in front of them.
- With `one` the plain is too full of pages for this: turned as it was, it went over us between leaves that look the same, and nobody saw it. So everything on our left first takes back what has come
  loose and is pulled flat (`taut` in `29_turn`, `foldT`), and what gets up is one sheet: our own stripes, and our room on it, askew (`over` in `cloth`, `22_iris`). A straight slanting cut (`EDGE`)
  gives it a free corner, which one sees go past at 49.4-50.2. What lies beyond the cut stays where it is (`STOCK.stay`). The leaf above rises to make room (`room`).
- Whatever a turned world draws ends its vertex shader with `turnP(P)` or `sheetTurn(P,N)`; anything that does not stays behind in the air. It bends at its corners only, so a long sheet has
  to be cut in pieces (`STOCK.run`). `enter` lays every world flat, so set a turn after it and before `frame.push()`. What opens and shuts to let us through (gate, door) is drawn `bare()`.
- `WITH` at the top of the file switches the parts off one by one: `turning`; `rooms`; `hold` (our page, the view, the corner at bar 8 and all of 75-83.5); `again`, `one`, `two` and `wheel` (see below; `wheel` does nothing without `one`). Set `one` and `two` before `buildGPU`: the roll and the land are built once.

What went wrong on the way there, and what it was taken for:
- Many small rooms in rows, or a printed lamp that shines: a town at night. The print is ink: it never gets lighter than the paper.
- A picture that hangs level: a furnished room standing there. It hangs askew.
- Its floor, its legs and its framed flower: eyes and knees. They are left out.
- Folds that wind round the line we look along, because they turn past upright or some places are further than others: a tunnel. The hills and the valley stop short of upright.
- The round end of the last plain when it curls over: a hooded head. It stands up and no further.
- The wall of prints, seen from outside with a lamp in each: a building. There it is one large picture (`whole`). Left standing at the end of the belt it was a block of flats, so it comes down.
- The piles of paper round the rim of a plain, over our heads: blocks of flats as well. They sink into it before it is turned (`rim`).
- The page that goes over us at 44-51: ruffled, with a bright hem, a mouth; in straight pleats that run towards the dark gap, a throat; with pointed ends, a bat's wing; with its hem all round the gap,
  an eye. Roads over our heads: claws. The bare ground it left behind: raw meat. A print beside our own page with its dim side to us: a face. The armchair on it, seen from the side: a crocodile.
  With the picture on it as upright as the one on our own page the two sheets ran into each other.

## It was always like this (`ONCE`, `US` in `28_ride`; added 2026-12-26, the owner has not ruled on it yet)
Something goes through the line the way one goes through a card file. A gap opens at its front and runs down it, a print every half beat: what it is about to reach leans back, what it has
left drops forward over one corner, shows its room and is stood up again. Nothing has come of it. Every two bars (3.8 s), always the same, and we go over with the others.

| bars | |
|---|---|
| 21.5-30 | it is going on when we come: first from beside it, then from above |
| 31.5, 33.5, 35.5 | it goes past us: back over one shoulder into the dark, forward until our own room lies open before us, upright, and a good second of stillness |
| 37.5 | the one that is wrong. Those before us have their turn as always; only we are pulled back and not put down again. We hang there until the line is taken, from 38 on, and we after it |
| 40.9, 42.9 | without us it goes on, through those that were behind us. We see it when we look back (42.8-43.4) |
| 0.95, and 119.15-125.15 four times | the small book in the room does the same: its page is lifted by the corner, held, laid down again. At 2.95 and at 127.15 it goes over |

- One round has to be like the next to the eye, or it is only movement. So the line does not move up in between, and the main light, the fog and the smoothing keep
  one value from 30.9 to 37.5 (`alike`). Only the song's slow loudness and the light on the edges (`GLNT`) still move, a little.
  `node tools/lab.mjs labs/again.js` allows 15% of the picture to change from one round to the next (it is 0 to 2%: the pages turning on the plain) and wants 35% in the last one.
- One thing is wrong, not several, and nothing announces it. When the line ahead stayed down as well, it was read as the row's ending and not as ours. The light stays as it is.
- The gap runs from the front to us, so a print never falls before the one ahead of it. The other way round they cut through each other. The front ones have the roll before them and cannot
  fall far (`stiff`), and a print loses its twist while it lies open.
- They fall over one corner (`SLANT`). Straight forward they stood behind each other as a stepped tower.
- The side sheets move in as it passes and lean along. Outward they ran into the pages of the next books. Those books stand back a little
  beside our place (`aside`): the tips of their pages came through. Their bindings stay where they are; it hardly shows.
- We keep the lean of the last round. From 38.4 it grows, and we are drawn to the left, to our place in the roll. Straight on, two rows of arches with a lamp under each stand
  mirrored at 39.1: a face.
- Several prints fly at once. Each leaves at its own moment from where it stands, and goes over by the angle; mixed as directions, the last of them flipped half way. Each moves on along
  the line first and goes over in half the time, or they cut through each other right in front of us. The last of the side sheets are drawn down over one place; before, they vanished beside us in one frame.
- On another song a round is a power of two in beats, aimed at 3 to 5 s (2 to 6 s on most songs, up to 11 on very long ones), and at least two go past us (`DUE`). The last one always comes
  about a second before the line is taken, whatever the tempo. We come up again with the line, by 39: any sooner and we would be put down after all. In short rounds
  we go over less far (`g`, on a fast film the smoothing): the view turns at 100 degrees a second on the original and never much faster.
- Calm mode takes a third of our own lean, and the nine before us are taken at one pace (`EVEN`) instead of faster and faster: three at a time was three shoves. The faster a film runs, the nearer it comes to that;
  from 1.3 times on it is there.
- It departs from the rules in three points. Until 38 what stands next to us goes over too; only in the roll does it stay fixed beside us. It keeps to the beat, but as one smooth movement
  and no ratchet. `EVEN` is off the beat.
- `WITH.again` switches all of it off. Then the line is as it was: a step at a time from 32.75, its sides opening unevenly before each, the long look up at 33.3-35.5
  while a great dark passes over the plain, the glances aside at 36.6-39.

## One land (`WITH.one`: `31_land`, `33_line`, the order in `25_stock`; added 2026-12-27; the owner asked for it and has not ruled on the result yet)
Owner's direction, 2026-12-27: the space must have no areas one can tell apart, and it must not be a repeating pattern either, for that would be nothing.

An area is what is the same all over and different next door. Scattered at random, forms clump, and a clump is an area. At equal distances they are a pattern. Stepped by the golden section
they are neither: every stretch holds all of them in the same shares, neighbours always differ, and it never comes round. So everything between the two rooms is one sheet, and along it the
forms follow each other in that order (`ORDER`): pleat, row of cards, book standing open, laid out like a road, slit into ribbons. `SPREAD` is the same for walls and rolls, `LAND.step` for
distances, `LAND.never` for heights and widths. Whatever one can see as a form goes by one of these and not by `H`, which scatters. Only the 170 fallen pages at the press still lie by `H`.

- What people go by when they tell places apart, most telling first: the large shape; a thing that is only there; light and colour. The same material is not enough. So:
  - The large shape is the same everywhere. We are down in the fold of an open book: tiers go up on both sides of our way (`vale`), another leaf lies over us (`above`, `lid`, `over`,
    `over2`). Only its lean differs.
  - Nothing belongs to one stretch. Of three books on the plains two are sheet (`taken`), the road is a lane, the wall is not there until just before we are pulled out of it, the roll has
    open ends. What used to be the landmark of a place is a small thing that is everywhere.
  - Prints are ink (`LEAF.ink`), the valley is lit like the rest, the ground of a plain has no rays (`cloth` in `22_iris`), and the dark behind it all has one colour (`haze`, 20.5-114.4;
    beside the last room it is black).
  - What varies has to vary within one picture. From one picture to the next the mixture stays.
- Nothing arrives. The next stretch is there in pieces before we get to it, and the last one is still there after.
- The line we stood in goes on down in the fold (`LINE`: 43-68, 83-98; without `wheel` also 102.8-114.8, with it the hangings hide what is left of that). One sees it at 44-55, 90-93 and 96-98. Along the belt the road
  of prints takes its place.
- Before every sighting all that is loose folds back into the sheet (`LOOSE`), the leaf above is lifted by a corner (`LIDS`), and the land stands as it was made for her. What is left of the
  light afterwards goes as the leaf comes down again (`sky` in `40_scene`): it is gone before the leaf gets to the two dark places (58, 96.4, 102). While she can be seen the fixed lists are
  drawn, so the picture is the same to the byte with and without `WITH.one`.
- Coming loose is a movement and never a switch. Each piece leaves at a moment of its own (`due`) and starts as exactly the surface it was part of, made of the same pieces. Loose cards and
  ribbons stir only as far as their sheet is carried along (`run`), never with the beat by themselves. What is only there while pages are loose sinks, rises or comes out of the haze.
- While something goes through the line the land near us stands still (`RIDE.rest`), or the rounds are no longer alike. The hills and the skyline are never carried along.
- It is one land, whatever is playing: it is grown once, over the original grid and without calm mode (`LAND.asMade`). Which prints lie on the road, and how each is bent, goes by lane and
  number alone. Asked of the ground that runs through under them, they blinked and flapped.
- Meant to be told apart: the ordinary room, the way through the books (8-21.5; without `wheel` also the way back, 112.7-115), and the wheel (107-112.4).
- Tried three times, before there was a wheel, on viewers who had none of this (AI agents, 36 stills in mixed order, to be sorted into places), each time with other moments, the last ones drawn by lot: the film before
  5, 5, then 7, 6, then 6, 6 places, this one 2, 2, 3, then 3, 1, 1, then 1, 1, 3. Shown the stills in order, they still find four or five stretches with soft borders (before five to seven);
  only the way back through the books is a clear one, and that is meant. What still stood apart: the rows of standing books and cards at both ends (22-44, 112-114), the floor of prints with
  the large picture (68-76), the narrow gap (60-64), the ribbons right across the picture (77-83). How much it looks like a repeating pattern has stayed the same: 50 to 62 of 100 before, 50
  to 55 now. One who was asked for flaws finds the middle distance busy and sees striped cloth as often as paper. The best pictures have one large form.
- What went wrong on the way: the forms in equal shares but every stretch with a large shape of its own (still 5 places); noise instead of the order (clumps); lit rooms on the far rows of
  books, a town from above; the black gap over the road, an eye; two sheets hanging mirrored at 98.75, horns (`firm` differs from side to side); everything the same size and equally strong
  in stripe, a grain (so there are a few very large sheets along the road and in the leaf over it, `great`, and far stripes step back); large sheets anywhere else, holes in the leaf above
  us; a run of books with an open end, a black pipe (one page closes it); a far ground that was not the average colour of the inks it stands for, a seam running towards us.
- It is a lot of paper. `field` keeps each list on the CPU and `pick` hands over what is in the picture, the nearest first. A whole run of folds has one level of detail, the one its nearest
  fold needs, in the picture or just beside it, or it would tear open between two of them; loose cards have their own. The levels slide into each other: before a run is made of fewer pieces,
  the points of the finer grid move along the sheet to where the coarser one has its own (`fine`, `less`), so nothing changes in the moment it takes over.
- What hides is drawn before what it hides: the layers (`layers`, `joint` in `40_scene`), the pieces in `pick`, and of every sheet the side that faces us (`gz` in `25_stock`). From far to
  near, as it was at first, each point of the picture was worked out up to ten times. Now it is 2.3 to 3.5 times (in the last room 5.3), in the film before 1.8 to 5.6. A layer that has a
  depth of its own is kept apart by the stencil: `filled` marks what it has covered, in one step afterwards. (Written along with every sheet, the stencil made the shaders that cut points out
  three times slower.) So whatever calls `scene` needs a framebuffer with a stencil, like the one `renderAt` makes. While she can be seen the old order holds.
- At most 4.8 million triangles a picture at 1920x1080 (45.4), 4.2 before (50). The larger the picture, the more finely a sheet is cut: 5.4 at 1440p, 6.4 at 4K. In software rendering a picture takes a third longer on average, the heaviest one (45.5) a fifth longer than the heaviest before (24),
  and the first start a good second longer, because the land is grown then. On the RTX 3060 (2026-12-30) it holds full quality
  at 3840x2160 where it was played, 79-96 s and 201-217 s. The tightest stretch is bars 44-48, 14-15 ms of GPU time against 10-11 before; keep additions there small. The wheel takes 4-9 ms, and its first showing does not stutter.

## Two places at once (`WITH.two`: `32_two`; added 2026-12-27; the owner asked for it and has not ruled on it yet)
We come back into the room, and only half of it is there. In the reports one half of the body stays and the other is somewhere else, equally real, with an upright of its own, and the join
runs through oneself.

| bars | |
|---|---|
| 116.0-117.2 | the page of the last room gets a crease. It comes in at our feet, climbs, and stops between our knees. To the right of it the room gets its depth back and is an ordinary room; only its wallpaper runs on a little way over rug, floor and ceiling (`seam`), until 128.4. The left half stays drawn (chair, clock, door, our left knee and hand), gives way from its lower corner and falls back 53 degrees |
| 117.2-127.1 | it lies there as the first of a row of pages on the land, with 26 more behind it. That lies on its side, with an upright of its own |
| 119.15, 121.15, 123.15, 125.15 | what lifts the page of the small book lifts our half too, and then the others down the row; held, laid down again |
| 127.15-127.95 | it goes over, and so does our half. The land is covered, and what was printed on it stands up again as in a children's book. A faint crease stays |

- One sheet with a fold in it, never one picture shining through the other, and no glow at the seam. Either side is whole in itself: here lamp, desk and window in an ordinary room, there
  chair, clock and door drawn on striped paper.
- The right side goes in the reports. The last room is mirrored, so that is the left here.
- Everything hangs on the page of the seat. `TWO.line` gives the crease in points of the picture; the room is drawn twice, each time only on its side (`uCut`), and `TWO.only` keeps the land
  to the left of it.
- On a narrow screen it falls back 72 degrees, or our page would hide the land. Calm mode takes twice as long and lifts less than half as far.
- `node tools/lab.mjs labs/two.js` checks that nothing of it shows before 116, that the right side is untouched but for the wallpaper beside the crease, that our half and the row are put down as they were, and seeking.

## The wheel (`WITH.wheel`: `34_wheel`; added 2026-12-29; the owner asked for it and has not ruled on it yet)
Owner's wish, 2026-12-28: "Maybe there should be a massive wheel somewhere though."

It is our own book, seen once from outside after all the time we have been in it: 23 striped pages round an axle, larger than the whole last plain (radius 2300, the plain 2000). Our room stands on them in rows, 5411 small prints, every one
from the next seat. One page is missing. That gap is our place.

| bars | |
|---|---|
| 107.06-108.9 | it stands behind the last hangings, on land seen from so high up that nothing on it is more than a mark, and shows between them from 107.5 on |
| 108.9-110.4 | nothing but the wheel. It goes round by half a page a bar, in one heavy step of three beats. From 109.7 the gap comes to meet us |
| 110.4-111.3 | up to the gap from the side, and from 111.2 on in between two of its pages. The rows of prints lean back as we come over them, as those before us in the line did (31-37). Everything else goes into the haze |
| 111.0-112.4 | it is opened like a book. The axle rolls off to the right, the hem of the page on our left is drawn away, and between them lies the ground of the last plain, folded up with the two pages and laid down with them. It stays an open book, 24 degrees up on either side |
| 111.34-115.9 | in that fold, where the axle stood, lies our own book, alone: a small wheel of the same kind. Its pages turn back to ours, and we are in it again |

- What makes it large: many small upright things on it that can be counted and stay to the end; land at its foot as fine as from high up; its shadow on that land; haze that grows with the square of the way; and that it outgrows the
  picture. What makes it small: a picture of our room as large as a page of it (a lamp as large as a page; it was also the room itself again, before 116); coarse stripes; strips and flaps as of torn paper; anything high at its foot;
  near and far equally sharp.
- It stands here and nowhere else. Nothing round and spoked may be near the two dark places, so it comes after 107. Along the belt (75-83) there is no room for it, from 21 to 46 a leaf lies over us, and beside the split room
  (116-127) it was small, cut off and restless.
- The axle stands exactly where the axle of the book in the last room is (`homeC`, mirrored). So the way leads in there by itself, and the camera path is the same with and without it.
- What went wrong on the way there, and what it was taken for: stripes round the axle, a barber's pole; a light band round the rim, a fairground; red light in the fold between two pages, a slit in a body; axle and hem as two rolls
  of the same stripe, legs in trousers; the skyline folded up between the pages, a grin; loose cards where we come down, a small face with slanting eyes; all the other books there, a town of tower blocks; our own as long as
  seventeen books, a backbone; a light strip of cloth with a round end beside it, the head of a fish, and a red one a tongue; that cloth in nothing but reds, raw flesh, in every round (so a few of its strips are teal and gold: `inks`
  in `02_glsl`, the same in the land under the wheel); ground cut so coarsely that it lay across the fold like a bridge and buried our book; a blank back on the last page of our book, a flash as it turns
  past us (114.9); the two sheets that bow beside our page as we come in (`guides`): without the rows of books round them they hung in the air; the ground giving way far below our book, which then hung there too.
- Shown to viewers who had none of this (AI agents, fifteen stills in order, two rounds of five): all ten call it a paddle wheel or a water wheel, 40 to 100 m high. The strongest pictures for them: the two walls open on a wide
  land (111.75), and the grain on the pages turns out to be hundreds of rooms (110.5). All ten see that the small thing at the end is built like the wheel. None of them understands the way out: why a page comes away from the axle,
  and where the two dozen others are. Look at what else viewers get to read. In the round before these the reminder every agent gets named a task "Build the massive wheel", so that round does not count.
- From 107.06 to 116 there is less to draw than before: at most 1.5 million triangles a picture at 1920x1080, before .5 to 2.5.

## What people report, and where the film has it (2026-12-26; evidence, not a ruling)
Most telling first: how common it is, times how far it sets salvia apart. Lab studies are small. The forum count is 212 people in four Drugs-Forum threads, counted once.

| reported | how often | bars |
|---|---|---|
| hauled along one line, as if down were somewhere else | forum 117 of 212: down 29, sideways 28, back 14, up 7, forward 1; lab 6 of 30 | 57.8-65, 75.6-83.5, 96-98 |
| being a piece of the thing one looks at, held in its place | forum 47 of 212, for 16 the room's own wall, bed or carpet; lab 3 of 8 | 31-44, 68-76 |
| a part-turn that stops and stays | forum 53 of 212; lab 6 of 30 | 46-51, 59-60, 79-84, 97.4-98.2, 103 |
| two places at once, oneself on the join | lab 5 of 8; forum only 17 of 212 | 116.0-127.9; partly 101.5-105.2 |
| one whole place exchanged for another | web 73%, LSD 31% | throughout |
| one fold that goes through the room and through oneself | lab 4 of 30 | 8, 44-51 |
| one equal unit in a long row that moves as a whole | forum 30 of 212 | 24-44 |
| a page that turns with one on it, to nearly the same again | forum 18 of 212, 8 of them are the page | 8-21, 114.9 |
| somebody else decides | web 62% meet someone, LSD 28%; lab 11 of 30 | the sightings; the paper's reactions |
| it was always like this; one small act again and again | forum 19 and 25 of 212 | 21.5-37.5, 43, and in the room at both ends |
| depth drains out and one is stuck on the flat | lab 2 of 8; forum 34 of 212 | 7-8, not again |
| the world is a thin covering, pulled off and hung back | forum 17 of 212 | 8, 44-51, 115.9 |
| in within seconds, out in pieces | lab 26 of 30 | 8, 116-130 |
| scenes go past a still seat, then one is in one of them | web 67%, LSD 16% | partly 24-38 |
| a huge wheel: a tooth of it, or every panel of it another reality | a handful of single reports (Effect Index, two forums), one of them just before coming back; not in the lab studies | 107-112.4 |

- What it is not: patterns crawling over a room that stays, a picture that moves with the music, glow or colour as the event, a slow start, flying straight ahead, a show put on for an onlooker.
- Sources: Addy 2015 (10.1177/0269881115570081), MacLean 2013 (10.1007/s00213-012-2912-9), Maqueda 2015 (10.1093/ijnp/pyv065); web reports: Stiefel 2014 (10.3389/fnint.2014.00020), its
  coding counted again. The comparison is almost only with LSD, and on side, axis and speed nobody has measured anything.

## Who the Lady is (owner's decision, 2026-12-23; overrides anything here that describes her body)
- She is a presence, a spirit. She is not a female human and has no single physical shape: no modelled face, hand, hair, dress or lap.
- Her presence is distinct from the local reactions of the paper.
- She is seen when otherwise normal surroundings and patterns are recognised as her, and felt to look back. It is never concrete.
- Every sighting must also be fully explainable as what is standing there, and must come apart as the camera moves.
- She comes together three times, from one point of the camera's way each: the banks of paper (held 55.7-57.4, shown by the lightning at 56), the valley
  of tiers (93.7-95.6), the hanging sheets, twice (99.9-101.4, and from another place in it, out of other things, 105.6-107). Everywhere else there must be nothing of her.

- **She is in the sky** (newest version, from the `sky-c` branch; replaces the places on the horizon). While lightning lights the cloud there are two places it does not reach: small, far off,
  wider than tall, unequal, never outlined, nothing drawn in them. The folds stay below them. `STORM` in `24_places` draws the sky; `SKY` in `26_city`, `27_props`, `28_arches` says where.
  Without lightning there is nothing to find. Nothing round and spoked stands near them: it reads as an eye.
- Lightning (`STRIKES`, `strike` in `20_world`): cream light on the paper from behind the viewer, one rise, a slow fade, never two within 2 s of real
  time. Calm mode swells instead. `tools/songtest.mjs` checks this for every song. No bolt, no bloom.

## Hard rules
- After the viewer leaves the room (bar 8) no first-person room until bar 116. Rooms may appear only as prints on pages.
- One camera path, no cuts, no crossfades. `tools/continuity.mjs` checks it.
- Everything is a pure function of song time t (and the song's map), so seeking works. The same file always gives the same film.
- Dark: black, near-black, crimson, oxblood, burgundy. Cream, muted gold and teal are accents that earn their place.
- Machinery moves on the beat like a ratchet. Nothing else pulses with the music.
- No text, bloom, particles, kaleidoscopes, tunnels of light, horror faces.

## Conventions
- Right-handed, y up. A camera looks along -z with +x to the right. Rendering is camera-relative: the eye is the origin in every
  shader; `PV` is projection x view-rotation only; JS keeps world positions in doubles and passes `world - camera`.
- Every world has its own coordinates (`place` in `24_places`, all of them in `29_where`). `enter(F)` in `40_scene` makes E, AX and PV those of place F;
  the near and far planes and the fog are then in that place's units. A sighting only works with its V at the origin looking along -z.
- The original song: 127.00 BPM, bar = 240/127 s, bar 0 at 0.05 s. Measured on the owner's own file (222.077 s) and its stems: kicks sit
  within 4 ms of that grid from start to end. The song itself is never stored in this repo.
- Shared GLSL is in `src/02_glsl.js` (`VLIB`, `FLIB`). Use its palette, stripes, lighting and fog so everything looks like one print.
- A sliver of a sheet gives numbers that are none. Take the way a surface faces from `facet`, keep what is read between the corners within its limits (`clamp`), and give `pow` nothing below zero. Each such pixel is a black
  or a glaring dot, and on some graphics chips a block of them.
- One forgotten constant name in a shader makes that object vanish, not the whole picture. `tools/shoot.mjs` prints `fail` counts; read them.

## The drift: what the trip is about, and when it moves on
A breakthrough does not stay one kind of thing. What holds attention goes from sensation, to place, to self, to who else is there; ordinary things come back last, in pieces.
Which scene belongs to which stage is a reading of the film as it stands.

| stage | what holds attention | bars | the picture turns over with |
|---|---|---|---|
| start | what is happening to me and the room? | 0-8 | |
| crossing | where am I? | 8-21.5 | the first page turning |
| peak: the place | what is this place? | 21.5-56 | the view rolling upright onto the plain |
| peak: it looks back | someone is here, and has hold of me | 56-68 | the first lightning |
| peak: what we are | what am I? | 68-94 | being folded and set into a wall |
| peak: who is there | who are they? | 94-116 | lightning again on 94, 100 and 106 |
| return | who am I, where was I? | 116-130 | the room, after the last note |

- **Owner's decision, 2026-12-24:** the trip moves on at the song's significant transitions: a bridge, a solo, a general shift of vibe, a significant change of key. Not just at the
  closest basic one, such as a prechorus into a chorus. Sections need no names, only these events.
- `turns` in `19_song` finds them and gives each a strength (0.6 and up is strong). Every passage is compared with every other, by its notes and by its colour. `bridge`: one that never comes
  back. `solo`: the voice stands aside while the music stays up (`voice`). `key`: another transposition of the song's own mix of notes, and it lasts. `vibe`: colour and weight change
  on both sides for a long while. The same step taken again elsewhere counts for less, unless it is as big as a drop. `new` (not heard before) and `seam` (any edge) are weak and only fill gaps.
- `LM` in `19_song` holds the bars where the picture turns over, and how much: 8, 21.5, 40, 56, 60.5, 68, 86, 94, 100, 106. `makeMap` finds the one chain that puts strong turns of the song under
  strong turns of the picture, lets few strong ones pass unused, and keeps the speed bearable. If a scene is retimed, move its number here too: the plain opens at 21.5, not at 24.
- On 64 full-length songs, going by the turns it hears itself, 85% of the strong ones move the picture (34% before), and 63% of the six stage changes stand on a real turn (21% before,
  7% by chance). A song with two or three
  turns cannot carry all six: the rest go to new music, then to a loud arrival, then to the first beat of a bar.
- To tune it again: github.com/UltraStar-Deluxe/songs has free songs with every sung note timed; the McGill Billboard set has bridges, solos and key changes marked by hand.

## Any song: two clocks
- `src/19_song.js` listens (`analyzeSong`) and lays the film's bars over the song (`makeMap`): a smooth, strictly rising map from seconds to
  film bars 0-130. It is one function with no outside names, because the player runs its text in a Worker. Keep it that way.
- Where the film's landmark bars fall in the song: see "The drift" above. 116 is always the last thing heard; the silent coda after it is always 26.7 s.
- Film clock: `barOf(t)`, `tOf(b)`. All staging is written in film bars. A film bar is `BAR` seconds only at normal speed: for anything per second
  use `tOf(b)-tOf(b-d)`, and `speedAt(b)` for how fast the film runs.
- Beat clock: `Q4(b)`, beats of the song passed at film bar b. Everything that clicks counts these, never `b*4`. `gear` halves or doubles a rate so
  that about as many clicks fall in a stretch as were staged; `paced` does it for walking. `steps`, `TURNS` follow from them.
- `steady` in `19_song` repairs the beat chain: where a song keeps one tempo, slips onto the half-beat and passages counted 4:3 are put back on the pulse.
  It leaves drifting players and real tempo changes alone. A window hears a hit about 12 ms early; the `+1.7` frames correct that. Songs under about 2:09 may run at 2.1.
- `setSong(map)` switches songs, `setSong(null)` returns to the original grid (also used for watching without sound). It rebuilds the camera path (0.4-1 s).
- The camera path is stored on the film's own clock (`filmT`), so it costs the same for any length.
- `LOUD(t)`, `HUSH(t)`: slow loudness and nearness to silence. The lights lean at most a fifth with it (`LEVEL`). Nothing else may pulse with it.
- Under about 2 minutes the music ends at bar 92, 56, 24 or 8 and the film goes on at normal speed. Over about 10 minutes it runs slower than 0.35.

## What the original song does, and what the film does with it (bars)
| bars | song (measured on the stems) | film |
|---|---|---|
| 0-8 | kick and percussion only; the kick stops 7.25-8 | the room; it flattens into a print, then holds still |
| 8-24 | bass in; voice 8.24-17.7 and 20.0-21.7 | first page turns on 8, by its lower corner; caught between pages; round the spine; the view rolls upright onto the plain (21-23) |
| 24-38 | drums out; a sung phrase from every even bar + .25 | drop into a queue of prints of the same room. Every two bars it is gone through from the front to the back, and we with it (31.5, 33.5, 35.5). At 37.5 we are pulled back and not put down again |
| 38-40 | snare build | the line ahead is taken into the roll in one go, the edges bend in and we slip into a vacant fold |
| 40-56 | full drop | carried around with the roll, free at the top (44), over the second roll, low over the rim (49) while a page as large as the plain, with our own room on it, goes over our heads, slowing between banks of folds (52) |
| 56-60 | near silence, starts exactly on 56.0 | one stroke of lightning on 56.0 shows the first sighting; held to 57.4, then parallax takes it apart and the hills begin to shut |
| 60-68 | pads and voice, phrases at 60.36, 62.36, 66.37 | the hills shut on us as we fall between two endless sheets to the press. The surface gathers around us and folds us into our own room (66.7-68) |
| 68-84 | bass, no drums | the wall tightens ahead of each arriving print; the strips more than three away from us only land at 74.3-75.3. Pulled out at 75.6 we face it: it is our own room. We are dragged backwards along the belt while it comes down, then sideways along the ribbons to the seam |
| 84-92 | light drums return on 83.75 | the seam opens to release us over the tiers. One side of the valley gets up and stands over us, and is laid open |
| 92-95.75 | voice, drums and bass all stop | second sighting: the valley dims, one stroke of lightning on 94.0 shows it, held to 95.6 |
| 96-100 | rise | backwards through an opening (97.5). Its two edges meet behind us (98.12) |
| 100-116 | full drop; voice 100.21-101.37, 103.25-103.92, unbroken from 104.12 | third sighting, struck by lightning on the drop (100.0, held to 101.4), apart, round to the right, again under hanging folds (106.0, held to 107). Between the last of them stands the wheel, whole from 108.9. In between two of its pages (111.2), out beside its axle (111.6), down to our own book in the fold it leaves, and back into the slot |
| 116-130 | silence | the room, mirrored; its left half falls back onto the land and comes over again at 127.15; clock backward, chair turned round, stripes left on our hands, the picture blinks at 124.6, the book turns a page back by itself at 127.5 |

Worlds are exchanged only where something hides it (constants above `scene`): the plain is behind us at 51.2, its skyline has sunk behind the hills by 52.4, two printed flaps at 68.05, past the gate 87.3,
the shut door 98.02, over the last folds 108.9. The wheel comes while the hangings and the haze are in front of it (107.06); the land it stands in goes at 111.25, all of it but the two pages beside us at 111.3, both out of sight
behind these two; between them, still shut, comes the ground of the last plain (111.34), and at 112.4 the two are out of the picture. The hall stands in two places: at `SHIFT` (94.6) the camera's coordinates pass from one to the other,
inside a room from which nothing else is visible. `camAt` and `buildPath` handle it; anything that differences camera positions must use `shiftP`, `shiftQ`.

## Code map
`src/19_song` any song to film bars: `analyzeSong` (tempo, beats), `hear` and `turns` (where it turns), `makeMap`. `src/20_world` constants, clocks, page timing. `21_pages` books, prints. `22_iris` far view of the books. `23_fabric` belt, ribbons, press, hangings, night. `24_places` places and solids shared by the worlds. `25_sheet` the viewer's own page at the bottom of the frame.
`25_stock` curved paper, connected sheets, room fragments, the order in which a sheet comes loose, what of it is drawn in a picture and how finely, lightning shadows. `26_city` first sighting and the skyline of the plain. `27_props` second sighting, gate, door. `28_ride` the line, the roll, the wall. `28_arches` third sighting. `29_turn` how the places are turned and how it takes hold of us first. `29_where` where they all stand. `31_land` the land that goes on everywhere, `33_line` the line of pages along our way, `32_two` the last room in two halves, `34_wheel` the wheel and what lies in its fold.
`30_path` the camera. `40_scene` what is drawn when,
light, fog (all the timed curves are at the top). `45_post` print finish. `50_player` song loading, controls, quality steps.
`10_room` draws the room baked by `tools/bake_room.mjs` into `assets/`. `11_folds` batches the moving leaves close to the camera.
The ridge and hanging sheet builders sample the camera path (`way_`, `wayPts`) to lower the material or leave a gap for the camera.

Things that look odd in the code and are deliberate:
- Near pages turn by rolling over themselves (`rollAt` in `21_pages`, `rollU` in `30_path`). A stiff page swings through the camera and reads as a cut.
- At 44.4-45.5 we go over the second roll. The straight way leads through it, and there one looks down a spoked wheel.
- The line and the roll are drawn from 19.6 on, while none of them is in the picture. At 22, where it was, they sprang up over a third of the view in one frame.
- A plain that is being turned is drawn with `rowF`, the same straight pieces cut smaller. Nothing shifts when it takes over from `rowM`.
- From 43.2 the city has its depth to itself (`scene`), so that no ridge changes places with the skyline when the plain is dropped at 51.2.
- The valley has a second copy (`G.t` in `27_props`) for while it is turned: its long sheets are in pieces, and its far end stops where it is out of sight.
- The lists of the city, the valley and the hangings exist twice: as fixed meshes for the sightings and for `WITH.one` off (`m`), and as numbers `pick` chooses from in every other picture (`k`). Both are the same sheets, and the change happens while nothing is loose.
- The two walls we fall between never come loose (`firm:99` in `26_city`). Their cards would fly across the gap.
- While pages are loose the backdrop is not black (`haze`). The ribbons and the gate fade into the same colour.
- The floor of the press is level under the belt. We look back along it, and a rise would stand in front of the wall. With `one` the land does the same: `road` in `31_land` keeps the lane and the place
  of the wall free, and its sides rise only from 7 units beside the middle on (`rise_`).
- With `one` near books vanish a whole page at a time (`f4.w` in `bookP`). Point by point they were a grain over the picture.
- From 107.06 on our own book is only three books long, and its real pages are drawn from any distance (`alone` in `34_wheel`). One sees every page of it by itself there. So its bound edge goes round the axle with it as it turns (`Ao` in
  `homeBook`), and it lies still for a moment before and after (`calm_`). Without that it sprang sideways by half its width eight times in two bars. It turns evenly (`evenly`): swung like the others it filled half the picture from one frame to the next.
- The rows of the last hangings go through each other, because their folds are deeper than the rows are apart. Where one would see it, right beside the opening the wheel shows in, three rows hang further forward and
  two have one form less (`front` in `28_arches`). On the left rows 3 to 5 hang higher than on the right, or two equal ends of cloth stand level on either side of the wheel. Whoever changes the order of the forms there
  has to look at 107.5-108.3 again, in calm mode too, and with the folds in all eight positions: they move on by an eighth with every beat, and each song comes there with another one.
- `pageA` is never wrapped to +-180 degrees. Wrapping it sent the camera through the spine.
- The ribbons are the `RIB` block at the end of `23_fabric`. `night()` there copies the backdrop's colour: change both together.
- Below 65.15 the city shares one depth buffer with the press floor; after that the press has its own, because it needs a near plane of 0.045.

## Checking work (real Chrome, D3D11; software rendering proves nothing here)
- `node tools/shoot.mjs name 20 20.5 21` or `name 40:44:.15`: stills by bar, plus `shots/name_sheet.jpg`. Env: W H TW TC, LOW=1.
- `node tools/lab.mjs labs/folds.js` checks that each room print is distinct and that the bank reacts and returns to the same image on seek.
  The original figure studies use `labs/legacy_figures.js`, which stays outside the player.
- `node tools/lab.mjs labs/turn.js` checks that the sightings are untouched by the turning and that a seek lands in the same turn, in calm mode and over a short song too.
- `node tools/lab.mjs labs/again.js` checks that the rounds that go past us in the line are alike, that the last one is not, and seeking, in calm mode and over a short song too.
- `node tools/lab.mjs labs/one.js` checks that the order of the forms neither clumps nor comes round, that nothing of the one land is there while she can be seen, and seeking, in calm mode and over a short song too.
- `node tools/lab.mjs labs/two.js` checks the same for the split room: nothing before 116, the right side untouched but for the wallpaper beside the crease, put down as it was.
- `node tools/lab.mjs labs/wheel.js` checks that the wheel is drawn where it should be, that nothing of it shows before 107.06, above all not while she can be seen, that it turns one way only, that we go in through the gap and never through a page, and seeking, in calm mode, over a
  short song and over a long one too.
- `node tools/lab.mjs labs/steps.js` looks at the bars in its list, where something is switched on or off, and finds steps far too small for `continuity`. A new switch has to be added to the list, to four decimals, also one
  that hangs on a height or an angle.
- `node tools/continuity.mjs [from to]`: compares every 1/60 s frame with its neighbours and lists jumps. Known and wanted: the page
  turn at 11.36 (the last one at 114.9 stays just under the limit), the four strokes of lightning (56, 94, 100, 106) and a faint print-to-room swap at 115.9 (the same the other way round at 7.25 is so
  faint that only `labs/steps.js` sees it). Anything else is new.
- `node tools/smooth.mjs <film.html> <song> <from s> <to s>`: plays that stretch in a fresh browser and lists frame times second by second, W and H from the environment. Run it alone.
- `node tools/perf.mjs`: frame cost. `node tools/pathcheck.mjs from to step`: camera path. `node tools/where.mjs bar x y z [place]`: is it on screen.
- `MAP=<json>` or `SONGFILE=<path>` in front of shoot, continuity, perf or pathcheck lays the film over that song (needs ffmpeg).
- `node tools/songtest.mjs <files or folders>`: tempo, the song's turns, landmarks, speeds and flags. `!` marks a strong turn that moves nothing. `PLOT=1` draws loudness with turns and landmarks, `OUT=<folder>` writes maps.
- `node tools/anysong.mjs <short> <other> [long]`: swapping songs, calm mode, no Worker, bad file, any length, in the built file.
- `node tools/play.mjs [song file]`: the built file, played, seeked, context lost, to the end. `node tools/phone.mjs`: emulated phone, calm mode.
