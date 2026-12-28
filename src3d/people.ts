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
    hairStyle: 'bald' | 'cap' | 'bun' | 'crop';
    glasses?: boolean;
    saree?: boolean;
    apron?: string;
}

const BUILD_H: Record<Build, number> = { thin: 1.85, regular: 1.8, stocky: 1.72, small: 1.42 };
const BUILD_W: Record<Build, number> = { thin: 0.44, regular: 0.52, stocky: 0.62, small: 0.4 };

function bx(
    w: number, h: number, d: number, color: string, x: number, y: number, z: number,
): THREE.Mesh {
    const m = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshLambertMaterial({ color: new THREE.Color(color) }),
    );
    m.position.set(x, y, z);
    m.castShadow = true;
    return m;
}

/**
 * A person, origin at their feet. Standing is about 1.8 units tall, which is a
 * head above Oscar and reads at a glance.
 */
export function buildHuman(look: Look, pose: Pose): THREE.Group {
    const g = new THREE.Group();
    const h = BUILD_H[look.build];
    const w = BUILD_W[look.build];
    const seated = pose === 'sit';

    // Seated, he sits on the chair's seat rather than on the floor: the torso
    // starts at seat height so his head clears the chair back.
    const seatH = 0.46;
    const legH = seated ? 0 : h * 0.46;
    const torsoH = h * (seated ? 0.4 : 0.34);
    const headH = h * 0.2;
    const torsoY = (seated ? seatH : 0) + torsoH / 2;

    if (seated) {
        // Thighs forward, shins down: a person in a chair, not a person sunk
        // into the floor.
        const thigh = bx(w * 0.4, 0.18, 0.62, look.shirtDark, -w * 0.22, seatH + 0.06, 0.3);
        const thigh2 = bx(w * 0.4, 0.18, 0.62, look.shirtDark, w * 0.22, seatH + 0.06, 0.3);
        const shin = bx(w * 0.32, seatH - 0.02, 0.18, look.shirtDark, -w * 0.22, (seatH - 0.02) / 2, 0.58);
        const shin2 = bx(w * 0.32, seatH - 0.02, 0.18, look.shirtDark, w * 0.22, (seatH - 0.02) / 2, 0.58);
        const foot = bx(w * 0.34, 0.12, 0.26, '#2f2620', -w * 0.22, 0.06, 0.7);
        const foot2 = bx(w * 0.34, 0.12, 0.26, '#2f2620', w * 0.22, 0.06, 0.7);
        g.add(thigh, thigh2, shin, shin2, foot, foot2);
    } else {
        const leg = bx(w * 0.34, legH, w * 0.34, look.shirtDark, -w * 0.22, legH / 2, 0);
        const leg2 = bx(w * 0.34, legH, w * 0.34, look.shirtDark, w * 0.22, legH / 2, 0);
        const foot = bx(w * 0.36, 0.14, w * 0.52, '#2f2620', -w * 0.22, 0.07, 0.06);
        const foot2 = bx(w * 0.36, 0.14, w * 0.52, '#2f2620', w * 0.22, 0.07, 0.06);
        g.add(leg, leg2, foot, foot2);
    }

    const torso = bx(w, torsoH, w * 0.62, look.shirt, 0, torsoY, 0);
    g.add(torso);
    if (look.saree) {
        // A fall of cloth over one shoulder and down the front.
        g.add(bx(w * 0.34, torsoH * 1.5, w * 0.5, look.shirtDark, -w * 0.3, torsoY - torsoH * 0.2, 0.02));
    }
    if (look.apron) {
        g.add(bx(w * 0.72, torsoH * 0.8, w * 0.66, look.apron, 0, torsoY - torsoH * 0.1, 0.01));
    }

    const headY = torsoY + torsoH / 2 + headH / 2;
    const head = bx(w * 0.74, headH, w * 0.68, look.skin, 0, headY, 0);
    g.add(head);
    if (look.hairStyle === 'cap') {
        g.add(bx(w * 0.78, headH * 0.34, w * 0.7, look.hair, 0, headY + headH * 0.4, -0.02));
    } else if (look.hairStyle === 'bun') {
        g.add(bx(w * 0.78, headH * 0.42, w * 0.7, look.hair, 0, headY + headH * 0.36, -0.02));
        g.add(bx(w * 0.3, headH * 0.3, w * 0.3, look.hair, 0, headY + headH * 0.1, -w * 0.42));
    } else if (look.hairStyle === 'crop') {
        g.add(bx(w * 0.76, headH * 0.3, w * 0.68, look.hair, 0, headY + headH * 0.42, 0));
    }
    // A face, so a person reads as a person at playing distance: two eyes and
    // a nose on the front of the head, whatever else the look has.
    const faceZ = w * 0.37;
    g.add(bx(w * 0.12, 0.09, 0.04, '#2f2620', -w * 0.2, headY + headH * 0.12, faceZ));
    g.add(bx(w * 0.12, 0.09, 0.04, '#2f2620', w * 0.2, headY + headH * 0.12, faceZ));
    g.add(bx(w * 0.1, 0.12, 0.06, look.skin, 0, headY - headH * 0.05, faceZ + 0.02));
    if (look.glasses) {
        g.add(bx(w * 0.62, 0.07, 0.05, '#2f2620', 0, headY + headH * 0.12, faceZ + 0.01));
    }

    // Arms. Seated, the hands rest on the knees; standing, they hang.
    const armY = torsoY + torsoH * 0.1;
    const armLen = torsoH * 0.95;
    if (seated) {
        const armL = bx(w * 0.26, armLen * 0.8, w * 0.26, look.shirt, -w * 0.58, armY, 0.1);
        armL.rotation.x = -0.9;
        const armR = bx(w * 0.26, armLen * 0.8, w * 0.26, look.shirt, w * 0.58, armY, 0.1);
        armR.rotation.x = -0.9;
        g.add(armL, armR);
    } else {
        g.add(bx(w * 0.26, armLen, w * 0.26, look.shirt, -w * 0.6, armY - armLen * 0.1, 0));
        g.add(bx(w * 0.26, armLen, w * 0.26, look.shirt, w * 0.6, armY - armLen * 0.1, 0));
    }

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
