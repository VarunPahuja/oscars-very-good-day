// The beats, once: what Oscar can do with each person, who may start it, what
// gets said, and when. Both builds run this same list of events; a renderer
// only decides how a line is drawn, how a pose looks and what a heart does.

import type { Beat, Character, Effect } from '../game/content/people';
import type { Pose } from '../game/art';

/** The part of a character's state that a beat touches. */
export interface BeatState {
    /** Which of their beats is on offer. */
    beatIndex: number;
    /** Seconds left in the beat that is running. */
    busy: number;
    /** The beat whose second stage is on offer, if any. */
    armed: Beat | null;
    /** Kept for the runner's shape. The offer never expires on a timer: it
     *  waits until he presses, starts something else, or walks away. */
    armedAgain: number;
    /** Seconds until they may start something themselves again. */
    cool: number;
}

export type BeatEvent =
    | { at: number; kind: 'they-say'; who: string; text: string }
    | { at: number; kind: 'oscar-ask'; text: string }
    | { at: number; kind: 'their-line'; who: string; text: string }
    | { at: number; kind: 'oscar-caption'; text: string }
    | { at: number; kind: 'oscar-pose'; pose: Pose; duration: number }
    | { at: number; kind: 'effect'; effect: Effect }
    | { at: number; kind: 'finish'; beat: Beat }
    | { at: number; kind: 'done' };

export function newBeatState(): BeatState {
    return { beatIndex: 0, busy: 0, armed: null, armedAgain: 0, cool: 2 };
}

export function pickOne<T>(v: T | T[] | undefined): T | undefined {
    if (!v) return undefined;
    return Array.isArray(v) ? v[Math.floor(Math.random() * v.length)] : v;
}

/** A beat can carry its own `who`; otherwise the character's applies. */
export function canStart(def: Character, beat: Beat, by: 'oscar' | 'them'): boolean {
    const who = beat.who || def.who;
    return who === 'both' || who === by;
}

/** The next beat in the rotation that this side is allowed to start. */
export function pickBeat(def: Character, s: BeatState, by: 'oscar' | 'them'): Beat | null {
    for (let i = 0; i < def.beats.length; i++) {
        const b = def.beats[(s.beatIndex + i) % def.beats.length];
        if (canStart(def, b, by)) return b;
    }
    return null;
}

/** What the prompt over Oscar should say for this person right now, or null. */
export function castPrompt(def: Character, s: BeatState): string | null {
    if (s.busy > 0) return null;
    if (s.armed && s.armed.again) return s.armed.again.prompt;
    const beat = pickBeat(def, s, 'oscar');
    return beat ? beat.prompt : null;
}

/**
 * Start a beat and get everything that will be said and done, with the time it
 * happens at in milliseconds from now. `first` is false for the second stage,
 * which does not rotate the list or re-arm anything.
 */
export function beginBeat(
    def: Character, s: BeatState, by: 'oscar' | 'them', first: boolean,
): { beat: Beat | null; events: BeatEvent[] } {
    const events: BeatEvent[] = [];
    if (by === 'oscar' && first && s.armed && s.armed.again) {
        const parent = s.armed;
        const again = s.armed.again;
        s.armed = null;
        s.armedAgain = 0;
        s.busy = again.duration;
        events.push({ at: 0, kind: 'oscar-pose', pose: again.pose, duration: again.duration });
        if (again.effect) events.push({ at: 0, kind: 'effect', effect: again.effect });
        const cap = pickOne(again.caption);
        if (cap) events.push({ at: 430, kind: 'oscar-caption', text: cap });
        const line = pickOne(again.line);
        if (line) events.push({ at: 120, kind: 'their-line', who: def.name.toUpperCase(), text: line });
        // The second stage does not rotate the list again: it is the same beat.
        events.push({ at: Math.round(again.duration * 1000) + 500, kind: 'done' });
        s.beatIndex = (s.beatIndex + 1) % def.beats.length;
        return { beat: parent, events };
    }

    const beat = pickBeat(def, s, by);
    if (!beat) return { beat: null, events };
    s.armed = null;
    s.armedAgain = 0;
    s.busy = beat.duration;

    const theyStart = pickOne(beat.theyStart);
    const ask = pickOne(beat.ask);
    if (by === 'them' && theyStart) {
        events.push({ at: 0, kind: 'they-say', who: def.name.toUpperCase(), text: theyStart });
    }
    if (by === 'oscar' && ask) {
        events.push({ at: 0, kind: 'oscar-ask', text: ask });
    }
    const delay = by === 'oscar' && ask ? 400 : 120;
    // Oscar keeps his feet when they start it themselves: the player never
    // loses control of him to a character's own initiative.
    if (by === 'oscar') {
        events.push({ at: delay, kind: 'oscar-pose', pose: beat.pose, duration: beat.duration });
    }
    if (beat.effect) events.push({ at: delay, kind: 'effect', effect: beat.effect });
    const line = pickOne(beat.line);
    if (line) events.push({ at: delay, kind: 'their-line', who: def.name.toUpperCase(), text: line });
    const caption = pickOne(beat.caption);
    if (caption) events.push({ at: delay + 430, kind: 'oscar-caption', text: caption });
    events.push({ at: Math.round(beat.duration * 1000) + 500, kind: 'finish', beat });
    return { beat, events };
}

/** Age the timers. Call once a frame with the frame's seconds. */
export function tickBeat(s: BeatState, dt: number): void {
    if (s.busy > 0) s.busy = Math.max(0, s.busy - dt);
    // Nothing on the beat side runs on a clock: the second stage stays on
    // offer until he presses. Only the cooldown ages.
    if (s.cool > 0) s.cool = Math.max(0, s.cool - dt);
}

/** The end of a beat: the list moves on, and the second stage is offered. */
export function finishBeat(def: Character, s: BeatState, beat: Beat): void {
    const at = def.beats.indexOf(beat);
    if (at >= 0) s.beatIndex = (at + 1) % def.beats.length;
    if (beat.again) {
        s.armed = beat;
        // No window: the offer waits for his press.
        s.armedAgain = Number.POSITIVE_INFINITY;
    }
}
