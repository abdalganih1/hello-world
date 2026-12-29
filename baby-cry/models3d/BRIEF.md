# How to build one part
You write ONE OR TWO files: `parts/<name>.js` in this folder (names are in your task). Touch nothing else in the repository, make no git commits, deploy nothing.
Read `kit.js` (helpers, materials) and `parts/resistor.js` (the format) first. three.js r180, plain ES module, procedural geometry only: no downloaded models, images or fonts.

Goal: someone who has the real component on the desk recognises it at once and thinks it is a product photo. Real proportions and dimensions (from what you know, or a quick look at a datasheet), real small details: solder joints, moulding marks, screw slots, chamfers, silkscreen, printed text, bent legs. Bevel edges; no bare boxes. Colours deep enough: the lighting is bright.

Export:
- `view = { az, el }`: camera of the still used in the circuit diagram (orthographic, degrees). Keep the values your task gives.
- `build(opts)` returning `{ group, anchors, set }`.
  - `group`: THREE.Group, mm, Y up, main face to +Z, centred near the origin.
  - `anchors`: `{ pinName: [x, y, z] }`, the exact points where a wire attaches, with exactly the pin names of your task (used to connect the diagram's wires).
  - `set(state)`: optional; changes the look for the states in your task. It must be reversible.
- Mark pieces that come off with `explode(obj, dx, dy, dz)` so that the taken-apart view shows what is INSIDE (this page teaches students how the part works). Offsets are in the parent's axes. Model the inside for real; it is hidden when closed. Exploded pieces must not overlap, and the overall spread should stay under about 3x the part's size.

Limits: under 90k triangles (use fewer segments on tiny repeated things; reuse geometries), few materials, decal canvases under 1500 px a side. No timers, no randomness that changes between builds, no textures from the net. Text on the part is Latin only.

Check your work: from this folder
  export LIB3D=/tmp/claude-0/s/459544754447/scratchpad/b3 PW=$(npm root -g)/playwright
  node render.mjs <name> /tmp/claude-0/s/459544754447/scratchpad/r3
then open the PNG `/tmp/claude-0/s/459544754447/scratchpad/r3/<name>.png` with Read: diagram still (pink dots = your anchors), 3/4, back, taken apart. Compare critically with the real component, fix, render again. Usually 3 to 5 rounds. Stop when it is convincing.

Report back in under 120 words: file names, view, anchors, what `set` accepts, triangle count, and anything you are unsure about.
