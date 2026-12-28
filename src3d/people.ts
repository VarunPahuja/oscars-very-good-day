// The people, as blocky low-poly figures.
//
// Looks are data: a build, a set of colours and a few features. The engine
// knows how to put a person together, never who they are. The 3D build reuses
// the same cast list as the 2D one where it can.

import * as THREE from 'three';

export type Build = 'thin' | 'regular' | 'stocky' | 'small';
export type Pose = 'stand' | 'sit';

export interface Look {
    build: Build;
    shirt: string;
    shirtDark: string;
    skin: string;
    hair: string;
    /** bald, a flat cap of hair, a bun, a small crop */
    hairStyle: 'bald' | 'cap' | 'bun' | 'crop' | 'sides' | 'parted';
    moustache?: boolean;
    frown?: boolean;
    glasses?: boolean;
    saree?: boolean;
    apron?: string;
}

/**
 * The shape, once, for all seven of them: the proportions of a Minecraft
 * character, in thirty-seconds of the total height. A head of eight sitting
 * straight on a body of twelve, legs of twelve, arms of twelve hanging from the
 * shoulders to mid thigh. Every limb is its own box on its own pivot, so it can
 * swing; hands and feet are part of the limb, not separate shapes.
 */
const U = 32;
const HEAD = 8;
const BODY = 12;
const LIMB = 12;
const HEAD_W = 8;
const BODY_W = 8;
const LIMB_W = 4;

/** How wide and how tall each of them is, in the same units. */
const BUILD_H: Record<Build, number> = { thin: 1.86, regular: 1.8, stocky: 1.68, small: 1.44 };
const BUILD_SCALE: Record<Build, number> = { thin: 0.94, regular: 1, stocky: 1.08, small: 0.98 };

export interface Limbs {
    armL: THREE.Group;
    armR: THREE.Group;
    legL: THREE.Group;
    legR: THREE.Group;
    body: THREE.Group;
}

function bx(
    w: number, h: number, d: number, color: string, x: number, y: number, z: number,
): THREE.Mesh {
    const m = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshLambertMaterial({ color: new THREE.Color(color), flatShading: true }),
    );
    m.position.set(x, y, z);
    m.castShadow = true;
    return m;
}

/** A limb on a pivot at its top, so it swings from the joint. */
function limb(
    unit: number, w: number, len: number, d: number, color: string, x: number, y: number,
): THREE.Group {
    const g = new THREE.Group();
    g.position.set(x, y, 0);
    const box = bx(w, len, d, color, 0, -len / 2, 0);
    g.add(box);
    return g;
}

/**
 * A person, origin at their feet. About 1.8 units tall for an adult: a head
 * above Oscar, and the same blocky language as the house they stand in.
 */
