import React, { useMemo, useRef } from 'react';
import { Detailed, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import {
  getDarkWoodMaterial,
  getSidewalkMaterial,
  getStonePlinthMaterial,
} from '../materials/hoiAnPbrMaterials';
import { registerDynamicEmissive } from '../systems/dayNightCycle';
import { HoiAnCharacterRig } from './HoiAnCharacterRig';

const WATER_MAT = new THREE.MeshStandardMaterial({
  color: '#2A585D',
  roughness: 0.2,
  metalness: 0.22,
  envMapIntensity: 0.72,
});

const BOAT_LANTERN_MAT = new THREE.MeshStandardMaterial({
  color: '#F59E0B',
  emissive: '#FF9E2C',
  emissiveIntensity: 1.0,
  roughness: 0.45,
});
registerDynamicEmissive(BOAT_LANTERN_MAT, 0.22, 1.38);

const HOA_DANG_MAT = new THREE.MeshStandardMaterial({
  color: '#FDE68A',
  emissive: '#FF8C24',
  emissiveIntensity: 0.9,
  roughness: 0.4,
});
registerDynamicEmissive(HOA_DANG_MAT, 0.08, 1.45);

const WATER_REFLECTION_MAT = new THREE.MeshStandardMaterial({
  color: '#FF9E2C',
  emissive: '#FF7B1C',
  emissiveIntensity: 0.6,
  transparent: true,
  opacity: 0.36,
  roughness: 0.1,
  depthWrite: false,
});
registerDynamicEmissive(WATER_REFLECTION_MAT, 0.0, 0.95);

const SIGN_FACE_MAT = new THREE.MeshStandardMaterial({
  color: '#2B1910',
  roughness: 0.72,
});

const HOA_DANG_COUNT = 26;

function NightFestivalHoaDang() {
  const lanternRef = useRef<THREE.InstancedMesh>(null);
  const reflectRef = useRef<THREE.InstancedMesh>(null);
  const dummyRef = useRef(new THREE.Object3D());

  const seeds = useMemo(
    () =>
      Array.from({ length: HOA_DANG_COUNT }, (_, i) => ({
        baseX: -22 + ((i * 7.3) % 44),
        baseZ: -66.5 - ((i * 3.1) % 15),
        speed: 0.22 + (i % 4) * 0.06,
        phase: i * 0.85,
      })),
    [],
  );

  useFrame(({ clock }) => {
    const lanMesh = lanternRef.current;
    const refMesh = reflectRef.current;
    if (!lanMesh || !refMesh) return;

    const t = clock.getElapsedTime();
    const dummy = dummyRef.current;

    for (let i = 0; i < HOA_DANG_COUNT; i++) {
      const s = seeds[i];
      const x = ((s.baseX + t * s.speed + 24) % 48) - 24;
      const z = s.baseZ + Math.sin(t * 0.6 + s.phase) * 0.45;
      const bob = Math.sin(t * 1.8 + s.phase) * 0.025;

      dummy.position.set(x, -0.52 + bob, z);
      dummy.rotation.set(0, t * 0.3 + s.phase, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      lanMesh.setMatrixAt(i, dummy.matrix);

      // Elongated shimmering reflection on river surface
      dummy.position.set(x, -0.545, z);
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.scale.set(1 + Math.sin(t * 2.5 + s.phase) * 0.18, 2.2, 1);
      dummy.updateMatrix();
      refMesh.setMatrixAt(i, dummy.matrix);
    }
    lanMesh.instanceMatrix.needsUpdate = true;
    refMesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <group name="night-festival-hoa-dang">
      <instancedMesh ref={lanternRef} args={[undefined, undefined, HOA_DANG_COUNT]} material={HOA_DANG_MAT}>
        <cylinderGeometry args={[0.14, 0.08, 0.12, 8]} />
      </instancedMesh>
      <instancedMesh ref={reflectRef} args={[undefined, undefined, HOA_DANG_COUNT]} material={WATER_REFLECTION_MAT}>
        <circleGeometry args={[0.26, 8]} />
      </instancedMesh>
    </group>
  );
}

function MovingRiverBoat({
  z,
  rangeX,
  speed,
  phase,
  woodMat,
  warmWoodMat,
}: {
  z: number;
  rangeX: number;
  speed: number;
  phase: number;
  woodMat: THREE.MeshStandardMaterial;
  warmWoodMat: THREE.MeshStandardMaterial;
}) {
  const boatRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!boatRef.current) return;
    const t = clock.getElapsedTime() * speed + phase;
    const x = Math.sin(t) * rangeX;
    const dir = Math.cos(t) >= 0 ? Math.PI / 2 : -Math.PI / 2;
    boatRef.current.position.set(x, -0.56 + Math.sin(clock.getElapsedTime() * 1.6 + phase) * 0.03, z);
    boatRef.current.rotation.y = dir;
  });

  return (
    <group ref={boatRef} position={[0, -0.56, z]}>
      <mesh position={[0, 0.12, 0]} material={woodMat} castShadow>
        <boxGeometry args={[1.15, 0.34, 3.2]} />
      </mesh>
      <mesh position={[0, 0.2, 1.9]} rotation={[-0.26, 0, 0]} material={woodMat}>
        <boxGeometry args={[0.72, 0.24, 0.95]} />
      </mesh>
      <mesh position={[0, 0.2, -1.9]} rotation={[0.26, 0, 0]} material={woodMat}>
        <boxGeometry args={[0.72, 0.24, 0.95]} />
      </mesh>
      <mesh position={[0, 0.3, 0]} material={warmWoodMat}>
        <boxGeometry args={[0.98, 0.06, 0.32]} />
      </mesh>
      <mesh position={[0, 0.72, 2.05]} material={warmWoodMat}>
        <cylinderGeometry args={[0.022, 0.028, 0.9, 6]} />
      </mesh>
      <mesh position={[0, 1.08, 2.16]} material={BOAT_LANTERN_MAT}>
        <sphereGeometry args={[0.15, 10, 8]} />
      </mesh>

      {/* Người lái đò chèo thuyền bằng mái chèo gỗ */}
      <group position={[0, 0.24, -1.25]}>
        <HoiAnCharacterRig
          variant="boat-rower"
          animState="row"
          hasHat
          targetHeight={1.66}
          castShadow={false}
          phaseOffset={phase}
        />
      </group>

      {/* Du khách ngồi thuyền ngắm đèn hoa đăng */}
      <group position={[0, 0.12, 0.12]}>
        <HoiAnCharacterRig
          variant="tourist-woman-hat"
          animState="sit"
          hasHat={false}
          targetHeight={1.62}
          castShadow={false}
          phaseOffset={phase + 1.1}
        />
      </group>
    </group>
  );
}

