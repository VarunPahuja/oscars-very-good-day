// Oscar's Very Good Day, in three dimensions.
//
// The rule for the look: everything is rendered at one small internal
// resolution (216 lines, whatever the aspect), and the canvas is scaled up to
// the window with nearest-neighbour. Nothing is ever drawn at screen
// resolution, so every pixel in the picture is the same size and lines up.

import * as THREE from 'three';
import { Typing, newTyping, tickTyping, finishTyping } from '../src/shared/typewriter';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {
    MAP_W, MAP_H, HOUSE, GARDEN, ROOMS, ROOM_DOORS, POND, PATHS, TREES, BUSHES, LANDMARKS,
} from '../src/game/content/layout';
import { TEXT } from '../src/game/content/text';
import { drawMap as drawSharedMap } from '../src/shared/map';
import { ITEM_IDS } from '../src/game/content/items';
import {
    hudLayout, measureList, drawChecklist, drawClock, drawMapButton, drawPlate, drawEndCard,
    drawPrompt, type HudState,
} from '../src/shared/hud';
import { P } from '../src/game/palette';
import { drawText, textWidth } from '../src/game/font';
import { buildProps, oneProp } from './props';
import { DIG_SPOTS } from '../src/game/content/layout';
import { buildHuman, buildChair, type Limbs, type Look } from './people';
import { CAST, type Character } from '../src/game/content/people';
import { beginBeat, castPrompt, finishBeat, newBeatState, tickBeat, type BeatEvent, type BeatState } from '../src/shared/beats';

/**
 * Mount the three-dimensional build into a host element. The shell owns the
 * page; this owns the canvas, the HUD canvas, and the loop, and hands back a
 * way to take it all away again.
 */