export function buildHuman(look: Look, pose: Pose): THREE.Group {
    const g = new THREE.Group();
    const h = BUILD_H[look.build];
    const k = (h / U) * BUILD_SCALE[look.build];
    const seated = pose === 'sit';
    const seatH = 0.46;

    const headH = HEAD * k;
    const bodyH = BODY * k;
    const legH = LIMB * k;
    const headW = HEAD_W * k;
    const bodyW = BODY_W * k;
    const limbW = LIMB_W * k;
    const bodyD = bodyW * 0.5;

    const hips = seated ? seatH : legH;
    const bodyY = hips + bodyH;             // top of the torso
    const shoulderY = bodyY - 0.5 * k;

    // Legs: two boxes, each on a hip pivot.
    const legL = limb(k, limbW, seated ? legH * 0.55 : legH, limbW, look.shirtDark, -limbW / 2 - 0.5 * k, seated ? seatH : legH);
    const legR = limb(k, limbW, seated ? legH * 0.55 : legH, limbW, look.shirtDark, limbW / 2 + 0.5 * k, seated ? seatH : legH);
    if (seated) {
        legL.rotation.x = -Math.PI / 2;
        legR.rotation.x = -Math.PI / 2;
        // A shin under each knee, so he is sitting rather than floating.
        for (const side of [-1, 1]) {
            const shin = bx(limbW, seatH - 0.04, limbW, look.shirtDark, side * (limbW / 2 + 0.5 * k), (seatH - 0.04) / 2, legH * 0.55);
            g.add(shin);
            g.add(bx(limbW, 0.06, limbW * 1.5, '#2f2620', side * (limbW / 2 + 0.5 * k), 0.03, legH * 0.62));
        }
    }
    g.add(legL, legR);

    // The torso: a tall box, twice as tall as it is wide, with a slight taper.
    const body = new THREE.Group();
    body.position.set(0, hips, 0);
    body.add(bx(bodyW, bodyH * 0.62, bodyD, look.shirt, 0, bodyH * 0.69, 0));
    body.add(bx(bodyW * 0.92, bodyH * 0.38, bodyD * 0.95, look.shirt, 0, bodyH * 0.19, 0));
    if (look.saree) {
        body.add(bx(bodyW * 0.34, bodyH * 0.9, bodyD * 1.02, look.shirtDark, -bodyW * 0.3, bodyH * 0.5, 0.005));
    }
    if (look.apron) {
        body.add(bx(bodyW * 0.7, bodyH * 0.55, bodyD * 1.04, look.apron, 0, bodyH * 0.35, 0.005));
    }
    g.add(body);

    // Arms: separate boxes on shoulder pivots, reaching mid thigh.
    const armL = limb(k, limbW, LIMB * k, limbW, look.shirt, -(bodyW / 2 + limbW / 2), shoulderY);
    const armR = limb(k, limbW, LIMB * k, limbW, look.shirt, bodyW / 2 + limbW / 2, shoulderY);
    // Hands are part of the arm: the last little block of it is skin.
    armL.add(bx(limbW, k * 1.4, limbW, look.skin, 0, -LIMB * k + k * 0.7, 0));
    armR.add(bx(limbW, k * 1.4, limbW, look.skin, 0, -LIMB * k + k * 0.7, 0));
    g.add(armL, armR);

    // The head: a cube, straight on the torso, no neck.
    const head = new THREE.Group();
    head.position.set(0, bodyY, 0);
    head.add(bx(headW, headH, headW, look.skin, 0, headH / 2, 0));
    if (look.hairStyle === 'cap') {
        head.add(bx(headW * 1.02, headH * 0.28, headW * 1.02, look.hair, 0, headH * 0.88, 0));
    } else if (look.hairStyle === 'bun') {
        head.add(bx(headW * 1.02, headH * 0.34, headW * 1.02, look.hair, 0, headH * 0.84, 0));
        head.add(bx(headW * 0.36, headH * 0.3, headW * 0.36, look.hair, 0, headH * 0.5, -headW * 0.52));
    } else if (look.hairStyle === 'parted') {
        // A side parting: the cap sits a touch lower on one side and a fringe
        // comes down over the brow.
        head.add(bx(headW * 1.02, headH * 0.3, headW * 1.02, look.hair, 0, headH * 0.87, 0));
        head.add(bx(headW * 0.42, headH * 0.22, headW * 0.16, look.hair, headW * 0.24, headH * 0.72, headW * 0.44));
    } else if (look.hairStyle === 'sides') {
        // Long hair: over the crown, down the back, and down both sides of the
        // face, past the jaw.
        head.add(bx(headW * 1.02, headH * 0.26, headW * 1.02, look.hair, 0, headH * 0.9, 0));
        head.add(bx(headW * 1.02, headH * 0.62, headW * 0.2, look.hair, 0, headH * 0.58, -headW * 0.42));
        for (const side of [-1, 1]) {
            // Down both cheeks, in front of the ears as well as behind them, so it
            // reads as long hair from the front and not as a hat.
            head.add(bx(headW * 0.2, headH * 0.72, headW * 0.98, look.hair, side * headW * 0.46, headH * 0.54, 0));
        }
    } else if (look.hairStyle === 'crop') {
        head.add(bx(headW * 1.0, headH * 0.24, headW * 1.0, look.hair, 0, headH * 0.9, 0));
        // Longer at the back, for the one with long hair.
        head.add(bx(headW * 1.0, headH * 0.5, headW * 0.22, look.hair, 0, headH * 0.6, -headW * 0.42));
    }
    const faceZ = headW * 0.5;
    // Eyes, brows, nose, mouth: the whole of a face on one flat side of a cube.
    const eyeY = headH * 0.58;
    const eyeX = headW * 0.2;
    head.add(bx(headW * 0.15, headH * 0.11, 0.02, '#2f2620', -eyeX, eyeY, faceZ));
    head.add(bx(headW * 0.15, headH * 0.11, 0.02, '#2f2620', eyeX, eyeY, faceZ));
    // Brows. Tilted down at the middle they are a frown, which is all a frown is.
    for (const side of [-1, 1]) {
        const brow = bx(headW * 0.17, headH * 0.055, 0.02, '#2f2620', side * eyeX, headH * 0.68, faceZ + 0.005);
        brow.rotation.z = look.frown ? side * 0.26 : 0;
        head.add(brow);
    }
    head.add(bx(headW * 0.13, headH * 0.1, 0.03, look.skin, 0, headH * 0.44, faceZ + 0.012));
    if (look.moustache) {
        head.add(bx(headW * 0.36, headH * 0.06, 0.03, '#3a2b22', 0, headH * 0.34, faceZ + 0.02));
    }
    // A mouth: small, and lower on the face than the nose by a good margin, so it
    // is a mouth and not a second moustache.
    head.add(bx(headW * 0.16, headH * 0.04, 0.02, '#8a5c48', 0, headH * 0.22, faceZ + 0.005));
    if (look.glasses) {
        // Spectacles: a frame round each eye and a bridge, not a bar across the
        // face, which reads as a moustache.
        for (const side of [-1, 1]) {
            const x = side * eyeX;
            head.add(bx(headW * 0.3, headH * 0.03, 0.03, '#2f2620', x, eyeY + headH * 0.1, faceZ + 0.02));
            head.add(bx(headW * 0.3, headH * 0.03, 0.03, '#2f2620', x, eyeY - headH * 0.1, faceZ + 0.02));
            head.add(bx(headW * 0.03, headH * 0.23, 0.03, '#2f2620', side * (eyeX + headW * 0.135), eyeY, faceZ + 0.02));
        }
        head.add(bx(headW * 0.12, headH * 0.03, 0.03, '#2f2620', 0, eyeY, faceZ + 0.02));
    }
    g.add(head);

    g.userData.limbs = { armL, armR, legL, legR, body } as Limbs;
    return g;
}

/** A chair, for the man who sits in it. */
export function buildChair(): THREE.Group {
    const g = new THREE.Group();
    g.add(bx(0.86, 0.12, 0.8, '#8a5a3c', 0, 0.46, 0));
    g.add(bx(0.86, 0.34, 0.12, '#8a5a3c', 0, 0.62, -0.34));
    g.add(bx(0.12, 0.46, 0.12, '#6b4630', -0.34, 0.23, -0.3));
    g.add(bx(0.12, 0.46, 0.12, '#6b4630', 0.34, 0.23, -0.3));
    g.add(bx(0.12, 0.46, 0.12, '#6b4630', -0.34, 0.23, 0.3));
    g.add(bx(0.12, 0.46, 0.12, '#6b4630', 0.34, 0.23, 0.3));
    return g;
}
