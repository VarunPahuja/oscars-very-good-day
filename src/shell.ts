// The page. One game with two ways of drawing it: the 2D build and the 3D
// build, behind one switch. The shell owns the stage, the switch and the
// remembered choice; each build owns its own canvas and loop, and hands back a
// way to be taken away again.

import { mountOscar } from './game/engine';
import { mount3d } from '../src3d/main';

type Build = '2d' | '3d';

const KEY = 'oscar.build';
const stage = document.getElementById('stage') as HTMLElement;
const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-build]'));

let handle: { destroy: () => void } | null = null;
let current: Build | null = null;

function remembered(): Build {
    try {
        const v = localStorage.getItem(KEY);
        if (v === '2d' || v === '3d') return v;
    } catch {
        // No storage (a file:// page, a locked-down browser): just pick one.
    }
    return '3d';
}

function remember(build: Build): void {
    try {
        localStorage.setItem(KEY, build);
    } catch {
        // Nothing to remember with. The switch still works for this visit.
    }
}

function paintSwitch(): void {
    // The map takes the whole screen, so the switch gets out of its way.
window.addEventListener('oscar-map', (e) => {
    const open = (e as CustomEvent).detail === true;
    document.body.classList.toggle('map-open', open);
});

for (const b of buttons) {
        const on = b.dataset.build === current;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.classList.toggle('on', on);
    }
}

function start(build: Build): void {
    if (current === build && handle) return;
    if (handle) {
        handle.destroy();
        handle = null;
    }
    stage.innerHTML = '';
    current = build;
    if (build === '2d') {
        const canvas = document.createElement('canvas');
        canvas.id = 'game';
        canvas.setAttribute('aria-label', "Oscar's Very Good Day, a small game");
        stage.appendChild(canvas);
        handle = mountOscar(canvas, stage);
    } else {
        handle = mount3d(stage);
    }
    remember(build);
    paintSwitch();
}

for (const b of buttons) {
    b.addEventListener('click', () => {
        const want = b.dataset.build === '2d' ? '2d' : '3d';
        start(want);
        b.blur();
    });
}

// Tab switches between the two, so a keyboard can reach it too.
window.addEventListener('keydown', (e) => {
    if (e.key === 'Tab' && !e.altKey && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        start(current === '2d' ? '3d' : '2d');
    }
});

start(remembered());
