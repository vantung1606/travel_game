import React, { useMemo } from 'react';
import { Detailed } from '@react-three/drei';
import { RigidBody, CylinderCollider } from '@react-three/rapier';
import * as THREE from 'three';
import type { TreeSpec } from '../../types/game';
import { createLeafClusterMaterial, getTreeBarkMaterial } from '../materials/hoiAnPbrMaterials';

interface HoiAnTreeProps {
  spec: TreeSpec;
}

// Organic curved trunk + 4 sweeping primary branches + 3 secondary twigs (shared across all trees)
const trunkGeo = new THREE.TubeGeometry(
  new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.05, 0),
    new THREE.Vector3(0.06, 0.85, 0.04),
    new THREE.Vector3(-0.04, 1.75, -0.03),
    new THREE.Vector3(0.02, 2.75, 0.02),
  ]),
  10,
  0.17,
  7,
  false,
);

const rootFlareGeo = new THREE.CylinderGeometry(0.18, 0.34, 0.48, 8);

const branchGeos = [
  new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.02, 1.85, 0),
      new THREE.Vector3(-0.42, 2.45, 0.24),
      new THREE.Vector3(-0.98, 3.15, 0.52),
    ]),
    7,
    0.085,
    6,
    false,
  ),
  new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.02, 2.0, 0),
      new THREE.Vector3(0.46, 2.6, -0.2),
      new THREE.Vector3(1.02, 3.28, -0.44),
    ]),
    7,
    0.085,
    6,
    false,
  ),
  new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 2.25, -0.02),
      new THREE.Vector3(-0.22, 2.85, -0.44),
      new THREE.Vector3(-0.52, 3.42, -0.88),
    ]),
    7,
    0.072,
    6,
    false,
  ),
  new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.02, 2.4, 0.02),
      new THREE.Vector3(0.28, 2.95, 0.42),
      new THREE.Vector3(0.62, 3.48, 0.84),
    ]),
    7,
    0.07,
    6,
    false,
  ),
  new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.02, 2.65, 0.02),
      new THREE.Vector3(0.08, 3.35, -0.06),
      new THREE.Vector3(-0.08, 3.98, 0.08),
    ]),
    6,
    0.06,
    5,
    false,
  ),
];

const sharedCardGeo = new THREE.PlaneGeometry(1.75, 1.55);
const innerCoreGeo = new THREE.IcosahedronGeometry(0.75, 1);
const lodCrownGeo = new THREE.DodecahedronGeometry(1.48, 1);

const innerCoreMat = new THREE.MeshStandardMaterial({
  color: '#23451C',
  roughness: 0.94,
  metalness: 0.0,
  envMapIntensity: 0.2,
});

const lodCrownMat = new THREE.MeshStandardMaterial({
  color: '#345E2A',
  roughness: 0.88,
  metalness: 0.0,
  envMapIntensity: 0.25,
});

// Small deep-interior shadow core tucked strictly inside leaf cards (never pokes outside silhouette)
const INNER_LOBES: Array<{ pos: [number, number, number]; scale: [number, number, number] }> = [
  { pos: [0, 3.75, 0], scale: [0.62, 0.48, 0.62] },
  { pos: [-0.65, 3.38, 0.32], scale: [0.42, 0.34, 0.42] },
  { pos: [0.68, 3.44, -0.28], scale: [0.44, 0.36, 0.44] },
];

// 18 crossed 3D leaf cards wrapping the canopy silhouette
const CANOPY_CARDS: Array<{
  pos: [number, number, number];
  rotY: number;
  rotX: number;
  rotZ: number;
  scale: number;
}> = [
  { pos: [0, 3.78, 0], rotY: 0, rotX: 0.18, rotZ: 0.06, scale: 1.32 },
  { pos: [0, 3.78, 0], rotY: Math.PI / 3, rotX: -0.14, rotZ: -0.05, scale: 1.28 },
  { pos: [0, 3.78, 0], rotY: (2 * Math.PI) / 3, rotX: 0.12, rotZ: 0.08, scale: 1.28 },
  { pos: [-0.95, 3.24, 0.48], rotY: 0.35, rotX: 0.24, rotZ: -0.12, scale: 1.08 },
  { pos: [-0.95, 3.24, 0.48], rotY: 1.85, rotX: -0.2, rotZ: 0.1, scale: 1.04 },
  { pos: [0.98, 3.32, -0.4], rotY: -0.45, rotX: 0.22, rotZ: 0.12, scale: 1.1 },
  { pos: [0.98, 3.32, -0.4], rotY: 1.15, rotX: -0.18, rotZ: -0.08, scale: 1.06 },
  { pos: [0.1, 4.35, 0.1], rotY: 0.75, rotX: 0.32, rotZ: 0.04, scale: 1.08 },
  { pos: [0.1, 4.35, 0.1], rotY: 2.35, rotX: -0.28, rotZ: -0.06, scale: 1.04 },
  { pos: [-0.48, 3.5, -0.85], rotY: 1.4, rotX: 0.22, rotZ: 0.14, scale: 1.0 },
  { pos: [-0.48, 3.5, -0.85], rotY: 2.95, rotX: -0.2, rotZ: -0.1, scale: 0.96 },
  { pos: [0.58, 3.55, 0.82], rotY: 0.25, rotX: -0.22, rotZ: 0.1, scale: 1.0 },
  { pos: [0.58, 3.55, 0.82], rotY: 1.8, rotX: 0.2, rotZ: -0.12, scale: 0.96 },
  { pos: [-0.72, 3.92, -0.28], rotY: 0.95, rotX: 0.34, rotZ: 0.15, scale: 0.98 },
  { pos: [0.74, 3.96, 0.34], rotY: -0.85, rotX: -0.32, rotZ: -0.14, scale: 0.98 },
  { pos: [0, 3.12, 0.92], rotY: 0.1, rotX: 0.42, rotZ: 0, scale: 0.95 },
  { pos: [0, 3.15, -0.92], rotY: 3.1, rotX: 0.4, rotZ: 0, scale: 0.95 },
  { pos: [0.05, 4.55, -0.05], rotY: 1.55, rotX: 1.15, rotZ: 0, scale: 1.02 },
];

