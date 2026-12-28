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
    /** What Oscar says as he starts it. One string, or a few to vary. */
    ask?: string | string[];
    /** What they say when they start it themselves. */
    theyStart?: string | string[];
    /** Oscar's line once it is happening. */
    caption: string | string[];
    /** Their line. */
    line?: string | string[];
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
        caption: string | string[];
        line?: string | string[];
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
    /**
     * The hours they are in the house, in 24-hour decimal time. Outside them
     * they are simply not there: no figure, no line, nothing to ask.
     */
    hours?: [number, number];
    beats: Beat[];
    /** Seconds between their own attempts when who is 'them' or 'both'. */
    cooldown?: number;
    /** Can they throw the ball back when Oscar brings it? */
    playsBall?: boolean;
    /** Do they potter about the world, or stay where they are? */
    wanders?: boolean;
    /** Seated, if they are: their chair is a prop in the layout. */
    pose?: 'sit';
    /** Placeholders must not ship. */
    placeholder?: boolean;
    /** Brows down at the middle: the ones who are not pleased to see him. */
    frown?: boolean;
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
                ask: ['LEAN? LEAN?', 'LEAN. JUST LEAN.', 'I AM LEANING.'],
                caption: ['LEANED. EXCELLENT.', 'HE IS WARM. I AM LEANING.', 'STILL LEANING.'],
                line: [
                    'Oi. Oi. Look at him. He knows.',
                    'Arre, chalo. Sit. Sit.',
                    'Shabash. Now let me sit.',
                    'You are heavy, you know that?',
                ],
                pose: 'sit',
                crouch: true,
                duration: 2,
                effect: 'hearts',
                again: {
                    prompt: 'EXTRA LOVE',
                    caption: ['EXTRA LOVE. WORTH IT.', 'NOT MOVING. HE CAN CARRY ME.'],
                    line: ['Arre, bas, bas.', 'Alright. Enough now. Enough.'],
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
                ask: ['CUDDLE? CUDDLE?', 'CUDDLE. PLEASE.'],
                theyStart: ['Who is this? Who is this little man?', 'Arre, come here. Come.'],
                caption: ['CUDDLE. YES.', 'BEST PART OF THE DAY.'],
                line: [
                    'Come here. Come here. Yes. There.',
                    'Look at your face. Look at it.',
                    'My baby. My big baby.',
                ],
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
        name: 'Varun',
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
                ask: ['PLAY? PLAY? PLAY?', 'BALL. BALL. BALL.'],
                theyStart: ['Oi. Want to play?', 'Come here. Get this.'],
                caption: ['WRESTLE. YES.', 'HE STARTED IT.'],
                line: [
                    'Go on then. Bet you do not get it.',
                    'Ha. Again? Again.',
                    'Shabash. Now give it back.',
                    'Come on. Come on. Get it.',
                ],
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
                ask: ['CUDDLE? CUDDLE?', 'A LITTLE CUDDLE?'],
                theyStart: ['Come here. Come. Sit properly.', 'Arre, come. Come to me.'],
                caption: ['CUDDLE. GOOD.', 'SHE PUT THE THING DOWN.'],
                line: ['Look at him. Nothing on him.', 'Bas, bas. Sit.', 'Are you cold? You are cold.'],
                pose: 'sit',
                crouch: true,
                duration: 2.4,
                effect: 'hearts',
                again: {
                    prompt: 'EXTRA LOVE',
                    caption: ['EXTRA LOVE. OBVIOUSLY.', 'ONE MORE. SHE SAID ONE MORE.'],
                    line: ['That is enough now. Enough.', 'Haan, haan. Now go and run.'],
                    pose: 'sit',
                    duration: 2.4,
                    effect: 'hearts',
                },
            },
            {
                prompt: 'ASK FOR FOOD',
                ask: ['FOOD? FOOD?', 'I SMELL SOMETHING.'],
                theyStart: ['Sit. Sit properly.', 'Hungry? Come.'],
                caption: ['IT WAS FOOD.', 'FOOD. FOR ME.'],
                line: [
                    'Are you hungry? Eat. Eat.',
                    'Haan, finish it. All of it.',
                    'There. Now go and drink some water.',
                ],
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
        hours: [10, 17],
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
                ask: ['I AM HELPING.', 'WITH YOU. I AM WITH YOU.'],
                caption: ['STILL HELPING.', 'I AM HELPING.'],
                line: ['You again.', 'Under my feet all morning.', 'Out of the way. Arre.', 'Do you have nothing to do?'],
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
                theyStart: ['Here. Quick.', 'Oi. Come here.'],
                caption: ['FOR ME. SPECIFICALLY.', 'THAT WAS FOR ME.'],
                line: ['Eat. Do not tell anyone.', 'Quickly. Before someone sees.', 'Bas. That is all. Go.'],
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
            build: 'slim', hairStyle: 'bald', old: true, glasses: true, frown: true,
        },
        who: 'oscar',
        beats: [
            {
                prompt: 'SAY HI',
                ask: ['NANU. NANU. NANU.', 'NANU. I AM HERE.'],
                caption: ['NANU IS HERE. BEST DAY.', 'HE SAID MY NAME.'],
                line: [
                    'Arre. Move.',
                    'Move. I said move.',
                    'I am not getting up. You move.',
                    'Haan, haan. Sit there then.',
                ],
                pose: 'sit',
                duration: 2,
                effect: 'hearts',
            },
        ],
    },
    {
        // In the living room, in front of the television, with the remote. He
        // talks to the screen more than to the family, and Oscar is his footrest.
        id: 'dadu',
        name: 'Dadu',
        at: { x: 18.3, y: 19.6 },
        look: {
            shirt: '#7c6a4f', shirtDark: '#5f5140', skin: '#b98459', hair: '#c9c4bb',
            build: 'stocky', hairStyle: 'cap', old: true,
        },
        who: 'oscar',
        pose: 'sit',
        beats: [
            {
                prompt: 'SAY HI',
                ask: ['HI. HI.'],
                caption: ['HE HAS NOT LOOKED AWAY FROM THE TELLY ONCE.', 'I AM ON HIS FEET. HE HAS NOT NOTICED.'],
                line: [
                    'Arre, dekho. Dekho what they are doing now.',
                    'Sit, sit. You are blocking the screen.',
                    'Best seat in the house. Nobody knows it but me.',
                ],
                pose: 'sit',
                duration: 2,
            },
        ],
    },
];

/** Who calls him in when the six are found, and where they meet. */
export const CALLER_ID = 'human';
export const MEETING_SPOT = { x: 16.4, y: 10.6 };
