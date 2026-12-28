import { P } from './palette';
import {
    drawBed, drawBench, drawBowl, drawBush, drawButterfly, drawFence, drawHuman,
    drawItemIcon, drawLamp, drawPortrait, drawTree, drawTv, drawBall, Dir, Pose, ell,
    drawSofa, drawTable, drawCounter, drawFridge, drawCot, drawWardrobe, drawBasket, drawPillow,
} from './art';
import { drawDog } from './dog';
import { buildWorld, isSolid, MAP_H, MAP_W, TILE, WORLD_H, WORLD_W, World } from './world';
import { drawText, drawTextCentered, textWidth } from './font';
import { CAPTIONS, ITEM_IDS } from './content/items';
import { BUTTERFLIES, GARDEN, HOUSE, PATHS, POND, TREES } from './content/layout';
import { AGENDA } from './content/agenda';
import { CALLER_ID, CAST, MEETING_SPOT, type Beat, type Character, type Effect } from './content/people';
import { TEXT } from './content/text';

type Mode = 'title' | 'play' | 'ending' | 'endcard';

interface Particle {
    x: number; y: number; vx: number; vy: number;
    life: number; max: number; color: string; size: number; gravity: number;
}

interface Floater {
    x: number; y: number; text: string; life: number; color: string;
    /** Who is speaking. Every line on screen says whose it is. */
    who: string;
    /** A thought of Oscar's rather than something said out loud. */
    think: boolean;
}

interface Butterfly {
    x: number; y: number; t: number; hue: number; hx: number; hy: number; vx: number; vy: number;
}

interface Oscar {
    x: number; y: number; dir: Dir; frame: number; anim: number; moving: boolean;
    pose: Pose; poseT: number; poseDur: number; happy: number; carry: boolean; speed: number;
}

interface Ball {
    x: number; y: number; z: number; vx: number; vy: number; vz: number;
    state: 'ground' | 'fly' | 'held';
}

interface Actor {
    def: Character;
    x: number; y: number; dir: Dir; frame: number; anim: number; pose: 'idle' | 'walk' | 'crouch';
    crouchT: number; tx: number; ty: number; waitT: number; calling: boolean;
    /** Which of their beats is on offer. */
    beatIndex: number;
    /** Seconds left in the beat that is running. */
    busy: number;
    /** The beat whose second stage is on offer, if any. */
    armed: Beat | null;
    /** Seconds left in which the second stage can be asked for. */
    armedAgain: number;
    /** Seconds until they may start something themselves again. */
    cool: number;
}

interface Prompt {
    label: string;
    kind: string;
}

export interface GameHandle {
    destroy: () => void;
}

