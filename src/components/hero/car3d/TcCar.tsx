'use client';

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { createKerbTexture, createNumberTexture, createShadowTexture } from './livery';

const WIDTH = 1.7;
const BEVEL = 0.06;
const SIDE = WIDTH / 2 + BEVEL; // cara lateral de la carrocería
const WHEELS: [number, number][] = [
  [1.45, 0.36],
  [-1.35, 0.36],
];

/** Perfil lateral: trompa larga, techo bajo fastback, cola corta y pasos de rueda. */
function bodyShape() {
  const s = new THREE.Shape();
  s.moveTo(-2.36, 0.24);
  s.lineTo(-2.44, 0.52);
  s.lineTo(-2.32, 0.8);
  s.lineTo(-1.58, 0.86);
  s.lineTo(-0.58, 1.27);
  s.lineTo(0.34, 1.29);
  s.lineTo(1.06, 0.93);
  s.lineTo(2.22, 0.76);
  s.lineTo(2.44, 0.6);
  s.lineTo(2.48, 0.3);
  s.lineTo(2.4, 0.22);
  s.absarc(1.45, 0.36, 0.45, -0.32, Math.PI + 0.32, false);
  s.absarc(-1.35, 0.36, 0.45, -0.32, Math.PI + 0.32, false);
  s.closePath();
  return s;
}

function windowShape(points: [number, number][]) {
  const s = new THREE.Shape();
  s.moveTo(...points[0]);
  for (const point of points.slice(1)) s.lineTo(...point);
  s.closePath();
  return s;
}