function WoodenBoat({
  position,
  rotationY,
  phase = 0,
  woodMat,
  warmWoodMat,
}: {
  position: [number, number, number];
  rotationY: number;
  phase?: number;
  woodMat: THREE.MeshStandardMaterial;
  warmWoodMat: THREE.MeshStandardMaterial;
}) {
  const boatRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!boatRef.current) return;
    const t = clock.getElapsedTime() + phase;
    boatRef.current.position.y = position[1] + Math.sin(t * 1.4) * 0.035;
    boatRef.current.rotation.z = Math.sin(t * 1.1) * 0.025;
  });

  return (
    <group ref={boatRef} position={position} rotation={[0, rotationY, 0]}>
      {/* Hull center */}
      <mesh position={[0, 0.12, 0]} material={woodMat} castShadow receiveShadow>
        <boxGeometry args={[1.15, 0.34, 3.2]} />
      </mesh>
      {/* Bow & Stern tapered prows */}
      <mesh position={[0, 0.2, 1.9]} rotation={[-0.26, 0, 0]} material={woodMat} castShadow>
        <boxGeometry args={[0.72, 0.24, 0.95]} />
      </mesh>
      <mesh position={[0, 0.2, -1.9]} rotation={[0.26, 0, 0]} material={woodMat} castShadow>
        <boxGeometry args={[0.72, 0.24, 0.95]} />
      </mesh>
      {/* Wooden benches & floorboards */}
      {[-0.6, 0.6].map((bz, idx) => (
        <mesh key={idx} position={[0, 0.3, bz]} material={warmWoodMat}>
          <boxGeometry args={[0.98, 0.06, 0.28]} />
        </mesh>
      ))}
      {/* Bow lantern pole & warm silk lantern */}
      <mesh position={[0, 0.72, 2.05]} material={warmWoodMat}>
        <cylinderGeometry args={[0.022, 0.028, 0.9, 6]} />
      </mesh>
      <mesh position={[0, 1.08, 2.16]} material={BOAT_LANTERN_MAT}>
        <sphereGeometry args={[0.14, 10, 8]} />
      </mesh>
    </group>
  );
}

