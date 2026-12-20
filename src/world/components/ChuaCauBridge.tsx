import React from 'react';
import { Detailed, Text } from '@react-three/drei';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import {
  getDarkWoodMaterial,
  getHoiAnWallMaterial,
  getStonePlinthMaterial,
  getYinYangRoofMaterial,
} from '../materials/hoiAnPbrMaterials';
import { registerDynamicEmissive } from '../systems/dayNightCycle';

interface ChuaCauBridgeProps {
  position?: [number, number, number];
}

const LACQUER_RED_MAT = new THREE.MeshStandardMaterial({
  color: '#6E261E',
  roughness: 0.72,
  metalness: 0.04,
  envMapIntensity: 0.3,
});

const SIGN_BG_MAT = new THREE.MeshStandardMaterial({
  color: '#2A160E',
  roughness: 0.65,
});

const LANTERN_SILK_MAT = new THREE.MeshStandardMaterial({
  color: '#DC2626',
  emissive: '#F97316',
  emissiveIntensity: 0.85,
  roughness: 0.5,
});
registerDynamicEmissive(LANTERN_SILK_MAT, 0.2, 1.32);

const PILLAR_ZS = [-4.6, -2.3, 0, 2.3, 4.6];
const BALUSTER_ZS = [-4.2, -3.5, -2.8, -1.7, -1.0, -0.3, 0.3, 1.0, 1.7, 2.8, 3.5, 4.2];

/**
 * Địa danh Chùa Cầu (Lai Viễn Kiều) bắc qua lạch nước nối Phố Cổ và Bờ Sông Hoài.
 * Người chơi có thể đi bộ trực tiếp qua bên trong cầu nhờ hệ thống collider sàn & lan can.
 */
