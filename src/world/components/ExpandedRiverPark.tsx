import React from 'react';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import {
  getDarkWoodMaterial,
  getSidewalkMaterial,
  getStonePlinthMaterial,
} from '../materials/hoiAnPbrMaterials';
import { registerDynamicEmissive } from '../systems/dayNightCycle';

const RED_PILLAR_MAT = new THREE.MeshStandardMaterial({ color: '#991B1B', roughness: 0.65 });
const ROOF_TILE_MAT = new THREE.MeshStandardMaterial({ color: '#7C2D12', roughness: 0.78 });
const CANOPY_GOLD_MAT = new THREE.MeshStandardMaterial({ color: '#D97706', roughness: 0.8 });
const CANOPY_TEAL_MAT = new THREE.MeshStandardMaterial({ color: '#0F766E', roughness: 0.8 });
const CANOPY_ROSE_MAT = new THREE.MeshStandardMaterial({ color: '#BE123C', roughness: 0.8 });
const LANTERN_GLOW_MAT = new THREE.MeshStandardMaterial({
  color: '#FDE047',
  emissive: '#F59E0B',
  emissiveIntensity: 1.0,
  roughness: 0.35,
});
registerDynamicEmissive(LANTERN_GLOW_MAT, 0.2, 1.45);

/**
 * Khu mở rộng thế giới Hội An:
 * - Bờ Đông: Quảng trường Chợ Đêm ven sông & 3 gian hàng thủ công.
 * - Bờ Tây: Sân khấu Bài Chòi cổ truyền & Vườn Hoa Giấy.
 * - Giữa sông: Cầu gỗ & Đình Ngắm Trăng Sông Hoài (đi bộ/câu cá được).
 */
export const ExpandedRiverPark: React.FC = React.memo(() => {
  const stoneMat = getStonePlinthMaterial();
  const sidewalkMat = getSidewalkMaterial();
  const woodMat = getDarkWoodMaterial();

  return (
    <group>
      {/* 1. BỜ ĐÔNG: QUẢNG TRƯỜNG CHỢ ĐÊM (x = +17 .. +36, z = -54 .. -62) */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[10, 0.2, 5.5]} position={[26.5, -0.1, -58]} />
        <mesh position={[26.5, 0.02, -58]} material={sidewalkMat} receiveShadow>
          <boxGeometry args={[20, 0.14, 11]} />
        </mesh>
      </RigidBody>

      {/* 3 Night Market Stalls */}
      {[
        { x: 20.5, z: -55.2, mat: CANOPY_GOLD_MAT },
        { x: 26.5, z: -55.2, mat: CANOPY_TEAL_MAT },
        { x: 32.5, z: -55.2, mat: CANOPY_ROSE_MAT },
      ].map((st, idx) => (
        <group key={`market-stall-${idx}`} position={[st.x, 0.09, st.z]}>
          <mesh position={[0, 0.45, 0]} material={woodMat} receiveShadow>
            <boxGeometry args={[3.4, 0.9, 1.5]} />
          </mesh>
          {[
            [-1.55, 1.35, -0.65],
            [1.55, 1.35, -0.65],
            [-1.55, 1.35, 0.65],
            [1.55, 1.35, 0.65],
          ].map((p, pi) => (
            <mesh key={pi} position={p as [number, number, number]} material={woodMat}>
              <cylinderGeometry args={[0.06, 0.06, 2.7, 6]} />
            </mesh>
          ))}
          <mesh position={[0, 2.75, 0]} rotation={[0.12, 0, 0]} material={st.mat}>
            <boxGeometry args={[3.8, 0.12, 2.2]} />
          </mesh>
          <mesh position={[-1.1, 2.42, 0.72]} material={LANTERN_GLOW_MAT}>
            <sphereGeometry args={[0.16, 8, 8]} />
          </mesh>
          <mesh position={[1.1, 2.42, 0.72]} material={LANTERN_GLOW_MAT}>
            <sphereGeometry args={[0.16, 8, 8]} />
          </mesh>
        </group>
      ))}

      {/* 2. BỜ TÂY: SÂN KHẤU BÀI CHÒI & VƯỜN HOA GIẤY (x = -17 .. -36, z = -54 .. -62) */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[10, 0.2, 5.5]} position={[-26.5, -0.1, -58]} />
        <mesh position={[-26.5, 0.02, -58]} material={stoneMat} receiveShadow>
          <boxGeometry args={[20, 0.14, 11]} />
        </mesh>
      </RigidBody>

      {/* Bài Chòi Gazebo Stage */}
      <group position={[-26.5, 0.09, -57.5]}>
        <mesh position={[0, 0.22, 0]} material={woodMat} receiveShadow>
          <boxGeometry args={[6.4, 0.44, 5.2]} />
        </mesh>
        {[
          [-2.8, 1.85, -2.2],
          [2.8, 1.85, -2.2],
          [-2.8, 1.85, 2.2],
          [2.8, 1.85, 2.2],
        ].map((p, pi) => (
          <mesh key={pi} position={p as [number, number, number]} material={RED_PILLAR_MAT}>
            <cylinderGeometry args={[0.12, 0.14, 3.3, 8]} />
          </mesh>
        ))}
        <mesh position={[0, 3.85, 0]} rotation={[0, Math.PI / 4, 0]} material={ROOF_TILE_MAT}>
          <coneGeometry args={[5.2, 1.65, 4]} />
        </mesh>
        <mesh position={[0, 3.25, 2.3]} material={LANTERN_GLOW_MAT}>
          <sphereGeometry args={[0.24, 10, 10]} />
        </mesh>
      </group>

      {/* 3. CẦU GỖ & ĐÌNH NGẮM TRĂNG GIỮA SÔNG HOÀI (x = +14, z = -63 .. -76) */}
      <RigidBody type="fixed" colliders={false}>
        {/* Extended Wooden Pier */}
        <CuboidCollider args={[1.4, 0.15, 6.5]} position={[14, 0.05, -69]} />
        <mesh position={[14, 0.12, -69]} material={woodMat} receiveShadow>
          <boxGeometry args={[2.8, 0.16, 13]} />
        </mesh>
        {/* Moon-Viewing Pavilion Platform */}
        <CuboidCollider args={[3.4, 0.18, 3.4]} position={[14, 0.08, -77.5]} />
        <mesh position={[14, 0.16, -77.5]} material={woodMat} receiveShadow>
          <boxGeometry args={[6.8, 0.22, 6.8]} />
        </mesh>
      </RigidBody>

      {/* Pavilion Roof & Lanterns */}
      <group position={[14, 0.27, -77.5]}>
        {[
          [-2.8, 1.5, -2.8],
          [2.8, 1.5, -2.8],
          [-2.8, 1.5, 2.8],
          [2.8, 1.5, 2.8],
        ].map((p, pi) => (
          <mesh key={pi} position={p as [number, number, number]} material={RED_PILLAR_MAT}>
            <cylinderGeometry args={[0.11, 0.12, 3.0, 8]} />
          </mesh>
        ))}
        <mesh position={[0, 3.45, 0]} rotation={[0, Math.PI / 4, 0]} material={ROOF_TILE_MAT}>
          <coneGeometry args={[5.4, 1.7, 4]} />
        </mesh>
        <mesh position={[0, 2.65, 0]} material={LANTERN_GLOW_MAT}>
          <sphereGeometry args={[0.28, 10, 10]} />
        </mesh>
      </group>
    </group>
  );
});
