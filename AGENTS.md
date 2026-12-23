# Leaf

A continuous, song-locked WebGL2 film. One self-contained HTML file; the viewer loads their own copy of
"Say Yes to Heaven (Anyma Remix)" (222.07 s). `original/Leaf_1.html` is the first version and is never edited.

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

## Hard rules
- After the viewer leaves the room (bar 8) no first-person room until bar 116. Rooms may appear only as prints on pages.
- One camera path, no cuts, no crossfades. `tools/continuity.mjs` checks it.
- Everything is a pure function of song time t, so seeking works.
- Dark: black, near-black, crimson, oxblood, burgundy. Cream, muted gold and teal are accents that earn their place.
- Machinery moves on the beat like a ratchet. Nothing else pulses with the music.
- No text, bloom, particles, kaleidoscopes, tunnels of light, horror faces.

## Conventions
- Right-handed, y up. A camera looks along -z with +x to the right. Rendering is camera-relative: the eye is the origin in every
  shader; `PV` is projection x view-rotation only; JS keeps world positions in doubles and passes `world - camera`.
- Face frame: 1 unit = 1000 world units, origin midway between the eyes, +x viewer's right, +z out of the face.
- Song: 127.00 BPM, bar = 240/127 s, bar 0 at 0.05 s (checked against the recording's envelope; edges within 0.08 s).
- Shared GLSL is in `src/02_glsl.js` (`VLIB`, `FLIB`). Use its palette, stripes, lighting and fog so everything looks like one print.
