import React from 'react';
import { Text } from '@react-three/drei';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import {
  getDarkWoodMaterial,
  getHoiAnWallMaterial,
  getStonePlinthMaterial,
  getWainscotStoneMaterial,
  getYinYangRoofMaterial,
} from '../materials/hoiAnPbrMaterials';

import { registerDynamicEmissive } from '../systems/dayNightCycle';

const GATE_SIGN_MAT = new THREE.MeshStandardMaterial({
  color: '#2A160E',
  roughness: 0.68,
});

const PERIMETER_LANTERN_MAT = new THREE.MeshStandardMaterial({
  color: '#EF4444',
  emissive: '#FF7B29',
  emissiveIntensity: 0.9,
  roughness: 0.45,
});
registerDynamicEmissive(PERIMETER_LANTERN_MAT, 0.2, 1.3);

const TEAPOT_MAT = new THREE.MeshStandardMaterial({
  color: '#7C3AED',
  roughness: 0.35,
});

const GAP_WALL_SPOTS: Array<{ x: number; z: number; len: number; facing: 1 | -1 }> = [
  // Left street gaps (z = -1.45 stays open for Ngõ Cà Phê Cổ)
  { x: -5.45, z: 20.65, len: 2.4, facing: 1 },
  { x: -5.45, z: 10.4, len: 2.4, facing: 1 },
  { x: -5.45, z: -11.55, len: 2.4, facing: 1 },
  { x: -5.45, z: -22.35, len: 2.4, facing: 1 },
  // Right street gaps (all 5 sealed)
  { x: 5.45, z: 20.65, len: 2.4, facing: -1 },
  { x: 5.45, z: 10.4, len: 2.4, facing: -1 },
  { x: 5.45, z: -1.45, len: 2.4, facing: -1 },
  { x: 5.45, z: -11.55, len: 2.4, facing: -1 },
  { x: 5.45, z: -22.35, len: 2.4, facing: -1 },
];

/**
 * Hệ thống tường nối, cổng chào và tường bao khép kín toàn bộ khu Phố Cổ Hội An:
 * - Bịt kín 100% khe hở giữa các căn nhà bằng tường vôi vàng mái ngói + cổng gỗ trang trí
 * - Xây dựng Cổng Phố Cổ Hội An phía Bắc (z = +37.5) + tường rào 2 bên chặn rìa bản đồ
 * - Nối kín 2 bên từ cuối dãy phố (z = -31.8) tới Chùa Cầu & Quảng trường Sông Hoài (z = -47.2)
 * - Khép kín 2 đầu Đông/Tây bờ sông Hoài (x = ±22.0) để tránh đi xuyên ra ngoài bản đồ
 */
