import { useMemo } from 'react';
import { RigidBody, CylinderCollider } from '@react-three/rapier';
import * as THREE from 'three';
import type { TreeSpec } from '../../types/game';
import { getTreeBarkMaterial } from '../materials/hoiAnPbrMaterials';

interface HoiAnTreeProps {
  spec: TreeSpec;
}

const FOLIAGE_COLORS = ['#3A5930', '#4A6E3B', '#587D44', '#2F4A26'];
const FLOWER_COLORS = ['#C8456A', '#DA6688', '#B33658', '#E07D9A'];

export function HoiAnTree({ spec }: HoiAnTreeProps) {
  const { position, scale = 1, variant } = spec;
  const rotationY = (position[0] * 0.5 + position[2] * 0.3) % (Math.PI * 2);
  const barkMat = useMemo(() => getTreeBarkMaterial(), []);

  const foliageMats = useMemo(
    () =>
      FOLIAGE_COLORS.map(
        (c) =>
          new THREE.MeshStandardMaterial({
            color: c,
            roughness: 0.88,
            metalness: 0.02,
          }),
      ),
    [],
  );

  const flowerMats = useMemo(
    () =>
      FLOWER_COLORS.map(
        (c) =>
          new THREE.MeshStandardMaterial({
            color: c,
            roughness: 0.72,
            metalness: 0.02,
          }),
      ),
    [],
  );

  const canopyClusters: Array<{
    pos: [number, number, number];
    radius: number;
    matIdx: number;
    scaleVec: [number, number, number];
  }> = useMemo(
    () => [
      { pos: [0, 3.6, 0], radius: 1.05, matIdx: 0, scaleVec: [1.15, 0.85, 1.1] },
      { pos: [-0.85, 3.25, 0.45], radius: 0.85, matIdx: 1, scaleVec: [1.1, 0.82, 1.0] },
      { pos: [0.92, 3.35, -0.35], radius: 0.88, matIdx: 2, scaleVec: [1.05, 0.85, 1.12] },
      { pos: [0.35, 3.9, 0.72], radius: 0.78, matIdx: 1, scaleVec: [1.0, 0.88, 1.0] },
      { pos: [-0.45, 3.85, -0.78], radius: 0.8, matIdx: 3, scaleVec: [1.08, 0.8, 1.05] },
      { pos: [0.05, 4.25, -0.08], radius: 0.74, matIdx: 2, scaleVec: [1.1, 0.78, 1.1] },
      { pos: [-1.15, 2.85, -0.25], radius: 0.65, matIdx: 0, scaleVec: [1.05, 0.8, 1.0] },
      { pos: [1.1, 2.95, 0.52], radius: 0.62, matIdx: 3, scaleVec: [1.0, 0.82, 1.08] },
    ],
    [],
  );

  const blossomClusters: Array<{
    pos: [number, number, number];
    radius: number;
    matIdx: number;
  }> = useMemo(
    () => [
      { pos: [-0.95, 3.55, 0.88], radius: 0.34, matIdx: 0 },
      { pos: [0.85, 3.75, 0.65], radius: 0.32, matIdx: 1 },
      { pos: [0.15, 4.45, 0.35], radius: 0.36, matIdx: 2 },
      { pos: [-0.55, 4.1, -0.82], radius: 0.3, matIdx: 3 },
      { pos: [1.22, 3.15, -0.25], radius: 0.33, matIdx: 0 },
      { pos: [-1.2, 3.05, 0.15], radius: 0.28, matIdx: 1 },
      { pos: [0.42, 3.38, -0.92], radius: 0.3, matIdx: 2 },
    ],
    [],
  );

  return (
    <RigidBody type="fixed" position={position} colliders={false}>
      <CylinderCollider args={[1.6 * scale, 0.26 * scale]} position={[0, 1.6 * scale, 0]} />

      <group scale={scale} rotation={[0, rotationY, 0]}>
        {/* Root flare */}
        <mesh position={[0, 0.18, 0]} material={barkMat} castShadow receiveShadow>
          <cylinderGeometry args={[0.24, 0.36, 0.38, 10]} />
        </mesh>

        {/* Main lower trunk */}
        <mesh position={[0, 1.05, 0]} rotation={[0.03, 0, -0.02]} material={barkMat} castShadow receiveShadow>
          <cylinderGeometry args={[0.16, 0.25, 1.65, 10]} />
        </mesh>

        {/* Upper trunk fork */}
        <mesh position={[0.08, 2.25, 0.04]} rotation={[0.08, 0, -0.14]} material={barkMat} castShadow>
          <cylinderGeometry args={[0.1, 0.16, 1.25, 8]} />
        </mesh>

        {/* Left primary branch */}
        <mesh position={[-0.45, 2.45, 0.2]} rotation={[0.22, 0, 0.56]} material={barkMat} castShadow>
          <cylinderGeometry args={[0.065, 0.12, 1.35, 8]} />
        </mesh>

        {/* Right primary branch */}
        <mesh position={[0.48, 2.55, -0.18]} rotation={[-0.18, 0, -0.52]} material={barkMat} castShadow>
          <cylinderGeometry args={[0.06, 0.11, 1.3, 8]} />
        </mesh>

        {/* Back secondary branch */}
        <mesh position={[-0.22, 2.85, -0.38]} rotation={[-0.45, 0, 0.22]} material={barkMat} castShadow>
          <cylinderGeometry args={[0.05, 0.09, 1.1, 7]} />
        </mesh>

        {/* Organic foliage clusters */}
        {canopyClusters.map((c, idx) => (
          <mesh
            key={`foliage-${idx}`}
            position={c.pos}
            scale={c.scaleVec}
            material={foliageMats[c.matIdx]}
            castShadow
            receiveShadow
          >
            <dodecahedronGeometry args={[c.radius, 1]} />
          </mesh>
        ))}

        {/* Bougainvillea blossoms */}
        {variant === 'bougainvillea' &&
          blossomClusters.map((b, idx) => (
            <mesh
              key={`blossom-${idx}`}
              position={b.pos}
              material={flowerMats[b.matIdx]}
              castShadow
            >
              <icosahedronGeometry args={[b.radius, 1]} />
            </mesh>
          ))}
      </group>
    </RigidBody>
  );
}
