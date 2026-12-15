'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { markLightsSeen, shouldPlayLights } from '@/lib/lights';

/** Cada luz se enciende cada 250 ms; a los 1600 ms se apagan todas juntas (< 2 s). */
const STEP_MS = 250;
const OUT_MS = 1600;
const LAMPS = [1, 2, 3, 4, 5];

export const LIGHTS_OUT_EVENT = 'lights-out';

function safeStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function StartLights({ skipLabel }: { skipLabel: string }) {
  const [lit, setLit] = useState(0);
  const [running, setRunning] = useState(false);
  const timers = useRef<number[]>([]);
  const done = useRef(false);

  const finish = useCallback(() => {
    if (done.current) return;
    done.current = true;
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
    setRunning(false);
    setLit(0);
    markLightsSeen(safeStorage());
    window.dispatchEvent(new Event(LIGHTS_OUT_EVENT));
  }, []);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!shouldPlayLights({ reducedMotion, storage: safeStorage() })) {
      done.current = true;
      return;
    }

    const schedule = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
    schedule(0, () => setRunning(true));
    LAMPS.forEach((n) => schedule(STEP_MS * n, () => setLit(n)));
    schedule(OUT_MS, finish);

    // Cualquier tecla, clic, rueda o gesto también corta la secuencia.
    const events = ['keydown', 'pointerdown', 'wheel', 'touchmove'] as const;
    events.forEach((type) => window.addEventListener(type, finish, { once: true, passive: true }));
    return () => {
      timers.current.forEach(window.clearTimeout);
      timers.current = [];
      events.forEach((type) => window.removeEventListener(type, finish));
    };
  }, [finish]);

  return (
    <div className="flex h-12 items-center gap-4">
      <div
        data-lights
        data-state={running ? 'running' : 'off'}
        aria-hidden="true"
        className="flex gap-1.5 border border-asphalt bg-carbon-2 p-1.5"
      >
        {LAMPS.map((n) => {
          const on = running && n <= lit;
          return (
            <span key={n} data-on={on} className="flex flex-col gap-1 bg-carbon px-1.5 py-1">
              {[0, 1].map((bulb) => (
                <span
                  key={bulb}
                  className={`block size-3.5 rounded-full transition-[background-color,box-shadow] duration-75 ${
                    on ? 'bg-red shadow-[0_0_14px_2px_rgb(225_6_0/0.75)]' : 'bg-asphalt'
                  }`}
                />
              ))}
            </span>
          );
        })}
      </div>
      {running && (
        <button
          type="button"
          onClick={finish}
          className="h-10 border border-asphalt-2 px-3 font-mono text-sm text-grey hover:border-bone hover:text-bone"
        >
          {skipLabel}
        </button>
      )}
    </div>
  );
}
