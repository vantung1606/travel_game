import React, { useMemo } from 'react';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import type { BuildingSpec } from '../../types/game';
import {
  createDarkWoodMaterial,
  createHoiAnWallMaterial,
  createYinYangRoofMaterial,
} from '../materials/hoiAnPbrMaterials';

interface HoiAnHouseProps {
  spec: BuildingSpec;
}

export const HoiAnHouse: React.FC<HoiAnHouseProps> = ({ spec }) => {
  const { width, depth, height, floors, wallTint, roofTint, hasBalcony, lanternColor } = spec;

  const wallMat = useMemo(() => createHoiAnWallMaterial(wallTint || '#DDA94B'), [wallTint]);
  const roofMat = useMemo(() => createYinYangRoofMaterial(roofTint || '#7C3E2D'), [roofTint]);
  const woodMat = useMemo(() => createDarkWoodMaterial(), []);

  const halfH = height / 2;
  const roofHeight = 1.65;
  const roofOverhang = 0.95;
  const frontZ = depth / 2;

  return (
    <group name={spec.id} position={spec.position} rotation={[0, spec.rotationY, 0]}>
      {/* Solid Physics Body for House Footprint */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider
          args={[width / 2, halfH + 0.5, depth / 2]}
          position={[0, halfH + 0.5, 0]}
        />
      </RigidBody>

      {/* Stone Foundation Plinth */}
      <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
        <boxGeometry args={[width + 0.14, 0.32, depth + 0.14]} />
        <meshStandardMaterial color="#6B655D" roughness={0.9} />
      </mesh>

      {/* Main Weathered Yellow Plaster Walls */}
      <mesh position={[0, halfH + 0.16, 0]} material={wallMat} castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
      </mesh>

      {/* Ground Floor Wooden Veranda Pillars */}
      {[-width * 0.42, -width * 0.16, width * 0.16, width * 0.42].map((px, idx) => (
        <mesh
          key={idx}
          position={[px, 1.85, frontZ + 0.16]}
          material={woodMat}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.16, 3.4, 0.16]} />
        </mesh>
      ))}

      {/* Wooden Shopfront Doors (Folded Open / Recessed Panels) */}
      <mesh position={[0, 1.65, frontZ + 0.03]} material={woodMat} castShadow receiveShadow>
        <boxGeometry args={[width * 0.56, 2.75, 0.1]} />
      </mesh>

      {/* Warm Interior Doorway Glow Backdrop */}
      <mesh position={[0, 1.55, frontZ + 0.09]}>
        <planeGeometry args={[width * 0.36, 2.45]} />
        <meshStandardMaterial
          color="#2B1B12"
          emissive="#D97706"
          emissiveIntensity={0.22}
          roughness={0.8}
        />
      </mesh>

      {/* Wooden Signboard Above Door */}
      <mesh position={[0, 3.25, frontZ + 0.18]} material={woodMat} castShadow>
        <boxGeometry args={[2.2, 0.46, 0.08]} />
      </mesh>

      {/* Second Floor Wooden Balcony & Louvered Shutters */}
      {floors === 2 && (
        <group position={[0, 3.7, 0]}>
          {/* Eave / Balcony Floor Slab */}
          <mesh position={[0, 0, frontZ + 0.45]} material={woodMat} castShadow receiveShadow>
            <boxGeometry args={[width + 0.15, 0.14, 0.95]} />
          </mesh>

          {hasBalcony && (
            <group position={[0, 0.45, frontZ + 0.88]}>
              {/* Top Rail */}
              <mesh material={woodMat} castShadow>
                <boxGeometry args={[width * 0.92, 0.08, 0.08]} />
              </mesh>
              {/* Balusters */}
              {Array.from({ length: 11 }).map((_, idx) => {
                const bx = -width * 0.42 + (idx * width * 0.84) / 10;
                return (
                  <mesh key={idx} position={[bx, -0.22, 0]} material={woodMat} castShadow>
                    <boxGeometry args={[0.05, 0.44, 0.05]} />
                  </mesh>
                );
              })}
            </group>
          )}

          {/* Upper Wooden Windows / Shutters */}
          {[-width * 0.24, width * 0.24].map((wx, idx) => (
            <mesh key={idx} position={[wx, 0.85, frontZ + 0.04]} material={woodMat} castShadow>
              <boxGeometry args={[1.15, 1.35, 0.1]} />
            </mesh>
          ))}
        </group>
      )}

      {/* Pitched Yin-Yang Clay Tiled Roof (Front & Back Slopes) */}
      <group position={[0, height + 0.16, 0]}>
        {/* Front Roof Slope */}
        <mesh
          position={[0, roofHeight / 2, (depth + roofOverhang) / 4]}
          rotation={[0.42, 0, 0]}
          material={roofMat}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[width + 0.5, 0.14, depth * 0.62 + roofOverhang]} />
        </mesh>

        {/* Back Roof Slope */}
        <mesh
          position={[0, roofHeight / 2, -(depth + roofOverhang) / 4]}
          rotation={[-0.42, 0, 0]}
          material={roofMat}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[width + 0.5, 0.14, depth * 0.62 + roofOverhang]} />
        </mesh>

        {/* Roof Ridge Beam */}
        <mesh position={[0, roofHeight - 0.12, 0]} material={roofMat} castShadow>
          <boxGeometry args={[width + 0.56, 0.22, 0.24]} />
        </mesh>
      </group>

      {/* Pair of Porch Lanterns Hanging Under Eave */}
      {[-width * 0.34, width * 0.34].map((lx, idx) => (
        <group key={idx} position={[lx, 2.95, frontZ + 0.55]}>
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.01, 0.01, 0.4, 6]} />
            <meshStandardMaterial color="#1F1A17" />
          </mesh>
          <mesh castShadow>
            <sphereGeometry args={[0.2, 14, 12]} />
            <meshStandardMaterial
              color={lanternColor || '#E11D48'}
              emissive={lanternColor || '#E11D48'}
              emissiveIntensity={0.85}
              roughness={0.45}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
};
