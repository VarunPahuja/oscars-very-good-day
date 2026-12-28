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
    grass4: "#7fa457",
    meadow: "#a8c977",
    track: "#b9a878",
    dirt: "#a9855c",
    dirtDark: "#8d6d4a",
    stone: "#b9b2a4",
    stone2: "#a29b8d",
    stoneDark: "#877f72",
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
    floor3: "#b08a5c",
    floorLine: "#a98757",
    carpet: "#b8767a",
    carpet2: "#a2666b",
    tileA: "#ddd3c0",
    tileB: "#c8bda8",
    rugBlue: "#6d8fa3",
    rugBlueDark: "#537184",
    rugRed: "#a85a52",
    rugRedDark: "#87453f",
    rugGreen: "#6f8a5c",
    rugGreenDark: "#566e47",
    rugPlum: "#8a6183",
    rugPlumDark: "#6d4b68",
    rugSand: "#c9a86f",
    rugSandDark: "#a9884f",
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
    // Furniture.
    sofa: "#7f8f9c",
    sofaDark: "#67767f",
    cloth: "#e4d7c2",
    clothDark: "#c9b89e",
    metal: "#c9cfd2",
    metalDark: "#9aa3a7",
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
  function drawChair(ctx) {
    px(ctx, -6, 2, 12, 3, P.trunk);
    px(ctx, -6, -8, 12, 4, P.trunkDark ?? P.trunk);
    px(ctx, -6, -6, 2, 10, P.trunk);
    px(ctx, 4, -6, 2, 10, P.trunk);
    px(ctx, -5, -7, 10, 3, P.path);
    px(ctx, -5, 5, 2, 4, P.trunk);
    px(ctx, 3, 5, 2, 4, P.trunk);
    px(ctx, -6, 1, 12, 1, P.paperEdge);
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
  var BUILDS = {
    slim: { bw: 5, sw: 5.6, h: 28, head: 4.6 },
    regular: { bw: 6.2, sw: 6.8, h: 27, head: 5 },
    stocky: { bw: 7.4, sw: 8, h: 26, head: 5.2 },
    round: { bw: 8.4, sw: 8.8, h: 24, head: 5.4 }
  };
  function drawHuman(ctx, dir, frame, pose, look = DEFAULT_LOOK) {
    const b = BUILDS[look.build || "regular"];
    const shirt = look.shirt;
    const shirtDark = look.shirtDark;
    const skin = look.skin;
    const hair = look.hair;
    const walking = pose === "walk";
    const step = Math.floor(frame) % 4;
    const swing = walking ? step === 1 ? 1 : step === 3 ? -1 : 0 : 0;
    const bob = walking && (step === 1 || step === 3) ? -1 : 0;
    const crouch = pose === "crouch" ? 5 : 0;
    const legW = Math.max(2, Math.round(b.bw * 0.42));
    const legH = 10 - (b.build === void 0 ? 0 : 0);
    px(ctx, -legW - 1, -legH + crouch, legW, legH - crouch, P.panel);
    px(ctx, 1, -legH + crouch, legW, legH - crouch, P.panel);
    px(ctx, -legW - 2 - swing, -2, legW + 1, 2, P.ink);
    px(ctx, 1 + swing, -2, legW + 1, 2, P.ink);
    const ty = -b.h + crouch + bob;
    const stoop = look.old ? 1 : 0;
    const lean = dir === "left" ? -stoop : stoop;
    ell(ctx, lean * 0.5, ty + 6, b.bw, 6.6, shirt);
    ell(ctx, -b.bw + 1.6, ty + 6, 2.4, 4.6, shirtDark);
    ell(ctx, b.bw - 1.6, ty + 6, 2.4, 4.6, shirtDark);
    if (look.saree) {
      px(ctx, -b.bw + 1, ty + 4, 3, 9, shirtDark);
      px(ctx, -b.bw - 1, ty + 3, 3, 11, shirt);
      px(ctx, -b.bw - 1, ty + 3, 3, 1, P.paper);
    }
    if (look.apron) {
      const aw = Math.max(3, Math.round(b.bw * 0.7));
      px(ctx, -aw + 1, ty + 2, 1, 5, look.apron);
      px(ctx, aw - 2, ty + 2, 1, 5, look.apron);
      px(ctx, -aw + 2, ty + 6, aw * 2 - 4, 1, look.apron);
      px(ctx, -aw + 1, ty + 7, aw * 2 - 2, 6, look.apron);
    }
    px(ctx, -b.bw - 1, ty + 9, b.bw * 2 + 2, 2, P.panel);
    px(ctx, -b.sw - 1, ty + 2, 2, 8, shirt);
    px(ctx, b.sw - 1, ty + 2, 2, 8, shirt);
    px(ctx, -b.sw - 1, ty + 10, 2, 2, skin);
    px(ctx, b.sw - 1, ty + 10, 2, 2, skin);
    const hr = b.head;
    const hy = ty - 8 + stoop + (look.old && dir === "down" ? 1 : 0);
    const hx = lean;
    ell(ctx, hx, hy + 4, hr, hr, skin);
    const style = look.bun ? "bun" : look.hairStyle || "short";
    if (style !== "bald") {
      px(ctx, hx - hr, hy, hr * 2, 3, hair);
      px(ctx, hx - hr - 1, hy + 1, 2, look.old ? 3 : 5, hair);
      px(ctx, hx + hr - 1, hy + 1, 2, look.old ? 3 : 5, hair);
      px(ctx, hx - hr + 1, hy - 2, hr * 2 - 2, 2, hair);
    } else {
      px(ctx, hx - hr - 1, hy + 2, 2, 3, hair);
      px(ctx, hx + hr - 1, hy + 2, 2, 3, hair);
      px(ctx, hx - 2, hy - 1, 4, 1, P.paper);
    }
    if (style === "bun") {
      ell(ctx, hx, hy - 3.5, 3.2, 2.6, hair);
    } else if (style === "long") {
      px(ctx, hx - hr - 1, hy + 4, 2, 9, hair);
      px(ctx, hx + hr - 1, hy + 4, 2, 9, hair);
    } else if (style === "curly") {
      ell(ctx, hx - hr + 1, hy - 1, 2.4, 2.4, hair);
      ell(ctx, hx + hr - 1, hy - 1, 2.4, 2.4, hair);
      ell(ctx, hx, hy - 3, 2.6, 2.2, hair);
    } else if (style === "tied") {
      px(ctx, hx - 1, hy + 6, 3, 7, hair);
      px(ctx, hx - 2, hy + 12, 4, 2, hair);
    } else if (style === "parted") {
      px(ctx, hx, hy - 2, 1, 4, skin);
    }
    if (dir !== "up") {
      const ey = hy + 3;
      px(ctx, hx - hr, ey, hr - 1, 1, P.panel);
      px(ctx, hx + 1, ey, hr - 1, 1, P.panel);
      px(ctx, hx - hr, ey + 1, 1, 2, P.panel);
      px(ctx, hx + hr - 1, ey + 1, 1, 2, P.panel);
      px(ctx, hx - 2, ey + 1, 1, 1, P.eye);
      px(ctx, hx + 2, ey + 1, 1, 1, P.eye);
      if (look.moustache) px(ctx, hx - 2, ey + 4, 5, 1, hair);
      px(ctx, hx - 1, ey + 6, 3, 1, P.inkSoft);
      if (look.glasses) {
        px(ctx, hx - hr - 1, ey, hr + 1, 1, P.ink);
        px(ctx, hx + 1, ey, hr + 1, 1, P.ink);
        px(ctx, hx - 1, ey + 1, 2, 1, P.ink);
        px(ctx, hx - hr - 1, ey + 2, 1, 1, P.ink);
        px(ctx, hx + hr, ey + 2, 1, 1, P.ink);
      }
    }
  }
  function drawSofa(ctx) {
    px(ctx, -20, -18, 40, 9, P.sofa);
    px(ctx, -20, -18, 40, 2, P.sofaDark);
    px(ctx, -22, -11, 44, 8, P.sofaDark);
    px(ctx, -20, -11, 40, 6, P.sofa);
    px(ctx, -18, -10, 16, 4, P.cloth);
    px(ctx, 2, -10, 16, 4, P.cloth);
    px(ctx, -22, -6, 4, 6, P.sofaDark);
    px(ctx, 18, -6, 4, 6, P.sofaDark);
  }
  function drawTable(ctx) {
    px(ctx, -15, -13, 30, 4, P.woodLight);
    px(ctx, -15, -9, 30, 2, P.wood);
    px(ctx, -13, -7, 3, 7, P.woodDark);
    px(ctx, 10, -7, 3, 7, P.woodDark);
    px(ctx, -15, -13, 30, 1, P.paper);
  }
  function drawCounter(ctx) {
    px(ctx, -20, -16, 40, 16, P.clothDark);
    px(ctx, -20, -18, 40, 3, P.stone);
    px(ctx, -20, -15, 40, 1, P.stoneDark);
    for (let x = -16; x < 16; x += 12) px(ctx, x, -12, 10, 9, P.cloth);
    for (let x = -16; x < 16; x += 12) px(ctx, x + 4, -9, 2, 1, P.woodDark);
  }
  function drawFridge(ctx) {
    px(ctx, -9, -34, 18, 34, P.metal);
    px(ctx, -9, -34, 18, 1, P.paper);
    px(ctx, -9, -22, 18, 1, P.metalDark);
    px(ctx, 5, -30, 2, 6, P.metalDark);
    px(ctx, 5, -19, 2, 6, P.metalDark);
    px(ctx, -9, -1, 18, 1, P.metalDark);
  }
  function drawCot(ctx) {
    px(ctx, -18, -14, 36, 4, P.woodDark);
    px(ctx, -17, -16, 34, 5, P.cloth);
    px(ctx, -17, -16, 34, 1, P.paper);
    px(ctx, -18, -10, 36, 6, P.wood);
    px(ctx, -18, -5, 36, 1, P.woodDark);
    px(ctx, -19, -16, 3, 16, P.woodDark);
    px(ctx, 16, -16, 3, 16, P.woodDark);
  }
  function drawWardrobe(ctx) {
    px(ctx, -12, -36, 24, 36, P.wood);
    px(ctx, -12, -36, 24, 2, P.woodLight);
    px(ctx, -1, -34, 2, 34, P.woodDark);
    px(ctx, -9, -22, 2, 2, P.woodDark);
    px(ctx, 7, -22, 2, 2, P.woodDark);
    px(ctx, -12, -1, 24, 1, P.woodDark);
  }
  function drawBasket(ctx) {
    px(ctx, -9, -11, 18, 11, P.woodLight);
    for (let y = -10; y < 0; y += 3) px(ctx, -9, y, 18, 1, P.wood);
    px(ctx, -9, -12, 18, 2, P.wood);
  }
  function drawPillow(ctx, variant) {
    const c = variant % 3 === 0 ? P.paper : variant % 3 === 1 ? P.heart : P.sparkle;
    const edge = variant % 3 === 0 ? P.paperEdge : variant % 3 === 1 ? "#c96a78" : "#e0c98a";
    px(ctx, -8, -9, 16, 10, edge);
    px(ctx, -7, -10, 14, 1, edge);
    px(ctx, -7, -9, 14, 8, c);
    px(ctx, -6, -8, 12, 1, P.paper);
    px(ctx, -1, -7, 2, 6, edge);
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
  var MAP_W = 176;
  var MAP_H = 132;
  var WORLD_W = MAP_W * TILE;
  var WORLD_H = MAP_H * TILE;
  var HOUSE = { x0: 6, y0: 4, x1: 29, y1: 24, door: [[17, 24], [18, 24]] };
  var GARDEN = { x0: 36, y0: 6, x1: 52, y1: 20, door: [[43, 20], [44, 20]] };
  var ROOMS = [
    { id: "entertainment", name: "ENTERTAINMENT ROOM", x0: 7, y0: 5, x1: 14, y1: 14, floor: "carpet", rug: "blue" },
    { id: "ani-varun", name: "ANI AND VARUN'S ROOM", x0: 14, y0: 5, x1: 21, y1: 14, floor: "wood", rug: "red" },
    { id: "papa", name: "PAPA'S ROOM", x0: 21, y0: 5, x1: 28, y1: 14, floor: "oak", rug: "green" },
    { id: "dadu", name: "DADU'S ROOM", x0: 7, y0: 14, x1: 14, y1: 23, floor: "oak", rug: "plum" },
    { id: "living", name: "LIVING ROOM", x0: 14, y0: 14, x1: 21, y1: 23, floor: "wood", rug: "sand" },
    { id: "kitchen", name: "KITCHEN", x0: 21, y0: 14, x1: 28, y1: 23, floor: "tile" }
  ];
  var ROOM_DOORS = [
    // The front door's inner half. The shell's opening is at y=24, and the bottom
    // row of rooms ends at y=23, so without these two the door opens into a wall.
    [17, 23],
    [18, 23],
    [14, 9],
    [14, 10],
    [21, 9],
    [21, 10],
    [10, 14],
    [11, 14],
    [17, 14],
    [18, 14],
    [24, 14],
    [25, 14],
    [14, 18],
    [14, 19],
    [21, 18],
    [21, 19]
  ];
  var POND = { tx: 132, ty: 92, rx: 15, ry: 8.5 };
  var PATHS = [
    [[17.5, 25], [17.5, 36]],
    [[17.5, 36], [43.5, 36]],
    [[43.5, 36], [43.5, 21]],
    [[17.5, 36], [17.5, 74]],
    [[17.5, 74], [100, 74]],
    [[100, 74], [128, 88]],
    [[128, 88], [128, 96]],
    [[43.5, 36], [43.5, 52]],
    [[43.5, 52], [64, 60]],
    [[64, 60], [100, 74]],
    [[17.5, 74], [17.5, 112]],
    [[17.5, 112], [60, 112]],
    [[60, 112], [100, 96]],
    [[100, 74], [100, 40]],
    [[100, 40], [120, 30]],
    [[120, 30], [152, 30]],
    [[17.5, 52], [8, 48]]
  ];
  var TRACKS = [
    [[30, 30], [50, 28]],
    [[24, 44], [36, 56]],
    [[70, 50], [88, 56]],
    [[140, 60], [158, 70]],
    [[150, 100], [168, 112]],
    [[40, 90], [56, 100]],
    [[110, 110], [130, 120]],
    [[60, 112], [60, 124]],
    [[17.5, 112], [8, 120]]
  ];
  var TREES = [
    [37.7, 3.2],
    [113.9, 2.4],
    [125.7, 2.4],
    [2.2, 5.4],
    [74, 4.9],
    [117.6, 4.8],
    [113, 9.8],
    [162.7, 11.2],
    [65.2, 13.6],
    [140.9, 13.7],
    [58.6, 17.4],
    [73.1, 21.2],
    [141.9, 22.1],
    [69.1, 24.8],
    [122.8, 26.7],
    [141.5, 25.4],
    [6.7, 28.9],
    [10.7, 29.3],
    [12.8, 30.1],
    [74.4, 31.3],
    [98.7, 31.2],
    [166.6, 29.2],
    [5.9, 33.1],
    [70.6, 35],
    [74.2, 34.7],
    [146.7, 35.1],
    [5.1, 38.7],
    [25.7, 38.8],
    [37.2, 38.6],
    [50.4, 37.5],
    [113.8, 37.3],
    [138.7, 38.6],
    [3, 40.7],
    [71.1, 43.2],
    [73.2, 41],
    [164.9, 43],
    [14.4, 45.6],
    [22.4, 46.6],
    [22.8, 49.7],
    [86.9, 50.3],
    [129.1, 50],
    [21.7, 54],
    [30.8, 53.6],
    [38.4, 54.7],
    [73.9, 54.7],
    [125.3, 53.1],
    [150.9, 54.6],
    [162.6, 52.7],
    [166.4, 54.8],
    [2.9, 58],
    [26.2, 57.5],
    [50.8, 57.4],
    [126, 57.1],
    [131.3, 57.7],
    [159.2, 57.4],
    [161.2, 57.2],
    [25.3, 60.8],
    [149.6, 61.1],
    [10.8, 66.2],
    [26.9, 66],
    [66.1, 66.1],
    [86.5, 65.2],
    [142.8, 66.9],
    [5.4, 70.5],
    [31.2, 70],
    [33.9, 70.1],
    [162.2, 70.2],
    [107.3, 74.4],
    [146.8, 72.9],
    [7.1, 78.9],
    [11, 78.8],
    [21.7, 78.6],
    [30.8, 77.3],
    [53.4, 77.3],
    [143, 78.9],
    [166.6, 78.6],
    [30.3, 80.8],
    [33, 82.8],
    [58.3, 81.9],
    [125.6, 81.2],
    [155.2, 82.2],
    [6.7, 86.9],
    [22.6, 85.5],
    [61.2, 86.6],
    [151, 86.1],
    [154.9, 85.4],
    [168.9, 85.8],
    [22.2, 90.7],
    [26.7, 88.8],
    [3.2, 95.3],
    [32.9, 93.6],
    [162.6, 93.6],
    [6.4, 98.3],
    [14.7, 98.7],
    [27.1, 97],
    [33.6, 99.3],
    [38.7, 96.9],
    [59.1, 97.1],
    [153.5, 96.8],
    [161.1, 98.6],
    [165.1, 98.5],
    [3, 103.2],
    [8.8, 102],
    [13.8, 101],
    [29.2, 102.5],
    [58.1, 101.6],
    [102.7, 103.1],
    [6.9, 106.8],
    [9.1, 105.4],
    [41.6, 105.7],
    [66.3, 105.7],
    [146.5, 106],
    [2, 109.8],
    [10.9, 109.4],
    [104.8, 110.5],
    [141.8, 110.5],
    [158, 111.1],
    [17.3, 114.6],
    [90, 115],
    [126.3, 115.3],
    [141.8, 113.8],
    [70.9, 118.8],
    [165.6, 119.2],
    [8.8, 121.5],
    [15.2, 123],
    [18.2, 122.2],
    [25.4, 122.7],
    [57.1, 121.5],
    [109.4, 122.7],
    [154.4, 123],
    [14.4, 127],
    [26.8, 125.4],
    [70.8, 126.1],
    [132.9, 125.2],
    [170.8, 125]
  ];
  var BUSHES = [
    [69.2, 2.9],
    [160.2, 2.6],
    [120.8, 6],
    [133.3, 4.1],
    [74, 8.3],
    [58.6, 10.9],
    [104, 11.3],
    [116.6, 10.5],
    [101.9, 17.4],
    [107.2, 16.9],
    [151.6, 16.8],
    [71.2, 20.8],
    [82.6, 20.4],
    [108.1, 19.5],
    [143.1, 21.2],
    [145.9, 23.6],
    [53.6, 27.1],
    [129.9, 25.8],
    [136.5, 25.4],
    [90.1, 30.3],
    [92.6, 28],
    [97, 28.6],
    [96, 36.2],
    [111.1, 38.4],
    [80.7, 40.4],
    [155.1, 42.2],
    [167.7, 41.8],
    [5, 46.7],
    [79, 47.6],
    [119.1, 47],
    [171.2, 48],
    [79.6, 50.6],
    [58.5, 52.4],
    [90, 52.3],
    [158.7, 51.8],
    [67.1, 54.8],
    [97.2, 55.6],
    [158.1, 55.6],
    [21.9, 58],
    [31, 59.4],
    [40.4, 62.6],
    [50.8, 62.3],
    [93.9, 61.1],
    [128.1, 62.2],
    [10.2, 64],
    [48, 65],
    [58.6, 64.3],
    [113.3, 66.1],
    [124.5, 66],
    [138.1, 65.1],
    [38.9, 68.9],
    [49.7, 68.4],
    [114, 67.7],
    [150, 68.6],
    [168.3, 67.7],
    [46.7, 70.2],
    [54.3, 71.2],
    [74.1, 70],
    [112, 71.1],
    [147.1, 70.2],
    [121.5, 73],
    [129.9, 78.3],
    [156.7, 81],
    [34.4, 82],
    [70.8, 83.2],
    [75.7, 83.7],
    [104.5, 81.9],
    [109.4, 82],
    [163.7, 81.7],
    [44.8, 86],
    [80.3, 86.4],
    [89.3, 85.3],
    [94.2, 86.7],
    [104.7, 85.4],
    [162.7, 85.9],
    [43.9, 90.2],
    [46.9, 89.4],
    [91.2, 88.9],
    [103.5, 89.5],
    [148.3, 87.9],
    [160.6, 88.5],
    [160.4, 92.1],
    [41.9, 93.7],
    [43.6, 94.8],
    [94.6, 94.5],
    [47.3, 97.9],
    [55.3, 97],
    [77.3, 99.1],
    [165.1, 98.2],
    [4.8, 101.9],
    [68, 101.8],
    [92.4, 103],
    [167, 105],
    [62.2, 108.2],
    [127.5, 108.1],
    [9.7, 109.7],
    [79.5, 109.7],
    [81.8, 109.3],
    [95.3, 109.6],
    [103.7, 112.8],
    [129.8, 113.8],
    [141, 113],
    [58.3, 116.9],
    [71.9, 116.4],
    [79, 117],
    [160, 115.8],
    [44.4, 119.5],
    [63.7, 120.3],
    [70.9, 118.2],
    [145.6, 119.7],
    [158.8, 117.8],
    [37.4, 121.5],
    [89.1, 122.4],
    [108.1, 122.9],
    [118.7, 122.4],
    [142.5, 121.8],
    [48.8, 124.4],
    [61.9, 125.3],
    [87.9, 125],
    [157.3, 124.7],
    [172.5, 126],
    [117.2, 126.9],
    [135, 128.6],
    [168.1, 127.2]
  ];
  var PROPS = [
    // Entertainment room.
    { kind: "sofa", x: 9, y: 7.6 },
    { kind: "tv", x: 12.2, y: 6.2 },
    { kind: "table", x: 10.4, y: 11 },
    // Ani and Varun's room: his bed, and the pile goes on it.
    { kind: "bed", x: 16.4, y: 7.4 },
    { kind: "wardrobe", x: 19.6, y: 6.4 },
    // Papa's room.
    { kind: "cot", x: 23.4, y: 7.4 },
    { kind: "table", x: 26.2, y: 11.4 },
    // Dadu's room.
    { kind: "cot", x: 9.4, y: 16.6 },
    { kind: "bench", x: 11.8, y: 21.4 },
    // Living room.
    { kind: "sofa", x: 16.4, y: 16.6 },
    { kind: "tv", x: 18.6, y: 21 },
    // Dadu's chair, in front of the television. It lives here, in the layout,
    // so both builds put the same chair in the same place.
    { kind: "chair", x: 18.3, y: 19.6 },
    { kind: "table", x: 16.4, y: 20.4 },
    // Kitchen.
    { kind: "counter", x: 23.4, y: 15.6 },
    { kind: "fridge", x: 26.6, y: 15.6 },
    { kind: "table", x: 24, y: 20.6 },
    { kind: "bowl", x: 22.2, y: 18.4 },
    { kind: "basket", x: 25.6, y: 22.4 },
    // Outside: benches and lamps along the new paths, so the far ground has
    // somewhere to sit and something to walk toward.
    { kind: "bench", x: 9, y: 44.4 },
    { kind: "lamp", x: 20, y: 35.4 },
    { kind: "lamp", x: 43.5, y: 30 },
    { kind: "bench", x: 43.5, y: 12 },
    { kind: "bench", x: 100, y: 75.4 },
    { kind: "bench", x: 60, y: 113.4 },
    { kind: "bench", x: 152, y: 30.4 },
    { kind: "lamp", x: 132, y: 86 }
  ];
  var PILLOWS = [
    [18.6, 10.4],
    [9.6, 8.4],
    [23.2, 8.4],
    [9.2, 17.6],
    [16.2, 17.4],
    [19.4, 6.6],
    [39.5, 12.5],
    [56, 31],
    [66, 52],
    [50, 32],
    [100, 70],
    [128, 84],
    [24, 100],
    [160, 36],
    [70, 112],
    [8, 46],
    [120, 28],
    [44, 60],
    [100, 40],
    [152, 104]
  ];
  var DIG_SPOTS = [
    { item: "sock", x: 12.4, y: 11.6 },
    { item: "bone", x: 44, y: 10.5 },
    { item: "stick", x: 130, y: 100 },
    { item: "pinecone", x: 24, y: 108 },
    { item: "toast", x: 24.6, y: 26.5 },
    { item: "ball", x: 160, y: 34 }
  ];
  var SMELLS = [
    { x: 39, y: 9, line: "FLOWERS. LOVELY." },
    { x: 20, y: 30, line: "SOMEBODY WAS HERE." },
    { x: 43.5, y: 30, line: "A LAMP. NO SMELL. CHECKED ANYWAY." },
    { x: 70, y: 52, line: "OPEN GROUND. ROOM TO RUN." },
    { x: 56, y: 44, line: "THE HUMAN. GOOD." },
    { x: 17.5, y: 27, line: "HOME. THE BEST ONE." },
    { x: 62, y: 60, line: "SOMETHING DIED HERE. NICE." },
    { x: 88, y: 40, line: "SUN ON STONE. WARM." },
    { x: 132, y: 82, line: "THE POND. DUCKS, PROBABLY." },
    { x: 100, y: 90, line: "THE LONG FIELD. VERY BIG. NICE." },
    { x: 24, y: 70, line: "A HOLE. MINE. FROM BEFORE." },
    { x: 168, y: 20, line: "THE EDGE OF EVERYTHING. A HEDGE." },
    { x: 150, y: 40, line: "SOMEBODY ATE HERE. WITHOUT ME." },
    { x: 60, y: 112, line: "A BENCH. SOMEBODY SAT. HELLO." }
  ];
  var LANDMARKS = {
    bedSpot: { x: 16.4, y: 9.4 },
    bowlSpot: { x: 22.2, y: 19.4 },
    ballHome: { x: 58, y: 46 },
    houseDoor: { x: 17.5, y: 25.4 }
  };
  var BUTTERFLIES = { count: 26, x: 36, y: 8, dx: 22, dy: 16 };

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
  var isDoor = (tx, ty, list) => list.some(([dx, dy]) => dx === tx && dy === ty);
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
    for (const room of ROOMS) {
      for (let ty = room.y0; ty <= room.y1; ty++) {
        for (let tx = room.x0; tx <= room.x1; tx++) {
          const edge = tx === room.x0 || tx === room.x1 || ty === room.y0 || ty === room.y1;
          if (!edge) continue;
          if (isDoor(tx, ty, ROOM_DOORS)) continue;
          if (isDoor(tx, ty, HOUSE.door)) continue;
          setSolid(tx, ty, 1);
        }
      }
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
    for (const p of PILLOWS) {
      props.push({ x: p.x * TILE, y: p.y * TILE, kind: "pillow", variant: 0 });
    }
    for (let tx = GARDEN.x0; tx <= GARDEN.x1; tx += 1) {
      if (tx === GARDEN.door[0][0] || tx === GARDEN.door[1][0]) continue;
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
    const pillows = PILLOWS.map((p) => ({ x: p.x * TILE, y: p.y * TILE }));
    const ground = renderGround(solid, mulberry(20260828), pond, spots);
    return {
      solid,
      props,
      ground,
      spots,
      smells,
      pillows,
      rooms: ROOMS,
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
    const density = MAP_W * MAP_H / (104 * 78);
    const n = (base) => Math.round(base * density);
    rect(0, 0, WORLD_W, WORLD_H, P.grass1);
    for (let i = 0; i < n(520); i++) {
      const tone = rand();
      ell2(
        g,
        rand() * WORLD_W,
        rand() * WORLD_H,
        10 + rand() * 30,
        6 + rand() * 16,
        tone > 0.72 ? P.grass2 : tone > 0.44 ? P.grass1 : tone > 0.2 ? P.meadow : P.grass4
      );
    }
    for (let i = 0; i < n(300); i++) {
      ell2(g, rand() * WORLD_W, rand() * WORLD_H, 4 + rand() * 10, 3 + rand() * 6, P.grass2);
    }
    for (let i = 0; i < n(90); i++) {
      const x = rand() * WORLD_W;
      const y = rand() * WORLD_H;
      ell2(g, x, y, 6 + rand() * 16, 4 + rand() * 9, P.dirt);
      ell2(g, x - 2, y - 1, 4 + rand() * 8, 2 + rand() * 4, P.dirtDark);
    }
    for (let i = 0; i < n(6e3); i++) {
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
    const pathData = (radius, list) => {
      if (!m) return null;
      m.clearRect(0, 0, WORLD_W, WORLD_H);
      m.fillStyle = "#ffffff";
      for (const [a, b] of list) {
        const x0 = a[0] * TILE;
        const y0 = a[1] * TILE;
        const x1 = b[0] * TILE;
        const y1 = b[1] * TILE;
        const steps = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 3));
        for (let s = 0; s <= steps; s++) {
          const k = s / steps;
          m.beginPath();
          m.arc(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, radius, 0, Math.PI * 2);
          m.fill();
        }
      }
      return m.getImageData(0, 0, WORLD_W, WORLD_H).data;
    };
    const paintPath = (radius, list, base, fleck) => {
      const data = pathData(radius, list);
      if (!data || !m) return;
      const pathCv = document.createElement("canvas");
      pathCv.width = WORLD_W;
      pathCv.height = WORLD_H;
      const pc = pathCv.getContext("2d");
      if (!pc) return;
      pc.fillStyle = base;
      pc.fillRect(0, 0, WORLD_W, WORLD_H);
      pc.globalCompositeOperation = "destination-in";
      pc.drawImage(mask, 0, 0);
      g.drawImage(pathCv, 0, 0);
      for (let i = 0; i < n(9e3); i++) {
        const x = Math.floor(rand() * WORLD_W);
        const y = Math.floor(rand() * WORLD_H);
        const idx = (y * WORLD_W + x) * 4 + 3;
        if (data[idx] > 200) {
          g.fillStyle = rand() > 0.55 ? fleck : P.pathEdge;
          g.fillRect(x, y, 1 + Math.round(rand()), 1);
        } else if (data[idx] > 0) {
          g.fillStyle = P.grass3;
          g.fillRect(x, y, 1, 1);
        }
      }
    };
    paintPath(6, TRACKS, P.track, P.path2);
    paintPath(13, PATHS, P.path, P.path2);
    for (let i = 0; i < n(70); i++) {
      const x = Math.round(rand() * WORLD_W);
      const y = Math.round(rand() * WORLD_H);
      if (isSolidPixel(solid, x, y)) continue;
      ell2(g, x, y, 3 + rand() * 3, 2 + rand() * 2, P.stone);
      ell2(g, x - 1, y - 1, 2, 1, P.stone2);
    }
    for (let row = 0; row < 4; row++) {
      const y = (8.5 + row * 3) * TILE;
      const bx0 = (GARDEN.x0 + 2) * TILE;
      const bw = (GARDEN.x1 - GARDEN.x0 - 3) * TILE;
      rect(bx0, y, bw, 2 * TILE, P.soil);
      for (let fy = y + 3; fy < y + 2 * TILE - 1; fy += 5) rect(bx0, fy, bw, 1, P.soil2);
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
    const floorStyles = {
      wood: [P.floor, P.floor2, P.floorLine],
      oak: [P.floor3, P.floor2, P.floorLine],
      tile: [P.tileA, P.tileB, P.stone2],
      carpet: [P.carpet, P.carpet2, P.carpet2],
      dark: [P.floor2, P.floor3, P.floorLine]
    };
    for (const room of ROOMS) {
      const fx = (room.x0 + 1) * TILE;
      const fy = (room.y0 + 1) * TILE;
      const fw = (room.x1 - room.x0 - 1) * TILE;
      const fh = (room.y1 - room.y0 - 1) * TILE;
      const [base, alt, line] = floorStyles[room.floor];
      rect(fx, fy, fw, fh, base);
      if (room.floor === "tile") {
        for (let y = fy; y < fy + fh; y += TILE) {
          for (let x = fx; x < fx + fw; x += TILE) {
            if ((x / TILE + y / TILE) % 2 === 0) rect(x, y, TILE, TILE, alt);
          }
        }
      } else if (room.floor === "carpet") {
        for (let y = fy + 4; y < fy + fh; y += 12) rect(fx, y, fw, 1, line);
        for (let x = fx + 6; x < fx + fw; x += 14) rect(x, fy, 1, fh, line);
      } else {
        for (let y = fy; y < fy + fh; y += 9) {
          rect(fx, y, fw, 1, line);
          for (let x = fx + (y / 9 % 2 === 0 ? 0 : 26); x < fx + fw; x += 52) {
            rect(x, y, 1, 9, line);
          }
        }
      }
    }
    const rugColours = {
      blue: [P.rugBlue, P.rugBlueDark],
      red: [P.rugRed, P.rugRedDark],
      green: [P.rugGreen, P.rugGreenDark],
      plum: [P.rugPlum, P.rugPlumDark],
      sand: [P.rugSand, P.rugSandDark]
    };
    for (const room of ROOMS) {
      if (!room.rug) continue;
      const [base, dark] = rugColours[room.rug];
      const cx = (room.x0 + room.x1) / 2 * TILE;
      const cy = (room.y0 + room.y1) / 2 * TILE;
      const rw = Math.round((room.x1 - room.x0 - 1) * TILE * 0.58);
      const rh = Math.round((room.y1 - room.y0 - 1) * TILE * 0.52);
      const rx = Math.round(cx - rw / 2);
      const ry = Math.round(cy - rh / 2);
      rect(rx - 1, ry - 1, rw + 2, rh + 2, dark);
      rect(rx, ry, rw, rh, base);
      rect(rx + 3, ry + 3, rw - 6, 1, dark);
      rect(rx + 3, ry + rh - 4, rw - 6, 1, dark);
      rect(rx + 3, ry + 3, 1, rh - 6, dark);
      rect(rx + rw - 4, ry + 3, 1, rh - 6, dark);
    }
    rect(17 * TILE + 2, 23 * TILE + 4, 2 * TILE - 4, 8, P.path2);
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
    for (const room of ROOMS) {
      for (let ty = room.y0; ty <= room.y1; ty++) {
        for (let tx = room.x0; tx <= room.x1; tx++) {
          const edge = tx === room.x0 || tx === room.x1 || ty === room.y0 || ty === room.y1;
          if (!edge) continue;
          if (isDoor(tx, ty, ROOM_DOORS)) continue;
          if (isDoor(tx, ty, HOUSE.door)) continue;
          if (tx === HOUSE.x0 || tx === HOUSE.x1 || ty === HOUSE.y0 || ty === HOUSE.y1) continue;
          const x = tx * TILE;
          const y = ty * TILE;
          rect(x, y, TILE, TILE, P.wallShade);
          rect(x, y, TILE, 1, P.wall);
          rect(x, y + TILE - 2, TILE, 2, P.wall);
        }
      }
    }
    for (const [tx, ty] of ROOM_DOORS) {
      rect(tx * TILE, ty * TILE, TILE, TILE, P.floor2);
      rect(tx * TILE, ty * TILE + TILE - 3, TILE, 3, P.floorLine);
    }
    const doorTop = HOUSE.y1 * TILE - TILE;
    rect(17 * TILE, doorTop, 2 * TILE, TILE * 2, P.floor2);
    rect(17 * TILE, doorTop + TILE * 2 - 3, 2 * TILE, 3, P.wood);
    rect(17 * TILE, doorTop, 2, TILE * 2, P.woodDark);
    rect(19 * TILE - 2, doorTop, 2, TILE * 2, P.woodDark);
    rect(GARDEN.door[0][0] * TILE, GARDEN.y1 * TILE, 2 * TILE, TILE, P.path);
    for (let a = 0; a < 100; a++) {
      const ang = a / 100 * Math.PI * 2;
      ell2(g, pond.x + Math.cos(ang) * pond.rx, pond.y + Math.sin(ang) * pond.ry, 3, 2, P.waterShallow);
    }
    ell2(g, pond.x, pond.y, pond.rx - 2, pond.ry - 2, P.water);
    ell2(g, pond.x + 8, pond.y + 6, pond.rx - 24, pond.ry - 18, P.water2);
    for (let i = 0; i < 60; i++) {
      const ang = rand() * Math.PI * 2;
      const rr = 0.35 + rand() * 0.55;
      rect(pond.x + Math.cos(ang) * pond.rx * rr, pond.y + Math.sin(ang) * pond.ry * rr, 2, 1, P.waterFoam);
    }
    for (let i = 0; i < 22; i++) {
      const ang = rand() * Math.PI * 2;
      const x = pond.x + Math.cos(ang) * (pond.rx + 1);
      const y = pond.y + Math.sin(ang) * (pond.ry + 1);
      rect(x, y - 7, 1, 7, P.grassDark);
      rect(x - 1, y - 9, 3, 2, P.leaf2);
      rect(x - 2, y - 10, 1, 2, P.leaf1);
    }
    for (let i = 0; i < 420; i++) {
      const x = Math.floor(rand() * WORLD_W);
      const y = Math.floor(rand() * WORLD_H);
      if (isSolidPixel(solid, x, y)) continue;
      const c = rand();
      const col = c > 0.7 ? P.heart : c > 0.5 ? P.sparkle : c > 0.3 ? "#bda0d8" : "#f2b0c0";
      g.fillStyle = P.grassDark;
      g.fillRect(x, y, 1, 3);
      g.fillStyle = col;
      g.fillRect(x - 1, y - 2, 3, 2);
      g.fillRect(x, y - 3, 1, 1);
    }
    for (let i = 0; i < 90; i++) {
      const x = Math.floor(rand() * WORLD_W);
      const y = Math.floor(rand() * WORLD_H);
      if (isSolidPixel(solid, x, y)) continue;
      ell2(g, x, y, 4, 2.6, P.stoneDark);
      ell2(g, x - 1, y - 1, 2.6, 1.4, P.stone2);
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
      at: { x: 24.4, y: 11.4 },
      look: {
        shirt: "#4f6390",
        shirtDark: "#3f5074",
        skin: "#c4865e",
        hair: "#3a2f2a",
        build: "stocky",
        hairStyle: "parted",
        moustache: true
      },
      who: "oscar",
      beats: [
        {
          prompt: "LEAN ON HIM",
          ask: ["LEAN? LEAN?", "LEAN. JUST LEAN.", "I AM LEANING."],
          caption: ["LEANED. EXCELLENT.", "HE IS WARM. I AM LEANING.", "STILL LEANING."],
          line: [
            "Oi. Oi. Look at him. He knows.",
            "Arre, chalo. Sit. Sit.",
            "Shabash. Now let me sit.",
            "You are heavy, you know that?"
          ],
          pose: "sit",
          crouch: true,
          duration: 2,
          effect: "hearts",
          again: {
            prompt: "EXTRA LOVE",
            caption: ["EXTRA LOVE. WORTH IT.", "NOT MOVING. HE CAN CARRY ME."],
            line: ["Arre, bas, bas.", "Alright. Enough now. Enough."],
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
      at: { x: 17.6, y: 11.4 },
      look: {
        shirt: "#a45f78",
        shirtDark: "#8b4d63",
        skin: "#d9a179",
        hair: "#241a18",
        build: "slim",
        hairStyle: "long"
      },
      who: "both",
      cooldown: 24,
      beats: [
        {
          prompt: "CUDDLE",
          ask: ["CUDDLE? CUDDLE?", "CUDDLE. PLEASE."],
          theyStart: ["Who is this? Who is this little man?", "Arre, come here. Come."],
          caption: ["CUDDLE. YES.", "BEST PART OF THE DAY."],
          line: [
            "Come here. Come here. Yes. There.",
            "Look at your face. Look at it.",
            "My baby. My big baby."
          ],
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
      name: "Varun",
      at: { x: 16.6, y: 19.4 },
      look: {
        shirt: "#7b8794",
        shirtDark: "#65707b",
        skin: "#c98d67",
        hair: "#241c1a",
        glasses: true,
        build: "regular",
        hairStyle: "short"
      },
      who: "both",
      cooldown: 20,
      playsBall: true,
      wanders: true,
      beats: [
        {
          prompt: "ASK TO PLAY",
          ask: ["PLAY? PLAY? PLAY?", "BALL. BALL. BALL."],
          theyStart: ["Oi. Want to play?", "Come here. Get this."],
          caption: ["WRESTLE. YES.", "HE STARTED IT."],
          line: [
            "Go on then. Bet you do not get it.",
            "Ha. Again? Again.",
            "Shabash. Now give it back.",
            "Come on. Come on. Get it."
          ],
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
      at: { x: 25.2, y: 18.6 },
      look: {
        shirt: "#6d8a5f",
        shirtDark: "#57734c",
        skin: "#c98d67",
        hair: "#3a2b26",
        build: "round",
        saree: true,
        bun: true
      },
      who: "both",
      cooldown: 26,
      beats: [
        {
          prompt: "CUDDLE",
          ask: ["CUDDLE? CUDDLE?", "A LITTLE CUDDLE?"],
          theyStart: ["Come here. Come. Sit properly.", "Arre, come. Come to me."],
          caption: ["CUDDLE. GOOD.", "SHE PUT THE THING DOWN."],
          line: ["Look at him. Nothing on him.", "Bas, bas. Sit.", "Are you cold? You are cold."],
          pose: "sit",
          crouch: true,
          duration: 2.4,
          effect: "hearts",
          again: {
            prompt: "EXTRA LOVE",
            caption: ["EXTRA LOVE. OBVIOUSLY.", "ONE MORE. SHE SAID ONE MORE."],
            line: ["That is enough now. Enough.", "Haan, haan. Now go and run."],
            pose: "sit",
            duration: 2.4,
            effect: "hearts"
          }
        },
        {
          prompt: "ASK FOR FOOD",
          ask: ["FOOD? FOOD?", "I SMELL SOMETHING."],
          theyStart: ["Sit. Sit properly.", "Hungry? Come."],
          caption: ["IT WAS FOOD.", "FOOD. FOR ME."],
          line: [
            "Are you hungry? Eat. Eat.",
            "Haan, finish it. All of it.",
            "There. Now go and drink some water."
          ],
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
      hours: [10, 17],
      at: { x: 22.6, y: 19.4 },
      look: {
        shirt: "#8a5a6b",
        shirtDark: "#75495a",
        skin: "#b87f5c",
        hair: "#241a18",
        apron: "#e3dcc8",
        bun: true,
        build: "stocky"
      },
      who: "oscar",
      cooldown: 18,
      beats: [
        {
          prompt: "FOLLOW HER",
          ask: ["I AM HELPING.", "WITH YOU. I AM WITH YOU."],
          caption: ["STILL HELPING.", "I AM HELPING."],
          line: ["You again.", "Under my feet all morning.", "Out of the way. Arre.", "Do you have nothing to do?"],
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
          theyStart: ["Here. Quick.", "Oi. Come here."],
          caption: ["FOR ME. SPECIFICALLY.", "THAT WAS FOR ME."],
          line: ["Eat. Do not tell anyone.", "Quickly. Before someone sees.", "Bas. That is all. Go."],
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
      at: { x: 10.4, y: 18.4 },
      look: {
        shirt: "#b9b3a4",
        shirtDark: "#a09a8c",
        skin: "#bd8663",
        hair: "#d8d4cc",
        build: "slim",
        hairStyle: "bald",
        old: true,
        glasses: true,
        frown: true
      },
      who: "oscar",
      beats: [
        {
          prompt: "SAY HI",
          ask: ["NANU. NANU. NANU.", "NANU. I AM HERE."],
          caption: ["NANU IS HERE. BEST DAY.", "HE SAID MY NAME."],
          line: [
            "Arre. Move.",
            "Move. I said move.",
            "I am not getting up. You move.",
            "Haan, haan. Sit there then."
          ],
          pose: "sit",
          duration: 2,
          effect: "hearts"
        }
      ]
    },
    {
      // In the living room, in front of the television, with the remote. He
      // talks to the screen more than to the family, and Oscar is his footrest.
      id: "dadu",
      name: "Dadu",
      at: { x: 18.3, y: 19.6 },
      look: {
        shirt: "#7c6a4f",
        shirtDark: "#5f5140",
        skin: "#b98459",
        hair: "#c9c4bb",
        build: "stocky",
        hairStyle: "cap",
        old: true
      },
      who: "oscar",
      pose: "sit",
      beats: [
        {
          prompt: "SAY HI",
          ask: ["HI. HI."],
          caption: ["HE HAS NOT LOOKED AWAY FROM THE TELLY ONCE.", "I AM ON HIS FEET. HE HAS NOT NOTICED."],
          line: [
            "Arre, dekho. Dekho what they are doing now.",
            "Sit, sit. You are blocking the screen.",
            "Best seat in the house. Nobody knows it but me."
          ],
          pose: "sit",
          duration: 2
        }
      ]
    }
  ];
  var CALLER_ID = "human";
  var MEETING_SPOT = { x: 16.4, y: 10.6 };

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
      keys: "ARROWS OR WASD TO WANDER  -  SPACE TO ACT  -  M FOR THE MAP",
      keysShort: "WASD  -  SPACE  -  M FOR MAP",
      touch: "PAW"
    },
    /** The day's job, said once at the start and kept in the corner. */
    goal: {
      title: "TODAY",
      line: "SIX THINGS. ONE PILE. LIE DOWN.",
      lineShort: "SIX THINGS. ONE PILE.",
      progress: "OF SIX",
      ready: "THE PILE IS READY",
      atBed: "PILE ON THE BED"
    },
    map: {
      title: "THE NEIGHBOURHOOD",
      close: "CLOSE",
      key: "M",
      here: "YOU ARE HERE",
      found: "FOUND",
      missing: "STILL OUT THERE"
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
      paddle: "PADDLE",
      pillow: "PILLOW",
      pile: "PILE UP"
    },
    floaters: {
      something: "SOMETHING HERE",
      allSix: "SIX. ALL SIX.",
      nap: "ZZZ",
      drink: "SLURP",
      give: "GO ON THEN",
      splash: "SPLASH",
      pillow: "PILLOW. MINE.",
      pillow2: "NOT MOVING. EVER.",
      pile: "SIX THINGS. ONE PILE."
    },
    ending: {
      headline: "THAT WAS A GOOD DAY",
      line: "SIX LITTLE THINGS. ONE PILE. ONE GOOD BOY.",
      again: "WANDER AGAIN",
      pillows: "PILLOWS FLOOFED"
    }
  };

  // src/shared/map.ts
  function drawTightTitle(ctx, w, text, y, color, shadow) {
    const full = textWidth(text, 1);
    if (full <= w - 6) {
      drawText(ctx, text, Math.round((w - full) / 2), y, color, 1, shadow);
      return;
    }
    const pitch = 5;
    const tw = text.length * pitch - 1;
    let x = Math.round((w - tw) / 2);
    for (const ch of text.toUpperCase()) {
      drawText(ctx, ch, x, y, color, 1, shadow);
      x += pitch;
    }
  }
  function drawMap(ctx, w, h, u, data) {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = P.ink;
    ctx.fillRect(0, 0, w, h);
    const narrow = w < 170;
    const dot = Math.max(2, Math.round(w / 90));
    const pad = narrow ? 2 : 6;
    const stripH = 0;
    const titleH = 9;
    const legendH = 11;
    const gap = narrow ? 6 : 8;
    const underRows = narrow ? 2 : 1;
    const availW = w - pad * 2;
    const availH = h - titleH - stripH - underRows * 10 - gap * 2 - 16;
    const k = Math.min(availW / MAP_W, availH / MAP_H);
    const mw = Math.max(8, Math.round(MAP_W * k));
    const mh = Math.max(6, Math.round(MAP_H * k));
    const blockH = titleH + gap + mh + gap + underRows * 10;
    const ox = Math.round((w - mw) / 2);
    const blockTop = Math.round((h - blockH) / 2);
    const oy = blockTop + titleH + gap;
    const detailed = mw >= 120;
    drawTightTitle(ctx, w, data.title, blockTop, P.paper, "rgba(47,38,32,0.6)");
    ctx.fillStyle = P.paperEdge;
    ctx.fillRect(ox - 2, oy - 2, mw + 4, mh + 4);
    ctx.fillStyle = P.grass1;
    ctx.fillRect(ox, oy, mw, mh);
    const X = (tx) => Math.round(ox + tx * k);
    const Y = (ty) => Math.round(oy + ty * k);
    const box = (x0, y0, x1, y1, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(X(x0), Y(y0), Math.max(1, X(x1) - X(x0)), Math.max(1, Y(y1) - Y(y0)));
    };
    for (const t of TREES) {
      const r = Math.max(1, Math.round(k * 0.9));
      ctx.fillStyle = P.leaf2;
      ctx.fillRect(X(t[0] + 0.5) - r, Y(t[1] + 0.5) - r, r * 2 + 1, r * 2 + 1);
    }
    ctx.strokeStyle = P.path;
    ctx.lineWidth = Math.max(1, Math.round(k * 1.6));
    ctx.lineCap = "round";
    for (const seg of PATHS) {
      ctx.beginPath();
      seg.forEach((pt, i) => {
        if (i === 0) ctx.moveTo(X(pt[0]), Y(pt[1]));
        else ctx.lineTo(X(pt[0]), Y(pt[1]));
      });
      ctx.stroke();
    }
    ctx.lineWidth = 1;
    ctx.fillStyle = P.water;
    ctx.beginPath();
    ctx.ellipse(X(POND.tx), Y(POND.ty), Math.max(2, POND.rx * k), Math.max(1, POND.ry * k), 0, 0, Math.PI * 2);
    ctx.fill();
    box(GARDEN.x0, GARDEN.y0, GARDEN.x1 + 1, GARDEN.y1 + 1, P.leaf3);
    box(HOUSE.x0, HOUSE.y0, HOUSE.x1 + 1, HOUSE.y1 + 1, P.wall);
    if (detailed) {
      for (const room of ROOMS) box(room.x0, room.y0, room.x1, room.y1, P.floor2);
      for (const room of ROOMS) {
        ctx.fillStyle = P.wallShade;
        const x0 = X(room.x0);
        const y0 = Y(room.y0);
        const x1 = X(room.x1);
        const y1 = Y(room.y1);
        ctx.fillRect(x0, y0, Math.max(1, x1 - x0), 1);
        ctx.fillRect(x0, y1 - 1, Math.max(1, x1 - x0), 1);
        ctx.fillRect(x0, y0, 1, Math.max(1, y1 - y0));
        ctx.fillRect(x1 - 1, y0, 1, Math.max(1, y1 - y0));
      }
    } else {
      box(HOUSE.x0, HOUSE.y0, HOUSE.x1 + 1, HOUSE.y1 + 1, P.floor2);
      box(HOUSE.x0, HOUSE.y0, HOUSE.x1 + 1, HOUSE.y0 + 1, P.roof);
    }
    const markers = [];
    const mark = (px2, py, half) => {
      markers.push({ x: px2 - half - 1, y: py - half - 1, w: half * 2 + 3, h: half * 2 + 3 });
    };
    for (const sp of data.spots) mark(X(sp.x + MAP_W / 2), Y(sp.z + MAP_H / 2), dot + 1);
    for (const m of data.people) mark(X(m.x + MAP_W / 2), Y(m.z + MAP_H / 2), m.id === "human" ? dot + 2 : dot - 1);
    mark(X(data.player.x), Y(data.player.y), dot + 3);
    if (detailed) {
      const placed = [];
      const clash = (r) => placed.some((p) => r.x < p.x + p.w + 2 && r.x + r.w > p.x - 2 && r.y < p.y + p.h + 2 && r.y + r.h > p.y - 2) || markers.some((m) => r.x < m.x + m.w + 1 && r.x + r.w > m.x - 1 && r.y < m.y + m.h + 1 && r.y + r.h > m.y - 1);
      const name = (text, lx, ly, plate) => {
        const tw = textWidth(text, 1);
        const tries = [
          [0, 0],
          [0, 11],
          [0, -11],
          [0, 22],
          [0, -22],
          [-(tw + 6), 0],
          [6, 0],
          [-(tw + 6), 11],
          [6, 11],
          [-(tw + 6), -11],
          [6, -11]
        ];
        for (const [dx, dy] of tries) {
          const px2 = lx + dx;
          const py = ly + dy;
          if (px2 < ox + 2 || px2 + tw + 2 > ox + mw - 2) continue;
          if (py < oy + 2 || py + 9 > oy + mh - 2) continue;
          if (clash({ x: px2 - 2, y: py - 1, w: tw + 4, h: 9 })) continue;
          placed.push({ x: px2 - 2, y: py - 1, w: tw + 4, h: 9 });
          if (plate) {
            ctx.fillStyle = "rgba(47,38,32,0.6)";
            ctx.fillRect(px2 - 2, py - 1, tw + 4, 9);
            drawText(ctx, text, px2, py, P.paper, 1);
          } else {
            drawText(ctx, text, px2, py, P.paperEdge, 1, "rgba(47,38,32,0.75)");
          }
          return;
        }
      };
      name("HOUSE", X(HOUSE.x0), Y(HOUSE.y1 + 1) + 3, true);
      name("GARDEN", X(GARDEN.x1 + 1) + 2, Y(GARDEN.y0 + 2), true);
      name("POND", X(POND.tx - 3), Y(POND.ty - POND.ry) - 12, false);
    }
    for (const sp of data.spots) {
      const px2 = X(sp.x);
      const py = Y(sp.y);
      const s2 = dot + 1;
      ctx.fillStyle = P.panel;
      ctx.fillRect(px2 - s2, py - s2, s2 * 2 + 1, s2 * 2 + 1);
      if (sp.found) {
        ctx.fillStyle = P.sparkle;
        ctx.fillRect(px2 - s2 + 1, py - s2 + 1, s2 * 2 - 1, s2 * 2 - 1);
      } else {
        ctx.fillStyle = P.paper;
        ctx.fillRect(px2 - s2 + 1, py - s2 + 1, s2 * 2 - 1, s2 * 2 - 1);
        ctx.fillStyle = P.inkSoft;
        ctx.fillRect(px2, py, 1, 1);
      }
    }
    for (const m of data.people) {
      const ax = X(m.x);
      const ay = Y(m.y);
      const mine = false;
      const r = mine ? dot + 1 : Math.max(1, dot - 1);
      ctx.fillStyle = P.panel;
      ctx.fillRect(ax - r, ay - r, r * 2 + 1, r * 2 + 1);
      ctx.fillStyle = m.shirt;
      ctx.fillRect(ax - r + 1, ay - r + 1, r * 2 - 1, r * 2 - 1);
      if (mine) {
        ctx.fillStyle = P.paper;
        ctx.fillRect(ax - r - 2, ay - r - 2, r * 2 + 5, 2);
        ctx.fillRect(ax - r - 2, ay + r, r * 2 + 5, 2);
        ctx.fillRect(ax - r - 2, ay - r - 2, 2, r * 2 + 5);
        ctx.fillRect(ax + r, ay - r - 2, 2, r * 2 + 5);
      }
    }
    const oscarMark = (x, y, d) => {
      ctx.fillStyle = P.panel;
      ctx.fillRect(x - d, y - d, d * 2 + 1, d * 2 + 1);
      ctx.fillStyle = P.fur;
      ctx.fillRect(x - d + 1, y - d + 1, d * 2 - 1, d * 2 - 1);
      ctx.fillStyle = P.furDeep;
      ctx.fillRect(x - 1, y - 1, 3, 3);
      ctx.fillStyle = P.paper;
      ctx.fillRect(x - d - 1, y - d - 1, d * 2 + 3, 1);
      ctx.fillRect(x - d - 1, y + d + 1, d * 2 + 3, 1);
      ctx.fillRect(x - d - 1, y - d - 1, 1, d * 2 + 3);
      ctx.fillRect(x + d + 1, y - d - 1, 1, d * 2 + 3);
    };
    oscarMark(X(data.player.x), Y(data.player.y), dot + 3);
    const legend = data.here;
    const hint = data.touch ? data.close : data.key + " TO CLOSE";
    const ring = 7;
    const legendW = ring + 4 + textWidth(legend, 1);
    const hintW = textWidth(hint, 1);
    const rowY = oy + mh + 5;
    const drawLegend = (lx, ly) => {
      ctx.fillStyle = P.panel;
      ctx.fillRect(lx + 1, ly + 1, ring - 2, ring - 2);
      ctx.fillStyle = P.fur;
      ctx.fillRect(lx + 2, ly + 2, ring - 4, ring - 4);
      ctx.fillStyle = P.paper;
      ctx.fillRect(lx, ly, ring, 1);
      ctx.fillRect(lx, ly + ring - 1, ring, 1);
      ctx.fillRect(lx, ly, 1, ring);
      ctx.fillRect(lx + ring - 1, ly, 1, ring);
      drawText(ctx, legend, lx + ring + 5, ly, P.paperEdge, 1, "rgba(47,38,32,0.6)");
    };
    if (narrow) {
      drawLegend(Math.round((w - legendW) / 2), rowY);
      drawText(ctx, hint, Math.round((w - hintW) / 2), rowY + 11, P.paperEdge, 1, "rgba(47,38,32,0.6)");
    } else {
      drawLegend(ox, rowY);
      drawText(ctx, hint, ox + mw - hintW, rowY, P.paperEdge, 1, "rgba(47,38,32,0.6)");
    }
  }

  // src/shared/hud.ts
  var ROW_H = 9;
  var MAP_BTN_W = 18;
  var MAP_BTN_H = 16;
  function measureList(items, u, w) {
    const longest = items.reduce((m, id) => Math.max(m, textWidth(labelFor(id), 1)), 0) * u;
    const withIcons = 4 * u + 11 * u + 2 * u + longest + 6 * u;
    const icons = withIcons <= w * 0.62;
    const panelW = icons ? withIcons : 4 * u + longest + 8 * u;
    return { w: Math.round(panelW), h: 9 * u + items.length * ROW_H * u + 4 * u, icons };
  }
  function labelFor(id) {
    const f = FINDS.find((x) => x.id === id);
    return (f ? f.label : id).toUpperCase();
  }
  function hudLayout(w, u, list) {
    const narrow = w < 200 * u;
    const btnW = narrow ? 14 : MAP_BTN_W;
    const btnH = narrow ? 13 : MAP_BTN_H;
    const slots = { x: 6 * u, y: 6 * u, w: list.w, h: list.h };
    const map = { x: w - (btnW + 6) * u, y: 6 * u, w: btnW * u, h: btnH * u };
    const clock = narrow ? { x: 6 * u, y: slots.y + slots.h + 3 * u } : { x: 0, y: map.y + map.h + 4 * u };
    const goalY = narrow ? clock.y + 12 * u : slots.y + slots.h + 8 * u;
    return { slots, clock, map, goalY, narrow };
  }
  function wrapWords(text, maxW) {
    const words = text.toUpperCase().split(" ");
    const rows = [];
    let row = "";
    for (const w of words) {
      const next = row ? row + " " + w : w;
      if (textWidth(next, 1) > maxW && row) {
        rows.push(row);
        row = w;
      } else {
        row = next;
      }
    }
    if (row) rows.push(row);
    return rows;
  }
  function drawChecklist(ctx, at, state, u) {
    const icons = measureList(state.items, u, at.w + 12 * u).icons;
    const n = state.items.filter((id) => state.found[id]).length;
    ctx.fillStyle = "rgba(47,38,32,0.74)";
    ctx.fillRect(at.x - u, at.y - u, at.w + 2 * u, at.h + 2 * u);
    const head = TEXT.goal.title;
    const count = n + "/" + state.items.length;
    ctx.save();
    ctx.translate(at.x + 4 * u, at.y + 2 * u);
    ctx.scale(u, u);
    drawText(ctx, head, 0, 0, P.paperEdge, 1);
    drawText(ctx, count, at.w / u - 4 - textWidth(count, 1) - 4, 0, n === state.items.length ? P.sparkle : P.paper, 1);
    ctx.restore();
    ctx.fillStyle = "rgba(251,241,220,0.22)";
    ctx.fillRect(at.x + 3 * u, at.y + 11 * u, at.w - 6 * u, u);
    for (let i = 0; i < state.items.length; i++) {
      const id = state.items[i];
      const label = labelFor(id);
      const has = !!state.found[id];
      const rowY = at.y + (13 + i * ROW_H) * u;
      let x = at.x + 4 * u;
      if (icons) {
        ctx.save();
        ctx.translate(x + 5 * u, rowY + 3 * u);
        ctx.scale(u, u);
        ctx.globalAlpha = has ? 1 : 0.3;
        drawItemIcon(ctx, id, 0, 0);
        ctx.globalAlpha = 1;
        ctx.restore();
        x += 12 * u;
      }
      ctx.save();
      ctx.translate(x, rowY);
      ctx.scale(u, u);
      drawText(ctx, label, 0, 0, has ? "rgba(251,241,220,0.45)" : P.paper, 1);
      if (has) {
        ctx.fillStyle = "rgba(251,241,220,0.45)";
        ctx.fillRect(-1, 3, textWidth(label, 1) + 1, 1);
      }
      ctx.restore();
      if (has) {
        const tx = at.x + at.w - 7 * u;
        const ty = rowY + 1 * u;
        ctx.fillStyle = P.leaf3;
        ctx.fillRect(tx, ty + 2 * u, u, u);
        ctx.fillRect(tx + u, ty + 3 * u, u, u);
        ctx.fillRect(tx + 2 * u, ty + 2 * u, u, u);
        ctx.fillRect(tx + 3 * u, ty + u, u, u);
        ctx.fillRect(tx + 4 * u, ty, u, u);
      }
    }
  }
  function drawClock(ctx, w, at, state, u) {
    const tw = textWidth(state.clock, 1) * u;
    const x = at.narrow ? at.clock.x : w - tw - 7 * u;
    const y = at.clock.y;
    ctx.fillStyle = "rgba(47,38,32,0.5)";
    ctx.fillRect(x - 3 * u, y - u, tw + 6 * u, 11 * u);
    ctx.save();
    ctx.translate(Math.round(x), y + u);
    ctx.scale(u, u);
    drawText(ctx, state.clock, 0, 0, P.paper, 1, "rgba(24,17,12,0.5)");
    ctx.restore();
  }
  function drawMapButton(ctx, at, u) {
    const b = at.map;
    const k = b.w / MAP_BTN_W;
    ctx.fillStyle = "rgba(47,38,32,0.55)";
    ctx.fillRect(b.x - k, b.y - k, b.w + 2 * k, b.h + 2 * k);
    ctx.fillStyle = P.paper;
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = P.grass3;
    ctx.fillRect(b.x + 2 * k, b.y + 2 * k, b.w - 4 * k, b.h - 4 * k);
    ctx.fillStyle = P.water;
    ctx.fillRect(b.x + 9 * k, b.y + 8 * k, 6 * k, 4 * k);
    ctx.fillStyle = P.path;
    ctx.fillRect(b.x + 3 * k, b.y + 9 * k, 12 * k, k);
    ctx.fillStyle = P.wallShade;
    ctx.fillRect(b.x + 8 * k, b.y + 2 * k, k, b.h - 4 * k);
    return b;
  }
  function drawPlate(ctx, w, bottom, plate, u, tight = false) {
    const side2 = (tight ? 2 : 4) * u;
    const padX = (tight ? 4 : 6) * u;
    const padY = (tight ? 3 : 4) * u;
    const lineH = (tight ? 8 : 9) * u;
    const boxW = w - side2 * 2;
    const shownChars = plate.shown === void 0 ? plate.text.length : Math.max(0, Math.floor(plate.shown));
    const rows = wrapWords(plate.text.slice(0, shownChars), (boxW - padX * 2) / u);
    const lines = Math.max(1, rows.length);
    const boxH = padY * 2 + lines * lineH + 6 * u;
    const bx = side2;
    const by = bottom - boxH;
    const shown = shownChars;
    ctx.globalAlpha = plate.alpha === void 0 ? 1 : Math.max(0, Math.min(1, plate.alpha));
    const b = 2 * u;
    ctx.fillStyle = P.panel;
    ctx.fillRect(bx - b, by - b, boxW + b * 2, boxH + b * 2);
    ctx.fillStyle = P.paper;
    ctx.fillRect(bx, by, boxW, boxH);
    ctx.fillStyle = P.panel;
    ctx.fillRect(bx + b, by + b, boxW - b * 2, u);
    ctx.fillRect(bx + b, by + boxH - b - u, boxW - b * 2, u);
    const tabW = textWidth(plate.who, 1) * u + 8 * u;
    const tabH = 11 * u;
    const tabX = bx + 4 * u;
    const tabY = by - tabH + b;
    ctx.fillStyle = P.panel;
    ctx.fillRect(tabX - b, tabY - b, tabW + b * 2, tabH + b * 2);
    ctx.save();
    ctx.translate(tabX + 4 * u, tabY + 2 * u);
    ctx.scale(u, u);
    drawText(ctx, plate.who, 0, 0, P.paper, 1);
    ctx.restore();
    let left = shown;
    rows.forEach((row, i) => {
      if (left <= 0) return;
      const piece = row.slice(0, left);
      left -= row.length + 1;
      ctx.save();
      ctx.translate(bx + padX, by + padY + i * lineH);
      ctx.scale(u, u);
      drawText(ctx, piece, 0, 0, P.ink, 1);
      ctx.restore();
    });
    if (plate.arrow && Math.floor(performance.now() / 250) % 2 === 0) {
      const ax = bx + boxW - 8 * u;
      const ay = by + boxH - 5 * u;
      ctx.fillStyle = P.panel;
      for (let i = 0; i < 4; i++) {
        ctx.fillRect(ax + i * u, ay + i * u, (7 - i * 2) * u, u);
      }
    }
    ctx.globalAlpha = 1;
    return boxH + tabH - b;
  }

  // src/shared/typewriter.ts
  var CHARS_PER_SECOND = 36;
  function newTyping(text) {
    return { text, shown: 0, done: text.length === 0 };
  }
  function tickTyping(t, dt) {
    if (t.done) return;
    t.shown = Math.min(t.text.length, t.shown + dt * CHARS_PER_SECOND);
    if (t.shown >= t.text.length) {
      t.shown = t.text.length;
      t.done = true;
    }
  }
  function finishTyping(t) {
    t.shown = t.text.length;
    t.done = true;
  }

  // src/shared/beats.ts
  function pickOne(v) {
    if (!v) return void 0;
    return Array.isArray(v) ? v[Math.floor(Math.random() * v.length)] : v;
  }
  function canStart(def, beat, by) {
    const who = beat.who || def.who;
    return who === "both" || who === by;
  }
  function pickBeat(def, s, by) {
    for (let i = 0; i < def.beats.length; i++) {
      const b = def.beats[(s.beatIndex + i) % def.beats.length];
      if (canStart(def, b, by)) return b;
    }
    return null;
  }
  function castPrompt(def, s) {
    if (s.busy > 0) return null;
    if (s.armed && s.armed.again) return s.armed.again.prompt;
    const beat = pickBeat(def, s, "oscar");
    return beat ? beat.prompt : null;
  }
  function beginBeat(def, s, by, first) {
    const events = [];
    if (by === "oscar" && first && s.armed && s.armed.again) {
      const parent = s.armed;
      const again = s.armed.again;
      s.armed = null;
      s.armedAgain = 0;
      s.busy = again.duration;
      events.push({ at: 0, kind: "oscar-pose", pose: again.pose, duration: again.duration });
      if (again.effect) events.push({ at: 0, kind: "effect", effect: again.effect });
      const cap = pickOne(again.caption);
      if (cap) events.push({ at: 430, kind: "oscar-caption", text: cap });
      const line2 = pickOne(again.line);
      if (line2) events.push({ at: 120, kind: "their-line", who: def.name.toUpperCase(), text: line2 });
      events.push({ at: Math.round(again.duration * 1e3) + 500, kind: "done" });
      s.beatIndex = (s.beatIndex + 1) % def.beats.length;
      return { beat: parent, events };
    }
    const beat = pickBeat(def, s, by);
    if (!beat) return { beat: null, events };
    s.armed = null;
    s.armedAgain = 0;
    s.busy = beat.duration;
    const theyStart = pickOne(beat.theyStart);
    const ask = pickOne(beat.ask);
    if (by === "them" && theyStart) {
      events.push({ at: 0, kind: "they-say", who: def.name.toUpperCase(), text: theyStart });
    }
    if (by === "oscar" && ask) {
      events.push({ at: 0, kind: "oscar-ask", text: ask });
    }
    const delay = by === "oscar" && ask ? 400 : 120;
    if (by === "oscar") {
      events.push({ at: delay, kind: "oscar-pose", pose: beat.pose, duration: beat.duration });
    }
    if (beat.effect) events.push({ at: delay, kind: "effect", effect: beat.effect });
    const line = pickOne(beat.line);
    if (line) events.push({ at: delay, kind: "their-line", who: def.name.toUpperCase(), text: line });
    const caption = pickOne(beat.caption);
    if (caption) events.push({ at: delay + 430, kind: "oscar-caption", text: caption });
    events.push({ at: Math.round(beat.duration * 1e3) + 500, kind: "finish", beat });
    return { beat, events };
  }
  function finishBeat(def, s, beat) {
    const at = def.beats.indexOf(beat);
    if (at >= 0) s.beatIndex = (at + 1) % def.beats.length;
    if (beat.again) {
      s.armed = beat;
      s.armedAgain = Number.POSITIVE_INFINITY;
    }
  }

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
    let wvw = 160;
    let wvh = 100;
    let uiDiv = 3;
    let dpr = 1;
    let mode = "title";
    let t = 0;
    let last = 0;
    let raf = 0;
    let fade = 0;
    const oscar = {
      x: 17.5 * TILE,
      y: 26.5 * TILE,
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
    const lineQueue = [];
    const butterflies = [];
    for (let i = 0; i < BUTTERFLIES.count; i++) {
      const bx = (BUTTERFLIES.x + i % 4 * BUTTERFLIES.dx) * TILE;
      const by = (BUTTERFLIES.y + Math.floor(i / 4) * BUTTERFLIES.dy) * TILE;
      butterflies.push({ x: bx, y: by, t: i * 1.7, hue: i % 3, hx: bx, hy: by, vx: 0, vy: 0 });
    }
    const cam = { x: 0, y: 0 };
    let golden = false;
    let floofed = 0;
    let mapOpen = false;
    let walkTo = null;
    let goalSaid = false;
    const agendaDone = /* @__PURE__ */ new Set();
    const GOAL_BAND_Y = 26;
    const CAPTION_TOP = 42;
    let flash = 0;
    let hintT = 0;
    const MINUTES_PER_SECOND = 2;
    let dayMinutes = 8 * 60;
    let movedOnce = false;
    let actedOnce = false;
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
      cssH = Math.max(180, Math.round(rect.height));
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const shortSide = Math.min(cssW, cssH);
      scale = shortSide < 560 ? 4 : shortSide < 800 ? 5 : 6;
      uiDiv = shortSide < 560 ? 2 : 3;
      viewW = Math.ceil(cssW / uiDiv);
      viewH = Math.ceil(cssH / uiDiv);
      wvw = Math.ceil(cssW / scale);
      wvh = Math.ceil(cssH / scale);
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
    function around(def) {
      if (!def.hours) return true;
      const h = dayMinutes / 60;
      return h >= def.hours[0] && h < def.hours[1];
    }
    function clockText() {
      const m = Math.floor(dayMinutes) % 1440;
      const h24 = Math.floor(m / 60);
      const mm = m % 60;
      const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
      return h12 + ":" + (mm < 10 ? "0" : "") + mm + (h24 < 12 ? " AM" : " PM");
    }
    function currentPrompt() {
      if (mode !== "play" || oscar.poseT > 0) return null;
      if (floaters.length > 0) return null;
      for (let i = 0; i < world.spots.length; i++) {
        const s = world.spots[i];
        if (found[s.item]) continue;
        if (near(s.x, s.y, 22)) {
          return sniffed[i] ? { label: TEXT.prompts.dig, kind: "dig:" + i } : { label: TEXT.prompts.sniff, kind: "sniff:" + i };
        }
      }
      if (golden && near(world.bedSpot.x, world.bedSpot.y, 26)) {
        return { label: TEXT.prompts.pile, kind: "pile" };
      }
      for (let i = 0; i < world.pillows.length; i++) {
        const pl = world.pillows[i];
        if (near(pl.x, pl.y, 20)) return { label: TEXT.prompts.pillow, kind: "pillow:" + i };
      }
      if (near(world.bedSpot.x, world.bedSpot.y, 26)) return { label: TEXT.prompts.nap, kind: "nap" };
      if (near(world.bowlSpot.x, world.bowlSpot.y, 22)) return { label: TEXT.prompts.drink, kind: "drink" };
      for (const a of actors) {
        if (!around(a.def)) continue;
        if (a.def.playsBall && oscar.carry && a.busy <= 0 && near(a.x, a.y, 30)) {
          return { label: TEXT.prompts.give, kind: "throw:" + a.def.id };
        }
        if (near(a.x, a.y, 28)) {
          const label = castPrompt2(a);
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
    function dwellFor(text) {
      return Math.max(1.2, Math.min(4, 0.6 + text.length * 0.048));
    }
    function emit(line) {
      const f = { ...line, life: dwellFor(line.text), typing: newTyping(line.text) };
      if (floaters.length === 0) {
        floaters.push(f);
        return;
      }
      lineQueue.push(f);
    }
    function pick(v) {
      if (!v) return void 0;
      return Array.isArray(v) ? v[Math.floor(Math.random() * v.length)] : v;
    }
    function say(text, x, y, color, life = 1.8, who = "OSCAR", think = true) {
      emit({ x, y, text, color, who, think });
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
      say(TEXT.floaters.give, a.x, a.y - 34, P.paper, 1.3, a.def.name.toUpperCase(), false);
      oscar.happy = 2;
    }
    function castPrompt2(a) {
      return castPrompt(a.def, a);
    }
    function startCast(a, by) {
      if (a.busy > 0) return;
      const { beat, events } = beginBeat(a.def, a, by, true);
      if (!beat) return;
      if (beat.crouch) a.crouchT = beat.duration;
      if (beat.theyWalk) {
        a.tx = a.x + beat.theyWalk.dx * TILE;
        a.ty = a.y + beat.theyWalk.dy * TILE;
      }
      const ox = oscar.x;
      const oy = oscar.y;
      const lines = [];
      let finish = null;
      for (const ev of events) {
        switch (ev.kind) {
          case "they-say":
          case "their-line":
            lines.push({ who: ev.who, text: ev.text, think: false });
            break;
          case "oscar-ask":
            lines.push({ who: "OSCAR", text: ev.text, think: false });
            break;
          case "oscar-caption":
            lines.push({ who: "OSCAR", text: ev.text, think: true });
            break;
          case "oscar-pose":
            applyBeatEvent(a, ev, ox, oy, beat);
            break;
          case "effect":
            applyBeatEvent(a, ev, ox, oy, beat);
            break;
          case "finish":
            finish = () => {
              applyBeatEvent(a, ev, ox, oy, beat);
            };
            break;
          default:
            break;
        }
      }
      lines.forEach((l, i) => {
        const last2 = i === lines.length - 1;
        emit({
          x: l.who === "OSCAR" ? ox : a.x,
          y: l.who === "OSCAR" ? oy - 30 : a.y - 40,
          text: l.text,
          color: P.paper,
          who: l.who,
          think: l.think,
          then: last2 && finish ? finish : void 0
        });
      });
      if (lines.length === 0 && finish) finish();
    }
    function applyBeatEvent(a, ev, ox, oy, beat) {
      switch (ev.kind) {
        case "they-say":
          say(ev.text, a.x, a.y - 40, P.paper, 1.1, ev.who, false);
          break;
        case "oscar-ask":
          say(ev.text, oscar.x, oscar.y - 30, P.paper, 1, "OSCAR", false);
          break;
        case "their-line":
          say(ev.text, a.x, a.y - 40, P.paper, 1.2, ev.who, false);
          break;
        case "oscar-caption":
          say(ev.text, ox, oy - 30, P.paper, 1.8, "OSCAR", true);
          break;
        case "oscar-pose":
          startPose(ev.pose, ev.duration);
          oscar.happy = Math.max(oscar.happy, ev.duration);
          break;
        case "effect":
          castEffect(ev.effect);
          break;
        case "finish":
          finishBeat(a.def, a, ev.beat);
          if (beat.theyWalk) {
            a.tx = a.def.at.x * TILE;
            a.ty = a.def.at.y * TILE;
          }
          break;
        default:
          break;
      }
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
    function doAction(p) {
      if (p.kind.startsWith("sniff:")) {
        const i = Number(p.kind.slice(6));
        sniffed[i] = true;
        startPose("sniff", 0.7);
        const s = world.spots[i];
        addParticles(s.x, s.y - 2, 10, [P.sparkle, P.sparkle2], 12, 6, -4);
        emit({ x: s.x, y: s.y - 16, text: TEXT.floaters.something, life: 1.4, color: P.paper, who: "OSCAR", think: true });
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
          emit({ x: s.x, y: s.y - 22, text: CAPTIONS[s.item], life: 2.2, color: P.paper, who: "OSCAR", think: true });
          oscar.happy = 2.5;
          if (foundCount() === ITEM_IDS.length && !golden) {
            golden = true;
            emit({ x: oscar.x, y: oscar.y - 40, text: TEXT.floaters.allSix, life: 3, color: P.sparkle, who: "OSCAR", think: true });
            emit({
              x: oscar.x,
              y: oscar.y - 30,
              text: TEXT.goal.ready,
              life: 3,
              color: P.sparkle,
              who: "OSCAR",
              think: true
            });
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
        emit({ x: oscar.x, y: oscar.y - 34, text: p.kind.slice(6), life: 1.8, color: P.paper, who: "OSCAR", think: true });
        addParticles(oscar.x, oscar.y - 8, 6, [P.sparkle2, P.paper], 10, 8, -3);
        return;
      }
      if (p.kind === "nap") {
        startPose("nap", 5.5);
        emit({ x: oscar.x, y: oscar.y - 30, text: TEXT.floaters.nap, life: 2, color: P.paper, who: "OSCAR", think: true });
        return;
      }
      if (p.kind === "drink") {
        startPose("sniff", 1.2);
        addParticles(world.bowlSpot.x, world.bowlSpot.y - 6, 8, [P.waterShallow, P.waterFoam], 10, 10, 30);
        emit({ x: oscar.x, y: oscar.y - 30, text: TEXT.floaters.drink, life: 1.2, color: P.paper, who: "OSCAR", think: true });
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
        emit({ x: oscar.x, y: oscar.y - 30, text: TEXT.floaters.splash, life: 1.2, color: P.paper, who: "OSCAR", think: true });
        return;
      }
      if (p.kind.startsWith("pillow:")) {
        const i = Number(p.kind.slice(7));
        const pl = world.pillows[i];
        startPose("nap", 3.6);
        oscar.happy = 4;
        floofed += 1;
        addParticles(pl.x, pl.y - 6, 26, [P.paper, P.paperEdge, P.sparkle2], 30, 34, -4);
        emit({
          x: pl.x,
          y: pl.y - 20,
          text: TEXT.floaters.pillow,
          life: 1.8,
          color: P.paper,
          who: "OSCAR",
          think: true
        });
        window.setTimeout(() => {
          if (mode === "play") {
            emit({
              x: pl.x,
              y: pl.y - 20,
              text: TEXT.floaters.pillow2,
              life: 1.8,
              color: P.paper,
              who: "OSCAR",
              think: true
            });
          }
        }, 950);
        return;
      }
      if (p.kind === "pile") {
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
          movedOnce = true;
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
        cam.x += (clampCam(oscar.x - wvw / 2, WORLD_W - wvw) - cam.x) * Math.min(1, dt * 4);
        cam.y += (clampCam(oscar.y - wvh / 2, WORLD_H - wvh) - cam.y) * Math.min(1, dt * 4);
        updateParticles(dt);
        return;
      }
      if (mode === "endcard") {
        updateParticles(dt);
        return;
      }
      if (fade > 0) fade = Math.max(0, fade - dt * 2.2);
      dayMinutes = (dayMinutes + dt * MINUTES_PER_SECOND) % 1440;
      if (mapOpen) {
        updateParticles(dt);
        return;
      }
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
      let mag = Math.hypot(mx, my);
      if (mag > 1) {
        mx /= mag;
        my /= mag;
      }
      if (mag > 0.1 && walkTo) walkTo = null;
      if (walkTo && mag <= 0.1) {
        const dx = walkTo.x - oscar.x;
        const dy = walkTo.y - oscar.y;
        const d = Math.hypot(dx, dy);
        if (d < 6) {
          walkTo = null;
        } else {
          mx = dx / d;
          my = dy / d;
          mag = 1;
        }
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
        movedOnce = true;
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
      if (actionQueued && floaters.length > 0) {
        const f = floaters[0];
        actionQueued = false;
        if (!f.typing.done) {
          finishTyping(f.typing);
        } else {
          const closed = floaters.shift();
          const next = lineQueue.shift();
          if (next) floaters.push(next);
          if (closed && closed.then) closed.then();
        }
      } else if (actionQueued) {
        const p = currentPrompt();
        if (p) {
          actionQueued = false;
          actedOnce = true;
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
        if (a.busy <= 0 && a.cool <= 0 && pickBeat(a.def, a, "them") && oscar.poseT <= 0 && oscar.pose === "idle" && !oscar.carry && Math.hypot(a.x - oscar.x, a.y - oscar.y) < 34) {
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
      const tx = clampCam(oscar.x - wvw / 2, WORLD_W - wvw);
      const ty = clampCam(oscar.y - wvh / 2, WORLD_H - wvh);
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
      for (const f of floaters) tickTyping(f.typing, dt);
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
        ctx.save();
        ctx.translate(-camX, -camY);
        ctx.drawImage(world.ground, camX, camY, wvw, wvh, camX, camY, wvw, wvh);
        ctx.restore();
        beginUi();
        drawTitle();
        return;
      }
      ctx.save();
      ctx.translate(-camX, -camY);
      ctx.drawImage(world.ground, camX, camY, wvw, wvh, camX, camY, wvw, wvh);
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
            else if (prop.kind === "sofa") drawSofa(ctx);
            else if (prop.kind === "table") drawTable(ctx);
            else if (prop.kind === "counter") drawCounter(ctx);
            else if (prop.kind === "fridge") drawFridge(ctx);
            else if (prop.kind === "cot") drawCot(ctx);
            else if (prop.kind === "wardrobe") drawWardrobe(ctx);
            else if (prop.kind === "basket") drawBasket(ctx);
            else if (prop.kind === "pillow") drawPillow(ctx, Math.round(prop.x / 97) % 3);
            else if (prop.kind === "chair") drawChair(ctx);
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
        if (!around(a.def)) continue;
        list.push({
          y: a.y,
          draw: () => {
            ctx.save();
            ctx.translate(Math.round(a.x), Math.round(a.y));
            const basePose = a.def.pose === "sit" ? "sit" : "idle";
            drawHuman(ctx, a.dir, a.frame, a.pose === "idle" ? basePose : a.pose, a.def.look);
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
        ctx.fillRect(0, 0, wvw, wvh);
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = "rgba(255,196,128,0.10)";
        ctx.fillRect(0, 0, wvw, wvh);
      }
      if (flash > 0) {
        ctx.fillStyle = "rgba(255,252,240," + Math.min(0.85, flash * 2).toFixed(2) + ")";
        ctx.fillRect(0, 0, wvw, wvh);
      }
      {
        const hour = dayMinutes / 60;
        let tint = "";
        let alpha = 0;
        if (hour < 7) {
          tint = "#3d4a72";
          alpha = 0.34;
        } else if (hour < 9) {
          tint = "#ffcf9a";
          alpha = 0.26 * (1 - (hour - 7) / 2) + 0.1;
        } else if (hour < 16) {
          tint = "#fff2d0";
          alpha = 0.06;
        } else if (hour < 19) {
          tint = "#ffb877";
          alpha = 0.1 + (hour - 16) / 3 * 0.2;
        } else if (hour < 20.5) {
          tint = "#c98a6a";
          alpha = 0.26;
        } else {
          tint = "#3d4a72";
          alpha = 0.34;
        }
        ctx.globalCompositeOperation = "multiply";
        ctx.globalAlpha = alpha;
        ctx.fillStyle = tint;
        ctx.fillRect(0, 0, wvw, wvh);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";
      }
      if (mode === "play" || mode === "ending") {
        const vig = ctx.createRadialGradient(
          wvw / 2,
          wvh / 2,
          Math.min(wvw, wvh) * 0.32,
          wvw / 2,
          wvh / 2,
          Math.max(wvw, wvh) * 0.72
        );
        vig.addColorStop(0, "rgba(30,22,16,0)");
        vig.addColorStop(1, "rgba(30,22,16,0.34)");
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, wvw, wvh);
      }
      beginUi();
      if (mode !== "endcard") drawHud();
      if (floaters.length > 0 && mode !== "endcard") {
        const f = floaters[0];
        drawPlate(ctx, viewW, viewH - 4, {
          who: f.who,
          text: f.text,
          think: f.think,
          shown: f.typing.shown,
          arrow: f.typing.done
        }, 1, viewW < 200);
      }
      if (fade > 0) {
        ctx.fillStyle = "rgba(24,17,12," + (fade * 0.85).toFixed(2) + ")";
        ctx.fillRect(0, 0, viewW, viewH);
      }
      if (mode === "endcard") {
        drawEndCard();
      }
      if (walkTo && mode === "play") {
        const k2 = scale / uiDiv;
        const sx = Math.round((walkTo.x - cam.x) * k2);
        const sy = Math.round((walkTo.y - cam.y) * k2);
        ctx.strokeStyle = P.paper;
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.ellipse(sx, sy, 6, 3, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      if (mapOpen && mode === "play") drawMap2();
    }
    function beginUi() {
      ctx.setTransform(uiDiv * dpr, 0, 0, uiDiv * dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
    }
    function drawHud() {
      const state = {
        items: ITEM_IDS,
        found,
        clock: clockText()
      };
      const list = measureList(ITEM_IDS, 1, viewW);
      const at = hudLayout(viewW, 1, list);
      drawChecklist(ctx, at.slots, state, 1);
      mapButton = drawMapButton(ctx, at, 1);
      drawClock(ctx, viewW, at, state, 1);
      const p = currentPrompt();
      if (p) {
        const label = p.label;
        const key = isTouch() ? TEXT.hint.touch : "SPACE";
        const w2 = Math.max(textWidth(label, 1), textWidth(key, 1)) + 10;
        const k = scale / uiDiv;
        const bx = Math.round(Math.min(viewW - w2 - 4, Math.max(4, (oscar.x - cam.x) * k - w2 / 2)));
        const lift = p.kind.startsWith("cast:") || p.kind.startsWith("throw:") ? 68 : 54;
        const oy = Math.round((oscar.y - cam.y) * k);
        const by = floaters.length > 0 ? Math.round(Math.min(viewH - 42, oy + 4)) : Math.round(Math.max(28, oy - lift));
        ctx.fillStyle = "rgba(47,38,32,0.8)";
        ctx.fillRect(bx - 1, by - 1, w2 + 2, 21);
        ctx.fillStyle = P.paper;
        ctx.fillRect(bx, by, w2, 19);
        drawTextCentered(ctx, label, bx + w2 / 2, by + 2, P.ink, 1);
        drawTextCentered(ctx, key, bx + w2 / 2, by + 11, P.inkSoft, 1);
      }
      if (isTouch()) drawTouchControls();
      else if (mode === "play" && hintT < 30 && !(movedOnce && actedOnce)) {
        const room = viewW - 40;
        const hint = textWidth(TEXT.hint.keys, 1) <= room ? TEXT.hint.keys : TEXT.hint.keysShort;
        drawFitted(hint, viewW / 2, viewH - 20, P.paper, 1, "rgba(47,38,32,0.65)");
      }
    }
    function wrapLine(text, maxW) {
      if (textWidth(text, 1) <= maxW) return [text];
      const words = text.split(" ");
      const lines = [];
      let cur = "";
      for (const word of words) {
        const next = cur ? cur + " " + word : word;
        if (cur && textWidth(next, 1) > maxW) {
          lines.push(cur);
          cur = word;
        } else {
          cur = next;
        }
      }
      if (cur) lines.push(cur);
      return lines.slice(0, 3);
    }
    function drawFitted(text, cx, y, color, maxScale = 1, shadow, fitW) {
      const maxW = fitW !== void 0 ? fitW : viewW - 16;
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
    function drawMap2() {
      drawMap(ctx, viewW, viewH, 1, {
        spots: world.spots.map((sp) => ({ x: sp.x / TILE, y: sp.y / TILE, found: !!found[sp.item] })),
        people: actors.filter((a) => {
          const hrs = a.def.hours;
          return !hrs || dayMinutes / 60 >= hrs[0] && dayMinutes / 60 < hrs[1];
        }).map((a) => ({ x: a.x / TILE, y: a.y / TILE, shirt: a.def.look.shirt, mine: a.def.id === "human" })),
        player: { x: oscar.x / TILE, y: oscar.y / TILE },
        items: ITEM_IDS,
        found,
        touch: isTouch(),
        title: TEXT.map.title,
        here: TEXT.map.here,
        close: TEXT.map.close,
        key: TEXT.map.key
      });
    }
    function drawTitle() {
      const w2 = viewW;
      const h = viewH;
      const wash = ctx.createLinearGradient(0, 0, 0, h);
      wash.addColorStop(0, "rgba(47,38,32,0.42)");
      wash.addColorStop(0.45, "rgba(47,38,32,0.58)");
      wash.addColorStop(1, "rgba(47,38,32,0.72)");
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, w2, h);
      const goalText = TEXT.goal.line;
      const goalTwo = textWidth(goalText, 1) > w2 - 16;
      const goalTop = h - 6 - (goalTwo ? 17 : 7);
      const startTop = goalTop - 11;
      const pw = Math.min(w2 - 36, 116);
      const ph = Math.round(Math.min(pw * 0.78, h * (h < 200 ? 0.42 : 0.3)));
      const pxx = Math.round((w2 - pw) / 2);
      const pyy = Math.max(4, Math.round(h * 0.05));
      ctx.fillStyle = P.panel;
      ctx.fillRect(pxx - 4, pyy - 4, pw + 8, ph + 8);
      ctx.save();
      ctx.beginPath();
      ctx.rect(pxx, pyy, pw, ph);
      ctx.clip();
      ctx.translate(pxx, pyy);
      drawPortrait(ctx, pw, ph);
      ctx.restore();
      const s1 = w2 < 220 ? 2 : 3;
      let y = pyy + ph + 10;
      drawFitted(TEXT.title.line1, w2 / 2, y, P.paper, s1, "rgba(47,38,32,0.65)");
      y += 7 * s1 + 4;
      drawFitted(TEXT.title.line2, w2 / 2, y, P.paper, 2, "rgba(47,38,32,0.65)");
      y += 14 + 8;
      const tagText = TEXT.title.tagline;
      const tagTwo = textWidth(tagText, 1) > w2 - 16;
      const tagBottom = y + (tagTwo ? 12 : 0) + 7;
      if (tagBottom <= startTop - 2) {
        drawFitted(tagText, w2 / 2, y, P.paperEdge, 1, "rgba(24,17,12,0.7)");
      }
      const blink = Math.sin(t * 3) > -0.3;
      if (blink) {
        drawFitted(isTouch() ? TEXT.title.startTouch : TEXT.title.startKey, w2 / 2, startTop, P.paper, 1, "rgba(24,17,12,0.7)");
      }
      drawFitted(goalText, w2 / 2, goalTop, P.paper, 1, "rgba(47,38,32,0.6)");
    }
    let lastButton = null;
    let mapButton = null;
    function drawEndCard() {
      const w2 = viewW;
      const h = viewH;
      ctx.fillStyle = "rgba(24,17,12,0.62)";
      ctx.fillRect(0, 0, w2, h);
      const cw = Math.min(w2 - 24, 236);
      const padX = 12;
      const inner = cw - padX * 2;
      let hs = 2;
      while (hs > 1 && textWidth(TEXT.ending.headline, hs) > inner) hs--;
      const rows = wrapLine(TEXT.ending.line, inner);
      const hasPillows = floofed > 0;
      const ch = Math.min(
        h - 16,
        24 + 7 * hs + 5 + rows.length * 9 + (hasPillows ? 9 : 0) + 8 + 16 + 8
      );
      const cx = Math.round((w2 - cw) / 2);
      const cy = Math.round((h - ch) / 2);
      ctx.fillStyle = "rgba(30,22,16,0.35)";
      ctx.fillRect(cx + 2, cy + 3, cw, ch);
      ctx.fillStyle = P.paper;
      ctx.fillRect(cx, cy, cw, ch);
      ctx.fillStyle = P.panel;
      ctx.fillRect(cx, cy, cw, 2);
      ctx.fillRect(cx, cy + ch - 2, cw, 2);
      ctx.fillRect(cx, cy, 2, ch);
      ctx.fillRect(cx + cw - 2, cy, 2, ch);
      const icons = ITEM_IDS.length;
      const gap = 16;
      const rx = cx + Math.round((cw - icons * gap) / 2);
      for (let i = 0; i < icons; i++) {
        drawItemIcon(ctx, ITEM_IDS[i], rx + i * gap + gap / 2, cy + 12);
      }
      ctx.fillStyle = "rgba(107,86,71,0.25)";
      ctx.fillRect(cx + padX, cy + 21, inner, 1);
      let y = cy + 27;
      drawFitted(TEXT.ending.headline, w2 / 2, y, P.ink, hs, void 0, inner);
      y += 7 * hs + 5;
      for (const row of rows) {
        drawFitted(row, w2 / 2, y, P.inkSoft, 1, void 0, inner);
        y += 9;
      }
      if (hasPillows) {
        drawFitted(TEXT.ending.pillows + " " + floofed, w2 / 2, y, P.inkSoft, 1, void 0, inner);
      }
      const bw = Math.min(cw - 24, 92);
      const bh = 16;
      const bx = Math.round((w2 - bw) / 2);
      const by = cy + ch - bh - 8;
      ctx.fillStyle = P.ink;
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = P.paper;
      ctx.fillRect(bx, by + bh - 2, bw, 2);
      drawTextCentered(ctx, TEXT.ending.again, w2 / 2, by + 5, P.paper, 1);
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
      if (mapOpen) {
        mapOpen = false;
        return;
      }
      if (mapButton && p.x > mapButton.x - 2 && p.x < mapButton.x + mapButton.w + 2 && p.y > mapButton.y - 2 && p.y < mapButton.y + mapButton.h + 2) {
        mapOpen = true;
        return;
      }
      if (!lastInputTouch) {
        if (floaters.length > 0) {
          actionQueued = true;
          return;
        }
        const k = scale / uiDiv;
        const wx2 = cam.x + p.x / k;
        const wy2 = cam.y + p.y / k;
        const who = actors.find((a) => Math.hypot(a.x - wx2, a.y - wy2) < 26);
        if (who) {
          const dx = oscar.x - who.x;
          const dy = oscar.y - who.y;
          const d = Math.hypot(dx, dy) || 1;
          walkTo = { x: who.x + dx / d * 26, y: who.y + dy / d * 26 };
        } else {
          walkTo = { x: wx2, y: wy2 };
        }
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
      if (k === "m") {
        mapOpen = !mapOpen;
        window.dispatchEvent(new CustomEvent("oscar-map", { detail: mapOpen }));
        ev.preventDefault();
        return;
      }
      if (k === "escape" && mapOpen) {
        mapOpen = false;
        return;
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
      oscar.x = 17.5 * TILE;
      oscar.y = 26.5 * TILE;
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
        view: { w: wvw, h: wvh, scale, uiDiv, uiW: viewW, uiH: viewH },
        clock: clockText(),
        dayMinutes,
        plate: floaters.length > 0 ? floaters[0].who + ": " + floaters[0].text : null,
        walkTo: walkTo ? [Math.round(walkTo.x), Math.round(walkTo.y)] : null,
        queued: lineQueue.length
      }),
      // Start a beat with the nth of the cast, for the auto-advance check.
      beat: (i) => {
        const a = actors[i];
        if (a) startCast(a, "oscar");
      },
      // Stand Oscar right beside the nth of the cast, so the prompt resolves.
      stand: (i) => {
        const a = actors[i];
        if (!a) return;
        oscar.x = a.x + 24;
        oscar.y = a.y;
      },
      solidAt: (tx, ty) => isSolid(world, tx * TILE + TILE / 2, ty * TILE + TILE / 2),
      rooms: () => world.rooms.map((r) => ({ id: r.id, x0: r.x0, y0: r.y0, x1: r.x1, y1: r.y1 })),
      setClock: (m) => {
        dayMinutes = m;
      },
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
    cam.x = clampCam(oscar.x - wvw / 2, WORLD_W - wvw);
    cam.y = clampCam(oscar.y - wvh / 2, WORLD_H - wvh);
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
