// The world layout: sizes, regions, the house and its rooms, the pond, the
// paths, the trees and bushes, the props, the places he can dig, the smells,
// the pillows, and the fixed landmarks. This is the file to edit when the
// setting changes; the engine reads it and draws it.
//
// The map is 176 by 132 tiles, a little over twice the ground it used to be.
// The house, its six rooms and the front path have not moved: everything new
// grew outward from them, to the west, the south and the east.

export const TILE = 16;
export const MAP_W = 176;
export const MAP_H = 132;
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

/**
 * The pond, out east where the ground opens up, with a centre and two radii in
 * tiles. Stretched wide rather than round, so the far side of the map reads as
 * water and not a puddle.
 */
export const POND = { tx: 132, ty: 92, rx: 15, ry: 8.5 };

/**
 * Path polylines, in tiles. Each pair is a segment. The first three are the ones
 * he already knows: the front path, the fork, and the way up to the garden gate.
 * Everything after them is new ground.
 */
export const PATHS: [number, number][][] = [
    [[17.5, 25], [17.5, 36]],
    [[17.5, 36], [43.5, 36]],
    [[43.5, 36], [43.5, 21]],
    [[17.5, 36], [17.5, 74]],
    [[17.5, 74], [100, 74]],
    [[100, 74], [128, 88]],
    [[128, 88], [128, 96]],
    [[43.5, 36], [43.5, 52]],
    [[43.5, 52], [64, 60]],
    [[64, 60], [100, 74]],
    [[17.5, 74], [17.5, 112]],
    [[17.5, 112], [60, 112]],
    [[60, 112], [100, 96]],
    [[100, 74], [100, 40]],
    [[100, 40], [120, 30]],
    [[120, 30], [152, 30]],
    [[17.5, 52], [8, 48]],
];

/** A second, narrower set of tracks: the ones that are just worn grass. */
export const TRACKS: [number, number][][] = [
    [[30, 30], [50, 28]],
    [[24, 44], [36, 56]],
    [[70, 50], [88, 56]],
    [[140, 60], [158, 70]],
    [[150, 100], [168, 112]],
    [[40, 90], [56, 100]],
    [[110, 110], [130, 120]],
    [[60, 112], [60, 124]],
    [[17.5, 112], [8, 120]],
];

/**
 * Trunks and canopies, in tiles. Thick in the woods to the west, a scatter
 * across the field, a line along the top, and clumps out east.
 */
export const TREES: [number, number][] = [
    [37.7, 3.2], [113.9, 2.4], [125.7, 2.4], [2.2, 5.4], [74, 4.9], [117.6, 4.8],
    [113, 9.8], [162.7, 11.2], [65.2, 13.6], [140.9, 13.7], [58.6, 17.4], [73.1, 21.2],
    [141.9, 22.1], [69.1, 24.8], [122.8, 26.7], [141.5, 25.4], [6.7, 28.9], [10.7, 29.3],
    [12.8, 30.1], [74.4, 31.3], [98.7, 31.2], [166.6, 29.2], [5.9, 33.1], [70.6, 35],
    [74.2, 34.7], [146.7, 35.1], [5.1, 38.7], [25.7, 38.8], [37.2, 38.6], [50.4, 37.5],
    [113.8, 37.3], [138.7, 38.6], [3, 40.7], [71.1, 43.2], [73.2, 41], [164.9, 43],
    [14.4, 45.6], [22.4, 46.6], [22.8, 49.7], [86.9, 50.3], [129.1, 50], [21.7, 54],
    [30.8, 53.6], [38.4, 54.7], [73.9, 54.7], [125.3, 53.1], [150.9, 54.6], [162.6, 52.7],
    [166.4, 54.8], [2.9, 58], [26.2, 57.5], [50.8, 57.4], [126, 57.1], [131.3, 57.7],
    [159.2, 57.4], [161.2, 57.2], [25.3, 60.8], [149.6, 61.1], [10.8, 66.2], [26.9, 66],
    [66.1, 66.1], [86.5, 65.2], [142.8, 66.9], [5.4, 70.5], [31.2, 70], [33.9, 70.1],
    [162.2, 70.2], [107.3, 74.4], [146.8, 72.9], [7.1, 78.9], [11, 78.8], [21.7, 78.6],
    [30.8, 77.3], [53.4, 77.3], [143, 78.9], [166.6, 78.6], [30.3, 80.8], [33, 82.8],
    [58.3, 81.9], [125.6, 81.2], [155.2, 82.2], [6.7, 86.9], [22.6, 85.5], [61.2, 86.6],
    [151, 86.1], [154.9, 85.4], [168.9, 85.8], [22.2, 90.7], [26.7, 88.8], [3.2, 95.3],
    [32.9, 93.6], [162.6, 93.6], [6.4, 98.3], [14.7, 98.7], [27.1, 97], [33.6, 99.3],
    [38.7, 96.9], [59.1, 97.1], [153.5, 96.8], [161.1, 98.6], [165.1, 98.5], [3, 103.2],
    [8.8, 102], [13.8, 101], [29.2, 102.5], [58.1, 101.6], [102.7, 103.1], [6.9, 106.8],
    [9.1, 105.4], [41.6, 105.7], [66.3, 105.7], [146.5, 106], [2, 109.8], [10.9, 109.4],
    [104.8, 110.5], [141.8, 110.5], [158, 111.1], [17.3, 114.6], [90, 115], [126.3, 115.3],
    [141.8, 113.8], [70.9, 118.8], [165.6, 119.2], [8.8, 121.5], [15.2, 123], [18.2, 122.2],
    [25.4, 122.7], [57.1, 121.5], [109.4, 122.7], [154.4, 123], [14.4, 127], [26.8, 125.4],
    [70.8, 126.1], [132.9, 125.2], [170.8, 125],
];

