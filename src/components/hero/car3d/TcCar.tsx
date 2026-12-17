'use client';

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { createKerbTexture, createRoofTexture, createShadowTexture, createSideTexture, SIDE_DECAL } from './livery';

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

    // negro brillante; un poco de emisivo en rojo y hueso para que no caigan a bordó y gris sin HDRI
    const paint = new THREE.MeshStandardMaterial({ color: '#141416', roughness: 0.3, metalness: 0.25, flatShading: true });
    const red = new THREE.MeshStandardMaterial({ color: '#e10600', roughness: 0.36, metalness: 0.08, emissive: '#4a0300', emissiveIntensity: 0.38, flatShading: true });
    const carbon = new THREE.MeshStandardMaterial({ color: '#0b0b0c', roughness: 0.6, metalness: 0.1, flatShading: true });
    const metal = new THREE.MeshStandardMaterial({ color: '#6a6a70', roughness: 0.35, metalness: 0.7, flatShading: true });
    const glassMat = new THREE.MeshStandardMaterial({ color: '#1e1f24', roughness: 0.08, metalness: 0.5, flatShading: true });
    const tire = new THREE.MeshStandardMaterial({ color: '#1a1a1d', roughness: 0.8, flatShading: true });
    const bone = new THREE.MeshStandardMaterial({ color: '#f2eee6', roughness: 0.6, emissive: '#f2eee6', emissiveIntensity: 0.25 });
    const profile = bodyShape().getPoints(10).map((v) => [v.x, v.y] as const);
    const decal = (map: THREE.Texture) => {
      const material = new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.34, metalness: 0.1, emissive: '#ffffff', emissiveIntensity: 0.16, polygonOffset: true, polygonOffsetFactor: -2 });
      material.emissiveMap = map;
      return material;
    };
    const sideRight = decal(createSideTexture(profile));
    const sideLeft = decal(createSideTexture(profile, true));
    const roof = decal(createRoofTexture());
    const halo = new THREE.MeshBasicMaterial({ map: createShadowTexture('rgba(42,42,46,0.38)'), transparent: true, depthWrite: false });
    const kerb = new THREE.MeshStandardMaterial({ map: createKerbTexture(3), roughness: 0.55, emissive: '#ffffff', emissiveIntensity: 0.12 });
    kerb.emissiveMap = kerb.map;
    const shadow = new THREE.MeshBasicMaterial({ map: createShadowTexture(), transparent: true, depthWrite: false });

    return { body, glass, paint, red, carbon, metal, glassMat, tire, bone, sideRight, sideLeft, roof, kerb, shadow, halo };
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

  const { body, glass, paint, red, carbon, metal, glassMat, tire, bone, sideRight, sideLeft, roof, kerb, shadow, halo } = parts;

  const decalWidth = SIDE_DECAL.x1 - SIDE_DECAL.x0;
  const decalHeight = SIDE_DECAL.y1 - SIDE_DECAL.y0;
  const decalCenter: [number, number] = [(SIDE_DECAL.x0 + SIDE_DECAL.x1) / 2, (SIDE_DECAL.y0 + SIDE_DECAL.y1) / 2];

  return (
    <group>
      {/* carrocería negra brillante con la livery roja pintada en los laterales y el techo */}
      <mesh geometry={body} material={paint} />
      {[1, -1].map((side) => (
        <mesh
          key={side}
          position={[decalCenter[0], decalCenter[1], side * (SIDE + 0.003)]}
          rotation={[0, side === 1 ? 0 : Math.PI, 0]}
          material={side === 1 ? sideRight : sideLeft}
        >
          <planeGeometry args={[decalWidth, decalHeight]} />
        </mesh>
      ))}
      <mesh position={[-0.12, 1.352, 0]} rotation={[-Math.PI / 2, 0, 0.022]} material={roof}>
        <planeGeometry args={[1.0, SIDE * 2 - 0.2]} />
      </mesh>
      {/* toma de aire del capó, negro mate */}
      <mesh position={[1.62, 0.86, 0]} rotation={[0, 0, -0.14]} material={carbon}>
        <boxGeometry args={[0.7, 0.08, 0.62]} />
      </mesh>
      {glass.map((geometry, i) => (
        <mesh key={i} geometry={geometry} material={glassMat} />
      ))}

      {/* ruedas: cubierta y llanta negras, aro rojo fino */}
      {WHEELS.flatMap(([x, y]) =>
        [1, -1].map((side) => (
          <group key={`${x}${side}`} position={[x, y, side * 0.76]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh material={tire}>
              <cylinderGeometry args={[0.36, 0.36, 0.3, 12]} />
            </mesh>
            <mesh material={carbon}>
              <cylinderGeometry args={[0.23, 0.23, 0.32, 10]} />
            </mesh>
          </group>
        )),
      )}
      {WHEELS.flatMap(([x, y]) =>
        [1, -1].map((side) => (
          <mesh key={`r${x}${side}`} position={[x, y, side * 0.922]} rotation={[0, side === 1 ? 0 : Math.PI, 0]} material={red}>
            <ringGeometry args={[0.22, 0.245, 14]} />
          </mesh>
        )),
      )}

      {/* alerón alto: perfil negro con filete rojo, soportes metálicos, placas con piano */}
      <mesh position={[-2.16, 1.42, 0]} rotation={[0, 0, -0.07]} material={carbon}>
        <boxGeometry args={[0.5, 0.05, SIDE * 2 + 0.02]} />
      </mesh>
      <mesh position={[-2.41, 1.437, 0]} rotation={[0, 0, -0.07]} material={red}>
        <boxGeometry args={[0.03, 0.055, SIDE * 2 + 0.03]} />
      </mesh>
      {[1, -1].map((side) => (
        <group key={side}>
          <mesh position={[-2.0, 1.1, side * 0.5]} rotation={[0, 0, 0.35]} material={metal}>
            <boxGeometry args={[0.07, 0.62, 0.05]} />
          </mesh>
          <mesh position={[-2.16, 1.36, side * (SIDE + 0.02)]} material={carbon}>
            <boxGeometry args={[0.56, 0.26, 0.025]} />
          </mesh>
          <mesh position={[-2.16, 1.36, side * (SIDE + 0.034)]} rotation={[0, side === 1 ? 0 : Math.PI, 0]} material={kerb}>
            <planeGeometry args={[0.5, 0.07]} />
          </mesh>
        </group>
      ))}

      {/* splitter, difusor y faros (frente genérico) */}
      <mesh position={[2.36, 0.21, 0]} material={carbon}>
        <boxGeometry args={[0.42, 0.04, SIDE * 2 + 0.04]} />
      </mesh>
      <mesh position={[-2.36, 0.24, 0]} material={carbon}>
        <boxGeometry args={[0.24, 0.06, SIDE * 2 - 0.1]} />
      </mesh>
      {[1, -1].map((side) => (
        <mesh key={side} position={[2.43, 0.56, side * 0.55]} rotation={[0, 0, -0.6]} material={bone}>
          <boxGeometry args={[0.04, 0.1, 0.46]} />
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
