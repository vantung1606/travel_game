import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { Detailed, useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, RapierRigidBody, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { AssetErrorBoundary, GltfModel } from '../../utils/gltfAssetLoader';
import {
  createLeafClusterMaterial,
  createVineStemMaterial,
  getDarkWoodMaterial,
  getYinYangRoofMaterial,
} from '../materials/hoiAnPbrMaterials';
import { registerDynamicEmissive } from '../systems/dayNightCycle';
import { HoiAnCharacterRig } from './HoiAnCharacterRig';

const SHRUB_GLTF_URL = '/models/shrub_01/shrub_01.gltf';
useGLTF.preload(SHRUB_GLTF_URL);

const CANOPY_CLOTH_MAT = new THREE.MeshStandardMaterial({
  color: '#EAE0CC',
  roughness: 0.88,
  envMapIntensity: 0.25,
});

const CYCLO_FRAME_MAT = new THREE.MeshStandardMaterial({
  color: '#1E293B',
  roughness: 0.48,
  metalness: 0.55,
});

const CYCLO_SEAT_MAT = new THREE.MeshStandardMaterial({
  color: '#7C231A',
  roughness: 0.72,
  envMapIntensity: 0.25,
});

const TIRE_MAT = new THREE.MeshStandardMaterial({
  color: '#171717',
  roughness: 0.85,
});

const BAMBOO_MAT = new THREE.MeshStandardMaterial({
  color: '#C79B58',
  roughness: 0.86,
});

const POTTERY_MAT = new THREE.MeshStandardMaterial({
  color: '#9C4D36',
  roughness: 0.75,
});

const STALL_GLOW_LANTERN_MAT = new THREE.MeshStandardMaterial({
  color: '#F59E0B',
  emissive: '#FF9E2C',
  emissiveIntensity: 0.7,
  roughness: 0.5,
});
registerDynamicEmissive(STALL_GLOW_LANTERN_MAT, 0.18, 1.15);

const vineStemGeo = new THREE.TubeGeometry(
  new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.35, 0),
    new THREE.Vector3(0.06, 1.15, 0.09),
    new THREE.Vector3(-0.04, 2.05, -0.07),
    new THREE.Vector3(0.05, 2.95, 0.06),
    new THREE.Vector3(0.0, 3.5, 0.0),
  ]),
  14,
  0.036,
  6,
  false,
);

/**
 * Giàn hoa giấy rủ tự nhiên dọc các cột/mái hiên nhà cổ (chậu gốm + thân dây leo + tán hoa rủ rực rỡ, chỉ 4 Draw Calls).
 */
