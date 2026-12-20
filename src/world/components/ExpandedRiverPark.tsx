import React from 'react';
import { Text } from '@react-three/drei';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import {
  getDarkWoodMaterial,
  getHoiAnWallMaterial,
  getSidewalkMaterial,
  getStonePlinthMaterial,
  getYinYangRoofMaterial,
} from '../materials/hoiAnPbrMaterials';
import { registerDynamicEmissive } from '../systems/dayNightCycle';

const RED_PILLAR_MAT = new THREE.MeshStandardMaterial({ color: '#7C2318', roughness: 0.68 });
const GOLD_TRIM_MAT = new THREE.MeshStandardMaterial({ color: '#D4A13E', roughness: 0.4, metalness: 0.5 });
const CANOPY_GOLD_MAT = new THREE.MeshStandardMaterial({ color: '#D97706', roughness: 0.8 });
const CANOPY_TEAL_MAT = new THREE.MeshStandardMaterial({ color: '#0F766E', roughness: 0.8 });
const CANOPY_ROSE_MAT = new THREE.MeshStandardMaterial({ color: '#BE123C', roughness: 0.8 });
const SIGN_BG_MAT = new THREE.MeshStandardMaterial({ color: '#2B1810', roughness: 0.7 });
const BOAT_HULL_MAT = new THREE.MeshStandardMaterial({ color: '#5C3317', roughness: 0.82 });
const BOAT_BOW_RED = new THREE.MeshStandardMaterial({ color: '#B91C1C', roughness: 0.7 });
const LANTERN_GLOW_MAT = new THREE.MeshStandardMaterial({
  color: '#FDE047',
  emissive: '#FF9E2C',
  emissiveIntensity: 1.0,
  roughness: 0.35,
});
registerDynamicEmissive(LANTERN_GLOW_MAT, 0.2, 1.45);

const STALL_LABELS = ['ĐÈN LỒNG HỘI AN', 'GỐM THANH HÀ', 'LỤA TƠ TẰM'];

/**
 * Mái ngói âm dương 2 tầng đặc trưng đình/chùa Hội An (không dùng hình nón đơn giản).
 */
function HoiAnTwoTierRoof({ width, depth, y }: { width: number; depth: number; y: number }) {
  const roofMat = getYinYangRoofMaterial('#6E3526');
  const wallMat = getHoiAnWallMaterial('#DDA94B');
  return (
    <group position={[0, y, 0]}>
      {/* Tầng mái dưới (4 mái vát) */}
      <mesh position={[0, 0.25, depth * 0.26]} rotation={[0.42, 0, 0]} material={roofMat}>
        <boxGeometry args={[width + 0.6, 0.14, depth * 0.56]} />
      </mesh>
      <mesh position={[0, 0.25, -depth * 0.26]} rotation={[-0.42, 0, 0]} material={roofMat}>
        <boxGeometry args={[width + 0.6, 0.14, depth * 0.56]} />
      </mesh>
      {/* Cổ diêm tường vàng */}
      <mesh position={[0, 0.65, 0]} material={wallMat}>
        <boxGeometry args={[width * 0.68, 0.45, depth * 0.58]} />
      </mesh>
      {/* Tầng mái trên + Bờ nóc cong */}
      <mesh position={[0, 1.02, depth * 0.16]} rotation={[0.46, 0, 0]} material={roofMat}>
        <boxGeometry args={[width * 0.78, 0.13, depth * 0.38]} />
      </mesh>
      <mesh position={[0, 1.02, -depth * 0.16]} rotation={[-0.46, 0, 0]} material={roofMat}>
        <boxGeometry args={[width * 0.78, 0.13, depth * 0.38]} />
      </mesh>
      <mesh position={[0, 1.24, 0]} material={GOLD_TRIM_MAT}>
        <boxGeometry args={[width * 0.8, 0.08, 0.12]} />
      </mesh>
    </group>
  );
}

/**
 * Thuyền gỗ Hội An mũi cong sơn đỏ có sào treo đèn lồng.
 */
function MooredHoiAnBoat({ x, z, rotY }: { x: number; z: number; rotY: number }) {
  const woodMat = getDarkWoodMaterial('warm');
  return (
    <group position={[x, -0.35, z]} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.12, 0]} material={BOAT_HULL_MAT}>
        <boxGeometry args={[1.15, 0.28, 3.8]} />
      </mesh>
      <mesh position={[0, 0.28, 1.95]} rotation={[-0.45, 0, 0]} material={BOAT_BOW_RED}>
        <boxGeometry args={[0.72, 0.22, 0.7]} />
      </mesh>
      <mesh position={[0, 0.28, -1.95]} rotation={[0.45, 0, 0]} material={BOAT_BOW_RED}>
        <boxGeometry args={[0.72, 0.22, 0.7]} />
      </mesh>
      <mesh position={[0, 0.28, 0.4]} material={woodMat}>
        <boxGeometry args={[1.05, 0.06, 0.28]} />
      </mesh>
      <mesh position={[0, 0.28, -0.6]} material={woodMat}>
        <boxGeometry args={[1.05, 0.06, 0.28]} />
      </mesh>
      {/* Sào tre treo đèn lồng mũi thuyền */}
      <mesh position={[0, 0.95, 1.9]} rotation={[0.25, 0, 0]} material={woodMat}>
        <cylinderGeometry args={[0.025, 0.03, 1.4, 6]} />
      </mesh>
      <mesh position={[0, 1.42, 2.08]} material={LANTERN_GLOW_MAT}>
        <sphereGeometry args={[0.15, 8, 8]} />
      </mesh>
    </group>
  );
}

