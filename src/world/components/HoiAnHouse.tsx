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
  color: '#24160E',
  emissive: '#D97706',
  emissiveIntensity: 0.32,
  roughness: 0.85,
});
registerDynamicEmissive(INTERIOR_GLOW_MAT, 0.08, 0.82);

const CORD_MAT = new THREE.MeshStandardMaterial({ color: '#1F1A17', roughness: 0.9 });
const COLLAR_MAT = new THREE.MeshStandardMaterial({ color: '#2D1B12', roughness: 0.7 });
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

function getPorchLanternMat(color: string): THREE.MeshStandardMaterial {
  const cached = porchLanternMatCache.get(color);
  if (cached) return cached;
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.92,
    roughness: 0.5,
    envMapIntensity: 0.2,
  });
  registerDynamicEmissive(mat, 0.2, 1.28);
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
  const tileGeo = getSharedRoofTileGeo();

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
      <mesh position={[0, 0.11, 0]} material={stoneMat} castShadow receiveShadow>
        <boxGeometry args={[width + 0.24, 0.22, depth + 0.24]} />
      </mesh>
      <mesh position={[0, 0.25, frontZ - recessDepth / 2]} material={stoneMat} receiveShadow>
        <boxGeometry args={[width + 0.08, 0.1, recessDepth + 0.28]} />
      </mesh>

      {/* Bậc tam cấp 3 bậc bằng đá trước hiên chính */}
      {[
        { y: 0.24, z: frontZ + 0.18, h: 0.14, d: 0.28, w: width * 0.48 },
        { y: 0.17, z: frontZ + 0.4, h: 0.12, d: 0.24, w: width * 0.52 },
        { y: 0.1, z: frontZ + 0.6, h: 0.1, d: 0.22, w: width * 0.56 },
      ].map((step, idx) => (
        <mesh
          key={`tam-cap-${idx}`}
          position={[0, step.y, step.z]}
          material={stoneMat}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[step.w, step.h, step.d]} />
        </mesh>
      ))}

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
          castShadow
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

      {/* Turned Wooden Veranda Pillars + Stone Plinths + Corbel Brackets */}
      {columnXs.map((px, idx) => (
        <group key={idx} position={[px, 0.3, frontZ - 0.14]}>
          {/* Carved Stone Base (Chân tảng) */}
          <mesh position={[0, 0.12, 0]} material={stoneMat} castShadow receiveShadow>
            <cylinderGeometry args={[0.14, 0.17, 0.24, 10]} />
          </mesh>
          {/* Turned Ironwood Shaft (Red lacquered for Assembly Hall) */}
          <mesh position={[0, 1.72, 0]} material={pillarMat} castShadow receiveShadow>
            <cylinderGeometry args={[0.095, 0.11, 3.0, 12]} />
          </mesh>
          {/* Top Wooden Bracket (Kẻ truyền) */}
          <mesh position={[0, 3.12, -0.25]} material={woodMat} castShadow>
            <boxGeometry args={[0.16, 0.18, 0.68]} />
          </mesh>
        </group>
      ))}

      {/* Veranda Header Beam */}
      <mesh position={[0, 3.42, frontZ - 0.14]} material={woodMat} castShadow>
        <boxGeometry args={[width - 0.2, 0.22, 0.22]} />
      </mesh>

      {/* Recessed Traditional Multi-Panel Wooden Doors (Cửa bức bàn) */}
      <group position={[0, 1.68, innerFrontZ + 0.04]}>
        {/* Outer Heavy Timber Frame */}
        <mesh position={[0, 1.38, 0]} material={woodMat} castShadow>
          <boxGeometry args={[width * 0.58, 0.16, 0.16]} />
        </mesh>
        {[-width * 0.28, width * 0.28].map((fx, idx) => (
          <mesh key={idx} position={[fx, 0, 0]} material={woodMat} castShadow>
            <boxGeometry args={[0.14, 2.76, 0.16]} />
          </mesh>
        ))}

        {/* Warm Interior Glow Backdrop */}
        <mesh position={[0, -0.05, -0.02]} material={INTERIOR_GLOW_MAT}>
          <planeGeometry args={[width * 0.5, 2.6]} />
        </mesh>

        {/* 4 Recessed Timber Door Leaves (partially open at sides) */}
        {[-width * 0.2, -width * 0.11, width * 0.11, width * 0.2].map((dx, idx) => (
          <mesh
            key={idx}
            position={[dx, -0.08, 0.05]}
            rotation={[0, idx < 2 ? 0.35 : -0.35, 0]}
            material={warmWoodMat}
            castShadow
          >
            <boxGeometry args={[width * 0.11, 2.52, 0.06]} />
          </mesh>
        ))}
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

      {/* Pitched Roof Base Deck (Always visible at all LOD distances) */}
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

      {/* Fine Architectural Details under LOD (Hidden beyond 42m to boost FPS) */}
      <Detailed distances={[0, 42]}>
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

          {/* Porch Hanging Silk Lanterns */}
          {[-width * 0.32, width * 0.32].map((lx, idx) => (
            <group key={idx} position={[lx, 2.9, frontZ + 0.18]}>
              <mesh position={[0, 0.22, 0]} material={CORD_MAT}>
                <cylinderGeometry args={[0.01, 0.01, 0.44, 5]} />
              </mesh>
              <mesh position={[0, 0.13, 0]} material={COLLAR_MAT}>
                <cylinderGeometry args={[0.07, 0.09, 0.05, 8]} />
              </mesh>
              <mesh scale={[1, 1.12, 1]} material={porchLanternMat}>
                <sphereGeometry args={[0.17, 10, 8]} />
              </mesh>
              <mesh position={[0, -0.26, 0]} material={TASSEL_MAT}>
                <cylinderGeometry args={[0.018, 0.03, 0.16, 6]} />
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
