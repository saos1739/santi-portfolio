'use client';

import { Canvas, useThree } from '@react-three/fiber';
import { type MotionValue, useScroll } from 'motion/react';
import { type RefObject, useEffect, useRef } from 'react';
import type { Group } from 'three';
import { TcCar } from './TcCar';

export type CarSceneProps = {
  /** El hero: mientras sale de pantalla, el auto gira de ¾ a lateral y avanza. */
  trackRef: RefObject<HTMLElement | null>;
  onReady?: () => void;
  onLost?: () => void;
};

const START_YAW = -0.62; // vista ¾ frontal
const ADVANCE = 2.4;

function Rig({ progress }: { progress: MotionValue<number> }) {
  const group = useRef<Group>(null);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const apply = (value: number) => {
      const g = group.current;
      if (!g) return;
      const t = Math.min(Math.max(value, 0), 1);
      g.rotation.y = START_YAW * (1 - t);
      g.position.x = ADVANCE * t;
      invalidate();
    };
    apply(progress.get());
    return progress.on('change', apply);
  }, [progress, invalidate]);

  return (
    <group ref={group}>
      <TcCar />
    </group>
  );
}

export function CarScene({ trackRef, onReady, onLost }: CarSceneProps) {
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start start', 'end start'] });

  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.75]}
      flat
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
      camera={{ fov: 26, position: [0, 1.45, 10.5], near: 0.1, far: 60 }}
      onCreated={({ gl, camera, invalidate }) => {
        camera.lookAt(0, 0.55, 0);
        invalidate();
        gl.domElement.addEventListener('webglcontextlost', (event) => {
          event.preventDefault();
          onLost?.();
        });
        requestAnimationFrame(() => requestAnimationFrame(() => onReady?.()));
      }}
    >
      <hemisphereLight args={['#f2eee6', '#2a2a2e', 1.5]} />
      <directionalLight position={[5, 3.6, 7.5]} color="#fff7ee" intensity={3.4} />
      {/* contraluz: dibuja el filo de la silueta contra el fondo oscuro */}
      <directionalLight position={[-5, 4.2, -7]} color="#ffd2a1" intensity={4.2} />
      {/* luz cenital: separa capó y techo negros del fondo */}
      <directionalLight position={[1, 8, 2]} color="#e8ecf4" intensity={1.6} />
      <directionalLight position={[-6, 1.4, 5]} color="#d9dde6" intensity={0.85} />
      <Rig progress={scrollYProgress} />
    </Canvas>
  );
}