export const HoiAnPerimeterWalls: React.FC = React.memo(() => {
  const wallMat = getHoiAnWallMaterial('#D8A548');
  const warmWallMat = getHoiAnWallMaterial('#CFA04A');
  const roofMat = getYinYangRoofMaterial('#733B2B');
  const woodMat = getDarkWoodMaterial('dark');
  const warmWoodMat = getDarkWoodMaterial('warm');
  const stoneMat = getStonePlinthMaterial();
  const wainscotMat = getWainscotStoneMaterial();

  return (
    <group name="hoi-an-perimeter-walls">
      {/* ─── 1. TƯỜNG NỐI MÁI NGÓI GIỮA CÁC NHÀ CỔ ─── */}
      {GAP_WALL_SPOTS.map((sp, idx) => (
        <group key={`gap-wall-${idx}`} position={[sp.x, 0, sp.z]}>
          <RigidBody type="fixed" colliders={false}>
            <CuboidCollider args={[0.45, 2.1, sp.len / 2 + 0.15]} position={[0, 2.1, 0]} />
          </RigidBody>
          {/* Stone moss base */}
          <mesh position={[0, 0.3, 0]} material={wainscotMat} receiveShadow>
            <boxGeometry args={[0.48, 0.6, sp.len]} />
          </mesh>
          {/* Yellow plaster connector wall */}
          <mesh position={[0, 1.9, 0]} material={wallMat} castShadow receiveShadow>
            <boxGeometry args={[0.42, 3.0, sp.len]} />
          </mesh>
          {/* Decorative wooden side gate recess */}
          <mesh position={[sp.facing * 0.2, 1.35, 0]} material={woodMat}>
            <boxGeometry args={[0.08, 2.1, 1.15]} />
          </mesh>
          <mesh position={[sp.facing * 0.23, 1.32, 0]} material={warmWoodMat}>
            <boxGeometry args={[0.04, 1.9, 0.92]} />
          </mesh>
          {/* Sloped yin-yang tile wall coping */}
          <mesh
            position={[sp.facing * 0.08, 3.5, 0]}
            rotation={[0, 0, -sp.facing * 0.28]}
            material={roofMat}
            castShadow
          >
            <boxGeometry args={[0.85, 0.14, sp.len + 0.15]} />
          </mesh>
        </group>
      ))}

      {/* ─── 2. CỔNG CHÀO PHỐ CỔ HỘI AN PHÍA BẮC (z = +37.5) ─── */}
      <group position={[0, 0, 37.5]}>
        <RigidBody type="fixed" colliders={false}>
          {/* Solid boundary wall behind gate so player cannot walk off north edge */}
          <CuboidCollider args={[14.5, 2.5, 0.4]} position={[0, 2.5, 1.3]} />
          {/* Left & Right flanking walls */}
          <CuboidCollider args={[4.8, 2.1, 0.4]} position={[-9.0, 2.1, 0]} />
          <CuboidCollider args={[4.8, 2.1, 0.4]} position={[9.0, 2.1, 0]} />
        </RigidBody>

        {/* Left & Right Gate Pillars */}
        {[-4.35, 4.35].map((gx, idx) => (
          <group key={`gate-col-${idx}`} position={[gx, 0, 0]}>
            <mesh position={[0, 0.3, 0]} material={stoneMat} receiveShadow>
              <boxGeometry args={[0.72, 0.6, 0.72]} />
            </mesh>
            <mesh position={[0, 2.25, 0]} material={warmWallMat} castShadow receiveShadow>
              <boxGeometry args={[0.56, 3.6, 0.56]} />
            </mesh>
            <mesh position={[0, 4.2, 0]} material={roofMat} castShadow>
              <boxGeometry args={[1.05, 0.18, 1.05]} />
            </mesh>
          </group>
        ))}

        {/* Gate Crossbeam & Traditional Tiled Roof */}
        <mesh position={[0, 4.35, 0]} material={woodMat} castShadow>
          <boxGeometry args={[9.4, 0.36, 0.52]} />
        </mesh>
        <mesh position={[0, 4.95, 0.32]} rotation={[0.35, 0, 0]} material={roofMat} castShadow>
          <boxGeometry args={[10.2, 0.14, 1.45]} />
        </mesh>
        <mesh position={[0, 4.95, -0.32]} rotation={[-0.35, 0, 0]} material={roofMat} castShadow>
          <boxGeometry args={[10.2, 0.14, 1.45]} />
        </mesh>
        <mesh position={[0, 5.26, 0]} material={roofMat}>
          <boxGeometry args={[10.35, 0.22, 0.22]} />
        </mesh>

        {/* Signboard facing into the street (-Z) */}
        <mesh position={[0, 4.08, -0.3]} material={GATE_SIGN_MAT}>
          <boxGeometry args={[3.4, 0.58, 0.1]} />
        </mesh>
        <Text
          position={[0, 4.08, -0.37]}
          rotation={[0, Math.PI, 0]}
          fontSize={0.24}
          color="#F5C451"
          anchorX="center"
          anchorY="middle"
          letterSpacing={0.08}
        >
          PHỐ CỔ HỘI AN
        </Text>

        {/* Warm Lanterns hanging on the North Gate */}
        {[-3.2, -1.6, 1.6, 3.2].map((lx, idx) => (
          <mesh key={`gate-lan-${idx}`} position={[lx, 3.85, -0.25]} material={PERIMETER_LANTERN_MAT}>
            <sphereGeometry args={[0.17, 10, 8]} />
          </mesh>
        ))}

        {/* Flanking Yellow Walls Sealing Left & Right North Ends */}
        {[-9.0, 9.0].map((wx, idx) => (
          <group key={`north-wing-${idx}`} position={[wx, 0, 0]}>
            <mesh position={[0, 0.3, 0]} material={wainscotMat} receiveShadow>
              <boxGeometry args={[8.8, 0.6, 0.52]} />
            </mesh>
            <mesh position={[0, 1.9, 0]} material={wallMat} castShadow receiveShadow>
              <boxGeometry args={[8.8, 3.0, 0.44]} />
            </mesh>
            <mesh position={[0, 3.55, 0]} rotation={[0.25, 0, 0]} material={roofMat} castShadow>
              <boxGeometry args={[9.0, 0.14, 0.9]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ─── 3. DÃY TƯỜNG & GIAN PHỐ NỐI ĐẾN CHÙA CẦU (z = -31.8 .. -47.2) ─── */}
      {[-1, 1].map((side) => {
        const wallX = side * 5.65;
        return (
          <group key={`south-connector-${side}`}>
            <RigidBody type="fixed" colliders={false}>
              {/* Along-street wall sealing z = -31.8..-47.2 */}
              <CuboidCollider args={[0.45, 2.2, 7.9]} position={[wallX, 2.2, -39.5]} />
              {/* Perpendicular wing wall connecting to Hoài River Café / Souvenir Shop */}
              <CuboidCollider args={[4.4, 2.2, 0.4]} position={[side * 9.8, 2.2, -47.2]} />
            </RigidBody>

            {/* Long yellow weathered wall with tiled roof & decorative windows */}
            <group position={[wallX, 0, -39.5]}>
              <mesh position={[0, 0.3, 0]} material={wainscotMat} receiveShadow>
                <boxGeometry args={[0.52, 0.6, 15.6]} />
              </mesh>
              <mesh position={[0, 1.95, 0]} material={wallMat} castShadow receiveShadow>
                <boxGeometry args={[0.44, 3.1, 15.6]} />
              </mesh>
              <mesh
                position={[-side * 0.12, 3.62, 0]}
                rotation={[0, 0, side * 0.3]}
                material={roofMat}
                castShadow
              >
                <boxGeometry args={[0.98, 0.14, 15.8]} />
              </mesh>

              {/* 3 traditional wooden shuttered windows along the connector */}
              {[-4.6, 0, 4.6].map((wz, wIdx) => (
                <group key={`conn-win-${wIdx}`} position={[-side * 0.22, 1.95, wz]}>
                  <mesh material={woodMat}>
                    <boxGeometry args={[0.08, 1.35, 1.15]} />
                  </mesh>
                  <mesh position={[-side * 0.03, 0, 0]} material={warmWoodMat}>
                    <boxGeometry args={[0.04, 1.12, 0.92]} />
                  </mesh>
                </group>
              ))}
            </group>

            {/* Perpendicular Wing Wall to Café / Souvenir Shop at z = -47.2 */}
            <group position={[side * 9.8, 0, -47.2]}>
              <mesh position={[0, 0.3, 0]} material={wainscotMat} receiveShadow>
                <boxGeometry args={[8.6, 0.6, 0.5]} />
              </mesh>
              <mesh position={[0, 1.95, 0]} material={warmWallMat} castShadow receiveShadow>
                <boxGeometry args={[8.6, 3.1, 0.42]} />
              </mesh>
              <mesh position={[0, 3.62, 0]} rotation={[0.25, 0, 0]} material={roofMat} castShadow>
                <boxGeometry args={[8.8, 0.14, 0.92]} />
              </mesh>
            </group>
          </group>
        );
      })}

      {/* ─── 4. TƯỜNG CHẮN ĐÔNG/TÂY QUẢNG TRƯỜNG SÔNG HOÀI (x = ±22.2) ─── */}
      {[-22.2, 22.2].map((px, idx) => (
        <group key={`plaza-edge-${idx}`} position={[px, 0, -57.5]}>
          <RigidBody type="fixed" colliders={false}>
            <CuboidCollider args={[0.45, 2.0, 6.8]} position={[0, 2.0, 0]} />
          </RigidBody>
          <mesh position={[0, 0.25, 0]} material={stoneMat} receiveShadow>
            <boxGeometry args={[0.48, 0.5, 13.4]} />
          </mesh>
          <mesh position={[0, 1.2, 0]} material={wallMat} receiveShadow>
            <boxGeometry args={[0.38, 1.5, 13.4]} />
          </mesh>
          <mesh position={[0, 2.02, 0]} material={roofMat}>
            <boxGeometry args={[0.62, 0.12, 13.6]} />
          </mesh>
        </group>
      ))}

      {/* ─── 5. BIỂN CHỈ DẪN PHỐ CỔ & BÀN TRÀ VỈA HÈ ─── */}
      {[
        { pos: [-4.6, 0.14, 0.3] as [number, number, number], rotY: 0.45, line1: '← NGÕ CÀ PHÊ CỔ', line2: '↑ CHÙA CẦU 48M' },
        { pos: [4.6, 0.14, -46.2] as [number, number, number], rotY: -0.45, line1: '← HOÀI RIVER CAFÉ', line2: '→ BẾN THUYỀN HOA ĐĂNG' },
      ].map((sp, idx) => (
        <group key={`signpost-${idx}`} position={sp.pos} rotation={[0, sp.rotY, 0]}>
          <RigidBody type="fixed" colliders={false}>
            <CuboidCollider args={[0.25, 1.0, 0.25]} position={[0, 1.0, 0]} />
          </RigidBody>
          <mesh position={[0, 1.05, 0]} material={woodMat}>
            <cylinderGeometry args={[0.045, 0.055, 2.1, 8]} />
          </mesh>
          <mesh position={[0, 1.85, 0]} material={GATE_SIGN_MAT}>
            <boxGeometry args={[1.35, 0.26, 0.06]} />
          </mesh>
          <Text position={[0, 1.85, 0.04]} fontSize={0.095} color="#F5C451" anchorX="center" anchorY="middle">
            {sp.line1}
          </Text>
          <mesh position={[0, 1.52, 0]} material={GATE_SIGN_MAT}>
            <boxGeometry args={[1.35, 0.26, 0.06]} />
          </mesh>
          <Text position={[0, 1.52, 0.04]} fontSize={0.095} color="#FDE68A" anchorX="center" anchorY="middle">
            {sp.line2}
          </Text>
        </group>
      ))}

      {/* Sidewalk Tea Tables outside Trà Đạo & Cao Lầu */}
      {[
        [-4.45, 0.14, 24.8],
        [4.45, 0.14, 4.5],
      ].map((tp, idx) => (
        <group key={`tea-table-${idx}`} position={tp as [number, number, number]}>
          <RigidBody type="fixed" colliders={false}>
            <CuboidCollider args={[0.36, 0.35, 0.36]} position={[0, 0.35, 0]} />
          </RigidBody>
          <mesh position={[0, 0.56, 0]} material={warmWoodMat} castShadow>
            <cylinderGeometry args={[0.32, 0.32, 0.05, 10]} />
          </mesh>
          <mesh position={[0, 0.28, 0]} material={woodMat}>
            <cylinderGeometry args={[0.045, 0.06, 0.54, 8]} />
          </mesh>
          <mesh position={[0, 0.64, 0]} material={TEAPOT_MAT}>
            <sphereGeometry args={[0.075, 8, 8]} />
          </mesh>
          {[-0.45, 0.45].map((sz, sIdx) => (
            <mesh key={`stool-${sIdx}`} position={[0, 0.18, sz]} material={warmWoodMat}>
              <boxGeometry args={[0.26, 0.36, 0.26]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
});

