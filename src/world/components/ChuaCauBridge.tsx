import React, { useEffect, useMemo, useRef } from 'react';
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
  color: '#73231A',
  roughness: 0.72,
  metalness: 0.04,
  envMapIntensity: 0.28,
});

const GOLD_TRIM_MAT = new THREE.MeshStandardMaterial({
  color: '#D4A13E',
  roughness: 0.42,
  metalness: 0.55,
});

const SIGN_ROYAL_BG_MAT = new THREE.MeshStandardMaterial({
  color: '#7A1F16',
  roughness: 0.62,
  envMapIntensity: 0.25,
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

let sharedBridgeTileGeo: THREE.CylinderGeometry | null = null;
function getBridgeTileGeo(): THREE.CylinderGeometry {
  if (!sharedBridgeTileGeo) {
    sharedBridgeTileGeo = new THREE.CylinderGeometry(0.11, 0.125, 0.44, 6, 1, false, 0, Math.PI);
    sharedBridgeTileGeo.rotateZ(Math.PI / 2);
  }
  return sharedBridgeTileGeo;
}

/**
 * Địa danh Chùa Cầu (Lai Viễn Kiều) bắc qua lạch nước nối Phố Cổ và Bờ Sông Hoài.
 * Tối ưu bằng InstancedMesh cho ngói âm dương & con tiện cầu, có biển hiệu đỏ son viền vàng.
 */
export const ChuaCauBridge: React.FC<ChuaCauBridgeProps> = React.memo(
  ({ position = [0, 0, -49.5] as [number, number, number] }) => {
    const stoneMat = getStonePlinthMaterial();
    const woodMat = getDarkWoodMaterial('dark');
    const warmWoodMat = getDarkWoodMaterial('warm');
    const roofMat = getYinYangRoofMaterial('#6E3526');
    const wallMat = getHoiAnWallMaterial('#D9A443');

    const tileRef = useRef<THREE.InstancedMesh>(null);
    const balusterRef = useRef<THREE.InstancedMesh>(null);
    const tileGeo = getBridgeTileGeo();

    const tileMatrices = useMemo(() => {
      const mats: THREE.Matrix4[] = [];
      const dummy = new THREE.Object3D();
      const zCols = 22;
      const rows = 5;
      for (const side of [-1, 1] as const) {
        for (let r = 0; r < rows; r++) {
          const t = (r + 0.5) / rows;
          const x = side * (t * 2.8);
          const y = 3.72 + 1.15 - t * 1.1;
          for (let c = 0; c < zCols; c++) {
            const z = -5.5 + (c * 11.0) / (zCols - 1);
            dummy.position.set(x, y, z);
            dummy.rotation.set(0, 0, -side * 0.44);
            dummy.updateMatrix();
            mats.push(dummy.matrix.clone());
          }
        }
      }
      return mats;
    }, []);

    useEffect(() => {
      if (tileRef.current) {
        tileMatrices.forEach((m, i) => tileRef.current!.setMatrixAt(i, m));
        tileRef.current.instanceMatrix.needsUpdate = true;
      }
      if (balusterRef.current) {
        const dummy = new THREE.Object3D();
        let idx = 0;
        for (const bz of BALUSTER_ZS) {
          for (const bx of [-2.16, 2.16]) {
            dummy.position.set(bx, 1.05, bz);
            dummy.rotation.set(0, 0, 0);
            dummy.updateMatrix();
            balusterRef.current.setMatrixAt(idx++, dummy.matrix);
          }
        }
        balusterRef.current.instanceMatrix.needsUpdate = true;
      }
    }, [tileMatrices]);

    return (
      <group name="chua-cau-bridge" position={position}>
        {/* Physics: Walkable Bridge Deck + Ramps + Side Guardrails */}
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[2.3, 0.25, 5.4]} position={[0, 0.3, 0]} />
          <CuboidCollider args={[2.3, 0.16, 1.4]} position={[0, 0.22, 6.2]} rotation={[0.24, 0, 0]} />
          <CuboidCollider args={[2.3, 0.16, 1.4]} position={[0, 0.22, -6.2]} rotation={[-0.24, 0, 0]} />
          <CuboidCollider args={[0.18, 1.2, 5.4]} position={[-2.18, 1.4, 0]} />
          <CuboidCollider args={[0.18, 1.2, 5.4]} position={[2.18, 1.4, 0]} />
        </RigidBody>

        {/* Stone Bridge Abutments & Piers */}
        {[-4.2, 0, 4.2].map((pz, idx) => (
          <mesh key={`pier-${idx}`} position={[0, -0.35, pz]} material={stoneMat} receiveShadow>
            <boxGeometry args={[4.9, 1.5, 1.6]} />
          </mesh>
        ))}

        {/* Stone Approach Ramps */}
        <mesh position={[0, 0.24, 6.2]} rotation={[0.24, 0, 0]} material={stoneMat} receiveShadow>
          <boxGeometry args={[4.6, 0.32, 2.7]} />
        </mesh>
        <mesh position={[0, 0.24, -6.2]} rotation={[-0.24, 0, 0]} material={stoneMat} receiveShadow>
          <boxGeometry args={[4.6, 0.32, 2.7]} />
        </mesh>

        {/* Main Timber Deck */}
        <mesh position={[0, 0.44, 0]} material={warmWoodMat} castShadow receiveShadow>
          <boxGeometry args={[4.6, 0.24, 10.8]} />
        </mesh>

        {/* Side Stone Parapets & Lacquered Red Handrails */}
        {[-2.2, 2.2].map((sx, idx) => (
          <group key={`side-${idx}`}>
            <mesh position={[sx, 0.65, 0]} material={stoneMat} castShadow>
              <boxGeometry args={[0.24, 0.32, 10.8]} />
            </mesh>
            <mesh position={[sx * 0.98, 1.38, 0]} material={LACQUER_RED_MAT} castShadow>
              <boxGeometry args={[0.14, 0.1, 10.4]} />
            </mesh>
          </group>
        ))}

        {/* Covered Bridge Timber Pillars with Stone Bases & Brackets */}
        {PILLAR_ZS.map((pz, zIdx) =>
          [-2.08, 2.08].map((px, xIdx) => (
            <group key={`col-${zIdx}-${xIdx}`} position={[px, 0.56, pz]}>
              <mesh position={[0, 0.12, 0]} material={stoneMat}>
                <cylinderGeometry args={[0.14, 0.17, 0.24, 8]} />
              </mesh>
              <mesh position={[0, 1.6, 0]} material={LACQUER_RED_MAT} castShadow>
                <cylinderGeometry args={[0.105, 0.12, 2.9, 10]} />
              </mesh>
              <mesh position={[px < 0 ? 0.16 : -0.16, 2.96, 0]} material={woodMat}>
                <boxGeometry args={[0.42, 0.16, 0.14]} />
              </mesh>
            </group>
          )),
        )}

        {/* Covered Bridge Curved Vietnamese Pagoda Roof (2-stage curved slope) */}
        <group position={[0, 3.72, 0]}>
          {/* Upper steeper slopes */}
          <mesh position={[-0.9, 0.85, 0]} rotation={[0, 0, 0.54]} material={roofMat} castShadow receiveShadow>
            <boxGeometry args={[2.1, 0.14, 11.8]} />
          </mesh>
          <mesh position={[0.9, 0.85, 0]} rotation={[0, 0, -0.54]} material={roofMat} castShadow receiveShadow>
            <boxGeometry args={[2.1, 0.14, 11.8]} />
          </mesh>
          {/* Lower sweeping curved eaves */}
          <mesh position={[-2.3, 0.2, 0]} rotation={[0, 0, 0.22]} material={roofMat} receiveShadow>
            <boxGeometry args={[1.4, 0.12, 12.1]} />
          </mesh>
          <mesh position={[2.3, 0.2, 0]} rotation={[0, 0, -0.22]} material={roofMat} receiveShadow>
            <boxGeometry args={[1.4, 0.12, 12.1]} />
          </mesh>
          <mesh position={[0, 1.38, 0]} material={roofMat} castShadow>
            <boxGeometry args={[0.32, 0.24, 12.0]} />
          </mesh>
          {[-5.65, 5.65].map((gz, idx) => (
            <mesh key={`gable-${idx}`} position={[0, 0.3, gz]} material={wallMat} castShadow>
              <boxGeometry args={[4.4, 0.7, 0.22]} />
            </mesh>
          ))}
        </group>

        {/* Side Sanctuary Pavilion (Miếu nhỏ bên hông Chùa Cầu) */}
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

        {/* Royal Red & Gold Signboard "LAI VIỄN KIỀU" */}
        <group position={[0, 3.55, 5.78]}>
          <mesh material={GOLD_TRIM_MAT}>
            <boxGeometry args={[2.56, 0.6, 0.08]} />
          </mesh>
          <mesh position={[0, 0, 0.04]} material={SIGN_ROYAL_BG_MAT}>
            <boxGeometry args={[2.38, 0.44, 0.04]} />
          </mesh>
          <Text
            position={[0, 0, 0.072]}
            fontSize={0.185}
            color="#FDE68A"
            anchorX="center"
            anchorY="middle"
            letterSpacing={0.09}
          >
            LAI VIỄN KIỀU
          </Text>
        </group>

        {/* Instanced Balusters, Roof Tiles & Lanterns under LOD */}
        <Detailed distances={[0, 48]}>
          <group>
            <instancedMesh
              ref={balusterRef}
              args={[undefined, undefined, BALUSTER_ZS.length * 2]}
              material={warmWoodMat}
            >
              <cylinderGeometry args={[0.03, 0.035, 0.62, 6]} />
            </instancedMesh>
            <instancedMesh
              ref={tileRef}
              args={[tileGeo, roofMat, tileMatrices.length]}
              receiveShadow
            />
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
