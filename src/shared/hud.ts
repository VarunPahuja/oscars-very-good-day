// The HUD, once. Slots, clock, the map button, the dialogue plate and the end
// card are the same furniture in both builds: they live here, in one place, and
// a renderer only says how big a pixel is and where the world is behind it.
//
// Everything is measured in "hud units": the caller passes u, the number of
// internal pixels one unit is worth, so the same layout works at a phone's
// internal resolution and a laptop's.

import { P } from '../game/palette';
import { drawText, textWidth } from '../game/font';
import { drawItemIcon } from '../game/art';
import { FINDS } from '../game/content/items';
import { TEXT } from '../game/content/text';

export interface Rect { x: number; y: number; w: number; h: number }

export interface PlateLine {
    who: string;
    text: string;
    /** A thought of Oscar's rather than something said out loud. */
    think: boolean;
    alpha?: number;
    /** How much of the line has typed out, in characters. */
    shown?: number;
    /** Show the little arrow: the line is done, waiting for him. */
    arrow?: boolean;
}

export interface HudState {
    /** The six things, in the order the slots are drawn. */
    items: string[];
    found: Record<string, boolean>;
    /** "8:05 AM". */
    clock: string;
    /** The job for the day, under the counter. */
    goal?: { text: string; ready: boolean } | null;
    /** One line at a time, at the bottom. */
    plate?: PlateLine | null;
    /** The ending, if the day is done. */
    end?: { headline: string; sub: string } | null;
    /** What pressing the paw would do right now. */
    prompt?: string | null;
}

export interface HudLayout {
    slots: Rect;
    clock: { x: number; y: number };
    map: Rect;
    goalY: number;
    /** True when the screen is too narrow for the clock to sit beside the goal. */
    narrow: boolean;
}

export const SLOT = 14;
export const ROW_H = 9;
export const STRIP_H = 18;
export const MAP_BTN_W = 18;
export const MAP_BTN_H = 16;

/** How big the list panel is: measured before anything else is placed. */
export function measureList(items: string[], u: number, w: number): { w: number; h: number; icons: boolean } {
    const longest = items.reduce((m, id) => Math.max(m, textWidth(labelFor(id), 1)), 0) * u;
    const withIcons = 4 * u + 11 * u + 2 * u + longest + 6 * u;
    // Icons stay if the panel still leaves the world a look at; otherwise the
    // names are what matter and the icons go.
    const icons = withIcons <= w * 0.62;
    const panelW = icons ? withIcons : 4 * u + longest + 8 * u;
    return { w: Math.round(panelW), h: 9 * u + items.length * ROW_H * u + 4 * u, icons };
}

function labelFor(id: string): string {
    const f = FINDS.find((x) => x.id === id);
    return (f ? f.label : id).toUpperCase();
}

export function hudLayout(w: number, u: number, list: { w: number; h: number }): HudLayout {
    const narrow = w < 200 * u;
    const btnW = narrow ? 14 : MAP_BTN_W;
    const btnH = narrow ? 13 : MAP_BTN_H;
    const slots = { x: 6 * u, y: 6 * u, w: list.w, h: list.h };
    const map = { x: w - (btnW + 6) * u, y: 6 * u, w: btnW * u, h: btnH * u };
    // On a narrow screen the clock gets its own row under the list, so it can
    // never run into the goal line.
    const clock = narrow
        ? { x: 6 * u, y: slots.y + slots.h + 3 * u }
        : { x: 0, y: map.y + map.h + 4 * u };
    // The goal line gets its own air under the panel; on a phone the panel
    // already says the same thing, so it is left off there entirely.
    const goalY = narrow ? clock.y + 12 * u : slots.y + slots.h + 8 * u;
    return { slots, clock, map, goalY, narrow };
}