function InstancedBougainvilleaTrellises() {
  const potRef = useRef<THREE.InstancedMesh>(null);
  const vineRef = useRef<THREE.InstancedMesh>(null);
  const leafRef = useRef<THREE.InstancedMesh>(null);
  const flowerRef = useRef<THREE.InstancedMesh>(null);

  const spots = useMemo(
    () => [
      { x: -4.95, y: 3.42, z: 27.5 },
      { x: 4.95, y: 3.42, z: 27.0 },
      { x: -4.95, y: 3.42, z: 24.2 },
      { x: 4.95, y: 3.42, z: 23.8 },
      { x: -4.95, y: 3.42, z: 14.0 },
      { x: 4.95, y: 3.42, z: 13.5 },
      { x: -4.95, y: 3.42, z: 3.2 },
      { x: 4.95, y: 3.42, z: 2.8 },
      { x: -4.95, y: 3.42, z: -4.5 },
      { x: 4.95, y: 3.42, z: -5.2 },
      { x: -4.95, y: 3.42, z: -15.5 },
      { x: 4.95, y: 3.42, z: -16.0 },
      { x: -4.95, y: 3.42, z: -25.0 },
      { x: 4.95, y: 3.42, z: -25.8 },
    ],
    [],
  );

  const leavesPerSpot = 24;
  const flowersPerSpot = 32;

  useEffect(() => {
    const dummy = new THREE.Object3D();
    let lIdx = 0;
    let fIdx = 0;

    spots.forEach((sp, sIdx) => {
      const inward = sp.x < 0 ? 1 : -1;

      // Terracotta pot & climbing vine stem at pillar base
      dummy.position.set(sp.x + inward * 0.08, 0.22, sp.z);
      dummy.rotation.set(0, sIdx * 0.7, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      potRef.current?.setMatrixAt(sIdx, dummy.matrix);

      dummy.position.set(sp.x + inward * 0.08, 0, sp.z);
      dummy.rotation.set(0, sIdx * 1.1, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      vineRef.current?.setMatrixAt(sIdx, dummy.matrix);

      // Dense overlapping leaves along upper eave arch + lower climbing vine
      for (let i = 0; i < leavesPerSpot; i++) {
        const isUpperArch = i < 16;
        if (isUpperArch) {
          const t = i / 15;
          const archZ = (t - 0.5) * 1.35;
          const archDrop = Math.abs(t - 0.5) * 0.55 + (i % 3) * 0.28;
          const spreadX = inward * (0.08 + Math.sin(i * 1.4 + sIdx) * 0.16);
          dummy.position.set(sp.x + spreadX, sp.y - archDrop, sp.z + archZ);
          dummy.scale.set(0.72, 0.68, 1);
        } else {
          const k = i - 16;
          const climbY = 0.72 + (k / 7) * 1.65;
          const spreadZ = Math.sin(k * 1.6 + sIdx) * 0.24;
          const spreadX = inward * (0.1 + Math.cos(k * 1.2) * 0.12);
          dummy.position.set(sp.x + spreadX, climbY, sp.z + spreadZ);
          dummy.scale.set(0.56, 0.54, 1);
        }
        dummy.rotation.set((i % 5) * 0.35 - 0.4, i * 1.15 + (i % 2) * 1.57, (i % 3) * 0.3);
        dummy.updateMatrix();
        leafRef.current?.setMatrixAt(lIdx++, dummy.matrix);
      }

      // Lush cascading bougainvillea blossoms along eave & vine
      for (let j = 0; j < flowersPerSpot; j++) {
        const isUpperCrown = j < 22;
        if (isUpperCrown) {
          const t = j / 21;
          const archZ = (t - 0.5) * 1.48 + Math.sin(j * 2.1) * 0.12;
          const archDrop = Math.pow(Math.abs(t - 0.5) * 1.4, 1.3) * 0.75 + (j % 4) * 0.26;
          const spreadX = inward * (0.14 + Math.cos(j * 1.5 + sIdx) * 0.18);
          dummy.position.set(sp.x + spreadX, sp.y + 0.08 - archDrop, sp.z + archZ);
          dummy.scale.set(0.7, 0.68, 1);
        } else {
          const k = j - 22;
          const climbY = 0.85 + (k / 9) * 1.75;
          const spreadZ = Math.cos(k * 1.7 + sIdx) * 0.26;
          const spreadX = inward * (0.12 + Math.sin(k * 1.3) * 0.14);
          dummy.position.set(sp.x + spreadX, climbY, sp.z + spreadZ);
          dummy.scale.set(0.54, 0.52, 1);
        }
        dummy.rotation.set((j % 4) * 0.32 - 0.3, j * 1.35 + (j % 2) * 1.57, (j % 5) * 0.25);
        dummy.updateMatrix();
        flowerRef.current?.setMatrixAt(fIdx++, dummy.matrix);
      }
    });

    if (potRef.current) potRef.current.instanceMatrix.needsUpdate = true;
    if (vineRef.current) vineRef.current.instanceMatrix.needsUpdate = true;
    if (leafRef.current) leafRef.current.instanceMatrix.needsUpdate = true;
    if (flowerRef.current) flowerRef.current.instanceMatrix.needsUpdate = true;
  }, [spots]);

  const vineMat = useMemo(() => createVineStemMaterial(), []);
  const leafMat = useMemo(() => createLeafClusterMaterial(false), []);
  const flowerMat = useMemo(() => createLeafClusterMaterial(true), []);

  return (
    <group name="hoi-an-bougainvillea-trellises">
      <instancedMesh
        ref={potRef}
        args={[undefined, undefined, spots.length]}
        material={POTTERY_MAT}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.24, 0.17, 0.44, 10]} />
      </instancedMesh>
      <instancedMesh
        ref={vineRef}
        args={[vineStemGeo, vineMat, spots.length]}
        castShadow
      />
      <instancedMesh
        ref={leafRef}
        args={[undefined, undefined, spots.length * leavesPerSpot]}
        material={leafMat}
      >
        <planeGeometry args={[1, 1]} />
      </instancedMesh>
      <instancedMesh
        ref={flowerRef}
        args={[undefined, undefined, spots.length * flowersPerSpot]}
        material={flowerMat}
      >
        <planeGeometry args={[1, 1]} />
      </instancedMesh>
    </group>
  );
}

/**
 * Xe Xích Lô truyền thống Hội An (3 bánh, khoang ghế đỏ sẫm, mui xếp che nắng).
 */
