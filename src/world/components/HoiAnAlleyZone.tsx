import React from 'react';
import { Detailed, Text } from '@react-three/drei';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import {
  getCobbleStreetMaterial,
  getDarkWoodMaterial,
  getHoiAnWallMaterial,
  getStonePlinthMaterial,
  getTraditionalDoorMaterial,
  getWainscotStoneMaterial,
  getYinYangRoofMaterial,
} from '../materials/hoiAnPbrMaterials';
import { registerDynamicEmissive } from '../systems/dayNightCycle';

const CAFE_UMBRELLA_MAT = new THREE.MeshStandardMaterial({
  color: '#EAE0CC',
  roughness: 0.88,
  envMapIntensity: 0.25,
});

const ALLEY_LANTERN_MAT = new THREE.MeshStandardMaterial({
  color: '#F59E0B',
  emissive: '#FF9E2C',
  emissiveIntensity: 0.85,
  roughness: 0.5,
});
registerDynamicEmissive(ALLEY_LANTERN_MAT, 0.2, 1.3);

const SHOP_SIGN_BG = new THREE.MeshStandardMaterial({
  color: '#2A160E',
  roughness: 0.68,
});

function CafeTableSet({
  position,
  woodMat,
  warmWoodMat,
}: {
  position: [number, number, number];
  woodMat: THREE.MeshStandardMaterial;
  warmWoodMat: THREE.MeshStandardMaterial;
}) {
  return (
    <RigidBody type="fixed" position={position} colliders={false}>
      <CuboidCollider args={[0.45, 0.45, 0.45]} position={[0, 0.45, 0]} />
      <group>
        <mesh position={[0, 0.72, 0]} material={warmWoodMat} castShadow receiveShadow>
          <cylinderGeometry args={[0.42, 0.42, 0.06, 12]} />
        </mesh>
        <mesh position={[0, 0.36, 0]} material={woodMat} castShadow>
          <cylinderGeometry args={[0.06, 0.08, 0.7, 8]} />
        </mesh>
        {[-0.58, 0.58].map((sx, idx) => (
          <mesh key={idx} position={[sx, 0.24, 0]} material={warmWoodMat} castShadow>
            <boxGeometry args={[0.32, 0.44, 0.32]} />
          </mesh>
        ))}
        {/* Parasol Umbrella */}
        <mesh position={[0, 1.45, 0]} material={woodMat}>
          <cylinderGeometry args={[0.025, 0.025, 2.2, 6]} />
        </mesh>
        <mesh position={[0, 2.35, 0]} material={CAFE_UMBRELLA_MAT} castShadow>
          <coneGeometry args={[1.15, 0.45, 10]} />
        </mesh>
      </group>
    </RigidBody>
  );
}

/**
 * Khu vực mở rộng Giai đoạn 4:
 * 1. Hẻm nhỏ Hội An (z = -1.45, x = -6.8 .. -21) dẫn vào Quán Cà Phê Sân Vườn Cổ.
 * 2. Cặp quán Cà Phê Sông Hoài & Cửa hàng Đèn Lồng ven quảng trường Sông Hoài (x = ±16.5, z = -55.4).
 */
