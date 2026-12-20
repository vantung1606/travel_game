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

/**
 * Nhân vật du khách 3D dùng hệ thống Play Together (đổi trang phục, nón lá, emote trực tiếp).
 */
export const PlayerAvatar: React.FC<PlayerAvatarProps> = React.memo(
  ({ visible, isMoving, speed, facingYaw }) => {
    const rootRef = useRef<THREE.Group>(null);
    const { equippedVariant, hasHat, activeEmote } = usePlayTogetherStore();

    useFrame((_, delta) => {
      if (!rootRef.current || !visible) return;
      const currentYaw = rootRef.current.rotation.y;
      let diff = facingYaw - currentYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      rootRef.current.rotation.y += diff * Math.min(1, delta * 12);
    });

    let animState: HumanoidAnimState = !isMoving ? 'idle' : speed > 5.5 ? 'run' : 'walk';
    if (!isMoving && activeEmote !== 'none') {
      animState = activeEmote === 'photo' ? 'photo' : 'pose';
    }

    return (
      <group ref={rootRef} position={[0, -0.8, 0]}>
        <HoiAnCharacterRig
          variant={equippedVariant}
          animState={animState}
          hasHat={hasHat}
          targetHeight={1.74}
          visible={visible}
          castShadow
        />
      </group>
    );
  },
);