function HoiAnCyclo({
  position,
  rotationY = 0,
}: {
  position: [number, number, number];
  rotationY?: number;
}) {
  return (
    <RigidBody type="fixed" position={position} rotation={[0, rotationY, 0]} colliders={false}>
      <CuboidCollider args={[0.6, 0.75, 1.1]} position={[0, 0.75, 0]} />
      <Detailed distances={[0, 32]}>
        <group>
          {/* 2 Front wheels + 1 Rear wheel */}
          {[
            [-0.48, 0.34, 0.55],
            [0.48, 0.34, 0.55],
            [0, 0.34, -0.85],
          ].map((wp, idx) => (
            <mesh
              key={`wheel-${idx}`}
              position={wp as [number, number, number]}
              rotation={[0, Math.PI / 2, 0]}
              material={TIRE_MAT}
              castShadow
            >
              <torusGeometry args={[0.32, 0.04, 8, 16]} />
            </mesh>
          ))}
          {/* Chassis frame */}
          <mesh position={[0, 0.38, -0.15]} material={CYCLO_FRAME_MAT}>
            <boxGeometry args={[0.88, 0.06, 1.55]} />
          </mesh>
          {/* Passenger cabin seat & backrest */}
          <mesh position={[0, 0.56, 0.45]} material={CYCLO_SEAT_MAT} castShadow>
            <boxGeometry args={[0.78, 0.24, 0.58]} />
          </mesh>
          <mesh position={[0, 0.92, 0.18]} rotation={[-0.18, 0, 0]} material={CYCLO_SEAT_MAT} castShadow>
            <boxGeometry args={[0.78, 0.56, 0.12]} />
          </mesh>
          {/* Folding cloth canopy hood */}
          <mesh position={[0, 1.46, 0.38]} rotation={[0.18, 0, 0]} material={CANOPY_CLOTH_MAT} castShadow>
            <boxGeometry args={[0.84, 0.08, 0.68]} />
          </mesh>
          {[-0.38, 0.38].map((px, idx) => (
            <mesh key={`hood-pole-${idx}`} position={[px, 1.18, 0.14]} material={CYCLO_FRAME_MAT}>
              <cylinderGeometry args={[0.015, 0.015, 0.65, 6]} />
            </mesh>
          ))}
          {/* Rear rider saddle & handlebar */}
          <mesh position={[0, 0.85, -0.62]} material={CYCLO_FRAME_MAT}>
            <cylinderGeometry args={[0.025, 0.025, 0.72, 6]} />
          </mesh>
          <mesh position={[0, 1.12, -0.2]} material={CYCLO_FRAME_MAT}>
            <boxGeometry args={[0.48, 0.035, 0.04]} />
          </mesh>
        </group>
        {/* Simple Far LOD */}
        <mesh position={[0, 0.65, 0]} material={CYCLO_SEAT_MAT}>
          <boxGeometry args={[0.9, 0.9, 1.6]} />
        </mesh>
      </Detailed>
    </RigidBody>
  );
}

/**
 * Xe Xích Lô đang chạy dọc phố cổ cùng Bác tài đạp xe & Du khách ngồi khoang trước.
 */