export function mountOscar(canvas: HTMLCanvasElement, host: HTMLElement): GameHandle {
    const ctx = canvas.getContext('2d');
    if (!ctx) return { destroy: () => undefined };

    const world: World = buildWorld();
    let cssW = 320;
    let cssH = 200;
    let scale = 2;
    // Two spaces. viewW/viewH is the UI space: the HUD, plates, map and title
    // are laid out in it, so their on-screen size never depends on the zoom.
    // wvw/wvh is how much world fits on screen, in world pixels.
    let viewW = 160;
    let viewH = 100;
    let wvw = 160;
    let wvh = 100;
    let uiDiv = 3;
    let dpr = 1;

    let mode: Mode = 'title';
    let t = 0;
    let last = 0;
    let raf = 0;
    let fade = 0;

    const oscar: Oscar = {
        x: 17.5 * TILE, y: 26.5 * TILE, dir: 'down', frame: 0, anim: 0, moving: false,
        pose: 'idle', poseT: 0, poseDur: 0, happy: 0, carry: false, speed: 62,
    };
    // One actor per character in content/people.ts. The engine knows nothing
    // about who they are, only how to walk them about and run their beat.
    const actors: Actor[] = CAST.map((def) => ({
        def,
        x: def.at.x * TILE, y: def.at.y * TILE,
        dir: 'down', frame: 0, anim: 0, pose: 'idle',
        crouchT: 0, tx: def.at.x * TILE, ty: def.at.y * TILE,
        waitT: 0, calling: false,
        beatIndex: 0, busy: 0, armed: null, armedAgain: 0, cool: 2,
    }));
    const caller: Actor | null = actors.find((a) => a.def.id === CALLER_ID) || actors[0] || null;
    if (CAST.some((c) => c.placeholder)) {
        console.warn('[oscar] placeholder character in the cast: replace src/game/content/people.ts before shipping');
    }
    const ball: Ball = { x: world.ballHome.x, y: world.ballHome.y, z: 0, vx: 0, vy: 0, vz: 0, state: 'ground' };

    const found: Record<string, boolean> = {};
    const sniffed: Record<number, boolean> = {};
    const particles: Particle[] = [];
    const floaters: Floater[] = [];
    // Lines wait their turn: one plate on screen at a time, each with its own
    // dwell, so nobody talks over anybody and a long line gets read.
    const lineQueue: Floater[] = [];
    const butterflies: Butterfly[] = [];
    for (let i = 0; i < BUTTERFLIES.count; i++) {
        const bx = (BUTTERFLIES.x + (i % 4) * BUTTERFLIES.dx) * TILE;
        const by = (BUTTERFLIES.y + Math.floor(i / 4) * BUTTERFLIES.dy) * TILE;
        butterflies.push({ x: bx, y: by, t: i * 1.7, hue: i % 3, hx: bx, hy: by, vx: 0, vy: 0 });
    }

    const cam = { x: 0, y: 0 };
    let golden = false;
    let floofed = 0;
    let mapOpen = false;
    let goalSaid = false;
    /** Which of his own list items are done. Empty until there is a list. */
    const agendaDone = new Set<string>();
    // Two bands at the top of the canvas: the counter and the job for the day,
    // then the dialogue. Nothing from one is allowed into the other.
    const GOAL_BAND_Y = 26;
    const CAPTION_TOP = 42;
    let flash = 0;
    let hintT = 0;
    // The day: twelve real minutes, two game minutes a second, from eight in
    // the morning. The same numbers as the 3D build, so the two agree.
    const MINUTES_PER_SECOND = 2;
    let dayMinutes = 8 * 60;
    // The keys hint is for the first minute only: once he has walked and used
    // the action once, it stops taking up a line over the art.
    let movedOnce = false;
    let actedOnce = false;
    let endT = 0;

    // Input.
    const keys = new Set<string>();
    let actionQueued = false;
    let pointerActive = false;
    let joy: { id: number; ox: number; oy: number; x: number; y: number } | null = null;
    let actionTouch: { id: number } | null = null;
    let lastInputTouch = window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 720;

    function isTouch(): boolean {
        return lastInputTouch || window.matchMedia('(pointer: coarse)').matches || cssW < 560;
    }

    function resize(): void {
        const rect = host.getBoundingClientRect();
        cssW = Math.max(240, Math.round(rect.width));
        cssH = Math.max(180, Math.round(rect.height));
        dpr = Math.min(2, window.devicePixelRatio || 1);
        // The zoom rule, per viewport: a person has to read as a person without
        // leaning in. A character is 22 world pixels tall, so the scale is the
        // on-screen height we want for them, divided by 22:
        //   short side < 560  (phone)        4 CSS px per world px -> 88 px tall
        //   560 to 799        (small window) 5                        -> 110 px
        //   800 and up        (laptop)       6                        -> 132 px
        // The UI keeps its own divisor so plates and buttons stay a sane size
        // instead of growing with the zoom.
        const shortSide = Math.min(cssW, cssH);
        scale = shortSide < 560 ? 4 : shortSide < 800 ? 5 : 6;
        uiDiv = shortSide < 560 ? 2 : 3;
        viewW = Math.ceil(cssW / uiDiv);
        viewH = Math.ceil(cssH / uiDiv);
        wvw = Math.ceil(cssW / scale);
        wvh = Math.ceil(cssH / scale);
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
        canvas.style.width = cssW + 'px';
        canvas.style.height = cssH + 'px';
    }

    function addParticles(
        x: number, y: number, n: number, colors: string[], spread: number, up: number, grav: number,
    ): void {
        for (let i = 0; i < n; i++) {
            const a = Math.random() * Math.PI * 2;
            const s = Math.random() * spread;
            particles.push({
                x, y,
                vx: Math.cos(a) * s,
                vy: Math.sin(a) * s - up,
                life: 0.5 + Math.random() * 0.7,
                max: 1.2,
                color: colors[Math.floor(Math.random() * colors.length)],
                size: Math.random() > 0.6 ? 2 : 1,
                gravity: grav,
            });
        }
    }

    function foundCount(): number {
        return ITEM_IDS.filter((i) => found[i]).length;
    }

    function near(x: number, y: number, r: number): boolean {
        return Math.hypot(oscar.x - x, oscar.y - y) < r;
    }

    /** Is this character in the house at this hour? */
    function around(def: { hours?: [number, number] }): boolean {
        if (!def.hours) return true;
        const h = dayMinutes / 60;
        return h >= def.hours[0] && h < def.hours[1];
    }

    function clockText(): string {
        const m = Math.floor(dayMinutes) % 1440;
        const h24 = Math.floor(m / 60);
        const mm = m % 60;
        const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
        return h12 + ':' + (mm < 10 ? '0' : '') + mm + (h24 < 12 ? ' AM' : ' PM');
    }

    function currentPrompt(): Prompt | null {
        if (mode !== 'play' || oscar.poseT > 0) return null;
        // Six things.
        for (let i = 0; i < world.spots.length; i++) {
            const s = world.spots[i];
            if (found[s.item]) continue;
            if (near(s.x, s.y, 22)) {
                return sniffed[i] ? { label: TEXT.prompts.dig, kind: 'dig:' + i } : { label: TEXT.prompts.sniff, kind: 'sniff:' + i };
            }
        }
        if (golden && near(world.bedSpot.x, world.bedSpot.y, 26)) {
            return { label: TEXT.prompts.pile, kind: 'pile' };
        }
        // Pillows come before the bed: if there is a pillow within reach, that
        // is what he is going to do about it.
        for (let i = 0; i < world.pillows.length; i++) {
            const pl = world.pillows[i];
            if (near(pl.x, pl.y, 20)) return { label: TEXT.prompts.pillow, kind: 'pillow:' + i };
        }
        if (near(world.bedSpot.x, world.bedSpot.y, 26)) return { label: TEXT.prompts.nap, kind: 'nap' };
        if (near(world.bowlSpot.x, world.bowlSpot.y, 22)) return { label: TEXT.prompts.drink, kind: 'drink' };
        for (const a of actors) {
            if (!around(a.def)) continue;
            if (a.def.playsBall && oscar.carry && a.busy <= 0 && near(a.x, a.y, 30)) {
                return { label: TEXT.prompts.give, kind: 'throw:' + a.def.id };
            }
            if (near(a.x, a.y, 28)) {
                const label = castPrompt(a);
                if (label) return { label, kind: 'cast:' + a.def.id };
            }
        }
        if (ball.state === 'ground' && !oscar.carry && Math.hypot(ball.x - oscar.x, ball.y - oscar.y) < 22) {
            return { label: TEXT.prompts.pick, kind: 'pick' };
        }
        for (const s of world.smells) {
            if (near(s.x, s.y, 24)) return { label: TEXT.prompts.sniff, kind: 'smell:' + s.line };
        }
        if (near(world.pond.x, world.pond.y, world.pond.rx + 18)) return { label: TEXT.prompts.paddle, kind: 'paddle' };
        return null;
    }

    function startPose(pose: Pose, dur: number): void {
        oscar.pose = pose;
        oscar.poseT = dur;
        oscar.poseDur = dur;
    }

    function actorById(id: string): Actor | null {
        return actors.find((a) => a.def.id === id) || null;
    }

    /**
     * How long a line stays up: reading speed, about 48ms a character, plus a
     * beat before it, floored so a short line still registers and capped so a
     * long one never sits there.
     */
    function dwellFor(text: string): number {
        return Math.max(1.2, Math.min(4, 0.6 + text.length * 0.048));
    }

    /** Put a line up, or in the queue behind the one that is up. */
    function emit(line: { x: number; y: number; text: string; color: string; who: string; think: boolean }): void {
        const f: Floater = { ...line, life: dwellFor(line.text) };
        // The same speaker replaces their own line instead of stacking under it.
        if (floaters.length > 0 && floaters[0].who === f.who) {
            floaters[0] = f;
            return;
        }
        if (floaters.length === 0) {
            floaters.push(f);
            return;
        }
        if (lineQueue.length >= 3) lineQueue.shift();
        lineQueue.push(f);
    }

    /** A beat can carry a few ways of saying the same thing; take one. */
    function pick(v: string | string[] | undefined): string | undefined {
        if (!v) return undefined;
        return Array.isArray(v) ? v[Math.floor(Math.random() * v.length)] : v;
    }

    function say(
        text: string, x: number, y: number, color: string, life = 1.8,
        who = 'OSCAR', think = true,
    ): void {
        emit({ x, y, text, color, who, think });
    }

    // They throw the ball for him. Whoever has playsBall in the cast can do this.
    function throwBall(a: Actor): void {
        oscar.carry = false;
        ball.state = 'fly';
        a.crouchT = 1.2;
        const ang = Math.random() * Math.PI * 2;
        const dist = (5 + Math.random() * 4) * TILE;
        let tx = a.x + Math.cos(ang) * dist;
        let ty = a.y + Math.sin(ang) * dist;
        tx = Math.max(4 * TILE, Math.min(WORLD_W - 4 * TILE, tx));
        ty = Math.max(24 * TILE, Math.min(WORLD_H - 3 * TILE, ty));
        if (isSolid(world, tx, ty)) {
            tx = a.x + 4 * TILE;
            ty = a.y;
        }
        ball.x = a.x;
        ball.y = a.y - 12;
        const flight = 0.85;
        ball.vx = (tx - ball.x) / flight;
        ball.vy = (ty - ball.y) / flight;
        ball.vz = 130;
        ball.z = 10;
        say(TEXT.floaters.give, a.x, a.y - 34, P.paper, 1.3, a.def.name.toUpperCase(), false);
        oscar.happy = 2;
    }

    // What the prompt over Oscar should say for this character right now, or
    // null when Oscar may not start anything with them.
    // A beat can carry its own `who`; otherwise the character's applies.
    function canStart(a: Actor, beat: Beat, by: 'oscar' | 'them'): boolean {
        const who = beat.who || a.def.who;
        return who === 'both' || who === by;
    }

    // The next beat in the rotation that this side is allowed to start.
    function pickBeat(a: Actor, by: 'oscar' | 'them'): Beat | null {
        const beats = a.def.beats;
        for (let i = 0; i < beats.length; i++) {
            const b = beats[(a.beatIndex + i) % beats.length];
            if (canStart(a, b, by)) return b;
        }
        return null;
    }

    function castPrompt(a: Actor): string | null {
        if (a.busy > 0) return null;
        if (a.armed && a.armedAgain > 0 && a.armed.again) return a.armed.again.prompt;
        const beat = pickBeat(a, 'oscar');
        return beat ? beat.prompt : null;
    }

    // The player pressed the action key next to them.
    function startCast(a: Actor, by: 'oscar' | 'them'): void {
        if (a.busy > 0) return;
        if (by === 'oscar' && a.armed && a.armedAgain > 0 && a.armed.again) {
            const again = a.armed.again;
            a.armed = null;
            a.armedAgain = 0;
            runStage(a, again, by, false);
            a.beatIndex = (a.beatIndex + 1) % a.def.beats.length;
            return;
        }
        const next = pickBeat(a, by);
        if (!next) return;
        a.armed = null;
        a.armedAgain = 0;
        runStage(a, next, by, true);
    }

    function castEffect(kind: Effect | undefined): void {
        if (kind === 'hearts') {
            for (let i = 0; i < 6; i++) {
                particles.push({
                    x: oscar.x + (Math.random() - 0.5) * 16, y: oscar.y - 20 - Math.random() * 8,
                    vx: (Math.random() - 0.5) * 6, vy: -12 - Math.random() * 8,
                    life: 1.1, max: 1.1, color: P.heart, size: 2, gravity: -2,
                });
            }
        } else if (kind === 'sparkles') {
            addParticles(oscar.x, oscar.y - 12, 10, [P.sparkle, P.sparkle2], 16, 12, -2);
        } else if (kind === 'flash') {
            flash = 0.4;
            addParticles(oscar.x, oscar.y - 14, 6, [P.paper, P.sparkle2], 10, 12, -3);
        } else if (kind === 'droplets') {
            addParticles(oscar.x, oscar.y - 12, 12, [P.waterShallow, P.waterFoam], 18, 14, 30);
        }
    }

    // One stage of a beat. `first` is false for the second stage, which does not
    // re-arm anything.
    function runStage(a: Actor, beat: Beat, by: 'oscar' | 'them', first: boolean): void {
        a.busy = beat.duration;
        a.crouchT = beat.crouch ? beat.duration : 0;
        if (beat.theyWalk) {
            a.tx = a.x + beat.theyWalk.dx * TILE;
            a.ty = a.y + beat.theyWalk.dy * TILE;
        }
        const theyStart = pick(beat.theyStart);
        const ask = pick(beat.ask);
        if (by === 'them' && theyStart) {
            say(theyStart, a.x, a.y - 40, P.paper, 1.1, a.def.name.toUpperCase(), false);
        }
        if (by === 'oscar' && ask) {
            say(ask, oscar.x, oscar.y - 30, P.paper, 1, 'OSCAR', false);
        }
        const delay = by === 'oscar' && ask ? 400 : 120;
        window.setTimeout(() => {
            if (mode !== 'play') return;
            // When they start it themselves Oscar keeps his feet: the player
            // never loses control of him to a character's own initiative.
            if (by === 'oscar') startPose(beat.pose, beat.duration);
            oscar.happy = Math.max(oscar.happy, beat.duration);
            castEffect(beat.effect);
            const line = pick(beat.line);
            if (line) say(line, a.x, a.y - 40, P.paper, 1.2, a.def.name.toUpperCase(), false);
            const ox = oscar.x;
            const oy = oscar.y;
            window.setTimeout(() => {
                const caption = pick(beat.caption);
                if (mode === 'play' && caption) say(caption, ox, oy - 30, P.paper, 1.8, 'OSCAR', true);
            }, 430);
        }, delay);
        if (first) {
            window.setTimeout(() => {
                if (mode !== 'play') return;
                const at = a.def.beats.indexOf(beat);
                if (at >= 0) a.beatIndex = (at + 1) % a.def.beats.length;
                if (beat.again) {
                    a.armed = beat;
                    a.armedAgain = 7;
                }
                // Back to where they belong once the beat is over.
                if (beat.theyWalk) {
                    a.tx = a.def.at.x * TILE;
                    a.ty = a.def.at.y * TILE;
                }
            }, Math.round(beat.duration * 1000) + 500);
        }
    }

    function doAction(p: Prompt): void {
        if (p.kind.startsWith('sniff:')) {
            const i = Number(p.kind.slice(6));
            sniffed[i] = true;
            startPose('sniff', 0.7);
            const s = world.spots[i];
            addParticles(s.x, s.y - 2, 10, [P.sparkle, P.sparkle2], 12, 6, -4);
            emit({ x: s.x, y: s.y - 16, text: TEXT.floaters.something, life: 1.4, color: P.paper, who: 'OSCAR', think: true });
            return;
        }
        if (p.kind.startsWith('dig:')) {
            const i = Number(p.kind.slice(4));
            startPose('dig', 0.95);
            const s = world.spots[i];
            setTimeout(() => {
                if (mode === 'title') return;
                found[s.item] = true;
                addParticles(s.x, s.y - 2, 18, [P.soil, P.soil2, P.soilDark], 26, 30, 60);
                addParticles(s.x, s.y - 6, 10, [P.sparkle, P.sparkle2], 16, 20, 10);
                emit({ x: s.x, y: s.y - 22, text: CAPTIONS[s.item], life: 2.2, color: P.paper, who: 'OSCAR', think: true });
                oscar.happy = 2.5;
                if (foundCount() === ITEM_IDS.length && !golden) {
                    golden = true;
                    window.setTimeout(() => {
                        if (mode === 'play') {
                            emit({
                                x: oscar.x, y: oscar.y - 30, text: TEXT.goal.ready, life: 3,
                                color: P.sparkle, who: 'OSCAR', think: true,
                            });
                        }
                    }, 1400);
                    emit({ x: oscar.x, y: oscar.y - 40, text: TEXT.floaters.allSix, life: 3, color: P.sparkle, who: 'OSCAR', think: true });
                    if (caller) {
                        caller.calling = true;
                        caller.tx = MEETING_SPOT.x * TILE;
                        caller.ty = MEETING_SPOT.y * TILE;
                    }
                }
            }, 700);
            return;
        }
        if (p.kind.startsWith('smell:')) {
            startPose('sniff', 0.9);
            emit({ x: oscar.x, y: oscar.y - 34, text: p.kind.slice(6), life: 1.8, color: P.paper, who: 'OSCAR', think: true });
            addParticles(oscar.x, oscar.y - 8, 6, [P.sparkle2, P.paper], 10, 8, -3);
            return;
        }
        if (p.kind === 'nap') {
            startPose('nap', 5.5);
            emit({ x: oscar.x, y: oscar.y - 30, text: TEXT.floaters.nap, life: 2, color: P.paper, who: 'OSCAR', think: true });
            return;
        }
        if (p.kind === 'drink') {
            startPose('sniff', 1.2);
            addParticles(world.bowlSpot.x, world.bowlSpot.y - 6, 8, [P.waterShallow, P.waterFoam], 10, 10, 30);
            emit({ x: oscar.x, y: oscar.y - 30, text: TEXT.floaters.drink, life: 1.2, color: P.paper, who: 'OSCAR', think: true });
            return;
        }
        if (p.kind === 'pick') {
            ball.state = 'held';
            oscar.carry = true;
            oscar.happy = 1.6;
            return;
        }
        if (p.kind.startsWith('throw:')) {
            const a = actorById(p.kind.slice(6));
            if (a) throwBall(a);
            return;
        }
        if (p.kind.startsWith('cast:')) {
            const a = actorById(p.kind.slice(5));
            if (a) startCast(a, 'oscar');
            return;
        }
        if (p.kind === 'paddle') {
            startPose('paddle', 2.4);
            addParticles(oscar.x, oscar.y - 2, 16, [P.waterShallow, P.waterFoam, P.water], 24, 18, 40);
            emit({ x: oscar.x, y: oscar.y - 30, text: TEXT.floaters.splash, life: 1.2, color: P.paper, who: 'OSCAR', think: true });
            return;
        }
        if (p.kind.startsWith('pillow:')) {
            // The one thing he has never been able to leave alone.
            const i = Number(p.kind.slice(7));
            const pl = world.pillows[i];
            startPose('nap', 3.6);
            oscar.happy = 4;
            floofed += 1;
            addParticles(pl.x, pl.y - 6, 26, [P.paper, P.paperEdge, P.sparkle2], 30, 34, -4);
            emit({
                x: pl.x, y: pl.y - 20, text: TEXT.floaters.pillow, life: 1.8, color: P.paper,
                who: 'OSCAR', think: true,
            });
            window.setTimeout(() => {
                if (mode === 'play') {
                    emit({
                        x: pl.x, y: pl.y - 20, text: TEXT.floaters.pillow2, life: 1.8,
                        color: P.paper, who: 'OSCAR', think: true,
                    });
                }
            }, 950);
            return;
        }
        if (p.kind === 'pile') {
            mode = 'ending';
            endT = 0;
            oscar.carry = false;
            ball.state = 'ground';
            ball.x = oscar.x;
            ball.y = oscar.y;
        }
    }

    /* ------------------------------------------------------------- update */

    function moveEntity(e: { x: number; y: number }, dx: number, dy: number): void {
        const stepX = dx;
        const stepY = dy;
        if (!blocked(e.x + stepX, e.y)) e.x += stepX;
        if (!blocked(e.x, e.y + stepY)) e.y += stepY;
    }

    function blocked(x: number, y: number): boolean {
        // Feet box: 12 wide, 7 tall.
        const pts = [[-5, -1], [5, -1], [-5, -6], [5, -6], [0, -1], [0, -6]];
        for (const p of pts) {
            if (isSolid(world, x + p[0], y + p[1])) return true;
        }
        return false;
    }

    function update(dt: number): void {
        t += dt;
        hintT += dt;

        if (mode === 'title') {
            if (actionQueued || keys.size > 0) {
                mode = 'play';
                actionQueued = false;
                fade = 1;
            }
            actionQueued = false;
            updateParticles(dt);
            return;
        }

        if (mode === 'ending') {
            endT += dt;
            const bx = world.bedSpot.x;
            const by = world.bedSpot.y - 4;
            const dx = bx - oscar.x;
            const dy = by - oscar.y;
            const d = Math.hypot(dx, dy);
            if (d > 3) {
                movedOnce = true;
                oscar.moving = true;
                oscar.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
                oscar.x += (dx / d) * 46 * dt;
                oscar.y += (dy / d) * 46 * dt;
                oscar.anim += dt * 9;
                oscar.frame = Math.floor(oscar.anim) % 4;
                oscar.pose = 'walk';
            } else {
                oscar.moving = false;
                oscar.pose = 'nap';
                if (endT > 1.2) {
                    mode = 'endcard';
                }
            }
            cam.x += (clampCam(oscar.x - wvw / 2, WORLD_W - wvw) - cam.x) * Math.min(1, dt * 4);
            cam.y += (clampCam(oscar.y - wvh / 2, WORLD_H - wvh) - cam.y) * Math.min(1, dt * 4);
            updateParticles(dt);
            return;
        }

        if (mode === 'endcard') {
            updateParticles(dt);
            return;
        }

        // Play.
        if (fade > 0) fade = Math.max(0, fade - dt * 2.2);
        // The clock never ends the day on him: at midnight it turns over.
        dayMinutes = (dayMinutes + dt * MINUTES_PER_SECOND) % 1440;
        if (mapOpen) {
            updateParticles(dt);
            return;
        }

        // Movement input.
        let mx = 0;
        let my = 0;
        if (keys.has('arrowleft') || keys.has('a')) mx -= 1;
        if (keys.has('arrowright') || keys.has('d')) mx += 1;
        if (keys.has('arrowup') || keys.has('w')) my -= 1;
        if (keys.has('arrowdown') || keys.has('s')) my += 1;
        if (joy) {
            const jx = joy.x - joy.ox;
            const jy = joy.y - joy.oy;
            const jm = Math.hypot(jx, jy);
            if (jm > 6) {
                mx += jx / Math.max(jm, 18);
                my += jy / Math.max(jm, 18);
            }
        }
        const mag = Math.hypot(mx, my);
        if (mag > 1) {
            mx /= mag;
            my /= mag;
        }

        if (oscar.poseT > 0) {
            oscar.poseT -= dt;
            if (mag > 0.2 && (oscar.pose === 'nap' || oscar.pose === 'sit')) {
                oscar.poseT = 0;
                oscar.pose = 'idle';
            }
            if (oscar.poseT <= 0) {
                oscar.pose = 'idle';
                oscar.poseT = 0;
            }
            if (oscar.pose === 'nap' && Math.random() < dt * 2) {
                particles.push({
                    x: oscar.x + 10, y: oscar.y - 14, vx: 6, vy: -10,
                    life: 1.4, max: 1.4, color: P.paper, size: 1, gravity: 0,
                });
            }
        } else if (mag > 0.1) {
            oscar.pose = 'walk';
            movedOnce = true;
            oscar.moving = true;
            if (Math.abs(mx) > Math.abs(my)) oscar.dir = mx > 0 ? 'right' : 'left';
            else if (Math.abs(my) > 0.05) oscar.dir = my > 0 ? 'down' : 'up';
            const sp = oscar.speed * (oscar.carry ? 0.88 : 1);
            moveEntity(oscar, mx * sp * dt, my * sp * dt);
            oscar.anim += dt * (8 + mag * 2);
            oscar.frame = Math.floor(oscar.anim) % 4;
            if (Math.random() < dt * 3) {
                particles.push({
                    x: oscar.x + (Math.random() - 0.5) * 8, y: oscar.y - 1,
                    vx: (Math.random() - 0.5) * 4, vy: -3,
                    life: 0.5, max: 0.5, color: P.grassTuft, size: 1, gravity: 0,
                });
            }
        } else {
            oscar.pose = 'idle';
            oscar.moving = false;
            oscar.anim += dt * 2;
            oscar.frame = Math.floor(oscar.anim) % 4;
        }

        if (actionQueued) {
            const p = currentPrompt();
            if (p) {
                actionQueued = false;
                actedOnce = true;
                doAction(p);
            } else if (oscar.poseT <= 0) {
                actionQueued = false;
            }
        }
        if (oscar.happy > 0) oscar.happy = Math.max(0, oscar.happy - dt);
        if (flash > 0) flash = Math.max(0, flash - dt);

        // Ball.
        if (ball.state === 'held') {
            ball.x = oscar.x;
            ball.y = oscar.y;
        } else if (ball.state === 'fly') {
            ball.x += ball.vx * dt;
            ball.y += ball.vy * dt;
            ball.z += ball.vz * dt;
            ball.vz -= 260 * dt;
            if (ball.z <= 0) {
                ball.z = 0;
                ball.state = 'ground';
                addParticles(ball.x, ball.y, 6, [P.grassTuft, P.grass3], 12, 10, 40);
            }
        }

        // The cast: they potter about, they crouch when their beat runs, and
        // whoever is calling him in heads for the door.
        for (const a of actors) {
            a.anim += dt * (a.pose === 'walk' ? 8 : 2);
            if (a.busy > 0) a.busy = Math.max(0, a.busy - dt);
            if (a.armedAgain > 0) a.armedAgain = Math.max(0, a.armedAgain - dt);
            if (a.cool > 0) a.cool = Math.max(0, a.cool - dt);
            // Two-way characters start it themselves when he wanders close,
            // on a cooldown so it never spams.
            if (a.busy <= 0 && a.cool <= 0 && pickBeat(a, 'them')
                && oscar.poseT <= 0 && oscar.pose === 'idle' && !oscar.carry
                && Math.hypot(a.x - oscar.x, a.y - oscar.y) < 34) {
                a.cool = a.def.cooldown || 25;
                startCast(a, 'them');
            }
            if (a.crouchT > 0) {
                a.crouchT -= dt;
                a.pose = 'crouch';
                if (a.crouchT <= 0) a.pose = 'idle';
            } else if (golden && a === caller) {
                a.calling = true;
            } else if (a.def.wanders) {
                a.waitT -= dt;
                if (a.waitT <= 0) {
                    const spots = [[24, 32], [20, 20], [26, 9], [9.5, 16], [46, 33]];
                    const s = spots[Math.floor(Math.random() * spots.length)];
                    a.tx = s[0] * TILE;
                    a.ty = s[1] * TILE;
                    a.waitT = 6 + Math.random() * 6;
                }
            }
            if (a.pose !== 'crouch') {
                const dx = a.tx - a.x;
                const dy = a.ty - a.y;
                const d = Math.hypot(dx, dy);
                if (d > 4) {
                    a.pose = 'walk';
                    a.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
                    const sp = 26;
                    if (!blocked(a.x + (dx / d) * sp * dt, a.y)) a.x += (dx / d) * sp * dt;
                    if (!blocked(a.x, a.y + (dy / d) * sp * dt)) a.y += (dy / d) * sp * dt;
                    a.frame = Math.floor(a.anim) % 4;
                } else {
                    a.pose = 'idle';
                }
            }
        }

        // Butterflies.
        for (const b of butterflies) {
            b.t += dt;
            const away = Math.hypot(b.x - oscar.x, b.y - oscar.y) < 26;
            if (away) {
                b.vx += (b.x - oscar.x) * dt * 6;
                b.vy += (b.y - oscar.y) * dt * 6;
            } else {
                b.vx += (b.hx - b.x) * dt * 0.9 + Math.sin(b.t * 1.7) * dt * 10;
                b.vy += (b.hy - b.y) * dt * 0.9 + Math.cos(b.t * 2.1) * dt * 10;
            }
            b.vx *= 0.94;
            b.vy *= 0.94;
            b.x += b.vx * dt * 10;
            b.y += b.vy * dt * 10;
        }

        // Camera.
        const tx = clampCam(oscar.x - wvw / 2, WORLD_W - wvw);
        const ty = clampCam(oscar.y - wvh / 2, WORLD_H - wvh);
        cam.x += (tx - cam.x) * Math.min(1, dt * 5);
        cam.y += (ty - cam.y) * Math.min(1, dt * 5);

        updateParticles(dt);
    }

    function clampCam(v: number, max: number): number {
        return Math.max(0, Math.min(max, v));
    }

    function updateParticles(dt: number): void {
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vy += p.gravity * dt;
            p.life -= dt;
            if (p.life <= 0) particles.splice(i, 1);
        }
        for (let i = floaters.length - 1; i >= 0; i--) {
            const f = floaters[i];
            f.life -= dt;
            if (f.life <= 0) {
                floaters.splice(i, 1);
                const next = lineQueue.shift();
                if (next) floaters.push(next);
            }
        }
    }

    /* ------------------------------------------------------------- render */

    function render(): void {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.imageSmoothingEnabled = false;
        ctx.fillStyle = P.grass3;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        const s = scale * dpr;
        ctx.setTransform(s, 0, 0, s, 0, 0);
        ctx.imageSmoothingEnabled = false;

        const camX = Math.round(cam.x);
        const camY = Math.round(cam.y);

        if (mode === 'title') {
            // The title sits over the real place, not a card on a flat colour.
            ctx.save();
            ctx.translate(-camX, -camY);
            ctx.drawImage(world.ground, camX, camY, wvw, wvh, camX, camY, wvw, wvh);
            ctx.restore();
            beginUi();
            drawTitle();
            return;
        }

        ctx.save();
        ctx.translate(-camX, -camY);
        ctx.drawImage(world.ground, camX, camY, wvw, wvh, camX, camY, wvw, wvh);

        // Pond shimmer.
        const sh = Math.sin(t * 1.4) * 3;
        ctx.fillStyle = P.waterFoam;
        ctx.fillRect(world.pond.x - 20 + sh, world.pond.y - 8, 8, 1);
        ctx.fillRect(world.pond.x + 8 - sh, world.pond.y + 12, 10, 1);

        // Ball shadow + ball on the ground.
        if (ball.state !== 'held') {
            ctx.fillStyle = 'rgba(40,30,20,0.18)';
            const sz = 6 - Math.min(4, ball.z / 8);
            ctx.fillRect(Math.round(ball.x - sz / 2), Math.round(ball.y - 1), sz, 2);
        }

        type Drawable = { y: number; draw: () => void };
        const list: Drawable[] = [];

        for (const prop of world.props) {
            list.push({
                y: prop.y,
                draw: () => {
                    ctx.save();
                    ctx.translate(Math.round(prop.x), Math.round(prop.y));
                    if (prop.kind === 'tree') drawTree(ctx, prop.variant, t + prop.x * 0.01);
                    else if (prop.kind === 'bush') drawBush(ctx);
                    else if (prop.kind === 'bench') drawBench(ctx);
                    else if (prop.kind === 'lamp') drawLamp(ctx, golden);
                    else if (prop.kind === 'bowl') drawBowl(ctx);
                    else if (prop.kind === 'bed') drawBed(ctx);
                    else if (prop.kind === 'tv') drawTv(ctx, t);
                    else if (prop.kind === 'fence') drawFence(ctx);
                    else if (prop.kind === 'sofa') drawSofa(ctx);
                    else if (prop.kind === 'table') drawTable(ctx);
                    else if (prop.kind === 'counter') drawCounter(ctx);
                    else if (prop.kind === 'fridge') drawFridge(ctx);
                    else if (prop.kind === 'cot') drawCot(ctx);
                    else if (prop.kind === 'wardrobe') drawWardrobe(ctx);
                    else if (prop.kind === 'basket') drawBasket(ctx);
                    else if (prop.kind === 'pillow') drawPillow(ctx, Math.round(prop.x / 97) % 3);
                    ctx.restore();
                },
            });
        }

        if (ball.state === 'ground' || ball.state === 'fly') {
            list.push({
                y: ball.y,
                draw: () => {
                    ctx.save();
                    ctx.translate(Math.round(ball.x), Math.round(ball.y - ball.z));
                    drawBall(ctx);
                    ctx.restore();
                },
            });
        }

        for (const a of actors) {
            if (!around(a.def)) continue;
            list.push({
                y: a.y,
                draw: () => {
                    ctx.save();
                    ctx.translate(Math.round(a.x), Math.round(a.y));
                    drawHuman(ctx, a.dir, a.frame, a.pose, a.def.look);
                    ctx.restore();
                },
            });
        }

        list.push({
            y: oscar.y,
            draw: () => {
                ctx.save();
                ctx.translate(Math.round(oscar.x), Math.round(oscar.y));
                ell(ctx, 0, -1, oscar.pose === 'nap' ? 13 : 10, 2.4, 'rgba(40,30,20,0.18)');
                drawDog(ctx, {
                    dir: oscar.dir,
                    pose: oscar.pose,
                    frame: oscar.frame,
                    t,
                    carry: oscar.carry,
                    happy: oscar.happy > 0,
                });
                ctx.restore();
            },
        });

        list.sort((a, b) => a.y - b.y);
        for (const d of list) d.draw();

        // Particles.
        for (const p of particles) {
            ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 0.6));
            ctx.fillStyle = p.color;
            ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
        }
        ctx.globalAlpha = 1;

        // Sniff sparkle on unfound, sniffed spots.
        for (let i = 0; i < world.spots.length; i++) {
            const sp = world.spots[i];
            if (found[sp.item] || !sniffed[i]) continue;
            const b = (Math.sin(t * 4 + i) + 1) / 2;
            ctx.fillStyle = P.sparkle;
            ctx.fillRect(Math.round(sp.x - 2), Math.round(sp.y - 8 - b * 2), 2, 2);
            ctx.fillStyle = P.sparkle2;
            ctx.fillRect(Math.round(sp.x + 3), Math.round(sp.y - 5 - b), 1, 1);
        }

        for (const b of butterflies) {
            drawButterfly(ctx, b.t, Math.round(b.x), Math.round(b.y), b.hue);
        }

        ctx.restore();

        // Golden hour wash.
        if (golden) {
            ctx.globalCompositeOperation = 'overlay';
            ctx.fillStyle = 'rgba(255,186,110,0.45)';
            ctx.fillRect(0, 0, wvw, wvh);
            ctx.globalCompositeOperation = 'source-over';
            ctx.fillStyle = 'rgba(255,196,128,0.10)';
            ctx.fillRect(0, 0, wvw, wvh);
        }

        // A camera flash from whichever character takes photos.
        if (flash > 0) {
            ctx.fillStyle = 'rgba(255,252,240,' + Math.min(0.85, flash * 2).toFixed(2) + ')';
            ctx.fillRect(0, 0, wvw, wvh);
        }

        // The light, as a tint over the world. The 2D build has no sun, so the
        // hour is a colour: warm at the ends of the day, neutral at noon, blue
        // at night but never dark enough to lose him.
        {
            const hour = dayMinutes / 60;
            let tint = '';
            let alpha = 0;
            if (hour < 7) { tint = '#3d4a72'; alpha = 0.34; }
            else if (hour < 9) { tint = '#ffcf9a'; alpha = 0.26 * (1 - (hour - 7) / 2) + 0.1; }
            else if (hour < 16) { tint = '#fff2d0'; alpha = 0.06; }
            else if (hour < 19) { tint = '#ffb877'; alpha = 0.1 + (hour - 16) / 3 * 0.2; }
            else if (hour < 20.5) { tint = '#c98a6a'; alpha = 0.26; }
            else { tint = '#3d4a72'; alpha = 0.34; }
            ctx.globalCompositeOperation = 'multiply';
            ctx.globalAlpha = alpha;
            ctx.fillStyle = tint;
            ctx.fillRect(0, 0, wvw, wvh);
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }

        // A soft vignette so the edges sit back and the eye stays on him.
        if (mode === 'play' || mode === 'ending') {
            const vig = ctx.createRadialGradient(
                wvw / 2, wvh / 2, Math.min(wvw, wvh) * 0.32,
                wvw / 2, wvh / 2, Math.max(wvw, wvh) * 0.72);
            vig.addColorStop(0, 'rgba(30,22,16,0)');
            vig.addColorStop(1, 'rgba(30,22,16,0.34)');
            ctx.fillStyle = vig;
            ctx.fillRect(0, 0, wvw, wvh);
        }

        // Everything from here is UI: its own space, so the zoom cannot inflate it.
        beginUi();
        if (mode !== 'endcard') drawHud();

        // Captions go on top of everything in the HUD band: the prompt bubble
        // above his head lands in the same place, and a caption you cannot read
        // is worse than a hint you can only half see for a second. Two lines can
        // be up at once - what he says and what they say back - so they stack
        // instead of landing on each other.
        let bandY = CAPTION_TOP;
        for (const f of floaters) {
            // A soft fade rather than a hard cut at the end of the line.
            ctx.globalAlpha = Math.max(0, Math.min(1, f.life / 0.35));
            const name = f.who;
            const chipW = textWidth(name, 1) + 5;
            const avail = viewW - 24 - chipW;
            const lines = wrapLine(f.text, avail);
            for (let li = 0; li < lines.length; li++) {
                const line = lines[li];
                const lw = textWidth(line, 1);
                const bw = chipW + lw + 6;
                const bx = Math.round((viewW - bw) / 2);
                // Speech gets a solid plate; a thought gets a dimmer one, so
                // the two never read as the same kind of line.
                ctx.fillStyle = f.think ? 'rgba(47,38,32,0.42)' : 'rgba(47,38,32,0.72)';
                ctx.fillRect(bx - 2, bandY, bw + 4, 11);
                if (li === 0) {
                    ctx.fillStyle = f.think ? 'rgba(251,241,220,0.28)' : P.paper;
                    ctx.fillRect(bx, bandY + 1, chipW, 9);
                    drawText(ctx, name, bx + 2, bandY + 3, f.think ? P.paper : P.ink, 1);
                }
                drawText(ctx, line, bx + chipW + 3, bandY + 3, f.color, 1);
                bandY += 11;
            }
            ctx.globalAlpha = 1;
        }

        if (fade > 0) {
            ctx.fillStyle = 'rgba(24,17,12,' + (fade * 0.85).toFixed(2) + ')';
            ctx.fillRect(0, 0, viewW, viewH);
        }
        if (mode === 'endcard') {
            drawEndCard();
        }
        if (mapOpen && mode === 'play') drawMap();
    }

    // Switch the context into UI space: fixed on-screen size, whatever the zoom.
    function beginUi(): void {
        ctx.setTransform(uiDiv * dpr, 0, 0, uiDiv * dpr, 0, 0);
        ctx.imageSmoothingEnabled = false;
    }

    function drawHud(): void {
        // Six slots, top-left.
        const n = foundCount();
        const stripW = ITEM_IDS.length * 14 + 6;
        ctx.fillStyle = 'rgba(47,38,32,0.55)';
        ctx.fillRect(6, 6, stripW + 2, 18);
        ctx.fillStyle = 'rgba(251,241,220,0.92)';
        ctx.fillRect(7, 7, stripW, 16);
        for (let i = 0; i < ITEM_IDS.length; i++) {
            const x = 10 + i * 14;
            const y = 9;
            if (found[ITEM_IDS[i]]) {
                drawItemIcon(ctx, ITEM_IDS[i], x + 6, y + 6);
            } else {
                ctx.fillStyle = 'rgba(107,86,71,0.35)';
                ctx.fillRect(x + 4, y + 5, 4, 3);
                ctx.fillRect(x + 5, y + 3, 2, 2);
            }
        }
        if (n > 0) {
            drawText(ctx, String(n) + ' ' + TEXT.goal.progress, 6 + stripW + 8, 11, P.paper, 1, 'rgba(47,38,32,0.65)');
        }

        // The job for the day, in its own band under the counter, so it never
        // sits on a line of dialogue.
        // Tucked under the counter and left aligned: the middle of the top of
        // the screen belongs to the scene, not to a banner.
        const goalLine = golden ? TEXT.goal.ready : TEXT.goal.lineShort;
        const gw = Math.min(viewW - 12, textWidth(goalLine, 1) + 8);
        ctx.fillStyle = 'rgba(47,38,32,0.5)';
        ctx.fillRect(5, GOAL_BAND_Y - 1, gw + 2, 11);
        ctx.fillStyle = golden ? P.sparkle : P.paper;
        drawFitted(goalLine, 6 + gw / 2, GOAL_BAND_Y, golden ? P.ink : P.paper, 1);

        // The map, always one tap or one key away.
        mapButton = { x: viewW - 24, y: 6, w: 18, h: 16 };
        ctx.fillStyle = 'rgba(47,38,32,0.55)';
        ctx.fillRect(mapButton.x - 1, mapButton.y - 1, mapButton.w + 2, mapButton.h + 2);
        ctx.fillStyle = P.paper;
        ctx.fillRect(mapButton.x, mapButton.y, mapButton.w, mapButton.h);
        // A folded map: three panels with a crease.
        ctx.fillStyle = P.grass3;
        ctx.fillRect(mapButton.x + 2, mapButton.y + 3, 14, 10);
        ctx.fillStyle = P.path;
        ctx.fillRect(mapButton.x + 3, mapButton.y + 6, 12, 2);
        ctx.fillRect(mapButton.x + 8, mapButton.y + 3, 2, 10);
        ctx.fillStyle = P.wallShade;
        ctx.fillRect(mapButton.x + 5, mapButton.y + 3, 1, 10);
        ctx.fillRect(mapButton.x + 12, mapButton.y + 3, 1, 10);

        // The clock, tucked under the map button: small, quiet, out of the way.
        {
            const label = clockText();
            const cw2 = textWidth(label, 1);
            const cx2 = viewW - cw2 - 7;
            const cy2 = 26;
            ctx.fillStyle = 'rgba(47,38,32,0.5)';
            ctx.fillRect(cx2 - 3, cy2 - 1, cw2 + 6, 11);
            drawText(ctx, label, cx2, cy2 + 1, P.paper, 1, 'rgba(24,17,12,0.5)');
        }

        const p = currentPrompt();
        if (p) {
            const label = p.label;
            const key = isTouch() ? TEXT.hint.touch : 'SPACE';
            const w = Math.max(textWidth(label, 1), textWidth(key, 1)) + 10;
            const k = scale / uiDiv;
            const bx = Math.round(Math.min(viewW - w - 4, Math.max(4, (oscar.x - cam.x) * k - w / 2)));
            // A character standing right beside him would be hidden by the
            // bubble, so cast prompts sit a little higher.
            const lift = p.kind.startsWith('cast:') || p.kind.startsWith('throw:') ? 68 : 54;
            // With a caption showing, the hint goes under him instead: above him
            // is where the caption is, and a hint over his head hides the dog.
            const oy = Math.round((oscar.y - cam.y) * k);
            const by = floaters.length > 0
                ? Math.round(Math.min(viewH - 42, oy + 4))
                : Math.round(Math.max(28, oy - lift));
            ctx.fillStyle = 'rgba(47,38,32,0.8)';
            ctx.fillRect(bx - 1, by - 1, w + 2, 21);
            ctx.fillStyle = P.paper;
            ctx.fillRect(bx, by, w, 19);
            drawTextCentered(ctx, label, bx + w / 2, by + 2, P.ink, 1);
            drawTextCentered(ctx, key, bx + w / 2, by + 11, P.inkSoft, 1);
        }

        if (isTouch()) drawTouchControls();
        else if (mode === 'play' && hintT < 30 && !(movedOnce && actedOnce)) {
            // One line only, and clear of the bottom edge of the frame.
            const room = viewW - 40;
            const hint = textWidth(TEXT.hint.keys, 1) <= room ? TEXT.hint.keys : TEXT.hint.keysShort;
            drawFitted(hint, viewW / 2, viewH - 20, P.paper, 1, 'rgba(47,38,32,0.65)');
        }
    }

    // Break a line into as few rows as fit the width, at word boundaries.
    function wrapLine(text: string, maxW: number): string[] {
        if (textWidth(text, 1) <= maxW) return [text];
        const words = text.split(' ');
        const lines: string[] = [];
        let cur = '';
        for (const word of words) {
            const next = cur ? cur + ' ' + word : word;
            if (cur && textWidth(next, 1) > maxW) {
                lines.push(cur);
                cur = word;
            } else {
                cur = next;
            }
        }
        if (cur) lines.push(cur);
        return lines.slice(0, 3);
    }

    // Fit a line inside the canvas: drop the scale first, then break it in two
    // at the word boundary nearest the middle. Nothing is ever clipped.
    function drawFitted(
        text: string, cx: number, y: number, color: string, maxScale = 1, shadow?: string, fitW?: number,
    ): void {
        const maxW = fitW !== undefined ? fitW : viewW - 16;
        for (let s = maxScale; s >= 1; s--) {
            if (textWidth(text, s) <= maxW) {
                drawTextCentered(ctx, text, cx, y, color, s, shadow);
                return;
            }
        }
        const words = text.split(' ');
        let split = words.length;
        let bestDiff = Infinity;
        for (let i = 1; i < words.length; i++) {
            const a = words.slice(0, i).join(' ');
            const b = words.slice(i).join(' ');
            const diff = Math.abs(textWidth(a, 1) - textWidth(b, 1));
            if (textWidth(a, 1) <= maxW && textWidth(b, 1) <= maxW && diff < bestDiff) {
                bestDiff = diff;
                split = i;
            }
        }
        if (split < words.length) {
            drawTextCentered(ctx, words.slice(0, split).join(' '), cx, y - 5, color, 1, shadow);
            drawTextCentered(ctx, words.slice(split).join(' '), cx, y + 5, color, 1, shadow);
        } else {
            drawTextCentered(ctx, text, cx, y, color, 1, shadow);
        }
    }

    function drawTouchControls(): void {
        if (mode !== 'play') return;
        // Joystick.
        const jx = joy ? joy.ox : 30;
        const jy = joy ? joy.oy : viewH - 30;
        ctx.fillStyle = 'rgba(47,38,32,0.22)';
        ctx.beginPath();
        ctx.arc(jx, jy, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(251,241,220,0.5)';
        ctx.beginPath();
        ctx.arc(jx, jy, 7, 0, Math.PI * 2);
        ctx.fill();
        if (joy) {
            const dx = joy.x - joy.ox;
            const dy = joy.y - joy.oy;
            const m = Math.min(1, Math.hypot(dx, dy) / 18);
            const a = Math.atan2(dy, dx);
            ctx.fillStyle = 'rgba(251,241,220,0.85)';
            ctx.beginPath();
            ctx.arc(jx + Math.cos(a) * 18 * m, jy + Math.sin(a) * 18 * m, 7, 0, Math.PI * 2);
            ctx.fill();
        }
        // Paw button.
        const px0 = viewW - 30;
        const py0 = viewH - 30;
        ctx.fillStyle = 'rgba(47,38,32,0.28)';
        ctx.beginPath();
        ctx.arc(px0, py0, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(251,241,220,0.8)';
        ctx.beginPath();
        ctx.arc(px0, py0, 13, 0, Math.PI * 2);
        ctx.fill();
        // Paw print.
        ctx.fillStyle = P.ink;
        ctx.fillRect(px0 - 2, py0 - 1, 4, 4);
        ctx.fillRect(px0 - 6, py0 - 5, 3, 3);
        ctx.fillRect(px0 - 1, py0 - 7, 3, 3);
        ctx.fillRect(px0 + 4, py0 - 5, 3, 3);
    }

    // The map: where he is, where the six things are, and the shape of the
    // place. Drawn from the same layout the world is built from, so it can
    // never drift out of date.
    function drawMap(): void {
        const w = viewW;
        const h = viewH;
        // While the map is open it is the only thing on screen: nothing from the
        // HUD or a line of dialogue shows through behind it.
        ctx.fillStyle = P.ink;
        ctx.fillRect(0, 0, w, h);

        const pad = 6;
        const top = 16;
        const availW = w - pad * 2;
        const availH = h - top - 16;
        // Pixels of map per pixel of world: everything below is world pixels.
        const mw = MAP_W * TILE;
        const mh = MAP_H * TILE;
        const k = Math.min(availW / mw, availH / mh);
        // On a big map the whole thing is a schematic: features keep a minimum
        // size and the rooms stop being drawn, so the picture stays readable
        // instead of turning to noise.
        const far = k < 0.12;
        const ox = Math.round((w - mw * k) / 2);
        const oy = top + Math.round((availH - mh * k) / 2);

        ctx.fillStyle = P.paperEdge;
        ctx.fillRect(ox - 3, oy - 3, Math.round(mw * k) + 6, Math.round(mh * k) + 6);
        ctx.fillStyle = P.grass1;
        ctx.fillRect(ox, oy, Math.round(mw * k), Math.round(mh * k));

        const box = (x0: number, y0: number, x1: number, y1: number, c: string): void => {
            ctx.fillStyle = c;
            ctx.fillRect(
                Math.round(ox + x0 * TILE * k), Math.round(oy + y0 * TILE * k),
                Math.max(1, Math.round((x1 - x0) * TILE * k)),
                Math.max(1, Math.round((y1 - y0) * TILE * k)),
            );
        };

        const dot = Math.max(2, Math.round(w / 90));

        // Trees, so the place reads as grounds and not a lawn.
        for (const t of TREES) {
            const tx = Math.round(ox + (t[0] + 0.5) * TILE * k);
            const ty = Math.round(oy + (t[1] + 0.5) * TILE * k);
            const tr = far ? Math.max(1, dot - 1) : dot;
            ctx.fillStyle = P.leaf2;
            ctx.fillRect(tx - tr, ty - tr, tr * 2 + 1, tr * 2 + 1);
        }

        // Paths first, so the places sit on top of them.
        ctx.strokeStyle = P.path;
        ctx.lineWidth = Math.max(1, 8 * k);
        ctx.lineCap = 'round';
        for (const [a, b] of PATHS) {
            ctx.beginPath();
            ctx.moveTo(ox + a[0] * TILE * k, oy + a[1] * TILE * k);
            ctx.lineTo(ox + b[0] * TILE * k, oy + b[1] * TILE * k);
            ctx.stroke();
        }
        ctx.lineWidth = 1;

        // The pond.
        ell(ctx, ox + POND.tx * TILE * k, oy + POND.ty * TILE * k, POND.rx * TILE * k, POND.ry * TILE * k, P.water);

        // The garden and the house, with the rooms inside it.
        box(GARDEN.x0, GARDEN.y0, GARDEN.x1 + 1, GARDEN.y1 + 1, P.leaf3);
        box(HOUSE.x0, HOUSE.y0, HOUSE.x1 + 1, HOUSE.y1 + 1, P.wall);
        if (far) {
            // The house as one block with a roof, since six rooms would be six
            // pixels each at this size.
            box(HOUSE.x0, HOUSE.y0, HOUSE.x1 + 1, HOUSE.y1 + 1, P.floor2);
            box(HOUSE.x0, HOUSE.y0, HOUSE.x1 + 1, HOUSE.y0 + 1, P.roof);
        }
        for (const room of far ? [] : world.rooms) {
            box(room.x0, room.y0, room.x1, room.y1, P.floor2);
        }
        // Room outlines, so the house reads as six rooms and not one slab.
        for (const room of far ? [] : world.rooms) {
            const x0 = Math.round(ox + room.x0 * TILE * k);
            const y0 = Math.round(oy + room.y0 * TILE * k);
            const x1 = Math.round(ox + room.x1 * TILE * k);
            const y1 = Math.round(oy + room.y1 * TILE * k);
            ctx.fillStyle = P.wallShade;
            ctx.fillRect(x0, y0, Math.max(1, x1 - x0), 1);
            ctx.fillRect(x0, y1 - 1, Math.max(1, x1 - x0), 1);
            ctx.fillRect(x0, y0, 1, Math.max(1, y1 - y0));
            ctx.fillRect(x1 - 1, y0, 1, Math.max(1, y1 - y0));
        }

        // Names on the places. They are the same size whatever the map scale,
        // so on a big map they can land on each other: each one steps down
        // until it has clear air.
        const placed: { x: number; y: number; w: number; h: number }[] = [];
        const markerBoxes: { x: number; y: number; w: number; h: number }[] = [];
        const markBox = (mx: number, my: number, half: number): void => {
            markerBoxes.push({ x: mx - half - 1, y: my - half - 1, w: half * 2 + 3, h: half * 2 + 3 });
        };
        for (const sp of world.spots) {
            markBox(Math.round(ox + sp.x * k), Math.round(oy + sp.y * k), dot + 1);
        }
        for (const a of actors) markBox(Math.round(ox + a.x * k), Math.round(oy + a.y * k), dot);
        markBox(Math.round(ox + oscar.x * k), Math.round(oy + oscar.y * k), dot + 2);

        const hits = (r: { x: number; y: number; w: number; h: number }): boolean =>
            placed.some((p) => r.x < p.x + p.w + 2 && r.x + r.w > p.x - 2 && r.y < p.y + p.h + 2 && r.y + r.h > p.y - 2)
            || markerBoxes.some((m) => r.x < m.x + m.w + 1 && r.x + r.w > m.x - 1 && r.y < m.y + m.h + 1 && r.y + r.h > m.y - 1);

        /**
         * A name for a place. Area names sit in the middle of their ground with
         * no plate, so they read as part of the map; the two buildings get a
         * plate because they are things, not ground. Markers win: a label moves
         * until it is clear of every marker and every other label.
         */
        const label = (text: string, tx: number, ty: number, plate = false): void => {
            const lx = Math.round(ox + tx * TILE * k);
            const startY = Math.round(oy + ty * TILE * k);
            const tw = textWidth(text, 1);
            const mapBottom = oy + Math.round(mh * k);
            const mapRight = ox + Math.round(mw * k);
            // Down first, then up, then to either side, and never off the panel.
            const tries: [number, number][] = [
                [0, 0], [0, 10], [0, 20], [0, 30], [0, -10], [0, -20],
                [-(tw + 10), 0], [tw + 10, 0], [-(tw + 10), 10], [tw + 10, 10],
            ];
            let px = lx;
            let ly = startY;
            const box = { x: lx - 2, y: startY - 1, w: tw + 4, h: 9 };
            for (const [dx, dy] of tries) {
                px = lx + dx;
                ly = startY + dy;
                box.x = px - 2;
                box.y = ly - 1;
                if (px < ox + 2 || px + tw + 2 > mapRight - 2) continue;
                if (ly < oy + 2 || ly + 9 > mapBottom - 2) continue;
                if (!hits(box)) break;
            }
            placed.push({ ...box });
            if (plate) {
                ctx.fillStyle = 'rgba(47,38,32,0.6)';
                ctx.fillRect(px - 2, ly - 1, tw + 4, 9);
                drawText(ctx, text, px, ly, P.paper, 1);
            } else {
                drawText(ctx, text, px, ly, P.paperEdge, 1, 'rgba(47,38,32,0.75)');
            }
        };
        label('HOUSE', HOUSE.x0, HOUSE.y0 - 1.7, true);
        label('GARDEN', GARDEN.x0, GARDEN.y0 - 1.7, true);
        if (far) {
            label('THE WOODS', 14, 70);
            label('THE FIELD', 74, 92);
        }
        if (availW > 150) label('POND', POND.tx - 3, POND.ty + POND.ry + 0.6);

        // The six things: bright when found, a ring when still out there.
        for (let i = 0; i < world.spots.length; i++) {
            const sp = world.spots[i];
            const px0 = Math.round(ox + sp.x * k);
            const py0 = Math.round(oy + sp.y * k);
            const s2 = dot + 1;
            if (found[sp.item]) {
                ctx.fillStyle = P.panel;
                ctx.fillRect(px0 - s2, py0 - s2, s2 * 2 + 1, s2 * 2 + 1);
                ctx.fillStyle = P.sparkle;
                ctx.fillRect(px0 - s2 + 1, py0 - s2 + 1, s2 * 2 - 1, s2 * 2 - 1);
            } else {
                ctx.fillStyle = P.panel;
                ctx.fillRect(px0 - s2, py0 - s2, s2 * 2 + 1, s2 * 2 + 1);
                ctx.fillStyle = P.paper;
                ctx.fillRect(px0 - s2 + 1, py0 - s2 + 1, s2 * 2 - 1, s2 * 2 - 1);
                ctx.fillStyle = P.inkSoft;
                ctx.fillRect(px0, py0, 1, 1);
            }
        }

        // Everyone else, then him on top.
        for (const a of actors) {
            const ax = Math.round(ox + a.x * k);
            const ay = Math.round(oy + a.y * k);
            ctx.fillStyle = P.panel;
            ctx.fillRect(ax - dot, ay - dot, dot * 2 + 1, dot * 2 + 1);
            ctx.fillStyle = a.def.look.shirt;
            ctx.fillRect(ax - dot + 1, ay - dot + 1, dot * 2 - 1, dot * 2 - 1);
        }
        const hx = Math.round(ox + oscar.x * k);
        const hy = Math.round(oy + oscar.y * k);
        const hd = dot + 2;
        ctx.fillStyle = P.panel;
        ctx.fillRect(hx - hd, hy - hd, hd * 2 + 1, hd * 2 + 1);
        ctx.fillStyle = Math.sin(t * 6) > 0 ? P.oscarBack : P.oscarLight;
        ctx.fillRect(hx - hd + 1, hy - hd + 1, hd * 2 - 1, hd * 2 - 1);
        ctx.fillStyle = P.fur;
        ctx.fillRect(hx - 2, hy - 2, 5, 5);
        ctx.fillStyle = P.paper;
        ctx.fillRect(hx - 1, hy - 1, 1, 1);

        // His own list, if he has one. Empty by default: the map does not
        // invent anything for him to want.
        if (AGENDA.length > 0) {
            let ly = oy + Math.round(mh * k) + 6;
            drawText(ctx, "OSCAR'S LIST", ox, ly, P.paper, 1, 'rgba(47,38,32,0.7)');
            ly += 10;
            for (const item of AGENDA) {
                const done = agendaDone.has(item.id);
                drawText(ctx, (done ? 'X ' : '- ') + item.label, ox, ly, done ? P.inkSoft : P.paper, 1, 'rgba(47,38,32,0.7)');
                ly += 9;
            }
        }

        drawFitted(TEXT.map.title, w / 2, 4, P.paper, 1, 'rgba(47,38,32,0.6)');
        const hint = isTouch() ? TEXT.map.close : TEXT.map.key + ' TO CLOSE';
        drawFitted(hint, w / 2, h - 11, P.paperEdge, 1, 'rgba(47,38,32,0.6)');
    }

    function drawTitle(): void {
        const w = viewW;
        const h = viewH;
        // A wash over the real scene, heaviest where the type sits.
        const wash = ctx.createLinearGradient(0, 0, 0, h);
        wash.addColorStop(0, 'rgba(47,38,32,0.42)');
        wash.addColorStop(0.45, 'rgba(47,38,32,0.58)');
        wash.addColorStop(1, 'rgba(47,38,32,0.72)');
        ctx.fillStyle = wash;
        ctx.fillRect(0, 0, w, h);
        // The bottom block (start prompt, then the job for the day) is pinned to
        // the bottom, and the title runs down from the portrait. Nothing can
        // collide or fall off, whatever shape the canvas is.
        const goalText = TEXT.goal.line;
        const goalTwo = textWidth(goalText, 1) > w - 16;
        const goalTop = h - 6 - (goalTwo ? 17 : 7);
        const startTop = goalTop - 11;

        const pw = Math.min(w - 36, 116);
        const ph = Math.round(Math.min(pw * 0.78, h * (h < 200 ? 0.42 : 0.30)));
        const pxx = Math.round((w - pw) / 2);
        const pyy = Math.max(4, Math.round(h * 0.05));
        ctx.fillStyle = P.panel;
        ctx.fillRect(pxx - 4, pyy - 4, pw + 8, ph + 8);
        ctx.save();
        ctx.beginPath();
        ctx.rect(pxx, pyy, pw, ph);
        ctx.clip();
        ctx.translate(pxx, pyy);
        drawPortrait(ctx, pw, ph);
        ctx.restore();

        const s1 = w < 220 ? 2 : 3;
        let y = pyy + ph + 10;
        drawFitted(TEXT.title.line1, w / 2, y, P.paper, s1, 'rgba(47,38,32,0.65)');
        y += 7 * s1 + 4;
        drawFitted(TEXT.title.line2, w / 2, y, P.paper, 2, 'rgba(47,38,32,0.65)');
        y += 14 + 8;

        // The tagline only if it fits between the title and the start prompt.
        const tagText = TEXT.title.tagline;
        const tagTwo = textWidth(tagText, 1) > w - 16;
        const tagBottom = y + (tagTwo ? 12 : 0) + 7;
        if (tagBottom <= startTop - 2) {
            drawFitted(tagText, w / 2, y, P.paperEdge, 1, 'rgba(24,17,12,0.7)');
        }
        const blink = Math.sin(t * 3) > -0.3;
        if (blink) {
            drawFitted(isTouch() ? TEXT.title.startTouch : TEXT.title.startKey, w / 2, startTop, P.paper, 1, 'rgba(24,17,12,0.7)');
        }
        drawFitted(goalText, w / 2, goalTop, P.paper, 1, 'rgba(47,38,32,0.6)');
    }

    let lastButton: { x: number; y: number; w: number; h: number } | null = null;
    let mapButton: { x: number; y: number; w: number; h: number } | null = null;

    function drawEndCard(): void {
        const w = viewW;
        const h = viewH;
        ctx.fillStyle = 'rgba(24,17,12,0.62)';
        ctx.fillRect(0, 0, w, h);

        // A card, not a scatter of lines: the pile he made, then what happened.
        const cw = Math.min(w - 24, 236);
        const padX = 12;
        const inner = cw - padX * 2;
        let hs = 2;
        while (hs > 1 && textWidth(TEXT.ending.headline, hs) > inner) hs--;
        const rows = wrapLine(TEXT.ending.line, inner);
        const hasPillows = floofed > 0;
        // Measured, so the last row of the line never lands on the button.
        const ch = Math.min(h - 16,
            24 + 7 * hs + 5 + rows.length * 9 + (hasPillows ? 9 : 0) + 8 + 16 + 8);
        const cx = Math.round((w - cw) / 2);
        const cy = Math.round((h - ch) / 2);
        ctx.fillStyle = 'rgba(30,22,16,0.35)';
        ctx.fillRect(cx + 2, cy + 3, cw, ch);
        ctx.fillStyle = P.paper;
        ctx.fillRect(cx, cy, cw, ch);
        ctx.fillStyle = P.panel;
        ctx.fillRect(cx, cy, cw, 2);
        ctx.fillRect(cx, cy + ch - 2, cw, 2);
        ctx.fillRect(cx, cy, 2, ch);
        ctx.fillRect(cx + cw - 2, cy, 2, ch);

        // The six things, in a row, where they ended up.
        const icons = ITEM_IDS.length;
        const gap = 16;
        const rx = cx + Math.round((cw - icons * gap) / 2);
        for (let i = 0; i < icons; i++) {
            drawItemIcon(ctx, ITEM_IDS[i], rx + i * gap + gap / 2, cy + 12);
        }
        ctx.fillStyle = 'rgba(107,86,71,0.25)';
        ctx.fillRect(cx + padX, cy + 21, inner, 1);

        let y = cy + 27;
        drawFitted(TEXT.ending.headline, w / 2, y, P.ink, hs, undefined, inner);
        y += 7 * hs + 5;
        for (const row of rows) {
            drawFitted(row, w / 2, y, P.inkSoft, 1, undefined, inner);
            y += 9;
        }
        if (hasPillows) {
            drawFitted(TEXT.ending.pillows + ' ' + floofed, w / 2, y, P.inkSoft, 1, undefined, inner);
        }

        const bw = Math.min(cw - 24, 92);
        const bh = 16;
        const bx = Math.round((w - bw) / 2);
        const by = cy + ch - bh - 8;
        ctx.fillStyle = P.ink;
        ctx.fillRect(bx, by, bw, bh);
        ctx.fillStyle = P.paper;
        ctx.fillRect(bx, by + bh - 2, bw, 2);
        drawTextCentered(ctx, TEXT.ending.again, w / 2, by + 5, P.paper, 1);
        lastButton = { x: bx, y: by, w: bw, h: bh };
    }

    /* -------------------------------------------------------------- input */

    function toGame(ev: PointerEvent): { x: number; y: number } {
        const r = canvas.getBoundingClientRect();
        return { x: ((ev.clientX - r.left) / r.width) * viewW, y: ((ev.clientY - r.top) / r.height) * viewH };
    }

    function onPointerDown(ev: PointerEvent): void {
        canvas.focus();
        lastInputTouch = ev.pointerType !== 'mouse';
        const p = toGame(ev);
        if (mode === 'title') {
            actionQueued = true;
            return;
        }
        if (mode === 'endcard') {
            if (lastButton && p.x > lastButton.x && p.x < lastButton.x + lastButton.w
                && p.y > lastButton.y && p.y < lastButton.y + lastButton.h) {
                resetDay();
            }
            return;
        }
        if (mapOpen) {
            mapOpen = false;
            return;
        }
        if (mapButton && p.x > mapButton.x - 2 && p.x < mapButton.x + mapButton.w + 2
            && p.y > mapButton.y - 2 && p.y < mapButton.y + mapButton.h + 2) {
            mapOpen = true;
            return;
        }
        if (!lastInputTouch) {
            actionQueued = true;
            return;
        }
        if (p.x < viewW * 0.5) {
            joy = { id: ev.pointerId, ox: p.x, oy: p.y, x: p.x, y: p.y };
        } else {
            actionTouch = { id: ev.pointerId };
            actionQueued = true;
        }
        ev.preventDefault();
    }

    function onPointerMove(ev: PointerEvent): void {
        if (joy && ev.pointerId === joy.id) {
            const p = toGame(ev);
            joy.x = p.x;
            joy.y = p.y;
        }
    }

    function onPointerUp(ev: PointerEvent): void {
        if (joy && ev.pointerId === joy.id) joy = null;
        if (actionTouch && ev.pointerId === actionTouch.id) actionTouch = null;
    }

    function onKeyDown(ev: KeyboardEvent): void {
        const k = ev.key.toLowerCase();
        keys.add(k);
        lastInputTouch = false;
        if (k === ' ' || k === 'enter' || k === 'e') {
            actionQueued = true;
            ev.preventDefault();
        }
        if (k === 'm') {
            mapOpen = !mapOpen;
            ev.preventDefault();
            return;
        }
        if (k === 'escape' && mapOpen) {
            mapOpen = false;
            return;
        }
        if (k.startsWith('arrow')) ev.preventDefault();
    }

    function onKeyUp(ev: KeyboardEvent): void {
        keys.delete(ev.key.toLowerCase());
    }

    function resetDay(): void {
        for (const k of ITEM_IDS) found[k] = false;
        for (const k of Object.keys(sniffed)) delete sniffed[Number(k)];
        golden = false;
        oscar.x = 17.5 * TILE;
        oscar.y = 26.5 * TILE;
        oscar.pose = 'idle';
        oscar.poseT = 0;
        oscar.carry = false;
        for (const a of actors) {
            a.x = a.def.at.x * TILE;
            a.y = a.def.at.y * TILE;
            a.tx = a.x;
            a.ty = a.y;
            a.calling = false;
            a.crouchT = 0;
            a.pose = 'idle';
        }
        ball.state = 'ground';
        ball.x = world.ballHome.x;
        ball.y = world.ballHome.y;
        mode = 'play';
        fade = 1;
        hintT = 0;
    }

    function frame(now: number): void {
        if (!last) last = now;
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        update(dt);
        render();
        raf = requestAnimationFrame(frame);
    }

    // Debug handle for verification.
    const w = window as unknown as Record<string, unknown>;
    w.__oscar = {
        state: () => ({
            mode,
            x: Math.round(oscar.x),
            y: Math.round(oscar.y),
            found: foundCount(),
            prompt: currentPrompt() ? currentPrompt()?.label : null,
            golden,
            view: { w: wvw, h: wvh, scale, uiDiv, uiW: viewW, uiH: viewH },
            clock: clockText(),
            dayMinutes,
        }),
        solidAt: (tx: number, ty: number) => isSolid(world, tx * TILE + TILE / 2, ty * TILE + TILE / 2),
        rooms: () => world.rooms.map((r) => ({ id: r.id, x0: r.x0, y0: r.y0, x1: r.x1, y1: r.y1 })),
        setClock: (m: number) => { dayMinutes = m; },
        teleport: (x: number, y: number) => {
            oscar.x = x;
            oscar.y = y;
        },
        act: () => {
            actionQueued = true;
        },
        cast: () => actors.map((a) => ({
            id: a.def.id, x: Math.round(a.x), y: Math.round(a.y), pose: a.pose,
            beat: a.beatIndex, busy: Math.round(a.busy * 10) / 10,
            cool: Math.round(a.cool * 10) / 10, armed: Math.round(a.armedAgain * 10) / 10,
        })),
    };

    const ro = new ResizeObserver(() => resize());
    ro.observe(host);
    resize();
    cam.x = clampCam(oscar.x - wvw / 2, WORLD_W - wvw);
    cam.y = clampCam(oscar.y - wvh / 2, WORLD_H - wvh);

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    canvas.setAttribute('tabindex', '0');
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    raf = requestAnimationFrame(frame);

    return {
        destroy: () => {
            cancelAnimationFrame(raf);
            ro.disconnect();
            canvas.removeEventListener('pointerdown', onPointerDown);
            canvas.removeEventListener('pointermove', onPointerMove);
            canvas.removeEventListener('pointerup', onPointerUp);
            canvas.removeEventListener('pointercancel', onPointerUp);
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('keyup', onKeyUp);
            delete w.__oscar;
        },
    };
}
