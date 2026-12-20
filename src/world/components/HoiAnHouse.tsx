import React, { useEffect, useMemo, useRef } from 'react';
import { Detailed, Text } from '@react-three/drei';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import type { BuildingSpec } from '../../types/game';
import {
  getDarkWoodMaterial,
  getHoiAnWallMaterial,
  getStonePlinthMaterial,
  getTraditionalDoorMaterial,
  getWainscotStoneMaterial,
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

let sharedEaveTileCapGeo: THREE.CylinderGeometry | null = null;
function getSharedEaveTileCapGeo(): THREE.CylinderGeometry {
  if (!sharedEaveTileCapGeo) {
    sharedEaveTileCapGeo = new THREE.CylinderGeometry(0.085, 0.095, 0.24, 7);
    sharedEaveTileCapGeo.rotateX(Math.PI / 2);
  }
  return sharedEaveTileCapGeo;
}

const SIGNBOARD_INNER_MAT = new THREE.MeshStandardMaterial({
  color: '#2D1910',
  roughness: 0.68,
  envMapIntensity: 0.25,
});

const INTERIOR_GLOW_MAT = new THREE.MeshStandardMaterial({
  color: '#1C110B',
  emissive: '#B86B28',
  emissiveIntensity: 0.12,
  roughness: 0.92,
});
registerDynamicEmissive(INTERIOR_GLOW_MAT, 0.03, 0.24);

const WINDOW_TRIM_MAT = new THREE.MeshStandardMaterial({
  color: '#E6D9BE',
  roughness: 0.88,
  envMapIntensity: 0.22,
});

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
  registerDynamicEmissive(mat, 0.18, 1.0);
  porchLanternMatCache.set(color, mat);
  return mat;
}

/**
 * Kiến trúc nhà cổ Hội An chân thực:
 * - Chân tường đá xanh rêu cổ, bậc tam cấp đá, hàng hiên thụt sâu
 * - Cửa bức bàn 4 cánh có song gỗ thoáng + panô nổi (PBR texture riêng)
 * - Phào chỉ phân tầng, tường thu hồi giật cấp, diềm ngói âm dương nhô mép mái
 * - Khung cửa sổ tầng 2 viền vôi nổi, cửa chớp lá sách, lan can con tiện & hoa giấy
 */
