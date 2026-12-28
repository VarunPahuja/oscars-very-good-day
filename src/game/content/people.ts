// The cast. Each character has a name, a place in the world, a look, and the
// things Oscar can do with them. The engine knows the beat kinds, never the
// people: change the cast here and the game changes.
//
// Who starts it is a property of each character:
//   who: 'oscar'  only Oscar can start it, by asking (nothing happens if the
//                 player leaves him alone)
//   who: 'them'   only they start it, when Oscar wanders close
//   who: 'both'   either side can start it; they do it on a cooldown when he is
//                 nearby, and Oscar can ask any time
//
// A character can have more than one beat (Mamma has food and cuddles); the
// prompt rotates through them. A beat can carry a second stage, which the
// player reaches by pressing again while it is offered.
//
// Register: dry and warm, a bit daft. Nothing tells the player how to feel.

import type { Look, Pose } from '../art';

export type Effect = 'hearts' | 'sparkles' | 'flash' | 'droplets';

export interface Beat {
    /** Who may start this beat. Falls back to the character's own `who`. */
    who?: 'oscar' | 'them' | 'both';
    /** The prompt over Oscar when he can start this one. */
    prompt: string;
    /** What Oscar says as he starts it. */
    ask?: string;
    /** What they say when they start it themselves. */
    theyStart?: string;
    /** Oscar's line once it is happening. */
    caption: string;
    /** Their line. */
    line?: string;
    /** What Oscar does. */
    pose: Pose;
    /** Whether they crouch down for it. */
    crouch?: boolean;
    duration: number;
    effect?: Effect;
    /** They walk this far while it happens, in tiles. */
    theyWalk?: { dx: number; dy: number };
    /** A second stage, offered once the beat has landed. */
    again?: {
        prompt: string;
        caption: string;
        line?: string;
        pose: Pose;
        duration: number;
        effect?: Effect;
    };
}

export interface Character {
    id: string;
    name: string;
    /** Where they stand, in tiles. */
    at: { x: number; y: number };
    look: Look;
    who: 'oscar' | 'them' | 'both';
    beats: Beat[];
    /** Seconds between their own attempts when who is 'them' or 'both'. */
    cooldown?: number;
    /** Can they throw the ball back when Oscar brings it? */
    playsBall?: boolean;
    /** Do they potter about the world, or stay where they are? */
    wanders?: boolean;
    /** Placeholders must not ship. */
    placeholder?: boolean;
}

