import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { RigidBody, CuboidCollider } from '@react-three/rapier';
import { Detailed, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { AssetErrorBoundary, GltfModel } from '../../utils/gltfAssetLoader';
import {
  getCobbleStreetMaterial,
  getDarkWoodMaterial,
  getSidewalkMaterial,
  getStonePlinthMaterial,
} from '../materials/hoiAnPbrMaterials';

const BENCH_GLTF_URL = '/models/painted_wooden_bench/painted_wooden_bench.gltf';
const PLANTER_GLTF_URL = '/models/potted_plant_02/potted_plant_02.gltf';
const LAMP_GLTF_URL = '/models/street_lamp_01/street_lamp_01.gltf';

useGLTF.preload(BENCH_GLTF_URL);
useGLTF.preload(PLANTER_GLTF_URL);
useGLTF.preload(LAMP_GLTF_URL);

interface StreetEnvironmentProps {
  streetLength: number;
  streetWidth: number;
}

const BENCH_Z_POSITIONS = [-24, -6, 12, 28];
const PLANTER_Z_POSITIONS = [-32, -16, 2, 20, 34];
const LAMP_Z_POSITIONS = [-36, -18, 0, 18, 36];

function CurbStonesInstanced({
  streetLength,
  streetHalfWidth,
  stoneMat,
}: {
  streetLength: number;
  streetHalfWidth: number;
  stoneMat: THREE.MeshStandardMaterial;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const stoneLen = 1.15;
  const gap = 0.04;
  const step = stoneLen + gap;
  const countPerSide = Math.floor(streetLength / step);
  const totalCount = countPerSide * 2;

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    let idx = 0;

    for (const side of [-1, 1]) {
      const x = side * (streetHalfWidth + 0.09);
      for (let i = 0; i < countPerSide; i++) {
        const z = -streetLength / 2 + step * 0.5 + i * step;
        dummy.position.set(x, 0.075, z);
        dummy.rotation.set(0, 0, ((i % 3) - 1) * 0.008);
        dummy.scale.set(1, 0.96 + (i % 4) * 0.02, 1);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx++, dummy.matrix);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [countPerSide, step, streetHalfWidth, streetLength]);

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, totalCount]}
      material={stoneMat}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[0.18, 0.15, stoneLen]} />
    </instancedMesh>
  );
}

function WoodenBench({
  position,
  rotationY,
  woodMat,
  ironMat,
}: {
  position: [number, number, number];
  rotationY: number;
  woodMat: THREE.MeshStandardMaterial;
  ironMat: THREE.MeshStandardMaterial;
}) {
  const fallbackBench = (
    <group>
      {[-0.12, 0, 0.12].map((zOff, i) => (
        <mesh key={`seat-${i}`} position={[0, 0.44, zOff]} material={woodMat} castShadow receiveShadow>
          <boxGeometry args={[1.4, 0.035, 0.095]} />
        </mesh>
      ))}
      {[0.64, 0.78].map((yOff, i) => (
        <mesh
          key={`back-${i}`}
          position={[0, yOff, -0.18]}
          rotation={[-0.15, 0, 0]}
          material={woodMat}
          castShadow
        >
          <boxGeometry args={[1.4, 0.09, 0.032]} />
        </mesh>
      ))}
      {[-0.56, 0.56].map((xOff, i) => (
        <group key={`leg-${i}`} position={[xOff, 0, 0]}>
          <mesh position={[0, 0.22, 0.14]} material={ironMat} castShadow>
            <boxGeometry args={[0.05, 0.44, 0.05]} />
          </mesh>
          <mesh position={[0, 0.42, -0.17]} material={ironMat} castShadow>
            <boxGeometry args={[0.05, 0.84, 0.05]} />
          </mesh>
        </group>
      ))}
    </group>
  );

  return (
    <RigidBody type="fixed" position={position} rotation={[0, rotationY, 0]} colliders={false}>
      <CuboidCollider args={[0.62, 0.45, 0.28]} position={[0, 0.45, 0]} />
      <Detailed distances={[0, 28]}>
        <AssetErrorBoundary fallback={fallbackBench}>
          <Suspense fallback={fallbackBench}>
            <GltfModel url={BENCH_GLTF_URL} scale={1.12} castShadow receiveShadow />
          </Suspense>
        </AssetErrorBoundary>
        {fallbackBench}
      </Detailed>
    </RigidBody>
  );
}