export function mount3d(host: HTMLElement): { destroy: () => void } {
    const INTERNAL_LINES = 216;

    /**
     * The day. Twelve real minutes is a full day: long enough to wander without
     * being hurried, short enough that he sees the light change and Mausi come and
     * go inside one sitting. Two game minutes pass every real second.
     */
    const DAY_SECONDS = 12 * 60;
    const MINUTES_PER_SECOND = 1440 / DAY_SECONDS;
    const DAY_START = 8 * 60;          // he starts at eight in the morning

    const c = (hex: string) => new THREE.Color(hex);

    /** A thumb, not a mouse: the map hint says CLOSE rather than a key. */
    const TOUCH = ('ontouchstart' in window) || (navigator.maxTouchPoints || 0) > 0;

    /* ---------------------------------------------------------------- renderer */

    const canvas = document.createElement('canvas');
    canvas.id = 'view';
    canvas.setAttribute('aria-label', "Oscar's Very Good Day, in three dimensions");
    host.appendChild(canvas);
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(1);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.BasicShadowMap;   // crisp, not soft
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();

    // The sky: a cheap gradient on a big sphere, its two colours driven by the
    // clock, plus stars that come out at night. No texture, no shader file.
    const skyUniforms = {
        top: { value: new THREE.Color('#8fc4e8') },
        bottom: { value: new THREE.Color('#e9d9b4') },
    };
    const skyDome = new THREE.Mesh(
        new THREE.SphereGeometry(90, 16, 12),
        new THREE.ShaderMaterial({
            uniforms: skyUniforms,
            side: THREE.BackSide,
            depthWrite: false,
            vertexShader: `
                varying float vY;
                void main() {
                    vY = normalize(position).y;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform vec3 top;
                uniform vec3 bottom;
                varying float vY;
                void main() {
                    float k = clamp(vY * 1.6 + 0.25, 0.0, 1.0);
                    gl_FragColor = vec4(mix(bottom, top, k), 1.0);
                }
            `,
        }),
    );
    scene.add(skyDome);

    // Stars: a few dozen points, only out at night.
    const starCount = 90;
    const starGeo = new THREE.BufferGeometry();
    {
        const pos = new Float32Array(starCount * 3);
        for (let i = 0; i < starCount; i++) {
            const a = (i * 2.399963) % (Math.PI * 2);
            const h = 0.15 + ((i * 37) % 70) / 100;
            const r = 78;
            const rad = Math.sqrt(Math.max(0, 1 - h * h));
            pos[i * 3] = Math.cos(a) * r * rad;
            pos[i * 3 + 1] = h * r;
            pos[i * 3 + 2] = Math.sin(a) * r * rad;
        }
        starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    }
    const starMat = new THREE.PointsMaterial({
        color: '#fff6d8', size: 2, sizeAttenuation: false, transparent: true, opacity: 0,
    });
    const stars = new THREE.Points(starGeo, starMat);
    stars.frustumCulled = false;
    scene.add(stars);
    scene.background = c(P.grass2);
    scene.fog = new THREE.Fog(c(P.grass2).getHex(), 30, 64);

    const camera = new THREE.PerspectiveCamera(55, 1, 0.2, 140);

    // The HUD is drawn into its own canvas at exactly the same internal resolution
    // as the world, then upscaled the same way, so its pixels are the world's
    // pixels. Nothing here is drawn at screen resolution.
    const hud = document.createElement('canvas');
    hud.style.position = 'absolute';
    hud.style.left = '0';
    hud.style.top = '0';
    hud.style.imageRendering = 'pixelated';
    hud.style.pointerEvents = 'none';
    host.appendChild(hud);
    const hctx = hud.getContext('2d')!;

    let internalW = 384;
    let internalH = INTERNAL_LINES;

    function resize(): void {
        // The host, not the window: the page may put the game inside a frame.
        const w = Math.max(240, host.clientWidth || window.innerWidth);
        const h = Math.max(180, host.clientHeight || window.innerHeight);
        internalH = INTERNAL_LINES;
        // Square pixels at every aspect: the width follows from the height, so a
        // phone in portrait gets a narrow buffer rather than a squashed one.
        internalW = Math.max(96, Math.round(internalH * (w / h)));
        renderer.setSize(internalW, internalH, false);
        canvas.style.width = w + 'px';
        canvas.style.height = h + 'px';
        camera.aspect = internalW / internalH;
        camera.updateProjectionMatrix();
        hud.width = internalW;
        hud.height = internalH;
        hud.style.width = w + 'px';
        hud.style.height = h + 'px';
    }
    const onResize = (): void => resize();

    /* ------------------------------------------------------------------- light */

    // A low warm sun, and enough ambient that indoors is not a cave.
    const hemi = new THREE.HemisphereLight(c('#ffe6bd'), c('#5b6b4a'), 1.15);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(c('#ffd9a0'), 1.45);
    sun.position.set(-24, 22, 14);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 90;
    sun.shadow.camera.left = -22;
    sun.shadow.camera.right = 22;
    sun.shadow.camera.top = 22;
    sun.shadow.camera.bottom = -22;
    sun.shadow.bias = -0.0015;
    scene.add(sun);
    scene.add(sun.target);

    /* ------------------------------------------------------------------- world */

    const wx = (tx: number) => tx - MAP_W / 2;
    const wz = (ty: number) => ty - MAP_H / 2;

    const flat = (color: string) => new THREE.MeshLambertMaterial({ color: c(color) });
    const mat = flat;

    // One pixel per tile, nearest-filtered: the ground is a chunky colour map.
    function groundTexture(): THREE.Texture {
        const cv = document.createElement('canvas');
        const S = 4;                       // texture pixels per tile
        cv.width = MAP_W * S;
        cv.height = MAP_H * S;
        const g = cv.getContext('2d')!;
        // Grass, textured per texel rather than per tile, in close tones so it
        // reads as grass and not as a chessboard.
        for (let ty = 0; ty < MAP_H * S; ty++) {
            for (let tx = 0; tx < MAP_W * S; tx++) {
                const n = ((tx * 374761393) ^ (ty * 668265263)) >>> 0;
                const t = (n >>> 7) % 17;
                g.fillStyle = t === 0 ? P.grassTuft : t < 3 ? P.grass1 : t < 11 ? P.grass2 : P.grass3;
                g.fillRect(tx, ty, 1, 1);
            }
        }
        // Paths, drawn as fat pixels along their polylines.
        g.fillStyle = P.path;
        for (const path of PATHS) {
            for (let i = 0; i < path.length - 1; i++) {
                const [x0, y0] = path[i];
                const [x1, y1] = path[i + 1];
                const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2 + 1;
                for (let s = 0; s <= steps; s++) {
                    const k = s / steps;
                    const px = Math.round(x0 + (x1 - x0) * k);
                    const py = Math.round(y0 + (y1 - y0) * k);
                    g.fillRect((px - 1) * S, (py - 1) * S, 3 * S, 3 * S);
                }
            }
        }
        // The pond.
        g.fillStyle = P.water;
        for (let y = 0; y < MAP_H; y++) {
            for (let x = 0; x < MAP_W; x++) {
                const dx = (x - POND.tx) / POND.rx;
                const dy = (y - POND.ty) / POND.ry;
                if (dx * dx + dy * dy <= 1) g.fillRect(x * S, y * S, S, S);
            }
        }
        // Room floors.
        const floorOf: Record<string, string> = {
            wood: P.floor, oak: P.floor2, tile: P.tileA, carpet: P.carpet, dark: P.floor3,
        };
        for (const r of ROOMS) {
            g.fillStyle = floorOf[r.floor] || P.floor;
            g.fillRect(r.x0 * S, r.y0 * S, (r.x1 - r.x0) * S, (r.y1 - r.y0) * S);
        }
        const tex = new THREE.CanvasTexture(cv);
        tex.magFilter = THREE.NearestFilter;
        tex.minFilter = THREE.NearestFilter;
        tex.generateMipmaps = false;
        tex.colorSpace = THREE.SRGBColorSpace;
        return tex;
    }

    const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(MAP_W, MAP_H),
        new THREE.MeshLambertMaterial({ map: groundTexture() }),
    );
    // The world does not stop at the map: a plain apron of grass runs out to the
    // horizon so the edge never reads as the edge of a table.
    const apron = new THREE.Mesh(
        new THREE.PlaneGeometry(420, 420),
        new THREE.MeshLambertMaterial({ color: c(P.grass3) }),
    );
    apron.rotation.x = -Math.PI / 2;
    apron.position.y = -0.02;
    apron.receiveShadow = false;
    scene.add(apron);

    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Collision: one boolean per tile.
    const solid: Uint8Array = new Uint8Array(MAP_W * MAP_H);
    const mark = (tx: number, ty: number) => {
        if (tx >= 0 && ty >= 0 && tx < MAP_W && ty < MAP_H) solid[ty * MAP_W + tx] = 1;
    };
    const isSolid = (tx: number, ty: number) =>
        tx < 0 || ty < 0 || tx >= MAP_W || ty >= MAP_H || solid[ty * MAP_W + tx] === 1;

    const doorSet = new Set<string>();
    for (const [x, y] of ROOM_DOORS) doorSet.add(x + ',' + y);
    for (const [x, y] of HOUSE.door) doorSet.add(x + ',' + y);

    const WALL_H = 2.7;
    const WALL_T = 0.55;
    const wallGeos: THREE.BufferGeometry[] = [];

    function wallBox(tx: number, ty: number, w: number, d: number): void {
        const g = new THREE.BoxGeometry(w, WALL_H, d);
        g.translate(wx(tx) + w / 2, WALL_H / 2, wz(ty) + d / 2);
        wallGeos.push(g);
    }

    // Walls around a rectangle, with gaps for doors. Runs of solid tiles merge.
    function wallRect(x0: number, y0: number, x1: number, y1: number, doorGaps: [number, number][]): void {
        const gaps = new Set(doorGaps.map(([x, y]) => x + ',' + y));
        const runs = (from: number, to: number, fixed: number, horizontal: boolean) => {
            let start = -1;
            for (let i = from; i <= to; i++) {
                const tx = horizontal ? i : fixed;
                const ty = horizontal ? fixed : i;
                const open = gaps.has(tx + ',' + ty);
                if (!open && start < 0) start = i;
                if ((open || i === to) && start >= 0) {
                    const end = open ? i - 1 : i;
                    if (end >= start) {
                        const len = end - start + 1;
                        if (horizontal) wallBox(start, fixed, len, WALL_T);
                        else wallBox(fixed, start, WALL_T, len);
                        for (let k = start; k <= end; k++) {
                            if (horizontal) mark(k, fixed);
                            else mark(fixed, k);
                        }
                    }
                    start = -1;
                }
            }
        };
        runs(x0, x1, y0, true);
        runs(x0, x1, y1, true);
        runs(y0, y1, x0, false);
        runs(y0, y1, x1, false);
    }

    wallRect(HOUSE.x0, HOUSE.y0, HOUSE.x1, HOUSE.y1, HOUSE.door);
    for (const r of ROOMS) wallRect(r.x0, r.y0, r.x1, r.y1, ROOM_DOORS);

    const wallMesh = new THREE.Mesh(
        mergeGeometries(wallGeos),
        new THREE.MeshLambertMaterial({ color: c(P.wall) }),
    );
    wallMesh.castShadow = true;
    wallMesh.receiveShadow = true;
    scene.add(wallMesh);
    for (const g of wallGeos) g.dispose();

    // Pond.
    const pond = new THREE.Mesh(
        new THREE.CircleGeometry(1, 24),
        new THREE.MeshLambertMaterial({ color: c(P.water), transparent: true, opacity: 0.92 }),
    );
    pond.rotation.x = -Math.PI / 2;
    pond.scale.set(POND.rx, POND.ry, 1);
    pond.position.set(wx(POND.tx), 0.02, wz(POND.ty));
    scene.add(pond);
    for (let y = 0; y < MAP_H; y++) {
        for (let x = 0; x < MAP_W; x++) {
            const dx = (x - POND.tx) / POND.rx;
            const dy = (y - POND.ty) / POND.ry;
            if (dx * dx + dy * dy <= 1) mark(x, y);
        }
    }

    // Trees and bushes: chunky boxes, instanced, one draw call each.
    const trunkGeo = new THREE.BoxGeometry(0.34, 1.1, 0.34);
    trunkGeo.translate(0, 0.55, 0);
    const canopyGeo = mergeGeometries([
        (() => { const g = new THREE.BoxGeometry(1.5, 1.1, 1.5); g.translate(0, 1.6, 0); return g; })(),
        (() => { const g = new THREE.BoxGeometry(1.1, 0.8, 1.1); g.translate(0, 2.35, 0); return g; })(),
    ]);
    const trunks = new THREE.InstancedMesh(trunkGeo, flat('#6b4a30'), TREES.length);
    const canopies = new THREE.InstancedMesh(canopyGeo, flat(P.grassDark), TREES.length);
    trunks.castShadow = canopies.castShadow = true;
    canopies.receiveShadow = true;
    {
        const m = new THREE.Matrix4();
        const q = new THREE.Quaternion();
        const s = new THREE.Vector3();
        const v = new THREE.Vector3();
        TREES.forEach(([tx, ty], i) => {
            const h = 0.85 + ((i * 37) % 30) / 100;
            v.set(wx(tx + 0.5), 0, wz(ty + 0.5));
            q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ((i * 53) % 8) * 0.785);
            s.set(h, h, h);
            m.compose(v, q, s);
            trunks.setMatrixAt(i, m);
            canopies.setMatrixAt(i, m);
            mark(tx, ty);
        });
    }
    scene.add(trunks, canopies);

    const bushGeo = new THREE.BoxGeometry(0.9, 0.6, 0.9);
    const bushes = new THREE.InstancedMesh(bushGeo, flat(P.grass3), BUSHES.length);
    bushes.castShadow = true;
    {
        const m = new THREE.Matrix4();
        const q = new THREE.Quaternion();
        const s = new THREE.Vector3();
        const v = new THREE.Vector3();
        BUSHES.forEach(([tx, ty], i) => {
            const h = 0.8 + ((i * 29) % 40) / 100;
            v.set(wx(tx + 0.5), 0.3 * h, wz(ty + 0.5));
            q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ((i * 71) % 8) * 0.785);
            s.set(h, h, h);
            m.compose(v, q, s);
            bushes.setMatrixAt(i, m);
            mark(tx, ty);
        });
    }
    scene.add(bushes);

    // A roof, so the house reads as a house from outside. Hidden when he is inside.
    const roof = new THREE.Mesh(
        new THREE.BoxGeometry(HOUSE.x1 - HOUSE.x0 + 1.6, 0.5, HOUSE.y1 - HOUSE.y0 + 1.6),
        flat(P.roof),
    );
    roof.position.set(
        wx((HOUSE.x0 + HOUSE.x1) / 2 + 0.5),
        WALL_H + 0.25,
        wz((HOUSE.y0 + HOUSE.y1) / 2 + 0.5),
    );
    roof.castShadow = true;
    scene.add(roof);

    // A ceiling, so a room is a room and not an open box. It hides with the roof.
    const ceiling = new THREE.Mesh(
        new THREE.BoxGeometry(HOUSE.x1 - HOUSE.x0, 0.2, HOUSE.y1 - HOUSE.y0),
        flat('#e6d6b8'),
    );
    ceiling.position.set(
        wx((HOUSE.x0 + HOUSE.x1) / 2),
        WALL_H - 0.1,
        wz((HOUSE.y0 + HOUSE.y1) / 2),
    );
    scene.add(ceiling);

    const windowPanes: THREE.Mesh<THREE.BoxGeometry, THREE.MeshBasicMaterial>[] = [];

    // The front of the house: a door you can see, framed windows, a step, and a
    // hedge along the front with a gap for the path. Everything sits on the outer
    // face of the wall, not inside it, so it reads from the path.
    {
        const face = wz(HOUSE.y1) + WALL_T;
        const doorX = wx((HOUSE.door[0][0] + HOUSE.door[1][0]) / 2 + 1);

        const step = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.22, 1.0), mat(P.stone));
        step.position.set(doorX, 0.11, face + 0.5);
        step.receiveShadow = true;
        scene.add(step);

        const door = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.25, 0.14), mat('#8a5a3c'));
        door.position.set(doorX, 1.18, face + 0.07);
        scene.add(door);
        for (const dx of [-1.06, 1.06]) {
            const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.5, 0.24), mat(P.paper));
            jamb.position.set(doorX + dx, 1.25, face + 0.1);
            scene.add(jamb);
        }
        const lintel = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.26, 0.26), mat(P.paper));
        lintel.position.set(doorX, 2.55, face + 0.1);
        scene.add(lintel);
        const handle = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), mat('#e8c46a'));
        handle.position.set(doorX + 0.72, 1.15, face + 0.17);
        scene.add(handle);
        for (const [dy, dh] of [[1.65, 0.7], [0.75, 0.7]]) {
            const panel = new THREE.Mesh(new THREE.BoxGeometry(1.5, dh, 0.04), mat('#7a4d33'));
            panel.position.set(doorX, dy, face + 0.15);
            scene.add(panel);
        }

        const glass = new THREE.MeshBasicMaterial({ color: c('#8fb6c9') });
        for (const tx of [HOUSE.x0 + 3.5, HOUSE.x0 + 7.5, HOUSE.x0 + 16.5, HOUSE.x0 + 20.5]) {
            const frame = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.4, 0.14), mat(P.paper));
            frame.position.set(wx(tx), 1.65, face + 0.07);
            scene.add(frame);
            const pane = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.05, 0.08), glass.clone());
            pane.position.set(wx(tx), 1.65, face + 0.14);
            scene.add(pane);
            windowPanes.push(pane);
            const barV = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.05, 0.1), mat(P.paper));
            barV.position.set(wx(tx), 1.65, face + 0.17);
            scene.add(barV);
            const barH = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.07, 0.1), mat(P.paper));
            barH.position.set(wx(tx), 1.65, face + 0.17);
            scene.add(barH);
            const sill = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 0.34), mat(P.stone));
            sill.position.set(wx(tx), 0.94, face + 0.14);
            scene.add(sill);
        }

        const hedgeMat = mat(P.grassDark);
        for (let tx = HOUSE.x0 + 1; tx <= HOUSE.x1 - 1; tx++) {
            if (Math.abs(tx - (doorX + MAP_W / 2)) < 2.2) continue;
            const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 0.7), hedgeMat);
            leaf.position.set(wx(tx), 0.42, face + 1.7);
            leaf.castShadow = true;
            scene.add(leaf);
        }
    }

    // Room dressing, from the same prop list the 2D build uses. The living-room
    // television is placed by hand, against the east wall, so Dadu can sit across
    // from it and be seen in profile from the door.
    const propsGroup = buildProps(wx, wz, (p) => p.kind === 'tv' && p.y > 13 && p.y < 24);
    scene.add(propsGroup);
    {
        const tv = oneProp('tv', wx(20.3), wz(19.6), Math.PI / 2);
        // Into the props group, so the fade rule can see it: a camera behind the
        // television should ghost it rather than stare at its back.
        if (tv) propsGroup.add(tv);
    }

    // Skirting and a little wall detail, so a wall reads as a wall and a corner as
    // a corner instead of a blank plane.
    {
        const skirtMat = mat(P.wallShade);
        const pictureMat = mat('#8a6a4a');
        const canvasMat = mat('#7fa7b8');
        for (const r of ROOMS) {
            const x0 = wx(r.x0) + WALL_T / 2;
            const x1 = wx(r.x1) - WALL_T / 2;
            const z0 = wz(r.y0) + WALL_T / 2;
            const z1 = wz(r.y1) - WALL_T / 2;
            for (const [sx, sz, sw, sd] of [
                [x0, z0, x1 - x0, 0.12], [x0, z1 - 0.12, x1 - x0, 0.12],
            ] as [number, number, number, number][]) {
                const sk = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.3, sd), skirtMat);
                sk.position.set(sx + sw / 2, 0.15, sz + sd / 2);
                scene.add(sk);
            }
            for (const sx of [x0, x1 - 0.12]) {
                const sk = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.3, z1 - z0), skirtMat);
                sk.position.set(sx + 0.06, 0.15, (z0 + z1) / 2);
                scene.add(sk);
            }
        }
        // Rugs from the layout data, one per room that has one.
        const rugColour: Record<string, string> = {
            blue: '#8aa2c4', red: '#b8767a', green: '#93ab7a', plum: '#a07c9c', sand: '#d8c39a',
        };
        for (const r of ROOMS) {
            if (!r.rug) continue;
            const rug = new THREE.Mesh(
                new THREE.BoxGeometry(r.x1 - r.x0 - 2.4, 0.04, r.y1 - r.y0 - 2.4),
                mat(rugColour[r.rug] || '#d8c39a'),
            );
            rug.position.set(wx((r.x0 + r.x1) / 2), 0.03, wz((r.y0 + r.y1) / 2));
            rug.receiveShadow = true;
            scene.add(rug);
        }

        const stool = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.44, 0.7), mat(P.floor2));
        stool.position.set(wx(15.6), 0.22, wz(20.2));
        scene.add(stool);
        const lampBase = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.5, 0.18), mat(P.stoneDark));
        lampBase.position.set(wx(16.4), 0.95, wz(20.4));
        scene.add(lampBase);
        const lampShade = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.34, 0.5), mat('#f2d79a'));
        lampShade.position.set(wx(16.4), 1.35, wz(20.4));
        scene.add(lampShade);
        const doormat = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.05, 1.0), mat('#9a7f5e'));
        doormat.position.set(wx(17.5), 0.03, wz(22.4));
        scene.add(doormat);

        for (const [tx, ty] of [[17.4, 14.1], [24.4, 14.1]] as [number, number][]) {
            const frame = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.8, 0.1), pictureMat);
            frame.position.set(wx(tx), 1.7, wz(ty) + 0.3);
            propsGroup.add(frame);
            const art = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.58, 0.06), canvasMat);
            art.position.set(wx(tx), 1.7, wz(ty) + 0.37);
            propsGroup.add(art);
        }
    }

    /* ------------------------------------------------------------------- Oscar */

    const gold = c('#e8a63c');
    const goldDark = c('#c9852b');
    const cream = c('#f6e3bd');
    const ink = c('#2f2620');

    function box(w: number, h: number, d: number, color: THREE.Color): THREE.Mesh {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color }));
        m.castShadow = true;
        return m;
    }

    const oscar = new THREE.Group();

    // Oscar, in the same blocky language as the family but built as a dog: a
    // long body that tapers at the shoulders, a proper head with a muzzle and
    // ears that hang beside it, a chest of cream, and a plume of a tail carried
    // up and back so it reads from the only angle the player usually has on him.
    const coatDark = '#c9852b';
    const feather = '#f2d29a';

    // The body: a long box with a wider chest and a lower haunch, so the
    // silhouette is a dog's and not a crate's.
    const body = box(0.54, 0.38, 0.92, gold);
    body.position.set(0, 0.62, 0.02);
    const chestBox = box(0.58, 0.44, 0.34, gold);
    chestBox.position.set(0, 0.62, -0.34);
    const haunch = box(0.6, 0.42, 0.34, gold);
    haunch.position.set(0, 0.6, 0.38);
    const bib = box(0.34, 0.3, 0.12, c(feather));
    bib.position.set(0, 0.56, -0.51);

    // The neck rises a little, then the head sits on it: a cube with a muzzle
    // in front, eyes on the front face and ears hanging either side.
    const neck = box(0.34, 0.28, 0.28, gold);
    neck.position.set(0, 0.88, -0.44);
    // The skull, a box behind it so the back of his head is not a flat face,
    // then the face built onto the front of it rather than painted on.
    const head = box(0.5, 0.44, 0.44, gold);
    head.position.set(0, 1.06, -0.56);
    const occiput = box(0.42, 0.38, 0.16, c(coatDark));
    occiput.position.set(0, 1.04, -0.32);
    // The muzzle stands proud of the face, so his profile is a dog's snout.
    const muzzle = box(0.3, 0.24, 0.32, c(feather));
    muzzle.position.set(0, 0.98, -0.88);
    const jaw = box(0.24, 0.1, 0.24, c(coatDark));
    jaw.position.set(0, 0.85, -0.86);
    // A wide, flat nose sitting low on the muzzle: a retriever's, not a bear's.
    const nose = box(0.17, 0.07, 0.08, ink);
    nose.position.set(0, 1.04, -1.05);
    // A line under the nose, so the mouth reads from the side as well as the front.
    const mouth = box(0.13, 0.025, 0.05, ink);
    mouth.position.set(0, 0.92, -1.02);
    // Eyes set into the face, with a glint in each, and a brow above so he has
    // an expression at an angle.
    const eyeL = box(0.09, 0.1, 0.05, ink);
    eyeL.position.set(-0.12, 1.15, -0.78);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.12;
    const glintL = box(0.03, 0.03, 0.03, c(feather));
    glintL.position.set(-0.145, 1.18, -0.8);
    const glintR = glintL.clone();
    glintR.position.x = 0.145;
    // Flat brows, not tilted: tilted ones made him look cross at this distance.
    const browL = box(0.13, 0.04, 0.06, c(coatDark));
    browL.position.set(-0.12, 1.22, -0.77);
    const browR = box(0.13, 0.04, 0.06, c(coatDark));
    browR.position.set(0.12, 1.22, -0.77);
    // Ears: long and heavy, hanging from the sides of the skull past the jaw.
    // They are deliberately thick, so they still read at playing distance and on
    // a phone instead of thinning to a line.
    const earL = box(0.14, 0.42, 0.26, c(coatDark));
    earL.position.set(-0.3, 0.94, -0.5);
    earL.rotation.z = 0.12;
    const earR = box(0.14, 0.42, 0.26, c(coatDark));
    earR.position.set(0.3, 0.94, -0.5);
    earR.rotation.z = -0.12;

    // The tail: short, carried back and low, so it stays inside his outline from
    // the front and still reads as a tail from behind. Cream at the tip.
    // Off the top of the haunch, carried up and back, in three short pieces that
    // flatten as they go. Low and long, it read as a loose leg from behind, which
    // is the view the player has on him most of the time.
    const tailRoot = new THREE.Group();
    // Higher and shorter, as asked: off the top edge of the rump rather than the
    // middle of the flat of his back, in two pieces rather than three. A long
    // plume overlaps his body from behind, because the camera looks over his
    // shoulder at it; a short one at the top edge sits where a tail belongs and
    // lets the wag do the talking.
    tailRoot.position.set(0, 0.8, 0.55);
    const tailA = box(0.16, 0.16, 0.38, gold);
    tailA.position.set(0, 0, 0.19);
    const tailTip = box(0.14, 0.14, 0.17, c(feather));
    tailTip.position.set(0, 0, 0.45);
    tailTip.rotation.x = 0.12;
    tailRoot.add(tailA, tailTip);
    tailRoot.rotation.x = -0.75;
    tailRoot.rotation.y = 0.35;

    // Legs: four, with cream paws, under the chest and the haunch.
    const legs: THREE.Mesh[] = [];
    for (const [lx, lz] of [[-0.19, -0.3], [0.19, -0.3], [-0.19, 0.36], [0.19, 0.36]]) {
        const leg = box(0.15, 0.44, 0.15, gold);
        leg.position.set(lx, 0.22, lz);
        const paw = box(0.17, 0.08, 0.22, c(feather));
        paw.position.set(lx, 0.04, lz - 0.02);
        legs.push(leg);
        oscar.add(leg, paw);
    }
    // Feathering: the cream trousers a golden retriever has on his back legs.
    const featherL = box(0.12, 0.26, 0.3, c(feather));
    featherL.position.set(-0.28, 0.44, 0.36);
    const featherR = featherL.clone();
    featherR.position.x = 0.28;

    oscar.add(
        body, chestBox, haunch, bib, neck, head, occiput, muzzle, jaw, nose, mouth,
        eyeL, eyeR, glintL, glintR, browL, browR, earL, earR,
        featherL, featherR, tailRoot,
    );
    // He starts on the path outside the front door, not in the doorway.
    oscar.position.set(wx(LANDMARKS.houseDoor.x), 0, wz(LANDMARKS.houseDoor.y + 4));
    scene.add(oscar);

    /* ------------------------------------------------------------------ family */

    function lookFor(l: {
        shirt: string; shirtDark: string; skin: string; hair: string;
        glasses?: boolean; apron?: string; bun?: boolean;
        build?: 'slim' | 'regular' | 'stocky' | 'round';
        hairStyle?: 'short' | 'long' | 'bald' | 'curly' | 'tied' | 'parted';
        moustache?: boolean; frown?: boolean;
        old?: boolean; saree?: boolean;
    }): Look {
        const build: Look['build'] = l.build === 'slim' ? 'thin'
            : l.build === 'stocky' || l.build === 'round' ? 'stocky'
                : 'regular';
        const hairStyle: Look['hairStyle'] = l.hairStyle === 'bald' ? 'bald'
            : l.bun || l.hairStyle === 'tied' ? 'bun'
                : l.hairStyle === 'long' ? 'sides'
                    : l.hairStyle === 'parted' ? 'parted'
                        : 'cap';
        return {
            build, shirt: l.shirt, shirtDark: l.shirtDark, skin: l.skin, hair: l.hair,
            hairStyle, glasses: l.glasses, saree: l.saree, apron: l.apron,
            moustache: l.moustache, frown: l.frown,
        };
    }

    interface FamilyMember {
        phase?: number;
        id: string;
        name: string;
        x: number;
        z: number;
        group: THREE.Group;
        def: Character;
        beats: BeatState;
        shirt: string;
        hours?: [number, number];
    }

    const family: FamilyMember[] = CAST.map((c) => {
        const g = buildHuman(lookFor(c.look), c.pose === 'sit' ? 'sit' : 'stand');
        g.name = 'person:' + c.id;
        g.position.set(wx(c.at.x), 0, wz(c.at.y));
        g.rotation.y = Math.PI;
        scene.add(g);
        return {
            id: c.id, name: c.name, x: wx(c.at.x), z: wz(c.at.y), group: g,
            def: c, beats: newBeatState(),
            shirt: c.look.shirt,
            hours: (c as { hours?: [number, number] }).hours,
        };
    });

    function present(m: { hours?: [number, number] }): boolean {
        if (!m.hours) return true;
        const h = dayMinutes / 60;
        return h >= m.hours[0] && h < m.hours[1];
    }

    /* ------------------------------------------------------------- the six things */

    interface Spot { item: string; x: number; z: number; mound: THREE.Mesh; found: boolean; }
    const spots: Spot[] = DIG_SPOTS.map((d) => {
        const mound = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 0.6), mat(P.soil2));
        mound.position.set(wx(d.x), 0.06, wz(d.y));
        mound.receiveShadow = true;
        scene.add(mound);
        return { item: d.item, x: wx(d.x), z: wz(d.y), mound, found: false };
    });

    function foundCount(): number {
        return spots.filter((s) => s.found).length;
    }

    let ended = false;

    // The pile on his bed, once he has all six.
    const bedX = wx(16.4);
    const bedZ = wz(9.4);
    function makePile(): void {
        const colours = ['#f2d29a', '#d8d2c4', '#a9855c', '#8a6a4a', '#e0b46a', '#c96a5c'];
        spots.forEach((sp, i) => {
            const bit = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.26), mat(colours[i % colours.length]));
            bit.position.set(bedX + (i % 3 - 1) * 0.3, 0.95 + Math.floor(i / 3) * 0.26, bedZ + 0.1);
            bit.castShadow = true;
            scene.add(bit);
        });
    }

    /* ------------------------------------------------------------------ speech */

    interface Plate { who: string; text: string; typing: Typing; }
    let plate: Plate | null = null;

    /** The map: off until he asks for it. */
    let mapOpen = false;
    /** A test switch: walk everyone on the spot, to see the limbs swing. */
    let familyWalking = false;
    /** First person: his own eyes, on V. */
    let firstPerson = false;

    /** Lines said but not yet shown, in the order they were said. */
    const waiting: { who: string; text: string }[] = [];
    /** What happens when the last waiting line has been pressed away. */
    let afterLastLine: (() => void) | null = null;

    /** A log of everything that touches the line on screen, for the audit. */
    const trace: string[] = [];
    const note = (what: string): void => {
        const st = new Error().stack || '';
        const line = st.split('\n').slice(2, 4).join(' <- ').replace(/\s+/g, ' ').slice(0, 220);
        trace.push(Math.round(performance.now()) + 'ms ' + what + '  @ ' + line);
        if (trace.length > 80) trace.shift();
    };

    function say(who: string, text: string): void {
        // One line on screen at a time. If one is up, this waits behind it.
        note('say(' + who + ': ' + text + ') plate=' + (plate ? 'up' : 'none'));
        if (plate) { waiting.push({ who, text }); return; }
        plate = { who, text, typing: newTyping(text) };
    }

    /** Show the next line, or run the beat's finish if that was the last one. */
    function nextLine(): void {
        const n = waiting.shift();
        note('nextLine ' + (n ? n.who + ': ' + n.text : '(queue empty)'));
        if (n) { plate = { who: n.who, text: n.text, typing: newTyping(n.text) }; return; }
        const f = afterLastLine;
        afterLastLine = null;
        if (f) f();
    }

    function tryTalk(): void {
        note('tryTalk plate=' + (plate ? plate.text : 'none') + ' waiting=' + waiting.length);
        // A line on screen owns the press: the first one fills it, the next
        // takes it away. He is never made to wait for the typing.
        if (plate) {
            if (!plate.typing.done) {
                finishTyping(plate.typing);
                return;
            }
            plate = null;
            nextLine();
            return;
        }
        for (const sp of spots) {
            if (sp.found) continue;
            if (Math.hypot(sp.x - player.x, sp.z - player.z) < 1.8) {
                sp.found = true;
                sp.mound.visible = false;
                say('OSCAR', 'GOT ONE.');
                return;
            }
        }
        if (foundCount() === spots.length && !ended) {
            if (Math.hypot(bedX - player.x, bedZ - player.z) < 2.4) {
                ended = true;
                makePile();
                say('OSCAR', 'ALL SIX. ON THE BED.');
                return;
            }
        }
        const best = nearestPerson();
        if (best && castPrompt(best.def, best.beats)) {
            runBeat(best, 'oscar');
        }
    }

    function nearestPerson(): FamilyMember | null {
        let best: FamilyMember | null = null;
        let bestD = 3.2;
        for (const m of family) {
            if (!present(m)) continue;
            const d = Math.hypot(m.x - player.x, m.z - player.z);
            if (d < bestD) { bestD = d; best = m; }
        }
        return best;
    }

    /** What pressing the paw would do right now, for the HUD to show. */
    function currentPrompt(): string | null {
        // A line on screen owns the frame: no hint until he presses it away.
        if (plate) return null;
        const m = nearestPerson();
        return m ? castPrompt(m.def, m.beats) : null;
    }

    /**
     * Run one of their beats. The runner hands back every line and every action
     * with the time it happens at; all this has to do is say them.
     */
    function runBeat(m: FamilyMember, by: 'oscar' | 'them', first = true): void {
        const { events }: { events: BeatEvent[] } = beginBeat(m.def, m.beats, by, first);
        waiting.length = 0;
        afterLastLine = null;
        // Every line the beat will say goes into the queue now, in order, and
        // the queue only moves when he presses. No timers: a line that arrived
        // on a clock would be the game talking over itself.
        for (const ev of events) {
            switch (ev.kind) {
                case 'they-say':
                case 'their-line':
                    waiting.push({ who: ev.who, text: ev.text });
                    break;
                case 'oscar-ask':
                case 'oscar-caption':
                    waiting.push({ who: 'OSCAR', text: ev.text });
                    break;
                case 'effect':
                    puff(ev.effect);
                    break;
                case 'finish':
                    afterLastLine = (): void => { finishBeat(m.def, m.beats, ev.beat); };
                    break;
                default:
                    break;
            }
        }
        if (!plate) nextLine();
    }

    /** A little something in the air, so a pat is not just words. */
    const puffs: { mesh: THREE.Mesh; vy: number; life: number }[] = [];
    function puff(kind: string): void {
        const colour = kind === 'hearts' ? '#e78f8f' : kind === 'droplets' ? '#8ecad6' : '#ffe9a8';
        for (let i = 0; i < 5; i++) {
            const m = new THREE.Mesh(
                new THREE.BoxGeometry(0.1, 0.1, 0.1),
                new THREE.MeshBasicMaterial({ color: colour, transparent: true }),
            );
            m.position.set(
                player.x + (Math.random() - 0.5) * 0.5,
                1.0 + Math.random() * 0.2,
                player.z + (Math.random() - 0.5) * 0.5,
            );
            scene.add(m);
            puffs.push({ mesh: m, vy: 0.5 + Math.random() * 0.4, life: 0.9 });
        }
    }

    /* -------------------------------------------------------------------- input */

    const keys = new Set<string>();
    const onKeyDown = (e: KeyboardEvent): void => {
        keys.add(e.key.toLowerCase());
        if (e.key.toLowerCase() === 'm') {
            mapOpen = !mapOpen;
            window.dispatchEvent(new CustomEvent('oscar-map', { detail: mapOpen }));
            e.preventDefault();
            return;
        }
        if ((e.key.toLowerCase() === 'v' || e.key === 'F5') && !mapOpen) {
            firstPerson = !firstPerson;
            oscar.visible = !firstPerson;
            started = false;          // snap rather than swoop between cameras
            e.preventDefault();
            return;
        }
        if (e.key === 'Escape' && mapOpen) { mapOpen = false; return; }
        if (mapOpen) return;
        if (e.key === ' ' || e.key === 'Enter') tryTalk();
        if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(e.key.toLowerCase())) e.preventDefault();
    };
    const onKeyUp = (e: KeyboardEvent): void => { keys.delete(e.key.toLowerCase()); };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let yaw = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    /** Where a click asked him to go, or null. Cleared on arrival or on a key. */
    let walkTo: { x: number; z: number } | null = null;
    /** A press that has not moved far is a click, not an orbit. */
    let downX = 0;
    let downY = 0;
    let dragged = false;
    /** How far above his shoulder the camera rides, and how far back it sits. */
    let camLift = 0.4;
    let camZoom = 0;
    // The map button and the prompt pill, in internal pixels, set by drawHud.
    let mapButton: { x: number; y: number; w: number; h: number } | null = null;
    let promptRect: { x: number; y: number; w: number; h: number } | null = null;
    const onPointerDown = (e: PointerEvent): void => {
        const box = canvas.getBoundingClientRect();
        const ix = ((e.clientX - box.left) / Math.max(1, box.width)) * internalW;
        const iy = ((e.clientY - box.top) / Math.max(1, box.height)) * internalH;
        if (mapOpen) {
            mapOpen = false;
            window.dispatchEvent(new CustomEvent('oscar-map', { detail: false }));
            return;
        }
        if (mapButton && ix > mapButton.x - 3 && ix < mapButton.x + mapButton.w + 3
            && iy > mapButton.y - 3 && iy < mapButton.y + mapButton.h + 3) {
            mapOpen = true;
            return;
        }
        dragging = true;
        dragged = false;
        lastX = e.clientX;
        lastY = e.clientY;
        downX = e.clientX;
        downY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent): void => {
        const wasDragging = dragging;
        dragging = false;
        if (!wasDragging || dragged) return;
        // A click, not an orbit. A line on screen owns it; otherwise it is a
        // place to walk to, if it lands on the ground.
        if (plate) { tryTalk(); return; }
        // The prompt pill is the action on a touch screen: tap it and he does
        // the thing, rather than walking to where the pill happens to be.
        if (promptRect) {
            const box = canvas.getBoundingClientRect();
            const ix = ((e.clientX - box.left) / Math.max(1, box.width)) * internalW;
            const iy = ((e.clientY - box.top) / Math.max(1, box.height)) * internalH;
            if (ix > promptRect.x - 3 && ix < promptRect.x + promptRect.w + 3
                && iy > promptRect.y - 3 && iy < promptRect.y + promptRect.h + 3) {
                tryTalk();
                return;
            }
        }
        if (mapOpen) return;
        const box = canvas.getBoundingClientRect();
        const nx = ((e.clientX - box.left) / Math.max(1, box.width)) * 2 - 1;
        const ny = -(((e.clientY - box.top) / Math.max(1, box.height)) * 2 - 1);
        const rc = new THREE.Raycaster();
        rc.setFromCamera(new THREE.Vector2(nx, ny), camera);
        // A click on one of them walks him to talking range, not to the ground
        // on the far side of them.
        const people = rc.intersectObjects(family.map((m) => m.group), true);
        if (people.length > 0) {
            let node: THREE.Object3D | null = people[0].object;
            let who: FamilyMember | null = null;
            while (node) {
                who = family.find((m) => m.group === node) || null;
                if (who) break;
                node = node.parent;
            }
            if (who) {
                const dx = player.x - who.x;
                const dz = player.z - who.z;
                const d = Math.hypot(dx, dz) || 1;
                const near = 1.15;
                walkTo = { x: who.x + (dx / d) * near, z: who.z + (dz / d) * near };
                marker.position.set(walkTo.x, 0.08, walkTo.z);
                marker.visible = true;
                return;
            }
        }
        const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
        const hit = new THREE.Vector3();
        if (rc.ray.intersectPlane(ground, hit)) {
            const tx = Math.max(-MAP_W / 2 + 1, Math.min(MAP_W / 2 - 1, hit.x));
            const tz = Math.max(-MAP_H / 2 + 1, Math.min(MAP_H / 2 - 1, hit.z));
            walkTo = { x: tx, z: tz };
            marker.position.set(tx, 0.08, tz);
            marker.visible = true;
        }
    };
    const onPointerMove = (e: PointerEvent): void => {
        if (!dragging) return;
        // Round him, and up or down over his shoulder, the way a third person
        // game does it. The wheel pulls in and out.
        if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) dragged = true;
        yaw -= (e.clientX - lastX) * 0.006;
        lastX = e.clientX;
        camLift = Math.max(-0.25, Math.min(2.6, camLift + (e.clientY - lastY) * 0.01));
        lastY = e.clientY;
    };
    const onWheel = (e: WheelEvent): void => {
        camZoom = Math.max(-1.4, Math.min(3.4, camZoom + e.deltaY * 0.002));
        e.preventDefault();
    };
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('pointermove', onPointerMove);

    /**
     * A soft dark patch on the ground under him. He is the same gold as the
     * wooden furniture, so without something to stand on he disappears into a
     * room made of wood. Flat, no palette change, works on floor, grass and path.
     */
    const contact = new THREE.Group();
    for (const [r, o] of [[0.72, 0.12], [0.52, 0.12], [0.34, 0.12]] as [number, number][]) {
        const disc = new THREE.Mesh(
            new THREE.CircleGeometry(r, 24),
            new THREE.MeshBasicMaterial({ color: 0x1a120c, transparent: true, opacity: o, depthWrite: false }),
        );
        disc.rotation.x = -Math.PI / 2;
        contact.add(disc);
    }
    contact.position.y = 0.05;
    scene.add(contact);

    /** A ring on the ground where a click asked him to go. */
    const marker = new THREE.Mesh(
        new THREE.RingGeometry(0.34, 0.5, 24),
        new THREE.MeshBasicMaterial({ color: c(feather), transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false }),
    );
    marker.rotation.x = -Math.PI / 2;
    marker.visible = false;
    scene.add(marker);

    /* ------------------------------------------------------------------- player */

    const player = {
        x: oscar.position.x,
        z: oscar.position.z,
        speed: 3.4,
        face: 0,
    };

    function blockedAt(x: number, z: number): boolean {
        const r = 0.28;
        for (const [ox, oz] of [[-r, -r], [r, -r], [-r, r], [r, r]]) {
            if (isSolid(Math.floor(x + ox + MAP_W / 2), Math.floor(z + oz + MAP_H / 2))) return true;
        }
        return false;
    }

    /* ------------------------------------------------------------------- camera */

    const camPos = new THREE.Vector3();
    const camTarget = new THREE.Vector3();
    const desired = new THREE.Vector3();
    /** The room the camera last thought he was in, for the debug log. */
    let camRoom: { id: string } | null = null;
    /** What the small-room camera rule did on the last frame, for the debug log. */
    let ruleLog: string[] = [];
    const raycaster = new THREE.Raycaster();

    function updateCamera(dt: number, first: boolean): void {
        if (firstPerson) {
            // His own eyes: at his head, looking where the camera was looking.
            // Oscar is out of the picture, so nothing blocks the room.
            camera.position.set(player.x, 1.05, player.z);
            camera.lookAt(
                player.x - Math.sin(yaw) * 8,
                1.05,
                player.z - Math.cos(yaw) * 8,
            );
            camPos.copy(camera.position);
            return;
        }
        // Close enough that he fills a good share of the frame, high enough to see
        // over the walls into a room, and behind him so the world turns around him.
        // Indoors the camera lifts above the wall tops so it looks into the room
        // instead of being shoved against a wall by the pull-in.
        const pt = { x: player.x + MAP_W / 2, y: player.z + MAP_H / 2 };
        const room = ROOMS.find((r) => pt.x > r.x0 && pt.x < r.x1 && pt.y > r.y0 && pt.y < r.y1) || null;
        camRoom = room;
        const indoors = room !== null;
        // Indoors it sits at his height, so the far wall is in frame and you are
        // in the room with him rather than looking down into it. A wider lens
        // indoors keeps both him and whoever he is talking to in the picture.
        const near = nearestPerson();
        const nearD = near ? Math.hypot(near.x - player.x, near.z - player.z) : 99;
        const twoShot = nearD < 2.8;
        // At his own height, just over his shoulder, looking level: he is in the
        // room with them, not hovering over a doll's house.
        const back = Math.max(1.8, (indoors ? (twoShot ? 3.5 : 3.2) : 4.4) + camZoom);
        const up = camLift;
        camera.fov = indoors ? 68 : 60;
        camera.updateProjectionMatrix();
        // With someone right beside him, the camera swings round to the side so
        // the two of them are a pair in frame instead of one back filling it.
        let camYaw = yaw;
        if (twoShot && near) {
            const away = Math.atan2(player.x - near.x, player.z - near.z);
            let diff = away - yaw;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            camYaw = yaw + Math.sign(diff || 1) * 0.55;
        }
        camTarget.set(player.x, 1.0, player.z);
        desired.set(
            player.x + Math.sin(camYaw) * back,
            1.0 + up,
            player.z + Math.cos(camYaw) * back,
        );
        // And it keeps its distance from anyone standing about: a camera inside
        // a person is a camera looking at a shirt.
        for (const m of family) {
            if (!present(m)) continue;
            const dx = desired.x - m.x;
            const dz = desired.z - m.z;
            const d = Math.hypot(dx, dz);
            const clear = 1.7;
            if (d < clear) {
                const k = d < 0.001 ? 1 : clear / d;
                desired.x = m.x + dx * k;
                desired.z = m.z + dz * k;
            }
        }
        // The one guard, and it runs last, on the final position: walk the camera
        // back along the line to him until the spot is somewhere it is allowed to
        // be. Two things make a spot illegal, and they are the same question:
        // masonry (a solid tile) and the wrong side of the house wall. The second
        // one is what a doorway lets through: the door gap is not a solid tile,
        // so the camera could sit in the front room while he stood in the yard.
        // Which side of the house wall a point is on. His side is the plain
        // rectangle; the camera's is stricter, because the wall has thickness and
        // the doorway is a hole in it that a camera can stand in and see nothing
        // but wall either side of the frame.
        const houseSide = (x: number, z: number, m: number): boolean => {
            const px = x + MAP_W / 2, pz = z + MAP_H / 2;
            return px > HOUSE.x0 - m && px < HOUSE.x1 + m
                && pz > HOUSE.y0 - m && pz < HOUSE.y1 + m;
        };
        const clearOfWalls = (): void => {
            const hisSide = houseSide(player.x, player.z, 0);
            let t = 1;
            const legal = (k: number): boolean => {
                const x = camTarget.x + (desired.x - camTarget.x) * k;
                const z = camTarget.z + (desired.z - camTarget.z) * k;
                if (blockedAt(x, z)) return false;
                // Outside with him: stay clear of the wall and its doorway.
                // Inside with him: stay in the house.
                return hisSide ? houseSide(x, z, 0) : !houseSide(x, z, WALL_T + 0.65);
            };
            // Never closer than this to him: a camera inside the dog is a wall of
            // gold, and it is worse than being slightly in a wall.
            const reach = Math.hypot(desired.x - camTarget.x, desired.z - camTarget.z);
            const floor = reach > 0.001 ? Math.min(1, 1.6 / reach) : 1;
            while (t > floor && !legal(t)) t -= 0.05;
            desired.x = camTarget.x + (desired.x - camTarget.x) * t;
            desired.z = camTarget.z + (desired.z - camTarget.z) * t;
        };
        // A room clamp can leave the camera right on top of him. If it is closer
        // than the near limit, push it back out along the same line, as far as
        // the space allows.
        const NEAR = 1.6;
        const pushOut = (): void => {
            const dx = desired.x - camTarget.x;
            const dz = desired.z - camTarget.z;
            const d = Math.hypot(dx, dz);
            if (d > 0.001 && d < NEAR) {
                const ux = dx / d;
                const uz = dz / d;
                for (let k = NEAR; k > d; k -= 0.05) {
                    const x = camTarget.x + ux * k;
                    const z = camTarget.z + uz * k;
                    if (!blockedAt(x, z)) {
                        desired.x = x;
                        desired.z = z;
                        break;
                    }
                }
            }
        };
        // Pull in if a wall is between him and where the camera wants to be.
        raycaster.set(camTarget, desired.clone().sub(camTarget).normalize());
        raycaster.far = back * 1.6;
        if (room) {
            // Never outside the room he is in, never through a wall, never in the
            // floor or the ceiling.
            const intoRoom = (x: number, z: number): { x: number; z: number } => ({
                x: Math.max(wx(room.x0) + 0.55, Math.min(wx(room.x1) - 0.55, x)),
                z: Math.max(wz(room.y0) + 0.55, Math.min(wz(room.y1) - 0.55, z)),
            });
            const clamped = intoRoom(desired.x, desired.z);
            desired.x = clamped.x;
            desired.z = clamped.z;
            desired.y = Math.max(1.0, Math.min(WALL_H - 0.35, desired.y));
            clearOfWalls();
            pushOut();
            // A small room has no space behind him, and straight back is then the
            // worst place to stand: the clamp crowds the camera into him and a
            // prop fills the frame. If the straight-back spot is cramped, look for
            // somewhere else to stand: higher and closer, or round to one side.
            const baseDist = Math.hypot(desired.x - camTarget.x, desired.z - camTarget.z);
            ruleLog = ['straight back came out at ' + baseDist.toFixed(2)];
            if (baseDist < 3.0) {
                ruleLog.push('small-room rule fired (under 3.0)');
                let bestScore = baseDist;
                let bestX = desired.x;
                let bestY = desired.y;
                let bestZ = desired.z;
                // If nothing wins, the room is genuinely cramped. Rather than
                // fall back to the cramped straight-back shot, take the highest
                // candidate there is: looking down on him is the only way to fit
                // a camera in a room with no space behind him.
                let crampedLift = -1;
                let crampedX = desired.x;
                let crampedY = desired.y;
                let crampedZ = desired.z;
                let crampedD = 0;
                const tries: [number, number, number][] = [
                    [0, 1.3, 0.8], [0, 1.8, 0.7],
                    [-0.7, 0.7, 1], [0.7, 0.7, 1],
                    [-0.55, 1.2, 0.85], [0.55, 1.2, 0.85],
                    [-1.1, 0.9, 1], [1.1, 0.9, 1],
                ];
                for (const [off, lift, scale] of tries) {
                    const y2 = camYaw + off;
                    const p2 = intoRoom(
                        player.x + Math.sin(y2) * back * scale,
                        player.z + Math.cos(y2) * back * scale,
                    );
                    let t = 1;
                    while (t > 0.15 && blockedAt(
                        camTarget.x + (p2.x - camTarget.x) * t,
                        camTarget.z + (p2.z - camTarget.z) * t,
                    )) t -= 0.08;
                    const cx = camTarget.x + (p2.x - camTarget.x) * t;
                    const cz = camTarget.z + (p2.z - camTarget.z) * t;
                    const d = Math.hypot(cx - camTarget.x, cz - camTarget.z);
                    const tag = 'off ' + off + ' lift ' + lift + ' scale ' + scale
                        + ' -> t ' + t.toFixed(2) + ' d ' + d.toFixed(2);
                    if (d >= 1.0 && lift > crampedLift) {
                        crampedLift = lift;
                        crampedX = cx;
                        crampedY = Math.min(WALL_H - 0.3, 1.0 + up + lift);
                        crampedZ = cz;
                        crampedD = d;
                    }
                    if (d < 1.9) {
                        ruleLog.push(tag + ' rejected: too close');
                        continue;
                    }
                    // Distance is worth more than a small swing, but not much, and
                    // height is worth something: looking down over the clutter in
                    // a small room beats standing in it.
                    const score = d + lift * 0.7 - Math.abs(off) * 0.45;
                    if (score > bestScore) {
                        ruleLog.push(tag + ' accepted, score ' + score.toFixed(2));
                        bestScore = score;
                        bestX = cx;
                        bestZ = cz;
                        bestY = Math.min(WALL_H - 0.3, 1.0 + up + lift);
                    } else {
                        ruleLog.push(tag + ' rejected: score ' + score.toFixed(2)
                            + ' not better than ' + bestScore.toFixed(2));
                    }
                }
                if (bestScore === baseDist) {
                    // No candidate was better. A big lift here is a doll's house,
                    // which is worse than a tight shot; a small one is not. It
                    // climbs half a metre and looks at his shoulders instead of
                    // his middle, which tilts the wall behind him out of frame.
                    bestY = Math.min(WALL_H - 0.3, 1.0 + up + 0.35);
                    ruleLog.push('every candidate lost: room is cramped, kept ' + baseDist.toFixed(2)
                        + ' back and lifted 0.35');
                } else {
                    ruleLog.push('took a candidate at ' + bestScore.toFixed(2));
                }
                desired.set(bestX, bestY, bestZ);
            } else {
                ruleLog.push('not needed (3.0 or more)');
            }
            if (first) camPos.copy(desired);
            camPos.lerp(desired, 1 - Math.exp(-9 * dt));
            camera.position.copy(camPos);
            camera.lookAt(camTarget);
            return;
        }
        if (indoors) {
            if (first) camPos.copy(desired);
            camPos.lerp(desired, 1 - Math.exp(-9 * dt));
            camera.position.copy(camPos);
            camera.lookAt(camTarget);
            return;
        }
        const hits = raycaster.intersectObject(wallMesh, false);
        if (hits.length > 0) {
            const d = Math.max(1.7, hits[0].distance - 0.4);
            desired.copy(camTarget).addScaledVector(raycaster.ray.direction, d);
        }
        clearOfWalls();
        pushOut();
        if (first) camPos.copy(desired);
        camPos.lerp(desired, 1 - Math.exp(-9 * dt));
        camera.position.copy(camPos);
        camera.lookAt(camTarget);
    }

    /* ------------------------------------------------------------- furniture fade */

    /**
     * Anything of his that the camera is looking through gets out of the way:
     * the table, the chair, the bed. Only the props in the line between the
     * camera and him, and only their own materials, so a shared colour is never
     * faded across the whole room.
     */
    const between = new Set<THREE.Object3D>();
    const fadeRay = new THREE.Raycaster();
    const fadeDir = new THREE.Vector3();
    const fadeTo = new Map<THREE.Object3D, number>();

    function ownMaterials(g: THREE.Object3D): THREE.Material[] {
        let list = g.userData.ownMats as THREE.Material[] | undefined;
        if (list) return list;
        list = [];
        g.traverse((o) => {
            const mesh = o as THREE.Mesh;
            if (!mesh.isMesh) return;
            const m = mesh.material as THREE.Material | THREE.Material[];
            const swap = (mm: THREE.Material): THREE.Material => {
                const copy = mm.clone();
                copy.transparent = true;
                return copy;
            };
            mesh.material = Array.isArray(m) ? m.map(swap) : swap(m);
            const now = mesh.material as THREE.Material | THREE.Material[];
            if (Array.isArray(now)) list!.push(...now);
            else list!.push(now);
        });
        g.userData.ownMats = list;
        return list;
    }

    function fadeBlockers(): void {
        between.clear();
        // Three lines, not one: his chest, his middle and his paws. A single line
        // to his chest sails over a table top and leaves the table in the frame.
        for (const y of [1.0, 0.6, 0.25]) {
            fadeDir.set(camTarget.x - camera.position.x, y - camera.position.y, camTarget.z - camera.position.z);
            const len = fadeDir.length();
            if (len < 0.4) continue;
            fadeDir.normalize();
            fadeRay.set(camera.position, fadeDir);
            fadeRay.far = len - 0.45;
            for (const hit of fadeRay.intersectObject(propsGroup, true)) {
                let node: THREE.Object3D | null = hit.object;
                while (node && node.parent !== propsGroup) node = node.parent;
                if (node) between.add(node);
            }
        }
        // A prop the camera is standing inside has no far face to hit, so it is
        // caught by its own bounds instead of by the ray.
        for (const child of propsGroup.children) {
            let bb = child.userData.bounds as THREE.Box3 | undefined;
            if (!bb) {
                bb = new THREE.Box3().setFromObject(child);
                child.userData.bounds = bb;
            }
            if (bb.containsPoint(camera.position)) between.add(child);
        }
        for (const child of propsGroup.children) {
            const want = between.has(child) ? 0.22 : 1;
            const now = fadeTo.get(child) ?? 1;
            if (Math.abs(now - want) < 0.005) continue;
            const next = now + (want - now) * 0.3;
            fadeTo.set(child, next);
            for (const m of ownMaterials(child)) m.opacity = next;
            child.visible = next > 0.05;
        }
    }

    /* -------------------------------------------------------------------- clock */

    let dayMinutes = DAY_START;

    function clockText(): string {
        const m = Math.floor(dayMinutes) % 1440;
        const h24 = Math.floor(m / 60);
        const mm = m % 60;
        const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
        return h12 + ':' + (mm < 10 ? '0' : '') + mm + (h24 < 12 ? ' AM' : ' PM');
    }

    const SUN_LOW = c('#ffb877');
    const SUN_MID = c('#fff3d6');
    const NIGHT = c('#4a5878');

    // The light follows the clock: a low warm morning, a bright middle, a warmer
    // late afternoon, and a quiet blue night that still lets him play.
    function updateLight(): void {
        const t = dayMinutes / 1440;
        const angle = (t - 0.25) * Math.PI * 2;      // 6am at the horizon
        const height = Math.sin(angle);
        const daylight = Math.max(0, Math.min(1, height * 2.2));
        sun.position.set(
            player.x + Math.cos(angle) * 26,
            Math.max(1.5, height * 30),
            player.z + 14,
        );
        sun.intensity = 0.38 + daylight * 1.2;
        sun.color.copy(SUN_LOW).lerp(SUN_MID, Math.max(0, Math.min(1, height * 3)));
        // Night is dim, not dark: he still has to be able to find his way around.
        hemi.intensity = 1.35 + daylight * 0.35;
        hemi.color.copy(NIGHT).lerp(c('#ffe6bd'), daylight);
        const skyDay = c(P.grass2);
        // Windows glow once the sun is low, so the house reads as inhabited.
        for (const pane of windowPanes) {
            const warm = 1 - daylight;
            pane.material.color.copy(c('#8fb6c9')).lerp(c('#ffd79a'), warm);
        }
        // The sky's own gradient: pale warm at dawn, blue at noon, dusty warm in
        // the late afternoon, deep blue at night.
        const morning = c('#f6d7ae');
        const noon = c('#9ecbe8');
        const evening = c('#e8b083');
        const nightTop = c('#16203a');
        const nightLow = c('#2b3550');
        const hour = dayMinutes / 60;
        let top = noon.clone();
        let low = c('#dceaf2');
        if (hour < 10) {
            const k = Math.max(0, Math.min(1, (hour - 5.5) / 4.5));
            top = nightTop.clone().lerp(noon, k).lerp(morning, (1 - k) * 0.5);
            low = nightLow.clone().lerp(morning, k);
        } else if (hour < 16) {
            top = noon.clone();
            low = c('#dceaf2');
        } else if (hour < 19.5) {
            const k = Math.max(0, Math.min(1, (hour - 16) / 3.5));
            top = noon.clone().lerp(evening, k);
            low = c('#dceaf2').clone().lerp(evening, k);
        } else {
            const k = Math.max(0, Math.min(1, (hour - 19.5) / 3));
            top = evening.clone().lerp(nightTop, k);
            low = evening.clone().lerp(nightLow, k);
        }
        skyUniforms.top.value.copy(top);
        skyUniforms.bottom.value.copy(low);
        starMat.opacity = Math.max(0, Math.min(1, (hour - 19) / 2.5)) * 0.9;
        stars.rotation.y = hour * 0.05;
        const sky = NIGHT.clone().lerp(skyDay, daylight);
        (scene.background as THREE.Color).copy(sky);
        (scene.fog as THREE.Fog).color.copy(low);
    }

    function wrap(text: string, maxW: number): string[] {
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

    function drawMap(): void {
        drawSharedMap(hctx, internalW, internalH, 1, {
            spots: spots.map((sp) => ({ x: sp.x + MAP_W / 2, y: sp.z + MAP_H / 2, found: sp.found })),
            people: family
                .filter((m) => present(m))
                .map((m) => ({ x: m.x + MAP_W / 2, y: m.z + MAP_H / 2, shirt: m.shirt, mine: m.id === 'human' })),
            player: { x: player.x + MAP_W / 2, y: player.z + MAP_H / 2 },
            items: spots.map((sp) => sp.item),
            found: Object.fromEntries(spots.map((sp) => [sp.item, sp.found])),
            touch: TOUCH,
            title: TEXT.map.title,
            here: TEXT.map.here,
            close: TEXT.map.close,
            key: TEXT.map.key,
        });
    }

    function drawHud(): void {
        hctx.clearRect(0, 0, internalW, internalH);
        if (mapOpen) { drawMap(); return; }
        // One HUD, shared with the 2D build: the slots, the clock, the map
        // button, the plate and the end card all come from src/shared/hud.
        const u = 1;
        const state: HudState = {
            items: spots.map((sp) => sp.item),
            found: Object.fromEntries(spots.map((sp) => [sp.item, sp.found])),
            clock: clockText(),
            goal: null,
            prompt: currentPrompt(),
            plate: plate
                ? {
                    who: plate.who, text: plate.text, think: false,
                    shown: plate.typing.shown, arrow: plate.typing.done,
                }
                : null,
            end: ended ? { headline: TEXT.ending.headline, sub: TEXT.ending.line } : null,
        };
        const list = measureList(state.items, u, internalW);
        const at = hudLayout(internalW, u, list);
        drawChecklist(hctx, at.slots, state, u);
        drawClock(hctx, internalW, at, state, u);
        mapButton = drawMapButton(hctx, at, u);
        if (state.end) drawEndCard(hctx, internalW, internalH, state.end, u);
        let plateH = 0;
        if (state.plate) plateH = drawPlate(hctx, internalW, internalH - 5 * u, state.plate, u, internalW < 200);
        if (state.prompt) {
            promptRect = drawPrompt(hctx, internalW, internalH - 8 * u - plateH - 13 * u, state.prompt, u);
        }
    }

    /* --------------------------------------------------------------------- loop */

    const clock = new THREE.Clock();
    let started = false;

    let running = true;
    let raf = 0;

    function step(): void {
        if (!running) return;
        const dt = Math.min(0.05, clock.getDelta());

        let fwd = 0;
        let strafe = 0;
        if (mapOpen) keys.clear();
        if (keys.has('w') || keys.has('arrowup')) fwd += 1;
        if (keys.has('s') || keys.has('arrowdown')) fwd -= 1;
        if (keys.has('a') || keys.has('arrowleft')) strafe -= 1;
        if (keys.has('d') || keys.has('arrowright')) strafe += 1;

        // Keys beat a click: taking the controls cancels the walk.
        if (fwd !== 0 || strafe !== 0) {
            walkTo = null;
            marker.visible = false;
        }
        let dirX = 0;
        let dirZ = 0;
        if (fwd !== 0 || strafe !== 0) {
            const len = Math.hypot(fwd, strafe);
            dirX = (Math.sin(yaw) * -fwd + Math.cos(yaw) * strafe) / len;
            dirZ = (Math.cos(yaw) * -fwd - Math.sin(yaw) * strafe) / len;
        } else if (walkTo) {
            const dx = walkTo.x - player.x;
            const dz = walkTo.z - player.z;
            const d = Math.hypot(dx, dz);
            if (d < 0.16) {
                walkTo = null;
                marker.visible = false;
            } else {
                dirX = dx / d;
                dirZ = dz / d;
            }
        }
        if (dirX !== 0 || dirZ !== 0) {
            const nx = player.x + dirX * player.speed * dt;
            const nz = player.z + dirZ * player.speed * dt;
            if (!blockedAt(nx, player.z)) player.x = nx;
            if (!blockedAt(player.x, nz)) player.z = nz;
            player.face = Math.atan2(dirX, dirZ) + Math.PI;
            oscar.position.x = player.x;
            oscar.position.z = player.z;
            // A trot: the legs swing, the body bobs.
            const w = performance.now() / 1000 * 9;
            legs.forEach((leg, i) => {
                leg.rotation.x = Math.sin(w + (i % 2 === 0 ? 0 : Math.PI)) * 0.5;
            });
            body.position.y = 0.62 + Math.abs(Math.sin(w * 2)) * 0.03;
        } else {
            legs.forEach((leg) => { leg.rotation.x *= 0.85; });
            body.position.y = 0.64 + Math.sin(performance.now() / 700) * 0.012;
            haunch.position.y = 0.6 + Math.sin(performance.now() / 700) * 0.012;
        }
        // The contact shadow follows him whether he walked or not.
        contact.position.x = player.x;
        contact.position.z = player.z;
        // The tail never stops.
        const wag = Math.sin(performance.now() / (fwd !== 0 || strafe !== 0 ? 90 : 190));
        tailRoot.rotation.z = wag * 0.45;
        tailRoot.rotation.x = -0.75 + Math.sin(performance.now() / 400) * 0.08;
        earL.rotation.x = Math.sin(performance.now() / 300) * 0.08;
        earR.rotation.x = Math.sin(performance.now() / 300 + 1) * 0.08;
        // Face the way he is going, damped.
        let diff = player.face - oscar.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        oscar.rotation.y += diff * Math.min(1, dt * 12);

        // Inside the house: no roof, and the sun follows him so the shadow map
        // stays small and crisp wherever he is.
        const inside = player.x + MAP_W / 2 > HOUSE.x0 && player.x + MAP_W / 2 < HOUSE.x1
            && player.z + MAP_H / 2 > HOUSE.y0 && player.z + MAP_H / 2 < HOUSE.y1;
        const camInHouse = camPos.x + MAP_W / 2 > HOUSE.x0 - 2 && camPos.x + MAP_W / 2 < HOUSE.x1 + 2
            && camPos.z + MAP_H / 2 > HOUSE.y0 - 2 && camPos.z + MAP_H / 2 < HOUSE.y1 + 2;
        roof.visible = !inside && !camInHouse;
        ceiling.visible = inside || camInHouse;
        sun.position.set(player.x - 14, 20, player.z + 10);
        sun.target.position.set(player.x, 0, player.z);
        sun.target.updateMatrixWorld();

        // The clock. It never ends the day on him: at midnight it turns over and
        // the morning comes round again, and the ending is still the pile on the bed.
        dayMinutes = (dayMinutes + dt * MINUTES_PER_SECOND) % 1440;
        updateLight();
        for (const m of family) {
            // Nobody is drawn when the camera is inside them: a shirt filling
            // the frame is worse than a person stepping out of it for a moment.
            const tooClose = Math.hypot(camera.position.x - m.x, camera.position.z - m.z) < 1.15;
            m.group.visible = present(m) && !tooClose;
            tickBeat(m.beats, dt);
            // Whoever is standing turns to face him when he comes up to them, so
            // the player is looking at a face rather than at the back of a head.
            // The ones sitting down keep their eyes on the telly.
            if (m.def.pose !== 'sit') {
                const tdx = player.x - m.x;
                const tdz = player.z - m.z;
                const want = Math.hypot(tdx, tdz) < 3.4 ? Math.atan2(tdx, tdz) : Math.PI;
                let turn = want - m.group.rotation.y;
                while (turn > Math.PI) turn -= Math.PI * 2;
                while (turn < -Math.PI) turn += Math.PI * 2;
                m.group.rotation.y += turn * Math.min(1, 6 * dt);
            }
            // Arms and legs swing in opposite phase, with a bob: the thing that
            // makes a blocky person read as alive.
            const limbs = m.group.userData.limbs as Limbs | undefined;
            if (limbs && m.def.pose !== 'sit') {
                m.phase = (m.phase || 0) + dt * (familyWalking ? 8.5 : 1.9);
                const swing = familyWalking ? 0.62 : 0.05;
                const sw = Math.sin(m.phase);
                limbs.legL.rotation.x = sw * swing;
                limbs.legR.rotation.x = -sw * swing;
                limbs.armL.rotation.x = -sw * swing * 0.85;
                limbs.armR.rotation.x = sw * swing * 0.85;
                m.group.position.y = Math.abs(Math.sin(m.phase)) * (familyWalking ? 0.045 : 0.008);
            }
        }
        for (let i = puffs.length - 1; i >= 0; i--) {
            const p = puffs[i];
            p.life -= dt;
            p.mesh.position.y += p.vy * dt;
            (p.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, p.life);
            if (p.life <= 0) {
                scene.remove(p.mesh);
                p.mesh.geometry.dispose();
                (p.mesh.material as THREE.MeshBasicMaterial).dispose();
                puffs.splice(i, 1);
            }
        }
        if (plate) {
            tickTyping(plate.typing, dt);
        }

        skyDome.position.copy(camera.position);
        stars.position.copy(camera.position);

        updateCamera(dt, !started);
        if (!firstPerson) fadeBlockers();
        started = true;
        renderer.render(scene, camera);
        drawHud();
        raf = requestAnimationFrame(step);
    }

    resize();
    raf = requestAnimationFrame(step);
    window.addEventListener('resize', onResize);
    const ro = new ResizeObserver(() => resize());
    ro.observe(host);

    // A handle for checking it from a test.
    (window as unknown as Record<string, unknown>).__oscar3d = {
        state: () => ({
            x: player.x, z: player.z, yaw, internal: [internalW, internalH],
            cam: [camera.position.x, camera.position.y, camera.position.z],
            roof: roof.visible,
            clock: clockText(),
            dayMinutes,
            plate: plate ? plate.who + ': ' + plate.text : null,
            prompt: currentPrompt(),
            found: foundCount(),
            ended,
            family: family.map((m) => ({
                id: m.id, name: m.name, visible: m.group.visible,
                x: Math.round(m.x * 100) / 100, z: Math.round(m.z * 100) / 100,
            })),
        }),
        talk: () => tryTalk(),
        trace: () => trace.slice(),
        // What the small-room camera rule did on the last frame.
        rule: () => ruleLog.slice(),
        // Which props are faded right now, and how far.
        fade: () => Array.from(fadeTo.entries())
            .filter(([, v]) => v < 0.999)
            .map(([k, v]) => ({ name: k.name, opacity: Math.round(v * 100) / 100 })),
        // What is under a point of the frame: name, kind and where it is.
        pick: (ix: number, iy: number) => {
            const ndc = new THREE.Vector2((ix / internalW) * 2 - 1, -(iy / internalH) * 2 + 1);
            const rc = new THREE.Raycaster();
            rc.setFromCamera(ndc, camera);
            const hits = rc.intersectObjects(scene.children, true);
            return hits.slice(0, 3).map((h) => {
                const w = h.object.getWorldPosition(new THREE.Vector3());
                let top: THREE.Object3D = h.object;
                while (top.parent && top.parent !== scene) top = top.parent;
                const mm = (h.object as THREE.Mesh).material as THREE.MeshLambertMaterial;
                return {
                    name: h.object.name || '(unnamed)',
                    top: top.name || '(unnamed)',
                    type: h.object.type,
                    point: [h.point.x, h.point.y, h.point.z].map((n) => Math.round(n * 100) / 100),
                    colour: mm && mm.color ? '#' + mm.color.getHexString() : null,
                    dist: Math.round(h.distance * 100) / 100,
                };
            });
        },
        // Where the camera actually is, what tile that is, and what collision
        // thinks of it, so a camera in a wall can be followed rather than guessed.
        camDebug: () => {
            const tile = (x: number, z: number) => [Math.floor(x + MAP_W / 2), Math.floor(z + MAP_H / 2)];
            const inHouse = (x: number, z: number) => {
                const px = x + MAP_W / 2, pz = z + MAP_H / 2;
                return px > HOUSE.x0 && px < HOUSE.x1 && pz > HOUSE.y0 && pz < HOUSE.y1;
            };
            const c = camera.position;
            const ct = tile(c.x, c.z);
            const dt2 = tile(desired.x, desired.z);
            return {
                cam: [c.x, c.y, c.z].map((n) => Math.round(n * 100) / 100),
                camTile: ct,
                camTileSolid: isSolid(ct[0], ct[1]),
                camBlocked: blockedAt(c.x, c.z),
                camInHouse: inHouse(c.x, c.z),
                desired: [desired.x, desired.y, desired.z].map((n) => Math.round(n * 100) / 100),
                desiredTile: dt2,
                desiredTileSolid: isSolid(dt2[0], dt2[1]),
                desiredInHouse: inHouse(desired.x, desired.z),
                player: [Math.round(player.x * 100) / 100, Math.round(player.z * 100) / 100],
                playerTile: tile(player.x, player.z),
                playerInHouse: inHouse(player.x, player.z),
                room: camRoom ? camRoom.id : null,
                walkTo: walkTo ? [Math.round(walkTo.x * 100) / 100, Math.round(walkTo.z * 100) / 100] : null,
                marker: marker.visible,
                house: [HOUSE.x0, HOUSE.y0, HOUSE.x1, HOUSE.y1],
            };
        },
        // Start a beat with the nth of the family, for the auto-advance check.
        beat: (i: number) => { const m = family[i]; if (m) runBeat(m, 'oscar'); },
        // Stand Oscar right beside the nth of the family, so the prompt resolves.
        stand: (i: number) => {
            const m = family[i];
            if (!m) return;
            player.x = m.x + 0.9; player.z = m.z;
            oscar.position.x = player.x; oscar.position.z = player.z;
        },
        say: (who: string, text: string) => say(who, text),
        map: () => mapOpen,
        firstPerson: () => firstPerson,
        toggleMap: () => { mapOpen = !mapOpen; },
        setClock: (m: number) => { dayMinutes = m; },
        teleport: (x: number, z: number) => {
            player.x = x; player.z = z;
            oscar.position.x = x; oscar.position.z = z;
        },
        look: (y: number) => { yaw = y; },
        // Point him somewhere without walking, so a test can line his facing up
        // with the camera the way play does.
        face: (f: number) => { player.face = f; oscar.rotation.y = f; },
        walk: (on: boolean) => { familyWalking = on; },
        // A line-up, for looking at all seven at once while working on them.
        camera: () => ({
            x: camera.position.x, y: camera.position.y, z: camera.position.z,
            tx: camTarget.x, ty: camTarget.y, tz: camTarget.z,
            player: { x: player.x, z: player.z },
        }),
        lineUp: () => {
            family.forEach((m, i) => {
                const x = player.x + (i - (family.length - 1) / 2) * 0.9;
                const z = player.z - 3.2;
                m.x = x;
                m.z = z;
                m.group.position.set(x, 0, z);
                m.group.rotation.y = Math.PI;
            });
        },
    };

        return {
            destroy: () => {
                running = false;
                cancelAnimationFrame(raf);
                window.removeEventListener('resize', onResize);
            ro.disconnect();
                window.removeEventListener('keydown', onKeyDown);
                window.removeEventListener('keyup', onKeyUp);
                canvas.removeEventListener('pointerdown', onPointerDown);
                canvas.removeEventListener('pointerup', onPointerUp);
                canvas.removeEventListener('pointercancel', onPointerUp);
                canvas.removeEventListener('pointermove', onPointerMove);
                delete (window as unknown as Record<string, unknown>).__oscar3d;
                renderer.dispose();
                canvas.remove();
                hud.remove();
            },
        };
}