export const HoiAnAlleyZone: React.FC = React.memo(() => {
  const wallMat = getHoiAnWallMaterial('#CFA04A');
  const warmWallMat = getHoiAnWallMaterial('#E2B354');
  const roofMat = getYinYangRoofMaterial('#733B2B');
  const woodMat = getDarkWoodMaterial('dark');
  const warmWoodMat = getDarkWoodMaterial('warm');
  const doorMat = getTraditionalDoorMaterial();
  const stoneMat = getStonePlinthMaterial();
  const wainscotMat = getWainscotStoneMaterial();
  const cobbleMat = getCobbleStreetMaterial();

  return (
    <group name="hoi-an-alley-and-expansion">
      {/* ─── 1. HẺM NHỎ HỘI AN & SÂN CÀ PHÊ CỔ (z = -1.45, x = -6.8 -> -21) ─── */}
      <group position={[0, 0, -1.45]}>
        <RigidBody type="fixed" colliders={false}>
          {/* Alley & courtyard ground collider */}
          <CuboidCollider args={[9.5, 0.2, 5.5]} position={[-15, -0.2, 0]} />
          {/* Narrow alley side walls (x = -6.8..-13.5) sealing gaps to adjacent houses */}
          <CuboidCollider args={[3.5, 2.0, 0.25]} position={[-10.2, 2.0, 1.45]} />
          <CuboidCollider args={[3.5, 2.0, 0.25]} position={[-10.2, 2.0, -1.45]} />
          {/* Courtyard back & side walls */}
          <CuboidCollider args={[0.3, 2.0, 6]} position={[-23.5, 2.0, 0]} />
          <CuboidCollider args={[5.2, 2.0, 0.3]} position={[-18.5, 2.0, 4.8]} />
          <CuboidCollider args={[5.2, 2.0, 0.3]} position={[-18.5, 2.0, -4.8]} />
        </RigidBody>

        {/* Visual alley side walls with tiled coping */}
        {[-1.45, 1.45].map((az, idx) => (
          <group key={`alley-side-${idx}`} position={[-10.2, 0, az]}>
            <mesh position={[0, 1.6, 0]} material={wallMat} receiveShadow>
              <boxGeometry args={[7.0, 3.2, 0.32]} />
            </mesh>
            <mesh position={[0, 0.3, 0]} material={wainscotMat}>
              <boxGeometry args={[7.04, 0.56, 0.36]} />
            </mesh>
            <mesh position={[0, 3.26, 0]} material={roofMat}>
              <boxGeometry args={[7.1, 0.14, 0.52]} />
            </mesh>
          </group>
        ))}

        {/* Alleyway cobblestone floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-14.5, 0.02, 0]} material={cobbleMat} receiveShadow>
          <planeGeometry args={[17.5, 9.6]} />
        </mesh>

        {/* Alley archway entrance */}
        <group position={[-7.1, 0, 0]}>
          <mesh position={[0, 3.15, 0]} material={roofMat} castShadow>
            <boxGeometry args={[0.9, 0.28, 1.9]} />
          </mesh>
          <mesh position={[0.48, 2.75, 0]} material={SHOP_SIGN_BG}>
            <boxGeometry args={[0.06, 0.34, 1.35]} />
          </mesh>
          <Text
            position={[0.53, 2.75, 0]}
            rotation={[0, Math.PI / 2, 0]}
            fontSize={0.12}
            color="#F5C451"
            anchorX="center"
            anchorY="middle"
          >
            NGÕ CÀ PHÊ CỔ
          </Text>
        </group>

        {/* Courtyard back wall & garden cafe pavilion */}
        <mesh position={[-23.5, 1.6, 0]} material={wallMat} castShadow receiveShadow>
          <boxGeometry args={[0.36, 3.2, 9.8]} />
        </mesh>
        <mesh position={[-18.5, 1.6, 4.8]} material={wallMat} receiveShadow>
          <boxGeometry args={[10, 3.2, 0.36]} />
        </mesh>
        <mesh position={[-18.5, 1.6, -4.8]} material={wallMat} receiveShadow>
          <boxGeometry args={[10, 3.2, 0.36]} />
        </mesh>

        {/* Cafe Pavilion Counter */}
        <group position={[-21.2, 0, 0]}>
          <mesh position={[0, 1.65, 0]} material={warmWallMat} castShadow receiveShadow>
            <boxGeometry args={[3.2, 3.3, 4.6]} />
          </mesh>
          <mesh position={[0.4, 3.55, 0]} rotation={[0, 0, -0.35]} material={roofMat} castShadow>
            <boxGeometry args={[4.4, 0.14, 5.2]} />
          </mesh>
          <mesh position={[1.9, 0.52, 0]} material={warmWoodMat} castShadow>
            <boxGeometry args={[0.65, 1.04, 3.2]} />
          </mesh>
        </group>

        {/* Outdoor Cafe Table Sets */}
        <CafeTableSet position={[-16.2, 0, -2.0]} woodMat={woodMat} warmWoodMat={warmWoodMat} />
        <CafeTableSet position={[-16.2, 0, 2.0]} woodMat={woodMat} warmWoodMat={warmWoodMat} />

        {/* Hanging Alley Lanterns under LOD */}
        <Detailed distances={[0, 44]}>
          <group>
            {[-9.5, -13.0, -16.5].map((lx, idx) => (
              <mesh key={`alley-lan-${idx}`} position={[lx, 2.85, 0]} material={ALLEY_LANTERN_MAT}>
                <sphereGeometry args={[0.16, 10, 8]} />
              </mesh>
            ))}
          </group>
          <group />
        </Detailed>
      </group>

      {/* ─── 2. QUÁN CÀ PHÊ SÔNG HOÀI (Cánh Tây Quảng Trường: x = -17.5, z = -55.4) ─── */}
      <group position={[-17.5, 0, -55.4]}>
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[3.6, 2.2, 2.8]} position={[0, 2.2, 0]} />
        </RigidBody>
        <mesh position={[0, 0.12, 0]} material={stoneMat} receiveShadow>
          <boxGeometry args={[7.4, 0.24, 5.8]} />
        </mesh>
        <mesh position={[0, 1.85, 0.4]} material={warmWallMat} castShadow receiveShadow>
          <boxGeometry args={[7.0, 3.3, 4.6]} />
        </mesh>
        <mesh position={[0, 0.48, 0.4]} material={wainscotMat} receiveShadow>
          <boxGeometry args={[7.08, 0.54, 4.68]} />
        </mesh>
        <mesh position={[0, 1.5, -1.94]} material={doorMat}>
          <boxGeometry args={[2.6, 2.45, 0.08]} />
        </mesh>
        {[-2.8, 2.8].map((px, idx) => (
          <mesh key={`cafe-col-${idx}`} position={[px, 1.75, -2.35]} material={woodMat}>
            <cylinderGeometry args={[0.095, 0.11, 3.1, 10]} />
          </mesh>
        ))}
        <mesh position={[0, 3.85, 0]} rotation={[0.35, 0, 0]} material={roofMat} castShadow>
          <boxGeometry args={[7.6, 0.14, 6.2]} />
        </mesh>
        <mesh position={[0, 3.05, -2.0]} material={SHOP_SIGN_BG}>
          <boxGeometry args={[2.4, 0.44, 0.08]} />
        </mesh>
        <Text
          position={[0, 3.05, -2.06]}
          rotation={[0, Math.PI, 0]}
          fontSize={0.16}
          color="#F5C451"
          anchorX="center"
          anchorY="middle"
        >
          HOÀI RIVER CAFÉ
        </Text>
        <CafeTableSet position={[-1.8, 0.04, -4.1]} woodMat={woodMat} warmWoodMat={warmWoodMat} />
        <CafeTableSet position={[1.8, 0.04, -4.1]} woodMat={woodMat} warmWoodMat={warmWoodMat} />
      </group>

      {/* ─── 3. CỬA HÀNG LƯU NIỆM & ĐÈN LỒNG VEN SÔNG (Cánh Đông: x = +17.5, z = -55.4) ─── */}
      <group position={[17.5, 0, -55.4]}>
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[3.6, 2.2, 2.8]} position={[0, 2.2, 0]} />
        </RigidBody>
        <mesh position={[0, 0.12, 0]} material={stoneMat} receiveShadow>
          <boxGeometry args={[7.4, 0.24, 5.8]} />
        </mesh>
        <mesh position={[0, 1.85, 0.4]} material={wallMat} castShadow receiveShadow>
          <boxGeometry args={[7.0, 3.3, 4.6]} />
        </mesh>
        <mesh position={[0, 0.48, 0.4]} material={wainscotMat} receiveShadow>
          <boxGeometry args={[7.08, 0.54, 4.68]} />
        </mesh>
        <mesh position={[0, 1.5, -1.94]} material={doorMat}>
          <boxGeometry args={[2.6, 2.45, 0.08]} />
        </mesh>
        {[-2.8, 2.8].map((px, idx) => (
          <mesh key={`shop-col-${idx}`} position={[px, 1.75, -2.35]} material={woodMat}>
            <cylinderGeometry args={[0.095, 0.11, 3.1, 10]} />
          </mesh>
        ))}
        <mesh position={[0, 3.85, 0]} rotation={[0.35, 0, 0]} material={roofMat} castShadow>
          <boxGeometry args={[7.6, 0.14, 6.2]} />
        </mesh>
        <mesh position={[0, 3.05, -2.0]} material={SHOP_SIGN_BG}>
          <boxGeometry args={[2.5, 0.44, 0.08]} />
        </mesh>
        <Text
          position={[0, 3.05, -2.06]}
          rotation={[0, Math.PI, 0]}
          fontSize={0.15}
          color="#F5C451"
          anchorX="center"
          anchorY="middle"
        >
          QUÀ LƯU NIỆM
        </Text>
        {/* Display lanterns hanging along shop eave */}
        {[-2.2, -0.8, 0.8, 2.2].map((lx, idx) => (
          <mesh key={`shop-lan-${idx}`} position={[lx, 2.75, -2.1]} material={ALLEY_LANTERN_MAT}>
            <sphereGeometry args={[0.16, 10, 8]} />
          </mesh>
        ))}
      </group>
    </group>
  );
});

