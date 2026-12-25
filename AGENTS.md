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
- Thousands of spindles lie radially round a hub: a round plaza of turning rollers (radius 2000, `iris` in the code), paved in blocks. Far towers and wheels stand round it.
  The second plain also has a town in its hub and great wheels lying flat over the paving (`yard` in `26_city`). It must never look like an eye: no rays or rings
  running round it, no bare dark middle, and it is met low over its own skyline (`AWAY_` in `29_where`, `diveP`), never from above: from above it is an iris with lashes. The city of arches
  stands beside it with the same upright for that reason.
- Beyond its rim lies the lamp-lit city; on the city's floor stands the press; the belt runs from the press to a gate of towers; behind the gate
  is the hall of props; the hall is one dark building in the city of arches; behind that city lies the plain's mirror image, where the last room is.
- The **striped figures** (height ~6) tend the pages. **Ribbons** of pages come off the press.
- The lamp in the home room is the one warm light among cold ones. The last room is mirrored because it belongs to the mirrored plain.
- Nothing is a billboard or a transparent portrait.

## Who the Lady is (owner's decision, 2026-12-23; overrides anything here that describes her body)
- She is a presence, a spirit. She is not a female human and has no single physical shape: no modelled face, hand, hair, dress or lap.
- She is what most of the cogs and the endless machinery are propping up.
- She is seen when otherwise normal architecture and patterns are recognised as her, and felt to look back. It is never concrete.
- Every sighting must also be fully explainable as architecture, and must come apart as the camera moves.
- She comes together three times, from one point of the camera's way each: the city (held 55.7-57.4, shown by the lightning at 56), the props of the
  hall round a gap (93.7-95.6), the city of arches, twice (99.9-101.4, and from another place in it, out of other things, 105.6-107). Everywhere else there must be nothing of her.

