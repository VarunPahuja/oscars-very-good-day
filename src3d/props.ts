// Room dressing, built from the same prop list the 2D build draws.
//
// Chunky boxes, flat colours, nothing smooth. One switch on the prop kind, so
// moving a bed or adding a lamp is a change in the layout data, not here.

import * as THREE from 'three';
import { PROPS, PropKind } from '../src/game/content/layout';
import { P } from '../src/game/palette';
import { buildChair } from './people';

const mat = (color: string) => new THREE.MeshLambertMaterial({ color: new THREE.Color(color) });

function block(
    w: number, h: number, d: number, color: string, x: number, y: number, z: number,
): THREE.Mesh {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
}

/** One prop, centred on its tile position. Origin is the floor at its centre. */
function buildProp(kind: PropKind, x: number, z: number): THREE.Group | null {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    switch (kind) {
        case 'bed':
        case 'cot': {
            const w = kind === 'bed' ? 2.0 : 1.7;
            const d = kind === 'bed' ? 2.9 : 2.4;
            g.add(block(w, 0.36, d, P.floorLine, 0, 0.18, 0));
            g.add(block(w - 0.2, 0.24, d - 0.24, P.paper, 0, 0.46, 0));
            g.add(block(w - 0.4, 0.16, 0.6, P.paperEdge, 0, 0.6, -d / 2 + 0.45));
            g.add(block(w, 0.5, 0.16, P.floor3, 0, 0.3, -d / 2));
            return g;
        }
        case 'chair': {
            const chair = buildChair();
            g.add(chair);
            return g;
        }
        case 'sofa': {
            g.add(block(2.4, 0.42, 0.95, P.carpet2, 0, 0.3, 0));
            g.add(block(2.4, 0.5, 0.2, P.carpet, 0, 0.6, -0.38));
            g.add(block(0.2, 0.42, 0.95, P.carpet, -1.1, 0.5, 0));
            g.add(block(0.2, 0.42, 0.95, P.carpet, 1.1, 0.5, 0));
            return g;
        }
        case 'table': {
            g.add(block(1.8, 0.12, 1.1, P.floor2, 0, 0.66, 0));
            for (const [dx, dz] of [[-0.75, -0.42], [0.75, -0.42], [-0.75, 0.42], [0.75, 0.42]]) {
                g.add(block(0.12, 0.6, 0.12, P.floorLine, dx, 0.3, dz));
            }
            return g;
        }
        case 'tv': {
            g.add(block(1.3, 0.42, 0.5, P.floor3, 0, 0.21, 0));
            g.add(block(1.5, 0.9, 0.2, '#2f2620', 0, 0.88, 0));
            // The screen faces the room, not the wall.
            g.add(block(1.26, 0.66, 0.06, '#7fc7d6', 0, 0.88, -0.12));
            return g;
        }
        case 'counter': {
            g.add(block(2.6, 0.9, 0.8, P.paper, 0, 0.45, 0));
            g.add(block(2.7, 0.1, 0.9, P.stone, 0, 0.95, 0));
            return g;
        }
        case 'fridge': {
            g.add(block(1.0, 1.9, 0.9, '#dfe7ea', 0, 0.95, 0));
            g.add(block(0.1, 0.7, 0.06, '#b9c4c8', 0.3, 1.3, 0.48));
            return g;
        }
        case 'wardrobe': {
            g.add(block(1.8, 2.0, 0.7, P.floor3, 0, 1.0, 0));
            g.add(block(0.06, 1.6, 0.06, P.floorLine, 0.1, 1.0, 0.38));
            return g;
        }
        case 'bench': {
            g.add(block(1.8, 0.12, 0.5, P.floor2, 0, 0.45, 0));
            for (const dx of [-0.7, 0.7]) g.add(block(0.14, 0.45, 0.44, P.floorLine, dx, 0.22, 0));
            return g;
        }
        case 'bowl': {
            g.add(block(0.5, 0.2, 0.5, '#9fb8c9', 0, 0.1, 0));
            g.add(block(0.3, 0.08, 0.3, P.soil2, 0, 0.22, 0));
            return g;
        }
        case 'basket': {
            g.add(block(0.7, 0.5, 0.7, '#b98a5a', 0, 0.25, 0));
            return g;
        }
        case 'lamp': {
            g.add(block(0.12, 1.6, 0.12, P.stoneDark, 0, 0.8, 0));
            g.add(block(0.6, 0.4, 0.6, P.sparkle, 0, 1.75, 0));
            return g;
        }
        case 'pillow': {
            g.add(block(0.8, 0.24, 0.6, P.paper, 0, 0.12, 0));
            return g;
        }
        default:
            return null;
    }
}

/** Everything in the prop list, in world coordinates. */
export function buildProps(
    wx: (t: number) => number,
    wz: (t: number) => number,
    skip?: (p: { kind: PropKind; x: number; y: number }) => boolean,
): THREE.Group {
    const all = new THREE.Group();
    for (const p of PROPS) {
        if (skip && skip(p)) continue;
        const g = buildProp(p.kind, wx(p.x), wz(p.y));
        if (g) {
            // Named so a thing in a frame can be identified rather than guessed.
            g.name = p.kind + '@' + p.x + ',' + p.y;
            all.add(g);
        }
    }
    return all;
}

/** One prop on its own, for the ones the 3D build places by hand. */
export function oneProp(kind: PropKind, x: number, z: number, rotY = 0): THREE.Group | null {
    const g = buildProp(kind, x, z);
    if (g) g.rotation.y = rotY;
    return g;
}
