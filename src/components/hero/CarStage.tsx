'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { Component, type ReactNode, useEffect, useRef, useState } from 'react';
import { decideCarMode, readCarEnv } from '@/lib/car-mode';
import { safeStorage, shouldPlayLights } from '@/lib/lights';
import { LIGHTS_OUT_EVENT } from './StartLights';

// three + R3F en un chunk aparte, solo en el cliente
const CarScene = dynamic(() => import('./car3d/CarScene').then((m) => m.CarScene), { ssr: false });

/** Si el 3D falla al renderizar, no muestra nada: debajo queda la imagen. */
class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Escenario del auto: imagen estática siempre; el 3D se monta encima con la primera interacción si el equipo lo banca. */
export function CarStage({ alt }: { alt: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLElement | null>(null);
  const [launched, setLaunched] = useState(false);
  const [mount3d, setMount3d] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const launch = () => setLaunched(true);
    window.addEventListener(LIGHTS_OUT_EVENT, launch);
    return () => window.removeEventListener(LIGHTS_OUT_EVENT, launch);
  }, []);

  useEffect(() => {
    if (decideCarMode(readCarEnv()) !== '3d') return;
    hero.current = stage.current?.closest('section') ?? null;

    let idle: number | undefined;
    let timer: number | undefined;
    const start = () => setMount3d(true);
    const schedule = () => {
      if (typeof window.requestIdleCallback === 'function') idle = window.requestIdleCallback(start, { timeout: 3000 });
      else timer = window.setTimeout(start, 1500);
    };
    const afterLoad = () => {
      if (document.readyState === 'complete') schedule();
      else window.addEventListener('load', schedule, { once: true });
    };
    // El 3D solo suma el giro con el scroll, así que se carga con la primera interacción:
    // hasta entonces la imagen (una foto del mismo modelo) se ve igual y no bloquea la carga.
    const INTERACTIONS = ['scroll', 'wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
    const onInteract = () => {
      INTERACTIONS.forEach((type) => window.removeEventListener(type, onInteract));
      afterLoad();
    };
    const waitInteraction = () =>
      INTERACTIONS.forEach((type) => window.addEventListener(type, onInteract, { once: true, passive: true }));
    // Mientras corre el semáforo no se carga nada: no le roba el hilo principal a la largada.
    const lightsPlaying = shouldPlayLights({
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      storage: safeStorage(),
    });
    if (lightsPlaying) window.addEventListener(LIGHTS_OUT_EVENT, waitInteraction, { once: true });
    else waitInteraction();

    return () => {
      window.removeEventListener(LIGHTS_OUT_EVENT, waitInteraction);
      INTERACTIONS.forEach((type) => window.removeEventListener(type, onInteract));
      window.removeEventListener('load', schedule);
      if (idle !== undefined) window.cancelIdleCallback?.(idle);
      window.clearTimeout(timer);
    };
  }, []);

  const show3d = mount3d && !failed;
  // la imagen solo se esconde mientras el 3D esté montado y listo: un "listo" tardío tras una falla no la oculta
  const showingScene = show3d && ready;
  const fail = () => {
    setFailed(true);
    setReady(false);
  };

  return (
    <div ref={stage} className="relative">
      {/* pista en diagonal */}
      <div aria-hidden="true" className="absolute left-[-4%] right-[-20%] bottom-[8%] h-[38%] -skew-y-6 border-y border-asphalt-2 bg-carbon-2">
        <div className="absolute inset-x-0 top-1/2 h-px border-t border-dashed border-asphalt-2" />
      </div>
      <div
        className={`relative aspect-[16/10] transition-transform duration-700 ease-launch motion-reduce:transition-none ${
          launched ? 'translate-x-6 md:translate-x-10' : ''
        }`}
      >
        <Image
          src="/images/auto-3-negro.webp"
          alt={alt}
          width={1600}
          height={1000}
          loading="eager"
          sizes="(min-width: 1024px) 50vw, 100vw"
          className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-300 ${showingScene ? 'opacity-0' : 'opacity-100'}`}
        />
        {show3d && (
          <div aria-hidden="true" className={`absolute inset-0 transition-opacity duration-500 ${showingScene ? 'opacity-100' : 'opacity-0'}`}>
            <SceneBoundary onError={fail}>
              <CarScene trackRef={hero} onReady={() => setReady(true)} onLost={fail} />
            </SceneBoundary>
          </div>
        )}
      </div>
    </div>
  );
}