function TerracottaPlanter({
  position,
  clayMat,
  soilMat,
  leafMat,
}: {
  position: [number, number, number];
  clayMat: THREE.MeshStandardMaterial;
  soilMat: THREE.MeshStandardMaterial;
  leafMat: THREE.MeshStandardMaterial;
}) {
  const fallbackPlanter = (
    <group>
      <mesh position={[0, 0.26, 0]} material={clayMat} castShadow receiveShadow>
        <cylinderGeometry args={[0.3, 0.21, 0.52, 14]} />
      </mesh>
      <mesh position={[0, 0.5, 0]} material={soilMat}>
        <cylinderGeometry args={[0.27, 0.27, 0.03, 12]} />
      </mesh>
      <mesh position={[0, 0.72, 0]} material={leafMat} castShadow>
        <dodecahedronGeometry args={[0.28, 1]} />
      </mesh>
    </group>
  );

  return (
    <RigidBody type="fixed" position={position} colliders={false}>
      <CuboidCollider args={[0.32, 0.45, 0.32]} position={[0, 0.45, 0]} />
      <Detailed distances={[0, 16]}>
        <AssetErrorBoundary fallback={fallbackPlanter}>
          <Suspense fallback={fallbackPlanter}>
            <GltfModel url={PLANTER_GLTF_URL} scale={1.38} castShadow={false} receiveShadow />
          </Suspense>
        </AssetErrorBoundary>
        {fallbackPlanter}
      </Detailed>
    </RigidBody>
  );
}

function VintageStreetLamp({
  position,
  ironMat,
  glassMat,
  side,
}: {
  position: [number, number, number];
  ironMat: THREE.MeshStandardMaterial;
  glassMat: THREE.MeshStandardMaterial;
  side: -1 | 1;
}) {
  const armDir = side === -1 ? 1 : -1;
  const fallbackLamp = (
    <group>
      <mesh position={[0, 1.85, 0]} material={ironMat} castShadow>
        <cylinderGeometry args={[0.045, 0.075, 2.9, 10]} />
      </mesh>
      <mesh position={[armDir * 0.48, 3.12, 0]} material={glassMat}>
        <cylinderGeometry args={[0.1, 0.08, 0.22, 6]} />
      </mesh>
    </group>
  );

  return (
    <RigidBody type="fixed" position={position} colliders={false}>
      <CuboidCollider args={[0.16, 1.9, 0.16]} position={[0, 1.9, 0]} />
      <Detailed distances={[0, 22]}>
        <AssetErrorBoundary fallback={fallbackLamp}>
          <Suspense fallback={fallbackLamp}>
            <GltfModel
              url={LAMP_GLTF_URL}
              rotation={[0, side === -1 ? Math.PI / 2 : -Math.PI / 2, 0]}
              scale={0.95}
              castShadow={false}
              receiveShadow
            />
          </Suspense>
        </AssetErrorBoundary>
        {fallbackLamp}
      </Detailed>
    </RigidBody>
  );
}

