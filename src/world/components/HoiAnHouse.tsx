import React, { useEffect, useMemo, useRef } from 'react';
import { Detailed, Text } from '@react-three/drei';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import type { BuildingSpec } from '../../types/game';
import {
  getDarkWoodMaterial,
  getHoiAnWallMaterial,
  getStonePlinthMaterial,
  getYinYangRoofMaterial,
} from '../materials/hoiAnPbrMaterials';
import { registerDynamicEmissive } from '../systems/dayNightCycle';

interface HoiAnHouseProps {
  spec: BuildingSpec;
}

let sharedRoofTileGeo: THREE.CylinderGeometry | null = null;
function getSharedRoofTileGeo(): THREE.CylinderGeometry {
  if (!sharedRoofTileGeo) {
    sharedRoofTileGeo = new THREE.CylinderGeometry(0.11, 0.125, 0.42, 6, 1, false, 0, Math.PI);
    sharedRoofTileGeo.rotateX(Math.PI / 2);
  }
  return sharedRoofTileGeo;
}

const SIGNBOARD_INNER_MAT = new THREE.MeshStandardMaterial({
  color: '#2D1910',
  roughness: 0.68,
  envMapIntensity: 0.25,
});

const INTERIOR_GLOW_MAT = new THREE.MeshStandardMaterial({
  color: '#2A190F',
  emissive: '#C87D32',
  emissiveIntensity: 0.15,
  roughness: 0.88,
});
registerDynamicEmissive(INTERIOR_GLOW_MAT, 0.04, 0.36);

const CORD_MAT = new THREE.MeshStandardMaterial({ color: '#1F1A17', roughness: 0.9 });
const TASSEL_MAT = new THREE.MeshStandardMaterial({ color: '#991B1B', roughness: 0.85 });
const ASSEMBLY_PILLAR_MAT = new THREE.MeshStandardMaterial({
  color: '#6E261E',
  roughness: 0.72,
  envMapIntensity: 0.28,
});
const BALCONY_VINE_LEAF_MAT = new THREE.MeshStandardMaterial({
  color: '#3F6334',
  roughness: 0.9,
  envMapIntensity: 0.25,
});
const BALCONY_BOUGAINVILLEA_MAT = new THREE.MeshStandardMaterial({
  color: '#C8456A',
  roughness: 0.78,
  envMapIntensity: 0.25,
});
const ASSEMBLY_SIGN_MAT = new THREE.MeshStandardMaterial({
  color: '#7A1F16',
  roughness: 0.62,
  envMapIntensity: 0.25,
});
const porchLanternMatCache = new Map<string, THREE.MeshStandardMaterial>();

let sharedPorchLanternGeo: THREE.LatheGeometry | null = null;
function getPorchLanternGeo(): THREE.LatheGeometry {
  if (sharedPorchLanternGeo) return sharedPorchLanternGeo;
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const angle = t * Math.PI;
    const r = Math.max(0.045, Math.sin(angle) * 0.17 + Math.sin(t * Math.PI * 8) * 0.006 * Math.sin(angle));
    pts.push(new THREE.Vector2(r, (t - 0.5) * 0.34));
  }
  sharedPorchLanternGeo = new THREE.LatheGeometry(pts, 12);
  sharedPorchLanternGeo.computeVertexNormals();
  return sharedPorchLanternGeo;
}

function getPorchLanternMat(color: string): THREE.MeshStandardMaterial {
  const cached = porchLanternMatCache.get(color);
  if (cached) return cached;
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.75,
    roughness: 0.55,
    envMapIntensity: 0.2,
  });
  registerDynamicEmissive(mat, 0.18, 1.05);
  porchLanternMatCache.set(color, mat);
  return mat;
}

/**
 * Kiến trúc nhà cổ Hội An nhiều lớp (đã tối ưu LOD + Shared Material + Shadow Pruning):
 * - Nền đá xanh bậc tam cấp, hiên nhà thụt sâu (veranda arcade)
 * - Cột gỗ lim tròn đặt trên chân tảng đá đẽo
 * - Cửa bức bàn khung gỗ chạm khắc + cửa sổ lá sách tầng 2 + lan can con tiện
 * - Mái ngói âm dương có hệ xà gồ rui mè + hàng trăm viên ngói 3D tối ưu qua InstancedMesh
 */
