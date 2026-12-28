// A hand-drawn 5x7 bitmap font. Everything on screen is written with it so the
// lettering belongs to the same pixel grid as the art.
const GLYPHS: Record<string, string> = {
    A: '01110,10001,10001,11111,10001,10001,10001',
    B: '11110,10001,10001,11110,10001,10001,11110',
    C: '01110,10001,10000,10000,10000,10001,01110',
    D: '11110,10001,10001,10001,10001,10001,11110',
    E: '11111,10000,10000,11110,10000,10000,11111',
    F: '11111,10000,10000,11110,10000,10000,10000',
    G: '01110,10001,10000,10111,10001,10001,01110',
    H: '10001,10001,10001,11111,10001,10001,10001',
    I: '11111,00100,00100,00100,00100,00100,11111',
    J: '00111,00010,00010,00010,00010,10010,01100',
    K: '10001,10010,10100,11000,10100,10010,10001',
    L: '10000,10000,10000,10000,10000,10000,11111',
    M: '10001,11011,10101,10001,10001,10001,10001',
    N: '10001,11001,10101,10011,10001,10001,10001',
    O: '01110,10001,10001,10001,10001,10001,01110',
    P: '11110,10001,10001,11110,10000,10000,10000',
    Q: '01110,10001,10001,10001,10101,10010,01101',
    R: '11110,10001,10001,11110,10100,10010,10001',
    S: '01111,10000,10000,01110,00001,00001,11110',
    T: '11111,00100,00100,00100,00100,00100,00100',
    U: '10001,10001,10001,10001,10001,10001,01110',
    V: '10001,10001,10001,10001,10001,01010,00100',
    W: '10001,10001,10001,10001,10101,11011,10001',
    X: '10001,10001,01010,00100,01010,10001,10001',
    Y: '10001,10001,01010,00100,00100,00100,00100',
    Z: '11111,00001,00010,00100,01000,10000,11111',
    '0': '01110,10001,10011,10101,11001,10001,01110',
    '1': '00100,01100,00100,00100,00100,00100,01110',
    '2': '01110,10001,00001,00010,00100,01000,11111',
    '3': '11110,00001,00001,01110,00001,00001,11110',
    '4': '00010,00110,01010,10010,11111,00010,00010',
    '5': '11111,10000,11110,00001,00001,10001,01110',
    '6': '01110,10000,10000,11110,10001,10001,01110',
    '7': '11111,00001,00010,00100,01000,01000,01000',
    '8': '01110,10001,10001,01110,10001,10001,01110',
    '9': '01110,10001,10001,01111,00001,00001,01110',
    ' ': '00000,00000,00000,00000,00000,00000,00000',
    '.': '00000,00000,00000,00000,00000,00110,00110',
    ',': '00000,00000,00000,00000,00110,00110,00100',
    '!': '00100,00100,00100,00100,00100,00000,00100',
    '?': '01110,10001,00001,00110,00100,00000,00100',
    "'": '00100,00100,00000,00000,00000,00000,00000',
    '-': '00000,00000,00000,01110,00000,00000,00000',
    ':': '00000,00100,00100,00000,00100,00100,00000',
    '/': '00001,00010,00010,00100,01000,01000,10000',
    '+': '00000,00100,00100,11111,00100,00100,00000',
    '(': '00010,00100,01000,01000,01000,00100,00010',
    ')': '01000,00100,00010,00010,00010,00100,01000',
    '&': '01100,10010,10100,01000,10101,10010,01101',
};

export const CHAR_W = 6;
export const CHAR_H = 7;

export function textWidth(text: string, scale = 1): number {
    if (text.length === 0) return 0;
    return text.length * CHAR_W * scale - scale;
}

export function drawText(
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    color: string,
    scale = 1,
    shadow?: string,
): void {
    const s = Math.max(1, Math.round(scale));
    const up = text.toUpperCase();
    if (shadow) {
        paint(ctx, up, Math.round(x), Math.round(y + s), shadow, s);
    }
    paint(ctx, up, Math.round(x), Math.round(y), color, s);
}

function paint(
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    color: string,
    s: number,
): void {
    ctx.fillStyle = color;
    let cx = x;
    for (const raw of text) {
        const glyph = GLYPHS[raw] ?? GLYPHS['?'];
        const rows = glyph.split(',');
        for (let r = 0; r < rows.length; r++) {
            const row = rows[r];
            let run = 0;
            for (let c = 0; c <= row.length; c++) {
                if (c < row.length && row[c] === '1') {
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

export function drawTextCentered(
    ctx: CanvasRenderingContext2D,
    text: string,
    cx: number,
    y: number,
    color: string,
    scale = 1,
    shadow?: string,
): void {
    drawText(ctx, text, Math.round(cx - textWidth(text, scale) / 2), y, color, scale, shadow);
}

export function drawTextRight(
    ctx: CanvasRenderingContext2D,
    text: string,
    right: number,
    y: number,
    color: string,
    scale = 1,
    shadow?: string,
): void {
    drawText(ctx, text, Math.round(right - textWidth(text, scale)), y, color, scale, shadow);
}
