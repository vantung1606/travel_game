import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { LanternSpec, TimeOfDay } from '../../types/game';

interface HoiAnLanternProps {
  spec: LanternSpec;
  timeOfDay: TimeOfDay;
}

export const HoiAnLantern: React.FC<HoiAnLanternProps> = ({ spec, timeOfDay }) => {
  const groupRef = useRef<THREE.Group>(null);
  const scale = spec.scale ?? 1;
  const phase = (spec.position[0] + spec.position[2]) * 0.4;
  const isGolden = timeOfDay === 'golden-hour';

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.rotation.z = Math.sin(t * 1.3 + phase) * 0.045;
    groupRef.current.rotation.x = Math.cos(t * 1.1 + phase) * 0.03;
  });

  return (
    <group position={spec.position}>
      {/* Overhead Support Cable */}
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.7, 6]} />
        <meshStandardMaterial color="#1E1B18" roughness={0.7} />
      </mesh>

      <group ref={groupRef} scale={scale}>
        {/* Top Wooden Cap */}
        <mesh position={[0, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.12, 0.06, 12]} />
          <meshStandardMaterial color="#2D1B12" roughness={0.6} />
        </mesh>

        {/* Silk Lantern Body */}
        <mesh castShadow>
          <sphereGeometry args={[0.25, 16, 14]} />
          <meshStandardMaterial
            color={spec.color}
            emissive={spec.color}
            emissiveIntensity={isGolden ? 1.35 : 0.7}
            roughness={0.45}
          />
        </mesh>

        {/* Bottom Cap & Tassel */}
        <mesh position={[0, -0.22, 0]}>
          <cylinderGeometry args={[0.12, 0.08, 0.06, 12]} />
          <meshStandardMaterial color="#2D1B12" roughness={0.6} />
        </mesh>
        <mesh position={[0, -0.36, 0]}>
          <cylinderGeometry args={[0.025, 0.04, 0.22, 8]} />
          <meshStandardMaterial color="#B91C1C" roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
};
