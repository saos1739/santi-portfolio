'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { LIGHTS_OUT_EVENT } from './StartLights';

/** El auto del hero: el render, que avanza un poco cuando se apaga el semáforo. */
export function CarStage({ alt }: { alt: string }) {
  const [launched, setLaunched] = useState(false);

  useEffect(() => {
    const launch = () => setLaunched(true);
    window.addEventListener(LIGHTS_OUT_EVENT, launch);
    return () => window.removeEventListener(LIGHTS_OUT_EVENT, launch);
  }, []);

  return (
    <div
      data-car
      data-launched={launched}
      className={`relative transition-transform duration-700 ease-launch motion-reduce:transition-none ${
        launched ? 'translate-x-4 md:translate-x-8' : ''
      }`}
    >
      <Image
        src="/images/auto-3-gemini-v2.webp"
        alt={alt}
        width={1920}
        height={800}
        priority
        sizes="(min-width: 1024px) 55vw, 100vw"
        // el render ya trae los bordes fundidos al negro de la página (#0B0B0C)
        className="h-auto w-full"
      />
    </div>
  );
}
