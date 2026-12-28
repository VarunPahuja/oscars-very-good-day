// The world layout: sizes, regions, the house and its rooms, the pond, the
// paths, the trees and bushes, the props, the places he can dig, the smells,
// the pillows, and the fixed landmarks. This is the file to edit when the
// setting changes; the engine reads it and draws it.

export const TILE = 16;
export const MAP_W = 104;
export const MAP_H = 78;
export const WORLD_W = MAP_W * TILE;
export const WORLD_H = MAP_H * TILE;

export interface Region {
    x0: number;
    y0: number;
    x1: number;
    y1: number;
    /** Gaps in the wall, in tiles. */
    door: [number, number][];
}

/** The house shell. The rooms inside it are listed separately, in ROOMS. */
export const HOUSE: Region = { x0: 6, y0: 4, x1: 29, y1: 24, door: [[17, 24], [18, 24]] };

export const GARDEN: Region = { x0: 36, y0: 6, x1: 52, y1: 20, door: [[43, 20], [44, 20]] };

export interface Room {
    id: string;
    /** What the map calls it. */
    name: string;
    /** The room rectangle in tiles, walls included. */
    x0: number;
    y0: number;
    x1: number;
    y1: number;
    /** Which floor the room gets: a key into the floor table in world.ts. */
    floor: 'wood' | 'oak' | 'tile' | 'carpet' | 'dark';
    /** A rug in the middle of the room, if it has one. */
    rug?: 'blue' | 'red' | 'green' | 'plum' | 'sand';
}

/**
 * Six rooms, two rows of three, in the order he listed them. The walls between
 * them are drawn from these rectangles, so reordering the house is reordering
 * this list: the engine reads it and never assumes a shape.
 */
export const ROOMS: Room[] = [
    { id: 'entertainment', name: 'ENTERTAINMENT ROOM', x0: 7, y0: 5, x1: 14, y1: 14, floor: 'carpet', rug: 'blue' },
    { id: 'ani-varun', name: 'ANI AND VARUN\'S ROOM', x0: 14, y0: 5, x1: 21, y1: 14, floor: 'wood', rug: 'red' },
    { id: 'papa', name: 'PAPA\'S ROOM', x0: 21, y0: 5, x1: 28, y1: 14, floor: 'oak', rug: 'green' },
    { id: 'dadu', name: 'DADU\'S ROOM', x0: 7, y0: 14, x1: 14, y1: 23, floor: 'oak', rug: 'plum' },
    { id: 'living', name: 'LIVING ROOM', x0: 14, y0: 14, x1: 21, y1: 23, floor: 'wood', rug: 'sand' },
    { id: 'kitchen', name: 'KITCHEN', x0: 21, y0: 14, x1: 28, y1: 23, floor: 'tile' },
];

/** Gaps in the walls between rooms, in tiles. Both tiles of a gap are walkable. */
export const ROOM_DOORS: [number, number][] = [
    // The front door's inner half. The shell's opening is at y=24, and the bottom
    // row of rooms ends at y=23, so without these two the door opens into a wall.
    [17, 23], [18, 23],
    [14, 9], [14, 10],
    [21, 9], [21, 10],
    [10, 14], [11, 14],
    [17, 14], [18, 14],
    [24, 14], [25, 14],
    [14, 18], [14, 19],
    [21, 18], [21, 19],
];

/** Pond, in tiles, with a centre and two radii. */
export const POND = { tx: 74, ty: 60, rx: 9, ry: 5.5 };

/** Path polylines, in tiles. Each pair is a segment. */
export const PATHS: [number, number][][] = [
    [[17.5, 25], [17.5, 36]],
    [[17.5, 36], [43.5, 36]],
    [[43.5, 36], [43.5, 21]],
    [[17.5, 36], [17.5, 52]],
    [[17.5, 52], [74, 52]],
    [[74, 52], [74, 55]],
    [[17.5, 52], [9, 46]],
    [[43.5, 36], [60, 44]],
    [[60, 44], [74, 52]],
    [[60, 44], [60, 62]],
    [[60, 62], [68, 66]],
];

/** A second, narrower set of tracks: the ones that are just worn grass. */
export const TRACKS: [number, number][][] = [
    [[24, 30], [40, 28]],
    [[40, 28], [56, 30]],
    [[30, 56], [48, 60]],
    [[48, 60], [58, 70]],
    [[80, 40], [88, 52]],
];

/** Trunks and canopies, in tiles. */
export const TREES: [number, number][] = [
    [4, 34], [10, 30], [14, 40], [22, 34], [26, 42], [30, 30],
    [33, 46], [20, 50], [26, 58], [18, 64], [12, 56], [8, 68],
    [34, 66], [42, 70], [50, 58], [56, 50], [52, 40], [58, 34],
    [64, 26], [70, 20], [78, 26], [86, 22], [92, 34], [96, 46],
    [90, 60], [96, 70], [84, 72], [70, 72], [62, 68], [46, 24],
    [34, 10], [56, 14], [62, 40], [33, 15], [2, 26], [44, 48],
    [72, 36], [82, 44], [50, 74], [88, 14], [62, 54], [24, 72],
];

