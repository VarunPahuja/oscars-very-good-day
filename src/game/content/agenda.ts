/**
 * Oscar's own list.
 *
 * The household day runs on its own and he is present for it. This is the other
 * half: the things he wants to do for himself, which are his and nobody else's.
 *
 * It is deliberately empty. The list is his, so it comes from him and not from
 * the engine: nothing is invented here, and nothing is drawn until there is
 * something in it. Add an item and it appears on the map screen, in order, with
 * a tick when it is done.
 */
export type AgendaItem = {
    /** Stable id, used for the tick. */
    id: string;
    /** What he wants to do, in his words, short enough for one line. */
    label: string;
};

export const AGENDA: AgendaItem[] = [];