export const BUSHES: [number, number][] = [
    [69.2, 2.9], [160.2, 2.6], [120.8, 6], [133.3, 4.1], [74, 8.3], [58.6, 10.9],
    [104, 11.3], [116.6, 10.5], [101.9, 17.4], [107.2, 16.9], [151.6, 16.8], [71.2, 20.8],
    [82.6, 20.4], [108.1, 19.5], [143.1, 21.2], [145.9, 23.6], [53.6, 27.1], [129.9, 25.8],
    [136.5, 25.4], [90.1, 30.3], [92.6, 28], [97, 28.6], [96, 36.2], [111.1, 38.4],
    [80.7, 40.4], [155.1, 42.2], [167.7, 41.8], [5, 46.7], [79, 47.6], [119.1, 47],
    [171.2, 48], [79.6, 50.6], [58.5, 52.4], [90, 52.3], [158.7, 51.8], [67.1, 54.8],
    [97.2, 55.6], [158.1, 55.6], [21.9, 58], [31, 59.4], [40.4, 62.6], [50.8, 62.3],
    [93.9, 61.1], [128.1, 62.2], [10.2, 64], [48, 65], [58.6, 64.3], [113.3, 66.1],
    [124.5, 66], [138.1, 65.1], [38.9, 68.9], [49.7, 68.4], [114, 67.7], [150, 68.6],
    [168.3, 67.7], [46.7, 70.2], [54.3, 71.2], [74.1, 70], [112, 71.1], [147.1, 70.2],
    [121.5, 73], [129.9, 78.3], [156.7, 81], [34.4, 82], [70.8, 83.2], [75.7, 83.7],
    [104.5, 81.9], [109.4, 82], [163.7, 81.7], [44.8, 86], [80.3, 86.4], [89.3, 85.3],
    [94.2, 86.7], [104.7, 85.4], [162.7, 85.9], [43.9, 90.2], [46.9, 89.4], [91.2, 88.9],
    [103.5, 89.5], [148.3, 87.9], [160.6, 88.5], [160.4, 92.1], [41.9, 93.7], [43.6, 94.8],
    [94.6, 94.5], [47.3, 97.9], [55.3, 97], [77.3, 99.1], [165.1, 98.2], [4.8, 101.9],
    [68, 101.8], [92.4, 103], [167, 105], [62.2, 108.2], [127.5, 108.1], [9.7, 109.7],
    [79.5, 109.7], [81.8, 109.3], [95.3, 109.6], [103.7, 112.8], [129.8, 113.8], [141, 113],
    [58.3, 116.9], [71.9, 116.4], [79, 117], [160, 115.8], [44.4, 119.5], [63.7, 120.3],
    [70.9, 118.2], [145.6, 119.7], [158.8, 117.8], [37.4, 121.5], [89.1, 122.4], [108.1, 122.9],
    [118.7, 122.4], [142.5, 121.8], [48.8, 124.4], [61.9, 125.3], [87.9, 125], [157.3, 124.7],
    [172.5, 126], [117.2, 126.9], [135, 128.6], [168.1, 127.2],
];

