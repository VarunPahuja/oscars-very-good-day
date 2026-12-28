// The cast. Each character has a name, a place in the world, a look, and one
// thing Oscar can do with them that belongs to that character alone: the player
// stands near them, presses the action key, and the engine runs whatever is
// defined here.
//
// TO CHANGE THE CAST: edit this file only. The engine reads it and has no
// knowledge of any particular person.
//
// ---------------------------------------------------------------------------
// PLACEHOLDER: the single entry below is a placeholder so the character system
// can be built and tested before the real cast arrives. It is marked
// `placeholder: true`, the engine warns about it at startup, and it must not
// ship. Replace it with the real characters.
// ---------------------------------------------------------------------------

import type { Look, Pose } from '../art';

/** What happens when Oscar and this character do their thing. */
export type Beat =
    | 'pats'      // they crouch and fuss him
    | 'treat'     // they crouch, he sniffs out what is in the hand
    | 'photo'     // they crouch and take a photo: a flash
    | 'towel'     // they rub him down: he shakes
    | 'walk'      // they set off and he trots after
    | 'throw';    // they throw the ball for him

export interface Character {
    id: string;
    name: string;
    /** Where they stand, in tiles. */
    at: { x: number; y: number };
    look: Look;
    /** The prompt over Oscar when he is close enough. */
    prompt: string;
    /** What Oscar says when it happens. */
    caption: string;
    /** What they say, if anything. Shown over their head. */
    theirLine?: string;
    beat: Beat;
    /** What Oscar does during the beat. */
    pose: Pose;
    /** How long the beat lasts, in seconds. */
    duration: number;
    /** Can this character throw the ball back when Oscar brings it? */
    playsBall?: boolean;
    /** Placeholders must not ship. */
    placeholder?: boolean;
}

export const CAST: Character[] = [
    {
        id: 'placeholder',
        name: 'PLACEHOLDER',
        at: { x: 30, y: 27 },
        look: { shirt: '#8b8f96', shirtDark: '#767a82', skin: '#c98d67', hair: '#2a1f1c' },
        prompt: 'SAY HELLO',
        caption: 'HELLO, PERSON.',
        theirLine: 'HELLO, OSCAR.',
        beat: 'pats',
        pose: 'sit',
        duration: 1.8,
        playsBall: true,
        placeholder: true,
    },
];

/** Who calls him in when the six are found, and where they meet. */
export const CALLER_ID = 'placeholder';
export const MEETING_SPOT = { x: 10.5, y: 14.6 };