function StoneBench({
  position,
  rotationY = 0,
  stoneMat,
}: {
  position: [number, number, number];
  rotationY?: number;
  stoneMat: THREE.MeshStandardMaterial;
}) {
  return (
    <RigidBody type="fixed" position={position} rotation={[0, rotationY, 0]} colliders={false}>
      <CuboidCollider args={[0.8, 0.25, 0.26]} position={[0, 0.25, 0]} />
      <group>
        <mesh position={[0, 0.42, 0]} material={stoneMat} castShadow receiveShadow>
          <boxGeometry args={[1.55, 0.1, 0.46]} />
        </mesh>
        {[-0.55, 0.55].map((lx, idx) => (
          <mesh key={idx} position={[lx, 0.2, 0]} material={stoneMat} castShadow>
            <boxGeometry args={[0.18, 0.38, 0.4]} />
          </mesh>
        ))}
      </group>
    </RigidBody>
  );
}

function DirectionSignpost({
  position,
  rotationY = 0,
  title,
  subtitle,
  woodMat,
}: {
  position: [number, number, number];
  rotationY?: number;
  title: string;
  subtitle: string;
  woodMat: THREE.MeshStandardMaterial;
}) {
  return (
    <RigidBody type="fixed" position={position} rotation={[0, rotationY, 0]} colliders={false}>
      <CuboidCollider args={[0.12, 1.0, 0.12]} position={[0, 1.0, 0]} />
      <group>
        <mesh position={[0, 1.0, 0]} material={woodMat} castShadow>
          <cylinderGeometry args={[0.055, 0.065, 2.0, 8]} />
        </mesh>
        <mesh position={[0, 1.72, 0.04]} material={SIGN_FACE_MAT} castShadow>
          <boxGeometry args={[1.45, 0.52, 0.08]} />
        </mesh>
        <Text
          position={[0, 1.81, 0.09]}
          fontSize={0.11}
          color="#F5C451"
          anchorX="center"
          anchorY="middle"
        >
          {title}
        </Text>
        <Text
          position={[0, 1.63, 0.09]}
          fontSize={0.075}
          color="#E5DDD0"
          anchorX="center"
          anchorY="middle"
        >
          {subtitle}
        </Text>
      </group>
    </RigidBody>
  );
}

/**
 * Khu vực Lạch Chùa Cầu, Quảng trường Bờ Sông Hoài, Bến Thuyền và cảnh quan ven sông.
 */
