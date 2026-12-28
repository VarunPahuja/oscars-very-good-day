import { P } from './palette';
import {
    BUSHES, DIG_SPOTS, GARDEN, HOUSE, LANDMARKS, MAP_H, MAP_W, PATHS, POND, PROPS, SMELLS,
    TILE, TREES, WORLD_H, WORLD_W,
} from './content/layout';

export { TILE, WORLD_H, WORLD_W, MAP_W, MAP_H };

export interface Prop {
    x: number;
    y: number;
    kind: 'tree' | 'bush' | 'bench' | 'lamp' | 'bowl' | 'bed' | 'tv' | 'fence';
    variant: number;
}

export interface Spot {
    x: number;
    y: number;
    item: string;
    label: string;
}

export interface Smell {
    x: number;
    y: number;
    line: string;
}

export interface World {
    solid: Uint8Array;
    props: Prop[];
    ground: HTMLCanvasElement;
    spots: Spot[];
    smells: Smell[];
    bedSpot: { x: number; y: number };
    bowlSpot: { x: number; y: number };
    pond: { x: number; y: number; rx: number; ry: number };
    ballHome: { x: number; y: number };
    houseDoor: { x: number; y: number };
}

function mulberry(seed: number): () => number {
    let a = seed;
    return () => {
        a |= 0;
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function ell(
    g: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string,
): void {
    g.fillStyle = c;
    const r = Math.round(ry);
    for (let dy = -r; dy <= r; dy++) {
        const k = 1 - (dy * dy) / (ry * ry);
        if (k <= 0) continue;
        const w = Math.round(rx * Math.sqrt(k));
        if (w <= 0) continue;
        g.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2, 1);
    }
}

// Everything here comes from content/layout.ts: nothing in this file decides
// where a thing is, only how it is built and drawn.
export function buildWorld(): World {
    const solid = new Uint8Array(MAP_W * MAP_H);
    const setSolid = (tx: number, ty: number, v: number): void => {
        if (tx < 0 || ty < 0 || tx >= MAP_W || ty >= MAP_H) return;
        solid[ty * MAP_W + tx] = v;
    };

    // The house and the garden are fenced rectangles with a gap for the door.
    for (const region of [HOUSE, GARDEN]) {
        for (let ty = region.y0; ty <= region.y1; ty++) {
            for (let tx = region.x0; tx <= region.x1; tx++) {
                const edge = tx === region.x0 || tx === region.x1
                    || ty === region.y0 || ty === region.y1;
                if (edge) setSolid(tx, ty, 1);
            }
        }
        for (const [dx, dy] of region.door) setSolid(dx, dy, 0);
    }

    // The pond, as an ellipse of solid water.
    const pond = { x: POND.tx * TILE, y: POND.ty * TILE, rx: POND.rx * TILE, ry: POND.ry * TILE };
    for (let ty = 0; ty < MAP_H; ty++) {
        for (let tx = 0; tx < MAP_W; tx++) {
            const dx = (tx * TILE + TILE / 2 - pond.x) / pond.rx;
            const dy = (ty * TILE + TILE / 2 - pond.y) / pond.ry;
            if (dx * dx + dy * dy < 1) setSolid(tx, ty, 1);
        }
    }

    const props: Prop[] = [];
    for (const [tx, ty] of TREES) {
        setSolid(tx, ty, 1);
        props.push({ x: tx * TILE + TILE / 2, y: ty * TILE + TILE, kind: 'tree', variant: tx % 2 });
    }
    for (const [tx, ty] of BUSHES) {
        setSolid(tx, ty, 1);
        props.push({ x: tx * TILE + TILE / 2, y: ty * TILE + TILE, kind: 'bush', variant: 0 });
    }
    for (const p of PROPS) {
        props.push({ x: p.x * TILE, y: p.y * TILE, kind: p.kind, variant: 0 });
    }
    // A fence round the garden, with its own gap at the front.
    for (let tx = GARDEN.x0; tx <= GARDEN.x1; tx += 1) {
        props.push({ x: tx * TILE + TILE / 2, y: GARDEN.y0 * TILE + TILE, kind: 'fence', variant: 0 });
        props.push({ x: tx * TILE + TILE / 2, y: GARDEN.y1 * TILE + TILE, kind: 'fence', variant: 0 });
    }
    for (let ty = GARDEN.y0 + 2; ty <= GARDEN.y1; ty += 1) {
        props.push({ x: GARDEN.x0 * TILE + TILE, y: ty * TILE + TILE, kind: 'fence', variant: 0 });
        props.push({ x: GARDEN.x1 * TILE + TILE, y: ty * TILE + TILE, kind: 'fence', variant: 0 });
    }

    const spots: Spot[] = DIG_SPOTS.map((d) => ({
        x: d.x * TILE, y: d.y * TILE, item: d.item, label: d.item,
    }));

    const smells: Smell[] = SMELLS.map((s) => ({ x: s.x * TILE, y: s.y * TILE, line: s.line }));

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
        houseDoor: { x: LANDMARKS.houseDoor.x * TILE, y: LANDMARKS.houseDoor.y * TILE },
    };
}

export function isSolid(world: World, x: number, y: number): boolean {
    const tx = Math.floor(x / TILE);
    const ty = Math.floor(y / TILE);
    if (tx < 0 || ty < 0 || tx >= MAP_W || ty >= MAP_H) return true;
    return world.solid[ty * MAP_W + tx] === 1;
}