export const StreetEnvironment: React.FC<StreetEnvironmentProps> = React.memo(
  ({ streetLength, streetWidth }) => {
  const sidewalkWidth = 2.6;
  const halfW = streetWidth / 2;
  const sidewalkCenterOffset = halfW + sidewalkWidth / 2;

  const cobbleMat = useMemo(() => getCobbleStreetMaterial(), []);
  const sidewalkMat = useMemo(() => getSidewalkMaterial(), []);
  const stoneMat = useMemo(() => getStonePlinthMaterial(), []);
  const woodMat = useMemo(() => getDarkWoodMaterial('dark'), []);

  const ironMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#2A2C2E',
        roughness: 0.48,
        metalness: 0.72,
      }),
    [],
  );

  const drainMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#524E47',
        roughness: 0.92,
        metalness: 0.05,
      }),
    [],
  );

  const clayMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#9C523B',
        roughness: 0.85,
        metalness: 0.02,
      }),
    [],
  );

  const soilMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#3B2D22',
        roughness: 0.98,
      }),
    [],
  );

  const leafMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#3E6132',
        roughness: 0.86,
      }),
    [],
  );

  const lampGlassMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#FFF0C2',
        emissive: '#FFBB55',
        emissiveIntensity: 0.9,
        roughness: 0.3,
      }),
    [],
  );

  const outerGroundMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#5E684B',
        roughness: 0.96,
      }),
    [],
  );

  return (
    <group>
      {/* Main ground physics collider */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[60, 0.25, 65]} position={[0, -0.25, 0]} />
        {/* Left & right sidewalk colliders */}
        <CuboidCollider
          args={[sidewalkWidth / 2, 0.07, streetLength / 2]}
          position={[-sidewalkCenterOffset, 0.07, 0]}
        />
        <CuboidCollider
          args={[sidewalkWidth / 2, 0.07, streetLength / 2]}
          position={[sidewalkCenterOffset, 0.07, 0]}
        />

        {/* Street boundary barrier at south end (north opens to Chua Cau & Hoai River) */}
        <CuboidCollider args={[14, 2.5, 0.4]} position={[0, 2.5, streetLength / 2 + 0.5]} />
      </RigidBody>

      {/* Outer terrain base (ends at z = -45 so Chua Cau canal & Hoai River remain visible) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 15]} material={outerGroundMat} receiveShadow>
        <planeGeometry args={[120, 120]} />
      </mesh>

      {/* Cobblestone street */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} material={cobbleMat} receiveShadow>
        <planeGeometry args={[streetWidth, streetLength]} />
      </mesh>

      {/* Recessed stone drainage gutters along both curbs */}
      {[-1, 1].map((side) => (
        <mesh
          key={`drain-${side}`}
          position={[side * (halfW - 0.18), 0.008, 0]}
          material={drainMat}
          receiveShadow
        >
          <boxGeometry args={[0.32, 0.016, streetLength]} />
        </mesh>
      ))}

      {/* Left & Right raised sidewalks */}
      <mesh position={[-sidewalkCenterOffset, 0.07, 0]} material={sidewalkMat} receiveShadow>
        <boxGeometry args={[sidewalkWidth, 0.14, streetLength]} />
      </mesh>
      <mesh position={[sidewalkCenterOffset, 0.07, 0]} material={sidewalkMat} receiveShadow>
        <boxGeometry args={[sidewalkWidth, 0.14, streetLength]} />
      </mesh>

      {/* Individual 3D curb stones */}
      <CurbStonesInstanced
        streetLength={streetLength}
        streetHalfWidth={halfW}
        stoneMat={stoneMat}
      />

      {/* Street benches */}
      {BENCH_Z_POSITIONS.map((z, idx) => {
        const side = idx % 2 === 0 ? -1 : 1;
        return (
          <WoodenBench
            key={`bench-${idx}`}
            position={[side * (halfW + 0.72), 0.14, z]}
            rotationY={side === -1 ? Math.PI / 2 : -Math.PI / 2}
            woodMat={woodMat}
            ironMat={ironMat}
          />
        );
      })}

      {/* Terracotta planters */}
      {PLANTER_Z_POSITIONS.map((z, idx) => {
        const side = idx % 2 === 0 ? 1 : -1;
        return (
          <TerracottaPlanter
            key={`planter-${idx}`}
            position={[side * (halfW + 1.85), 0.14, z]}
            clayMat={clayMat}
            soilMat={soilMat}
            leafMat={leafMat}
          />
        );
      })}

      {/* Vintage Hoi An streetlamps */}
      {LAMP_Z_POSITIONS.map((z, idx) => (
        <group key={`lamps-${idx}`}>
          <VintageStreetLamp
            position={[-(halfW + 0.35), 0.14, z]}
            ironMat={ironMat}
            glassMat={lampGlassMat}
            side={-1}
          />
          <VintageStreetLamp
            position={[halfW + 0.35, 0.14, z + 9]}
            ironMat={ironMat}
            glassMat={lampGlassMat}
            side={1}
          />
        </group>
      ))}
    </group>
  );
});
