import React from 'react';
import { Detailed } from '@react-three/drei';
import { RigidBody, CylinderCollider } from '@react-three/rapier';
import * as THREE from 'three';
import type { TreeSpec } from '../../types/game';
import { createLeafClusterMaterial, getTreeBarkMaterial } from '../materials/hoiAnPbrMaterials';

interface HoiAnTreeProps {
  spec: TreeSpec;
}

const sharedCardGeo = new THREE.PlaneGeometry(1.9, 1.45);

const CANOPY_CARDS: Array<{
  pos: [number, number, number];
  rotY: number;
  rotX: number;
  scale: number;
}> = [
  { pos: [0, 3.65, 0], rotY: 0, rotX: 0.15, scale: 1.28 },
  { pos: [0, 3.65, 0], rotY: Math.PI / 3, rotX: -0.1, scale: 1.25 },
  { pos: [0, 3.65, 0], rotY: (2 * Math.PI) / 3, rotX: 0.12, scale: 1.22 },
  { pos: [-0.85, 3.25, 0.4], rotY: 0.4, rotX: 0.2, scale: 1.0 },
  { pos: [-0.85, 3.25, 0.4], rotY: 1.9, rotX: -0.15, scale: 0.96 },
  { pos: [0.9, 3.35, -0.3], rotY: -0.5, rotX: 0.18, scale: 1.02 },
  { pos: [0.9, 3.35, -0.3], rotY: 1.1, rotX: -0.12, scale: 0.98 },
  { pos: [0.15, 4.15, 0.15], rotY: 0.8, rotX: 0.25, scale: 1.0 },
  { pos: [0.15, 4.15, 0.15], rotY: 2.3, rotX: -0.2, scale: 0.96 },
  { pos: [-0.45, 3.55, -0.7], rotY: 1.4, rotX: 0.18, scale: 0.92 },
  { pos: [0.55, 3.6, 0.72], rotY: 0.2, rotX: -0.18, scale: 0.92 },
];

const FLOWER_CARDS: Array<{
  pos: [number, number, number];
  rotY: number;
  scale: number;
}> = [
  { pos: [-0.75, 3.55, 0.65], rotY: 0.3, scale: 0.88 },
  { pos: [0.75, 3.68, 0.52], rotY: 1.2, scale: 0.85 },
  { pos: [0.1, 4.28, 0.2], rotY: 2.1, scale: 0.92 },
  { pos: [-0.35, 3.9, -0.65], rotY: 0.9, scale: 0.85 },
  { pos: [0.55, 3.25, -0.55], rotY: 1.7, scale: 0.8 },
  { pos: [-0.95, 3.1, -0.15], rotY: 2.6, scale: 0.82 },
];

export const HoiAnTree: React.FC<HoiAnTreeProps> = React.memo(({ spec }) => {
  const { position, scale = 1, variant } = spec;
  const rotationY = (position[0] * 0.5 + position[2] * 0.3) % (Math.PI * 2);
  const barkMat = getTreeBarkMaterial();
  const leafMat = createLeafClusterMaterial(false);
  const flowerMat = createLeafClusterMaterial(true);

  return (
    <RigidBody type="fixed" position={position} colliders={false}>
      <CylinderCollider args={[1.6 * scale, 0.26 * scale]} position={[0, 1.6 * scale, 0]} />

      <group scale={scale} rotation={[0, rotationY, 0]}>
        <Detailed distances={[0, 38]}>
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

            {/* Organic alpha-cutout leaf cluster cards */}
            {CANOPY_CARDS.map((c, idx) => (
              <mesh
                key={`leaf-card-${idx}`}
                position={c.pos}
                rotation={[c.rotX, c.rotY, 0]}
                scale={c.scale}
                geometry={sharedCardGeo}
                material={leafMat}
              />
            ))}

            {variant === 'bougainvillea' &&
              FLOWER_CARDS.map((f, idx) => (
                <mesh
                  key={`flower-card-${idx}`}
                  position={f.pos}
                  rotation={[0.15, f.rotY, 0]}
                  scale={f.scale}
                  geometry={sharedCardGeo}
                  material={flowerMat}
                />
              ))}
          </group>

          <group>
            <mesh position={[0, 1.5, 0]} material={barkMat}>
              <cylinderGeometry args={[0.14, 0.28, 3.0, 6]} />
            </mesh>
            <mesh position={[0, 3.5, 0]} geometry={sharedCardGeo} material={leafMat} />
          </group>
        </Detailed>
      </group>
    </RigidBody>
  );
});