function MovingCycloWithDriver({
  laneX,
  minZ,
  maxZ,
  speed,
  phase = 0,
  passengerVariant = 'tourist-woman-hat',
}: {
  laneX: number;
  minZ: number;
  maxZ: number;
  speed: number;
  phase?: number;
  passengerVariant?: 'tourist-woman-hat' | 'ao-dai-nu';
}) {
  const rigidRef = useRef<RapierRigidBody>(null);
  const visualRef = useRef<THREE.Group>(null);
  const span = maxZ - minZ;

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * speed + phase;
    const cycle = (t % 2 + 2) % 2;
    const goingForward = cycle < 1;
    const u = goingForward ? cycle : 2 - cycle;
    const z = minZ + u * span;
    if (rigidRef.current) {
      rigidRef.current.setNextKinematicTranslation({ x: laneX, y: 0.02, z });
    }
    if (visualRef.current) {
      visualRef.current.rotation.y = goingForward ? 0 : Math.PI;
    }
  });

  return (
    <RigidBody ref={rigidRef} type="kinematicPosition" position={[laneX, 0.02, minZ]} colliders={false}>
      <CuboidCollider args={[0.58, 0.78, 1.05]} position={[0, 0.78, 0]} />
      <group ref={visualRef}>
      <Detailed distances={[0, 36]}>
        <group>
          {/* 2 Front wheels + 1 Rear wheel */}
          {[
            [-0.48, 0.34, 0.55],
            [0.48, 0.34, 0.55],
            [0, 0.34, -0.85],
          ].map((wp, idx) => (
            <mesh
              key={`wheel-${idx}`}
              position={wp as [number, number, number]}
              rotation={[0, Math.PI / 2, 0]}
              material={TIRE_MAT}
              castShadow
            >
              <torusGeometry args={[0.32, 0.04, 8, 16]} />
            </mesh>
          ))}
          <mesh position={[0, 0.38, -0.15]} material={CYCLO_FRAME_MAT}>
            <boxGeometry args={[0.88, 0.06, 1.55]} />
          </mesh>
          <mesh position={[0, 0.56, 0.45]} material={CYCLO_SEAT_MAT} castShadow>
            <boxGeometry args={[0.78, 0.24, 0.58]} />
          </mesh>
          <mesh position={[0, 0.92, 0.18]} rotation={[-0.18, 0, 0]} material={CYCLO_SEAT_MAT} castShadow>
            <boxGeometry args={[0.78, 0.56, 0.12]} />
          </mesh>
          <mesh position={[0, 1.68, 0.38]} rotation={[0.14, 0, 0]} material={CANOPY_CLOTH_MAT} castShadow>
            <boxGeometry args={[0.84, 0.08, 0.68]} />
          </mesh>
          {[-0.38, 0.38].map((px, idx) => (
            <mesh key={`hood-pole-${idx}`} position={[px, 1.3, 0.14]} material={CYCLO_FRAME_MAT}>
              <cylinderGeometry args={[0.015, 0.015, 0.85, 6]} />
            </mesh>
          ))}
          <mesh position={[0, 0.85, -0.62]} material={CYCLO_FRAME_MAT}>
            <cylinderGeometry args={[0.025, 0.025, 0.72, 6]} />
          </mesh>
          <mesh position={[0, 1.12, -0.2]} material={CYCLO_FRAME_MAT}>
            <boxGeometry args={[0.48, 0.035, 0.04]} />
          </mesh>

          {/* Bác tài xích lô đang đạp xe mượt mà */}
          <group position={[0, 0.38, -0.64]}>
            <HoiAnCharacterRig
              variant="cyclo-driver"
              animState="pedal"
              hasHat
              targetHeight={1.68}
              castShadow={false}
              phaseOffset={phase * 3}
            />
          </group>

          {/* Du khách ngồi ngắm phố trên khoang trước */}
          <group position={[0, 0.24, 0.44]}>
            <HoiAnCharacterRig
              variant={passengerVariant}
              animState="sit"
              hasHat={false}
              targetHeight={1.62}
              castShadow={false}
              phaseOffset={phase * 2}
            />
          </group>
        </group>

        <mesh position={[0, 0.65, 0]} material={CYCLO_SEAT_MAT}>
          <boxGeometry args={[0.9, 0.9, 1.6]} />
        </mesh>
      </Detailed>
      </group>
    </RigidBody>
  );
}

/**
 * Quầy bán hàng truyền thống dọc phố cổ (Gốm, Nón lá, Đèn lồng, Quà lưu niệm).
 */
function TraditionalMarketStall({
  position,
  rotationY = 0,
  kind,
  woodMat,
  roofMat,
}: {
  position: [number, number, number];
  rotationY?: number;
  kind: 'pottery' | 'lanterns' | 'hats' | 'food';
  woodMat: THREE.MeshStandardMaterial;
  roofMat: THREE.MeshStandardMaterial;
}) {
  return (
    <RigidBody type="fixed" position={position} rotation={[0, rotationY, 0]} colliders={false}>
      <CuboidCollider args={[0.85, 0.95, 0.52]} position={[0, 0.95, 0]} />
      <Detailed distances={[0, 30]}>
        <group>
          {/* Wooden counter table */}
          <mesh position={[0, 0.42, 0]} material={woodMat} castShadow receiveShadow>
            <boxGeometry args={[1.65, 0.76, 0.82]} />
          </mesh>
          {/* 4 corner poles supporting canopy */}
          {[
            [-0.76, 1.18, -0.35],
            [0.76, 1.18, -0.35],
            [-0.76, 1.18, 0.35],
            [0.76, 1.18, 0.35],
          ].map((cp, idx) => (
            <mesh key={`pole-${idx}`} position={cp as [number, number, number]} material={woodMat}>
              <cylinderGeometry args={[0.03, 0.035, 1.85, 6]} />
            </mesh>
          ))}
          {/* Cloth / Tile Awning Roof */}
          <mesh
            position={[0, 2.15, 0]}
            rotation={[0.14, 0, 0]}
            material={kind === 'pottery' ? roofMat : CANOPY_CLOTH_MAT}
            castShadow
          >
            <boxGeometry args={[1.85, 0.08, 1.15]} />
          </mesh>

          {/* Wares displayed on the stall */}
          {kind === 'pottery' &&
            [-0.45, 0, 0.45].map((wx, idx) => (
              <mesh key={`pot-${idx}`} position={[wx, 0.92, 0]} material={POTTERY_MAT}>
                <cylinderGeometry args={[0.13, 0.09, 0.24, 10]} />
              </mesh>
            ))}

          {kind === 'hats' &&
            [-0.42, 0.05, 0.48].map((wx, idx) => (
              <mesh key={`hat-${idx}`} position={[wx, 0.9, 0]} material={BAMBOO_MAT}>
                <coneGeometry args={[0.2, 0.14, 12]} />
              </mesh>
            ))}

          {kind === 'lanterns' &&
            [-0.5, 0, 0.5].map((wx, idx) => (
              <mesh key={`lan-${idx}`} position={[wx, 1.75, 0.3]} material={STALL_GLOW_LANTERN_MAT}>
                <sphereGeometry args={[0.13, 8, 8]} />
              </mesh>
            ))}

          {kind === 'food' &&
            [-0.4, 0.35].map((wx, idx) => (
              <mesh key={`bowl-${idx}`} position={[wx, 0.86, 0]} material={BAMBOO_MAT}>
                <cylinderGeometry args={[0.22, 0.16, 0.12, 10]} />
              </mesh>
            ))}
        </group>

        <mesh position={[0, 0.5, 0]} material={woodMat}>
          <boxGeometry args={[1.6, 0.8, 0.8]} />
        </mesh>
      </Detailed>
    </RigidBody>
  );
}

