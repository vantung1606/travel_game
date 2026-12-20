import React, { useMemo } from 'react';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import {
  createCobbleStreetMaterial,
  createSidewalkMaterial,
} from '../materials/hoiAnPbrMaterials';

interface StreetEnvironmentProps {
  streetLength: number;
  streetWidth: number;
}

export const StreetEnvironment: React.FC<StreetEnvironmentProps> = ({
  streetLength,
  streetWidth,
}) => {
  const streetMat = useMemo(() => createCobbleStreetMaterial(), []);
  const sidewalkMat = useMemo(() => createSidewalkMaterial(), []);

  const halfW = streetWidth / 2;
  const sidewalkWidth = 2.6;
  const halfLen = streetLength / 2;

  return (
    <group name="HoiAnStreetEnvironment">
      {/* Main Solid Ground Physics Collider */}
      <RigidBody type="fixed" colliders={false} friction={1.1}>
        <CuboidCollider args={[60, 0.5, 65]} position={[0, -0.5, 0]} />

        {/* Invisible Street Boundary Walls so player stays inside playable prototype zone */}
        <CuboidCollider args={[1, 4, halfLen]} position={[-12.5, 2, 0]} />
        <CuboidCollider args={[1, 4, halfLen]} position={[12.5, 2, 0]} />
        <CuboidCollider args={[14, 4, 1]} position={[0, 2, halfLen - 2]} />
        <CuboidCollider args={[14, 4, 1]} position={[0, 2, -halfLen + 2]} />
      </RigidBody>

      {/* Outer Earth Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} receiveShadow>
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial color="#6D6353" roughness={0.95} />
      </mesh>

      {/* Main Cobblestone Street */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.005, 0]}
        material={streetMat}
        receiveShadow
      >
        <planeGeometry args={[streetWidth, streetLength]} />
      </mesh>

      {/* Left & Right Raised Sidewalks */}
      {[-1, 1].map((side) => {
        const xCenter = side * (halfW + sidewalkWidth / 2);
        const curbX = side * (halfW + 0.08);
        return (
          <group key={side}>
            <mesh
              position={[xCenter, 0.06, 0]}
              material={sidewalkMat}
              receiveShadow
              castShadow
            >
              <boxGeometry args={[sidewalkWidth, 0.12, streetLength]} />
            </mesh>
            {/* Granite Stone Curb */}
            <mesh position={[curbX, 0.065, 0]} receiveShadow castShadow>
              <boxGeometry args={[0.16, 0.13, streetLength]} />
              <meshStandardMaterial color="#78716C" roughness={0.82} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

