import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface SkyAtmosphere3DProps {
  timeHoursRef: React.MutableRefObject<number>;
}

const CLOUD_COUNT = 32;
const CLOUD_PUFFS_PER = 3;
const TOTAL_PUFFS = CLOUD_COUNT * CLOUD_PUFFS_PER;
const STAR_COUNT = 420;
const BIRD_COUNT = 18;

const SUN_MAT = new THREE.MeshBasicMaterial({ color: '#FFFBEB', fog: false });
const SUN_HALO_MAT = new THREE.MeshBasicMaterial({
  color: '#FDE68A',
  transparent: true,
  opacity: 0.35,
  fog: false,
  depthWrite: false,
});
const MOON_MAT = new THREE.MeshBasicMaterial({ color: '#E2E8F0', fog: false });
const MOON_HALO_MAT = new THREE.MeshBasicMaterial({
  color: '#93C5FD',
  transparent: true,
  opacity: 0.22,
  fog: false,
  depthWrite: false,
});
const CLOUD_MAT = new THREE.MeshStandardMaterial({
  color: '#FFFFFF',
  roughness: 0.95,
  metalness: 0,
  emissive: '#FFFFFF',
  emissiveIntensity: 0.15,
  fog: false,
});
const BIRD_MAT = new THREE.MeshBasicMaterial({ color: '#1E293B', side: THREE.DoubleSide, fog: false });

/**
 * Hệ thống Khí Quyển & Bầu Trời 3D sống động:
 * - Mặt Trời 3D + quầng sáng xoay theo giờ.
 * - Mặt Trăng 3D + quầng sáng ban đêm.
 * - 420 ngôi sao lấp lánh (Points).
 * - 32 đám mây 3D bồng bềnh (InstancedMesh) trôi liên tục và đổi màu theo giờ.
 * - 18 cánh chim én bay lượn ban ngày.
 */
