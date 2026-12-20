import React from 'react';
import { Detailed } from '@react-three/drei';
import { RigidBody, CylinderCollider } from '@react-three/rapier';
import * as THREE from 'three';
import type { TreeSpec } from '../../types/game';
import { getTreeBarkMaterial } from '../materials/hoiAnPbrMaterials';

interface HoiAnTreeProps {
  spec: TreeSpec;
}

const FOLIAGE_COLORS = ['#3A5C30', '#4A6E3B', '#587D44', '#2F4D27'];
const FLOWER_COLORS = ['#C8456A', '#DA6688', '#B33658', '#E07D9A'];

const sharedLeafGeo = new THREE.SphereGeometry(1, 10, 8);
const sharedFlowerGeo = new THREE.SphereGeometry(1, 8, 6);

const sharedFoliageMats = FOLIAGE_COLORS.map(
  (c) =>
    new THREE.MeshStandardMaterial({
      color: c,
      roughness: 0.9,
      metalness: 0.0,
      envMapIntensity: 0.28,
    }),
);

const sharedFlowerMats = FLOWER_COLORS.map(
  (c) =>
    new THREE.MeshStandardMaterial({
      color: c,
      roughness: 0.78,
      metalness: 0.0,
      envMapIntensity: 0.28,
    }),
);

const CANOPY_CLUSTERS: Array<{
  pos: [number, number, number];
  scale: [number, number, number];
  matIdx: number;
}> = [
  { pos: [0, 3.65, 0], scale: [1.55, 0.48, 1.45], matIdx: 0 },
  { pos: [-0.95, 3.3, 0.45], scale: [1.15, 0.44, 1.05], matIdx: 1 },
  { pos: [0.95, 3.38, -0.35], scale: [1.12, 0.46, 1.15], matIdx: 2 },
  { pos: [0.25, 4.1, 0.35], scale: [1.05, 0.42, 1.05], matIdx: 1 },
  { pos: [-0.35, 3.95, -0.5], scale: [1.08, 0.42, 1.04], matIdx: 3 },
  { pos: [0.05, 4.38, -0.05], scale: [0.78, 0.36, 0.78], matIdx: 2 },
];

const BLOSSOM_CLUSTERS: Array<{
  pos: [number, number, number];
  radius: number;
  matIdx: number;
}> = [
  { pos: [-0.95, 3.55, 0.88], radius: 0.34, matIdx: 0 },
  { pos: [0.85, 3.75, 0.65], radius: 0.32, matIdx: 1 },
  { pos: [0.15, 4.45, 0.35], radius: 0.35, matIdx: 2 },
  { pos: [-0.55, 4.1, -0.82], radius: 0.3, matIdx: 3 },
];

export const HoiAnTree: React.FC<HoiAnTreeProps> = React.memo(({ spec }) => {
  const { position, scale = 1, variant } = spec;
  const rotationY = (position[0] * 0.5 + position[2] * 0.3) % (Math.PI * 2);
  const barkMat = getTreeBarkMaterial();

  return (
    <RigidBody type="fixed" position={position} colliders={false}>
      <CylinderCollider args={[1.6 * scale, 0.26 * scale]} position={[0, 1.6 * scale, 0]} />

      <group scale={scale} rotation={[0, rotationY, 0]}>
        <Detailed distances={[0, 36]}>
          {/* Smooth organic canopy (zero castShadow on leaves to cut shadow draw calls) */}
          <group>
            <mesh position={[0, 0.18, 0]} material={barkMat} castShadow receiveShadow>
              <cylinderGeometry args={[0.24, 0.36, 0.38, 10]} />
            </mesh>
            <mesh position={[0, 1.05, 0]} rotation={[0.03, 0, -0.02]} material={barkMat} castShadow receiveShadow>
              <cylinderGeometry args={[0.16, 0.25, 1.65, 10]} />
            </mesh>
            <mesh position={[0.08, 2.25, 0.04]} rotation={[0.08, 0, -0.14]} material={barkMat}>
              <cylinderGeometry args={[0.1, 0.16, 1.25, 8]} />
            </mesh>
            <mesh position={[-0.45, 2.45, 0.2]} rotation={[0.22, 0, 0.56]} material={barkMat}>
              <cylinderGeometry args={[0.065, 0.12, 1.35, 8]} />
            </mesh>
            <mesh position={[0.48, 2.55, -0.18]} rotation={[-0.18, 0, -0.52]} material={barkMat}>
              <cylinderGeometry args={[0.06, 0.11, 1.3, 8]} />
            </mesh>

            {CANOPY_CLUSTERS.map((c, idx) => (
              <mesh
                key={`foliage-${idx}`}
                position={c.pos}
                scale={c.scale}
                geometry={sharedLeafGeo}
                material={sharedFoliageMats[c.matIdx]}
                receiveShadow
              />
            ))}

            {variant === 'bougainvillea' &&
              BLOSSOM_CLUSTERS.map((b, idx) => (
                <mesh
                  key={`blossom-${idx}`}
                  position={b.pos}
                  scale={b.radius}
                  geometry={sharedFlowerGeo}
                  material={sharedFlowerMats[b.matIdx]}
                />
              ))}
          </group>

          {/* Far LOD Tree */}
          <group>
            <mesh position={[0, 1.5, 0]} material={barkMat}>
              <cylinderGeometry args={[0.14, 0.28, 3.0, 6]} />
            </mesh>
            <mesh
              position={[0, 3.5, 0]}
              scale={[1.4, 1.05, 1.4]}
              geometry={sharedLeafGeo}
              material={sharedFoliageMats[0]}
            />
          </group>
        </Detailed>
      </group>
    </RigidBody>
  );
});
