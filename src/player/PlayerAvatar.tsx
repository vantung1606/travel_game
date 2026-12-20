import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { HumanoidActor } from '../world/components/HumanoidActor';
import type { HumanoidAnimState } from '../world/components/HumanoidActor';

interface PlayerAvatarProps {
  visible: boolean;
  isMoving: boolean;
  speed: number;
  facingYaw: number;
}

/**
 * Nhân vật du khách 3D dùng mô hình Humanoid GLB (readyplayer.me.glb, MIT License)
 * kết hợp bộ xương animation Idle/Walk/Run và Nón Lá Việt Nam.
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
        <HumanoidActor
          modelUrl="/models/characters/readyplayer.me.glb"
          animState={animState}
          stripMixamoPrefix
          tintHex="#2B4C7E"
          hasConicalHat
          targetHeight={1.74}
          visible={visible}
          castShadow
        />
      </group>
    );
  },
);
