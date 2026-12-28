import { P } from './palette';
import {
    BUSHES, DIG_SPOTS, GARDEN, HOUSE, LANDMARKS, MAP_H, MAP_W, PATHS, PILLOWS, POND, PROPS,
    ROOMS, ROOM_DOORS, SMELLS, TILE, TRACKS, TREES, WORLD_H, WORLD_W, type PropKind, type Room,
} from './content/layout';

export { TILE, WORLD_H, WORLD_W, MAP_W, MAP_H };

export interface Prop {
    x: number;
    y: number;
    kind: PropKind | 'tree' | 'bush' | 'fence' | 'rock';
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
    pillows: { x: number; y: number }[];
    rooms: Room[];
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

const isDoor = (tx: number, ty: number, list: [number, number][]): boolean =>
    list.some(([dx, dy]) => dx === tx && dy === ty);

// Everything here comes from content/layout.ts: nothing in this file decides
// where a thing is, only how it is built and drawn.
export function buildWorld(): World {
    const solid = new Uint8Array(MAP_W * MAP_H);
    const setSolid = (tx: number, ty: number, v: number): void => {
        if (tx < 0 || ty < 0 || tx >= MAP_W || ty >= MAP_H) return;
        solid[ty * MAP_W + tx] = v;
    };

    // The house and the garden are walled rectangles with a gap for the door.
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

    // The walls between rooms, with a doorway cut in each.
    for (const room of ROOMS) {
        for (let ty = room.y0; ty <= room.y1; ty++) {
            for (let tx = room.x0; tx <= room.x1; tx++) {
                const edge = tx === room.x0 || tx === room.x1
                    || ty === room.y0 || ty === room.y1;
                if (!edge) continue;
                if (isDoor(tx, ty, ROOM_DOORS)) continue;
                if (isDoor(tx, ty, HOUSE.door)) continue;
                setSolid(tx, ty, 1);
            }
        }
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
    for (const p of PILLOWS) {
        props.push({ x: p.x * TILE, y: p.y * TILE, kind: 'pillow', variant: 0 });
    }
    // A fence round the garden, with its own gap at the front.
    for (let tx = GARDEN.x0; tx <= GARDEN.x1; tx += 1) {
        if (tx === GARDEN.door[0][0] || tx === GARDEN.door[1][0]) continue;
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

    /* ---------------------------------------------------------------- grass */

    // Counts scale with the area, so growing the map keeps the same density of
    // grass, earth and tufts instead of thinning them out.
    const density = (MAP_W * MAP_H) / (104 * 78);
    const n = (base: number): number => Math.round(base * density);

    rect(0, 0, WORLD_W, WORLD_H, P.grass1);
    // Wide, soft patches, so the ground reads as fields rather than one colour.
    for (let i = 0; i < n(520); i++) {
        const tone = rand();
        ell(g, rand() * WORLD_W, rand() * WORLD_H, 10 + rand() * 30, 6 + rand() * 16,
            tone > 0.72 ? P.grass2 : tone > 0.44 ? P.grass1 : tone > 0.2 ? P.meadow : P.grass4);
    }
    for (let i = 0; i < n(300); i++) {
        ell(g, rand() * WORLD_W, rand() * WORLD_H, 4 + rand() * 10, 3 + rand() * 6, P.grass2);
    }
    // Bare earth, where feet have worn it through.
    for (let i = 0; i < n(90); i++) {
        const x = rand() * WORLD_W;
        const y = rand() * WORLD_H;
        ell(g, x, y, 6 + rand() * 16, 4 + rand() * 9, P.dirt);
        ell(g, x - 2, y - 1, 4 + rand() * 8, 2 + rand() * 4, P.dirtDark);
    }
    // Tufts: three blades each, lighter at the tip.
    for (let i = 0; i < n(6000); i++) {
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

    /* ---------------------------------------------------------------- paths */

    const mask = document.createElement('canvas');
    mask.width = WORLD_W;
    mask.height = WORLD_H;
    const m = mask.getContext('2d');
    const pathData = (radius: number, list: [number, number][][]): Uint8ClampedArray | null => {
        if (!m) return null;
        m.clearRect(0, 0, WORLD_W, WORLD_H);
        m.fillStyle = '#ffffff';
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

    const paintPath = (radius: number, list: [number, number][][], base: string, fleck: string): void => {
        const data = pathData(radius, list);
        if (!data || !m) return;
        const pathCv = document.createElement('canvas');
        pathCv.width = WORLD_W;
        pathCv.height = WORLD_H;
        const pc = pathCv.getContext('2d');
        if (!pc) return;
        pc.fillStyle = base;
        pc.fillRect(0, 0, WORLD_W, WORLD_H);
        pc.globalCompositeOperation = 'destination-in';
        pc.drawImage(mask, 0, 0);
        g.drawImage(pathCv, 0, 0);
        // Speckle and a darker rim.
        for (let i = 0; i < n(9000); i++) {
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

    // Stepping stones where the paths cross the open field.
    for (let i = 0; i < n(70); i++) {
        const x = Math.round(rand() * WORLD_W);
        const y = Math.round(rand() * WORLD_H);
        if (isSolidPixel(solid, x, y)) continue;
        ell(g, x, y, 3 + rand() * 3, 2 + rand() * 2, P.stone);
        ell(g, x - 1, y - 1, 2, 1, P.stone2);
    }

    /* --------------------------------------------------------------- garden */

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

    /* ---------------------------------------------------------------- house */

    // Room floors, each its own material, so six rooms do not look like one.
    const floorStyles: Record<Room['floor'], [string, string, string]> = {
        wood: [P.floor, P.floor2, P.floorLine],
        oak: [P.floor3, P.floor2, P.floorLine],
        tile: [P.tileA, P.tileB, P.stone2],
        carpet: [P.carpet, P.carpet2, P.carpet2],
        dark: [P.floor2, P.floor3, P.floorLine],
    };
    for (const room of ROOMS) {
        const fx = (room.x0 + 1) * TILE;
        const fy = (room.y0 + 1) * TILE;
        const fw = (room.x1 - room.x0 - 1) * TILE;
        const fh = (room.y1 - room.y0 - 1) * TILE;
        const [base, alt, line] = floorStyles[room.floor];
        rect(fx, fy, fw, fh, base);
        if (room.floor === 'tile') {
            for (let y = fy; y < fy + fh; y += TILE) {
                for (let x = fx; x < fx + fw; x += TILE) {
                    if (((x / TILE) + (y / TILE)) % 2 === 0) rect(x, y, TILE, TILE, alt);
                }
            }
        } else if (room.floor === 'carpet') {
            for (let y = fy + 4; y < fy + fh; y += 12) rect(fx, y, fw, 1, line);
            for (let x = fx + 6; x < fx + fw; x += 14) rect(x, fy, 1, fh, line);
        } else {
            for (let y = fy; y < fy + fh; y += 9) {
                rect(fx, y, fw, 1, line);
                for (let x = fx + ((y / 9) % 2 === 0 ? 0 : 26); x < fx + fw; x += 52) {
                    rect(x, y, 1, 9, line);
                }
            }
        }
    }

    // A rug per room, so the floors are not all one warm brown.
    const rugColours: Record<string, [string, string]> = {
        blue: [P.rugBlue, P.rugBlueDark],
        red: [P.rugRed, P.rugRedDark],
        green: [P.rugGreen, P.rugGreenDark],
        plum: [P.rugPlum, P.rugPlumDark],
        sand: [P.rugSand, P.rugSandDark],
    };
    for (const room of ROOMS) {
        if (!room.rug) continue;
        const [base, dark] = rugColours[room.rug];
        const cx = ((room.x0 + room.x1) / 2) * TILE;
        const cy = ((room.y0 + room.y1) / 2) * TILE;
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

    // Doormat inside the front door.
    rect(17 * TILE + 2, 23 * TILE + 4, 2 * TILE - 4, 8, P.path2);

    // The shell: a thick wall with a lit top edge, a baseboard and a roof.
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

    // Interior walls between rooms, drawn a little thinner than the shell.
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

    // Doorways: a threshold, so a gap in a wall reads as a way through.
    for (const [tx, ty] of ROOM_DOORS) {
        rect(tx * TILE, ty * TILE, TILE, TILE, P.floor2);
        rect(tx * TILE, ty * TILE + TILE - 3, TILE, 3, P.floorLine);
    }
    // The front door: a threshold through both rows of the opening.
    const doorTop = HOUSE.y1 * TILE - TILE;
    rect(17 * TILE, doorTop, 2 * TILE, TILE * 2, P.floor2);
    rect(17 * TILE, doorTop + TILE * 2 - 3, 2 * TILE, 3, P.wood);
    rect(17 * TILE, doorTop, 2, TILE * 2, P.woodDark);
    rect(19 * TILE - 2, doorTop, 2, TILE * 2, P.woodDark);

    // Garden gate threshold.
    rect(GARDEN.door[0][0] * TILE, GARDEN.y1 * TILE, 2 * TILE, TILE, P.path);

    /* ----------------------------------------------------------------- pond */

    for (let a = 0; a < 100; a++) {
        const ang = (a / 100) * Math.PI * 2;
        ell(g, pond.x + Math.cos(ang) * pond.rx, pond.y + Math.sin(ang) * pond.ry, 3, 2, P.waterShallow);
    }
    ell(g, pond.x, pond.y, pond.rx - 2, pond.ry - 2, P.water);
    ell(g, pond.x + 8, pond.y + 6, pond.rx - 24, pond.ry - 18, P.water2);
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

    /* ------------------------------------------------------ flowers, rocks */

    for (let i = 0; i < 420; i++) {
        const x = Math.floor(rand() * WORLD_W);
        const y = Math.floor(rand() * WORLD_H);
        if (isSolidPixel(solid, x, y)) continue;
        const c = rand();
        const col = c > 0.7 ? P.heart : c > 0.5 ? P.sparkle : c > 0.3 ? '#bda0d8' : '#f2b0c0';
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
        ell(g, x, y, 4, 2.6, P.stoneDark);
        ell(g, x - 1, y - 1, 2.6, 1.4, P.stone2);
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
