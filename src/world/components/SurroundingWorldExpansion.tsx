import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { getDarkWoodMaterial, getSidewalkMaterial, getStonePlinthMaterial } from '../materials/hoiAnPbrMaterials';
import { registerDynamicEmissive } from '../systems/dayNightCycle';

const ROAD_MAT = new THREE.MeshStandardMaterial({ color: '#645D54', roughness: 0.92 });
const PADDY_MAT = new THREE.MeshStandardMaterial({ color: '#4D7C0F', roughness: 0.95 });
const DIKE_MAT = new THREE.MeshStandardMaterial({ color: '#785A3D', roughness: 0.95 });
const POND_WATER_MAT = new THREE.MeshStandardMaterial({ color: '#1E5F63', roughness: 0.22, metalness: 0.18 });
const LOTUS_PAD_MAT = new THREE.MeshStandardMaterial({ color: '#15803D', roughness: 0.78 });
const LOTUS_FLOWER_MAT = new THREE.MeshStandardMaterial({ color: '#F472B6', roughness: 0.55 });
const TRUNK_MAT = new THREE.MeshStandardMaterial({ color: '#6B4F35', roughness: 0.9 });
const FROND_MAT = new THREE.MeshStandardMaterial({ color: '#166534', roughness: 0.8 });
const LAMP_POST_MAT = new THREE.MeshStandardMaterial({ color: '#1C1917', roughness: 0.65, metalness: 0.4 });
const LAMP_GLOW_MAT = new THREE.MeshStandardMaterial({
  color: '#FEF3C7',
  emissive: '#F59E0B',
  emissiveIntensity: 0.9,
  roughness: 0.35,
});
registerDynamicEmissive(LAMP_GLOW_MAT, 0.15, 1.55);

const BACK_WIN_MAT = new THREE.MeshStandardMaterial({
  color: '#3D2618',
  emissive: '#D97706',
  emissiveIntensity: 0.18,
  roughness: 0.65,
});
registerDynamicEmissive(BACK_WIN_MAT, 0.05, 0.65);

/**
 * Mở rộng không gian 360° quanh Phố Cổ Hội An (xóa sạch vùng đất trống phía sau nhà):
 * - 2 đường song song (Nguyễn Thái Học phía Tây & Hoàng Diệu phía Đông) + 3 ngõ hẻm ngang.
 * - Hàng đèn đường cổ Hội An (InstancedMesh).
 * - Cánh đồng lúa xanh + bờ ruộng + 2 Ao Sen có lá/hoa sen (InstancedMesh).
 * - 32 cây dừa nhiệt đới (InstancedMesh) bao quanh tầm nhìn.
 * - Cửa sổ phát sáng phía mặt sau các dãy nhà cổ (InstancedMesh).
 */