/**
 * Khu mở rộng Hội An chân thực:
 * - Bờ Đông: Phố đi bộ Bạch Đằng & Chợ Đêm Đèn Lồng.
 * - Bờ Tây: Sân khấu Bài Chòi Hội An (mái ngói âm dương 2 tầng) & Kè đá sông Hoài.
 * - Giữa sông: Cầu gỗ & Đình Ngắm Trăng Sông Hoài + 4 thuyền gỗ mũi cong neo đậu.
 */
export const ExpandedRiverPark: React.FC = React.memo(() => {
  const stoneMat = getStonePlinthMaterial();
  const sidewalkMat = getSidewalkMaterial();
  const woodMat = getDarkWoodMaterial();
  const wallMat = getHoiAnWallMaterial('#DDA94B');

  return (
    <group>
      {/* 1. BỜ ĐÔNG: PHỐ CHỢ ĐÊM BẠCH ĐẰNG (x = +17 .. +36, z = -54 .. -62) */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[10, 0.2, 5.5]} position={[26.5, -0.1, -58]} />
        <mesh position={[26.5, 0.02, -58]} material={sidewalkMat} receiveShadow>
          <boxGeometry args={[20, 0.14, 11]} />
        </mesh>
      </RigidBody>

      {/* Kè đá vàng & Lan can gỗ dọc bờ sông Đông-Tây */}
      {[-26.5, 26.5].map((bx, i) => (
        <group key={`embank-${i}`} position={[bx, 0.1, -63.3]}>
          <mesh position={[0, 0.35, 0]} material={woodMat}>
            <boxGeometry args={[19.5, 0.08, 0.08]} />
          </mesh>
          {[-9, -4.5, 0, 4.5, 9].map((px, pi) => (
            <mesh key={pi} position={[px, 0.22, 0]} material={wallMat}>
              <boxGeometry args={[0.24, 0.48, 0.24]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* 3 Gian hàng Chợ Đêm có biển hiệu thư pháp vàng */}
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
          <mesh position={[0, 2.48, 0.72]} material={SIGN_BG_MAT}>
            <boxGeometry args={[2.3, 0.34, 0.06]} />
          </mesh>
          <Text
            position={[0, 2.48, 0.76]}
            fontSize={0.14}
            color="#FDE047"
            anchorX="center"
            anchorY="middle"
          >
            {STALL_LABELS[idx]}
          </Text>
          <mesh position={[-1.35, 2.38, 0.74]} material={LANTERN_GLOW_MAT}>
            <sphereGeometry args={[0.15, 8, 8]} />
          </mesh>
          <mesh position={[1.35, 2.38, 0.74]} material={LANTERN_GLOW_MAT}>
            <sphereGeometry args={[0.15, 8, 8]} />
          </mesh>
        </group>
      ))}

      {/* 2. BỜ TÂY: SÂN KHẤU BÀI CHÒI HỘI AN (mái ngói âm dương 2 tầng) */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[10, 0.2, 5.5]} position={[-26.5, -0.1, -58]} />
        <mesh position={[-26.5, 0.02, -58]} material={stoneMat} receiveShadow>
          <boxGeometry args={[20, 0.14, 11]} />
        </mesh>
      </RigidBody>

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
        <HoiAnTwoTierRoof width={6.4} depth={5.4} y={3.45} />
        <mesh position={[0, 3.12, 2.35]} material={SIGN_BG_MAT}>
          <boxGeometry args={[2.5, 0.4, 0.08]} />
        </mesh>
        <Text position={[0, 3.12, 2.41]} fontSize={0.18} color="#FDE047" anchorX="center" anchorY="middle">
          HÁT BÀI CHÒI
        </Text>
      </group>

      {/* 3. CẦU GỖ & ĐÌNH NGẮM TRĂNG SÔNG HOÀI (x = +14, z = -63 .. -78) */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[1.4, 0.15, 6.5]} position={[14, 0.05, -69]} />
        <mesh position={[14, 0.12, -69]} material={woodMat} receiveShadow>
          <boxGeometry args={[2.8, 0.16, 13]} />
        </mesh>
        <CuboidCollider args={[3.4, 0.18, 3.4]} position={[14, 0.08, -77.5]} />
        <mesh position={[14, 0.16, -77.5]} material={woodMat} receiveShadow>
          <boxGeometry args={[6.8, 0.22, 6.8]} />
        </mesh>
      </RigidBody>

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
        <HoiAnTwoTierRoof width={6.2} depth={6.2} y={2.95} />
        <mesh position={[0, 2.65, 0]} material={LANTERN_GLOW_MAT}>
          <sphereGeometry args={[0.28, 10, 10]} />
        </mesh>
      </group>

      {/* 4. THUYỀN GỖ HỘI AN MŨI CONG NEO ĐẬU BỜ SÔNG */}
      <MooredHoiAnBoat x={-22} z={-66.8} rotY={1.45} />
      <MooredHoiAnBoat x={-12} z={-67.2} rotY={1.58} />
      <MooredHoiAnBoat x={22} z={-66.8} rotY={-1.5} />
      <MooredHoiAnBoat x={30} z={-67.3} rotY={-1.62} />
    </group>
  );
});
