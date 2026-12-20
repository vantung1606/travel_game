import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { HoiAnCharacterRig } from '../world/components/HoiAnCharacterRig';
import type { HumanoidAnimState } from '../world/components/HoiAnCharacterRig';

interface PlayerAvatarProps {
  visible: boolean;
  isMoving: boolean;
  speed: number;
  facingYaw: number;
}

/**
 * Nhân vật du khách 3D dùng hệ thống khớp giải phẫu mượt mà & Nón Lá Hội An.
 */
export const PlayerAvatar: React.FC<PlayerAvatarProps> = React.memo(
  ({ visible, isMoving, speed, facingYaw }) => {
    const rootRef = useRef<THREE.Group>(null);

    useFrame((_, delta) => {
      if (!rootRef.current || !visible) return;
      const currentYaw = rootRef.current.rotation.y;
      let diff = facingYaw - currentYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      rootRef.current.rotation.y += diff * Math.min(1, delta * 12);
    });

    const animState: HumanoidAnimState = !isMoving ? 'idle' : speed > 5.5 ? 'run' : 'walk';

    return (
      <group ref={rootRef} position={[0, -0.8, 0]}>
        <HoiAnCharacterRig
          variant="tourist-backpacker"
          animState={animState}
          shirtColor="#1D4ED8"
          pantsColor="#334155"
          hasHat
          targetHeight={1.74}
          visible={visible}
          castShadow
        />
      </group>
    );
  },
);
