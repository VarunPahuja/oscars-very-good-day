// The six things he digs up. Order here is the order of the HUD slots.

export interface Find {
    id: string;
    /** Shown in the prompt and used as the icon name. */
    label: string;
    /** What he says when it comes out of the ground. */
    caption: string;
}

export const FINDS: Find[] = [
    { id: 'sock', label: 'sock', caption: 'A SOCK. MINE NOW.' },
    { id: 'bone', label: 'bone', caption: 'BONE. EXCELLENT.' },
    { id: 'stick', label: 'stick', caption: 'THE BEST STICK.' },
    { id: 'pinecone', label: 'pinecone', caption: 'A PINE CONE. CRUNCHY.' },
    { id: 'toast', label: 'toast', caption: 'TOAST. DON\'T ASK.' },
    { id: 'ball', label: 'ball', caption: 'THE OLD BALL. FOUND IT.' },
];

export const ITEM_IDS: string[] = FINDS.map((f) => f.id);

export const CAPTIONS: Record<string, string> = FINDS.reduce<Record<string, string>>((acc, f) => {
    acc[f.id] = f.caption;
    return acc;
}, {});