function renderGround(
    solid: Uint8Array, rand: () => number,
    pond: { x: number; y: number; rx: number; ry: number }, spots: Spot[],
): HTMLCanvasElement {
    const cv = document.createElement('canvas');
    cv.width = WORLD_W;
    cv.height = WORLD_H;
    const g = cv.getContext('2d');
    if (!g) return cv;
    g.imageSmoothingEnabled = false;

    const rect = (x: number, y: number, w: number, h: number, c: string): void => {
        g.fillStyle = c;
        g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };

    // Grass.
    rect(0, 0, WORLD_W, WORLD_H, P.grass1);
    for (let i = 0; i < 260; i++) {
        ell(g, rand() * WORLD_W, rand() * WORLD_H, 8 + rand() * 22, 5 + rand() * 12,
            rand() > 0.5 ? P.grass2 : P.grass1);
    }
    for (let i = 0; i < 220; i++) {
        ell(g, rand() * WORLD_W, rand() * WORLD_H, 4 + rand() * 8, 3 + rand() * 5, P.grass2);
    }
    // Tufts: three blades each, lighter at the tip.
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

    // Paths, as a fat round-capped stroke.
    const mask = document.createElement('canvas');
    mask.width = WORLD_W;
    mask.height = WORLD_H;
    const m = mask.getContext('2d');
    if (m) {
        m.fillStyle = '#ffffff';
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
        const pathCv = document.createElement('canvas');
        pathCv.width = WORLD_W;
        pathCv.height = WORLD_H;
        const pc = pathCv.getContext('2d');
        if (pc) {
            pc.fillStyle = P.path;
            pc.fillRect(0, 0, WORLD_W, WORLD_H);
            pc.globalCompositeOperation = 'destination-in';
            pc.drawImage(mask, 0, 0);
            g.drawImage(pathCv, 0, 0);
        }
        // Speckle and a darker rim.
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

    // Garden beds.
    for (let row = 0; row < 3; row++) {
        const y = (6.5 + row * 3) * TILE;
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

    // House floor.
    const fx = (HOUSE.x0 + 1) * TILE;
    const fy = (HOUSE.y0 + 1) * TILE;
    const fw = (HOUSE.x1 - HOUSE.x0 - 1) * TILE;
    const fh = (HOUSE.y1 - HOUSE.y0 - 1) * TILE;
    rect(fx, fy, fw, fh, P.floor);
    for (let y = fy; y < fy + fh; y += 9) {
        rect(fx, y, fw, 1, P.floorLine);
        for (let x = fx + ((y / 9) % 2 === 0 ? 0 : 26); x < fx + fw; x += 52) {
            rect(x, y, 1, 9, P.floorLine);
        }
    }
    // Rug.
    rect(8.5 * TILE, 8.2 * TILE, 4 * TILE, 2.6 * TILE, P.woodLight);
    rect(8.5 * TILE + 1, 8.2 * TILE + 1, 4 * TILE - 2, 2.6 * TILE - 2, P.pathEdge);
    rect(8.5 * TILE + 3, 8.2 * TILE + 3, 4 * TILE - 6, 2.6 * TILE - 6, P.woodLight);
    for (let x = 8.5 * TILE + 6; x < 12.5 * TILE - 5; x += 7) rect(x, 8.2 * TILE + 3, 1, 2.6 * TILE - 6, P.path2);
    // Doormat and a picture on the wall.
    rect(9 * TILE + 2, 13 * TILE + 2, 2 * TILE - 4, 6, P.path2);
    rect(6 * TILE + 2, HOUSE.y0 * TILE + 4, 12, 8, P.woodDark);
    rect(6 * TILE + 3, HOUSE.y0 * TILE + 5, 10, 6, P.sky);
    rect(6 * TILE + 5, HOUSE.y0 * TILE + 8, 6, 3, P.leaf2);

    // Walls: a thick shell with a lit top edge and a baseboard.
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
    // Doorway.
    rect(9 * TILE, HOUSE.y1 * TILE, 2 * TILE, TILE, P.floor2);
    rect(9 * TILE, HOUSE.y1 * TILE + TILE - 3, 2 * TILE, 3, P.wood);
    rect(9 * TILE, HOUSE.y1 * TILE, 2, TILE, P.woodDark);
    rect(11 * TILE - 2, HOUSE.y1 * TILE, 2, TILE, P.woodDark);

    // Pond.
    for (let a = 0; a < 80; a++) {
        const ang = (a / 80) * Math.PI * 2;
        ell(g, pond.x + Math.cos(ang) * pond.rx, pond.y + Math.sin(ang) * pond.ry, 3, 2, P.waterShallow);
    }
    ell(g, pond.x, pond.y, pond.rx - 2, pond.ry - 2, P.water);
    ell(g, pond.x + 8, pond.y + 6, pond.rx - 20, pond.ry - 16, P.water2);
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

    // Flowers and rocks.
    for (let i = 0; i < 220; i++) {
        const x = Math.floor(rand() * WORLD_W);
        const y = Math.floor(rand() * WORLD_H);
        if (isSolidPixel(solid, x, y)) continue;
        const c = rand();
        const col = c > 0.66 ? P.heart : c > 0.33 ? P.sparkle : '#bda0d8';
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
        ell(g, x, y, 4, 2.6, P.pathEdge);
        ell(g, x - 1, y - 1, 2.6, 1.4, P.path2);
    }

    // Dig spots, quiet until sniffed.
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

function isSolidPixel(solid: Uint8Array, x: number, y: number): boolean {
    const tx = Math.floor(x / TILE);
    const ty = Math.floor(y / TILE);
    if (tx < 0 || ty < 0 || tx >= MAP_W || ty >= MAP_H) return true;
    return solid[ty * MAP_W + tx] === 1;
}
