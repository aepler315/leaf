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
- Thousands of spindles lie radially round a dark hub. That plain of turning rollers is the **iris of her eye** (radius 2000).
- The **striped figures** (height ~6) tend the pages. Colossal ones (height ~1500) stand round the rim: her **lashes**.
- **Ribbons** of pages are her threads and hair; pleated stacks of pages are her clothes; terraces of stacked sheets are her skin.
- The lamp in the home room is the one warm light among cold ones: the **glint in her eye**. The other eye has one too.
  She puts the viewer back in the other eye, which is why the last room is mirrored.
- She is never announced. Nothing is a billboard, a transparent portrait or a floating head: she is what the scenery was.

## Who the Lady is (owner's decision, 2026-12-23; overrides anything here that describes her body)
- She is a presence, a spirit. She is not a female human and has no single physical shape: no modelled face, hand, hair, dress or lap.
- She is what most of the cogs and the endless machinery are propping up.
- She is seen when otherwise normal architecture and patterns are recognised as her, and felt to look back. It is never concrete.
- Every sighting must also be fully explainable as architecture, and must come apart as the camera moves.
- Status: `master` still shows a literal woman in bars 50-111. Branch `presence` replaces that.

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
- Face frame: 1 unit = 1000 world units, origin midway between the eyes, +x viewer's right, +z out of the face.
- The original song: 127.00 BPM, bar = 240/127 s, bar 0 at 0.05 s. Measured on the owner's own file (222.077 s) and its stems: kicks sit
  within 4 ms of that grid from start to end. The song itself is never stored in this repo.
- Shared GLSL is in `src/02_glsl.js` (`VLIB`, `FLIB`). Use its palette, stripes, lighting and fog so everything looks like one print.
- One forgotten constant name in a shader makes that object vanish, not the whole picture. `tools/shoot.mjs` prints `fail` counts; read them.

## Any song: two clocks
- `src/19_song.js` listens (`analyzeSong`) and lays the film's bars over the song (`makeMap`): a smooth, strictly rising map from seconds to
  film bars 0-130. It is one function with no outside names, because the player runs its text in a Worker. Keep it that way.
- Landmark bars 8, 24, 38, 40, 56, 60, 68, 84, 92, 96, 100 are put on the song's own arrivals, drops and hushes. `WANT`, `STIFF` and `pull`
  say what each one looks for. 116 is always the last thing heard; the silent coda after it is always 26.7 s.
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
| 40-56 | full drop | gears (second lap looks down the axle), low flight to the rim, up a lash facing its robe, back over her lit face |
| 56-60 | near silence, starts exactly on 56.0 | her light goes out on 56.0; two eyes; one blink at 57.5 |
| 60-68 | pads and voice, phrases at 60.36, 62.36, 66.37 | fall past collar, bodice and lap into the cloth; keepers find us; her eyes are shut for the breath 65.7-66.3 and open on the phrase; they fold us into our own room (66.7-69) |
| 68-84 | bass, no drums | the press remakes us, four rollers seen four ways; the belt becomes one printed road, parts into ribbons, and is gathered between towers |
| 84-92 | light drums return on 83.75 | the towers are a hand; it lifts us; up her face |
| 92-95.75 | voice, drums and bass all stop | before the closed eye; the lid trembles from 93 and opens 94-96 |
| 96-100 | rise | the retreat |
| 100-116 | full drop; voice 100.21-101.37, 103.25-103.92, unbroken from 104.12 | the whole Lady, keepers filing across her lap; the voice is hers (`LIPS`); she turns a page and the giant book behind her turns with it, and the next page already has her in it; into the other eye; back into the slot |
| 116-130 | silence | the room, mirrored; clock backward, chair turned round, stripes left on our hands, the picture blinks at 124.6, the book turns a page back by itself at 127.5 |

Bars 53-56 must stay lit: the light going out belongs to the music stopping. Her right hand is not drawn before 77.6, so it cannot be guessed early.

## Code map
`src/19_song` any song to film bars. `src/20_world` constants, clocks, page timing. `21_pages` books, prints. `22_iris` far view of the books. `23_fabric` clothes, hair, belt, press.
`24_eye` lids, lashes. `25_sheet` the viewer's own page at the bottom of the frame. `30_path` the camera. `40_scene` what is drawn when,
light, fog, blinks (all the timed curves are at the top). `45_post` print finish. `50_player` song loading, controls, quality steps.
`10_room` `11_figures` `12_face` `13_hand` are the four sculpted assets; `tools/bake_*.mjs` make their data in `assets/`.

Things that look odd in the code and are deliberate:
- Near pages turn by rolling over themselves (`rollAt` in `21_pages`, `rollU` in `30_path`). A stiff page swings through the camera and reads as a cut.
- `pageA` is never wrapped to +-180 degrees. Wrapping it sent the camera through the spine.
- The giant book behind her (99-110) is `skyP.book` in `23_fabric`, ray-traced on the backdrop, timed by `SWEEP`. It uses print layers 9 and 4.
- The ribbons are the `RIB` block at the end of `23_fabric`. `night()` there copies the backdrop's colour: change both together.
- Far and near passes have separate fog (`FOGF`, `FOGN`). Where two passes become one (77.3) the two must have met first, or things vanish in one frame.
- Trim measured in face units is tens of metres wide. Narrow it by pixel size (`px` in `12_face`) or it becomes a beam up close.

## Checking work (real Chrome, D3D11; software rendering proves nothing here)
- `node tools/shoot.mjs name 20 20.5 21` or `name 40:44:.15`: stills by bar, plus `shots/name_sheet.jpg`. Env: W H TW TC, LOW=1.
- `node tools/continuity.mjs [from to]`: compares every 1/60 s frame with its neighbours and lists jumps. Known and wanted: the last page
  turn at 114.9 and a faint print-to-room swap at 115.9. Anything else is new.
- `node tools/perf.mjs`: frame cost. `node tools/pathcheck.mjs from to step`: camera path. `node tools/where.mjs bar x y z`: is it on screen.
- `MAP=<json>` or `SONGFILE=<path>` in front of shoot, continuity, perf or pathcheck lays the film over that song (needs ffmpeg).
- `node tools/songtest.mjs <files or folders>`: tempo, landmarks, speeds and flags. `PLOT=1` draws loudness with the landmarks, `OUT=<folder>` writes maps.
- `node tools/anysong.mjs <short> <other> [long]`: swapping songs, calm mode, no Worker, bad file, any length, in the built file.
- `node tools/play.mjs [song file]`: the built file, played, seeked, context lost, to the end. `node tools/phone.mjs`: emulated phone, calm mode.