export const HoiAnHouse: React.FC<HoiAnHouseProps> = React.memo(({ spec }) => {
  const { width, depth, height, floors, wallTint, roofTint, hasBalcony, lanternColor, signText } = spec;

  const wallMat = useMemo(() => getHoiAnWallMaterial(wallTint || '#CFA04E'), [wallTint]);
  const roofMat = useMemo(() => getYinYangRoofMaterial(roofTint || '#733B2B'), [roofTint]);
  const woodMat = getDarkWoodMaterial('dark');
  const warmWoodMat = getDarkWoodMaterial('warm');
  const doorMat = getTraditionalDoorMaterial();
  const stoneMat = getStonePlinthMaterial();
  const wainscotMat = getWainscotStoneMaterial();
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

  const tileMeshRef = useRef<THREE.InstancedMesh>(null);
  const eaveCapsRef = useRef<THREE.InstancedMesh>(null);
  const balusterRef = useRef<THREE.InstancedMesh>(null);
  const louverRef = useRef<THREE.InstancedMesh>(null);
  const rafterRef = useRef<THREE.InstancedMesh>(null);
  const pillarRef = useRef<THREE.InstancedMesh>(null);
  const plinthRef = useRef<THREE.InstancedMesh>(null);
  const doorLeavesRef = useRef<THREE.InstancedMesh>(null);
  const stepsRef = useRef<THREE.InstancedMesh>(null);

  const tileGeo = getSharedRoofTileGeo();
  const eaveCapGeo = getSharedEaveTileCapGeo();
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
          dummy.position.set(x, y, z + localAlongSlope * 0.01);
          dummy.rotation.set(side * roofPitch, 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          matrices.push(dummy.matrix.clone());
        }
      }
    }
    return matrices;
  }, [roofWidth, slopeLen, height, roofHeight, slopeRun, roofPitch]);

  const eaveCapCount = Math.max(16, Math.floor(roofWidth / 0.34));

  useEffect(() => {
    if (tileMeshRef.current) {
      tileMatrices.forEach((mat, i) => tileMeshRef.current!.setMatrixAt(i, mat));
      tileMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    const dummy = new THREE.Object3D();
    if (eaveCapsRef.current) {
      const eaveY = floors === 1 ? 3.16 : height + 0.14;
      const eaveZ = floors === 1 ? frontZ + 0.72 : slopeRun * 0.96;
      for (let i = 0; i < eaveCapCount; i++) {
        const x = -roofWidth / 2 + 0.22 + (i * (roofWidth - 0.44)) / Math.max(1, eaveCapCount - 1);
        dummy.position.set(x, eaveY, eaveZ);
        dummy.rotation.set(roofPitch, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        eaveCapsRef.current.setMatrixAt(i, dummy.matrix);
      }
      eaveCapsRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [tileMatrices, eaveCapCount, floors, frontZ, height, roofPitch, roofWidth, slopeRun]);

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
        dummy.scale.set(1, 1, 1);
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
      const xs = [-width * 0.2, -width * 0.1, width * 0.1, width * 0.2];
      xs.forEach((dx, idx) => {
        dummy.position.set(dx, 1.6, innerFrontZ + 0.08);
        dummy.rotation.set(0, idx < 2 ? 0.22 : -0.22, 0);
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
        dummy.scale.set(1, 1, 1);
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
          dummy.scale.set(1, 1, 1);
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
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          rafterRef.current.setMatrixAt(idx++, dummy.matrix);
        }
      }
      for (const rx of eaveRafterXs) {
        dummy.position.set(rx, height + 0.12, frontZ + 0.3);
        dummy.rotation.set(roofPitch, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        rafterRef.current.setMatrixAt(idx++, dummy.matrix);
      }
      rafterRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [eaveRafterXs, floors, frontZ, hasBalcony, height, innerFrontZ, roofPitch, width]);

  return (
    <group name={spec.id} position={spec.position} rotation={[0, spec.rotationY, 0]}>
      {/* Solid Physics Collider */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[width / 2, halfH + 0.5, depth / 2]} position={[0, halfH + 0.5, 0]} />
      </RigidBody>

      {/* Stepped Granite Foundation & Veranda Deck */}
      <mesh position={[0, 0.11, 0]} material={stoneMat} receiveShadow>
        <boxGeometry args={[width + 0.24, 0.22, depth + 0.24]} />
      </mesh>
      <mesh position={[0, 0.25, frontZ - recessDepth / 2]} material={stoneMat} receiveShadow>
        <boxGeometry args={[width + 0.08, 0.1, recessDepth + 0.28]} />
      </mesh>

      {/* Instanced Bậc tam cấp 3 bậc bằng đá */}
      <instancedMesh ref={stepsRef} args={[undefined, undefined, 3]} material={stoneMat} receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>

      {/* Main House Core Body + Stone Moss Wainscoting (Chân tường đá rêu) */}
      <mesh position={[0, 1.85, -recessDepth / 2]} material={wallMat} castShadow receiveShadow>
        <boxGeometry args={[width, 3.3, depth - recessDepth]} />
      </mesh>
      <mesh position={[0, 0.48, -recessDepth / 2]} material={wainscotMat} receiveShadow>
        <boxGeometry args={[width + 0.06, 0.54, depth - recessDepth + 0.06]} />
      </mesh>

      {/* Side Veranda Cheek Walls + Stone Base */}
      {[-width / 2 + 0.16, width / 2 - 0.16].map((sx, idx) => (
        <group key={idx} position={[sx, 0, frontZ - recessDepth / 2]}>
          <mesh position={[0, 1.85, 0]} material={wallMat} receiveShadow>
            <boxGeometry args={[0.32, 3.3, recessDepth]} />
          </mesh>
          <mesh position={[0, 0.48, 0]} material={wainscotMat} receiveShadow>
            <boxGeometry args={[0.36, 0.54, recessDepth + 0.06]} />
          </mesh>
        </group>
      ))}

      {/* Upper Floor Full-Depth Wall + Horizontal Belt Molding (Phào chỉ phân tầng) */}
      {floors === 2 && (
        <>
          <mesh position={[0, 4.65, 0]} material={wallMat} castShadow receiveShadow>
            <boxGeometry args={[width, height - 3.3, depth]} />
          </mesh>
          <mesh position={[0, 3.45, frontZ + 0.03]} material={WINDOW_TRIM_MAT}>
            <boxGeometry args={[width + 0.12, 0.1, 0.1]} />
          </mesh>
        </>
      )}

      {/* Instanced Veranda Pillars & Stone Plinths */}
      <instancedMesh ref={plinthRef} args={[undefined, undefined, 4]} material={stoneMat}>
        <cylinderGeometry args={[0.14, 0.17, 0.24, 8]} />
      </instancedMesh>
      <instancedMesh ref={pillarRef} args={[undefined, undefined, 4]} material={pillarMat}>
        <cylinderGeometry args={[0.095, 0.11, 3.0, 10]} />
      </instancedMesh>

      {/* Veranda Header Beam */}
      <mesh position={[0, 3.42, frontZ - 0.14]} material={woodMat}>
        <boxGeometry args={[width - 0.2, 0.22, 0.22]} />
      </mesh>

      {/* Instanced 4 Recessed Traditional Door Leaves (Song gỗ & Panô thật) */}
      <instancedMesh ref={doorLeavesRef} args={[undefined, undefined, 4]} material={doorMat}>
        <boxGeometry args={[width * 0.115, 2.52, 0.06]} />
      </instancedMesh>

      {/* Door Outer Frame & Deep Interior Shadow */}
      <group position={[0, 1.68, innerFrontZ + 0.04]}>
        <mesh position={[0, 1.38, 0]} material={woodMat}>
          <boxGeometry args={[width * 0.58, 0.16, 0.16]} />
        </mesh>
        {[-width * 0.28, width * 0.28].map((fx, idx) => (
          <mesh key={idx} position={[fx, 0, 0]} material={woodMat}>
            <boxGeometry args={[0.14, 2.76, 0.16]} />
          </mesh>
        ))}
        <mesh position={[0, -0.05, -0.04]} material={INTERIOR_GLOW_MAT}>
          <planeGeometry args={[width * 0.5, 2.6]} />
        </mesh>
      </group>

      {/* Traditional Carved Wooden Signboard */}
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
          <mesh position={[0, 3.32, frontZ + 0.32]} rotation={[0.32, 0, 0]} material={roofMat} castShadow>
            <boxGeometry args={[width + 0.2, 0.08, 0.85]} />
          </mesh>
          <mesh position={[-width * 0.26, 0.56, frontZ - 0.35]} material={warmWoodMat}>
            <boxGeometry args={[1.25, 0.08, 0.58]} />
          </mesh>
        </group>
      )}

      {/* 2nd Floor Cantilevered Balcony, Molded Windows & Louvered Shutters */}
      {floors === 2 && (
        <group position={[0, 3.55, 0]}>
          <mesh position={[0, 0.06, frontZ + 0.42]} material={warmWoodMat} receiveShadow>
            <boxGeometry args={[width + 0.1, 0.1, 0.96]} />
          </mesh>

          {hasBalcony && (
            <group position={[0, 0.5, frontZ + 0.84]}>
              <mesh position={[0, 0.38, 0]} material={woodMat}>
                <boxGeometry args={[width * 0.94, 0.07, 0.09]} />
              </mesh>
              <mesh position={[0, -0.34, 0]} material={woodMat}>
                <boxGeometry args={[width * 0.94, 0.06, 0.08]} />
              </mesh>
              <instancedMesh ref={balusterRef} args={[undefined, undefined, 13]} material={warmWoodMat}>
                <cylinderGeometry args={[0.028, 0.032, 0.72, 6]} />
              </instancedMesh>

              {hasBalconyFlowers && (
                <group position={[width * 0.28, 0.25, 0.12]}>
                  <mesh position={[0, 0, 0]} material={BALCONY_VINE_LEAF_MAT}>
                    <sphereGeometry args={[0.3, 7, 6]} />
                  </mesh>
                  <mesh position={[-0.25, -0.18, 0.04]} material={BALCONY_VINE_LEAF_MAT}>
                    <sphereGeometry args={[0.22, 7, 6]} />
                  </mesh>
                  <mesh position={[0.08, 0.14, 0.1]} material={BALCONY_BOUGAINVILLEA_MAT}>
                    <sphereGeometry args={[0.16, 6, 5]} />
                  </mesh>
                  <mesh position={[-0.22, -0.12, 0.12]} material={BALCONY_BOUGAINVILLEA_MAT}>
                    <sphereGeometry args={[0.14, 6, 5]} />
                  </mesh>
                </group>
              )}
            </group>
          )}

          {/* Circular Medallion Ornament */}
          <group position={[0, 1.15, frontZ + 0.04]}>
            <mesh material={WINDOW_TRIM_MAT}>
              <torusGeometry args={[0.38, 0.055, 6, 14]} />
            </mesh>
            <mesh material={warmWoodMat}>
              <boxGeometry args={[0.66, 0.05, 0.04]} />
            </mesh>
            <mesh material={warmWoodMat}>
              <boxGeometry args={[0.05, 0.66, 0.04]} />
            </mesh>
          </group>

          {/* Upper Floor Windows with Molded Lime Plaster Surrounds */}
          {[-width * 0.25, width * 0.25].map((wx, idx) => (
            <group key={idx} position={[wx, 1.05, frontZ + 0.02]}>
              <mesh position={[0, 0, -0.01]} material={WINDOW_TRIM_MAT}>
                <boxGeometry args={[1.44, 1.64, 0.06]} />
              </mesh>
              <mesh material={woodMat}>
                <boxGeometry args={[1.28, 1.48, 0.1]} />
              </mesh>
              <mesh position={[0, 0, 0.03]} material={warmWoodMat}>
                <boxGeometry args={[1.08, 1.28, 0.07]} />
              </mesh>
              <mesh position={[0, -0.8, 0.06]} material={stoneMat}>
                <boxGeometry args={[1.48, 0.11, 0.22]} />
              </mesh>
            </group>
          ))}

          <instancedMesh ref={louverRef} args={[undefined, undefined, 10]} material={woodMat}>
            <boxGeometry args={[1.02, 0.05, 0.04]} />
          </instancedMesh>
        </group>
      )}

      {/* Pitched Roof Base Deck & Stepped Hoi An Gable Parapets */}
      <group position={[0, height + 0.2, 0]}>
        <mesh position={[0, roofHeight / 2, slopeRun / 2]} rotation={[roofPitch, 0, 0]} material={roofMat} castShadow receiveShadow>
          <boxGeometry args={[roofWidth, 0.12, slopeLen]} />
        </mesh>
        <mesh position={[0, roofHeight / 2, -slopeRun / 2]} rotation={[-roofPitch, 0, 0]} material={roofMat} castShadow receiveShadow>
          <boxGeometry args={[roofWidth, 0.12, slopeLen]} />
        </mesh>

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

        <mesh position={[0, roofHeight + 0.06, 0]} material={roofMat} castShadow>
          <boxGeometry args={[roofWidth + 0.1, 0.24, 0.26]} />
        </mesh>
        {[-roofWidth / 2, roofWidth / 2].map((fx, idx) => (
          <mesh key={idx} position={[fx, roofHeight + 0.22, 0]} rotation={[0, 0, idx === 0 ? 0.28 : -0.28]} material={stoneMat}>
            <boxGeometry args={[0.24, 0.26, 0.3]} />
          </mesh>
        ))}
      </group>

      {/* Instanced Eave Roof Tile Caps (Ngói diềm nhô mép mái, 1 draw call) */}
      <instancedMesh ref={eaveCapsRef} args={[eaveCapGeo, roofMat, eaveCapCount]} />

      {/* Fine Architectural Details under LOD */}
      <Detailed distances={[0, 28]}>
        <group>
          <instancedMesh
            ref={rafterRef}
            args={[undefined, undefined, eaveRafterXs.length * (floors === 2 ? 2 : 1)]}
            material={woodMat}
          >
            <boxGeometry args={[0.095, 0.12, 1.02]} />
          </instancedMesh>

          <instancedMesh ref={tileMeshRef} args={[tileGeo, roofMat, tileMatrices.length]} receiveShadow />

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

        <group />
      </Detailed>
    </group>
  );
});
