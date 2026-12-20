import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface PlayerAvatarProps {
  visible: boolean;
  isMoving: boolean;
  speed: number;
  facingYaw: number;
}

/**
 * Nhân vật du khách 3D có hoạt ảnh bước chân và đánh tay theo tốc độ di chuyển.
 * Tự ẩn khi chuyển sang góc nhìn thứ nhất (First Person).
 */
export const PlayerAvatar: React.FC<PlayerAvatarProps> = ({
  visible,
  isMoving,
  speed,
  facingYaw,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }, delta) => {
    if (!rootRef.current) return;

    // Smoothly turn avatar toward movement direction
    const currentYaw = rootRef.current.rotation.y;
    let diff = facingYaw - currentYaw;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    rootRef.current.rotation.y += diff * Math.min(1, delta * 12);

    const t = clock.getElapsedTime() * (speed > 5.5 ? 11 : 7.5);
    const swing = isMoving ? Math.sin(t) * 0.55 : 0;

    if (leftLegRef.current) leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, swing, 0.25);
    if (rightLegRef.current) rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, -swing, 0.25);
    if (leftArmRef.current) leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, -swing * 0.75, 0.25);
    if (rightArmRef.current) rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, swing * 0.75, 0.25);
  });

  if (!visible) return null;

  return (
    <group ref={rootRef} position={[0, -0.8, 0]}>
      {/* Head */}
      <mesh position={[0, 1.52, 0]} castShadow>
        <sphereGeometry args={[0.17, 14, 12]} />
        <meshStandardMaterial color="#E6B89C" roughness={0.65} />
      </mesh>

      {/* Vietnamese Conical Hat (Nón Lá) */}
      <mesh position={[0, 1.72, 0]} castShadow>
        <coneGeometry args={[0.3, 0.18, 18]} />
        <meshStandardMaterial color="#E2C792" roughness={0.85} />
      </mesh>

      {/* Linen Shirt Torso */}
      <mesh position={[0, 1.08, 0]} castShadow>
        <boxGeometry args={[0.42, 0.56, 0.24]} />
        <meshStandardMaterial color="#F4EFE6" roughness={0.8} />
      </mesh>

      {/* Travel Backpack */}
      <mesh position={[0, 1.1, -0.17]} castShadow>
        <boxGeometry args={[0.32, 0.42, 0.14]} />
        <meshStandardMaterial color="#9A482B" roughness={0.85} />
      </mesh>

      {/* Left & Right Arms */}
      <mesh ref={leftArmRef} position={[-0.28, 1.08, 0]} castShadow>
        <boxGeometry args={[0.12, 0.48, 0.12]} />
        <meshStandardMaterial color="#E6B89C" roughness={0.7} />
      </mesh>
      <mesh ref={rightArmRef} position={[0.28, 1.08, 0]} castShadow>
        <boxGeometry args={[0.12, 0.48, 0.12]} />
        <meshStandardMaterial color="#E6B89C" roughness={0.7} />
      </mesh>

      {/* Left & Right Legs */}
      <mesh ref={leftLegRef} position={[-0.11, 0.42, 0]} castShadow>
        <boxGeometry args={[0.15, 0.72, 0.16]} />
        <meshStandardMaterial color="#334155" roughness={0.82} />
      </mesh>
      <mesh ref={rightLegRef} position={[0.11, 0.42, 0]} castShadow>
        <boxGeometry args={[0.15, 0.72, 0.16]} />
        <meshStandardMaterial color="#334155" roughness={0.82} />
      </mesh>
    </group>
  );
};

