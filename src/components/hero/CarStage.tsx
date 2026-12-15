'use client';

import { useEffect, useState } from 'react';
import { CarSilhouette } from './CarSilhouette';
import { LIGHTS_OUT_EVENT } from './StartLights';

/** Escenario del auto. Cuando se apagan las luces, el auto "larga" (avanza un poco). */
export function CarStage({ alt }: { alt: string }) {
  const [launched, setLaunched] = useState(false);

  useEffect(() => {
    const launch = () => setLaunched(true);
    window.addEventListener(LIGHTS_OUT_EVENT, launch);
    return () => window.removeEventListener(LIGHTS_OUT_EVENT, launch);
  }, []);

  return (
    <div className="relative">
      {/* pista en diagonal */}
      <div aria-hidden="true" className="absolute inset-x-[-20%] bottom-[8%] h-[38%] -skew-y-6 border-y border-asphalt-2 bg-carbon-2">
        <div className="absolute inset-x-0 top-1/2 h-px border-t border-dashed border-asphalt-2" />
      </div>
      <figure
        role="img"
        aria-label={alt}
        className={`relative transition-transform duration-700 ease-launch motion-reduce:transition-none ${
          launched ? 'translate-x-6 md:translate-x-10' : ''
        }`}
      >
        <CarSilhouette className="h-auto w-full" />
      </figure>
    </div>
  );
}
