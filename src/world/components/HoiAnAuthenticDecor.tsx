import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { registerDynamicEmissive } from '../systems/dayNightCycle';

const LANTERN_COLORS = ['#E11D48', '#F59E0B', '#F97316', '#EC4899', '#10B981'];
const LANTERN_MAT = new THREE.MeshStandardMaterial({
  color: '#FFFFFF',
  emissive: '#FF9E2C',
  emissiveIntensity: 0.45,
  roughness: 0.45,
});
registerDynamicEmissive(LANTERN_MAT, 0.15, 1.35);

const TASSEL_MAT = new THREE.MeshStandardMaterial({ color: '#991B1B', roughness: 0.85 });
const BOUGAIN_MAT = new THREE.MeshStandardMaterial({ color: '#EC4899', roughness: 0.7 });
const LEAF_MAT = new THREE.MeshStandardMaterial({ color: '#15803D', roughness: 0.75 });

/**
 * Trang trí đặc trưng Phố Cổ Hội An bằng InstancedMesh (tối ưu Draw Calls):
 * - 72 đèn lồng lụa nhiều màu giăng dày ngang phố Trần Phú / Nguyễn Thái Học.
 * - 48 cụm giàn hoa giấy rực hồng rủ xuống từ mái hiên tường vàng.
 */
export const HoiAnAuthenticDecor: React.FC = React.memo(() => {
  const lanternRef = useRef<THREE.InstancedMesh>(null);
  const tasselRef = useRef<THREE.InstancedMesh>(null);
  const flowerRef = useRef<THREE.InstancedMesh>(null);
  const leafRef = useRef<THREE.InstancedMesh>(null);

  const lanternGeo = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const r = Math.max(0.05, Math.sin(t * Math.PI) * 0.22);
      pts.push(new THREE.Vector2(r, (t - 0.5) * 0.42));
    }
    return new THREE.LatheGeometry(pts, 10);
  }, []);

  const lanternData = useMemo(() => {
    const items: Array<{ x: number; y: number; z: number; color: string }> = [];
    const zs = [30, 24, 18, 12, 6, 0, -6, -12, -18, -24, -30, -36];
    zs.forEach((z, rowIdx) => {
      for (let i = 0; i < 6; i++) {
        const t = i / 5;
        const x = -3.7 + t * 7.4;
        const sag = Math.sin(t * Math.PI) * 0.35;
        const y = 4.75 - sag + (rowIdx % 2) * 0.12;
        items.push({
          x,
          y,
          z: z + (i % 2 === 0 ? 0.35 : -0.35),
          color: LANTERN_COLORS[(rowIdx + i) % LANTERN_COLORS.length],
        });
      }
    });
    return items;
  }, []);

  const bougainvilleaData = useMemo(() => {
    const items: Array<{ x: number; y: number; z: number; scale: number }> = [];
    for (let i = 0; i < 24; i++) {
      const z = 30 - i * 2.8;
      const side = i % 2 === 0 ? -1 : 1;
      items.push({ x: side * 4.55, y: 2.95 + (i % 3) * 0.25, z, scale: 0.08 + (i % 3) * 0.025 });
      items.push({ x: side * 4.35, y: 2.55 + (i % 2) * 0.2, z: z - 0.35, scale: 0.07 });
    }
    return items;
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    if (lanternRef.current && tasselRef.current) {
      lanternData.forEach((l, i) => {
        dummy.position.set(l.x, l.y, l.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        lanternRef.current!.setMatrixAt(i, dummy.matrix);
        color.set(l.color);
        lanternRef.current!.setColorAt(i, color);

        dummy.position.set(l.x, l.y - 0.28, l.z);
        dummy.updateMatrix();
        tasselRef.current!.setMatrixAt(i, dummy.matrix);
      });
      lanternRef.current.instanceMatrix.needsUpdate = true;
      if (lanternRef.current.instanceColor) lanternRef.current.instanceColor.needsUpdate = true;
      tasselRef.current.instanceMatrix.needsUpdate = true;
    }

    if (flowerRef.current && leafRef.current) {
      bougainvilleaData.forEach((b, i) => {
        dummy.position.set(b.x, b.y, b.z);
        dummy.rotation.set(i * 0.4, i * 0.7, 0);
        dummy.scale.setScalar(b.scale);
        dummy.updateMatrix();
        flowerRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(b.x, b.y + 0.14, b.z);
        dummy.scale.setScalar(b.scale * 0.92);
        dummy.updateMatrix();
        leafRef.current!.setMatrixAt(i, dummy.matrix);
      });
      flowerRef.current.instanceMatrix.needsUpdate = true;
      leafRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [lanternData, bougainvilleaData]);

  return (
    <group>
      <instancedMesh
        ref={lanternRef}
        args={[lanternGeo, LANTERN_MAT, lanternData.length]}
        frustumCulled={false}
      />
      <instancedMesh ref={tasselRef} args={[undefined, TASSEL_MAT, lanternData.length]} frustumCulled={false}>
        <cylinderGeometry args={[0.025, 0.04, 0.16, 6]} />
      </instancedMesh>
      <instancedMesh ref={flowerRef} args={[undefined, BOUGAIN_MAT, bougainvilleaData.length]}>
        <dodecahedronGeometry args={[1, 0]} />
      </instancedMesh>
      <instancedMesh ref={leafRef} args={[undefined, LEAF_MAT, bougainvilleaData.length]}>
        <dodecahedronGeometry args={[1, 0]} />
      </instancedMesh>
    </group>
  );
});