export const SkyAtmosphere3D: React.FC<SkyAtmosphere3DProps> = React.memo(({ timeHoursRef }) => {
  const sunGroupRef = useRef<THREE.Group>(null);
  const moonGroupRef = useRef<THREE.Group>(null);
  const starsMatRef = useRef<THREE.PointsMaterial>(null);
  const cloudRef = useRef<THREE.InstancedMesh>(null);
  const birdRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);

  const cloudSeeds = useMemo(
    () =>
      Array.from({ length: CLOUD_COUNT }, (_, i) => ({
        x: ((i * 37.3) % 220) - 110,
        y: 30 + (i % 5) * 4.5,
        z: ((i * 29.1) % 220) - 115,
        scale: 2.2 + (i % 4) * 0.9,
        speed: 0.8 + (i % 5) * 0.35,
      })),
    [],
  );

  const birdSeeds = useMemo(
    () =>
      Array.from({ length: BIRD_COUNT }, (_, i) => ({
        radius: 16 + (i % 6) * 5.5,
        height: 15 + (i % 4) * 3.2,
        speed: 0.22 + (i % 5) * 0.05,
        phase: (i * Math.PI * 2) / BIRD_COUNT,
        centerZ: -20 - (i % 3) * 18,
      })),
    [],
  );

  const starGeo = useMemo(() => {
    const positions = new Float32Array(STAR_COUNT * 3);
    for (let i = 0; i < STAR_COUNT; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.44;
      const r = 135;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi) + 12;
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 20;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const h = timeHoursRef.current;

    // 1. Sun & Moon orbit across sky based on game hour (0..24)
    const sunAngle = ((h - 6) / 12) * Math.PI; // 6h = horizon east, 12h = zenith, 18h = horizon west
    const sunY = Math.sin(sunAngle) * 78;
    const sunX = Math.cos(sunAngle) * 92;
    const sunZ = -35;
    if (sunGroupRef.current) {
      sunGroupRef.current.position.set(sunX, sunY, sunZ);
      sunGroupRef.current.visible = sunY > -6;
    }

    const moonAngle = sunAngle + Math.PI;
    const moonY = Math.sin(moonAngle) * 74;
    const moonX = Math.cos(moonAngle) * 92;
    if (moonGroupRef.current) {
      moonGroupRef.current.position.set(moonX, moonY, -38);
      moonGroupRef.current.visible = moonY > -4;
    }

    // 2. Twinkling stars at dusk / night
    const isNightish = h >= 17.5 || h <= 6.2;
    const starOpacity = isNightish
      ? h >= 19.2 || h <= 5.0
        ? 0.85
        : h > 17.5
          ? (h - 17.5) / 1.7
          : (6.2 - h) / 1.2
      : 0;
    if (starsMatRef.current) {
      starsMatRef.current.opacity = starOpacity * (0.85 + Math.sin(t * 2.2) * 0.15);
    }

    // 3. Drifting 3D clouds shifting color smoothly with day/sunset/night
    if (h >= 19.2 || h <= 5.0) {
      tmpColor.set('#334155');
      CLOUD_MAT.emissive.set('#1E293B');
      CLOUD_MAT.emissiveIntensity = 0.25;
    } else if ((h > 16.4 && h < 19.2) || (h > 5.0 && h < 7.2)) {
      tmpColor.set('#FED7AA');
      CLOUD_MAT.emissive.set('#FB923C');
      CLOUD_MAT.emissiveIntensity = 0.28;
    } else {
      tmpColor.set('#FFFFFF');
      CLOUD_MAT.emissive.set('#E0F2FE');
      CLOUD_MAT.emissiveIntensity = 0.18;
    }
    CLOUD_MAT.color.copy(tmpColor);

    if (cloudRef.current) {
      let idx = 0;
      for (let i = 0; i < CLOUD_COUNT; i++) {
        const c = cloudSeeds[i];
        c.x += delta * c.speed;
        if (c.x > 118) c.x = -118;
        for (let p = 0; p < CLOUD_PUFFS_PER; p++) {
          const ox = (p - 1) * c.scale * 1.1;
          const oy = p === 1 ? c.scale * 0.45 : 0;
          const sc = p === 1 ? c.scale * 1.25 : c.scale * 0.9;
          dummy.position.set(c.x + ox, c.y + oy, c.z);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(sc * 1.35, sc * 0.62, sc * 0.9);
          dummy.updateMatrix();
          cloudRef.current.setMatrixAt(idx++, dummy.matrix);
        }
      }
      cloudRef.current.instanceMatrix.needsUpdate = true;
    }

    // 4. Soaring birds during daytime/sunset
    if (birdRef.current) {
      const showBirds = h > 5.5 && h < 19.0;
      birdRef.current.visible = showBirds;
      if (showBirds) {
        for (let i = 0; i < BIRD_COUNT; i++) {
          const b = birdSeeds[i];
          const a = t * b.speed + b.phase;
          const bx = Math.cos(a) * b.radius;
          const bz = b.centerZ + Math.sin(a) * (b.radius * 0.65);
          const by = b.height + Math.sin(t * 2 + i) * 0.6;
          dummy.position.set(bx, by, bz);
          dummy.rotation.set(0, -a, Math.sin(t * 7 + i) * 0.35);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          birdRef.current.setMatrixAt(i, dummy.matrix);
        }
        birdRef.current.instanceMatrix.needsUpdate = true;
      }
    }
  });

  return (
    <group name="sky-atmosphere-3d">
      {/* Sun Disc + Halo */}
      <group ref={sunGroupRef}>
        <mesh material={SUN_MAT}>
          <sphereGeometry args={[4.6, 18, 16]} />
        </mesh>
        <mesh material={SUN_HALO_MAT}>
          <sphereGeometry args={[7.8, 16, 14]} />
        </mesh>
      </group>

      {/* Moon Disc + Halo */}
      <group ref={moonGroupRef}>
        <mesh material={MOON_MAT}>
          <sphereGeometry args={[3.4, 16, 14]} />
        </mesh>
        <mesh material={MOON_HALO_MAT}>
          <sphereGeometry args={[5.8, 14, 12]} />
        </mesh>
      </group>

      {/* Twinkling Starfield */}
      <points geometry={starGeo}>
        <pointsMaterial
          ref={starsMatRef}
          color="#F8FAFC"
          size={1.05}
          transparent
          opacity={0}
          fog={false}
          depthWrite={false}
        />
      </points>

      {/* 32 Fluffy 3D Drifting Clouds */}
      <instancedMesh ref={cloudRef} args={[undefined, undefined, TOTAL_PUFFS]} material={CLOUD_MAT} frustumCulled={false}>
        <dodecahedronGeometry args={[1, 1]} />
      </instancedMesh>

      {/* 18 Soaring Swallows */}
      <instancedMesh ref={birdRef} args={[undefined, undefined, BIRD_COUNT]} material={BIRD_MAT} frustumCulled={false}>
        <boxGeometry args={[0.9, 0.06, 0.22]} />
      </instancedMesh>
    </group>
  );
});
