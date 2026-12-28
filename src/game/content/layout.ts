// The world layout: sizes, regions, the pond, the paths, the trees and bushes,
// the props, the places he can dig, the smells, and the fixed landmarks. This is
// the file to edit when the setting changes; the engine reads it and draws it.

export const TILE = 16;
export const MAP_W = 68;
export const MAP_H = 52;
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

export const HOUSE: Region = { x0: 3, y0: 2, x1: 15, y1: 12, door: [[9, 12], [10, 12]] };

export const GARDEN: Region = { x0: 22, y0: 4, x1: 36, y1: 16, door: [[29, 16], [30, 16]] };

/** Pond, in tiles, with a centre and two radii. */
export const POND = { tx: 48, ty: 40, rx: 6.5, ry: 4 };

/** Path polylines, in tiles. Each pair is a segment. */
export const PATHS: [number, number][][] = [
    [[9.5, 13], [9.5, 23.5]],
    [[9.5, 23.5], [30, 23.5]],
    [[30, 23.5], [30, 16.5]],
    [[9.5, 23.5], [9.5, 32.5]],
    [[9.5, 32.5], [50, 32.5]],
    [[50, 32.5], [50, 35.5]],
];

/** Trunks and canopies, in tiles. */
export const TREES: [number, number][] = [
    [6, 25], [14, 28], [20, 33], [26, 43], [37, 25], [43, 29],
    [56, 27], [61, 37], [55, 47], [20, 19], [40, 45], [33, 48],
    [11, 44], [47, 21], [60, 20], [5, 33], [16, 39], [31, 21],
    [63, 44], [24, 47], [44, 19], [52, 30],
];

export const BUSHES: [number, number][] = [
    [18, 15], [19, 17], [38, 12], [37, 15], [12, 17], [13, 19],
    [52, 33], [50, 44], [27, 39], [24, 27], [58, 42], [8, 21],
    [17, 24], [39, 33], [45, 26], [34, 36],
];

export type PropKind = 'bed' | 'tv' | 'bowl' | 'bench' | 'lamp';

/** Single props, in tiles. */
export const PROPS: { kind: PropKind; x: number; y: number }[] = [
    { kind: 'bed', x: 6.6, y: 6.6 },
    { kind: 'tv', x: 13.4, y: 4.6 },
    { kind: 'bowl', x: 5, y: 9.8 },
    { kind: 'bench', x: 30, y: 28.5 },
    { kind: 'lamp', x: 24, y: 26.5 },
];

/** Where each of the six things is buried, in tiles. */
export const DIG_SPOTS: { item: string; x: number; y: number }[] = [
    { item: 'sock', x: 12.6, y: 8.6 },
    { item: 'bone', x: 26.5, y: 9.5 },
    { item: 'stick', x: 45.5, y: 34.5 },
    { item: 'pinecone', x: 20.5, y: 35.5 },
    { item: 'toast', x: 20.5, y: 16.5 },
    { item: 'ball', x: 41.5, y: 27.5 },
];

/** Places that smell of something, in tiles, each with its line. */
export const SMELLS: { x: number; y: number; line: string }[] = [
    { x: 27, y: 6.5, line: 'FLOWERS. LOVELY.' },
    { x: 12, y: 18, line: 'SOMEBODY WAS HERE.' },
    { x: 24, y: 26.5, line: 'A LAMP. NO SMELL. CHECKED ANYWAY.' },
    { x: 43, y: 35, line: 'POND. DUCKS, PROBABLY.' },
    { x: 31, y: 28, line: 'THE HUMAN. GOOD.' },
    { x: 9.5, y: 14.5, line: 'HOME. THE BEST ONE.' },
];

/** Fixed places he can use, in tiles. */
export const LANDMARKS = {
    bedSpot: { x: 6.6, y: 8.4 },
    bowlSpot: { x: 5, y: 10.8 },
    ballHome: { x: 33, y: 30.5 },
    houseDoor: { x: 9.5, y: 13.6 },
};

/** The butterflies that drift about the garden, in tiles. */
export const BUTTERFLIES = { count: 7, x: 24, y: 7, dx: 3.5, dy: 6 };