export function TcCar() {
  const parts = useMemo(() => {
    const body = new THREE.ExtrudeGeometry(bodyShape(), {
      depth: WIDTH,
      bevelEnabled: true,
      bevelThickness: BEVEL,
      bevelSize: 0.05,
      bevelSegments: 1,
      curveSegments: 5,
    });
    body.translate(0, 0, -WIDTH / 2);

    const glassDepth = SIDE * 2 + 0.03;
    const glass = [
      windowShape([[-1.28, 0.95], [-0.6, 1.2], [-0.2, 1.21], [-0.2, 0.95]]),
      windowShape([[-0.08, 0.95], [-0.08, 1.21], [0.29, 1.22], [0.88, 0.96]]),
    ].map((shape) => new THREE.ExtrudeGeometry(shape, { depth: glassDepth, bevelEnabled: false }).translate(0, 0, -glassDepth / 2));

    // sin HDRI: un poco de emisivo evita que el rojo y el hueso caigan a bordó y gris
    const paint = new THREE.MeshStandardMaterial({ color: '#e10600', roughness: 0.36, metalness: 0.08, emissive: '#4a0300', emissiveIntensity: 0.38, flatShading: true });
    const carbon = new THREE.MeshStandardMaterial({ color: '#222227', roughness: 0.42, metalness: 0.15, flatShading: true });
    const glassMat = new THREE.MeshStandardMaterial({ color: '#16161a', roughness: 0.12, metalness: 0.35, flatShading: true });
    const tire = new THREE.MeshStandardMaterial({ color: '#1c1c20', roughness: 0.75, flatShading: true });
    const bone = new THREE.MeshStandardMaterial({ color: '#f2eee6', roughness: 0.6, emissive: '#f2eee6', emissiveIntensity: 0.25 });
    const number = new THREE.MeshStandardMaterial({ map: createNumberTexture(), roughness: 0.65, emissive: '#ffffff', emissiveMap: null, emissiveIntensity: 0 });
    number.emissiveMap = number.map;
    number.emissiveIntensity = 0.22;
    const halo = new THREE.MeshBasicMaterial({ map: createShadowTexture('rgba(42,42,46,0.38)'), transparent: true, depthWrite: false });
    const kerb = new THREE.MeshStandardMaterial({ map: createKerbTexture(10), roughness: 0.55 });
    const shadow = new THREE.MeshBasicMaterial({ map: createShadowTexture(), transparent: true, depthWrite: false });

    return { body, glass, paint, carbon, glassMat, tire, bone, number, kerb, shadow, halo };
  }, []);

  useEffect(
    () => () => {
      for (const value of Object.values(parts)) {
        for (const item of Array.isArray(value) ? value : [value]) {
          if ('map' in item && item.map) item.map.dispose();
          item.dispose();
        }
      }
    },
    [parts],
  );

  const { body, glass, paint, carbon, glassMat, tire, bone, number, kerb, shadow, halo } = parts;

  return (
    <group>
      {/* carrocería roja; negro en techo, zócalos, toma del capó y splitter */}
      <mesh geometry={body} material={paint} />
      <mesh position={[-0.12, 1.335, 0]} rotation={[0, 0, 0.022]} material={carbon}>
        <boxGeometry args={[0.92, 0.02, SIDE * 2 - 0.16]} />
      </mesh>
      {[1, -1].map((side) => (
        <mesh key={side} position={[0.05, 0.25, side * (SIDE - 0.02)]} material={carbon}>
          <boxGeometry args={[1.96, 0.1, 0.06]} />
        </mesh>
      ))}
      {/* toma de aire en el capó */}
      <mesh position={[1.62, 0.86, 0]} rotation={[0, 0, -0.14]} material={carbon}>
        <boxGeometry args={[0.7, 0.08, 0.62]} />
      </mesh>
      <mesh position={[1.96, 0.82, 0]} rotation={[0, 0, -0.14]} material={bone}>
        <boxGeometry args={[0.03, 0.08, 0.62]} />
      </mesh>
      {glass.map((geometry, i) => (
        <mesh key={i} geometry={geometry} material={glassMat} />
      ))}

      {/* el 3 en las dos puertas y en el techo */}
      {[1, -1].map((side) => (
        <mesh key={side} position={[0.12, 0.6, side * (SIDE + 0.004)]} rotation={[0, side === 1 ? 0 : Math.PI, 0]} material={number}>
          <planeGeometry args={[0.58, 0.58]} />
        </mesh>
      ))}
      <mesh position={[-0.12, 1.352, 0]} rotation={[-Math.PI / 2, 0.022, 0]} material={number}>
        <planeGeometry args={[0.5, 0.5]} />
      </mesh>

      {/* zócalos con tira de piano */}
      {[1, -1].map((side) => (
        <mesh key={side} position={[0.05, 0.3, side * (SIDE + 0.004)]} rotation={[0, side === 1 ? 0 : Math.PI, 0]} material={kerb}>
          <planeGeometry args={[1.86, 0.1]} />
        </mesh>
      ))}

      {/* ruedas: cubierta negra, llanta roja */}
      {WHEELS.flatMap(([x, y]) =>
        [1, -1].map((side) => (
          <group key={`${x}${side}`} position={[x, y, side * 0.76]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh material={tire}>
              <cylinderGeometry args={[0.36, 0.36, 0.3, 12]} />
            </mesh>
            <mesh material={paint}>
              <cylinderGeometry args={[0.2, 0.2, 0.32, 8]} />
            </mesh>
          </group>
        )),
      )}
      {/* aro claro en el flanco de las cubiertas: separa la goma del paso de rueda */}
      {WHEELS.flatMap(([x, y]) =>
        [1, -1].map((side) => (
          <mesh key={`r${x}${side}`} position={[x, y, side * 0.912]} rotation={[0, side === 1 ? 0 : Math.PI, 0]} material={bone}>
            <ringGeometry args={[0.27, 0.295, 12]} />
          </mesh>
        )),
      )}

      {/* alerón sobre soportes */}
      <mesh position={[-2.14, 1.17, 0]} rotation={[0, 0, -0.07]} material={carbon}>
        <boxGeometry args={[0.48, 0.05, SIDE * 2 + 0.02]} />
      </mesh>
      {[1, -1].map((side) => (
        <group key={side}>
          <mesh position={[-2.06, 1.0, side * 0.55]} material={carbon}>
            <boxGeometry args={[0.07, 0.3, 0.05]} />
          </mesh>
          <mesh position={[-2.14, 1.13, side * (SIDE + 0.02)]} material={paint}>
            <boxGeometry args={[0.52, 0.2, 0.03]} />
          </mesh>
        </group>
      ))}

      {/* splitter y faros */}
      <mesh position={[2.36, 0.21, 0]} material={carbon}>
        <boxGeometry args={[0.42, 0.04, SIDE * 2 + 0.04]} />
      </mesh>
      {[1, -1].map((side) => (
        <mesh key={side} position={[2.43, 0.56, side * 0.55]} rotation={[0, 0, -0.6]} material={bone}>
          <boxGeometry args={[0.04, 0.12, 0.46]} />
        </mesh>
      ))}

      <mesh position={[0.05, 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]} material={halo}>
        <planeGeometry args={[11, 5]} />
      </mesh>
      <mesh position={[0.05, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]} material={shadow}>
        <planeGeometry args={[6.4, 2.8]} />
      </mesh>
    </group>
  );
}
