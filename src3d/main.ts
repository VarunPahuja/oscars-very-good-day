// Oscar's Very Good Day, in three dimensions.
//
// The rule for the look: everything is rendered at one small internal
// resolution (216 lines, whatever the aspect), and the canvas is scaled up to
// the window with nearest-neighbour. Nothing is ever drawn at screen
// resolution, so every pixel in the picture is the same size and lines up.

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {
    MAP_W, MAP_H, HOUSE, GARDEN, ROOMS, ROOM_DOORS, POND, PATHS, TREES, BUSHES, LANDMARKS,
} from '../src/game/content/layout';
import { TEXT } from '../src/game/content/text';
import { ITEM_IDS } from '../src/game/content/items';
import {
    hudLayout, measureList, drawChecklist, drawClock, drawMapButton, drawPlate, drawEndCard,
    drawPrompt, type HudState,
} from '../src/shared/hud';
import { P } from '../src/game/palette';
import { drawText, textWidth } from '../src/game/font';
import { buildProps, oneProp } from './props';
import { DIG_SPOTS } from '../src/game/content/layout';
import { buildHuman, buildChair, Look } from './people';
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
    scene.add(buildProps(wx, wz, (p) => p.kind === 'tv' && p.y > 13 && p.y < 24));
    {
        const tv = oneProp('tv', wx(20.3), wz(19.6), Math.PI / 2);
        if (tv) scene.add(tv);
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
            scene.add(frame);
            const art = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.58, 0.06), canvasMat);
            art.position.set(wx(tx), 1.7, wz(ty) + 0.37);
            scene.add(art);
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

    // Oscar, built so he reads as a golden retriever from directly behind, which
    // is the only angle the player ever has on him: a broad head with a cream
    // muzzle, ears that hang, a plume of a tail that wags, and the cream chest and
    // feathering that make him him.
    const coatDark = '#c9852b';
    const feather = '#f2d29a';

    const body = box(0.6, 0.42, 1.02, gold);
    body.position.set(0, 0.64, 0);
    const haunch = box(0.66, 0.4, 0.5, gold);
    haunch.position.set(0, 0.6, 0.34);
    const chest = box(0.46, 0.36, 0.3, cream);
    chest.position.set(0, 0.62, -0.5);
    const featherL = box(0.14, 0.3, 0.36, c(feather));
    featherL.position.set(-0.32, 0.48, 0.34);
    const featherR = featherL.clone();
    featherR.position.x = 0.32;
    const neck = box(0.34, 0.3, 0.3, gold);
    neck.position.set(0, 0.86, -0.52);
    const head = box(0.5, 0.44, 0.46, gold);
    head.position.set(0, 1.02, -0.7);
    const skull = box(0.42, 0.16, 0.4, gold);
    skull.position.set(0, 1.22, -0.72);
    const muzzle = box(0.28, 0.2, 0.3, cream);
    muzzle.position.set(0, 0.96, -0.95);
    const nose = box(0.14, 0.1, 0.08, ink);
    nose.position.set(0, 1.0, -1.09);
    const eyeL = box(0.06, 0.07, 0.05, ink);
    eyeL.position.set(-0.14, 1.08, -0.93);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.14;
    const earL = box(0.15, 0.34, 0.2, c(coatDark));
    earL.position.set(-0.3, 0.94, -0.62);
    earL.rotation.z = 0.12;
    const earR = box(0.15, 0.34, 0.2, c(coatDark));
    earR.position.set(0.3, 0.94, -0.62);
    earR.rotation.z = -0.12;
    // The tail: a plume carried up and back, so from behind it reads as a tail
    // and not as the back of a box. Three segments, cream at the tip.
    const tailRoot = new THREE.Group();
    tailRoot.position.set(0, 0.82, 0.46);
    const tailA = box(0.17, 0.17, 0.34, gold);
    tailA.position.set(0, 0.06, 0.15);
    const tailB = box(0.15, 0.15, 0.34, goldDark);
    tailB.position.set(0, 0.2, 0.4);
    tailB.rotation.x = -0.35;
    const tailTip = box(0.14, 0.14, 0.24, c(feather));
    tailTip.position.set(0, 0.36, 0.6);
    tailTip.rotation.x = -0.55;
    tailRoot.add(tailA, tailB, tailTip);
    tailRoot.rotation.x = -0.5;

    const legs: THREE.Mesh[] = [];
    for (const [lx, lz] of [[-0.22, -0.34], [0.22, -0.34], [-0.22, 0.34], [0.22, 0.34]]) {
        const leg = box(0.16, 0.46, 0.16, gold);
        leg.position.set(lx, 0.23, lz);
        const paw = box(0.17, 0.09, 0.22, c(feather));
        paw.position.set(lx, 0.045, lz - 0.02);
        legs.push(leg);
        oscar.add(leg, paw);
    }
    const rump = box(0.34, 0.22, 0.1, c(feather));
    rump.position.set(0, 0.62, 0.52);
    oscar.add(body, haunch, chest, featherL, featherR, neck, head, skull, muzzle, nose, eyeL, eyeR, earL, earR, rump, tailRoot);
    // He starts on the path outside the front door, not in the doorway.
    oscar.position.set(wx(LANDMARKS.houseDoor.x), 0, wz(LANDMARKS.houseDoor.y + 4));
    scene.add(oscar);

    /* ------------------------------------------------------------------ family */

    function lookFor(l: {
        shirt: string; shirtDark: string; skin: string; hair: string;
        glasses?: boolean; apron?: string; bun?: boolean;
        build?: 'slim' | 'regular' | 'stocky' | 'round';
        hairStyle?: 'short' | 'long' | 'bald' | 'curly' | 'tied' | 'parted';
        old?: boolean; saree?: boolean;
    }): Look {
        const build: Look['build'] = l.build === 'slim' ? 'thin'
            : l.build === 'stocky' || l.build === 'round' ? 'stocky'
                : 'regular';
        const hairStyle: Look['hairStyle'] = l.hairStyle === 'bald' ? 'bald'
            : l.bun || l.hairStyle === 'tied' ? 'bun'
                : l.hairStyle === 'curly' || l.hairStyle === 'long' ? 'crop'
                    : 'cap';
        return {
            build, shirt: l.shirt, shirtDark: l.shirtDark, skin: l.skin, hair: l.hair,
            hairStyle, glasses: l.glasses, saree: l.saree, apron: l.apron,
        };
    }

    interface FamilyMember {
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

    interface Plate { who: string; text: string; life: number; }
    let plate: Plate | null = null;

    /** The map: off until he asks for it. */
    let mapOpen = false;
    /** First person: his own eyes, on V. */
    let firstPerson = false;

    function dwellFor(text: string): number {
        return Math.max(1.2, Math.min(4, 0.6 + text.length * 0.048));
    }

    function say(who: string, text: string): void {
        plate = { who, text, life: dwellFor(text) };
    }

    function tryTalk(): void {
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
        const m = nearestPerson();
        return m ? castPrompt(m.def, m.beats) : null;
    }

    /**
     * Run one of their beats. The runner hands back every line and every action
     * with the time it happens at; all this has to do is say them.
     */
    function runBeat(m: FamilyMember, by: 'oscar' | 'them', first = true): void {
        const { events }: { events: BeatEvent[] } = beginBeat(m.def, m.beats, by, first);
        for (const ev of events) {
            window.setTimeout(() => {
                switch (ev.kind) {
                    case 'they-say':
                    case 'their-line':
                        say(ev.who, ev.text);
                        break;
                    case 'oscar-ask':
                    case 'oscar-caption':
                        say('OSCAR', ev.text);
                        break;
                    case 'effect':
                        puff(ev.effect);
                        break;
                    case 'finish':
                        finishBeat(m.def, m.beats, ev.beat);
                        break;
                    default:
                        break;
                }
            }, ev.at);
        }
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
        if (e.key.toLowerCase() === 'm') { mapOpen = !mapOpen; e.preventDefault(); return; }
        if (e.key.toLowerCase() === 'v' && !mapOpen) {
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
    // The map button, in internal pixels, set by drawHud each frame.
    let mapButton: { x: number; y: number; w: number; h: number } | null = null;
    const onPointerDown = (e: PointerEvent): void => {
        const box = canvas.getBoundingClientRect();
        const ix = ((e.clientX - box.left) / Math.max(1, box.width)) * internalW;
        const iy = ((e.clientY - box.top) / Math.max(1, box.height)) * internalH;
        if (mapOpen) { mapOpen = false; return; }
        if (mapButton && ix > mapButton.x - 3 && ix < mapButton.x + mapButton.w + 3
            && iy > mapButton.y - 3 && iy < mapButton.y + mapButton.h + 3) {
            mapOpen = true;
            return;
        }
        dragging = true;
        lastX = e.clientX;
    };
    const onPointerUp = (): void => { dragging = false; };
    const onPointerMove = (e: PointerEvent): void => {
        if (!dragging) return;
        yaw -= (e.clientX - lastX) * 0.006;
        lastX = e.clientX;
    };
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('pointermove', onPointerMove);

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
    const raycaster = new THREE.Raycaster();

    function updateCamera(dt: number, first: boolean): void {
        if (firstPerson) {
            // His own eyes: at his head, looking where the camera was looking.
            // Oscar is out of the picture, so nothing blocks the room.
            camera.position.set(player.x, 0.98, player.z);
            camera.lookAt(
                player.x - Math.sin(yaw) * 8,
                0.92,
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
        const indoors = room !== null;
        // Indoors it sits at his height and close, so the far wall is in frame and
        // you are in the room with him rather than looking down into it.
        const back = indoors ? 3.0 : 5.1;
        const up = indoors ? 1.25 : 1.55;
        camTarget.set(player.x, 0.75, player.z);
        desired.set(
            player.x + Math.sin(yaw) * back,
            0.75 + up,
            player.z + Math.cos(yaw) * back,
        );
        // Pull in if a wall is between him and where the camera wants to be.
        raycaster.set(camTarget, desired.clone().sub(camTarget).normalize());
        raycaster.far = back * 1.6;
        if (room) {
            // Never outside the room he is in, never through a wall, never in the
            // floor or the ceiling.
            desired.x = Math.max(wx(room.x0) + 0.55, Math.min(wx(room.x1) - 0.55, desired.x));
            desired.z = Math.max(wz(room.y0) + 0.55, Math.min(wz(room.y1) - 0.55, desired.z));
            desired.y = Math.max(1.0, Math.min(WALL_H - 0.35, desired.y));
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
        if (first) camPos.copy(desired);
        camPos.lerp(desired, 1 - Math.exp(-9 * dt));
        camera.position.copy(camPos);
        camera.lookAt(camTarget);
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

    /** A title too wide for the buffer is closed up rather than wrapped. */
    function drawTightTitle(text: string, y: number, color: string, shadow: string): void {
        const full = textWidth(text, 1);
        if (full <= internalW - 6) {
            drawText(hctx, text, Math.round((internalW - full) / 2), y, color, 1, shadow);
            return;
        }
        const pitch = 5;
        const tw = text.length * pitch - 1;
        let x = Math.round((internalW - tw) / 2);
        for (const ch of text.toUpperCase()) {
            drawText(hctx, ch, x, y, color, 1, shadow);
            x += pitch;
        }
    }

    /**
     * The map. The same key as the 2D build (M), the same layout data the world is
     * built from, so it can never drift out of date: the house with its rooms, the
     * garden, the pond, the woods, the six places something is buried, everyone
     * who is about, and him on top of it all.
     */
    function drawMap(): void {
        const w = internalW;
        const h = internalH;
        hctx.clearRect(0, 0, w, h);
        // While the map is open it is the only thing on screen.
        hctx.fillStyle = P.ink;
        hctx.fillRect(0, 0, w, h);

        const narrow = w < 170;
        const dot = Math.max(2, Math.round(w / 90));
        const pad = narrow ? 2 : 6;
        const slot = narrow ? 9 : 10;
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
        drawTightTitle(TEXT.map.title, Math.round((h - blockH) / 2), P.paper, 'rgba(47,38,32,0.6)');

        // The six things: a dot while still out there, a solid block once found.
        {
            const stripW = spots.length * slot + 4;
            const sx = Math.round((w - stripW) / 2);
            const sy = Math.round((h - blockH) / 2) + titleH + gap;
            hctx.fillStyle = 'rgba(251,241,220,0.12)';
            hctx.fillRect(sx, sy, stripW, stripH);
            spots.forEach((sp, i) => {
                const bx = sx + 2 + i * slot;
                const by = sy + 3;
                if (sp.found) {
                    hctx.fillStyle = P.paper;
                    hctx.fillRect(bx, by, slot - 3, 8);
                } else {
                    hctx.fillStyle = 'rgba(251,241,220,0.32)';
                    hctx.fillRect(bx, by, slot - 3, 8);
                    hctx.fillStyle = P.paper;
                    hctx.fillRect(bx + 1, by + 3, slot - 5, 2);
                }
            });
        }

        hctx.fillStyle = P.paperEdge;
        hctx.fillRect(ox - 2, oy - 2, mw + 4, mh + 4);
        hctx.fillStyle = P.grass1;
        hctx.fillRect(ox, oy, mw, mh);

        const X = (tx: number): number => Math.round(ox + tx * k);
        const Y = (ty: number): number => Math.round(oy + ty * k);
        const box = (x0: number, y0: number, x1: number, y1: number, col: string): void => {
            hctx.fillStyle = col;
            hctx.fillRect(X(x0), Y(y0), Math.max(1, X(x1) - X(x0)), Math.max(1, Y(y1) - Y(y0)));
        };

        // The woods, so the place reads as grounds and not a lawn.
        for (const t of TREES) {
            const r = Math.max(1, Math.round(k * 0.9));
            hctx.fillStyle = P.leaf2;
            hctx.fillRect(X(t[0] + 0.5) - r, Y(t[1] + 0.5) - r, r * 2 + 1, r * 2 + 1);
        }

        // Paths, then the places sit on top of them.
        hctx.strokeStyle = P.path;
        hctx.lineWidth = Math.max(1, Math.round(k * 1.6));
        hctx.lineCap = 'round';
        for (const seg of PATHS) {
            hctx.beginPath();
            seg.forEach((pt, i) => {
                if (i === 0) hctx.moveTo(X(pt[0]), Y(pt[1]));
                else hctx.lineTo(X(pt[0]), Y(pt[1]));
            });
            hctx.stroke();
        }
        hctx.lineWidth = 1;

        // The pond.
        hctx.fillStyle = P.water;
        hctx.beginPath();
        hctx.ellipse(X(POND.tx), Y(POND.ty), Math.max(2, POND.rx * k), Math.max(1, POND.ry * k), 0, 0, Math.PI * 2);
        hctx.fill();

        // The garden and the house, with the rooms inside it.
        box(GARDEN.x0, GARDEN.y0, GARDEN.x1 + 1, GARDEN.y1 + 1, P.leaf3);
        box(HOUSE.x0, HOUSE.y0, HOUSE.x1 + 1, HOUSE.y1 + 1, P.wall);
        if (detailed) {
            for (const room of ROOMS) box(room.x0, room.y0, room.x1, room.y1, P.floor2);
            for (const room of ROOMS) {
                hctx.fillStyle = P.wallShade;
                const x0 = X(room.x0);
                const y0 = Y(room.y0);
                const x1 = X(room.x1);
                const y1 = Y(room.y1);
                hctx.fillRect(x0, y0, Math.max(1, x1 - x0), 1);
                hctx.fillRect(x0, y1 - 1, Math.max(1, x1 - x0), 1);
                hctx.fillRect(x0, y0, 1, Math.max(1, y1 - y0));
                hctx.fillRect(x1 - 1, y0, 1, Math.max(1, y1 - y0));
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
        for (const sp of spots) mark(X(sp.x + MAP_W / 2), Y(sp.z + MAP_H / 2), dot + 1);
        for (const m of family) if (present(m)) mark(X(m.x + MAP_W / 2), Y(m.z + MAP_H / 2), m.id === 'human' ? dot + 2 : dot - 1);
        mark(X(player.x + MAP_W / 2), Y(player.z + MAP_H / 2), dot + 3);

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
                        hctx.fillStyle = 'rgba(47,38,32,0.6)';
                        hctx.fillRect(px - 2, py - 1, tw + 4, 9);
                        drawText(hctx, text, px, py, P.paper, 1);
                    } else {
                        drawText(hctx, text, px, py, P.paperEdge, 1, 'rgba(47,38,32,0.75)');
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
        for (const sp of spots) {
            const px = X(sp.x + MAP_W / 2);
            const py = Y(sp.z + MAP_H / 2);
            const s2 = dot + 1;
            hctx.fillStyle = P.panel;
            hctx.fillRect(px - s2, py - s2, s2 * 2 + 1, s2 * 2 + 1);
            if (sp.found) {
                hctx.fillStyle = P.sparkle;
                hctx.fillRect(px - s2 + 1, py - s2 + 1, s2 * 2 - 1, s2 * 2 - 1);
            } else {
                hctx.fillStyle = P.paper;
                hctx.fillRect(px - s2 + 1, py - s2 + 1, s2 * 2 - 1, s2 * 2 - 1);
                hctx.fillStyle = P.inkSoft;
                hctx.fillRect(px, py, 1, 1);
            }
        }

        // Everyone who is about. His own marker is the one with a ring round it.
        for (const m of family) {
            if (!present(m)) continue;
            const ax = X(m.x + MAP_W / 2);
            const ay = Y(m.z + MAP_H / 2);
            const mine = m.id === 'human';
            // People are small marks: the house is only a few dozen pixels across,
            // so six of them have to fit inside it without turning into a pile.
            const r = mine ? dot + 1 : Math.max(1, dot - 1);
            hctx.fillStyle = P.panel;
            hctx.fillRect(ax - r, ay - r, r * 2 + 1, r * 2 + 1);
            hctx.fillStyle = m.shirt;
            hctx.fillRect(ax - r + 1, ay - r + 1, r * 2 - 1, r * 2 - 1);
            if (mine) {
                // A ring round it, so he can find himself at a glance.
                hctx.fillStyle = P.paper;
                hctx.fillRect(ax - r - 2, ay - r - 2, r * 2 + 5, 2);
                hctx.fillRect(ax - r - 2, ay + r, r * 2 + 5, 2);
                hctx.fillRect(ax - r - 2, ay - r - 2, 2, r * 2 + 5);
                hctx.fillRect(ax + r, ay - r - 2, 2, r * 2 + 5);
            }
        }
        // Oscar last, bigger, in his own colour, and pulsing so the eye finds him.
        {
            const hx = X(player.x + MAP_W / 2);
            const hy = Y(player.z + MAP_H / 2);
            const hd = dot + 3;
            hctx.fillStyle = P.panel;
            hctx.fillRect(hx - hd, hy - hd, hd * 2 + 1, hd * 2 + 1);
            hctx.fillStyle = Math.sin(performance.now() / 180) > 0 ? P.coatHi : P.fur;
            hctx.fillRect(hx - hd + 1, hy - hd + 1, hd * 2 - 1, hd * 2 - 1);
            hctx.fillStyle = P.furDeep;
            hctx.fillRect(hx - 2, hy - 2, 5, 5);
            hctx.fillStyle = P.paper;
            hctx.fillRect(hx - 1, hy - 1, 2, 2);
        }

        // The legend and the way out, right under the map.
        const legend = TEXT.map.here;
        const hint = TOUCH ? TEXT.map.close : TEXT.map.key + ' TO CLOSE';
        const ring = 7;
        const legendW = ring + 4 + textWidth(legend, 1);
        const hintW = textWidth(hint, 1);
        const rowY = oy + mh + 5;
        const drawLegend = (lx: number, ly: number): void => {
            hctx.fillStyle = P.panel;
            hctx.fillRect(lx, ly + 1, ring, ring);
            hctx.fillStyle = P.paper;
            hctx.fillRect(lx + 1, ly + 2, ring - 2, ring - 2);
            hctx.fillStyle = P.panel;
            hctx.fillRect(lx + 2, ly + 3, ring - 4, ring - 4);
            drawText(hctx, legend, lx + ring + 4, ly, P.paperEdge, 1, 'rgba(47,38,32,0.6)');
        };
        if (narrow) {
            drawLegend(Math.round((w - legendW) / 2), rowY);
            drawText(hctx, hint, Math.round((w - hintW) / 2), rowY + 11, P.paperEdge, 1, 'rgba(47,38,32,0.6)');
        } else {
            // Both on one row: the legend at the left edge of the map, the way out
            // at its right.
            drawLegend(ox, rowY);
            drawText(hctx, hint, ox + mw - hintW, rowY, P.paperEdge, 1, 'rgba(47,38,32,0.6)');
        }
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
                ? { who: plate.who, text: plate.text, think: false, alpha: Math.min(1, plate.life / 0.35) }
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
        if (state.plate) plateH = drawPlate(hctx, internalW, internalH - 5 * u, state.plate, u);
        if (state.prompt) {
            drawPrompt(hctx, internalW, internalH - 8 * u - plateH - 13 * u, state.prompt, u);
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

        if (fwd !== 0 || strafe !== 0) {
            const len = Math.hypot(fwd, strafe);
            const dirX = (Math.sin(yaw) * -fwd + Math.cos(yaw) * strafe) / len;
            const dirZ = (Math.cos(yaw) * -fwd - Math.sin(yaw) * strafe) / len;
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
        // The tail never stops.
        const wag = Math.sin(performance.now() / (fwd !== 0 || strafe !== 0 ? 90 : 190));
        tailRoot.rotation.z = wag * 0.55;
        tailRoot.rotation.x = -0.5 + Math.sin(performance.now() / 400) * 0.1;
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
            m.group.visible = present(m);
            tickBeat(m.beats, dt);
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
            plate.life -= dt;
            if (plate.life <= 0) plate = null;
        }

        skyDome.position.copy(camera.position);
        stars.position.copy(camera.position);

        updateCamera(dt, !started);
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
            found: foundCount(),
            ended,
            family: family.map((m) => ({ name: m.name, visible: m.group.visible })),
        }),
        talk: () => tryTalk(),
        map: () => mapOpen,
        firstPerson: () => firstPerson,
        toggleMap: () => { mapOpen = !mapOpen; },
        setClock: (m: number) => { dayMinutes = m; },
        teleport: (x: number, z: number) => { player.x = x; player.z = z; },
        look: (y: number) => { yaw = y; },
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
