import { P } from './palette';
import { Dir, Pose, ell, px } from './art';

// Oscar, drawn as flat pixel shapes: a broad soft head, a warm gold coat with
// the cream only on the muzzle, the chest and the feathering, ears set low, and
// a tail with a plume on it. Origin is at his feet, y grows downward.

export interface DogOpts {
    dir: Dir;
    pose: Pose;
    frame: number;
    t: number;
    carry: boolean;
    happy: boolean;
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

function ball(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    ell(ctx, x, y, 3, 3, P.leaf3);
    px(ctx, x - 2, y - 2, 2, 1, P.sparkle2);
    px(ctx, x - 3, y, 1, 2, P.paper);
    px(ctx, x + 1, y + 1, 2, 1, P.leaf1);
}

// Feathering: a couple of pale hairs at the back of a leg, never a sock.
function feather(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    px(ctx, x, y, 1, 3, P.cream);
    px(ctx, x - 1, y + 1, 1, 2, P.cream);
}

export function drawDog(ctx: CanvasRenderingContext2D, o: DogOpts): void {
    if (o.pose === 'nap') {
        nap(ctx, o);
        return;
    }
    if (o.dir === 'left' || o.dir === 'right') {
        ctx.save();
        if (o.dir === 'left') ctx.scale(-1, 1);
        side(ctx, o);
        ctx.restore();
    } else if (o.dir === 'up') {
        back(ctx, o);
    } else {
        front(ctx, o);
    }
}

/* ------------------------------------------------------------ side profile */

function side(ctx: CanvasRenderingContext2D, o: DogOpts): void {
    const walking = o.pose === 'walk';
    const step = walking ? Math.floor(o.frame) % 4 : 0;
    const swing = step === 1 ? 1 : step === 3 ? -1 : 0;
    const bob = walking && (step === 1 || step === 3) ? -1 : 0;
    const drop = o.pose === 'sniff' ? 3 : o.pose === 'dig' ? 6 : 0;
    const wag = Math.sin(o.t * (o.happy ? 12 : 6));
    const hy = bob + drop;

    // Tail: carried up and back, with a plume on the end.
    const tx = -13 - Math.round(wag * 1.5);
    const ty = -26 + Math.round(wag);
    capsule(ctx, -7, -14 + hy, -10, -20 + hy, 2.4, P.fur);
    capsule(ctx, -10, -20 + hy, tx + 1, ty + 3 + hy, 2.6, P.fur);
    ell(ctx, tx, ty + hy, 3, 3.6, P.furMid);
    ell(ctx, tx - 1, ty - 2 + hy, 2, 2.2, P.cream);

    // Far legs, deep in shadow.
    capsule(ctx, -5, -9, -5, -1, 1.9, P.furDeep);
    capsule(ctx, 6, -9, 6, -1, 1.9, P.furDeep);

    // Body: long, deep chest, a soft belly, no stripe along the back.
    ell(ctx, -1, -12 + bob, 9.5, 5.4, P.fur);
    ell(ctx, 7, -12.5 + bob, 5.2, 5.6, P.fur);
    ell(ctx, -7.5, -12 + bob, 4.6, 4.6, P.fur);
    ell(ctx, 0, -15.6 + bob, 7.6, 1.2, P.furMid);
    ell(ctx, 1, -8.6 + bob, 7, 2, P.cream);
    // Neck, thick and soft.
    capsule(ctx, 7.5, -14 + bob, 9.5, -18 + bob, 3.4, P.fur);

    // Near legs, lighter gold, with feathering.
    capsule(ctx, -7.5, -9, -7.5 - swing, -1, 2, P.furMid);
    capsule(ctx, 2.5, -9, 2.5 + swing, -1, 2, P.furMid);
    feather(ctx, -9.5 - swing, -4);
    feather(ctx, 0.5 + swing, -4);
    px(ctx, -9.5 - swing, -2, 4, 2, P.furShade);
    px(ctx, 0.5 + swing, -2, 4, 2, P.furShade);

    // Ear, behind the head, hanging past the jaw with a darker feathered tip.
    ell(ctx, 10.3, -19.5 + hy, 2.4, 6.2, P.furShade);
    ell(ctx, 10, -13.8 + hy, 2, 2.2, P.furDeep);

    // Head: broad and soft, with a muzzle in front of it.
    ell(ctx, 11.6, -21 + hy, 6.2, 5.4, P.fur);
    ell(ctx, 10.4, -25 + hy, 4, 1.6, P.furMid);
    // Muzzle: cream underneath, gold on top, so the eye sits in gold.
    ell(ctx, 16.4, -19.4 + hy, 4, 2.4, P.cream);
    ell(ctx, 15.2, -21 + hy, 3.2, 1.4, P.fur);
    // Nose: one small dark shape right at the tip.
    ell(ctx, 19.6, -20 + hy, 1.8, 1.5, P.nose);
    px(ctx, 19.2, -20.8 + hy, 1, 1, P.noseHi);
    // Mouth, tucked under the nose.
    px(ctx, 17.2, -17.4 + hy, 2, 1, P.furShade);
    if (o.happy) {
        px(ctx, 16.4, -16.4 + hy, 3, 2, P.tongue);
        px(ctx, 16.4, -15 + hy, 3, 1, P.tongueDark);
    }
    // One small dark eye, set back from the nose in a patch of gold.
    ell(ctx, 13.6, -23 + hy, 2, 2, P.furMid);
    ell(ctx, 13.6, -23 + hy, 1.1, 1.2, P.eye);
    px(ctx, 13.1, -24 + hy, 1, 1, P.cream);

    if (o.carry) ball(ctx, 17.6, -15 + hy);
}

/* ------------------------------------------------------------- head on view */

function front(ctx: CanvasRenderingContext2D, o: DogOpts): void {
    const walking = o.pose === 'walk';
    const step = walking ? Math.floor(o.frame) % 4 : 0;
    const bob = walking && (step === 1 || step === 3) ? -1 : 0;
    const wag = Math.sin(o.t * (o.happy ? 12 : 6));
    const hy = bob + (o.pose === 'sniff' ? 2 : 0);

    // Tail tip, just visible behind the shoulder.
    ell(ctx, 8.5, -16 + Math.round(wag) + bob, 2.2, 2.6, P.fur);
    ell(ctx, 9, -19 + Math.round(wag) + bob, 1.6, 2, P.cream);

    // Far legs.
    capsule(ctx, -4, -10, -4, -1, 1.9, P.furDeep);
    capsule(ctx, 4, -10, 4, -1, 1.9, P.furDeep);

    // Body, with the cream chest between the front legs.
    ell(ctx, 0, -12 + bob, 7.4, 5, P.fur);
    ell(ctx, 0, -8.6 + bob, 4.2, 3, P.cream);
    ell(ctx, -5.6, -13 + bob, 2.4, 3.4, P.furShade);
    ell(ctx, 5.6, -13 + bob, 2.4, 3.4, P.furShade);

    // Near legs.
    capsule(ctx, -3.5, -9, -3.5, -1, 2, P.furMid);
    capsule(ctx, 3.5, -9, 3.5, -1, 2, P.furMid);
    feather(ctx, -5.6, -4);
    feather(ctx, 1.6, -4);
    px(ctx, -6, -2, 5, 2, P.furShade);
    px(ctx, 1, -2, 5, 2, P.furShade);

    // Head, broad and soft.
    ell(ctx, 0, -20.5 + hy, 7.2, 5.8, P.fur);
    ell(ctx, 0, -24.6 + hy, 5.2, 2, P.furMid);
    // Muzzle and nose.
    ell(ctx, 0, -16.6 + hy, 4.4, 3, P.cream);
    ell(ctx, 0, -18.4 + hy, 2.5, 1.8, P.nose);
    px(ctx, -1.6, -19.4 + hy, 1.4, 1, P.noseHi);
    px(ctx, -1, -15.4 + hy, 3, 1, P.furShade);
    px(ctx, -3, -14.4 + hy, 6, 1, P.furMid);
    if (o.happy) {
        px(ctx, -2, -14 + hy, 4, 2, P.tongue);
        px(ctx, -2, -12.6 + hy, 4, 1, P.tongueDark);
    }
    // Eyes, with a brow over each.
    px(ctx, -4.6, -22.4 + hy, 2, 2, P.eye);
    px(ctx, 2.6, -22.4 + hy, 2, 2, P.eye);
    px(ctx, -4.6, -22.4 + hy, 1, 1, P.cream);
    px(ctx, 2.6, -22.4 + hy, 1, 1, P.cream);
    px(ctx, -6, -23.6 + hy, 3, 1, P.furShade);
    px(ctx, 3, -23.6 + hy, 3, 1, P.furShade);
    // Ears, hanging either side of the face.
    ell(ctx, -7.4, -18.4 + hy, 2.6, 6, P.furShade);
    ell(ctx, 7.4, -18.4 + hy, 2.6, 6, P.furShade);
    ell(ctx, -7.6, -13 + hy, 1.9, 1.6, P.furDeep);
    ell(ctx, 7.6, -13 + hy, 1.9, 1.6, P.furDeep);
    px(ctx, -1, -27 + hy, 2, 1, P.fur);
    px(ctx, 0, -28 + hy, 2, 1, P.furShade);

    if (o.carry) ball(ctx, 0, -13 + hy);
}

/* ------------------------------------------------------------------- behind */

function back(ctx: CanvasRenderingContext2D, o: DogOpts): void {
    const walking = o.pose === 'walk';
    const step = walking ? Math.floor(o.frame) % 4 : 0;
    const bob = walking && (step === 1 || step === 3) ? -1 : 0;
    const wag = Math.sin(o.t * (o.happy ? 12 : 6));
    const sway = Math.round(wag * 2);
    const hy = bob + (o.pose === 'sniff' ? 3 : 0);

    // Tail, front and centre, plume at the top.
    capsule(ctx, 0, -13 + bob, sway * 0.4, -18 + bob, 2.6, P.fur);
    capsule(ctx, sway * 0.4, -18 + bob, sway, -22 + bob, 2.8, P.fur);
    ell(ctx, sway, -23.5 + bob, 2.8, 3, P.furMid);
    ell(ctx, sway, -26 + bob, 1.8, 1.8, P.cream);

    // Legs.
    capsule(ctx, -4, -9, -4, -1, 2, P.furMid);
    capsule(ctx, 4, -9, 4, -1, 2, P.furMid);
    feather(ctx, -6, -4);
    feather(ctx, 2, -4);
    px(ctx, -6.5, -2, 5, 2, P.furShade);
    px(ctx, 1.5, -2, 5, 2, P.furShade);

    // Body and the back of the head.
    ell(ctx, 0, -12 + bob, 7.4, 5, P.fur);
    ell(ctx, 0, -15 + bob, 5.4, 2, P.furShade);
    ell(ctx, 0, -20.5 + hy, 6.6, 5.8, P.fur);
    ell(ctx, 0, -23.4 + hy, 4.6, 3, P.furMid);
    ell(ctx, -7.4, -18.4 + hy, 2.6, 6, P.furShade);
    ell(ctx, 7.4, -18.4 + hy, 2.6, 6, P.furShade);
    ell(ctx, -7.6, -13 + hy, 1.9, 1.6, P.furDeep);
    ell(ctx, 7.6, -13 + hy, 1.9, 1.6, P.furDeep);
}

/* --------------------------------------------------------------------- nap */

function nap(ctx: CanvasRenderingContext2D, o: DogOpts): void {
    const breathe = Math.sin(o.t * 1.6) > 0 ? 0 : 1;
    // Curled up, chin on his paws.
    ell(ctx, -3, -6 + breathe, 10, 4.6, P.fur);
    ell(ctx, -5, -9 + breathe, 6, 3.4, P.fur);
    ell(ctx, 1, -5 + breathe, 6, 3, P.cream);
    capsule(ctx, -12, -7 + breathe, -14, -2, 2.4, P.fur);
    ell(ctx, -15, -2, 2.6, 2, P.furMid);
    // Head resting on the paws.
    ell(ctx, 7, -7 + breathe, 5.6, 4.6, P.fur);
    ell(ctx, 11, -5.2 + breathe, 3.8, 2.8, P.cream);
    ell(ctx, 13.6, -5.5 + breathe, 1.8, 1.6, P.nose);
    px(ctx, 8, -8 + breathe, 3, 1, P.eye);
    ell(ctx, 5.2, -8 + breathe, 2.8, 3.8, P.furShade);
    ell(ctx, 5.2, -4 + breathe, 2.2, 1.6, P.furDeep);
    px(ctx, -3, -9 + breathe, 5, 1, P.furShade);
}
