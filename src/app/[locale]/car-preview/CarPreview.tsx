'use client';

import { useRef } from 'react';
import { CarScene } from '@/components/hero/car3d/CarScene';

export function CarPreview() {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <>
      <style>{'html,body{background:transparent!important}'}</style>
      <div ref={ref} data-car-preview style={{ width: 1600, height: 1000 }}>
        <CarScene trackRef={ref} onReady={() => document.documentElement.setAttribute('data-car-ready', 'true')} />
      </div>
    </>
  );
}