export function wrapWords(text: string, maxW: number): string[] {
    const words = text.toUpperCase().split(' ');
    const rows: string[] = [];
    let row = '';
    for (const w of words) {
        const next = row ? row + ' ' + w : w;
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

/**
 * Oscar's list, top left: the six things by name, in the game's own font, with
 * the thing itself beside each name where there is room. Found lines are ticked
 * and struck through, so the list shows what is left rather than what is done.
 */
export function drawChecklist(
    ctx: CanvasRenderingContext2D, at: Rect, state: HudState, u: number,
): void {
    const icons = measureList(state.items, u, at.w + 12 * u).icons;
    const n = state.items.filter((id) => state.found[id]).length;
    ctx.fillStyle = 'rgba(47,38,32,0.74)';
    ctx.fillRect(at.x - u, at.y - u, at.w + 2 * u, at.h + 2 * u);
    // Header: what the list is, and how far along it is.
    const head = TEXT.goal.title;
    const count = n + '/' + state.items.length;
    ctx.save();
    ctx.translate(at.x + 4 * u, at.y + 2 * u);
    ctx.scale(u, u);
    drawText(ctx, head, 0, 0, P.paperEdge, 1);
    drawText(ctx, count, at.w / u - 4 - textWidth(count, 1) - 4, 0, n === state.items.length ? P.sparkle : P.paper, 1);
    ctx.restore();
    ctx.fillStyle = 'rgba(251,241,220,0.22)';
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
        drawText(ctx, label, 0, 0, has ? 'rgba(251,241,220,0.45)' : P.paper, 1);
        if (has) {
            // Struck through: done, and visibly done.
            ctx.fillStyle = 'rgba(251,241,220,0.45)';
            ctx.fillRect(-1, 3, textWidth(label, 1) + 1, 1);
        }
        ctx.restore();
        if (has) {
            // A tick at the end of the row.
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

export function drawGoal(
    ctx: CanvasRenderingContext2D, w: number, at: HudLayout, state: HudState, u: number,
): void {
    if (!state.goal || at.narrow) return;
    const text = state.goal.text.toUpperCase();
    const tw = textWidth(text, 1) * u;
    const gw = Math.min(w - 12 * u, tw + 8 * u);
    ctx.fillStyle = 'rgba(47,38,32,0.5)';
    ctx.fillRect(at.slots.x - u, at.goalY - u, gw + 2 * u, 11 * u);
    const tx = Math.round(at.slots.x + gw / 2 - tw / 2);
    ctx.save();
    ctx.translate(tx, at.goalY);
    ctx.scale(u, u);
    drawText(ctx, text, 0, 1, state.goal.ready ? P.ink : P.paper, 1, state.goal.ready ? undefined : 'rgba(47,38,32,0.6)');
    ctx.restore();
}

/** The clock: small, quiet, its own row when the screen is narrow. */
export function drawClock(
    ctx: CanvasRenderingContext2D, w: number, at: HudLayout, state: HudState, u: number,
): void {
    const tw = textWidth(state.clock, 1) * u;
    const x = at.narrow ? at.clock.x : w - tw - 7 * u;
    const y = at.clock.y;
    ctx.fillStyle = 'rgba(47,38,32,0.5)';
    ctx.fillRect(x - 3 * u, y - u, tw + 6 * u, 11 * u);
    ctx.save();
    ctx.translate(Math.round(x), y + u);
    ctx.scale(u, u);
    drawText(ctx, state.clock, 0, 0, P.paper, 1, 'rgba(24,17,12,0.5)');
    ctx.restore();
}

/** The map button: a folded map you can read at a glance. */
export function drawMapButton(ctx: CanvasRenderingContext2D, at: HudLayout, u: number): Rect {
    const b = at.map;
    // The button can be a size smaller on a phone, so everything inside is
    // measured against the button itself.
    const k = b.w / MAP_BTN_W;
    ctx.fillStyle = 'rgba(47,38,32,0.55)';
    ctx.fillRect(b.x - k, b.y - k, b.w + 2 * k, b.h + 2 * k);
    ctx.fillStyle = P.paper;
    ctx.fillRect(b.x, b.y, b.w, b.h);
    // Land, water, a path and the fold down the middle: a map, not a blank card.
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

/**
 * The dialogue box: a cream panel with a thick ink border, inset from the edges
 * of the screen, tall enough for two lines whatever the line is. The speaker's
 * name hangs off the top edge on the left in an ink tab, and when the line has
 * finished a little arrow blinks in the corner waiting for him to press.
 *
 * Returns the height it used, so a caller with a prompt pill can sit it above.
 */
export function drawPlate(
    ctx: CanvasRenderingContext2D, w: number, bottom: number, plate: PlateLine, u: number,
    tight = false,
): number {
    // A phone has less room, so the box takes less: a narrower margin and a
    // tighter frame round the same type.
    const side = (tight ? 2 : 4) * u;
    const padX = (tight ? 4 : 6) * u;
    const padY = (tight ? 3 : 4) * u;
    const lineH = (tight ? 8 : 9) * u;
    const boxW = w - side * 2;
    // Sized to what is on screen right now, not to the whole line: a short line
    // gets one row, and the box grows upward as the words arrive. Never a slab
    // of empty cream under the text.
    const shownChars = plate.shown === undefined ? plate.text.length : Math.max(0, Math.floor(plate.shown));
    const rows = wrapWords(plate.text.slice(0, shownChars), (boxW - padX * 2) / u);
    const lines = Math.max(1, rows.length);
    // A thin strip along the bottom for the arrow, so it never sits on the last
    // row of words. It is there whether the arrow is showing or not, so the box
    // does not jump when the line finishes.
    const boxH = padY * 2 + lines * lineH + 6 * u;
    const bx = side;
    const by = bottom - boxH;
    const shown = shownChars;

    ctx.globalAlpha = plate.alpha === undefined ? 1 : Math.max(0, Math.min(1, plate.alpha));

    // The border: ink, thick, with the cream face inside it.
    const b = 2 * u;
    ctx.fillStyle = P.panel;
    ctx.fillRect(bx - b, by - b, boxW + b * 2, boxH + b * 2);
    ctx.fillStyle = P.paper;
    ctx.fillRect(bx, by, boxW, boxH);
    // A second, thinner ink line just inside, the way the games double them up.
    ctx.fillStyle = P.panel;
    ctx.fillRect(bx + b, by + b, boxW - b * 2, u);
    ctx.fillRect(bx + b, by + boxH - b - u, boxW - b * 2, u);

    // The name tab, hanging off the top edge on the left, in ink with cream type.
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

    // The line, revealed a character at a time across the rows.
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

    // The arrow: on and off twice a second, in the bottom right corner.
    if (plate.arrow && Math.floor(performance.now() / 250) % 2 === 0) {
        const ax = bx + boxW - 8 * u;
        const ay = by + boxH - 5 * u;
        ctx.fillStyle = P.panel;
        for (let i = 0; i < 4; i++) {
            ctx.fillRect(ax + i * u, ay + i * u, (7 - i * 2) * u, u);
        }
    }

    ctx.globalAlpha = 1;
    // The tab sticks up above the box, so the height a caller stacks on top of
    // is the whole thing: nothing may be drawn over the speaker's name.
    return boxH + tabH - b;
}

/** The prompt: what pressing the paw does here, just above the plate. */
export function drawPrompt(
    ctx: CanvasRenderingContext2D, w: number, y: number, text: string, u: number,
): { x: number; y: number; w: number; h: number } {
    const tw = textWidth(text, 1) * u;
    const pw = tw + 10 * u;
    const x = Math.round((w - pw) / 2);
    ctx.fillStyle = 'rgba(24,17,12,0.8)';
    ctx.fillRect(x - u, y - u, pw + 2 * u, 13 * u);
    ctx.fillStyle = P.paper;
    ctx.fillRect(x, y, pw, 11 * u);
    ctx.save();
    ctx.translate(x + 5 * u, y + 2 * u);
    ctx.scale(u, u);
    drawText(ctx, text, 0, 0, P.ink, 1);
    ctx.restore();
    // Where it landed, so a tap on the pill can be a press.
    return { x, y, w: pw, h: 11 * u };
}

/** The end card: a band across the middle, the headline and one line under it. */
export function drawEndCard(
    ctx: CanvasRenderingContext2D, w: number, h: number,
    end: { headline: string; sub: string }, u: number,
): void {
    const sc = textWidth(end.headline, 2) * u <= w - 10 * u ? 2 : 1;
    const headRows = wrapWords(end.headline, (w - 12 * u) / u);
    const subRows = wrapWords(end.sub, (w - 12 * u) / u);
    const bandH = (headRows.length * (7 * sc + 3) + subRows.length * 9 + 8) * u;
    const top = Math.round(h / 2 - bandH / 2);
    ctx.fillStyle = 'rgba(24,17,12,0.72)';
    ctx.fillRect(0, top, w, bandH);
    let y = top + 5 * u;
    for (const row of headRows) {
        const tw = textWidth(row, sc) * u;
        ctx.save();
        ctx.translate(Math.round((w - tw) / 2), y);
        ctx.scale(u, u);
        drawText(ctx, row, 0, 0, P.paper, sc);
        ctx.restore();
        y += (7 * sc + 3) * u;
    }
    for (const row of subRows) {
        const tw = textWidth(row, 1) * u;
        ctx.save();
        ctx.translate(Math.round((w - tw) / 2), y);
        ctx.scale(u, u);
        drawText(ctx, row, 0, 0, P.paperEdge, 1);
        ctx.restore();
        y += 9 * u;
    }
}
