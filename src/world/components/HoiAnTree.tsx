import React, { useMemo } from 'react';
import { Detailed } from '@react-three/drei';
import { RigidBody, CylinderCollider } from '@react-three/rapier';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { TreeSpec } from '../../types/game';
import { createLeafClusterMaterial, getTreeBarkMaterial } from '../materials/hoiAnPbrMaterials';

interface HoiAnTreeProps {
  spec: TreeSpec;
}

function buildTransformedGeo(
  base: THREE.BufferGeometry,
  pos: [number, number, number],
  rot: [number, number, number] = [0, 0, 0],
  scale: [number, number, number] | number = 1,
): THREE.BufferGeometry {
  const g = base.index ? base.toNonIndexed() : base.clone();
  const s = typeof scale === 'number' ? [scale, scale, scale] : scale;
  const mat = new THREE.Matrix4().compose(
    new THREE.Vector3(pos[0], pos[1], pos[2]),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2])),
    new THREE.Vector3(s[0], s[1], s[2]),
  );
  g.applyMatrix4(mat);
  return g;
}

// 1) Merged Bark Geometry (root flare + curved trunk + 5 branches -> 1 Draw Call per tree)
const mergedBarkGeo = (() => {
  const rootFlare = new THREE.CylinderGeometry(0.18, 0.34, 0.48, 8);
  const trunk = new THREE.TubeGeometry(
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
  const branches = [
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

  const parts = [
    buildTransformedGeo(rootFlare, [0, 0.24, 0]),
    buildTransformedGeo(trunk, [0, 0, 0]),
    ...branches.map((b) => buildTransformedGeo(b, [0, 0, 0])),
  ];
  const merged = mergeGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  rootFlare.dispose();
  trunk.dispose();
  branches.forEach((b) => b.dispose());
  return merged;
})();

// 2) Merged Inner Foliage Core (3 lobes -> 1 Draw Call per tree)
const mergedCoreGeo = (() => {
  const base = new THREE.IcosahedronGeometry(0.75, 1);
  const lobes: Array<{ pos: [number, number, number]; scale: [number, number, number] }> = [
    { pos: [0, 3.75, 0], scale: [0.62, 0.48, 0.62] },
    { pos: [-0.65, 3.38, 0.32], scale: [0.42, 0.34, 0.42] },
    { pos: [0.68, 3.44, -0.28], scale: [0.44, 0.36, 0.44] },
  ];
  const parts = lobes.map((l) => buildTransformedGeo(base, l.pos, [0, 0, 0], l.scale));
  const merged = mergeGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  base.dispose();
  return merged;
})();

// 3) Merged Leaf Cards (18 crossed cards -> 1 Draw Call per tree)
const mergedLeafCardsGeo = (() => {
  const base = new THREE.PlaneGeometry(1.75, 1.55);
  const cards: Array<{
    pos: [number, number, number];
    rot: [number, number, number];
    scale: number;
  }> = [
    { pos: [0, 3.78, 0], rot: [0.18, 0, 0.06], scale: 1.32 },
    { pos: [0, 3.78, 0], rot: [-0.14, Math.PI / 3, -0.05], scale: 1.28 },
    { pos: [0, 3.78, 0], rot: [0.12, (2 * Math.PI) / 3, 0.08], scale: 1.28 },
    { pos: [-0.95, 3.24, 0.48], rot: [0.24, 0.35, -0.12], scale: 1.08 },
    { pos: [-0.95, 3.24, 0.48], rot: [-0.2, 1.85, 0.1], scale: 1.04 },
    { pos: [0.98, 3.32, -0.4], rot: [0.22, -0.45, 0.12], scale: 1.1 },
    { pos: [0.98, 3.32, -0.4], rot: [-0.18, 1.15, -0.08], scale: 1.06 },
    { pos: [0.1, 4.35, 0.1], rot: [0.32, 0.75, 0.04], scale: 1.08 },
    { pos: [0.1, 4.35, 0.1], rot: [-0.28, 2.35, -0.06], scale: 1.04 },
    { pos: [-0.48, 3.5, -0.85], rot: [0.22, 1.4, 0.14], scale: 1.0 },
    { pos: [-0.48, 3.5, -0.85], rot: [-0.2, 2.95, -0.1], scale: 0.96 },
    { pos: [0.58, 3.55, 0.82], rot: [-0.22, 0.25, 0.1], scale: 1.0 },
    { pos: [0.58, 3.55, 0.82], rot: [0.2, 1.8, -0.12], scale: 0.96 },
    { pos: [-0.72, 3.92, -0.28], rot: [0.34, 0.95, 0.15], scale: 0.98 },
    { pos: [0.74, 3.96, 0.34], rot: [-0.32, -0.85, -0.14], scale: 0.98 },
    { pos: [0, 3.12, 0.92], rot: [0.42, 0.1, 0], scale: 0.95 },
    { pos: [0, 3.15, -0.92], rot: [0.4, 3.1, 0], scale: 0.95 },
    { pos: [0.05, 4.55, -0.05], rot: [1.15, 1.55, 0], scale: 1.02 },
  ];
  const parts = cards.map((c) => buildTransformedGeo(base, c.pos, c.rot, c.scale));
  const merged = mergeGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  base.dispose();
  return merged;
})();

// 4) Merged Bougainvillea Flower Cards (14 clusters -> 1 Draw Call per tree)
const mergedFlowerCardsGeo = (() => {
  const base = new THREE.PlaneGeometry(1.75, 1.55);
  const cards: Array<{
    pos: [number, number, number];
    rot: [number, number, number];
    scale: number;
  }> = [
    { pos: [-1.05, 3.12, 0.6], rot: [0.25, 0.4, 0], scale: 0.96 },
    { pos: [-1.05, 3.12, 0.6], rot: [-0.2, 1.95, 0], scale: 0.92 },
    { pos: [1.08, 3.22, -0.45], rot: [0.22, -0.5, 0], scale: 0.98 },
    { pos: [1.08, 3.22, -0.45], rot: [-0.18, 1.1, 0], scale: 0.94 },
    { pos: [-0.55, 3.45, -0.92], rot: [0.24, 1.35, 0], scale: 0.92 },
    { pos: [0.68, 3.48, 0.9], rot: [-0.22, 0.25, 0], scale: 0.92 },
    { pos: [0.15, 4.38, 0.2], rot: [0.34, 0.85, 0], scale: 0.96 },
    { pos: [-0.25, 4.22, -0.35], rot: [-0.28, 2.2, 0], scale: 0.92 },
    { pos: [0.08, 2.95, 0.98], rot: [0.35, 0.15, 0], scale: 0.86 },
    { pos: [-0.82, 2.86, 0.22], rot: [0.32, 0.9, 0], scale: 0.84 },
    { pos: [0.85, 2.92, -0.15], rot: [0.3, -0.9, 0], scale: 0.84 },
    { pos: [0.05, 3.85, -0.82], rot: [0.25, 2.8, 0], scale: 0.88 },
    { pos: [-0.62, 3.98, 0.55], rot: [-0.24, 0.65, 0], scale: 0.9 },
    { pos: [0.66, 4.02, -0.58], rot: [0.26, -0.75, 0], scale: 0.9 },
  ];
  const parts = cards.map((c) => buildTransformedGeo(base, c.pos, c.rot, c.scale));
  const merged = mergeGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  base.dispose();
  return merged;
})();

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

export const HoiAnTree: React.FC<HoiAnTreeProps> = React.memo(({ spec }) => {
  const { position, scale, variant } = spec;
  const barkMat = useMemo(() => getTreeBarkMaterial(), []);
  const leafMat = useMemo(() => createLeafClusterMaterial(false), []);
  const flowerMat = useMemo(() => createLeafClusterMaterial(true), []);

  const rotOffset = useMemo(
    () => (position[0] * 1.7 + position[2] * 0.9) % (Math.PI * 2),
    [position],
  );

  return (
    <RigidBody type="fixed" position={position} colliders={false}>
      <CylinderCollider args={[1.6 * scale, 0.26 * scale]} position={[0, 1.6 * scale, 0]} />
      <group scale={scale} rotation={[0, rotOffset, 0]}>
        <Detailed distances={[0, 38]}>
          {/* Merged 4-Draw-Call Organic Tree */}
          <group>
            <mesh geometry={mergedBarkGeo} material={barkMat} castShadow receiveShadow />
            <mesh geometry={mergedCoreGeo} material={innerCoreMat} castShadow />
            <mesh geometry={mergedLeafCardsGeo} material={leafMat} receiveShadow />
            {variant === 'bougainvillea' && (
              <mesh geometry={mergedFlowerCardsGeo} material={flowerMat} receiveShadow />
            )}
          </group>

          {/* Distant LOD (2 Draw Calls) */}
          <group>
            <mesh geometry={mergedBarkGeo} material={barkMat} />
            <mesh
              geometry={lodCrownGeo}
              material={lodCrownMat}
              position={[0, 3.65, 0]}
              scale={[1.15, 0.88, 1.15]}
            />
          </group>
        </Detailed>
      </group>
    </RigidBody>
  );
});