export const HoiAnHouse: React.FC<HoiAnHouseProps> = React.memo(({ spec }) => {
  const { width, depth, height, floors, wallTint, roofTint, hasBalcony, lanternColor, signText } = spec;

  const wallMat = useMemo(() => getHoiAnWallMaterial(wallTint || '#CFA04E'), [wallTint]);
  const roofMat = useMemo(() => getYinYangRoofMaterial(roofTint || '#733B2B'), [roofTint]);
  const woodMat = getDarkWoodMaterial('dark');
  const warmWoodMat = getDarkWoodMaterial('warm');
  const stoneMat = getStonePlinthMaterial();
  const porchLanternMat = getPorchLanternMat(lanternColor || '#E11D48');
  const isAssemblyHall = spec.id === 'house-l3';
  const hasBalconyFlowers =
    floors === 2 && Boolean(hasBalcony) && (spec.id.endsWith('1') || spec.id.endsWith('4') || spec.id.endsWith('6'));
  const pillarMat = isAssemblyHall ? ASSEMBLY_PILLAR_MAT : woodMat;

  const halfH = height / 2;
  const frontZ = depth / 2;
  const recessDepth = 0.85;
  const innerFrontZ = frontZ - recessDepth;

  // Roof geometry dimensions
  const roofPitch = 0.42;
  const roofOverhang = 1.05;
  const slopeRun = depth / 2 + roofOverhang * 0.55;
  const roofHeight = Math.tan(roofPitch) * slopeRun;
  const slopeLen = slopeRun / Math.cos(roofPitch);
  const roofWidth = width + 0.65;

  // Instanced 3D Yin-Yang Roof Tiles (renders ~180 3D curved tiles in 1 draw call)
  const tileMeshRef = useRef<THREE.InstancedMesh>(null);
  const balusterRef = useRef<THREE.InstancedMesh>(null);
  const louverRef = useRef<THREE.InstancedMesh>(null);
  const rafterRef = useRef<THREE.InstancedMesh>(null);
  const pillarRef = useRef<THREE.InstancedMesh>(null);
  const plinthRef = useRef<THREE.InstancedMesh>(null);
  const doorLeavesRef = useRef<THREE.InstancedMesh>(null);
  const stepsRef = useRef<THREE.InstancedMesh>(null);
  const tileGeo = getSharedRoofTileGeo();
  const porchLanternGeo = getPorchLanternGeo();

  const tileMatrices = useMemo(() => {
    const matrices: THREE.Matrix4[] = [];
    const dummy = new THREE.Object3D();
    const cols = Math.max(10, Math.floor(roofWidth / 0.34));
    const rowsPerSlope = 7;

    for (const side of [-1, 1] as const) {
      for (let r = 0; r < rowsPerSlope; r++) {
        const t = (r + 0.5) / rowsPerSlope;
        const localAlongSlope = (t - 0.5) * (slopeLen - 0.2);
        const y = height + 0.24 + (1 - t) * roofHeight * 0.92;
        const z = side * (t * slopeRun * 0.94);

        for (let c = 0; c < cols; c++) {
          const x = -roofWidth / 2 + 0.22 + (c * (roofWidth - 0.44)) / Math.max(1, cols - 1);
          dummy.position.set(x, y, z + (localAlongSlope * 0.01));
          dummy.rotation.set(side * roofPitch, 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          matrices.push(dummy.matrix.clone());
        }
      }
    }
    return matrices;
  }, [roofWidth, slopeLen, height, roofHeight, slopeRun, roofPitch]);

  useEffect(() => {
    const mesh = tileMeshRef.current;
    if (!mesh) return;
    tileMatrices.forEach((mat, i) => mesh.setMatrixAt(i, mat));
    mesh.instanceMatrix.needsUpdate = true;
  }, [tileMatrices]);

  // Veranda column X positions
  const columnXs = [-width * 0.43, -width * 0.16, width * 0.16, width * 0.43];
  const eaveRafterXs = useMemo(() => {
    const count = Math.max(7, Math.floor(width / 1.1));
    return Array.from({ length: count }, (_, i) => -width * 0.46 + (i * width * 0.92) / (count - 1));
  }, [width]);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    if (pillarRef.current && plinthRef.current) {
      columnXs.forEach((px, i) => {
        dummy.position.set(px, 2.02, frontZ - 0.14);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        pillarRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(px, 0.42, frontZ - 0.14);
        dummy.updateMatrix();
        plinthRef.current!.setMatrixAt(i, dummy.matrix);
      });
      pillarRef.current.instanceMatrix.needsUpdate = true;
      plinthRef.current.instanceMatrix.needsUpdate = true;
    }
    if (doorLeavesRef.current) {
      const xs = [-width * 0.2, -width * 0.11, width * 0.11, width * 0.2];
      xs.forEach((dx, idx) => {
        dummy.position.set(dx, 1.6, innerFrontZ + 0.09);
        dummy.rotation.set(0, idx < 2 ? 0.35 : -0.35, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        doorLeavesRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      doorLeavesRef.current.instanceMatrix.needsUpdate = true;
    }
    if (stepsRef.current) {
      const stepData = [
        { y: 0.24, z: frontZ + 0.18, sy: 0.14, sz: 0.28, sx: width * 0.48 },
        { y: 0.17, z: frontZ + 0.4, sy: 0.12, sz: 0.24, sx: width * 0.52 },
        { y: 0.1, z: frontZ + 0.6, sy: 0.1, sz: 0.22, sx: width * 0.56 },
      ];
      stepData.forEach((st, idx) => {
        dummy.position.set(0, st.y, st.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(st.sx, st.sy, st.sz);
        dummy.updateMatrix();
        stepsRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      stepsRef.current.instanceMatrix.needsUpdate = true;
    }
    if (balusterRef.current && floors === 2 && hasBalcony) {
      for (let i = 0; i < 13; i++) {
        const bx = -width * 0.44 + (i * width * 0.88) / 12;
        dummy.position.set(bx, 0.02, 0);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        balusterRef.current.setMatrixAt(i, dummy.matrix);
      }
      balusterRef.current.instanceMatrix.needsUpdate = true;
    }

    if (louverRef.current && floors === 2) {
      let idx = 0;
      const ys = [-0.4, -0.2, 0, 0.2, 0.4];
      for (const wx of [-width * 0.25, width * 0.25]) {
        for (const ly of ys) {
          dummy.position.set(wx, 1.05 + ly, frontZ + 0.09);
          dummy.rotation.set(0.35, 0, 0);
          dummy.updateMatrix();
          louverRef.current.setMatrixAt(idx++, dummy.matrix);
        }
      }
      louverRef.current.instanceMatrix.needsUpdate = true;
    }

    if (rafterRef.current) {
      let idx = 0;
      if (floors === 2) {
        for (const jx of eaveRafterXs) {
          dummy.position.set(jx, 3.5, frontZ + 0.35);
          dummy.rotation.set(0, 0, 0);
          dummy.updateMatrix();
          rafterRef.current.setMatrixAt(idx++, dummy.matrix);
        }
      }
      for (const rx of eaveRafterXs) {
        dummy.position.set(rx, height + 0.12, frontZ + 0.3);
        dummy.rotation.set(roofPitch, 0, 0);
        dummy.updateMatrix();
        rafterRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      rafterRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [eaveRafterXs, floors, frontZ, hasBalcony, height, roofPitch, width]);

  return (
    <group name={spec.id} position={spec.position} rotation={[0, spec.rotationY, 0]}>
      {/* Solid Physics Collider */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider
          args={[width / 2, halfH + 0.5, depth / 2]}
          position={[0, halfH + 0.5, 0]}
        />
      </RigidBody>

      {/* Stepped Granite Foundation & Veranda Deck */}
      <mesh position={[0, 0.11, 0]} material={stoneMat} receiveShadow>
        <boxGeometry args={[width + 0.24, 0.22, depth + 0.24]} />
      </mesh>
      <mesh position={[0, 0.25, frontZ - recessDepth / 2]} material={stoneMat} receiveShadow>
        <boxGeometry args={[width + 0.08, 0.1, recessDepth + 0.28]} />
      </mesh>

      {/* Instanced Bậc tam cấp 3 bậc bằng đá (1 draw call) */}
      <instancedMesh ref={stepsRef} args={[undefined, undefined, 3]} material={stoneMat} receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>

      {/* Main House Core Body (recessed behind ground veranda, full depth on upper floor) */}
      <mesh
        position={[0, 1.85, -recessDepth / 2]}
        material={wallMat}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width, 3.3, depth - recessDepth]} />
      </mesh>

      {/* Side Veranda Cheek Walls (framing the porch arcade) */}
      {[-width / 2 + 0.16, width / 2 - 0.16].map((sx, idx) => (
        <mesh
          key={idx}
          position={[sx, 1.85, frontZ - recessDepth / 2]}
          material={wallMat}
          receiveShadow
        >
          <boxGeometry args={[0.32, 3.3, recessDepth]} />
        </mesh>
      ))}

      {/* Upper Floor Full-Depth Wall */}
      {floors === 2 && (
        <mesh
          position={[0, 4.65, 0]}
          material={wallMat}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[width, height - 3.3, depth]} />
        </mesh>
      )}

      {/* Instanced Veranda Pillars & Stone Plinths (2 draw calls instead of 12) */}
      <instancedMesh ref={plinthRef} args={[undefined, undefined, 4]} material={stoneMat}>
        <cylinderGeometry args={[0.14, 0.17, 0.24, 8]} />
      </instancedMesh>
      <instancedMesh ref={pillarRef} args={[undefined, undefined, 4]} material={pillarMat}>
        <cylinderGeometry args={[0.095, 0.11, 3.0, 10]} />
      </instancedMesh>

      {/* Veranda Header Beam */}
      <mesh position={[0, 3.42, frontZ - 0.14]} material={woodMat} castShadow>
        <boxGeometry args={[width - 0.2, 0.22, 0.22]} />
      </mesh>

      {/* Instanced 4 Recessed Timber Door Leaves (1 draw call) */}
      <instancedMesh ref={doorLeavesRef} args={[undefined, undefined, 4]} material={warmWoodMat}>
        <boxGeometry args={[width * 0.11, 2.52, 0.06]} />
      </instancedMesh>

      {/* Recessed Traditional Multi-Panel Wooden Doors Frame */}
      <group position={[0, 1.68, innerFrontZ + 0.04]}>
        <mesh position={[0, 1.38, 0]} material={woodMat}>
          <boxGeometry args={[width * 0.58, 0.16, 0.16]} />
        </mesh>
        {[-width * 0.28, width * 0.28].map((fx, idx) => (
          <mesh key={idx} position={[fx, 0, 0]} material={woodMat}>
            <boxGeometry args={[0.14, 2.76, 0.16]} />
          </mesh>
        ))}
        <mesh position={[0, -0.05, -0.02]} material={INTERIOR_GLOW_MAT}>
          <planeGeometry args={[width * 0.5, 2.6]} />
        </mesh>
      </group>

      {/* Traditional Carved Wooden Signboard (Bảng hiệu gỗ) */}
      <group position={[0, 3.12, frontZ - 0.04]}>
        <mesh material={woodMat}>
          <boxGeometry args={[2.35, 0.52, 0.08]} />
        </mesh>
        <mesh position={[0, 0, 0.045]} material={isAssemblyHall ? ASSEMBLY_SIGN_MAT : SIGNBOARD_INNER_MAT}>
          <boxGeometry args={[2.18, 0.38, 0.02]} />
        </mesh>
        {signText && (
          <Text
            position={[0, 0, 0.062]}
            fontSize={0.18}
            color="#F5C451"
            anchorX="center"
            anchorY="middle"
            letterSpacing={0.08}
          >
            {signText}
          </Text>
        )}
      </group>

      {/* 1-Story Shophouse Front Awning & Wooden Tea Bench */}
      {floors === 1 && (
        <group>
          <mesh
            position={[0, 3.32, frontZ + 0.32]}
            rotation={[0.32, 0, 0]}
            material={roofMat}
            castShadow
          >
            <boxGeometry args={[width + 0.2, 0.08, 0.85]} />
          </mesh>
          <mesh position={[-width * 0.26, 0.56, frontZ - 0.35]} material={warmWoodMat} castShadow>
            <boxGeometry args={[1.25, 0.08, 0.58]} />
          </mesh>
        </group>
      )}

      {/* 2nd Floor Cantilevered Balcony, Exposed Joists & Louvered Shutters */}
      {floors === 2 && (
        <group position={[0, 3.55, 0]}>
          {/* Balcony Deck */}
          <mesh position={[0, 0.06, frontZ + 0.42]} material={warmWoodMat} castShadow receiveShadow>
            <boxGeometry args={[width + 0.1, 0.1, 0.96]} />
          </mesh>

          {hasBalcony && (
            <group position={[0, 0.5, frontZ + 0.84]}>
              {/* Top & Bottom Handrails */}
              <mesh position={[0, 0.38, 0]} material={woodMat} castShadow>
                <boxGeometry args={[width * 0.94, 0.07, 0.09]} />
              </mesh>
              <mesh position={[0, -0.34, 0]} material={woodMat} castShadow>
                <boxGeometry args={[width * 0.94, 0.06, 0.08]} />
              </mesh>
              {/* Instanced Turned Balusters (1 draw call) */}
              <instancedMesh ref={balusterRef} args={[undefined, undefined, 13]} material={warmWoodMat}>
                <cylinderGeometry args={[0.028, 0.032, 0.72, 6]} />
              </instancedMesh>

              {/* Cascading Bougainvillea Vines on selected 2-story balconies */}
              {hasBalconyFlowers && (
                <group position={[width * 0.28, 0.25, 0.12]}>
                  <mesh position={[0, 0, 0]} material={BALCONY_VINE_LEAF_MAT}>
                    <dodecahedronGeometry args={[0.32, 0]} />
                  </mesh>
                  <mesh position={[-0.25, -0.18, 0.04]} material={BALCONY_VINE_LEAF_MAT}>
                    <dodecahedronGeometry args={[0.24, 0]} />
                  </mesh>
                  <mesh position={[0.08, 0.14, 0.1]} material={BALCONY_BOUGAINVILLEA_MAT}>
                    <icosahedronGeometry args={[0.18, 0]} />
                  </mesh>
                  <mesh position={[-0.22, -0.12, 0.12]} material={BALCONY_BOUGAINVILLEA_MAT}>
                    <icosahedronGeometry args={[0.16, 0]} />
                  </mesh>
                </group>
              )}
            </group>
          )}

          {/* Traditional Circular Medallion Ornament between upper windows */}
          <group position={[0, 1.15, frontZ + 0.04]}>
            <mesh material={woodMat}>
              <torusGeometry args={[0.36, 0.045, 6, 14]} />
            </mesh>
            <mesh material={warmWoodMat}>
              <boxGeometry args={[0.66, 0.05, 0.04]} />
            </mesh>
            <mesh material={warmWoodMat}>
              <boxGeometry args={[0.05, 0.66, 0.04]} />
            </mesh>
          </group>

          {/* Upper Floor Recessed Louvered Windows */}
          {[-width * 0.25, width * 0.25].map((wx, idx) => (
            <group key={idx} position={[wx, 1.05, frontZ + 0.02]}>
              <mesh material={woodMat} castShadow>
                <boxGeometry args={[1.28, 1.48, 0.1]} />
              </mesh>
              <mesh position={[0, 0, 0.03]} material={warmWoodMat}>
                <boxGeometry args={[1.08, 1.28, 0.07]} />
              </mesh>
              <mesh position={[0, -0.78, 0.06]} material={stoneMat}>
                <boxGeometry args={[1.4, 0.1, 0.2]} />
              </mesh>
            </group>
          ))}

          {/* Instanced Louver Slats (1 draw call for both windows) */}
          <instancedMesh ref={louverRef} args={[undefined, undefined, 10]} material={woodMat}>
            <boxGeometry args={[1.02, 0.05, 0.04]} />
          </instancedMesh>
        </group>
      )}

      {/* Pitched Roof Base Deck & Stepped Hoi An Gable Parapets (Tường thu hồi giật cấp) */}
      <group position={[0, height + 0.2, 0]}>
        <mesh
          position={[0, roofHeight / 2, slopeRun / 2]}
          rotation={[roofPitch, 0, 0]}
          material={roofMat}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[roofWidth, 0.12, slopeLen]} />
        </mesh>
        <mesh
          position={[0, roofHeight / 2, -slopeRun / 2]}
          rotation={[-roofPitch, 0, 0]}
          material={roofMat}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[roofWidth, 0.12, slopeLen]} />
        </mesh>

        {/* Stepped Hoi An Side Gable Walls (Bờ tường hồi giật cấp đặc trưng phố cổ) */}
        {[-width / 2 + 0.08, width / 2 - 0.08].map((gx, idx) => (
          <group key={`gable-wall-${idx}`} position={[gx, 0, 0]}>
            <mesh position={[0, roofHeight * 0.42, 0]} material={wallMat} receiveShadow>
              <boxGeometry args={[0.24, roofHeight * 0.85, depth + 0.35]} />
            </mesh>
            <mesh position={[0, roofHeight * 0.92, 0]} material={wallMat}>
              <boxGeometry args={[0.26, roofHeight * 0.35, depth * 0.56]} />
            </mesh>
            <mesh position={[0, roofHeight * 1.14, 0]} material={stoneMat}>
              <boxGeometry args={[0.3, 0.12, depth * 0.58]} />
            </mesh>
          </group>
        ))}

        {/* Ornate Stepped Ridge Beam (Bờ nóc) + End Finials */}
        <mesh position={[0, roofHeight + 0.06, 0]} material={roofMat} castShadow>
          <boxGeometry args={[roofWidth + 0.1, 0.24, 0.26]} />
        </mesh>
        {[-roofWidth / 2, roofWidth / 2].map((fx, idx) => (
          <mesh
            key={idx}
            position={[fx, roofHeight + 0.22, 0]}
            rotation={[0, 0, idx === 0 ? 0.28 : -0.28]}
            material={stoneMat}
          >
            <boxGeometry args={[0.24, 0.26, 0.3]} />
          </mesh>
        ))}
      </group>

      {/* Fine Architectural Details under LOD (Hidden beyond 26m to boost FPS) */}
      <Detailed distances={[0, 26]}>
        <group>
          {/* Instanced Eave Rafters & Balcony Joists (1 draw call) */}
          <instancedMesh
            ref={rafterRef}
            args={[undefined, undefined, eaveRafterXs.length * (floors === 2 ? 2 : 1)]}
            material={woodMat}
          >
            <boxGeometry args={[0.095, 0.12, 1.02]} />
          </instancedMesh>

          {/* Instanced 3D Yin-Yang Roof Tiles (base roof already casts shadow) */}
          <instancedMesh
            ref={tileMeshRef}
            args={[tileGeo, roofMat, tileMatrices.length]}
            receiveShadow
          />

          {/* Porch Hanging Ribbed Silk Lanterns (LatheGeometry, no plain spheres) */}
          {[-width * 0.32, width * 0.32].map((lx, idx) => (
            <group key={idx} position={[lx, 2.9, frontZ + 0.18]}>
              <mesh position={[0, 0.22, 0]} material={CORD_MAT}>
                <cylinderGeometry args={[0.01, 0.01, 0.44, 5]} />
              </mesh>
              <mesh geometry={porchLanternGeo} material={porchLanternMat} />
              <mesh position={[0, -0.26, 0]} material={TASSEL_MAT}>
                <cylinderGeometry args={[0.016, 0.026, 0.16, 6]} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Far LOD: empty group since main roof, walls, balcony & pillars remain visible */}
        <group />
      </Detailed>
    </group>
  );
});
