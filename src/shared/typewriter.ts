// Typing, once, for both builds. A line arrives a character at a time; a press
// finishes it, a second press moves on. Nothing here knows what the line says.

/** Characters a second: fast enough to read at a glance, slow enough to be a voice. */
export const CHARS_PER_SECOND = 36;

export interface Typing {
    /** The whole line, so the box can be measured before a character shows. */
    text: string;
    /** How far it has got, in characters, fractional between frames. */
    shown: number;
    done: boolean;
}

export function newTyping(text: string): Typing {
    return { text, shown: 0, done: text.length === 0 };
}

export function tickTyping(t: Typing, dt: number): void {
    if (t.done) return;
    t.shown = Math.min(t.text.length, t.shown + dt * CHARS_PER_SECOND);
    if (t.shown >= t.text.length) {
        t.shown = t.text.length;
        t.done = true;
    }
}

/** Fill the line at once, for the press that cannot wait. */
export function finishTyping(t: Typing): void {
    t.shown = t.text.length;
    t.done = true;
}

export function shownText(t: Typing): string {
    return t.text.slice(0, Math.floor(t.shown));
}
