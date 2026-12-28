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
            fact="six little things to find"
            intro="A small world with a garden, a house, a field and a pond. You are Oscar. Wander about, sniff what takes your fancy, dig where it smells interesting, and nap when you feel like it. Nothing to lose, nowhere to be."
        />
        <Group label="Play" heading>
            <div className="oscar-stage" ref={hostRef}>
                <canvas ref={canvasRef} aria-label="Oscar's Very Good Day, a small game" />
            </div>
            <Caption>Arrow keys or WASD to wander, space to do the thing. On a phone, the left thumb walks and the paw button does the thing.</Caption>
        </Group>
        <Closing>Six things are buried out there. The counter in the corner keeps score of the good ones.</Closing>
    </FileCard>;
}
