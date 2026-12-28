import { P } from './palette';

export type Dir = 'down' | 'up' | 'left' | 'right';
export type Pose = 'idle' | 'walk' | 'sniff' | 'dig' | 'nap' | 'sit' | 'paddle';

export function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: string): void {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

// Solid pixel ellipse: one filled rect per row, so nothing shows through.
export function ell(
    ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string,
): void {
    ctx.fillStyle = c;
    const r = Math.round(ry);
    for (let dy = -r; dy <= r; dy++) {
        const k = 1 - (dy * dy) / (ry * ry);
        if (k <= 0) continue;
        const w = Math.round(rx * Math.sqrt(k));
        if (w <= 0) continue;
        ctx.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2, 1);
    }
}

function capsule(
    ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, r: number, c: string,
): void {
    const steps = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
        const k = i / steps;
        ell(ctx, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, r, r, c);
    }
}

/* --------------------------------------------------------------- Portrait */

export function drawPortrait(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    // The plaid blanket from the photo of him on the bed.
    px(ctx, 0, 0, w, h, P.plaid);
    for (let x = 0; x < w; x += 16) px(ctx, x, 0, 4, h, P.plaidLine);
    for (let y = 0; y < h; y += 16) px(ctx, 0, y, w, 4, P.plaidLine);
    for (let x = 9; x < w; x += 32) px(ctx, x, 0, 1, h, P.plaidRed);
    for (let y = 9; y < h; y += 32) px(ctx, 0, y, w, 1, P.plaidRed);
    ctx.fillStyle = 'rgba(46,32,26,0.30)';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(Math.round(w / 2), Math.round(h * 0.96));
    const k = h / 96;

    // Shoulders, gold, with the cream chest showing between them.
    ell(ctx, 0, 0, 30 * k, 14 * k, P.fur);
    ell(ctx, 0, 3 * k, 18 * k, 12 * k, P.cream);
    ell(ctx, -24 * k, 5 * k, 8 * k, 10 * k, P.furShade);
    ell(ctx, 24 * k, 5 * k, 8 * k, 10 * k, P.furShade);

    // Ears: set low, hanging beside the cheeks, feathered at the tip.
    for (const s of [-1, 1]) {
        capsule(ctx, 17 * s * k, -47 * k, 23 * s * k, -14 * k, 6 * k, P.furShade);
        capsule(ctx, 21 * s * k, -20 * k, 22 * s * k, -7 * k, 5 * k, P.furDeep);
        capsule(ctx, 14 * s * k, -45 * k, 18 * s * k, -22 * k, 3.4 * k, P.fur);
        ell(ctx, 22 * s * k, -5 * k, 4.4 * k, 3 * k, P.furDeep);
    }

    // Head: broad, soft, warm gold, a shade lighter on the crown.
    ell(ctx, 0, -38 * k, 26 * k, 23 * k, P.fur);
    ell(ctx, 0, -52 * k, 17 * k, 9 * k, P.furMid);
    ell(ctx, -21 * k, -30 * k, 8 * k, 9 * k, P.furShade);
    ell(ctx, 21 * k, -30 * k, 8 * k, 9 * k, P.furShade);

    // Muzzle: a wedge, cream, wider at the base, with the chin under it.
    ell(ctx, 0, -21 * k, 13 * k, 12 * k, P.cream);
    ell(ctx, 0, -13 * k, 10 * k, 6 * k, P.paper);
    // The stop, where the muzzle meets the brow.
    ell(ctx, 0, -31 * k, 5 * k, 4 * k, P.furMid);
    // Nose, dark and big, sitting at the top of the muzzle.
    ell(ctx, 0, -26 * k, 7 * k, 5 * k, P.nose);
    px(ctx, -4 * k, -29 * k, 3 * k, 2 * k, P.noseHi);
    px(ctx, -3.5 * k, -24 * k, 2 * k, 2 * k, P.inkSoft);
    px(ctx, 2 * k, -24 * k, 2 * k, 2 * k, P.inkSoft);
    // Mouth: a short line down from the nose, then out both ways.
    px(ctx, -1 * k, -22 * k, 2 * k, 4 * k, P.furShade);
    px(ctx, -6 * k, -18 * k, 5 * k, 1.5 * k, P.furShade);
    px(ctx, 2 * k, -18 * k, 5 * k, 1.5 * k, P.furShade);
    // Tongue, small.
    ell(ctx, 0, -12 * k, 3 * k, 2 * k, P.tongue);
    px(ctx, -2 * k, -11 * k, 5 * k, 1.5 * k, P.tongueDark);

    // Eyes: small, dark, set either side of the muzzle, with a brow over each.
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

/* ------------------------------------------------------------------ Props */

export function drawTree(ctx: CanvasRenderingContext2D, variant: number, sway: number): void {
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

export function drawBush(ctx: CanvasRenderingContext2D): void {
    ell(ctx, 0, -7, 10, 7, P.leaf2);
    ell(ctx, -4, -10, 6.5, 5, P.leaf1);
    ell(ctx, 4, -9, 6, 5, P.leaf1);
    ell(ctx, 0, -13, 5, 3, P.leaf3);
    px(ctx, -7, -9, 2, 2, P.leaf3);
}

/** A chair: seat, back, four legs. Dadu's, mostly. */
export function drawChair(ctx: CanvasRenderingContext2D): void {
    px(ctx, -6, 2, 12, 3, P.trunk);
    px(ctx, -6, -8, 12, 4, P.trunkDark ?? P.trunk);
    px(ctx, -6, -6, 2, 10, P.trunk);
    px(ctx, 4, -6, 2, 10, P.trunk);
    px(ctx, -5, -7, 10, 3, P.path);
    px(ctx, -5, 5, 2, 4, P.trunk);
    px(ctx, 3, 5, 2, 4, P.trunk);
    px(ctx, -6, 1, 12, 1, P.paperEdge);
}

export function drawBench(ctx: CanvasRenderingContext2D): void {
    px(ctx, -13, -6, 3, 7, P.woodDark);
    px(ctx, 10, -6, 3, 7, P.woodDark);
    px(ctx, -15, -13, 30, 3, P.wood);
    px(ctx, -15, -9, 30, 3, P.woodLight);
    px(ctx, -15, -16, 30, 3, P.wood);
    px(ctx, -15, -13, 30, 1, P.woodDark);
    px(ctx, -15, -9, 30, 1, P.woodDark);
    px(ctx, -15, -16, 30, 1, P.woodLight);
}

export function drawLamp(ctx: CanvasRenderingContext2D, lit: boolean): void {
    px(ctx, -2, -30, 4, 30, P.woodDark);
    px(ctx, -1, -30, 1, 30, P.wood);
    px(ctx, -5, -38, 10, 8, P.panel);
    px(ctx, -4, -37, 8, 6, lit ? P.golden : P.paperEdge);
    px(ctx, -6, -40, 12, 2, P.woodDark);
    if (lit) {
        px(ctx, -4, -37, 8, 2, P.sparkle2);
    }
}

export function drawBowl(ctx: CanvasRenderingContext2D): void {
    ell(ctx, 0, -4, 8, 3.4, P.water2);
    ell(ctx, 0, -6, 8, 2.6, P.waterShallow);
    ell(ctx, 0, -6, 5, 1.4, P.waterFoam);
    px(ctx, -8, -4, 16, 1, P.water);
}

export function drawBed(ctx: CanvasRenderingContext2D): void {
    px(ctx, -24, -16, 48, 16, P.woodDark);
    px(ctx, -23, -18, 46, 8, P.plaid);
    for (let x = -22; x < 22; x += 9) px(ctx, x, -18, 2, 14, P.plaidLine);
    for (let y = -17; y < -4; y += 6) px(ctx, -23, y, 46, 2, P.plaidLine);
    for (let x = -16; x < 22; x += 18) px(ctx, x, -18, 1, 14, P.plaidRed);
    px(ctx, -24, -4, 48, 4, P.wood);
    px(ctx, -24, -1, 48, 1, P.woodDark);
    // Pillow.
    ell(ctx, -15, -21, 10, 4, P.paper);
    px(ctx, -24, -22, 18, 1, P.paperEdge);
}

export function drawTv(ctx: CanvasRenderingContext2D, t: number): void {
    px(ctx, -17, -24, 34, 20, P.panel);
    px(ctx, -15, -22, 30, 16, P.sky);
    // A dog on the screen, obviously.
    const flick = Math.sin(t * 3) > 0 ? 1 : 0;
    px(ctx, -15, -9, 30, 3, P.leaf1);
    ell(ctx, -6 + flick, -14, 6, 3.6, P.fur);
    ell(ctx, -1 + flick, -16, 3, 3, P.fur);
    ell(ctx, 5, -13, 4, 3, P.furShade);
    px(ctx, -18, -4, 36, 4, P.woodDark);
    px(ctx, -18, -4, 36, 1, P.wood);
}

export function drawBall(ctx: CanvasRenderingContext2D): void {
    ballShape(ctx, 0, 0);
}

function ballShape(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    ell(ctx, x, y, 3, 3, P.leaf3);
    px(ctx, x - 2, y - 2, 2, 1, P.sparkle2);
    px(ctx, x - 3, y, 1, 2, P.paper);
    px(ctx, x + 1, y + 1, 2, 1, P.leaf1);
}

export function drawFence(ctx: CanvasRenderingContext2D): void {
    px(ctx, -8, -11, 2, 11, P.wood);
    px(ctx, 6, -11, 2, 11, P.wood);
    px(ctx, -8, -9, 16, 2, P.woodLight);
    px(ctx, -8, -5, 16, 2, P.woodLight);
    px(ctx, -8, -11, 2, 1, P.woodDark);
    px(ctx, 6, -11, 2, 1, P.woodDark);
    px(ctx, -8, -9, 16, 1, P.woodDark);
    px(ctx, -8, -5, 16, 1, P.woodDark);
}

export function drawFlower(ctx: CanvasRenderingContext2D, kind: number, sway: number): void {
    const s = Math.round(Math.sin(sway) * 1);
    px(ctx, s, -5, 1, 5, P.grassDark);
    const c = kind === 0 ? P.heart : kind === 1 ? P.sparkle : '#bda0d8';
    px(ctx, -1 + s, -7, 3, 2, c);
    px(ctx, s, -8, 1, 1, c);
    px(ctx, s - 1, -6, 1, 1, P.paper);
}

export function drawButterfly(
    ctx: CanvasRenderingContext2D, t: number, x: number, y: number, hue: number,
): void {
    const flap = Math.sin(t * 12) > 0 ? 1 : 0;
    const c = hue === 0 ? P.sparkle : hue === 1 ? '#c9b6e8' : P.heart;
    px(ctx, x, y, 1, 2, P.ink);
    px(ctx, x - 2, y - flap, 2, 2, c);
    px(ctx, x + 1, y - flap, 2, 2, c);
    px(ctx, x - 2, y + 1, 2, 1, c);
    px(ctx, x + 1, y + 1, 2, 1, c);
}

export function drawRock(ctx: CanvasRenderingContext2D): void {
    ell(ctx, 0, -3, 5, 3.4, P.pathEdge);
    ell(ctx, -1, -4, 3.4, 2, P.path2);
    px(ctx, -3, -1, 6, 1, P.pathEdge);
}

/** How a person is coloured, built and dressed. Content supplies this per character. */
export interface Look {
    shirt: string;
    shirtDark: string;
    skin: string;
    hair: string;
    glasses?: boolean;
    /** A work apron over the clothes, for someone working in the house. */
    apron?: string;
    /** Hair tied up at the back. */
    bun?: boolean;
    /** Body shape, so two people in the same colours still read as two people. */
    build?: 'slim' | 'regular' | 'stocky' | 'round';
    /** Hair shape. */
    hairStyle?: 'short' | 'long' | 'bald' | 'curly' | 'tied' | 'parted';
    /** Older: a stoop, and the hair goes where it likes. */
    old?: boolean;
    /** A saree: the drape across the body and the pallu over the shoulder. */
    saree?: boolean;
    moustache?: boolean;
}

const DEFAULT_LOOK: Look = {
    shirt: '#8b8f96',
    shirtDark: '#767a82',
    skin: '#c98d67',
    hair: '#2a1f1c',
};

interface Build {
    /** Half the width of the body. */
    bw: number;
    /** Half the width across the shoulders, sleeves included. */
    sw: number;
    /** Height from the feet to the top of the torso. */
    h: number;
    /** Radius of the head. */
    head: number;
}

const BUILDS: Record<NonNullable<Look['build']>, Build> = {
    slim: { bw: 5.0, sw: 5.6, h: 28, head: 4.6 },
    regular: { bw: 6.2, sw: 6.8, h: 27, head: 5.0 },
    stocky: { bw: 7.4, sw: 8.0, h: 26, head: 5.2 },
    round: { bw: 8.4, sw: 8.8, h: 24, head: 5.4 },
};

export function drawHuman(
    ctx: CanvasRenderingContext2D, dir: Dir, frame: number, pose: 'idle' | 'walk' | 'crouch',
    look: Look = DEFAULT_LOOK,
): void {
    const b = BUILDS[look.build || 'regular'];
    const shirt = look.shirt;
    const shirtDark = look.shirtDark;
    const skin = look.skin;
    const hair = look.hair;
    const walking = pose === 'walk';
    const step = Math.floor(frame) % 4;
    const swing = walking ? (step === 1 ? 1 : step === 3 ? -1 : 0) : 0;
    const bob = walking && (step === 1 || step === 3) ? -1 : 0;
    const crouch = pose === 'crouch' ? 5 : 0;

    // Legs: wider on a heavier build, and a little shorter.
    const legW = Math.max(2, Math.round(b.bw * 0.42));
    const legH = 10 - (b.build === undefined ? 0 : 0);
    px(ctx, -legW - 1, -legH + crouch, legW, legH - crouch, P.panel);
    px(ctx, 1, -legH + crouch, legW, legH - crouch, P.panel);
    px(ctx, -legW - 2 - swing, -2, legW + 1, 2, P.ink);
    px(ctx, 1 + swing, -2, legW + 1, 2, P.ink);

    const ty = -b.h + crouch + bob;
    // A stoop pulls the shoulders and the head forward and down.
    const stoop = look.old ? 1 : 0;
    const lean = dir === 'left' ? -stoop : stoop;

    // Body.
    ell(ctx, lean * 0.5, ty + 6, b.bw, 6.6, shirt);
    ell(ctx, -b.bw + 1.6, ty + 6, 2.4, 4.6, shirtDark);
    ell(ctx, b.bw - 1.6, ty + 6, 2.4, 4.6, shirtDark);
    if (look.saree) {
        // The drape across the body, and the pallu hanging off one shoulder.
        px(ctx, -b.bw + 1, ty + 4, 3, 9, shirtDark);
        px(ctx, -b.bw - 1, ty + 3, 3, 11, shirt);
        px(ctx, -b.bw - 1, ty + 3, 3, 1, P.paper);
    }
    if (look.apron) {
        // Straps over the shoulders, bib on the chest, skirt to the knees: the
        // clothes stay visible at the sides so it reads as something worn over
        // them rather than a change of top.
        const aw = Math.max(3, Math.round(b.bw * 0.7));
        px(ctx, -aw + 1, ty + 2, 1, 5, look.apron);
        px(ctx, aw - 2, ty + 2, 1, 5, look.apron);
        px(ctx, -aw + 2, ty + 6, aw * 2 - 4, 1, look.apron);
        px(ctx, -aw + 1, ty + 7, aw * 2 - 2, 6, look.apron);
    }
    px(ctx, -b.bw - 1, ty + 9, b.bw * 2 + 2, 2, P.panel);
    // Arms.
    px(ctx, -b.sw - 1, ty + 2, 2, 8, shirt);
    px(ctx, b.sw - 1, ty + 2, 2, 8, shirt);
    px(ctx, -b.sw - 1, ty + 10, 2, 2, skin);
    px(ctx, b.sw - 1, ty + 10, 2, 2, skin);

    // Head, set lower and further forward on an old frame.
    const hr = b.head;
    const hy = ty - 8 + stoop + (look.old && dir === 'down' ? 1 : 0);
    const hx = lean;
    ell(ctx, hx, hy + 4, hr, hr, skin);

    // Hair, by shape.
    const style = look.bun ? 'bun' : look.hairStyle || 'short';
    if (style !== 'bald') {
        px(ctx, hx - hr, hy, hr * 2, 3, hair);
        px(ctx, hx - hr - 1, hy + 1, 2, look.old ? 3 : 5, hair);
        px(ctx, hx + hr - 1, hy + 1, 2, look.old ? 3 : 5, hair);
        px(ctx, hx - hr + 1, hy - 2, hr * 2 - 2, 2, hair);
    } else {
        px(ctx, hx - hr - 1, hy + 2, 2, 3, hair);
        px(ctx, hx + hr - 1, hy + 2, 2, 3, hair);
        px(ctx, hx - 2, hy - 1, 4, 1, P.paper);
    }
    if (style === 'bun') {
        ell(ctx, hx, hy - 3.5, 3.2, 2.6, hair);
    } else if (style === 'long') {
        px(ctx, hx - hr - 1, hy + 4, 2, 9, hair);
        px(ctx, hx + hr - 1, hy + 4, 2, 9, hair);
    } else if (style === 'curly') {
        ell(ctx, hx - hr + 1, hy - 1, 2.4, 2.4, hair);
        ell(ctx, hx + hr - 1, hy - 1, 2.4, 2.4, hair);
        ell(ctx, hx, hy - 3, 2.6, 2.2, hair);
    } else if (style === 'tied') {
        px(ctx, hx - 1, hy + 6, 3, 7, hair);
        px(ctx, hx - 2, hy + 12, 4, 2, hair);
    } else if (style === 'parted') {
        px(ctx, hx, hy - 2, 1, 4, skin);
    }

    if (dir !== 'up') {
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

/* ------------------------------------------------------------- furniture */

export function drawSofa(ctx: CanvasRenderingContext2D): void {
    px(ctx, -20, -18, 40, 9, P.sofa);
    px(ctx, -20, -18, 40, 2, P.sofaDark);
    px(ctx, -22, -11, 44, 8, P.sofaDark);
    px(ctx, -20, -11, 40, 6, P.sofa);
    px(ctx, -18, -10, 16, 4, P.cloth);
    px(ctx, 2, -10, 16, 4, P.cloth);
    px(ctx, -22, -6, 4, 6, P.sofaDark);
    px(ctx, 18, -6, 4, 6, P.sofaDark);
}

export function drawTable(ctx: CanvasRenderingContext2D): void {
    px(ctx, -15, -13, 30, 4, P.woodLight);
    px(ctx, -15, -9, 30, 2, P.wood);
    px(ctx, -13, -7, 3, 7, P.woodDark);
    px(ctx, 10, -7, 3, 7, P.woodDark);
    px(ctx, -15, -13, 30, 1, P.paper);
}

export function drawCounter(ctx: CanvasRenderingContext2D): void {
    px(ctx, -20, -16, 40, 16, P.clothDark);
    px(ctx, -20, -18, 40, 3, P.stone);
    px(ctx, -20, -15, 40, 1, P.stoneDark);
    for (let x = -16; x < 16; x += 12) px(ctx, x, -12, 10, 9, P.cloth);
    for (let x = -16; x < 16; x += 12) px(ctx, x + 4, -9, 2, 1, P.woodDark);
}

export function drawFridge(ctx: CanvasRenderingContext2D): void {
    px(ctx, -9, -34, 18, 34, P.metal);
    px(ctx, -9, -34, 18, 1, P.paper);
    px(ctx, -9, -22, 18, 1, P.metalDark);
    px(ctx, 5, -30, 2, 6, P.metalDark);
    px(ctx, 5, -19, 2, 6, P.metalDark);
    px(ctx, -9, -1, 18, 1, P.metalDark);
}

export function drawCot(ctx: CanvasRenderingContext2D): void {
    px(ctx, -18, -14, 36, 4, P.woodDark);
    px(ctx, -17, -16, 34, 5, P.cloth);
    px(ctx, -17, -16, 34, 1, P.paper);
    px(ctx, -18, -10, 36, 6, P.wood);
    px(ctx, -18, -5, 36, 1, P.woodDark);
    px(ctx, -19, -16, 3, 16, P.woodDark);
    px(ctx, 16, -16, 3, 16, P.woodDark);
}

export function drawWardrobe(ctx: CanvasRenderingContext2D): void {
    px(ctx, -12, -36, 24, 36, P.wood);
    px(ctx, -12, -36, 24, 2, P.woodLight);
    px(ctx, -1, -34, 2, 34, P.woodDark);
    px(ctx, -9, -22, 2, 2, P.woodDark);
    px(ctx, 7, -22, 2, 2, P.woodDark);
    px(ctx, -12, -1, 24, 1, P.woodDark);
}

export function drawBasket(ctx: CanvasRenderingContext2D): void {
    px(ctx, -9, -11, 18, 11, P.woodLight);
    for (let y = -10; y < 0; y += 3) px(ctx, -9, y, 18, 1, P.wood);
    px(ctx, -9, -12, 18, 2, P.wood);
}

/** A pillow: soft, creased, and the best thing in any room. */
export function drawPillow(ctx: CanvasRenderingContext2D, variant: number): void {
    const c = variant % 3 === 0 ? P.paper : variant % 3 === 1 ? P.heart : P.sparkle;
    const edge = variant % 3 === 0 ? P.paperEdge : variant % 3 === 1 ? '#c96a78' : '#e0c98a';
    px(ctx, -8, -9, 16, 10, edge);
    px(ctx, -7, -10, 14, 1, edge);
    px(ctx, -7, -9, 14, 8, c);
    px(ctx, -6, -8, 12, 1, P.paper);
    px(ctx, -1, -7, 2, 6, edge);
}

export function drawItemIcon(
    ctx: CanvasRenderingContext2D, kind: string, x: number, y: number,
): void {
    ctx.save();
    ctx.translate(x, y);
    if (kind === 'ball') {
        ballShape(ctx, 0, 0);
    } else if (kind === 'bone') {
        px(ctx, -4, -1, 8, 3, P.paper);
        ell(ctx, -4, -2, 2, 2, P.paper);
        ell(ctx, -4, 2, 2, 2, P.paper);
        ell(ctx, 4, -2, 2, 2, P.paper);
        ell(ctx, 4, 2, 2, 2, P.paper);
        px(ctx, -3, -1, 6, 1, P.paperEdge);
    } else if (kind === 'sock') {
        px(ctx, -2, -4, 4, 6, P.heart);
        px(ctx, -2, 1, 7, 3, P.heart);
        px(ctx, 1, 2, 4, 1, P.paper);
        px(ctx, -2, -4, 4, 1, P.paper);
    } else if (kind === 'stick') {
        px(ctx, -6, 1, 12, 2, P.wood);
        px(ctx, -6, 1, 3, 1, P.woodDark);
        px(ctx, 4, 0, 2, 1, P.woodLight);
    } else if (kind === 'pinecone') {
        ell(ctx, 0, 0, 3.2, 4.4, P.wood);
        px(ctx, -2, -2, 2, 2, P.woodDark);
        px(ctx, 1, 0, 2, 2, P.woodDark);
        px(ctx, -2, 2, 2, 2, P.woodDark);
        px(ctx, -1, -5, 2, 1, P.leaf1);
    } else if (kind === 'toast') {
        px(ctx, -4, -3, 8, 6, P.sparkle);
        px(ctx, -3, -4, 6, 1, P.sparkle);
        px(ctx, -3, -2, 6, 1, P.paper);
        px(ctx, -2, 0, 4, 2, P.woodLight);
    }
    ctx.restore();
}