export const SurroundingWorldExpansion: React.FC = React.memo(() => {
  const sidewalkMat = getSidewalkMaterial();
  const stoneMat = getStonePlinthMaterial();
  const woodMat = getDarkWoodMaterial('dark');

  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const frondRef = useRef<THREE.InstancedMesh>(null);
  const lampPostRef = useRef<THREE.InstancedMesh>(null);
  const lampGlowRef = useRef<THREE.InstancedMesh>(null);
  const padRef = useRef<THREE.InstancedMesh>(null);
  const flowerRef = useRef<THREE.InstancedMesh>(null);
  const backWinRef = useRef<THREE.InstancedMesh>(null);

  const palmPositions = useMemo(() => {
    const pts: Array<[number, number, number]> = [];
    for (let i = 0; i < 8; i++) {
      const z = 30 - i * 10;
      pts.push([-28.5, 0, z]);
      pts.push([28.5, 0, z]);
      pts.push([-52, 0, z + 3]);
      pts.push([52, 0, z + 3]);
    }
    return pts;
  }, []);

  const lampPositions = useMemo(() => {
    const pts: Array<[number, number]> = [];
    for (const z of [26, 14, 2, -10, -22, -34]) {
      pts.push([-18.2, z]);
      pts.push([18.2, z]);
    }
    return pts;
  }, []);

  const lotusData = useMemo(() => {
    const pads: Array<{ x: number; z: number; s: number; hasFlower: boolean }> = [];
    for (const cx of [-39, 39]) {
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2 + (i % 3) * 0.4;
        const r = 1.6 + (i % 4) * 1.45;
        pads.push({
          x: cx + Math.cos(a) * r,
          z: -14 + Math.sin(a) * r * 1.25,
          s: 0.42 + (i % 3) * 0.14,
          hasFlower: i % 3 === 0,
        });
      }
    }
    return pads;
  }, []);

  const backWindows = useMemo(() => {
    const items: Array<{ x: number; y: number; z: number }> = [];
    const zs = [26, 15.5, 4.5, -6.5, -17, -27.5, -37.8];
    for (const z of zs) {
      for (const side of [-1, 1] as const) {
        items.push({ x: side * 12.48, y: 2.0, z: z - 1.6 });
        items.push({ x: side * 12.48, y: 2.0, z: z + 1.6 });
        items.push({ x: side * 12.48, y: 4.1, z: z });
      }
    }
    return items;
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();

    // Coconut Palms
    if (trunkRef.current && frondRef.current) {
      let fi = 0;
      palmPositions.forEach(([x, y, z], i) => {
        const h = 5.2 + (i % 3) * 1.1;
        dummy.position.set(x, y + h / 2, z);
        dummy.rotation.set(0.06 * ((i % 2) * 2 - 1), i * 0.8, 0.05);
        dummy.scale.set(1, h / 5.5, 1);
        dummy.updateMatrix();
        trunkRef.current!.setMatrixAt(i, dummy.matrix);

        for (let f = 0; f < 5; f++) {
          const ang = (f / 5) * Math.PI * 2 + i * 0.5;
          dummy.position.set(x + Math.cos(ang) * 1.1, y + h + 0.15, z + Math.sin(ang) * 1.1);
          dummy.rotation.set(0.35, -ang + Math.PI / 2, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          frondRef.current!.setMatrixAt(fi++, dummy.matrix);
        }
      });
      trunkRef.current.instanceMatrix.needsUpdate = true;
      frondRef.current.instanceMatrix.needsUpdate = true;
    }

    // Street Lamps
    if (lampPostRef.current && lampGlowRef.current) {
      lampPositions.forEach(([x, z], i) => {
        dummy.position.set(x, 1.9, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        lampPostRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(x, 3.85, z);
        dummy.updateMatrix();
        lampGlowRef.current!.setMatrixAt(i, dummy.matrix);
      });
      lampPostRef.current.instanceMatrix.needsUpdate = true;
      lampGlowRef.current.instanceMatrix.needsUpdate = true;
    }

    // Lotus Pads & Flowers
    if (padRef.current && flowerRef.current) {
      let flowerIdx = 0;
      lotusData.forEach((p, i) => {
        dummy.position.set(p.x, 0.09, p.z);
        dummy.rotation.set(0, i * 0.7, 0);
        dummy.scale.set(p.s, 1, p.s);
        dummy.updateMatrix();
        padRef.current!.setMatrixAt(i, dummy.matrix);

        if (p.hasFlower) {
          dummy.position.set(p.x, 0.2, p.z);
          dummy.scale.set(0.24, 0.28, 0.24);
          dummy.updateMatrix();
          flowerRef.current!.setMatrixAt(flowerIdx++, dummy.matrix);
        }
      });
      padRef.current.instanceMatrix.needsUpdate = true;
      flowerRef.current.instanceMatrix.needsUpdate = true;
    }

    // Back-wall glowing shuttered windows
    if (backWinRef.current) {
      backWindows.forEach((w, i) => {
        dummy.position.set(w.x, w.y, w.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        backWinRef.current!.setMatrixAt(i, dummy.matrix);
      });
      backWinRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [palmPositions, lampPositions, lotusData, backWindows]);

  const flowerCount = lotusData.filter((l) => l.hasFlower).length;

  return (
    <group name="surrounding-world-expansion">
      {/* 1. Đường Song Song Phía Tây (Nguyễn Thái Học) & Phía Đông (Hoàng Diệu) */}
      {[-21.2, 21.2].map((rx, idx) => (
        <group key={`parallel-road-${idx}`}>
          <mesh position={[rx, 0.03, -6]} material={ROAD_MAT} receiveShadow>
            <boxGeometry args={[5.4, 0.04, 84]} />
          </mesh>
          <mesh position={[rx - 3.3, 0.05, -6]} material={sidewalkMat} receiveShadow>
            <boxGeometry args={[1.4, 0.08, 84]} />
          </mesh>
          <mesh position={[rx + 3.3, 0.05, -6]} material={sidewalkMat} receiveShadow>
            <boxGeometry args={[1.4, 0.08, 84]} />
          </mesh>
        </group>
      ))}

      {/* 2. Ngõ Hẻm Ngang Nối Đường Chính Ra Ngoại Ô */}
      {[20, 0, -20].map((cz) => (
        <mesh key={`cross-alley-${cz}`} position={[0, 0.025, cz]} material={stoneMat} receiveShadow>
          <boxGeometry args={[62, 0.03, 3.2]} />
        </mesh>
      ))}

      {/* 3. Cánh Đồng Lúa Xanh & Bờ Ruộng Hai Bên Phố Cổ */}
      {[-39.5, 39.5].map((px, i) => (
        <group key={`paddy-zone-${i}`}>
          {/* Lúa Bắc */}
          <mesh position={[px, 0.035, 16]} material={PADDY_MAT} receiveShadow>
            <boxGeometry args={[23, 0.05, 22]} />
          </mesh>
          {/* Lúa Nam */}
          <mesh position={[px, 0.035, -34]} material={PADDY_MAT} receiveShadow>
            <boxGeometry args={[23, 0.05, 16]} />
          </mesh>
          {/* Bờ ruộng */}
          <mesh position={[px, 0.08, 5]} material={DIKE_MAT}>
            <boxGeometry args={[23.4, 0.14, 0.7]} />
          </mesh>
          <mesh position={[px, 0.08, -26]} material={DIKE_MAT}>
            <boxGeometry args={[23.4, 0.14, 0.7]} />
          </mesh>
        </group>
      ))}

      {/* 4. Hai Ao Sen Làng Quê (Tây & Đông) */}
      {[-39, 39].map((cx, i) => (
        <group key={`lotus-pond-${i}`} position={[cx, 0.03, -14]}>
          <mesh material={DIKE_MAT}>
            <cylinderGeometry args={[7.8, 8.2, 0.14, 24]} />
          </mesh>
          <mesh position={[0, 0.03, 0]} material={POND_WATER_MAT}>
            <cylinderGeometry args={[7.0, 7.0, 0.1, 24]} />
          </mesh>
        </group>
      ))}

      {/* Hàng rào gỗ mộc bao quanh ao sen phía Tây */}
      <mesh position={[-31.2, 0.45, -14]} material={woodMat}>
        <boxGeometry args={[0.14, 0.9, 10]} />
      </mesh>
      <mesh position={[31.2, 0.45, -14]} material={woodMat}>
        <boxGeometry args={[0.14, 0.9, 10]} />
      </mesh>

      {/* InstancedMesh: Coconut Palms (32 trees = 2 draw calls) */}
      <instancedMesh ref={trunkRef} args={[undefined, undefined, palmPositions.length]} material={TRUNK_MAT}>
        <cylinderGeometry args={[0.16, 0.28, 5.5, 7]} />
      </instancedMesh>
      <instancedMesh ref={frondRef} args={[undefined, undefined, palmPositions.length * 5]} material={FROND_MAT}>
        <boxGeometry args={[0.65, 0.08, 2.7]} />
      </instancedMesh>

      {/* InstancedMesh: Street Lamps (12 lamps = 2 draw calls) */}
      <instancedMesh ref={lampPostRef} args={[undefined, undefined, lampPositions.length]} material={LAMP_POST_MAT}>
        <cylinderGeometry args={[0.06, 0.09, 3.8, 6]} />
      </instancedMesh>
      <instancedMesh ref={lampGlowRef} args={[undefined, undefined, lampPositions.length]} material={LAMP_GLOW_MAT}>
        <sphereGeometry args={[0.2, 8, 8]} />
      </instancedMesh>

      {/* InstancedMesh: Lotus Pads & Flowers */}
      <instancedMesh ref={padRef} args={[undefined, undefined, lotusData.length]} material={LOTUS_PAD_MAT}>
        <cylinderGeometry args={[1, 1, 0.03, 10]} />
      </instancedMesh>
      <instancedMesh ref={flowerRef} args={[undefined, undefined, flowerCount]} material={LOTUS_FLOWER_MAT}>
        <coneGeometry args={[1, 1.4, 7]} />
      </instancedMesh>

      {/* InstancedMesh: Back-wall shuttered glowing windows on main street houses */}
      <instancedMesh ref={backWinRef} args={[undefined, undefined, backWindows.length]} material={BACK_WIN_MAT}>
        <boxGeometry args={[0.12, 1.15, 1.05]} />
      </instancedMesh>
    </group>
  );
});