// 14 cascading bougainvillea blossom clusters draping the crown & outer edges
const FLOWER_CARDS: Array<{
  pos: [number, number, number];
  rotY: number;
  rotX: number;
  scale: number;
}> = [
  { pos: [-1.05, 3.12, 0.6], rotY: 0.4, rotX: 0.25, scale: 0.96 },
  { pos: [-1.05, 3.12, 0.6], rotY: 1.95, rotX: -0.2, scale: 0.92 },
  { pos: [1.08, 3.22, -0.45], rotY: -0.5, rotX: 0.22, scale: 0.98 },
  { pos: [1.08, 3.22, -0.45], rotY: 1.1, rotX: -0.18, scale: 0.94 },
  { pos: [-0.55, 3.45, -0.92], rotY: 1.35, rotX: 0.24, scale: 0.92 },
  { pos: [0.68, 3.48, 0.9], rotY: 0.25, rotX: -0.22, scale: 0.92 },
  { pos: [0.15, 4.38, 0.2], rotY: 0.85, rotX: 0.34, scale: 0.96 },
  { pos: [-0.25, 4.22, -0.35], rotY: 2.2, rotX: -0.28, scale: 0.92 },
  { pos: [0.08, 2.95, 0.98], rotY: 0.15, rotX: 0.35, scale: 0.86 },
  { pos: [-0.82, 2.86, 0.22], rotY: 0.9, rotX: 0.32, scale: 0.84 },
  { pos: [0.85, 2.92, -0.15], rotY: -0.9, rotX: 0.3, scale: 0.84 },
  { pos: [0.05, 3.85, -0.82], rotY: 2.8, rotX: 0.25, scale: 0.88 },
  { pos: [-0.62, 3.98, 0.55], rotY: 0.65, rotX: -0.24, scale: 0.9 },
  { pos: [0.66, 4.02, -0.58], rotY: -0.75, rotX: 0.26, scale: 0.9 },
];

export const HoiAnTree: React.FC<HoiAnTreeProps> = React.memo(({ spec }) => {
  const { position, scale, variant } = spec;
  const barkMat = useMemo(() => getTreeBarkMaterial(), []);
  const leafMat = useMemo(() => createLeafClusterMaterial(false), []);
  const flowerMat = useMemo(() => createLeafClusterMaterial(true), []);

  const rotOffset = useMemo(() => ((position[0] * 1.7 + position[2] * 0.9) % (Math.PI * 2)), [position]);

  return (
    <RigidBody type="fixed" position={position} colliders={false}>
      <CylinderCollider args={[1.6 * scale, 0.26 * scale]} position={[0, 1.6 * scale, 0]} />
      <group scale={scale} rotation={[0, rotOffset, 0]}>
        <Detailed distances={[0, 38]}>
          {/* High-detail organic tree */}
          <group>
            <mesh geometry={rootFlareGeo} material={barkMat} position={[0, 0.24, 0]} castShadow receiveShadow />
            <mesh geometry={trunkGeo} material={barkMat} castShadow receiveShadow />
            {branchGeos.map((geo, idx) => (
              <mesh key={`br-${idx}`} geometry={geo} material={barkMat} castShadow />
            ))}

            {/* Soft deep-green inner foliage core */}
            {INNER_LOBES.map((lobe, idx) => (
              <mesh
                key={`core-${idx}`}
                geometry={innerCoreGeo}
                material={innerCoreMat}
                position={lobe.pos}
                scale={lobe.scale}
              />
            ))}

            {/* Dense 3D crossed leaf cards */}
            {CANOPY_CARDS.map((c, idx) => (
              <mesh
                key={`leaf-${idx}`}
                geometry={sharedCardGeo}
                material={leafMat}
                position={c.pos}
                rotation={[c.rotX, c.rotY, c.rotZ]}
                scale={c.scale}
                castShadow
                receiveShadow
              />
            ))}

            {/* Cascading bougainvillea flower clusters */}
            {variant === 'bougainvillea' &&
              FLOWER_CARDS.map((f, idx) => (
                <mesh
                  key={`fl-${idx}`}
                  geometry={sharedCardGeo}
                  material={flowerMat}
                  position={f.pos}
                  rotation={[f.rotX, f.rotY, 0]}
                  scale={f.scale}
                  receiveShadow
                />
              ))}
          </group>

          {/* Distant LOD */}
          <group>
            <mesh geometry={trunkGeo} material={barkMat} />
            <mesh geometry={lodCrownGeo} material={lodCrownMat} position={[0, 3.65, 0]} scale={[1.15, 0.88, 1.15]} />
          </group>
        </Detailed>
      </group>
    </RigidBody>
  );
});
