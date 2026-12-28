import React, { useEffect, useRef } from 'react';
import { Caption, Closing, FileCard, Group, Header } from '@instinct/files';
import { mountOscar } from './game/engine';

export function App() {
    const hostRef = useRef<HTMLDivElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    useEffect(() => {
        const host = hostRef.current;
        const canvas = canvasRef.current;
        if (!host || !canvas) return;
        const handle = mountOscar(canvas, host);
        return () => handle.destroy();
    }, []);

    return <FileCard>
        <Header
            title="Oscar's Very Good Day"
            fact="six things, one pile, one lie down"
            intro="A small world with a house of six rooms, a garden, a field and a pond. You are Oscar. The job for the day is on the title screen: six things, one pile, then a lie down. Wander about, sniff what takes your fancy, dig where it smells interesting, flop onto every pillow you pass, and nap when you feel like it. Nothing to lose, nowhere to be."
        />
        <Group label="Play" heading>
            <div className="oscar-stage" ref={hostRef}>
                <canvas ref={canvasRef} aria-label="Oscar's Very Good Day, a small game" />
            </div>
            <Caption>Arrow keys or WASD to wander, space to do the thing, M for the map. On a phone, the left thumb walks, the paw button does the thing and the map is the button top right.</Caption>
        </Group>
        <Closing>Six things are buried out there. Dig them up, carry them to the pile on his bed, and the day ends when the pile is complete.</Closing>
    </FileCard>;
}