export const HoaiRiverZone: React.FC = React.memo(() => {
  const stoneMat = getStonePlinthMaterial();
  const promenadeMat = getSidewalkMaterial();
  const woodMat = getDarkWoodMaterial('dark');
  const warmWoodMat = getDarkWoodMaterial('warm');

  return (
    <group name="hoai-river-zone">
      {/* Physics colliders for River Promenade & Embankment Guardrails */}
      <RigidBody type="fixed" colliders={false}>
        {/* River promenade ground collider (z = -54 to -64) */}
        <CuboidCollider args={[28, 0.2, 5.2]} position={[0, -0.2, -59]} />
        {/* Side bounds along canal & riverfront */}
        <CuboidCollider args={[0.5, 2.0, 12]} position={[-26, 1.5, -56]} />
        <CuboidCollider args={[0.5, 2.0, 12]} position={[26, 1.5, -56]} />
        {/* River embankment barrier (z = -64.1) */}
        <CuboidCollider args={[28, 1.4, 0.35]} position={[0, 1.1, -64.2]} />
        {/* Canal edges left/right of Chua Cau (keep player on bridge or street) */}
        <CuboidCollider args={[11, 1.4, 0.35]} position={[-13.5, 1.1, -45.2]} />
        <CuboidCollider args={[11, 1.4, 0.35]} position={[13.5, 1.1, -45.2]} />
        <CuboidCollider args={[11, 1.4, 0.35]} position={[-13.5, 1.1, -54.0]} />
        <CuboidCollider args={[11, 1.4, 0.35]} position={[13.5, 1.1, -54.0]} />
      </RigidBody>

      {/* Canal water under Chua Cau Bridge (z = -45 to -54) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.55, -49.5]} material={WATER_MAT} receiveShadow>
        <planeGeometry args={[120, 10]} />
      </mesh>

      {/* Canal stone retaining walls */}
      {[-45.1, -53.9].map((cz, idx) => (
        <mesh key={`canal-wall-${idx}`} position={[0, -0.22, cz]} material={stoneMat} receiveShadow>
          <boxGeometry args={[52, 0.65, 0.45]} />
        </mesh>
      ))}

      {/* Riverfront Promenade Plaza (z = -54 to -64) */}
      <mesh position={[0, -0.02, -59]} material={promenadeMat} receiveShadow>
        <boxGeometry args={[52, 0.12, 10.2]} />
      </mesh>

      {/* Hoai River Embankment Wall & Low Stone Railings (z = -64) */}
      <mesh position={[0, -0.2, -64.1]} material={stoneMat} receiveShadow>
        <boxGeometry args={[52, 0.9, 0.6]} />
      </mesh>
      {[-18, -9, 0, 17].map((px, idx) => (
        <mesh key={`rail-post-${idx}`} position={[px, 0.42, -64.1]} material={stoneMat} castShadow>
          <boxGeometry args={[0.32, 0.68, 0.32]} />
        </mesh>
      ))}
      <mesh position={[-9, 0.52, -64.1]} material={stoneMat}>
        <boxGeometry args={[27, 0.12, 0.16]} />
      </mesh>

      {/* Hoai River Main Water Surface (z = -64 to -110) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.55, -87]} material={WATER_MAT} receiveShadow>
        <planeGeometry args={[150, 48]} />
      </mesh>

      {/* Boat Dock (Bến thuyền bậc đá tại x = +9, z = -64.6) */}
      <group position={[9.5, 0, -64.6]}>
        {[0, 1, 2, 3].map((step) => (
          <mesh
            key={`dock-step-${step}`}
            position={[0, -step * 0.14, -step * 0.38]}
            material={stoneMat}
            receiveShadow
          >
            <boxGeometry args={[4.4, 0.18, 0.42]} />
          </mesh>
        ))}
        {/* Wooden mooring bollards */}
        {[-1.9, 1.9].map((bx, idx) => (
          <mesh key={`bollard-${idx}`} position={[bx, 0.3, 0.1]} material={woodMat} castShadow>
            <cylinderGeometry args={[0.09, 0.11, 0.72, 8]} />
          </mesh>
        ))}
      </group>

      {/* Traditional Hoi An Wooden Boats moored at the Riverfront */}
      <WoodenBoat
        position={[7.8, -0.56, -68.2]}
        rotationY={0.35}
        phase={0}
        woodMat={woodMat}
        warmWoodMat={warmWoodMat}
      />
      <WoodenBoat
        position={[12.4, -0.56, -69.5]}
        rotationY={-0.25}
        phase={1.8}
        woodMat={woodMat}
        warmWoodMat={warmWoodMat}
      />
      <WoodenBoat
        position={[-7.5, -0.56, -71.5]}
        rotationY={1.15}
        phase={3.1}
        woodMat={woodMat}
        warmWoodMat={warmWoodMat}
      />

      {/* Cruising Tourist Boats on Hoai River */}
      <MovingRiverBoat
        z={-73.5}
        rangeX={20}
        speed={0.075}
        phase={0.4}
        woodMat={woodMat}
        warmWoodMat={warmWoodMat}
      />
      <MovingRiverBoat
        z={-80.5}
        rangeX={24}
        speed={0.055}
        phase={2.6}
        woodMat={woodMat}
        warmWoodMat={warmWoodMat}
      />

      {/* Night Festival Floating Hoa Dang & Water Reflections (Instanced) */}
      <NightFestivalHoaDang />

      {/* Bến Thuyền Sông Hoài (Wooden Pier extending onto the river) */}
      <group position={[-12.0, 0, -65.2]}>
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[1.65, 0.2, 2.3]} position={[0, -0.05, -0.8]} />
          {/* Side pier guard rails */}
          <CuboidCollider args={[0.15, 0.6, 2.3]} position={[-1.6, 0.5, -0.8]} />
          <CuboidCollider args={[0.15, 0.6, 2.3]} position={[1.6, 0.5, -0.8]} />
          <CuboidCollider args={[1.65, 0.6, 0.15]} position={[0, 0.5, -3.0]} />
        </RigidBody>
        {/* Pier Deck & Support Pilings */}
        <mesh position={[0, 0.04, -0.8]} material={warmWoodMat} castShadow receiveShadow>
          <boxGeometry args={[3.2, 0.14, 4.4]} />
        </mesh>
        {[
          [-1.4, -0.35, 0.9],
          [1.4, -0.35, 0.9],
          [-1.4, -0.35, -2.7],
          [1.4, -0.35, -2.7],
        ].map((pp, idx) => (
          <mesh key={`pier-post-${idx}`} position={pp as [number, number, number]} material={woodMat}>
            <cylinderGeometry args={[0.11, 0.13, 1.45, 8]} />
          </mesh>
        ))}
        {/* Pier Lantern Posts & Warm Lanterns */}
        {[-1.4, 1.4].map((lx, idx) => (
          <group key={`pier-lan-${idx}`} position={[lx, 0.95, -2.7]}>
            <mesh material={woodMat}>
              <cylinderGeometry args={[0.04, 0.045, 1.4, 8]} />
            </mesh>
            <mesh position={[0, 0.78, 0]} material={BOAT_LANTERN_MAT}>
              <sphereGeometry args={[0.16, 10, 8]} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 1.55, 1.15]} material={SIGN_FACE_MAT}>
          <boxGeometry args={[2.1, 0.36, 0.08]} />
        </mesh>
        <Text
          position={[0, 1.55, 1.21]}
          fontSize={0.13}
          color="#F5C451"
          anchorX="center"
          anchorY="middle"
        >
          BẾN THUYỀN SÔNG HOÀI
        </Text>
      </group>

      {/* Riverfront Festival Lanterns under LOD */}
      <Detailed distances={[0, 48]}>
        <group>
          {[-18, -13.5, -9, -4.5, 0, 4.5, 13.5, 18].map((lx, idx) => (
            <mesh key={`river-fest-lan-${idx}`} position={[lx, 2.35, -63.6]} material={BOAT_LANTERN_MAT}>
              <sphereGeometry args={[0.16, 10, 8]} />
            </mesh>
          ))}
        </group>
        <group />
      </Detailed>

      {/* Stone Benches along the Hoai River Promenade */}
      <StoneBench position={[-11, 0.04, -62.4]} rotationY={0} stoneMat={stoneMat} />
      <StoneBench position={[-4.5, 0.04, -62.4]} rotationY={0} stoneMat={stoneMat} />
      <StoneBench position={[3.8, 0.04, -62.4]} rotationY={0} stoneMat={stoneMat} />
      <StoneBench position={[15.5, 0.04, -62.4]} rotationY={0} stoneMat={stoneMat} />

      {/* Tourism Direction Signposts */}
      <DirectionSignpost
        position={[-3.3, 0.14, -43.2]}
        rotationY={0.25}
        title="CHÙA CẦU (LAI VIỄN KIỀU)"
        subtitle="↑ Đi qua cầu ra Bờ Sông Hoài"
        woodMat={woodMat}
      />
      <DirectionSignpost
        position={[4.2, 0.04, -56.4]}
        rotationY={-0.3}
        title="BỜ SÔNG HOÀI"
        subtitle="Bến Thuyền →  |  ← Phố Cổ"
        woodMat={woodMat}
      />
    </group>
  );
});