export const BUSHES: [number, number][] = [
    [6, 28], [16, 32], [24, 26], [31, 38], [28, 46], [22, 44],
    [14, 48], [9, 60], [16, 72], [30, 62], [38, 58], [46, 64],
    [54, 62], [60, 56], [56, 44], [64, 32], [72, 30], [80, 32],
    [86, 38], [92, 44], [88, 52], [86, 54], [80, 70], [68, 70],
    [58, 74], [40, 74], [34, 54], [48, 52], [52, 30], [47, 22],
    [32, 24], [4, 22], [3, 30], [66, 46], [74, 44], [86, 30],
];

export type PropKind =
    | 'bed' | 'tv' | 'bowl' | 'bench' | 'lamp'
    | 'sofa' | 'table' | 'counter' | 'fridge' | 'cot' | 'wardrobe' | 'pillow' | 'basket';

/** Single props, in tiles. */
export const PROPS: { kind: PropKind; x: number; y: number }[] = [
    // Entertainment room.
    { kind: 'sofa', x: 9, y: 7.6 },
    { kind: 'tv', x: 12.2, y: 6.2 },
    { kind: 'table', x: 10.4, y: 11 },
    // Ani and Varun's room: his bed, and the pile goes on it.
    { kind: 'bed', x: 16.4, y: 7.4 },
    { kind: 'wardrobe', x: 19.6, y: 6.4 },
    // Papa's room.
    { kind: 'cot', x: 23.4, y: 7.4 },
    { kind: 'table', x: 26.2, y: 11.4 },
    // Dadu's room.
    { kind: 'cot', x: 9.4, y: 16.6 },
    { kind: 'bench', x: 11.8, y: 21.4 },
    // Living room.
    { kind: 'sofa', x: 16.4, y: 16.6 },
    { kind: 'tv', x: 18.6, y: 21 },
    { kind: 'table', x: 16.4, y: 20.4 },
    // Kitchen.
    { kind: 'counter', x: 23.4, y: 15.6 },
    { kind: 'fridge', x: 26.6, y: 15.6 },
    { kind: 'table', x: 24, y: 20.6 },
    { kind: 'bowl', x: 22.2, y: 18.4 },
    // Outside: a bench under the trees, a lamp by the path, the garden bench.
    { kind: 'bench', x: 9, y: 44.4 },
    { kind: 'lamp', x: 20, y: 35.4 },
    { kind: 'lamp', x: 43.5, y: 30 },
    { kind: 'bench', x: 43.5, y: 12 },
    { kind: 'basket', x: 25.6, y: 22.4 },
];

/**
 * Pillows. The one thing he has never been able to leave alone: on the beds, on
 * the sofas, and a few that have ended up outside.
 */
export const PILLOWS: { x: number; y: number }[] = [
    { x: 18.6, y: 10.4 },
    { x: 9.6, y: 8.4 },
    { x: 23.2, y: 8.4 },
    { x: 9.2, y: 17.6 },
    { x: 16.2, y: 17.4 },
    { x: 19.4, y: 6.6 },
    { x: 39.5, y: 12.5 },
    { x: 56, y: 31 },
    { x: 66, y: 52 },
];

/** Where each of the six things is buried, in tiles. */
export const DIG_SPOTS: { item: string; x: number; y: number }[] = [
    { item: 'sock', x: 12.4, y: 11.6 },
    { item: 'bone', x: 44, y: 10.5 },
    { item: 'stick', x: 62, y: 47 },
    { item: 'pinecone', x: 24, y: 60 },
    { item: 'toast', x: 24.6, y: 26.5 },
    { item: 'ball', x: 84, y: 66 },
];

/** Places that smell of something, in tiles, each with its line. */
export const SMELLS: { x: number; y: number; line: string }[] = [
    { x: 39, y: 9, line: 'FLOWERS. LOVELY.' },
    { x: 20, y: 30, line: 'SOMEBODY WAS HERE.' },
    { x: 43.5, y: 30, line: 'A LAMP. NO SMELL. CHECKED ANYWAY.' },
    { x: 70, y: 52, line: 'POND. DUCKS, PROBABLY.' },
    { x: 56, y: 44, line: 'THE HUMAN. GOOD.' },
    { x: 17.5, y: 27, line: 'HOME. THE BEST ONE.' },
    { x: 62, y: 60, line: 'SOMETHING DIED HERE. NICE.' },
    { x: 88, y: 40, line: 'SUN ON STONE. WARM.' },
];

/** Fixed places he can use, in tiles. */
export const LANDMARKS = {
    bedSpot: { x: 16.4, y: 9.4 },
    bowlSpot: { x: 22.2, y: 19.4 },
    ballHome: { x: 58, y: 46 },
    houseDoor: { x: 17.5, y: 25.4 },
};

/** The butterflies that drift about the garden, in tiles. */
export const BUTTERFLIES = { count: 12, x: 36, y: 10, dx: 7, dy: 6 };