export const HoiAnStreetLife: React.FC = React.memo(() => {
  const woodMat = getDarkWoodMaterial('warm');
  const roofMat = getYinYangRoofMaterial('#733B2B');

  return (
    <group name="hoi-an-street-life">
      {/* Giàn hoa giấy rủ dọc phố */}
      <InstancedBougainvilleaTrellises />

      {/* Real Poly Haven CC0 Shrubs along Riverfront & Alley Entrance (LOD 20m) */}
      {[
        [-6.6, 0.14, 0.2],
        [-6.6, 0.14, -3.1],
        [-13.5, 0.04, -58.2],
        [13.5, 0.04, -58.2],
      ].map((sp, idx) => (
        <group key={`real-shrub-${idx}`} position={sp as [number, number, number]}>
          <Detailed distances={[0, 20]}>
            <AssetErrorBoundary fallback={null}>
              <Suspense fallback={null}>
                <GltfModel url={SHRUB_GLTF_URL} scale={0.95} castShadow={false} receiveShadow />
              </Suspense>
            </AssetErrorBoundary>
            <group />
          </Detailed>
        </group>
      ))}

      {/* 2 Xe Xích Lô đang chạy có bác tài đạp xe & khách ngồi + 1 Xích Lô đỗ bờ sông */}
      <MovingCycloWithDriver
        laneX={-2.5}
        minZ={-24}
        maxZ={26}
        speed={0.07}
        phase={0.15}
        passengerVariant="tourist-woman-hat"
      />
      <MovingCycloWithDriver
        laneX={2.5}
        minZ={-24}
        maxZ={26}
        speed={0.065}
        phase={1.15}
        passengerVariant="ao-dai-nu"
      />
      <HoiAnCyclo position={[-6.8, 0.04, -56.2]} rotationY={Math.PI / 2} />

      {/* Nhiều quầy bán hàng đặc trưng dọc phố */}
      <TraditionalMarketStall
        position={[-5.45, 0.14, 15.2]}
        rotationY={Math.PI / 2}
        kind="lanterns"
        woodMat={woodMat}
        roofMat={roofMat}
      />
      <TraditionalMarketStall
        position={[5.45, 0.14, 4.5]}
        rotationY={-Math.PI / 2}
        kind="food"
        woodMat={woodMat}
        roofMat={roofMat}
      />
      <TraditionalMarketStall
        position={[5.45, 0.14, -6.5]}
        rotationY={-Math.PI / 2}
        kind="pottery"
        woodMat={woodMat}
        roofMat={roofMat}
      />
      <TraditionalMarketStall
        position={[-5.45, 0.14, -17.0]}
        rotationY={Math.PI / 2}
        kind="hats"
        woodMat={woodMat}
        roofMat={roofMat}
      />
      <TraditionalMarketStall
        position={[8.2, 0.04, -61.5]}
        rotationY={0}
        kind="lanterns"
        woodMat={woodMat}
        roofMat={roofMat}
      />
    </group>
  );
});

