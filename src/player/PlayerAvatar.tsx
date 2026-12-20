import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { usePlayTogetherStore } from '../systems/playTogetherStore';
import { HoiAnCharacterRig } from '../world/components/HoiAnCharacterRig';
import type { HumanoidAnimState } from '../world/components/HoiAnCharacterRig';

interface PlayerAvatarProps {
  visible: boolean;
  isMoving: boolean;
  speed: number;
  facingYaw: number;
}

const DECK_MAT = new THREE.MeshStandardMaterial({ color: '#EA580C', roughness: 0.45 });
const WHEEL_MAT = new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.6 });

/**
 * Nhân vật du khách 3D dùng hệ thống Play Together (đổi trang phục, nón lá, emote, ván trượt).
 */
export const PlayerAvatar: React.FC<PlayerAvatarProps> = React.memo(
  ({ visible, isMoving, speed, facingYaw }) => {
    const rootRef = useRef<THREE.Group>(null);
    const { equippedVariant, hasHat, activeEmote, skateboardActive } = usePlayTogetherStore();

    useFrame((_, delta) => {
      if (!rootRef.current || !visible) return;
      const currentYaw = rootRef.current.rotation.y;
      let diff = facingYaw - currentYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      rootRef.current.rotation.y += diff * Math.min(1, delta * 12);
    });

    let animState: HumanoidAnimState = !isMoving ? 'idle' : speed > 5.5 ? 'run' : 'walk';
    if (skateboardActive) {
      animState = 'idle';
    } else if (!isMoving && activeEmote !== 'none') {
      animState = activeEmote === 'photo' ? 'photo' : 'pose';
    }

    return (
      <group ref={rootRef} position={[0, -0.8, 0]}>
        <group position={[0, skateboardActive ? 0.08 : 0, 0]}>
          <HoiAnCharacterRig
            variant={equippedVariant}
            animState={animState}
            hasHat={hasHat}
            targetHeight={1.74}
            visible={visible}
            castShadow
          />
        </group>

        {/* 3D Skateboard Mount */}
        {skateboardActive && (
          <group position={[0, 0.04, 0]}>
            <mesh position={[0, 0.02, 0]} material={DECK_MAT} castShadow>
              <boxGeometry args={[0.24, 0.03, 0.72]} />
            </mesh>
            {[
              [-0.1, -0.015, 0.22],
              [0.1, -0.015, 0.22],
              [-0.1, -0.015, -0.22],
              [0.1, -0.015, -0.22],
            ].map((wp, i) => (
              <mesh
                key={i}
                position={wp as [number, number, number]}
                rotation={[0, 0, Math.PI / 2]}
                material={WHEEL_MAT}
              >
                <cylinderGeometry args={[0.03, 0.03, 0.04, 8]} />
              </mesh>
            ))}
          </group>
        )}
      </group>
    );
  },
);
