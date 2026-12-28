# Oscar's Very Good Day — 3D branch

A pixelated 3D build of the game: the same house, family, six things and day,
in a chunky low-poly 3D world.

**Play it:** open `standalone3d/index.html` in a browser. One file, nothing to
install.

**Build it:**

```
npm install
npx esbuild src3d/main.ts --bundle --format=iife --target=es2020 \
  --outfile=standalone3d/game3d.js
```

The look is a rendering rule, not a filter: the scene is rendered into a
buffer **216 lines tall** (width follows the aspect, so pixels stay square) and
that buffer is scaled to the window with nearest-neighbour. The HUD and the
dialogue plates will be drawn into the same buffer, at the same resolution, so
they belong to the picture instead of sitting on top of it.

The 2D build on `main` is untouched and remains the fallback.
