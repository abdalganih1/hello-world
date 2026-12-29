3D parts of the circuit page. `parts/*.js` one file per part, `kit.js` helpers, `stage.js` lighting and camera.
Setup once: `npm i three@0.180 esbuild` in any folder outside the repo, then `export LIB3D=<that folder> PW=$(npm root -g)/playwright`.
`node render.mjs relay /tmp/out` renders one part for checking. `node bundle.mjs` writes `../webapp/circuit3d.js` and the pictures in `../webapp/parts/`.
