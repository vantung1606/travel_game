import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { Detailed, useGLTF } from '@react-three/drei';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { AssetErrorBoundary, GltfModel } from '../../utils/gltfAssetLoader';
import {
  createLeafClusterMaterial,
  getDarkWoodMaterial,
  getYinYangRoofMaterial,
} from '../materials/hoiAnPbrMaterials';
import { registerDynamicEmissive } from '../systems/dayNightCycle';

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

/**
 * Giàn hoa giấy rủ tự nhiên dọc các cột/mái hiên nhà cổ (chỉ tốn 2 Draw Calls bằng InstancedMesh).
 */
function InstancedBougainvilleaTrellises() {
  const leafRef = useRef<THREE.InstancedMesh>(null);
  const flowerRef = useRef<THREE.InstancedMesh>(null);

  const spots = useMemo(
    () => [
      { x: -4.95, y: 3.35, z: 27.5 },
      { x: 4.95, y: 3.35, z: 27.0 },
      { x: -4.95, y: 3.35, z: 24.2 },
      { x: 4.95, y: 3.35, z: 23.8 },
      { x: -4.95, y: 3.35, z: 14.0 },
      { x: 4.95, y: 3.35, z: 13.5 },
      { x: -4.95, y: 3.35, z: 3.2 },
      { x: 4.95, y: 3.35, z: 2.8 },
      { x: -4.95, y: 3.35, z: -4.5 },
      { x: 4.95, y: 3.35, z: -5.2 },
      { x: -4.95, y: 3.35, z: -15.5 },
      { x: 4.95, y: 3.35, z: -16.0 },
      { x: -4.95, y: 3.35, z: -25.0 },
      { x: 4.95, y: 3.35, z: -25.8 },
    ],
    [],
  );

  const leavesPerSpot = 14;
  const flowersPerSpot = 16;

  useEffect(() => {
    const dummy = new THREE.Object3D();
    let lIdx = 0;
    let fIdx = 0;

    spots.forEach((sp, sIdx) => {
      const inward = sp.x < 0 ? 1 : -1;
      for (let i = 0; i < leavesPerSpot; i++) {
        const drop = (i / leavesPerSpot) * 1.45;
        const spreadZ = Math.sin(i * 1.7 + sIdx) * 0.45;
        const spreadX = inward * (0.05 + Math.cos(i * 1.3) * 0.14);
        dummy.position.set(sp.x + spreadX, sp.y - drop, sp.z + spreadZ);
        dummy.rotation.set(i * 0.6, i * 1.1, i * 0.4);
        dummy.scale.set(0.22, 0.14, 0.08);
        dummy.updateMatrix();
        leafRef.current?.setMatrixAt(lIdx++, dummy.matrix);
      }
      for (let j = 0; j < flowersPerSpot; j++) {
        const drop = (j / flowersPerSpot) * 1.55;
        const spreadZ = Math.cos(j * 1.9 + sIdx) * 0.48;
        const spreadX = inward * (0.08 + Math.sin(j * 1.5) * 0.16);
        dummy.position.set(sp.x + spreadX, sp.y - drop, sp.z + spreadZ);
        dummy.rotation.set(j * 0.8, j * 1.4, j * 0.5);
        dummy.scale.set(0.14, 0.1, 0.07);
        dummy.updateMatrix();
        flowerRef.current?.setMatrixAt(fIdx++, dummy.matrix);
      }
    });

    if (leafRef.current) leafRef.current.instanceMatrix.needsUpdate = true;
    if (flowerRef.current) flowerRef.current.instanceMatrix.needsUpdate = true;
  }, [spots]);

  const leafMat = createLeafClusterMaterial(false);
  const flowerMat = createLeafClusterMaterial(true);

  return (
    <group name="hoi-an-bougainvillea-trellises">
      <instancedMesh
        ref={leafRef}
        args={[undefined, undefined, spots.length * leavesPerSpot]}
        material={leafMat}
      >
        <planeGeometry args={[2.1, 2.1]} />
      </instancedMesh>
      <instancedMesh
        ref={flowerRef}
        args={[undefined, undefined, spots.length * flowersPerSpot]}
        material={flowerMat}
      >
        <planeGeometry args={[2.0, 2.0]} />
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

      {/* 3 Xe Xích Lô Hội An */}
      <HoiAnCyclo position={[-4.55, 0.14, 21.0]} rotationY={0.18} />
      <HoiAnCyclo position={[4.55, 0.14, -12.0]} rotationY={Math.PI - 0.15} />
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

