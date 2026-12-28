var Oscar = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/game/engine.ts
  var engine_exports = {};
  __export(engine_exports, {
    mountOscar: () => mountOscar
  });

  // src/game/palette.ts
  var P = {
    grass1: "#8cbf6c",
    grass2: "#7bad5b",
    grass3: "#6a9b4d",
    grassTuft: "#9dcd7a",
    grassDark: "#5c8a44",
    path: "#d9c492",
    path2: "#cbb17d",
    pathEdge: "#bda471",
    soil: "#8b6440",
    soil2: "#7a5738",
    soilDark: "#684a30",
    water: "#6fb3c4",
    water2: "#5fa2b4",
    waterShallow: "#8ecad6",
    waterFoam: "#b3e0e6",
    wall: "#e8d5b0",
    wallShade: "#cfb891",
    roof: "#b8564b",
    roofDark: "#96423a",
    roofLight: "#c96a5c",
    floor: "#cbaa7a",
    floor2: "#bd9b6a",
    floorLine: "#a98757",
    wood: "#a9713f",
    woodDark: "#7d4f2a",
    woodLight: "#c08a54",
    leaf1: "#4f8b4a",
    leaf2: "#3f7440",
    leaf3: "#63a355",
    trunk: "#7d5738",
    // Oscar's coat: a warm toasty gold. Rich on the back, head and ears, going
    // lighter only on the muzzle, the chest and the feathering on the legs and
    // tail. Nothing here is sand, cream all over or white.
    fur: "#d69a43",
    furMid: "#e6b160",
    furShade: "#ae7429",
    furDeep: "#87561d",
    coatHi: "#f0c47a",
    cream: "#f2d8a4",
    nose: "#3b2b26",
    noseHi: "#6d564d",
    eye: "#2b1f1c",
    eyeBrown: "#6b4a3a",
    tongue: "#e78f8f",
    tongueDark: "#c97070",
    heart: "#e8798b",
    sparkle: "#ffe9a8",
    sparkle2: "#fff8de",
    plaid: "#3d4d66",
    plaidLine: "#eae5d7",
    plaidRed: "#ad534b",
    ink: "#3a2c26",
    inkSoft: "#6b5647",
    paper: "#fbf1dc",
    paperEdge: "#e3cfa9",
    panel: "#2f2620",
    golden: "#f7bd7e",
    dusk: "#c98a6a",
    sky: "#bfe0d8",
    shirt: "#8b8f96",
    shirtDark: "#767a82",
    skin: "#c98d67",
    hair: "#2a1f1c"
  };

  // src/game/art.ts
  function px(ctx, x, y, w, h, c) {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function ell(ctx, cx, cy, rx, ry, c) {
    ctx.fillStyle = c;
    const r = Math.round(ry);
    for (let dy = -r; dy <= r; dy++) {
      const k = 1 - dy * dy / (ry * ry);
      if (k <= 0) continue;
      const w = Math.round(rx * Math.sqrt(k));
      if (w <= 0) continue;
      ctx.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2, 1);
    }
  }
  function capsule(ctx, x0, y0, x1, y1, r, c) {
    const steps = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      ell(ctx, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, r, r, c);
    }
  }
  function drawPortrait(ctx, w, h) {
    px(ctx, 0, 0, w, h, P.plaid);
    for (let x = 0; x < w; x += 16) px(ctx, x, 0, 4, h, P.plaidLine);
    for (let y = 0; y < h; y += 16) px(ctx, 0, y, w, 4, P.plaidLine);
    for (let x = 9; x < w; x += 32) px(ctx, x, 0, 1, h, P.plaidRed);
    for (let y = 9; y < h; y += 32) px(ctx, 0, y, w, 1, P.plaidRed);
    ctx.fillStyle = "rgba(46,32,26,0.30)";
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(Math.round(w / 2), Math.round(h * 0.96));
    const k = h / 96;
    ell(ctx, 0, 0, 30 * k, 14 * k, P.fur);
    ell(ctx, 0, 3 * k, 18 * k, 12 * k, P.cream);
    ell(ctx, -24 * k, 5 * k, 8 * k, 10 * k, P.furShade);
    ell(ctx, 24 * k, 5 * k, 8 * k, 10 * k, P.furShade);
    for (const s of [-1, 1]) {
      capsule(ctx, 17 * s * k, -47 * k, 23 * s * k, -14 * k, 6 * k, P.furShade);
      capsule(ctx, 21 * s * k, -20 * k, 22 * s * k, -7 * k, 5 * k, P.furDeep);
      capsule(ctx, 14 * s * k, -45 * k, 18 * s * k, -22 * k, 3.4 * k, P.fur);
      ell(ctx, 22 * s * k, -5 * k, 4.4 * k, 3 * k, P.furDeep);
    }
    ell(ctx, 0, -38 * k, 26 * k, 23 * k, P.fur);
    ell(ctx, 0, -52 * k, 17 * k, 9 * k, P.furMid);
    ell(ctx, -21 * k, -30 * k, 8 * k, 9 * k, P.furShade);
    ell(ctx, 21 * k, -30 * k, 8 * k, 9 * k, P.furShade);
    ell(ctx, 0, -21 * k, 13 * k, 12 * k, P.cream);
    ell(ctx, 0, -13 * k, 10 * k, 6 * k, P.paper);
    ell(ctx, 0, -31 * k, 5 * k, 4 * k, P.furMid);
    ell(ctx, 0, -26 * k, 7 * k, 5 * k, P.nose);
    px(ctx, -4 * k, -29 * k, 3 * k, 2 * k, P.noseHi);
    px(ctx, -3.5 * k, -24 * k, 2 * k, 2 * k, P.inkSoft);
    px(ctx, 2 * k, -24 * k, 2 * k, 2 * k, P.inkSoft);
    px(ctx, -1 * k, -22 * k, 2 * k, 4 * k, P.furShade);
    px(ctx, -6 * k, -18 * k, 5 * k, 1.5 * k, P.furShade);
    px(ctx, 2 * k, -18 * k, 5 * k, 1.5 * k, P.furShade);
    ell(ctx, 0, -12 * k, 3 * k, 2 * k, P.tongue);
    px(ctx, -2 * k, -11 * k, 5 * k, 1.5 * k, P.tongueDark);
    for (const s of [-1, 1]) {
      const ex = 13 * s * k;
      ell(ctx, ex, -37 * k, 3.2 * k, 3.2 * k, P.eyeBrown);
      ell(ctx, ex, -37 * k, 2 * k, 2.2 * k, P.eye);
      px(ctx, ex - 2.5 * k, -39 * k, 1.5 * k, 1.5 * k, P.paper);
      px(ctx, ex - 4 * k, -41 * k, 8 * k, 1.5 * k, P.furShade);
      px(ctx, ex - 4 * k, -42.5 * k, 8 * k, 1.5 * k, P.furMid);
    }
    ctx.restore();
  }
  function drawTree(ctx, variant, sway) {
    const s = Math.round(Math.sin(sway) * 1.2);
    px(ctx, -3, -14, 6, 15, P.trunk);
    px(ctx, -3, -14, 2, 15, P.woodDark);
    px(ctx, 2, -10, 1, 5, P.wood);
    ell(ctx, 0, -30, 16, 14, P.leaf2);
    ell(ctx, -6 + s, -34, 12, 11, P.leaf1);
    ell(ctx, 7 + s, -33, 10, 10, P.leaf1);
    ell(ctx, 0, -22, 13, 5, P.leaf2);
    ell(ctx, -5 + s, -39, 8, 5, P.leaf3);
    ell(ctx, 6 + s, -37, 5, 4, P.leaf3);
    px(ctx, -10 + s, -44, 3, 2, P.leaf3);
    if (variant === 1) {
      px(ctx, -2, -36, 3, 2, P.leaf3);
      px(ctx, 4, -30, 2, 2, P.leaf3);
    }
  }
  function drawBush(ctx) {
    ell(ctx, 0, -7, 10, 7, P.leaf2);
    ell(ctx, -4, -10, 6.5, 5, P.leaf1);
    ell(ctx, 4, -9, 6, 5, P.leaf1);
    ell(ctx, 0, -13, 5, 3, P.leaf3);
    px(ctx, -7, -9, 2, 2, P.leaf3);
  }
  function drawBench(ctx) {
    px(ctx, -13, -6, 3, 7, P.woodDark);
    px(ctx, 10, -6, 3, 7, P.woodDark);
    px(ctx, -15, -13, 30, 3, P.wood);
    px(ctx, -15, -9, 30, 3, P.woodLight);
    px(ctx, -15, -16, 30, 3, P.wood);
    px(ctx, -15, -13, 30, 1, P.woodDark);
    px(ctx, -15, -9, 30, 1, P.woodDark);
    px(ctx, -15, -16, 30, 1, P.woodLight);
  }
  function drawLamp(ctx, lit) {
    px(ctx, -2, -30, 4, 30, P.woodDark);
    px(ctx, -1, -30, 1, 30, P.wood);
    px(ctx, -5, -38, 10, 8, P.panel);
    px(ctx, -4, -37, 8, 6, lit ? P.golden : P.paperEdge);
    px(ctx, -6, -40, 12, 2, P.woodDark);
    if (lit) {
      px(ctx, -4, -37, 8, 2, P.sparkle2);
    }
  }
  function drawBowl(ctx) {
    ell(ctx, 0, -4, 8, 3.4, P.water2);
    ell(ctx, 0, -6, 8, 2.6, P.waterShallow);
    ell(ctx, 0, -6, 5, 1.4, P.waterFoam);
    px(ctx, -8, -4, 16, 1, P.water);
  }
  function drawBed(ctx) {
    px(ctx, -24, -16, 48, 16, P.woodDark);
    px(ctx, -23, -18, 46, 8, P.plaid);
    for (let x = -22; x < 22; x += 9) px(ctx, x, -18, 2, 14, P.plaidLine);
    for (let y = -17; y < -4; y += 6) px(ctx, -23, y, 46, 2, P.plaidLine);
    for (let x = -16; x < 22; x += 18) px(ctx, x, -18, 1, 14, P.plaidRed);
    px(ctx, -24, -4, 48, 4, P.wood);
    px(ctx, -24, -1, 48, 1, P.woodDark);
    ell(ctx, -15, -21, 10, 4, P.paper);
    px(ctx, -24, -22, 18, 1, P.paperEdge);
  }
  function drawTv(ctx, t) {
    px(ctx, -17, -24, 34, 20, P.panel);
    px(ctx, -15, -22, 30, 16, P.sky);
    const flick = Math.sin(t * 3) > 0 ? 1 : 0;
    px(ctx, -15, -9, 30, 3, P.leaf1);
    ell(ctx, -6 + flick, -14, 6, 3.6, P.fur);
    ell(ctx, -1 + flick, -16, 3, 3, P.fur);
    ell(ctx, 5, -13, 4, 3, P.furShade);
    px(ctx, -18, -4, 36, 4, P.woodDark);
    px(ctx, -18, -4, 36, 1, P.wood);
  }
  function drawBall(ctx) {
    ballShape(ctx, 0, 0);
  }
  function ballShape(ctx, x, y) {
    ell(ctx, x, y, 3, 3, P.leaf3);
    px(ctx, x - 2, y - 2, 2, 1, P.sparkle2);
    px(ctx, x - 3, y, 1, 2, P.paper);
    px(ctx, x + 1, y + 1, 2, 1, P.leaf1);
  }
  function drawFence(ctx) {
    px(ctx, -8, -11, 2, 11, P.wood);
    px(ctx, 6, -11, 2, 11, P.wood);
    px(ctx, -8, -9, 16, 2, P.woodLight);
    px(ctx, -8, -5, 16, 2, P.woodLight);
    px(ctx, -8, -11, 2, 1, P.woodDark);
    px(ctx, 6, -11, 2, 1, P.woodDark);
    px(ctx, -8, -9, 16, 1, P.woodDark);
    px(ctx, -8, -5, 16, 1, P.woodDark);
  }
  function drawButterfly(ctx, t, x, y, hue) {
    const flap = Math.sin(t * 12) > 0 ? 1 : 0;
    const c = hue === 0 ? P.sparkle : hue === 1 ? "#c9b6e8" : P.heart;
    px(ctx, x, y, 1, 2, P.ink);
    px(ctx, x - 2, y - flap, 2, 2, c);
    px(ctx, x + 1, y - flap, 2, 2, c);
    px(ctx, x - 2, y + 1, 2, 1, c);
    px(ctx, x + 1, y + 1, 2, 1, c);
  }
  var DEFAULT_LOOK = {
    shirt: "#8b8f96",
    shirtDark: "#767a82",
    skin: "#c98d67",
    hair: "#2a1f1c"
  };
  function drawHuman(ctx, dir, frame, pose, look = DEFAULT_LOOK) {
    const shirt = look.shirt;
    const shirtDark = look.shirtDark;
    const skin = look.skin;
    const hair = look.hair;
    const walking = pose === "walk";
    const step = Math.floor(frame) % 4;
    const swing = walking ? step === 1 ? 1 : step === 3 ? -1 : 0 : 0;
    const bob = walking && (step === 1 || step === 3) ? -1 : 0;
    const crouch = pose === "crouch" ? 5 : 0;
    px(ctx, -4, -10 + crouch, 3, 10 - crouch, P.panel);
    px(ctx, 2, -10 + crouch, 3, 10 - crouch, P.panel);
    px(ctx, -5 - swing, -2, 4, 2, P.ink);
    px(ctx, 2 + swing, -2, 4, 2, P.ink);
    const ty = -27 + crouch + bob;
    ell(ctx, 0, ty + 5, 6.4, 6.4, shirt);
    ell(ctx, -4, ty + 6, 2.6, 4.6, shirtDark);
    ell(ctx, 4, ty + 6, 2.6, 4.6, shirtDark);
    if (look.apron) {
      px(ctx, -3, ty + 2, 1, 5, look.apron);
      px(ctx, 2, ty + 2, 1, 5, look.apron);
      px(ctx, -2, ty + 6, 4, 1, look.apron);
      px(ctx, -3, ty + 7, 6, 6, look.apron);
      px(ctx, -4, ty + 7, 1, 1, look.apron);
      px(ctx, 3, ty + 7, 1, 1, look.apron);
    }
    px(ctx, -5, ty + 9, 10, 2, P.panel);
    px(ctx, -9, ty + 2, 2, 8, shirt);
    px(ctx, 7, ty + 2, 2, 8, shirt);
    px(ctx, -9, ty + 10, 2, 2, skin);
    px(ctx, 7, ty + 10, 2, 2, skin);
    const hy = ty - 9;
    ell(ctx, 0, hy + 4, 5, 5, skin);
    px(ctx, -5, hy, 10, 3, hair);
    px(ctx, -6, hy + 1, 2, 5, hair);
    px(ctx, 4, hy + 1, 2, 5, hair);
    px(ctx, -4, hy - 2, 8, 2, hair);
    px(ctx, -2, hy - 3, 5, 1, hair);
    if (look.bun) {
      ell(ctx, 0, hy - 4.5, 3.2, 2.6, hair);
    }
    if (dir !== "up") {
      px(ctx, -5, hy + 3, 4, 1, P.panel);
      px(ctx, 1, hy + 3, 4, 1, P.panel);
      px(ctx, -5, hy + 4, 1, 2, P.panel);
      px(ctx, 1, hy + 4, 1, 2, P.panel);
      px(ctx, 4, hy + 4, 1, 2, P.panel);
      px(ctx, -2, hy + 4, 1, 1, P.panel);
      px(ctx, -4, hy + 4, 1, 1, P.eye);
      px(ctx, 2, hy + 4, 1, 1, P.eye);
      px(ctx, -2, hy + 7, 3, 1, P.inkSoft);
      if (look.glasses) {
        px(ctx, -6, hy + 2, 5, 1, P.ink);
        px(ctx, 1, hy + 2, 5, 1, P.ink);
        px(ctx, -1, hy + 3, 2, 1, P.ink);
        px(ctx, -6, hy + 5, 1, 1, P.ink);
        px(ctx, 5, hy + 5, 1, 1, P.ink);
      }
    }
  }
  function drawItemIcon(ctx, kind, x, y) {
    ctx.save();
    ctx.translate(x, y);
    if (kind === "ball") {
      ballShape(ctx, 0, 0);
    } else if (kind === "bone") {
      px(ctx, -4, -1, 8, 3, P.paper);
      ell(ctx, -4, -2, 2, 2, P.paper);
      ell(ctx, -4, 2, 2, 2, P.paper);
      ell(ctx, 4, -2, 2, 2, P.paper);
      ell(ctx, 4, 2, 2, 2, P.paper);
      px(ctx, -3, -1, 6, 1, P.paperEdge);
    } else if (kind === "sock") {
      px(ctx, -2, -4, 4, 6, P.heart);
      px(ctx, -2, 1, 7, 3, P.heart);
      px(ctx, 1, 2, 4, 1, P.paper);
      px(ctx, -2, -4, 4, 1, P.paper);
    } else if (kind === "stick") {
      px(ctx, -6, 1, 12, 2, P.wood);
      px(ctx, -6, 1, 3, 1, P.woodDark);
      px(ctx, 4, 0, 2, 1, P.woodLight);
    } else if (kind === "pinecone") {
      ell(ctx, 0, 0, 3.2, 4.4, P.wood);
      px(ctx, -2, -2, 2, 2, P.woodDark);
      px(ctx, 1, 0, 2, 2, P.woodDark);
      px(ctx, -2, 2, 2, 2, P.woodDark);
      px(ctx, -1, -5, 2, 1, P.leaf1);
    } else if (kind === "toast") {
      px(ctx, -4, -3, 8, 6, P.sparkle);
      px(ctx, -3, -4, 6, 1, P.sparkle);
      px(ctx, -3, -2, 6, 1, P.paper);
      px(ctx, -2, 0, 4, 2, P.woodLight);
    }
    ctx.restore();
  }

  // src/game/dog.ts
  function capsule2(ctx, x0, y0, x1, y1, r, c) {
    const steps = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      ell(ctx, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, r, r, c);
    }
  }
  function ball(ctx, x, y) {
    ell(ctx, x, y, 3, 3, P.leaf3);
    px(ctx, x - 2, y - 2, 2, 1, P.sparkle2);
    px(ctx, x - 3, y, 1, 2, P.paper);
    px(ctx, x + 1, y + 1, 2, 1, P.leaf1);
  }
  function feather(ctx, x, y) {
    px(ctx, x, y, 1, 3, P.cream);
    px(ctx, x - 1, y + 1, 1, 2, P.cream);
  }
  function drawDog(ctx, o) {
    if (o.pose === "nap") {
      nap(ctx, o);
      return;
    }
    if (o.dir === "left" || o.dir === "right") {
      ctx.save();
      if (o.dir === "left") ctx.scale(-1, 1);
      side(ctx, o);
      ctx.restore();
    } else if (o.dir === "up") {
      back(ctx, o);
    } else {
      front(ctx, o);
    }
  }
  function side(ctx, o) {
    const walking = o.pose === "walk";
    const step = walking ? Math.floor(o.frame) % 4 : 0;
    const swing = step === 1 ? 1 : step === 3 ? -1 : 0;
    const bob = walking && (step === 1 || step === 3) ? -1 : 0;
    const drop = o.pose === "sniff" ? 3 : o.pose === "dig" ? 6 : 0;
    const wag = Math.sin(o.t * (o.happy ? 12 : 6));
    const hy = bob + drop;
    const tx = -13 - Math.round(wag * 1.5);
    const ty = -26 + Math.round(wag);
    capsule2(ctx, -7, -14 + hy, -10, -20 + hy, 2.4, P.fur);
    capsule2(ctx, -10, -20 + hy, tx + 1, ty + 3 + hy, 2.6, P.fur);
    ell(ctx, tx, ty + hy, 3, 3.6, P.furMid);
    ell(ctx, tx - 1, ty - 2 + hy, 2, 2.2, P.cream);
    capsule2(ctx, -5, -9, -5, -1, 1.9, P.furDeep);
    capsule2(ctx, 6, -9, 6, -1, 1.9, P.furDeep);
    ell(ctx, -1, -12 + bob, 9.5, 5.4, P.fur);
    ell(ctx, 7, -12.5 + bob, 5.2, 5.6, P.fur);
    ell(ctx, -7.5, -12 + bob, 4.6, 4.6, P.fur);
    ell(ctx, 0, -15.6 + bob, 7.6, 1.2, P.furMid);
    ell(ctx, 1, -8.6 + bob, 7, 2, P.cream);
    capsule2(ctx, 7.5, -14 + bob, 9.5, -18 + bob, 3.4, P.fur);
    capsule2(ctx, -7.5, -9, -7.5 - swing, -1, 2, P.furMid);
    capsule2(ctx, 2.5, -9, 2.5 + swing, -1, 2, P.furMid);
    feather(ctx, -9.5 - swing, -4);
    feather(ctx, 0.5 + swing, -4);
    px(ctx, -9.5 - swing, -2, 4, 2, P.furShade);
    px(ctx, 0.5 + swing, -2, 4, 2, P.furShade);
    ell(ctx, 10.3, -19.5 + hy, 2.4, 6.2, P.furShade);
    ell(ctx, 10, -13.8 + hy, 2, 2.2, P.furDeep);
    ell(ctx, 11.6, -21 + hy, 6.2, 5.4, P.fur);
    ell(ctx, 10.4, -25 + hy, 4, 1.6, P.furMid);
    ell(ctx, 16.4, -19.4 + hy, 4, 2.4, P.cream);
    ell(ctx, 15.2, -21 + hy, 3.2, 1.4, P.fur);
    ell(ctx, 19.6, -20 + hy, 1.8, 1.5, P.nose);
    px(ctx, 19.2, -20.8 + hy, 1, 1, P.noseHi);
    px(ctx, 17.2, -17.4 + hy, 2, 1, P.furShade);
    if (o.happy) {
      px(ctx, 16.4, -16.4 + hy, 3, 2, P.tongue);
      px(ctx, 16.4, -15 + hy, 3, 1, P.tongueDark);
    }
    ell(ctx, 13.6, -23 + hy, 2, 2, P.furMid);
    ell(ctx, 13.6, -23 + hy, 1.1, 1.2, P.eye);
    px(ctx, 13.1, -24 + hy, 1, 1, P.cream);
    if (o.carry) ball(ctx, 17.6, -15 + hy);
  }
  function front(ctx, o) {
    const walking = o.pose === "walk";
    const step = walking ? Math.floor(o.frame) % 4 : 0;
    const bob = walking && (step === 1 || step === 3) ? -1 : 0;
    const wag = Math.sin(o.t * (o.happy ? 12 : 6));
    const hy = bob + (o.pose === "sniff" ? 2 : 0);
    ell(ctx, 8.5, -16 + Math.round(wag) + bob, 2.2, 2.6, P.fur);
    ell(ctx, 9, -19 + Math.round(wag) + bob, 1.6, 2, P.cream);
    capsule2(ctx, -4, -10, -4, -1, 1.9, P.furDeep);
    capsule2(ctx, 4, -10, 4, -1, 1.9, P.furDeep);
    ell(ctx, 0, -12 + bob, 7.4, 5, P.fur);
    ell(ctx, 0, -8.6 + bob, 4.2, 3, P.cream);
    ell(ctx, -5.6, -13 + bob, 2.4, 3.4, P.furShade);
    ell(ctx, 5.6, -13 + bob, 2.4, 3.4, P.furShade);
    capsule2(ctx, -3.5, -9, -3.5, -1, 2, P.furMid);
    capsule2(ctx, 3.5, -9, 3.5, -1, 2, P.furMid);
    feather(ctx, -5.6, -4);
    feather(ctx, 1.6, -4);
    px(ctx, -6, -2, 5, 2, P.furShade);
    px(ctx, 1, -2, 5, 2, P.furShade);
    ell(ctx, 0, -20.5 + hy, 7.2, 5.8, P.fur);
    ell(ctx, 0, -24.6 + hy, 5.2, 2, P.furMid);
    ell(ctx, 0, -16.6 + hy, 4.4, 3, P.cream);
    ell(ctx, 0, -18.4 + hy, 2.5, 1.8, P.nose);
    px(ctx, -1.6, -19.4 + hy, 1.4, 1, P.noseHi);
    px(ctx, -1, -15.4 + hy, 3, 1, P.furShade);
    px(ctx, -3, -14.4 + hy, 6, 1, P.furMid);
    if (o.happy) {
      px(ctx, -2, -14 + hy, 4, 2, P.tongue);
      px(ctx, -2, -12.6 + hy, 4, 1, P.tongueDark);
    }
    px(ctx, -4.6, -22.4 + hy, 2, 2, P.eye);
    px(ctx, 2.6, -22.4 + hy, 2, 2, P.eye);
    px(ctx, -4.6, -22.4 + hy, 1, 1, P.cream);
    px(ctx, 2.6, -22.4 + hy, 1, 1, P.cream);
    px(ctx, -6, -23.6 + hy, 3, 1, P.furShade);
    px(ctx, 3, -23.6 + hy, 3, 1, P.furShade);
    ell(ctx, -7.4, -18.4 + hy, 2.6, 6, P.furShade);
    ell(ctx, 7.4, -18.4 + hy, 2.6, 6, P.furShade);
    ell(ctx, -7.6, -13 + hy, 1.9, 1.6, P.furDeep);
    ell(ctx, 7.6, -13 + hy, 1.9, 1.6, P.furDeep);
    px(ctx, -1, -27 + hy, 2, 1, P.fur);
    px(ctx, 0, -28 + hy, 2, 1, P.furShade);
    if (o.carry) ball(ctx, 0, -13 + hy);
  }
  function back(ctx, o) {
    const walking = o.pose === "walk";
    const step = walking ? Math.floor(o.frame) % 4 : 0;
    const bob = walking && (step === 1 || step === 3) ? -1 : 0;
    const wag = Math.sin(o.t * (o.happy ? 12 : 6));
    const sway = Math.round(wag * 2);
    const hy = bob + (o.pose === "sniff" ? 3 : 0);
    capsule2(ctx, 0, -13 + bob, sway * 0.4, -18 + bob, 2.6, P.fur);
    capsule2(ctx, sway * 0.4, -18 + bob, sway, -22 + bob, 2.8, P.fur);
    ell(ctx, sway, -23.5 + bob, 2.8, 3, P.furMid);
    ell(ctx, sway, -26 + bob, 1.8, 1.8, P.cream);
    capsule2(ctx, -4, -9, -4, -1, 2, P.furMid);
    capsule2(ctx, 4, -9, 4, -1, 2, P.furMid);
    feather(ctx, -6, -4);
    feather(ctx, 2, -4);
    px(ctx, -6.5, -2, 5, 2, P.furShade);
    px(ctx, 1.5, -2, 5, 2, P.furShade);
    ell(ctx, 0, -12 + bob, 7.4, 5, P.fur);
    ell(ctx, 0, -15 + bob, 5.4, 2, P.furShade);
    ell(ctx, 0, -20.5 + hy, 6.6, 5.8, P.fur);
    ell(ctx, 0, -23.4 + hy, 4.6, 3, P.furMid);
    ell(ctx, -7.4, -18.4 + hy, 2.6, 6, P.furShade);
    ell(ctx, 7.4, -18.4 + hy, 2.6, 6, P.furShade);
    ell(ctx, -7.6, -13 + hy, 1.9, 1.6, P.furDeep);
    ell(ctx, 7.6, -13 + hy, 1.9, 1.6, P.furDeep);
  }
  function nap(ctx, o) {
    const breathe = Math.sin(o.t * 1.6) > 0 ? 0 : 1;
    ell(ctx, -3, -6 + breathe, 10, 4.6, P.fur);
    ell(ctx, -5, -9 + breathe, 6, 3.4, P.fur);
    ell(ctx, 1, -5 + breathe, 6, 3, P.cream);
    capsule2(ctx, -12, -7 + breathe, -14, -2, 2.4, P.fur);
    ell(ctx, -15, -2, 2.6, 2, P.furMid);
    ell(ctx, 7, -7 + breathe, 5.6, 4.6, P.fur);
    ell(ctx, 11, -5.2 + breathe, 3.8, 2.8, P.cream);
    ell(ctx, 13.6, -5.5 + breathe, 1.8, 1.6, P.nose);
    px(ctx, 8, -8 + breathe, 3, 1, P.eye);
    ell(ctx, 5.2, -8 + breathe, 2.8, 3.8, P.furShade);
    ell(ctx, 5.2, -4 + breathe, 2.2, 1.6, P.furDeep);
    px(ctx, -3, -9 + breathe, 5, 1, P.furShade);
  }

  // src/game/content/layout.ts
  var TILE = 16;
  var MAP_W = 68;
  var MAP_H = 52;
  var WORLD_W = MAP_W * TILE;
  var WORLD_H = MAP_H * TILE;
  var HOUSE = { x0: 3, y0: 2, x1: 15, y1: 12, door: [[9, 12], [10, 12]] };
  var GARDEN = { x0: 22, y0: 4, x1: 36, y1: 16, door: [[29, 16], [30, 16]] };
  var POND = { tx: 48, ty: 40, rx: 6.5, ry: 4 };
  var PATHS = [
    [[9.5, 13], [9.5, 23.5]],
    [[9.5, 23.5], [30, 23.5]],
    [[30, 23.5], [30, 16.5]],
    [[9.5, 23.5], [9.5, 32.5]],
    [[9.5, 32.5], [50, 32.5]],
    [[50, 32.5], [50, 35.5]]
  ];
  var TREES = [
    [6, 25],
    [14, 28],
    [20, 33],
    [26, 43],
    [37, 25],
    [43, 29],
    [56, 27],
    [61, 37],
    [55, 47],
    [20, 19],
    [40, 45],
    [33, 48],
    [11, 44],
    [47, 21],
    [60, 20],
    [5, 33],
    [16, 39],
    [31, 21],
    [63, 44],
    [24, 47],
    [44, 19],
    [52, 30]
  ];
  var BUSHES = [
    [18, 15],
    [19, 17],
    [38, 12],
    [37, 15],
    [12, 17],
    [13, 19],
    [52, 33],
    [50, 44],
    [27, 39],
    [24, 27],
    [58, 42],
    [8, 21],
    [17, 24],
    [39, 33],
    [45, 26],
    [34, 36]
  ];
  var PROPS = [
    { kind: "bed", x: 6.6, y: 6.6 },
    { kind: "tv", x: 13.4, y: 4.6 },
    { kind: "bowl", x: 5, y: 9.8 },
    { kind: "bench", x: 30, y: 28.5 },
    { kind: "lamp", x: 24, y: 26.5 }
  ];
  var DIG_SPOTS = [
    { item: "sock", x: 12.6, y: 8.6 },
    { item: "bone", x: 26.5, y: 9.5 },
    { item: "stick", x: 45.5, y: 34.5 },
    { item: "pinecone", x: 20.5, y: 35.5 },
    { item: "toast", x: 20.5, y: 16.5 },
    { item: "ball", x: 41.5, y: 27.5 }
  ];
  var SMELLS = [
    { x: 27, y: 6.5, line: "FLOWERS. LOVELY." },
    { x: 12, y: 18, line: "SOMEBODY WAS HERE." },
    { x: 24, y: 26.5, line: "A LAMP. NO SMELL. CHECKED ANYWAY." },
    { x: 43, y: 35, line: "POND. DUCKS, PROBABLY." },
    { x: 31, y: 28, line: "THE HUMAN. GOOD." },
    { x: 9.5, y: 14.5, line: "HOME. THE BEST ONE." }
  ];
  var LANDMARKS = {
    bedSpot: { x: 6.6, y: 8.4 },
    bowlSpot: { x: 5, y: 10.8 },
    ballHome: { x: 33, y: 30.5 },
    houseDoor: { x: 9.5, y: 13.6 }
  };
  var BUTTERFLIES = { count: 7, x: 24, y: 7, dx: 3.5, dy: 6 };

  // src/game/world.ts
  function mulberry(seed) {
    let a = seed;
    return () => {
      a |= 0;
      a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function ell2(g, cx, cy, rx, ry, c) {
    g.fillStyle = c;
    const r = Math.round(ry);
    for (let dy = -r; dy <= r; dy++) {
      const k = 1 - dy * dy / (ry * ry);
      if (k <= 0) continue;
      const w = Math.round(rx * Math.sqrt(k));
      if (w <= 0) continue;
      g.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2, 1);
    }
  }
  function buildWorld() {
    const solid = new Uint8Array(MAP_W * MAP_H);
    const setSolid = (tx, ty, v) => {
      if (tx < 0 || ty < 0 || tx >= MAP_W || ty >= MAP_H) return;
      solid[ty * MAP_W + tx] = v;
    };
    for (const region of [HOUSE, GARDEN]) {
      for (let ty = region.y0; ty <= region.y1; ty++) {
        for (let tx = region.x0; tx <= region.x1; tx++) {
          const edge = tx === region.x0 || tx === region.x1 || ty === region.y0 || ty === region.y1;
          if (edge) setSolid(tx, ty, 1);
        }
      }
      for (const [dx, dy] of region.door) setSolid(dx, dy, 0);
    }
    const pond = { x: POND.tx * TILE, y: POND.ty * TILE, rx: POND.rx * TILE, ry: POND.ry * TILE };
    for (let ty = 0; ty < MAP_H; ty++) {
      for (let tx = 0; tx < MAP_W; tx++) {
        const dx = (tx * TILE + TILE / 2 - pond.x) / pond.rx;
        const dy = (ty * TILE + TILE / 2 - pond.y) / pond.ry;
        if (dx * dx + dy * dy < 1) setSolid(tx, ty, 1);
      }
    }
    const props = [];
    for (const [tx, ty] of TREES) {
      setSolid(tx, ty, 1);
      props.push({ x: tx * TILE + TILE / 2, y: ty * TILE + TILE, kind: "tree", variant: tx % 2 });
    }
    for (const [tx, ty] of BUSHES) {
      setSolid(tx, ty, 1);
      props.push({ x: tx * TILE + TILE / 2, y: ty * TILE + TILE, kind: "bush", variant: 0 });
    }
    for (const p of PROPS) {
      props.push({ x: p.x * TILE, y: p.y * TILE, kind: p.kind, variant: 0 });
    }
    for (let tx = GARDEN.x0; tx <= GARDEN.x1; tx += 1) {
      props.push({ x: tx * TILE + TILE / 2, y: GARDEN.y0 * TILE + TILE, kind: "fence", variant: 0 });
      props.push({ x: tx * TILE + TILE / 2, y: GARDEN.y1 * TILE + TILE, kind: "fence", variant: 0 });
    }
    for (let ty = GARDEN.y0 + 2; ty <= GARDEN.y1; ty += 1) {
      props.push({ x: GARDEN.x0 * TILE + TILE, y: ty * TILE + TILE, kind: "fence", variant: 0 });
      props.push({ x: GARDEN.x1 * TILE + TILE, y: ty * TILE + TILE, kind: "fence", variant: 0 });
    }
    const spots = DIG_SPOTS.map((d) => ({
      x: d.x * TILE,
      y: d.y * TILE,
      item: d.item,
      label: d.item
    }));
    const smells = SMELLS.map((s) => ({ x: s.x * TILE, y: s.y * TILE, line: s.line }));
    const ground = renderGround(solid, mulberry(20260828), pond, spots);
    return {
      solid,
      props,
      ground,
      spots,
      smells,
      bedSpot: { x: LANDMARKS.bedSpot.x * TILE, y: LANDMARKS.bedSpot.y * TILE },
      bowlSpot: { x: LANDMARKS.bowlSpot.x * TILE, y: LANDMARKS.bowlSpot.y * TILE },
      pond,
      ballHome: { x: LANDMARKS.ballHome.x * TILE, y: LANDMARKS.ballHome.y * TILE },
      houseDoor: { x: LANDMARKS.houseDoor.x * TILE, y: LANDMARKS.houseDoor.y * TILE }
    };
  }
  function isSolid(world, x, y) {
    const tx = Math.floor(x / TILE);
    const ty = Math.floor(y / TILE);
    if (tx < 0 || ty < 0 || tx >= MAP_W || ty >= MAP_H) return true;
    return world.solid[ty * MAP_W + tx] === 1;
  }
  function renderGround(solid, rand, pond, spots) {
    const cv = document.createElement("canvas");
    cv.width = WORLD_W;
    cv.height = WORLD_H;
    const g = cv.getContext("2d");
    if (!g) return cv;
    g.imageSmoothingEnabled = false;
    const rect = (x, y, w, h, c) => {
      g.fillStyle = c;
      g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };
    rect(0, 0, WORLD_W, WORLD_H, P.grass1);
    for (let i = 0; i < 260; i++) {
      ell2(
        g,
        rand() * WORLD_W,
        rand() * WORLD_H,
        8 + rand() * 22,
        5 + rand() * 12,
        rand() > 0.5 ? P.grass2 : P.grass1
      );
    }
    for (let i = 0; i < 220; i++) {
      ell2(g, rand() * WORLD_W, rand() * WORLD_H, 4 + rand() * 8, 3 + rand() * 5, P.grass2);
    }
    for (let i = 0; i < 2600; i++) {
      const x = Math.round(rand() * WORLD_W);
      const y = Math.round(rand() * WORLD_H);
      g.fillStyle = P.grass3;
      g.fillRect(x, y - 3, 1, 3);
      g.fillRect(x + 2, y - 4, 1, 4);
      g.fillRect(x + 4, y - 2, 1, 2);
      g.fillStyle = P.grassTuft;
      g.fillRect(x, y - 4, 1, 1);
      g.fillRect(x + 2, y - 5, 1, 1);
    }
    const mask = document.createElement("canvas");
    mask.width = WORLD_W;
    mask.height = WORLD_H;
    const m = mask.getContext("2d");
    if (m) {
      m.fillStyle = "#ffffff";
      const r = 13;
      for (const [a, b] of PATHS) {
        const x0 = a[0] * TILE;
        const y0 = a[1] * TILE;
        const x1 = b[0] * TILE;
        const y1 = b[1] * TILE;
        const steps = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 3));
        for (let s = 0; s <= steps; s++) {
          const k = s / steps;
          m.beginPath();
          m.arc(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, r, 0, Math.PI * 2);
          m.fill();
        }
      }
      const data = m.getImageData(0, 0, WORLD_W, WORLD_H).data;
      const pathCv = document.createElement("canvas");
      pathCv.width = WORLD_W;
      pathCv.height = WORLD_H;
      const pc = pathCv.getContext("2d");
      if (pc) {
        pc.fillStyle = P.path;
        pc.fillRect(0, 0, WORLD_W, WORLD_H);
        pc.globalCompositeOperation = "destination-in";
        pc.drawImage(mask, 0, 0);
        g.drawImage(pathCv, 0, 0);
      }
      for (let i = 0; i < 4200; i++) {
        const x = Math.floor(rand() * WORLD_W);
        const y = Math.floor(rand() * WORLD_H);
        const idx = (y * WORLD_W + x) * 4 + 3;
        if (data[idx] > 200) {
          g.fillStyle = rand() > 0.55 ? P.path2 : P.pathEdge;
          g.fillRect(x, y, 1 + Math.round(rand()), 1);
        } else if (data[idx] > 0) {
          g.fillStyle = P.grass3;
          g.fillRect(x, y, 1, 1);
        }
      }
    }
    for (let row = 0; row < 3; row++) {
      const y = (6.5 + row * 3) * TILE;
      const bx0 = (GARDEN.x0 + 2) * TILE;
      const bw = (GARDEN.x1 - GARDEN.x0 - 3) * TILE;
      rect(bx0, y, bw, 2 * TILE, P.soil);
      for (let fy2 = y + 3; fy2 < y + 2 * TILE - 1; fy2 += 5) rect(bx0, fy2, bw, 1, P.soil2);
      rect(bx0, y, bw, 1, P.soilDark);
      rect(bx0, y + 2 * TILE - 1, bw, 1, P.soilDark);
      rect(bx0, y, 1, 2 * TILE, P.soilDark);
      rect(bx0 + bw - 1, y, 1, 2 * TILE, P.soilDark);
      for (let x = bx0 + 9; x < bx0 + bw - 8; x += 15) {
        const h = 3 + Math.floor(rand() * 4);
        const base = y + 11;
        rect(x, base - h, 1, h, P.grassDark);
        rect(x - 2, base - h - 2, 5, 3, P.leaf3);
        rect(x - 1, base - h - 3, 3, 1, P.leaf1);
        rect(x + 5, base + 6 - h, 1, h, P.grassDark);
        rect(x + 3, base + 4 - h, 5, 2, P.leaf1);
        rect(x + 4, base + 3 - h, 3, 1, P.leaf3);
      }
    }
    const fx = (HOUSE.x0 + 1) * TILE;
    const fy = (HOUSE.y0 + 1) * TILE;
    const fw = (HOUSE.x1 - HOUSE.x0 - 1) * TILE;
    const fh = (HOUSE.y1 - HOUSE.y0 - 1) * TILE;
    rect(fx, fy, fw, fh, P.floor);
    for (let y = fy; y < fy + fh; y += 9) {
      rect(fx, y, fw, 1, P.floorLine);
      for (let x = fx + (y / 9 % 2 === 0 ? 0 : 26); x < fx + fw; x += 52) {
        rect(x, y, 1, 9, P.floorLine);
      }
    }
    rect(8.5 * TILE, 8.2 * TILE, 4 * TILE, 2.6 * TILE, P.woodLight);
    rect(8.5 * TILE + 1, 8.2 * TILE + 1, 4 * TILE - 2, 2.6 * TILE - 2, P.pathEdge);
    rect(8.5 * TILE + 3, 8.2 * TILE + 3, 4 * TILE - 6, 2.6 * TILE - 6, P.woodLight);
    for (let x = 8.5 * TILE + 6; x < 12.5 * TILE - 5; x += 7) rect(x, 8.2 * TILE + 3, 1, 2.6 * TILE - 6, P.path2);
    rect(9 * TILE + 2, 13 * TILE + 2, 2 * TILE - 4, 6, P.path2);
    rect(6 * TILE + 2, HOUSE.y0 * TILE + 4, 12, 8, P.woodDark);
    rect(6 * TILE + 3, HOUSE.y0 * TILE + 5, 10, 6, P.sky);
    rect(6 * TILE + 5, HOUSE.y0 * TILE + 8, 6, 3, P.leaf2);
    for (let ty = HOUSE.y0; ty <= HOUSE.y1; ty++) {
      for (let tx = HOUSE.x0; tx <= HOUSE.x1; tx++) {
        const edge = tx === HOUSE.x0 || tx === HOUSE.x1 || ty === HOUSE.y0 || ty === HOUSE.y1;
        if (!edge) continue;
        const x = tx * TILE;
        const y = ty * TILE;
        rect(x, y, TILE, TILE, P.wall);
        rect(x, y, TILE, 2, P.wallShade);
        if (ty !== HOUSE.y0) rect(x, y + TILE - 4, TILE, 4, P.wallShade);
        if (ty === HOUSE.y1) rect(x, y + TILE - 2, TILE, 2, P.woodDark);
        if (ty === HOUSE.y0) {
          rect(x, y - 6, TILE, 6, P.roof);
          rect(x, y - 7, TILE, 1, P.roofLight);
          rect(x, y - 2, TILE, 2, P.roofDark);
        }
      }
    }
    rect(9 * TILE, HOUSE.y1 * TILE, 2 * TILE, TILE, P.floor2);
    rect(9 * TILE, HOUSE.y1 * TILE + TILE - 3, 2 * TILE, 3, P.wood);
    rect(9 * TILE, HOUSE.y1 * TILE, 2, TILE, P.woodDark);
    rect(11 * TILE - 2, HOUSE.y1 * TILE, 2, TILE, P.woodDark);
    for (let a = 0; a < 80; a++) {
      const ang = a / 80 * Math.PI * 2;
      ell2(g, pond.x + Math.cos(ang) * pond.rx, pond.y + Math.sin(ang) * pond.ry, 3, 2, P.waterShallow);
    }
    ell2(g, pond.x, pond.y, pond.rx - 2, pond.ry - 2, P.water);
    ell2(g, pond.x + 8, pond.y + 6, pond.rx - 20, pond.ry - 16, P.water2);
    for (let i = 0; i < 46; i++) {
      const ang = rand() * Math.PI * 2;
      const rr = 0.35 + rand() * 0.55;
      rect(pond.x + Math.cos(ang) * pond.rx * rr, pond.y + Math.sin(ang) * pond.ry * rr, 2, 1, P.waterFoam);
    }
    for (let i = 0; i < 18; i++) {
      const ang = rand() * Math.PI * 2;
      const x = pond.x + Math.cos(ang) * (pond.rx + 1);
      const y = pond.y + Math.sin(ang) * (pond.ry + 1);
      rect(x, y - 7, 1, 7, P.grassDark);
      rect(x - 1, y - 9, 3, 2, P.leaf2);
      rect(x - 2, y - 10, 1, 2, P.leaf1);
    }
    for (let i = 0; i < 220; i++) {
      const x = Math.floor(rand() * WORLD_W);
      const y = Math.floor(rand() * WORLD_H);
      if (isSolidPixel(solid, x, y)) continue;
      const c = rand();
      const col = c > 0.66 ? P.heart : c > 0.33 ? P.sparkle : "#bda0d8";
      g.fillStyle = P.grassDark;
      g.fillRect(x, y, 1, 3);
      g.fillStyle = col;
      g.fillRect(x - 1, y - 2, 3, 2);
      g.fillRect(x, y - 3, 1, 1);
    }
    for (let i = 0; i < 40; i++) {
      const x = Math.floor(rand() * WORLD_W);
      const y = Math.floor(rand() * WORLD_H);
      if (isSolidPixel(solid, x, y)) continue;
      ell2(g, x, y, 4, 2.6, P.pathEdge);
      ell2(g, x - 1, y - 1, 2.6, 1.4, P.path2);
    }
    for (const s of spots) {
      g.fillStyle = P.grass3;
      g.fillRect(Math.round(s.x) - 7, Math.round(s.y) - 3, 14, 2);
      g.fillRect(Math.round(s.x) - 5, Math.round(s.y) - 1, 10, 1);
      g.fillStyle = P.grassDark;
      g.fillRect(Math.round(s.x) - 4, Math.round(s.y) - 5, 2, 2);
      g.fillRect(Math.round(s.x) + 3, Math.round(s.y) - 4, 2, 2);
    }
    return cv;
  }
  function isSolidPixel(solid, x, y) {
    const tx = Math.floor(x / TILE);
    const ty = Math.floor(y / TILE);
    if (tx < 0 || ty < 0 || tx >= MAP_W || ty >= MAP_H) return true;
    return solid[ty * MAP_W + tx] === 1;
  }

  // src/game/font.ts
  var GLYPHS = {
    A: "01110,10001,10001,11111,10001,10001,10001",
    B: "11110,10001,10001,11110,10001,10001,11110",
    C: "01110,10001,10000,10000,10000,10001,01110",
    D: "11110,10001,10001,10001,10001,10001,11110",
    E: "11111,10000,10000,11110,10000,10000,11111",
    F: "11111,10000,10000,11110,10000,10000,10000",
    G: "01110,10001,10000,10111,10001,10001,01110",
    H: "10001,10001,10001,11111,10001,10001,10001",
    I: "11111,00100,00100,00100,00100,00100,11111",
    J: "00111,00010,00010,00010,00010,10010,01100",
    K: "10001,10010,10100,11000,10100,10010,10001",
    L: "10000,10000,10000,10000,10000,10000,11111",
    M: "10001,11011,10101,10001,10001,10001,10001",
    N: "10001,11001,10101,10011,10001,10001,10001",
    O: "01110,10001,10001,10001,10001,10001,01110",
    P: "11110,10001,10001,11110,10000,10000,10000",
    Q: "01110,10001,10001,10001,10101,10010,01101",
    R: "11110,10001,10001,11110,10100,10010,10001",
    S: "01111,10000,10000,01110,00001,00001,11110",
    T: "11111,00100,00100,00100,00100,00100,00100",
    U: "10001,10001,10001,10001,10001,10001,01110",
    V: "10001,10001,10001,10001,10001,01010,00100",
    W: "10001,10001,10001,10001,10101,11011,10001",
    X: "10001,10001,01010,00100,01010,10001,10001",
    Y: "10001,10001,01010,00100,00100,00100,00100",
    Z: "11111,00001,00010,00100,01000,10000,11111",
    "0": "01110,10001,10011,10101,11001,10001,01110",
    "1": "00100,01100,00100,00100,00100,00100,01110",
    "2": "01110,10001,00001,00010,00100,01000,11111",
    "3": "11110,00001,00001,01110,00001,00001,11110",
    "4": "00010,00110,01010,10010,11111,00010,00010",
    "5": "11111,10000,11110,00001,00001,10001,01110",
    "6": "01110,10000,10000,11110,10001,10001,01110",
    "7": "11111,00001,00010,00100,01000,01000,01000",
    "8": "01110,10001,10001,01110,10001,10001,01110",
    "9": "01110,10001,10001,01111,00001,00001,01110",
    " ": "00000,00000,00000,00000,00000,00000,00000",
    ".": "00000,00000,00000,00000,00000,00110,00110",
    ",": "00000,00000,00000,00000,00110,00110,00100",
    "!": "00100,00100,00100,00100,00100,00000,00100",
    "?": "01110,10001,00001,00110,00100,00000,00100",
    "'": "00100,00100,00000,00000,00000,00000,00000",
    "-": "00000,00000,00000,01110,00000,00000,00000",
    ":": "00000,00100,00100,00000,00100,00100,00000",
    "/": "00001,00010,00010,00100,01000,01000,10000",
    "+": "00000,00100,00100,11111,00100,00100,00000",
    "(": "00010,00100,01000,01000,01000,00100,00010",
    ")": "01000,00100,00010,00010,00010,00100,01000",
    "&": "01100,10010,10100,01000,10101,10010,01101"
  };
  var CHAR_W = 6;
  function textWidth(text, scale = 1) {
    if (text.length === 0) return 0;
    return text.length * CHAR_W * scale - scale;
  }
  function drawText(ctx, text, x, y, color, scale = 1, shadow) {
    const s = Math.max(1, Math.round(scale));
    const up = text.toUpperCase();
    if (shadow) {
      paint(ctx, up, Math.round(x), Math.round(y + s), shadow, s);
    }
    paint(ctx, up, Math.round(x), Math.round(y), color, s);
  }
  function paint(ctx, text, x, y, color, s) {
    ctx.fillStyle = color;
    let cx = x;
    for (const raw of text) {
      const glyph = GLYPHS[raw] ?? GLYPHS["?"];
      const rows = glyph.split(",");
      for (let r = 0; r < rows.length; r++) {
        const row = rows[r];
        let run = 0;
        for (let c = 0; c <= row.length; c++) {
          if (c < row.length && row[c] === "1") {
            run++;
          } else if (run > 0) {
            ctx.fillRect(cx + (c - run) * s, y + r * s, run * s, s);
            run = 0;
          }
        }
      }
      cx += CHAR_W * s;
    }
  }
  function drawTextCentered(ctx, text, cx, y, color, scale = 1, shadow) {
    drawText(ctx, text, Math.round(cx - textWidth(text, scale) / 2), y, color, scale, shadow);
  }

  // src/game/content/items.ts
  var FINDS = [
    { id: "sock", label: "sock", caption: "A SOCK. MINE NOW." },
    { id: "bone", label: "bone", caption: "BONE. EXCELLENT." },
    { id: "stick", label: "stick", caption: "THE BEST STICK." },
    { id: "pinecone", label: "pinecone", caption: "A PINE CONE. CRUNCHY." },
    { id: "toast", label: "toast", caption: "TOAST. DON'T ASK." },
    { id: "ball", label: "ball", caption: "THE OLD BALL. FOUND IT." }
  ];
  var ITEM_IDS = FINDS.map((f) => f.id);
  var CAPTIONS = FINDS.reduce((acc, f) => {
    acc[f.id] = f.caption;
    return acc;
  }, {});

  // src/game/content/people.ts
  var CAST = [
    {
      // Fun. Only Oscar starts the extra love, so nothing happens here unless
      // the player leans in.
      id: "papa",
      name: "Papa",
      at: { x: 25, y: 22 },
      look: { shirt: "#5b6b8c", shirtDark: "#4a5875", skin: "#c98d67", hair: "#2b2320" },
      who: "oscar",
      beats: [
        {
          prompt: "LEAN ON HIM",
          ask: "LEAN. LEAN.",
          caption: "LEANED. EXCELLENT.",
          line: "STEADY ON, OSCAR.",
          pose: "sit",
          crouch: true,
          duration: 2,
          effect: "hearts",
          again: {
            prompt: "EXTRA LOVE",
            caption: "EXTRA LOVE. WORTH IT.",
            line: "ALRIGHT. ENOUGH NOW.",
            pose: "sit",
            duration: 2.4,
            effect: "hearts"
          }
        }
      ]
    },
    {
      // Cuddles, either way round. Both routes land in the same cuddle.
      id: "ani",
      name: "Ani",
      at: { x: 28, y: 11 },
      look: { shirt: "#a45f78", shirtDark: "#8b4d63", skin: "#d29a72", hair: "#241a18" },
      who: "both",
      cooldown: 24,
      beats: [
        {
          prompt: "CUDDLE",
          ask: "CUDDLE?",
          theyStart: "OI. COME HERE.",
          caption: "CUDDLE. YES.",
          line: "COME HERE THEN.",
          pose: "sit",
          crouch: true,
          duration: 2.6,
          effect: "hearts"
        }
      ]
    },
    {
      // Him. Physical stuff only: rough play and wrestling, no cuddles. He
      // starts it, or Oscar asks him to play.
      id: "human",
      name: "Human",
      at: { x: 24, y: 32 },
      look: { shirt: "#8b8f96", shirtDark: "#767a82", skin: "#c98d67", hair: "#2a1f1c", glasses: true },
      who: "both",
      cooldown: 20,
      playsBall: true,
      wanders: true,
      beats: [
        {
          prompt: "ASK TO PLAY",
          ask: "PLAY? PLAY? PLAY?",
          theyStart: "OI. COME HERE.",
          caption: "WRESTLE. YES.",
          line: "YOU ASKED FOR THIS.",
          pose: "sit",
          duration: 2.4,
          effect: "sparkles"
        }
      ]
    },
    {
      // Food and cuddles, either way round, and the extra love on the cuddle.
      // Food is its own beat: the prompt rotates.
      id: "mamma",
      name: "Mamma",
      at: { x: 12.5, y: 9.5 },
      look: { shirt: "#6d8a5f", shirtDark: "#5b7550", skin: "#c98d67", hair: "#2e2320" },
      who: "both",
      cooldown: 26,
      beats: [
        {
          prompt: "CUDDLE",
          ask: "CUDDLE?",
          theyStart: "COME HERE, YOU.",
          caption: "CUDDLE. GOOD.",
          line: "ALRIGHT, ALRIGHT.",
          pose: "sit",
          crouch: true,
          duration: 2.4,
          effect: "hearts",
          again: {
            prompt: "EXTRA LOVE",
            caption: "EXTRA LOVE. OBVIOUSLY.",
            line: "THAT IS ENOUGH NOW.",
            pose: "sit",
            duration: 2.4,
            effect: "hearts"
          }
        },
        {
          prompt: "ASK FOR FOOD",
          ask: "FOOD? FOOD?",
          theyStart: "DINNER, OSCAR.",
          caption: "IT WAS FOOD.",
          line: "SIT. WAIT. FINE.",
          pose: "sniff",
          crouch: true,
          duration: 2.2,
          effect: "sparkles"
        }
      ]
    },
    {
      // The maid, and his best friend. In the house every day, and he was a
      // tail to her the whole time. He trails her; she scolds him; neither of
      // them means it or minds it.
      id: "mausi",
      name: "Mausi",
      at: { x: 9.5, y: 7.6 },
      look: {
        shirt: "#8a5a6b",
        shirtDark: "#75495a",
        skin: "#c98d67",
        hair: "#241a18",
        apron: "#e3dcc8",
        bun: true
      },
      who: "oscar",
      cooldown: 18,
      beats: [
        {
          prompt: "FOLLOW HER",
          ask: "I AM HELPING",
          caption: "STILL HELPING.",
          line: "OUT OF MY WAY, YOU.",
          pose: "walk",
          duration: 2.6,
          effect: "hearts",
          theyWalk: { dx: 2, dy: 0 }
        },
        {
          // She starts this one, when he is near and she has something
          // for him.
          who: "them",
          prompt: "ASK FOR FOOD",
          theyStart: "HERE. QUICKLY.",
          caption: "FOR ME. SPECIFICALLY.",
          line: "DON'T TELL ANYONE.",
          pose: "sniff",
          duration: 2.2,
          effect: "sparkles"
        }
      ]
    },
    {
      // Oscar is delighted. Nanu is not. Nobody is sad about it.
      id: "nanu",
      name: "Nanu",
      at: { x: 32.5, y: 29 },
      look: { shirt: "#b9b3a4", shirtDark: "#a09a8c", skin: "#c08a63", hair: "#8d8d8d" },
      who: "oscar",
      beats: [
        {
          prompt: "SAY HI",
          ask: "NANU. NANU. NANU.",
          caption: "NANU IS HERE. BEST DAY.",
          line: "GO AWAY, OSCAR.",
          pose: "sit",
          duration: 2,
          effect: "hearts"
        }
      ]
    }
  ];
  var CALLER_ID = "human";
  var MEETING_SPOT = { x: 10.5, y: 14.6 };

  // src/game/content/text.ts
  var TEXT = {
    title: {
      line1: "OSCAR'S",
      line2: "VERY GOOD DAY",
      startTouch: "TAP TO START",
      startKey: "PRESS ANY KEY",
      tagline: "A LITTLE WORLD FOR A GOOD BOY"
    },
    hint: {
      keys: "ARROWS OR WASD TO WANDER  -  SPACE TO ACT",
      keysShort: "WASD TO WANDER  -  SPACE TO ACT",
      touch: "PAW"
    },
    prompts: {
      home: "HEAD IN",
      sniff: "SNIFF",
      dig: "DIG",
      nap: "NAP",
      drink: "DRINK",
      give: "GIVE BALL",
      pick: "PICK UP",
      pat: "GET PATTED",
      paddle: "PADDLE"
    },
    floaters: {
      something: "SOMETHING HERE",
      allSix: "THAT IS ALL SIX.",
      nap: "ZZZ",
      drink: "SLURP",
      give: "GO ON THEN",
      splash: "SPLASH"
    },
    ending: {
      headline: "THAT WAS A GOOD DAY",
      line: "SIX LITTLE THINGS. ONE GOOD BOY.",
      again: "WANDER AGAIN"
    }
  };

  // src/game/engine.ts
  function mountOscar(canvas, host) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return { destroy: () => void 0 };
    const world = buildWorld();
    let cssW = 320;
    let cssH = 200;
    let scale = 2;
    let viewW = 160;
    let viewH = 100;
    let dpr = 1;
    let mode = "title";
    let t = 0;
    let last = 0;
    let raf = 0;
    let fade = 0;
    const oscar = {
      x: 9.5 * TILE,
      y: 15 * TILE,
      dir: "down",
      frame: 0,
      anim: 0,
      moving: false,
      pose: "idle",
      poseT: 0,
      poseDur: 0,
      happy: 0,
      carry: false,
      speed: 62
    };
    const actors = CAST.map((def) => ({
      def,
      x: def.at.x * TILE,
      y: def.at.y * TILE,
      dir: "down",
      frame: 0,
      anim: 0,
      pose: "idle",
      crouchT: 0,
      tx: def.at.x * TILE,
      ty: def.at.y * TILE,
      waitT: 0,
      calling: false,
      beatIndex: 0,
      busy: 0,
      armed: null,
      armedAgain: 0,
      cool: 2
    }));
    const caller = actors.find((a) => a.def.id === CALLER_ID) || actors[0] || null;
    if (CAST.some((c) => c.placeholder)) {
      console.warn("[oscar] placeholder character in the cast: replace src/game/content/people.ts before shipping");
    }
    const ball2 = { x: world.ballHome.x, y: world.ballHome.y, z: 0, vx: 0, vy: 0, vz: 0, state: "ground" };
    const found = {};
    const sniffed = {};
    const particles = [];
    const floaters = [];
    const butterflies = [];
    for (let i = 0; i < BUTTERFLIES.count; i++) {
      const bx = (BUTTERFLIES.x + i % 4 * BUTTERFLIES.dx) * TILE;
      const by = (BUTTERFLIES.y + Math.floor(i / 4) * BUTTERFLIES.dy) * TILE;
      butterflies.push({ x: bx, y: by, t: i * 1.7, hue: i % 3, hx: bx, hy: by, vx: 0, vy: 0 });
    }
    const cam = { x: 0, y: 0 };
    let golden = false;
    let flash = 0;
    let hintT = 0;
    let endT = 0;
    const keys = /* @__PURE__ */ new Set();
    let actionQueued = false;
    let pointerActive = false;
    let joy = null;
    let actionTouch = null;
    let lastInputTouch = window.matchMedia("(pointer: coarse)").matches || window.innerWidth <= 720;
    function isTouch() {
      return lastInputTouch || window.matchMedia("(pointer: coarse)").matches || cssW < 560;
    }
    function resize() {
      const rect = host.getBoundingClientRect();
      cssW = Math.max(240, Math.round(rect.width));
      const aspect = cssW < 560 ? 0.98 : 0.62;
      cssH = Math.round(cssW * aspect);
      if (cssW >= 560) cssH = Math.min(cssH, 640);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      scale = cssW < 560 ? 2 : 3;
      viewW = Math.ceil(cssW / scale);
      viewH = Math.ceil(cssH / scale);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      canvas.style.width = cssW + "px";
      canvas.style.height = cssH + "px";
    }
    function addParticles(x, y, n, colors, spread, up, grav) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = Math.random() * spread;
        particles.push({
          x,
          y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s - up,
          life: 0.5 + Math.random() * 0.7,
          max: 1.2,
          color: colors[Math.floor(Math.random() * colors.length)],
          size: Math.random() > 0.6 ? 2 : 1,
          gravity: grav
        });
      }
    }
    function foundCount() {
      return ITEM_IDS.filter((i) => found[i]).length;
    }
    function near(x, y, r) {
      return Math.hypot(oscar.x - x, oscar.y - y) < r;
    }
    function currentPrompt() {
      if (mode !== "play" || oscar.poseT > 0) return null;
      if (golden && near(world.houseDoor.x, world.houseDoor.y, 34)) return { label: TEXT.prompts.home, kind: "home" };
      for (let i = 0; i < world.spots.length; i++) {
        const s = world.spots[i];
        if (found[s.item]) continue;
        if (near(s.x, s.y, 22)) {
          return sniffed[i] ? { label: TEXT.prompts.dig, kind: "dig:" + i } : { label: TEXT.prompts.sniff, kind: "sniff:" + i };
        }
      }
      if (near(world.bedSpot.x, world.bedSpot.y, 26)) return { label: TEXT.prompts.nap, kind: "nap" };
      if (near(world.bowlSpot.x, world.bowlSpot.y, 22)) return { label: TEXT.prompts.drink, kind: "drink" };
      for (const a of actors) {
        if (a.def.playsBall && oscar.carry && a.busy <= 0 && near(a.x, a.y, 30)) {
          return { label: TEXT.prompts.give, kind: "throw:" + a.def.id };
        }
        if (near(a.x, a.y, 28)) {
          const label = castPrompt(a);
          if (label) return { label, kind: "cast:" + a.def.id };
        }
      }
      if (ball2.state === "ground" && !oscar.carry && Math.hypot(ball2.x - oscar.x, ball2.y - oscar.y) < 22) {
        return { label: TEXT.prompts.pick, kind: "pick" };
      }
      for (const s of world.smells) {
        if (near(s.x, s.y, 24)) return { label: TEXT.prompts.sniff, kind: "smell:" + s.line };
      }
      if (near(world.pond.x, world.pond.y, world.pond.rx + 18)) return { label: TEXT.prompts.paddle, kind: "paddle" };
      return null;
    }
    function startPose(pose, dur) {
      oscar.pose = pose;
      oscar.poseT = dur;
      oscar.poseDur = dur;
    }
    function actorById(id) {
      return actors.find((a) => a.def.id === id) || null;
    }
    function say(text, x, y, color, life = 1.8) {
      floaters.push({ x, y, text, life, color });
    }
    function throwBall(a) {
      oscar.carry = false;
      ball2.state = "fly";
      a.crouchT = 1.2;
      const ang = Math.random() * Math.PI * 2;
      const dist = (5 + Math.random() * 4) * TILE;
      let tx = a.x + Math.cos(ang) * dist;
      let ty = a.y + Math.sin(ang) * dist;
      tx = Math.max(4 * TILE, Math.min(WORLD_W - 4 * TILE, tx));
      ty = Math.max(24 * TILE, Math.min(WORLD_H - 3 * TILE, ty));
      if (isSolid(world, tx, ty)) {
        tx = a.x + 4 * TILE;
        ty = a.y;
      }
      ball2.x = a.x;
      ball2.y = a.y - 12;
      const flight = 0.85;
      ball2.vx = (tx - ball2.x) / flight;
      ball2.vy = (ty - ball2.y) / flight;
      ball2.vz = 130;
      ball2.z = 10;
      say(TEXT.floaters.give, a.x, a.y - 34, P.paper, 1.3);
      oscar.happy = 2;
    }
    function canStart(a, beat, by) {
      const who = beat.who || a.def.who;
      return who === "both" || who === by;
    }
    function pickBeat(a, by) {
      const beats = a.def.beats;
      for (let i = 0; i < beats.length; i++) {
        const b = beats[(a.beatIndex + i) % beats.length];
        if (canStart(a, b, by)) return b;
      }
      return null;
    }
    function castPrompt(a) {
      if (a.busy > 0) return null;
      if (a.armed && a.armedAgain > 0 && a.armed.again) return a.armed.again.prompt;
      const beat = pickBeat(a, "oscar");
      return beat ? beat.prompt : null;
    }
    function startCast(a, by) {
      if (a.busy > 0) return;
      if (by === "oscar" && a.armed && a.armedAgain > 0 && a.armed.again) {
        const again = a.armed.again;
        a.armed = null;
        a.armedAgain = 0;
        runStage(a, again, by, false);
        a.beatIndex = (a.beatIndex + 1) % a.def.beats.length;
        return;
      }
      const next = pickBeat(a, by);
      if (!next) return;
      a.armed = null;
      a.armedAgain = 0;
      runStage(a, next, by, true);
    }
    function castEffect(kind) {
      if (kind === "hearts") {
        for (let i = 0; i < 6; i++) {
          particles.push({
            x: oscar.x + (Math.random() - 0.5) * 16,
            y: oscar.y - 20 - Math.random() * 8,
            vx: (Math.random() - 0.5) * 6,
            vy: -12 - Math.random() * 8,
            life: 1.1,
            max: 1.1,
            color: P.heart,
            size: 2,
            gravity: -2
          });
        }
      } else if (kind === "sparkles") {
        addParticles(oscar.x, oscar.y - 12, 10, [P.sparkle, P.sparkle2], 16, 12, -2);
      } else if (kind === "flash") {
        flash = 0.4;
        addParticles(oscar.x, oscar.y - 14, 6, [P.paper, P.sparkle2], 10, 12, -3);
      } else if (kind === "droplets") {
        addParticles(oscar.x, oscar.y - 12, 12, [P.waterShallow, P.waterFoam], 18, 14, 30);
      }
    }
    function runStage(a, beat, by, first) {
      a.busy = beat.duration;
      a.crouchT = beat.crouch ? beat.duration : 0;
      if (beat.theyWalk) {
        a.tx = a.x + beat.theyWalk.dx * TILE;
        a.ty = a.y + beat.theyWalk.dy * TILE;
      }
      if (by === "them" && beat.theyStart) {
        say(beat.theyStart, a.x, a.y - 40, P.paper, 1.1);
      }
      if (by === "oscar" && beat.ask) {
        say(beat.ask, oscar.x, oscar.y - 30, P.paper, 1);
      }
      const delay = by === "oscar" && beat.ask ? 400 : 120;
      window.setTimeout(() => {
        if (mode !== "play") return;
        if (by === "oscar") startPose(beat.pose, beat.duration);
        oscar.happy = Math.max(oscar.happy, beat.duration);
        castEffect(beat.effect);
        if (beat.line) say(beat.line, a.x, a.y - 40, P.paper, 1.2);
        const ox = oscar.x;
        const oy = oscar.y;
        window.setTimeout(() => {
          if (mode === "play") say(beat.caption, ox, oy - 30, P.paper, 1.8);
        }, 430);
      }, delay);
      if (first) {
        window.setTimeout(() => {
          if (mode !== "play") return;
          const at = a.def.beats.indexOf(beat);
          if (at >= 0) a.beatIndex = (at + 1) % a.def.beats.length;
          if (beat.again) {
            a.armed = beat;
            a.armedAgain = 7;
          }
          if (beat.theyWalk) {
            a.tx = a.def.at.x * TILE;
            a.ty = a.def.at.y * TILE;
          }
        }, Math.round(beat.duration * 1e3) + 500);
      }
    }
    function doAction(p) {
      if (p.kind.startsWith("sniff:")) {
        const i = Number(p.kind.slice(6));
        sniffed[i] = true;
        startPose("sniff", 0.7);
        const s = world.spots[i];
        addParticles(s.x, s.y - 2, 10, [P.sparkle, P.sparkle2], 12, 6, -4);
        floaters.push({ x: s.x, y: s.y - 16, text: TEXT.floaters.something, life: 1.4, color: P.paper });
        return;
      }
      if (p.kind.startsWith("dig:")) {
        const i = Number(p.kind.slice(4));
        startPose("dig", 0.95);
        const s = world.spots[i];
        setTimeout(() => {
          if (mode === "title") return;
          found[s.item] = true;
          addParticles(s.x, s.y - 2, 18, [P.soil, P.soil2, P.soilDark], 26, 30, 60);
          addParticles(s.x, s.y - 6, 10, [P.sparkle, P.sparkle2], 16, 20, 10);
          floaters.push({ x: s.x, y: s.y - 22, text: CAPTIONS[s.item], life: 2.2, color: P.paper });
          oscar.happy = 2.5;
          if (foundCount() === ITEM_IDS.length && !golden) {
            golden = true;
            floaters.push({ x: oscar.x, y: oscar.y - 40, text: TEXT.floaters.allSix, life: 3, color: P.sparkle });
            if (caller) {
              caller.calling = true;
              caller.tx = MEETING_SPOT.x * TILE;
              caller.ty = MEETING_SPOT.y * TILE;
            }
          }
        }, 700);
        return;
      }
      if (p.kind.startsWith("smell:")) {
        startPose("sniff", 0.9);
        floaters.push({ x: oscar.x, y: oscar.y - 34, text: p.kind.slice(6), life: 1.8, color: P.paper });
        addParticles(oscar.x, oscar.y - 8, 6, [P.sparkle2, P.paper], 10, 8, -3);
        return;
      }
      if (p.kind === "nap") {
        startPose("nap", 5.5);
        floaters.push({ x: oscar.x, y: oscar.y - 30, text: TEXT.floaters.nap, life: 2, color: P.paper });
        return;
      }
      if (p.kind === "drink") {
        startPose("sniff", 1.2);
        addParticles(world.bowlSpot.x, world.bowlSpot.y - 6, 8, [P.waterShallow, P.waterFoam], 10, 10, 30);
        floaters.push({ x: oscar.x, y: oscar.y - 30, text: TEXT.floaters.drink, life: 1.2, color: P.paper });
        return;
      }
      if (p.kind === "pick") {
        ball2.state = "held";
        oscar.carry = true;
        oscar.happy = 1.6;
        return;
      }
      if (p.kind.startsWith("throw:")) {
        const a = actorById(p.kind.slice(6));
        if (a) throwBall(a);
        return;
      }
      if (p.kind.startsWith("cast:")) {
        const a = actorById(p.kind.slice(5));
        if (a) startCast(a, "oscar");
        return;
      }
      if (p.kind === "paddle") {
        startPose("paddle", 2.4);
        addParticles(oscar.x, oscar.y - 2, 16, [P.waterShallow, P.waterFoam, P.water], 24, 18, 40);
        floaters.push({ x: oscar.x, y: oscar.y - 30, text: TEXT.floaters.splash, life: 1.2, color: P.paper });
        return;
      }
      if (p.kind === "home") {
        mode = "ending";
        endT = 0;
        oscar.carry = false;
        ball2.state = "ground";
        ball2.x = oscar.x;
        ball2.y = oscar.y;
      }
    }
    function moveEntity(e, dx, dy) {
      const stepX = dx;
      const stepY = dy;
      if (!blocked(e.x + stepX, e.y)) e.x += stepX;
      if (!blocked(e.x, e.y + stepY)) e.y += stepY;
    }
    function blocked(x, y) {
      const pts = [[-5, -1], [5, -1], [-5, -6], [5, -6], [0, -1], [0, -6]];
      for (const p of pts) {
        if (isSolid(world, x + p[0], y + p[1])) return true;
      }
      return false;
    }
    function update(dt) {
      t += dt;
      hintT += dt;
      if (mode === "title") {
        if (actionQueued || keys.size > 0) {
          mode = "play";
          actionQueued = false;
          fade = 1;
        }
        actionQueued = false;
        updateParticles(dt);
        return;
      }
      if (mode === "ending") {
        endT += dt;
        const bx = world.bedSpot.x;
        const by = world.bedSpot.y - 4;
        const dx = bx - oscar.x;
        const dy = by - oscar.y;
        const d = Math.hypot(dx, dy);
        if (d > 3) {
          oscar.moving = true;
          oscar.dir = Math.abs(dx) > Math.abs(dy) ? dx > 0 ? "right" : "left" : dy > 0 ? "down" : "up";
          oscar.x += dx / d * 46 * dt;
          oscar.y += dy / d * 46 * dt;
          oscar.anim += dt * 9;
          oscar.frame = Math.floor(oscar.anim) % 4;
          oscar.pose = "walk";
        } else {
          oscar.moving = false;
          oscar.pose = "nap";
          if (endT > 1.2) {
            mode = "endcard";
          }
        }
        cam.x += (clampCam(oscar.x - viewW / 2, WORLD_W - viewW) - cam.x) * Math.min(1, dt * 4);
        cam.y += (clampCam(oscar.y - viewH / 2, WORLD_H - viewH) - cam.y) * Math.min(1, dt * 4);
        updateParticles(dt);
        return;
      }
      if (mode === "endcard") {
        updateParticles(dt);
        return;
      }
      if (fade > 0) fade = Math.max(0, fade - dt * 2.2);
      let mx = 0;
      let my = 0;
      if (keys.has("arrowleft") || keys.has("a")) mx -= 1;
      if (keys.has("arrowright") || keys.has("d")) mx += 1;
      if (keys.has("arrowup") || keys.has("w")) my -= 1;
      if (keys.has("arrowdown") || keys.has("s")) my += 1;
      if (joy) {
        const jx = joy.x - joy.ox;
        const jy = joy.y - joy.oy;
        const jm = Math.hypot(jx, jy);
        if (jm > 6) {
          mx += jx / Math.max(jm, 18);
          my += jy / Math.max(jm, 18);
        }
      }
      const mag = Math.hypot(mx, my);
      if (mag > 1) {
        mx /= mag;
        my /= mag;
      }
      if (oscar.poseT > 0) {
        oscar.poseT -= dt;
        if (mag > 0.2 && (oscar.pose === "nap" || oscar.pose === "sit")) {
          oscar.poseT = 0;
          oscar.pose = "idle";
        }
        if (oscar.poseT <= 0) {
          oscar.pose = "idle";
          oscar.poseT = 0;
        }
        if (oscar.pose === "nap" && Math.random() < dt * 2) {
          particles.push({
            x: oscar.x + 10,
            y: oscar.y - 14,
            vx: 6,
            vy: -10,
            life: 1.4,
            max: 1.4,
            color: P.paper,
            size: 1,
            gravity: 0
          });
        }
      } else if (mag > 0.1) {
        oscar.pose = "walk";
        oscar.moving = true;
        if (Math.abs(mx) > Math.abs(my)) oscar.dir = mx > 0 ? "right" : "left";
        else if (Math.abs(my) > 0.05) oscar.dir = my > 0 ? "down" : "up";
        const sp = oscar.speed * (oscar.carry ? 0.88 : 1);
        moveEntity(oscar, mx * sp * dt, my * sp * dt);
        oscar.anim += dt * (8 + mag * 2);
        oscar.frame = Math.floor(oscar.anim) % 4;
        if (Math.random() < dt * 3) {
          particles.push({
            x: oscar.x + (Math.random() - 0.5) * 8,
            y: oscar.y - 1,
            vx: (Math.random() - 0.5) * 4,
            vy: -3,
            life: 0.5,
            max: 0.5,
            color: P.grassTuft,
            size: 1,
            gravity: 0
          });
        }
      } else {
        oscar.pose = "idle";
        oscar.moving = false;
        oscar.anim += dt * 2;
        oscar.frame = Math.floor(oscar.anim) % 4;
      }
      if (actionQueued) {
        const p = currentPrompt();
        if (p) {
          actionQueued = false;
          doAction(p);
        } else if (oscar.poseT <= 0) {
          actionQueued = false;
        }
      }
      if (oscar.happy > 0) oscar.happy = Math.max(0, oscar.happy - dt);
      if (flash > 0) flash = Math.max(0, flash - dt);
      if (ball2.state === "held") {
        ball2.x = oscar.x;
        ball2.y = oscar.y;
      } else if (ball2.state === "fly") {
        ball2.x += ball2.vx * dt;
        ball2.y += ball2.vy * dt;
        ball2.z += ball2.vz * dt;
        ball2.vz -= 260 * dt;
        if (ball2.z <= 0) {
          ball2.z = 0;
          ball2.state = "ground";
          addParticles(ball2.x, ball2.y, 6, [P.grassTuft, P.grass3], 12, 10, 40);
        }
      }
      for (const a of actors) {
        a.anim += dt * (a.pose === "walk" ? 8 : 2);
        if (a.busy > 0) a.busy = Math.max(0, a.busy - dt);
        if (a.armedAgain > 0) a.armedAgain = Math.max(0, a.armedAgain - dt);
        if (a.cool > 0) a.cool = Math.max(0, a.cool - dt);
        if (a.busy <= 0 && a.cool <= 0 && pickBeat(a, "them") && oscar.poseT <= 0 && oscar.pose === "idle" && !oscar.carry && Math.hypot(a.x - oscar.x, a.y - oscar.y) < 34) {
          a.cool = a.def.cooldown || 25;
          startCast(a, "them");
        }
        if (a.crouchT > 0) {
          a.crouchT -= dt;
          a.pose = "crouch";
          if (a.crouchT <= 0) a.pose = "idle";
        } else if (golden && a === caller) {
          a.calling = true;
        } else if (a.def.wanders) {
          a.waitT -= dt;
          if (a.waitT <= 0) {
            const spots = [[24, 32], [20, 20], [26, 9], [9.5, 16], [46, 33]];
            const s = spots[Math.floor(Math.random() * spots.length)];
            a.tx = s[0] * TILE;
            a.ty = s[1] * TILE;
            a.waitT = 6 + Math.random() * 6;
          }
        }
        if (a.pose !== "crouch") {
          const dx = a.tx - a.x;
          const dy = a.ty - a.y;
          const d = Math.hypot(dx, dy);
          if (d > 4) {
            a.pose = "walk";
            a.dir = Math.abs(dx) > Math.abs(dy) ? dx > 0 ? "right" : "left" : dy > 0 ? "down" : "up";
            const sp = 26;
            if (!blocked(a.x + dx / d * sp * dt, a.y)) a.x += dx / d * sp * dt;
            if (!blocked(a.x, a.y + dy / d * sp * dt)) a.y += dy / d * sp * dt;
            a.frame = Math.floor(a.anim) % 4;
          } else {
            a.pose = "idle";
          }
        }
      }
      for (const b of butterflies) {
        b.t += dt;
        const away = Math.hypot(b.x - oscar.x, b.y - oscar.y) < 26;
        if (away) {
          b.vx += (b.x - oscar.x) * dt * 6;
          b.vy += (b.y - oscar.y) * dt * 6;
        } else {
          b.vx += (b.hx - b.x) * dt * 0.9 + Math.sin(b.t * 1.7) * dt * 10;
          b.vy += (b.hy - b.y) * dt * 0.9 + Math.cos(b.t * 2.1) * dt * 10;
        }
        b.vx *= 0.94;
        b.vy *= 0.94;
        b.x += b.vx * dt * 10;
        b.y += b.vy * dt * 10;
      }
      const tx = clampCam(oscar.x - viewW / 2, WORLD_W - viewW);
      const ty = clampCam(oscar.y - viewH / 2, WORLD_H - viewH);
      cam.x += (tx - cam.x) * Math.min(1, dt * 5);
      cam.y += (ty - cam.y) * Math.min(1, dt * 5);
      updateParticles(dt);
    }
    function clampCam(v, max) {
      return Math.max(0, Math.min(max, v));
    }
    function updateParticles(dt) {
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += p.gravity * dt;
        p.life -= dt;
        if (p.life <= 0) particles.splice(i, 1);
      }
      for (let i = floaters.length - 1; i >= 0; i--) {
        const f = floaters[i];
        f.y -= dt * 6;
        f.life -= dt;
        if (f.life <= 0) floaters.splice(i, 1);
      }
    }
    function render() {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = P.grass3;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const s = scale * dpr;
      ctx.setTransform(s, 0, 0, s, 0, 0);
      ctx.imageSmoothingEnabled = false;
      const camX = Math.round(cam.x);
      const camY = Math.round(cam.y);
      if (mode === "title") {
        drawTitle();
        return;
      }
      ctx.save();
      ctx.translate(-camX, -camY);
      ctx.drawImage(world.ground, camX, camY, viewW, viewH, camX, camY, viewW, viewH);
      const sh = Math.sin(t * 1.4) * 3;
      ctx.fillStyle = P.waterFoam;
      ctx.fillRect(world.pond.x - 20 + sh, world.pond.y - 8, 8, 1);
      ctx.fillRect(world.pond.x + 8 - sh, world.pond.y + 12, 10, 1);
      if (ball2.state !== "held") {
        ctx.fillStyle = "rgba(40,30,20,0.18)";
        const sz = 6 - Math.min(4, ball2.z / 8);
        ctx.fillRect(Math.round(ball2.x - sz / 2), Math.round(ball2.y - 1), sz, 2);
      }
      const list = [];
      for (const prop of world.props) {
        list.push({
          y: prop.y,
          draw: () => {
            ctx.save();
            ctx.translate(Math.round(prop.x), Math.round(prop.y));
            if (prop.kind === "tree") drawTree(ctx, prop.variant, t + prop.x * 0.01);
            else if (prop.kind === "bush") drawBush(ctx);
            else if (prop.kind === "bench") drawBench(ctx);
            else if (prop.kind === "lamp") drawLamp(ctx, golden);
            else if (prop.kind === "bowl") drawBowl(ctx);
            else if (prop.kind === "bed") drawBed(ctx);
            else if (prop.kind === "tv") drawTv(ctx, t);
            else if (prop.kind === "fence") drawFence(ctx);
            ctx.restore();
          }
        });
      }
      if (ball2.state === "ground" || ball2.state === "fly") {
        list.push({
          y: ball2.y,
          draw: () => {
            ctx.save();
            ctx.translate(Math.round(ball2.x), Math.round(ball2.y - ball2.z));
            drawBall(ctx);
            ctx.restore();
          }
        });
      }
      for (const a of actors) {
        list.push({
          y: a.y,
          draw: () => {
            ctx.save();
            ctx.translate(Math.round(a.x), Math.round(a.y));
            drawHuman(ctx, a.dir, a.frame, a.pose, a.def.look);
            ctx.restore();
          }
        });
      }
      list.push({
        y: oscar.y,
        draw: () => {
          ctx.save();
          ctx.translate(Math.round(oscar.x), Math.round(oscar.y));
          ell(ctx, 0, -1, oscar.pose === "nap" ? 13 : 10, 2.4, "rgba(40,30,20,0.18)");
          drawDog(ctx, {
            dir: oscar.dir,
            pose: oscar.pose,
            frame: oscar.frame,
            t,
            carry: oscar.carry,
            happy: oscar.happy > 0
          });
          ctx.restore();
        }
      });
      list.sort((a, b) => a.y - b.y);
      for (const d of list) d.draw();
      for (const p of particles) {
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 0.6));
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
      ctx.globalAlpha = 1;
      for (let i = 0; i < world.spots.length; i++) {
        const sp = world.spots[i];
        if (found[sp.item] || !sniffed[i]) continue;
        const b = (Math.sin(t * 4 + i) + 1) / 2;
        ctx.fillStyle = P.sparkle;
        ctx.fillRect(Math.round(sp.x - 2), Math.round(sp.y - 8 - b * 2), 2, 2);
        ctx.fillStyle = P.sparkle2;
        ctx.fillRect(Math.round(sp.x + 3), Math.round(sp.y - 5 - b), 1, 1);
      }
      for (const b of butterflies) {
        drawButterfly(ctx, b.t, Math.round(b.x), Math.round(b.y), b.hue);
      }
      ctx.restore();
      if (golden) {
        ctx.globalCompositeOperation = "overlay";
        ctx.fillStyle = "rgba(255,186,110,0.45)";
        ctx.fillRect(0, 0, viewW, viewH);
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = "rgba(255,196,128,0.10)";
        ctx.fillRect(0, 0, viewW, viewH);
      }
      if (flash > 0) {
        ctx.fillStyle = "rgba(255,252,240," + Math.min(0.85, flash * 2).toFixed(2) + ")";
        ctx.fillRect(0, 0, viewW, viewH);
      }
      if (mode !== "endcard") drawHud();
      for (let i = 0; i < floaters.length; i++) {
        const f = floaters[i];
        const ly = 28 + i * 11;
        ctx.globalAlpha = Math.min(1, f.life);
        const w2 = textWidth(f.text, 1);
        const fx = viewW / 2;
        ctx.fillStyle = "rgba(47,38,32,0.55)";
        ctx.fillRect(Math.round(fx - w2 / 2) - 4, ly, w2 + 8, 11);
        drawTextCentered(ctx, f.text, fx, ly + 2, f.color, 1);
        ctx.globalAlpha = 1;
      }
      if (fade > 0) {
        ctx.fillStyle = "rgba(251,241,220," + fade.toFixed(2) + ")";
        ctx.fillRect(0, 0, viewW, viewH);
      }
      if (mode === "endcard") {
        drawEndCard();
      }
    }
    function drawHud() {
      const n = foundCount();
      const stripW = ITEM_IDS.length * 14 + 6;
      ctx.fillStyle = "rgba(47,38,32,0.55)";
      ctx.fillRect(6, 6, stripW + 2, 18);
      ctx.fillStyle = "rgba(251,241,220,0.92)";
      ctx.fillRect(7, 7, stripW, 16);
      for (let i = 0; i < ITEM_IDS.length; i++) {
        const x = 10 + i * 14;
        const y = 9;
        if (found[ITEM_IDS[i]]) {
          drawItemIcon(ctx, ITEM_IDS[i], x + 6, y + 6);
        } else {
          ctx.fillStyle = "rgba(107,86,71,0.35)";
          ctx.fillRect(x + 4, y + 5, 4, 3);
          ctx.fillRect(x + 5, y + 3, 2, 2);
        }
      }
      if (n > 0) {
        drawText(ctx, String(n) + "/" + ITEM_IDS.length, 6 + stripW + 8, 11, P.paper, 1, "rgba(47,38,32,0.65)");
      }
      const p = currentPrompt();
      if (p) {
        const label = p.label;
        const key = isTouch() ? TEXT.hint.touch : "SPACE";
        const w2 = Math.max(textWidth(label, 1), textWidth(key, 1)) + 10;
        const bx = Math.round(Math.min(viewW - w2 - 4, Math.max(4, oscar.x - cam.x - w2 / 2)));
        const lift = p.kind.startsWith("cast:") || p.kind.startsWith("throw:") ? 68 : 54;
        const oy = Math.round(oscar.y - cam.y);
        const by = floaters.length > 0 ? Math.round(Math.min(viewH - 42, oy + 4)) : Math.round(Math.max(28, oy - lift));
        ctx.fillStyle = "rgba(47,38,32,0.8)";
        ctx.fillRect(bx - 1, by - 1, w2 + 2, 21);
        ctx.fillStyle = P.paper;
        ctx.fillRect(bx, by, w2, 19);
        drawTextCentered(ctx, label, bx + w2 / 2, by + 2, P.ink, 1);
        drawTextCentered(ctx, key, bx + w2 / 2, by + 11, P.inkSoft, 1);
      }
      if (isTouch()) drawTouchControls();
      else if (hintT < 9 && mode === "play") {
        const room = viewW - 16;
        const hint = textWidth(TEXT.hint.keys, 1) <= room ? TEXT.hint.keys : TEXT.hint.keysShort;
        drawFitted(hint, viewW / 2, viewH - 16, P.paper, 1, "rgba(47,38,32,0.65)");
      }
    }
    function drawFitted(text, cx, y, color, maxScale = 1, shadow) {
      const maxW = viewW - 16;
      for (let s = maxScale; s >= 1; s--) {
        if (textWidth(text, s) <= maxW) {
          drawTextCentered(ctx, text, cx, y, color, s, shadow);
          return;
        }
      }
      const words = text.split(" ");
      let split = words.length;
      let bestDiff = Infinity;
      for (let i = 1; i < words.length; i++) {
        const a = words.slice(0, i).join(" ");
        const b = words.slice(i).join(" ");
        const diff = Math.abs(textWidth(a, 1) - textWidth(b, 1));
        if (textWidth(a, 1) <= maxW && textWidth(b, 1) <= maxW && diff < bestDiff) {
          bestDiff = diff;
          split = i;
        }
      }
      if (split < words.length) {
        drawTextCentered(ctx, words.slice(0, split).join(" "), cx, y - 5, color, 1, shadow);
        drawTextCentered(ctx, words.slice(split).join(" "), cx, y + 5, color, 1, shadow);
      } else {
        drawTextCentered(ctx, text, cx, y, color, 1, shadow);
      }
    }
    function drawTouchControls() {
      if (mode !== "play") return;
      const jx = joy ? joy.ox : 30;
      const jy = joy ? joy.oy : viewH - 30;
      ctx.fillStyle = "rgba(47,38,32,0.22)";
      ctx.beginPath();
      ctx.arc(jx, jy, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(251,241,220,0.5)";
      ctx.beginPath();
      ctx.arc(jx, jy, 7, 0, Math.PI * 2);
      ctx.fill();
      if (joy) {
        const dx = joy.x - joy.ox;
        const dy = joy.y - joy.oy;
        const m = Math.min(1, Math.hypot(dx, dy) / 18);
        const a = Math.atan2(dy, dx);
        ctx.fillStyle = "rgba(251,241,220,0.85)";
        ctx.beginPath();
        ctx.arc(jx + Math.cos(a) * 18 * m, jy + Math.sin(a) * 18 * m, 7, 0, Math.PI * 2);
        ctx.fill();
      }
      const px0 = viewW - 30;
      const py0 = viewH - 30;
      ctx.fillStyle = "rgba(47,38,32,0.28)";
      ctx.beginPath();
      ctx.arc(px0, py0, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(251,241,220,0.8)";
      ctx.beginPath();
      ctx.arc(px0, py0, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = P.ink;
      ctx.fillRect(px0 - 2, py0 - 1, 4, 4);
      ctx.fillRect(px0 - 6, py0 - 5, 3, 3);
      ctx.fillRect(px0 - 1, py0 - 7, 3, 3);
      ctx.fillRect(px0 + 4, py0 - 5, 3, 3);
    }
    function drawTitle() {
      const w2 = viewW;
      const h = viewH;
      ctx.fillStyle = P.grass2;
      ctx.fillRect(0, 0, w2, h);
      for (let i = 0; i < 60; i++) {
        ctx.fillStyle = i % 3 === 0 ? P.grassTuft : P.grass1;
        ctx.fillRect(i * 37 % w2, i * 53 % h, 2, 2);
      }
      const pw = Math.min(w2 - 40, 116);
      const ph = Math.round(Math.min(pw * 0.78, h * 0.46));
      const pxx = Math.round((w2 - pw) / 2);
      const pyy = Math.max(8, Math.round(h * 0.07));
      ctx.fillStyle = P.panel;
      ctx.fillRect(pxx - 4, pyy - 4, pw + 8, ph + 8);
      ctx.save();
      ctx.beginPath();
      ctx.rect(pxx, pyy, pw, ph);
      ctx.clip();
      ctx.translate(pxx, pyy);
      drawPortrait(ctx, pw, ph);
      ctx.restore();
      const titleY = pyy + ph + 14;
      drawFitted(TEXT.title.line1, w2 / 2, titleY, P.paper, 3, "rgba(47,38,32,0.65)");
      drawFitted(TEXT.title.line2, w2 / 2, titleY + 26, P.paper, 2, "rgba(47,38,32,0.65)");
      const blink = Math.sin(t * 3) > -0.3;
      if (blink) {
        drawFitted(isTouch() ? TEXT.title.startTouch : TEXT.title.startKey, w2 / 2, titleY + 50, P.ink, 1);
      }
      const tag = TEXT.title.tagline;
      const tagLines = textWidth(tag, 1) <= w2 - 16 ? 1 : 2;
      if (titleY + 62 + (tagLines - 1) * 10 + 7 <= h - 2) {
        drawFitted(tag, w2 / 2, titleY + 62, P.inkSoft, 1);
      }
    }
    let lastButton = null;
    function drawEndCard() {
      const w2 = viewW;
      const h = viewH;
      ctx.fillStyle = "rgba(47,38,32,0.55)";
      ctx.fillRect(0, 0, w2, h);
      const pw = Math.min(w2 - 50, 96);
      const ph = Math.round(Math.min(pw * 0.78, h * 0.42));
      const pxx = Math.round((w2 - pw) / 2);
      const pyy = Math.max(10, Math.round(h * 0.08));
      ctx.fillStyle = P.panel;
      ctx.fillRect(pxx - 4, pyy - 4, pw + 8, ph + 8);
      ctx.save();
      ctx.beginPath();
      ctx.rect(pxx, pyy, pw, ph);
      ctx.clip();
      ctx.translate(pxx, pyy);
      drawPortrait(ctx, pw, ph);
      ctx.restore();
      drawFitted(TEXT.ending.headline, w2 / 2, pyy + ph + 16, P.paper, 2, "rgba(47,38,32,0.6)");
      drawFitted(TEXT.ending.line, w2 / 2, pyy + ph + 36, P.paper, 1);
      const bw = Math.min(108, w2 - 40);
      const bh = 16;
      const bx = Math.round((w2 - bw) / 2);
      const by = Math.min(pyy + ph + 50, h - bh - 6);
      ctx.fillStyle = P.paper;
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = P.paperEdge;
      ctx.fillRect(bx, by + bh - 2, bw, 2);
      drawTextCentered(ctx, TEXT.ending.again, w2 / 2, by + 5, P.ink, 1);
      lastButton = { x: bx, y: by, w: bw, h: bh };
    }
    function toGame(ev) {
      const r = canvas.getBoundingClientRect();
      return { x: (ev.clientX - r.left) / r.width * viewW, y: (ev.clientY - r.top) / r.height * viewH };
    }
    function onPointerDown(ev) {
      canvas.focus();
      lastInputTouch = ev.pointerType !== "mouse";
      const p = toGame(ev);
      if (mode === "title") {
        actionQueued = true;
        return;
      }
      if (mode === "endcard") {
        if (lastButton && p.x > lastButton.x && p.x < lastButton.x + lastButton.w && p.y > lastButton.y && p.y < lastButton.y + lastButton.h) {
          resetDay();
        }
        return;
      }
      if (!lastInputTouch) {
        actionQueued = true;
        return;
      }
      if (p.x < viewW * 0.5) {
        joy = { id: ev.pointerId, ox: p.x, oy: p.y, x: p.x, y: p.y };
      } else {
        actionTouch = { id: ev.pointerId };
        actionQueued = true;
      }
      ev.preventDefault();
    }
    function onPointerMove(ev) {
      if (joy && ev.pointerId === joy.id) {
        const p = toGame(ev);
        joy.x = p.x;
        joy.y = p.y;
      }
    }
    function onPointerUp(ev) {
      if (joy && ev.pointerId === joy.id) joy = null;
      if (actionTouch && ev.pointerId === actionTouch.id) actionTouch = null;
    }
    function onKeyDown(ev) {
      const k = ev.key.toLowerCase();
      keys.add(k);
      lastInputTouch = false;
      if (k === " " || k === "enter" || k === "e") {
        actionQueued = true;
        ev.preventDefault();
      }
      if (k.startsWith("arrow")) ev.preventDefault();
    }
    function onKeyUp(ev) {
      keys.delete(ev.key.toLowerCase());
    }
    function resetDay() {
      for (const k of ITEM_IDS) found[k] = false;
      for (const k of Object.keys(sniffed)) delete sniffed[Number(k)];
      golden = false;
      oscar.x = 9.5 * TILE;
      oscar.y = 15 * TILE;
      oscar.pose = "idle";
      oscar.poseT = 0;
      oscar.carry = false;
      for (const a of actors) {
        a.x = a.def.at.x * TILE;
        a.y = a.def.at.y * TILE;
        a.tx = a.x;
        a.ty = a.y;
        a.calling = false;
        a.crouchT = 0;
        a.pose = "idle";
      }
      ball2.state = "ground";
      ball2.x = world.ballHome.x;
      ball2.y = world.ballHome.y;
      mode = "play";
      fade = 1;
      hintT = 0;
    }
    function frame(now) {
      if (!last) last = now;
      const dt = Math.min(0.05, (now - last) / 1e3);
      last = now;
      update(dt);
      render();
      raf = requestAnimationFrame(frame);
    }
    const w = window;
    w.__oscar = {
      state: () => ({
        mode,
        x: Math.round(oscar.x),
        y: Math.round(oscar.y),
        found: foundCount(),
        prompt: currentPrompt() ? currentPrompt()?.label : null,
        golden,
        view: { w: viewW, h: viewH, scale }
      }),
      teleport: (x, y) => {
        oscar.x = x;
        oscar.y = y;
      },
      act: () => {
        actionQueued = true;
      },
      cast: () => actors.map((a) => ({
        id: a.def.id,
        x: Math.round(a.x),
        y: Math.round(a.y),
        pose: a.pose,
        beat: a.beatIndex,
        busy: Math.round(a.busy * 10) / 10,
        cool: Math.round(a.cool * 10) / 10,
        armed: Math.round(a.armedAgain * 10) / 10
      }))
    };
    const ro = new ResizeObserver(() => resize());
    ro.observe(host);
    resize();
    cam.x = clampCam(oscar.x - viewW / 2, WORLD_W - viewW);
    cam.y = clampCam(oscar.y - viewH / 2, WORLD_H - viewH);
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);
    canvas.addEventListener("contextmenu", (e) => e.preventDefault());
    canvas.setAttribute("tabindex", "0");
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    raf = requestAnimationFrame(frame);
    return {
      destroy: () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        canvas.removeEventListener("pointerdown", onPointerDown);
        canvas.removeEventListener("pointermove", onPointerMove);
        canvas.removeEventListener("pointerup", onPointerUp);
        canvas.removeEventListener("pointercancel", onPointerUp);
        window.removeEventListener("keydown", onKeyDown);
        window.removeEventListener("keyup", onKeyUp);
        delete w.__oscar;
      }
    };
  }
  return __toCommonJS(engine_exports);
})();
