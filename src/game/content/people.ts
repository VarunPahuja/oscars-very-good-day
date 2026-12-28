// The people in the world with him. Positions are in tiles.

export interface Person {
    name: string;
    /** Where they start, in tiles. */
    start: { x: number; y: number };
    /** Where they walk to when the six are found, in tiles. */
    meetingSpot: { x: number; y: number };
}

export const PEOPLE: { human: Person } = {
    human: {
        name: 'Varun',
        start: { x: 30, y: 27 },
        meetingSpot: { x: 10.5, y: 14.6 },
    },
};