export const CAST: Character[] = [
    {
        // Fun. Only Oscar starts the extra love, so nothing happens here unless
        // the player leans in.
        id: 'papa',
        name: 'Papa',
        at: { x: 24.4, y: 11.4 },
        look: {
            shirt: '#4f6390', shirtDark: '#3f5074', skin: '#c4865e', hair: '#3a2f2a',
            build: 'stocky', hairStyle: 'parted', moustache: true,
        },
        who: 'oscar',
        beats: [
            {
                prompt: 'LEAN ON HIM',
                ask: 'LEAN. LEAN.',
                caption: 'LEANED. EXCELLENT.',
                line: 'STEADY ON, OSCAR.',
                pose: 'sit',
                crouch: true,
                duration: 2,
                effect: 'hearts',
                again: {
                    prompt: 'EXTRA LOVE',
                    caption: 'EXTRA LOVE. WORTH IT.',
                    line: 'ALRIGHT. ENOUGH NOW.',
                    pose: 'sit',
                    duration: 2.4,
                    effect: 'hearts',
                },
            },
        ],
    },
    {
        // Cuddles, either way round. Both routes land in the same cuddle.
        id: 'ani',
        name: 'Ani',
        at: { x: 17.6, y: 11.4 },
        look: {
            shirt: '#a45f78', shirtDark: '#8b4d63', skin: '#d9a179', hair: '#241a18',
            build: 'slim', hairStyle: 'long',
        },
        who: 'both',
        cooldown: 24,
        beats: [
            {
                prompt: 'CUDDLE',
                ask: 'CUDDLE?',
                theyStart: 'OI. COME HERE.',
                caption: 'CUDDLE. YES.',
                line: 'COME HERE THEN.',
                pose: 'sit',
                crouch: true,
                duration: 2.6,
                effect: 'hearts',
            },
        ],
    },
    {
        // Him. Physical stuff only: rough play and wrestling, no cuddles. He
        // starts it, or Oscar asks him to play.
        id: 'human',
        name: 'Human',
        at: { x: 16.6, y: 19.4 },
        look: {
            shirt: '#7b8794', shirtDark: '#65707b', skin: '#c98d67', hair: '#241c1a',
            glasses: true, build: 'regular', hairStyle: 'short',
        },
        who: 'both',
        cooldown: 20,
        playsBall: true,
        wanders: true,
        beats: [
            {
                prompt: 'ASK TO PLAY',
                ask: 'PLAY? PLAY? PLAY?',
                theyStart: 'OI. COME HERE.',
                caption: 'WRESTLE. YES.',
                line: 'YOU ASKED FOR THIS.',
                pose: 'sit',
                duration: 2.4,
                effect: 'sparkles',
            },
        ],
    },
    {
        // Food and cuddles, either way round, and the extra love on the cuddle.
        // Food is its own beat: the prompt rotates.
        id: 'mamma',
        name: 'Mamma',
        at: { x: 25.2, y: 18.6 },
        look: {
            shirt: '#6d8a5f', shirtDark: '#57734c', skin: '#c98d67', hair: '#3a2b26',
            build: 'round', saree: true, bun: true,
        },
        who: 'both',
        cooldown: 26,
        beats: [
            {
                prompt: 'CUDDLE',
                ask: 'CUDDLE?',
                theyStart: 'COME HERE, YOU.',
                caption: 'CUDDLE. GOOD.',
                line: 'ALRIGHT, ALRIGHT.',
                pose: 'sit',
                crouch: true,
                duration: 2.4,
                effect: 'hearts',
                again: {
                    prompt: 'EXTRA LOVE',
                    caption: 'EXTRA LOVE. OBVIOUSLY.',
                    line: 'THAT IS ENOUGH NOW.',
                    pose: 'sit',
                    duration: 2.4,
                    effect: 'hearts',
                },
            },
            {
                prompt: 'ASK FOR FOOD',
                ask: 'FOOD? FOOD?',
                theyStart: 'DINNER, OSCAR.',
                caption: 'IT WAS FOOD.',
                line: 'SIT. WAIT. FINE.',
                pose: 'sniff',
                crouch: true,
                duration: 2.2,
                effect: 'sparkles',
            },
        ],
    },
    {
        // The maid, and his best friend. In the house every day, and he was a
        // tail to her the whole time. He trails her; she scolds him; neither of
        // them means it or minds it.
        id: 'mausi',
        name: 'Mausi',
        at: { x: 22.6, y: 19.4 },
        look: {
            shirt: '#8a5a6b', shirtDark: '#75495a', skin: '#b87f5c', hair: '#241a18',
            apron: '#e3dcc8', bun: true, build: 'stocky',
        },
        who: 'oscar',
        cooldown: 18,
        beats: [
            {
                prompt: 'FOLLOW HER',
                ask: 'I AM HELPING',
                caption: 'STILL HELPING.',
                line: 'OUT OF MY WAY, YOU.',
                pose: 'walk',
                duration: 2.6,
                effect: 'hearts',
                theyWalk: { dx: 2, dy: 0 },
            },
            {
                // She starts this one, when he is near and she has something
                // for him.
                who: 'them',
                prompt: 'ASK FOR FOOD',
                theyStart: 'HERE. QUICKLY.',
                caption: 'FOR ME. SPECIFICALLY.',
                line: 'DON\'T TELL ANYONE.',
                pose: 'sniff',
                duration: 2.2,
                effect: 'sparkles',
            },
        ],
    },
    {
        // Oscar is delighted. Nanu is not. Nobody is sad about it.
        id: 'nanu',
        name: 'Nanu',
        at: { x: 10.4, y: 18.4 },
        look: {
            shirt: '#b9b3a4', shirtDark: '#a09a8c', skin: '#bd8663', hair: '#d8d4cc',
            build: 'slim', hairStyle: 'bald', old: true, glasses: true,
        },
        who: 'oscar',
        beats: [
            {
                prompt: 'SAY HI',
                ask: 'NANU. NANU. NANU.',
                caption: 'NANU IS HERE. BEST DAY.',
                line: 'GO AWAY, OSCAR.',
                pose: 'sit',
                duration: 2,
                effect: 'hearts',
            },
        ],
    },
];

/** Who calls him in when the six are found, and where they meet. */
export const CALLER_ID = 'human';
export const MEETING_SPOT = { x: 16.4, y: 10.6 };