- **Size and distance (owner's decision, 2026-12-24; replaces every larger size).** The two places are small and far away, on the horizon line, beyond the last of the
  city. The pair together spans about a fifth of the picture's width at 16:9 (all of it fits an upright phone), each far wider than tall, inner ends low, the two unequal.
  They are never a hole in the middle of things or a mask that fills the frame. The distance has to be felt: buildings are all of one real size, so row behind row of
  them shrinks toward the horizon; haze lies between; a few thin nearer towers cross in front of an outer end. The rest of the picture may lean toward them.
  Before a strike they are hard to pick out from the ordinary dark; at the strike they must be found within a second, on a phone too. The far end is then the lightest
  part of the picture, so that they are the only black in it.
- At all three: nothing is ever put inside them, they take no light, are never outlined, and do not move or blink. They exist because everything stops there.
  Nothing round and spoked stands at the height of the horizon near them, and no roof ornament stands up into them: either reads as an eye.
- Their shape as V sees it is one fine picture (`voidData`, `voidTex`, `gap()` in `24_places`), only over the small part of the view round the horizon. Keep the pair inside it.
- The city's sighting (`HOLES` in `26_city`): only the last range of towers (beyond `LAST`) is dark there. Everything nearer is dealt in rows (`row`) with roofs below the eye along
  the middle and climbing at the sides, and `cap` keeps it under the two places. The view looks a little down so that the horizon lies above the middle.
- The hall's sighting (`HOLES` in `27_props`): only the last row and the end wall (beyond `LASTH`) are dark there. Size and distance of every bridge follow `lcFar`. High bridges
  hang from the roof on rods, low ones stand on legs (`lcHold`); neither may cross a place. The hall grows dim to 93.9, one strike on 94, held to 95.6. The lightning is weaker on
  what is near us (`deep` in the shader), and the far end stays lit afterwards.
- The arches' sightings (`S1`, `S2` in `28_arches`): from the first place, rope bridges slung between masts sag down behind one another to the horizon, and vaulted halls and
  aqueducts stand below. From the second, a right angle further round (`HB2`, `YAW`), shafts hang from a roof carried by great arches and stepped towers rise to meet them; the
  two halves share no piece. Nothing at all stands in the two places, however far off (`clear`, `below`), so parallax alone opens and closes them. Nothing there may stand further off than
  about 1100: beyond that it would still be in view when the city is exchanged for the plain. The shafts' collars (`LINES`) are level, but from the second place they run together into long
  lines. Strikes on 100 (the drop) and 106; it grows dim before each. The door out of the hall must stay below the first picture, or it reads as a mouth. The great wheel is
  only drawn after 105: behind the slung bridges its rings read as an eye.
- Lightning (`STRIKES`, `strike` in `20_world`): cream light on the architecture from behind the viewer, one rise, a slow fade, never two within 2 s of real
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
| peak: what we are | what am I? | 68-94 | being folded into a page and pressed |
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
| 8-24 | bass in; voice 8.24-17.7 and 20.0-21.7 | first page turns on 8; caught between pages; round the spine; the view rolls upright onto the plain (21-23) |
| 24-38 | drums out; a sung phrase from every even bar + .25 | the plain of books; the keeper lifts and inspects us |
| 38-40 | snare build | fed into the gears |
| 40-56 | full drop | gears (second lap looks down the axle), low flight over the plain to the rim (49), over the roofs, into the city (52); slower and slower |
| 56-60 | near silence, starts exactly on 56.0 | one stroke of lightning on 56.0 shows the first sighting; held to 57.4, then parallax takes it apart |
| 60-68 | pads and voice, phrases at 60.36, 62.36, 66.37 | fall between the towers to the floor of the press; keepers find us; they fold us into our own room (66.7-69) |
| 68-84 | bass, no drums | the press remakes us, four rollers seen four ways; the belt becomes one printed road, parts into ribbons, and is gathered by a gate of towers |
| 84-92 | light drums return on 83.75 | through the gate, up through the hall of props |
| 92-95.75 | voice, drums and bass all stop | second sighting: the hall dims, one stroke of lightning on 94.0 shows it, held to 95.6 |
| 96-100 | rise | backwards out through the door (97.5); its shutter comes down (98.12) |
| 100-116 | full drop; voice 100.21-101.37, 103.25-103.92, unbroken from 104.12 | third sighting, struck by lightning on the drop (100.0, held to 101.4), apart, round to the right through the masts, again from other pieces (106.0, held to 107); over the roofs and through the great wheel (108.5); low over the skyline and across the wheels of the mirrored plain; back into the slot |
| 116-130 | silence | the room, mirrored; clock backward, chair turned round, stripes left on our hands, the picture blinks at 124.6, the book turns a page back by itself at 127.5 |

Worlds are exchanged only where something hides it (constants above `scene`): the plain is behind us at 51.2, two printed flaps at 68.05, past the gate 87.3,
the shut door 98.2, over the last roofs 108.9. The hall stands in two places: at `SHIFT` (94.6) the camera's coordinates pass from one to the other,
inside a room from which nothing else is visible. `camAt` and `buildPath` handle it; anything that differences camera positions must use `shiftP`, `shiftQ`.

## Code map
`src/19_song` any song to film bars: `analyzeSong` (tempo, beats), `hear` and `turns` (where it turns), `makeMap`. `src/20_world` constants, clocks, page timing. `21_pages` books, prints. `22_iris` far view of the books. `23_fabric` belt, ribbons, press, hangings, night. `24_places` places and solids shared by the worlds. `25_sheet` the viewer's own page at the bottom of the frame.
`26_city` first sighting and the skyline of the plain. `27_props` second sighting, gate, door. `28_arches` third sighting. It draws with the hall's shader (`HALL.skin`, `HALL.reach`). `29_where` where they all stand.
`30_path` the camera. `40_scene` what is drawn when,
light, fog (all the timed curves are at the top). `45_post` print finish. `50_player` song loading, controls, quality steps.
`10_room` `11_figures` are the two sculpted assets; `tools/bake_room.mjs` makes the room's data in `assets/`.
A world drops, when it is built, every piece that stands in the camera's way (`way`, `LCP`, `wayPts`); the two cities drop the whole structure it belongs to. If the path changes, those lists follow it.

Things that look odd in the code and are deliberate:
- Near pages turn by rolling over themselves (`rollAt` in `21_pages`, `rollU` in `30_path`). A stiff page swings through the camera and reads as a cut.
- `pageA` is never wrapped to +-180 degrees. Wrapping it sent the camera through the spine.
- The ribbons are the `RIB` block at the end of `23_fabric`. `night()` there copies the backdrop's colour: change both together.
- Below 65.15 the city shares one depth buffer with the press floor; after that the press has its own, because it needs a near plane of 0.045.

## Checking work (real Chrome, D3D11; software rendering proves nothing here)
- `node tools/shoot.mjs name 20 20.5 21` or `name 40:44:.15`: stills by bar, plus `shots/name_sheet.jpg`. Env: W H TW TC, LOW=1.
- `node tools/continuity.mjs [from to]`: compares every 1/60 s frame with its neighbours and lists jumps. Known and wanted: the last page
  turn at 114.9 and a faint print-to-room swap at 115.9. Anything else is new.
- `node tools/perf.mjs`: frame cost. `node tools/pathcheck.mjs from to step`: camera path. `node tools/where.mjs bar x y z [place]`: is it on screen.
- `MAP=<json>` or `SONGFILE=<path>` in front of shoot, continuity, perf or pathcheck lays the film over that song (needs ffmpeg).
- `node tools/songtest.mjs <files or folders>`: tempo, the song's turns, landmarks, speeds and flags. `!` marks a strong turn that moves nothing. `PLOT=1` draws loudness with turns and landmarks, `OUT=<folder>` writes maps.
- `node tools/anysong.mjs <short> <other> [long]`: swapping songs, calm mode, no Worker, bad file, any length, in the built file.
- `node tools/play.mjs [song file]`: the built file, played, seeked, context lost, to the end. `node tools/phone.mjs`: emulated phone, calm mode.