export type PropKind =
    | 'bed' | 'tv' | 'bowl' | 'bench' | 'lamp'
    | 'sofa' | 'table' | 'counter' | 'fridge' | 'cot' | 'wardrobe' | 'pillow' | 'basket' | 'chair';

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
    // Dadu's chair, in front of the television. It lives here, in the layout,
    // so both builds put the same chair in the same place.
    { kind: 'chair', x: 18.3, y: 19.6 },
    { kind: 'table', x: 16.4, y: 20.4 },
    // Kitchen.
    { kind: 'counter', x: 23.4, y: 15.6 },
    { kind: 'fridge', x: 26.6, y: 15.6 },
    { kind: 'table', x: 24, y: 20.6 },
    { kind: 'bowl', x: 22.2, y: 18.4 },
    { kind: 'basket', x: 25.6, y: 22.4 },
    // Outside: benches and lamps along the new paths, so the far ground has
    // somewhere to sit and something to walk toward.
    { kind: 'bench', x: 9, y: 44.4 },
    { kind: 'lamp', x: 20, y: 35.4 },
    { kind: 'lamp', x: 43.5, y: 30 },
    { kind: 'bench', x: 43.5, y: 12 },
    { kind: 'bench', x: 100, y: 75.4 },
    { kind: 'bench', x: 60, y: 113.4 },
    { kind: 'bench', x: 152, y: 30.4 },
    { kind: 'lamp', x: 132, y: 86 },
];

/**
 * Pillows. The one thing he has never been able to leave alone: on the beds, on
 * the sofas, and a good few that have ended up outside, all over the place.
 */
export const PILLOWS: { x: number; y: number }[] = [
    [18.6, 10.4], [9.6, 8.4], [23.2, 8.4], [9.2, 17.6], [16.2, 17.4],
    [19.4, 6.6], [39.5, 12.5], [56, 31], [66, 52], [50, 32],
    [100, 70], [128, 84], [24, 100], [160, 36], [70, 112],
    [8, 46], [120, 28], [44, 60], [100, 40], [152, 104],
];

/**
 * Where each of the six things is buried, in tiles. Spread the length and
 * breadth of the map on purpose: one in the house, one in the garden, one just
 * outside the front door, one out in the west woods, one down at the bottom of
 * the field, one by the pond and one away out east.
 */
export const DIG_SPOTS: { item: string; x: number; y: number }[] = [
    { item: 'sock', x: 12.4, y: 11.6 },
    { item: 'bone', x: 44, y: 10.5 },
    { item: 'stick', x: 130, y: 100 },
    { item: 'pinecone', x: 24, y: 108 },
    { item: 'toast', x: 24.6, y: 26.5 },
    { item: 'ball', x: 160, y: 34 },
];

/** Places that smell of something, in tiles, each with its line. */
export const SMELLS: { x: number; y: number; line: string }[] = [
    { x: 39, y: 9, line: 'FLOWERS. LOVELY.' },
    { x: 20, y: 30, line: 'SOMEBODY WAS HERE.' },
    { x: 43.5, y: 30, line: 'A LAMP. NO SMELL. CHECKED ANYWAY.' },
    { x: 70, y: 52, line: 'OPEN GROUND. ROOM TO RUN.' },
    { x: 56, y: 44, line: 'THE HUMAN. GOOD.' },
    { x: 17.5, y: 27, line: 'HOME. THE BEST ONE.' },
    { x: 62, y: 60, line: 'SOMETHING DIED HERE. NICE.' },
    { x: 88, y: 40, line: 'SUN ON STONE. WARM.' },
    { x: 132, y: 82, line: 'THE POND. DUCKS, PROBABLY.' },
    { x: 100, y: 90, line: 'THE LONG FIELD. VERY BIG. NICE.' },
    { x: 24, y: 70, line: 'A HOLE. MINE. FROM BEFORE.' },
    { x: 168, y: 20, line: 'THE EDGE OF EVERYTHING. A HEDGE.' },
    { x: 150, y: 40, line: 'SOMEBODY ATE HERE. WITHOUT ME.' },
    { x: 60, y: 112, line: 'A BENCH. SOMEBODY SAT. HELLO.' },
];

/** Fixed places he can use, in tiles. */
export const LANDMARKS = {
    bedSpot: { x: 16.4, y: 9.4 },
    bowlSpot: { x: 22.2, y: 19.4 },
    ballHome: { x: 58, y: 46 },
    houseDoor: { x: 17.5, y: 25.4 },
};

/** The butterflies that drift about the garden, in tiles. */
export const BUTTERFLIES = { count: 26, x: 36, y: 8, dx: 22, dy: 16 };