export const ChuaCauBridge: React.FC<ChuaCauBridgeProps> = React.memo(
  ({ position = [0, 0, -49.5] as [number, number, number] }) => {
    const stoneMat = getStonePlinthMaterial();
    const woodMat = getDarkWoodMaterial('dark');
    const warmWoodMat = getDarkWoodMaterial('warm');
    const roofMat = getYinYangRoofMaterial('#6E3526');
    const wallMat = getHoiAnWallMaterial('#D9A443');

    return (
      <group name="chua-cau-bridge" position={position}>
        {/* Physics: Walkable Bridge Deck + Ramps + Side Guardrails */}
        <RigidBody type="fixed" colliders={false}>
          {/* Main flat bridge deck at y = 0.55 */}
          <CuboidCollider args={[2.3, 0.25, 5.4]} position={[0, 0.3, 0]} />
          {/* South ramp (facing street z = +6.4) */}
          <CuboidCollider
            args={[2.3, 0.16, 1.4]}
            position={[0, 0.22, 6.2]}
            rotation={[0.24, 0, 0]}
          />
          {/* North ramp (facing river promenade z = -6.4) */}
          <CuboidCollider
            args={[2.3, 0.16, 1.4]}
            position={[0, 0.22, -6.2]}
            rotation={[-0.24, 0, 0]}
          />
          {/* Left & Right wooden guardrails */}
          <CuboidCollider args={[0.18, 1.2, 5.4]} position={[-2.18, 1.4, 0]} />
          <CuboidCollider args={[0.18, 1.2, 5.4]} position={[2.18, 1.4, 0]} />
        </RigidBody>

        {/* Stone Bridge Abutments & Arched Piers over the canal */}
        {[-4.2, 0, 4.2].map((pz, idx) => (
          <mesh key={`pier-${idx}`} position={[0, -0.35, pz]} material={stoneMat} receiveShadow>
            <boxGeometry args={[4.9, 1.5, 1.6]} />
          </mesh>
        ))}

        {/* Stone Approach Ramps */}
        <mesh
          position={[0, 0.24, 6.2]}
          rotation={[0.24, 0, 0]}
          material={stoneMat}
          receiveShadow
        >
          <boxGeometry args={[4.6, 0.32, 2.7]} />
        </mesh>
        <mesh
          position={[0, 0.24, -6.2]}
          rotation={[-0.24, 0, 0]}
          material={stoneMat}
          receiveShadow
        >
          <boxGeometry args={[4.6, 0.32, 2.7]} />
        </mesh>

        {/* Main Timber Deck */}
        <mesh position={[0, 0.44, 0]} material={warmWoodMat} castShadow receiveShadow>
          <boxGeometry args={[4.6, 0.24, 10.8]} />
        </mesh>

        {/* Side Stone Parapets */}
        {[-2.2, 2.2].map((sx, idx) => (
          <mesh key={`parapet-${idx}`} position={[sx, 0.65, 0]} material={stoneMat} castShadow>
            <boxGeometry args={[0.24, 0.32, 10.8]} />
          </mesh>
        ))}

        {/* Lacquered Red Wooden Handrails */}
        {[-2.16, 2.16].map((sx, idx) => (
          <mesh key={`rail-${idx}`} position={[sx, 1.38, 0]} material={LACQUER_RED_MAT} castShadow>
            <boxGeometry args={[0.14, 0.1, 10.4]} />
          </mesh>
        ))}

        {/* Covered Bridge Timber Pillars */}
        {PILLAR_ZS.map((pz, zIdx) =>
          [-2.08, 2.08].map((px, xIdx) => (
            <mesh
              key={`col-${zIdx}-${xIdx}`}
              position={[px, 2.05, pz]}
              material={LACQUER_RED_MAT}
              castShadow
            >
              <cylinderGeometry args={[0.11, 0.125, 3.1, 10]} />
            </mesh>
          )),
        )}

        {/* Covered Bridge Curved Eaves & Yin-Yang Tile Roof */}
        <group position={[0, 3.72, 0]}>
          {/* Left & Right Roof Slopes */}
          <mesh
            position={[-1.45, 0.55, 0]}
            rotation={[0, 0, 0.44]}
            material={roofMat}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[3.3, 0.14, 11.8]} />
          </mesh>
          <mesh
            position={[1.45, 0.55, 0]}
            rotation={[0, 0, -0.44]}
            material={roofMat}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[3.3, 0.14, 11.8]} />
          </mesh>
          {/* Ridge Beam */}
          <mesh position={[0, 1.24, 0]} material={roofMat} castShadow>
            <boxGeometry args={[0.32, 0.24, 12.0]} />
          </mesh>
          {/* End Gable Pediments */}
          {[-5.65, 5.65].map((gz, idx) => (
            <mesh key={`gable-${idx}`} position={[0, 0.3, gz]} material={wallMat} castShadow>
              <boxGeometry args={[4.4, 0.7, 0.22]} />
            </mesh>
          ))}
        </group>

        {/* Side Sanctuary Pavilion (Miếu nhỏ đặc trưng bên hông Chùa Cầu) */}
        <group position={[-3.35, 0.55, 0]}>
          <mesh position={[0, 1.5, 0]} material={wallMat} castShadow receiveShadow>
            <boxGeometry args={[2.3, 3.0, 3.4]} />
          </mesh>
          <mesh position={[0, 3.15, 0]} material={roofMat} castShadow>
            <coneGeometry args={[2.1, 1.15, 4]} />
          </mesh>
          <mesh position={[0, 3.9, 0]} material={roofMat}>
            <coneGeometry args={[1.35, 0.85, 4]} />
          </mesh>
        </group>

        {/* Signboard "LAI VIỄN KIỀU" facing the Old Quarter */}
        <group position={[0, 3.55, 5.76]}>
          <mesh material={woodMat}>
            <boxGeometry args={[2.45, 0.54, 0.1]} />
          </mesh>
          <mesh position={[0, 0, 0.055]} material={SIGN_BG_MAT}>
            <boxGeometry args={[2.26, 0.4, 0.02]} />
          </mesh>
          <Text
            position={[0, 0, 0.072]}
            fontSize={0.18}
            color="#F5C451"
            anchorX="center"
            anchorY="middle"
            letterSpacing={0.08}
          >
            LAI VIỄN KIỀU
          </Text>
        </group>

        {/* Fine Details under LOD (Balusters + Hanging Lanterns) */}
        <Detailed distances={[0, 48]}>
          <group>
            {BALUSTER_ZS.map((bz, idx) =>
              [-2.16, 2.16].map((bx, sIdx) => (
                <mesh
                  key={`bal-${idx}-${sIdx}`}
                  position={[bx, 1.05, bz]}
                  material={warmWoodMat}
                >
                  <cylinderGeometry args={[0.03, 0.035, 0.62, 6]} />
                </mesh>
              )),
            )}

            {[-3.4, 0, 3.4].map((lz, idx) => (
              <mesh key={`lan-${idx}`} position={[0, 3.25, lz]} material={LANTERN_SILK_MAT}>
                <sphereGeometry args={[0.16, 10, 8]} />
              </mesh>
            ))}
          </group>
          <group />
        </Detailed>
      </group>
    );
  },
);
