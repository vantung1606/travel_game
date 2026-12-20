import React from 'react';
import { CylinderCollider, RigidBody } from '@react-three/rapier';
import type { TreeSpec } from '../../types/game';

interface HoiAnTreeProps {
  spec: TreeSpec;
}

export const HoiAnTree: React.FC<HoiAnTreeProps> = ({ spec }) => {
  const { position, scale, variant } = spec;
  const isBougainvillea = variant === 'bougainvillea';

  return (
    <group name={spec.id} position={position} scale={scale}>
      {/* Solid Tree Trunk Collider */}
      <RigidBody type="fixed" colliders={false}>
        <CylinderCollider args={[1.5, 0.28]} position={[0, 1.5, 0]} />
      </RigidBody>

      {/* Stone Planter Ring at Sidewalk */}
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.62, 0.68, 0.28, 12]} />
        <meshStandardMaterial color="#78716C" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.35, 0]} receiveShadow>
        <cylinderGeometry args={[0.54, 0.54, 0.04, 12]} />
        <meshStandardMaterial color="#4A3B2C" roughness={0.95} />
      </mesh>

      {/* Main Trunk */}
      <mesh position={[0, 1.45, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.14, 0.24, 2.6, 10]} />
        <meshStandardMaterial color="#5A4332" roughness={0.92} />
      </mesh>

      {/* Secondary Branches */}
      <mesh position={[0.35, 2.35, 0.12]} rotation={[0.15, 0, -0.55]} castShadow>
        <cylinderGeometry args={[0.06, 0.1, 1.1, 8]} />
        <meshStandardMaterial color="#5A4332" roughness={0.92} />
      </mesh>
      <mesh position={[-0.32, 2.45, -0.15]} rotation={[-0.2, 0, 0.5]} castShadow>
        <cylinderGeometry args={[0.06, 0.1, 1.05, 8]} />
        <meshStandardMaterial color="#5A4332" roughness={0.92} />
      </mesh>

      {/* Layered Foliage Canopy */}
      <mesh position={[0, 3.05, 0]} castShadow receiveShadow>
        <dodecahedronGeometry args={[1.05, 1]} />
        <meshStandardMaterial color="#3E6B3B" roughness={0.85} />
      </mesh>
      <mesh position={[0.65, 2.75, 0.25]} castShadow receiveShadow>
        <dodecahedronGeometry args={[0.72, 1]} />
        <meshStandardMaterial color="#487A42" roughness={0.85} />
      </mesh>
      <mesh position={[-0.6, 2.85, -0.25]} castShadow receiveShadow>
        <dodecahedronGeometry args={[0.76, 1]} />
        <meshStandardMaterial color="#365E33" roughness={0.86} />
      </mesh>

      {/* Hoa Giấy (Bougainvillea) Pink/Magenta Blossoms */}
      {isBougainvillea && (
        <>
          <mesh position={[0.55, 3.15, 0.52]} castShadow>
            <dodecahedronGeometry args={[0.42, 0]} />
            <meshStandardMaterial color="#DB2777" roughness={0.75} />
          </mesh>
          <mesh position={[-0.5, 3.2, 0.38]} castShadow>
            <dodecahedronGeometry args={[0.38, 0]} />
            <meshStandardMaterial color="#EC4899" roughness={0.75} />
          </mesh>
          <mesh position={[0.1, 3.6, -0.35]} castShadow>
            <dodecahedronGeometry args={[0.4, 0]} />
            <meshStandardMaterial color="#BE185D" roughness={0.75} />
          </mesh>
        </>
      )}
    </group>
  );
};
