// The map, once. Drawn from the shared layout, so both builds show the same
// place with the same names in the same spots.

import { P } from '../game/palette';
import { drawText, textWidth } from '../game/font';
import { GARDEN, HOUSE, MAP_H, MAP_W, PATHS, POND, ROOMS, TREES } from '../game/content/layout';

export interface MapData {
    /** Where the six things are, in tiles, and whether they are found. */
    spots: { x: number; y: number; found: boolean }[];
    /** Everyone who is about, in tiles. `mine` is the one with the ring. */
    people: { x: number; y: number; shirt: string; mine: boolean }[];
    /** Oscar, in tiles. */
    player: { x: number; y: number };
    items: string[];
    found: Record<string, boolean>;
    touch: boolean;
    title: string;
    here: string;
    close: string;
    key: string;
}

/** A title too wide for the buffer is closed up rather than wrapped. */
function drawTightTitle(ctx: CanvasRenderingContext2D, w: number, text: string, y: number, color: string, shadow: string): void {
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

/**
 * The map. The same key as the 2D build (M), the same layout data the world is
 * built from, so it can never drift out of date: the house with its rooms, the
 * garden, the pond, the woods, the six places something is buried, everyone
 * who is about, and him on top of it all.
 */
export function drawMap(ctx: CanvasRenderingContext2D, w: number, h: number, u: number, data: MapData): void {
    ctx.clearRect(0, 0, w, h);
    // While the map is open it is the only thing on screen.
    ctx.fillStyle = P.ink;
    ctx.fillRect(0, 0, w, h);

    const narrow = w < 170;
    const dot = Math.max(2, Math.round(w / 90));
    const pad = narrow ? 2 : 6;
    const slot = (narrow ? 9 : 10) * u;
    const stripH = 14;

    // Everything is laid out as one block and centred, so nothing is stranded
    // at the bottom of a tall screen.
    const titleH = 9;
    const legendH = 11;
    const gap = narrow ? 6 : 8;

    // Under the map: the legend and the way out. On a wide screen they share
    // one row, so the map keeps the height; on a phone they take two.
    const underRows = narrow ? 2 : 1;
    const availW = w - pad * 2;
    const availH = h - titleH - stripH - underRows * 10 - gap * 2 - 16;
    const k = Math.min(availW / MAP_W, availH / MAP_H);
    const mw = Math.max(8, Math.round(MAP_W * k));
    const mh = Math.max(6, Math.round(MAP_H * k));
    const blockH = titleH + gap + stripH + gap + mh + gap + underRows * 10;
    const ox = Math.round((w - mw) / 2);
    let oy = Math.round((h - blockH) / 2) + titleH + gap + stripH + gap;
    const detailed = mw >= 120;

    // The title, one line.
    drawTightTitle(ctx, w, data.title, Math.round((h - blockH) / 2), P.paper, 'rgba(47,38,32,0.6)');

    // The six things: a dot while still out there, a solid block once found.
    {
        const stripW = data.items.length * slot + 4;
        const sx = Math.round((w - stripW) / 2);
        const sy = Math.round((h - blockH) / 2) + titleH + gap;
        ctx.fillStyle = 'rgba(251,241,220,0.12)';
        ctx.fillRect(sx, sy, stripW, stripH);
        data.items.forEach((id, i) => {
            const bx = sx + 2 + i * slot;
            const by = sy + 3;
            if (data.found[id]) {
                ctx.fillStyle = P.paper;
                ctx.fillRect(bx, by, slot - 3, 8);
            } else {
                ctx.fillStyle = 'rgba(251,241,220,0.32)';
                ctx.fillRect(bx, by, slot - 3, 8);
                ctx.fillStyle = P.paper;
                ctx.fillRect(bx + 1, by + 3, slot - 5, 2);
            }
        });
    }

    ctx.fillStyle = P.paperEdge;
    ctx.fillRect(ox - 2, oy - 2, mw + 4, mh + 4);
    ctx.fillStyle = P.grass1;
    ctx.fillRect(ox, oy, mw, mh);

    const X = (tx: number): number => Math.round(ox + tx * k);
    const Y = (ty: number): number => Math.round(oy + ty * k);
    const box = (x0: number, y0: number, x1: number, y1: number, col: string): void => {
        ctx.fillStyle = col;
        ctx.fillRect(X(x0), Y(y0), Math.max(1, X(x1) - X(x0)), Math.max(1, Y(y1) - Y(y0)));
    };

    // The woods, so the place reads as grounds and not a lawn.
    for (const t of TREES) {
        const r = Math.max(1, Math.round(k * 0.9));
        ctx.fillStyle = P.leaf2;
        ctx.fillRect(X(t[0] + 0.5) - r, Y(t[1] + 0.5) - r, r * 2 + 1, r * 2 + 1);
    }

    // Paths, then the places sit on top of them.
    ctx.strokeStyle = P.path;
    ctx.lineWidth = Math.max(1, Math.round(k * 1.6));
    ctx.lineCap = 'round';
    for (const seg of PATHS) {
        ctx.beginPath();
        seg.forEach((pt, i) => {
            if (i === 0) ctx.moveTo(X(pt[0]), Y(pt[1]));
            else ctx.lineTo(X(pt[0]), Y(pt[1]));
        });
        ctx.stroke();
    }
    ctx.lineWidth = 1;

    // The pond.
    ctx.fillStyle = P.water;
    ctx.beginPath();
    ctx.ellipse(X(POND.tx), Y(POND.ty), Math.max(2, POND.rx * k), Math.max(1, POND.ry * k), 0, 0, Math.PI * 2);
    ctx.fill();

    // The garden and the house, with the rooms inside it.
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
        // Six rooms would be six pixels each here: one block with a roof.
        box(HOUSE.x0, HOUSE.y0, HOUSE.x1 + 1, HOUSE.y1 + 1, P.floor2);
        box(HOUSE.x0, HOUSE.y0, HOUSE.x1 + 1, HOUSE.y0 + 1, P.roof);
    }

    // Where the markers will land, so a name can step around them.
    type Rect = { x: number; y: number; w: number; h: number };
    const markers: Rect[] = [];
    const mark = (px: number, py: number, half: number): void => {
        markers.push({ x: px - half - 1, y: py - half - 1, w: half * 2 + 3, h: half * 2 + 3 });
    };
    for (const sp of data.spots) mark(X(sp.x + MAP_W / 2), Y(sp.z + MAP_H / 2), dot + 1);
    for (const m of data.people) mark(X(m.x + MAP_W / 2), Y(m.z + MAP_H / 2), m.id === 'human' ? dot + 2 : dot - 1);
    mark(X(data.player.x), Y(data.player.y), dot + 3);

    // Names, when there is room for them: a name that cannot find clear air is
    // left off rather than drawn over a marker or another name. The anchor is
    // in pixels, clear of the shape it names.
    if (detailed) {
        const placed: Rect[] = [];
        const clash = (r: Rect): boolean =>
            placed.some((p) => r.x < p.x + p.w + 2 && r.x + r.w > p.x - 2 && r.y < p.y + p.h + 2 && r.y + r.h > p.y - 2)
            || markers.some((m) => r.x < m.x + m.w + 1 && r.x + r.w > m.x - 1 && r.y < m.y + m.h + 1 && r.y + r.h > m.y - 1);
        const name = (text: string, lx: number, ly: number, plate: boolean): void => {
            const tw = textWidth(text, 1);
            const tries: [number, number][] = [
                [0, 0], [0, 11], [0, -11], [0, 22], [0, -22],
                [-(tw + 6), 0], [6, 0], [-(tw + 6), 11], [6, 11], [-(tw + 6), -11], [6, -11],
            ];
            for (const [dx, dy] of tries) {
                const px = lx + dx;
                const py = ly + dy;
                if (px < ox + 2 || px + tw + 2 > ox + mw - 2) continue;
                if (py < oy + 2 || py + 9 > oy + mh - 2) continue;
                if (clash({ x: px - 2, y: py - 1, w: tw + 4, h: 9 })) continue;
                placed.push({ x: px - 2, y: py - 1, w: tw + 4, h: 9 });
                if (plate) {
                    ctx.fillStyle = 'rgba(47,38,32,0.6)';
                    ctx.fillRect(px - 2, py - 1, tw + 4, 9);
                    drawText(ctx, text, px, py, P.paper, 1);
                } else {
                    drawText(ctx, text, px, py, P.paperEdge, 1, 'rgba(47,38,32,0.75)');
                }
                return;
            }
        };
        // Under each building, and above the pond: a name never sits on the
        // thing it names.
        name('HOUSE', X(HOUSE.x0), Y(HOUSE.y1 + 1) + 3, true);
        name('GARDEN', X(GARDEN.x1 + 1) + 2, Y(GARDEN.y0 + 2), true);
        name('POND', X(POND.tx - 3), Y(POND.ty - POND.ry) - 12, false);
    }

    // The six things: bright when found, a ring when still out there.
    for (const sp of data.spots) {
        const px = X(sp.x);
        const py = Y(sp.y);
        const s2 = dot + 1;
        ctx.fillStyle = P.panel;
        ctx.fillRect(px - s2, py - s2, s2 * 2 + 1, s2 * 2 + 1);
        if (sp.found) {
            ctx.fillStyle = P.sparkle;
            ctx.fillRect(px - s2 + 1, py - s2 + 1, s2 * 2 - 1, s2 * 2 - 1);
        } else {
            ctx.fillStyle = P.paper;
            ctx.fillRect(px - s2 + 1, py - s2 + 1, s2 * 2 - 1, s2 * 2 - 1);
            ctx.fillStyle = P.inkSoft;
            ctx.fillRect(px, py, 1, 1);
        }
    }

    // Everyone who is about. His own marker is the one with a ring round it.
    for (const m of data.people) {
        const ax = X(m.x);
        const ay = Y(m.y);
        const mine = m.mine;
        // People are small marks: the house is only a few dozen pixels across,
        // so six of them have to fit inside it without turning into a pile.
        const r = mine ? dot + 1 : Math.max(1, dot - 1);
        ctx.fillStyle = P.panel;
        ctx.fillRect(ax - r, ay - r, r * 2 + 1, r * 2 + 1);
        ctx.fillStyle = m.shirt;
        ctx.fillRect(ax - r + 1, ay - r + 1, r * 2 - 1, r * 2 - 1);
        if (mine) {
            // A ring round it, so he can find himself at a glance.
            ctx.fillStyle = P.paper;
            ctx.fillRect(ax - r - 2, ay - r - 2, r * 2 + 5, 2);
            ctx.fillRect(ax - r - 2, ay + r, r * 2 + 5, 2);
            ctx.fillRect(ax - r - 2, ay - r - 2, 2, r * 2 + 5);
            ctx.fillRect(ax + r, ay - r - 2, 2, r * 2 + 5);
        }
    }
    // Oscar last, bigger, in his own colour, and pulsing so the eye finds him.
    {
        const hx = X(data.player.x);
        const hy = Y(data.player.y);
        const hd = dot + 3;
        ctx.fillStyle = P.panel;
        ctx.fillRect(hx - hd, hy - hd, hd * 2 + 1, hd * 2 + 1);
        ctx.fillStyle = Math.sin(performance.now() / 180) > 0 ? P.coatHi : P.fur;
        ctx.fillRect(hx - hd + 1, hy - hd + 1, hd * 2 - 1, hd * 2 - 1);
        ctx.fillStyle = P.furDeep;
        ctx.fillRect(hx - 2, hy - 2, 5, 5);
        ctx.fillStyle = P.paper;
        ctx.fillRect(hx - 1, hy - 1, 2, 2);
    }

    // The legend and the way out, right under the map.
    const legend = data.here;
    const hint = data.touch ? data.close : data.key + ' TO CLOSE';
    const ring = 7;
    const legendW = ring + 4 + textWidth(legend, 1);
    const hintW = textWidth(hint, 1);
    const rowY = oy + mh + 5;
    const drawLegend = (lx: number, ly: number): void => {
        ctx.fillStyle = P.panel;
        ctx.fillRect(lx, ly + 1, ring, ring);
        ctx.fillStyle = P.paper;
        ctx.fillRect(lx + 1, ly + 2, ring - 2, ring - 2);
        ctx.fillStyle = P.panel;
        ctx.fillRect(lx + 2, ly + 3, ring - 4, ring - 4);
        drawText(ctx, legend, lx + ring + 4, ly, P.paperEdge, 1, 'rgba(47,38,32,0.6)');
    };
    if (narrow) {
        drawLegend(Math.round((w - legendW) / 2), rowY);
        drawText(ctx, hint, Math.round((w - hintW) / 2), rowY + 11, P.paperEdge, 1, 'rgba(47,38,32,0.6)');
    } else {
        // Both on one row: the legend at the left edge of the map, the way out
        // at its right.
        drawLegend(ox, rowY);
        drawText(ctx, hint, ox + mw - hintW, rowY, P.paperEdge, 1, 'rgba(47,38,32,0.6)');
    }
}

