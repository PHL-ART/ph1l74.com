'use client';

import { useEffect, useRef } from 'react';
import { createAuroraRenderer } from './renderer';
import type { AuroraState } from './presets';

export default function AuroraCanvas({ state }: { state: AuroraState }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<ReturnType<typeof createAuroraRenderer>>(undefined);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    try {
      engineRef.current = createAuroraRenderer(canvas);
    } catch (error) {
      console.warn('Aurora WebGL is unavailable', error);
    }

    return () => {
      engineRef.current?.dispose();
      engineRef.current = undefined;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setState(state);
  }, [state]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full invisible data-[rendered]:visible"
    />
  );
}
