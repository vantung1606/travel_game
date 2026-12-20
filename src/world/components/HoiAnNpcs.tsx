import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { NpcSpec } from '../../types/game';
import { HOI_AN_NPCS } from '../data/hoiAnNpcs';
import { getDarkWoodMaterial } from '../materials/hoiAnPbrMaterials';
import { getLatestTimeSnapshot, registerDynamicEmissive } from '../systems/dayNightCycle';

// Shared geometries across all NPCs (zero duplicate buffers)
const HEAD_GEO = new THREE.SphereGeometry(0.165, 12, 10);
const HAT_GEO = new THREE.ConeGeometry(0.3, 0.17, 14);
const TORSO_GEO = new THREE.BoxGeometry(0.4, 0.54, 0.22);
const ARM_GEO = new THREE.BoxGeometry(0.11, 0.46, 0.11);
const LEG_GEO = new THREE.BoxGeometry(0.14, 0.7, 0.15);

const SKIN_MAT = new THREE.MeshStandardMaterial({ color: '#E6B89C', roughness: 0.7 });
const HAT_MAT = new THREE.MeshStandardMaterial({ color: '#E2C792', roughness: 0.86 });
const STALL_BASKET_MAT = new THREE.MeshStandardMaterial({ color: '#B48248', roughness: 0.88 });
const STALL_LANTERN_MAT = new THREE.MeshStandardMaterial({
  color: '#F59E0B',
  emissive: '#FF9E2C',
  emissiveIntensity: 0.7,
  roughness: 0.45,
});
registerDynamicEmissive(STALL_LANTERN_MAT, 0.15, 1.35);
const colorMatCache = new Map<string, THREE.MeshStandardMaterial>();

function getColorMaterial(hex: string): THREE.MeshStandardMaterial {
  const cached = colorMatCache.get(hex);
  if (cached) return cached;
  const mat = new THREE.MeshStandardMaterial({
    color: hex,
    roughness: 0.82,
    metalness: 0.02,
    envMapIntensity: 0.28,
  });
  colorMatCache.set(hex, mat);
  return mat;
}

const MAX_ACTIVE_NPC_DIST_SQ = 48 * 48;

interface NpcAgentProps {
  spec: NpcSpec;
  activeChatNpcId: string | null;
  npcPosRegistry: React.MutableRefObject<Record<string, THREE.Vector3>>;
}

const NpcAgent: React.FC<NpcAgentProps> = React.memo(
  ({ spec, activeChatNpcId, npcPosRegistry }) => {
    const groupRef = useRef<THREE.Group>(null);
    const leftLegRef = useRef<THREE.Mesh>(null);
    const rightLegRef = useRef<THREE.Mesh>(null);
    const leftArmRef = useRef<THREE.Mesh>(null);
    const rightArmRef = useRef<THREE.Mesh>(null);

    const wpIndexRef = useRef(0);
    const posRef = useRef(new THREE.Vector3(...spec.waypoints[0]));
    const targetVecRef = useRef(new THREE.Vector3());
    const phaseRef = useRef(spec.id.length * 0.9);

    const shirtMat = getColorMaterial(spec.shirtColor);
    const pantsMat = getColorMaterial(spec.pantsColor);
    const woodMat = getDarkWoodMaterial('warm');
    const isVendor = spec.role === 'vendor';

    useFrame(({ camera, clock }, delta) => {
      const group = groupRef.current;
      if (!group) return;

      const cur = posRef.current;
      npcPosRegistry.current[spec.id] = cur;

      // Distance culling beyond 48m to preserve FPS
      const distSq = cur.distanceToSquared(camera.position);
      if (distSq > MAX_ACTIVE_NPC_DIST_SQ) {
        if (group.visible) group.visible = false;
        return;
      }
      if (!group.visible) group.visible = true;

      const { phase } = getLatestTimeSnapshot();
      const isEveningFestival = phase === 'sunset' || phase === 'night';
      const isTalkingToPlayer = activeChatNpcId === spec.id;
      let isWalking = false;

      // Dynamic schedule: at night, tourists gather near Hoai River / Chua Cau; speed slows slightly
      const activeSpeed = isEveningFestival
        ? spec.role === 'local'
          ? spec.speed * 0.75
          : spec.speed * 0.9
        : spec.speed;

      if (!isTalkingToPlayer && activeSpeed > 0 && spec.waypoints.length > 1) {
        const nextWp = spec.waypoints[(wpIndexRef.current + 1) % spec.waypoints.length];
        targetVecRef.current.set(nextWp[0], nextWp[1], nextWp[2]);
        const toTarget = targetVecRef.current.sub(cur);
        const dist = toTarget.length();

        if (dist < 0.25) {
          wpIndexRef.current = (wpIndexRef.current + 1) % spec.waypoints.length;
        } else {
          isWalking = true;
          toTarget.normalize();
          const step = Math.min(dist, activeSpeed * delta);
          cur.addScaledVector(toTarget, step);

          const desiredYaw = Math.atan2(toTarget.x, toTarget.z);
          let diff = desiredYaw - group.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          group.rotation.y += diff * Math.min(1, delta * 6);
        }
      } else if (isTalkingToPlayer) {
        // Turn gently toward the player when interacting
        const dx = camera.position.x - cur.x;
        const dz = camera.position.z - cur.z;
        const desiredYaw = Math.atan2(dx, dz);
        let diff = desiredYaw - group.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        group.rotation.y += diff * Math.min(1, delta * 8);
      } else if (isVendor) {
        // Vendors face the main street
        const faceStreetYaw = cur.x < 0 ? Math.PI / 2 : -Math.PI / 2;
        group.rotation.y = faceStreetYaw;
      }

      group.position.copy(cur);

      // Limb animation (walk cycle or subtle idle/greeting wave)
      const t = clock.getElapsedTime() + phaseRef.current;
      const swing = isWalking ? Math.sin(t * 6.5) * 0.45 : 0;

      if (leftLegRef.current) leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, swing, 0.2);
      if (rightLegRef.current) rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, -swing, 0.2);
      if (leftArmRef.current) leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, -swing * 0.7, 0.2);
      if (rightArmRef.current) {
        const rightTarget = isTalkingToPlayer ? -0.45 + Math.sin(t * 4) * 0.15 : swing * 0.7;
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, rightTarget, 0.2);
      }
    });

    return (
      <group ref={groupRef} position={spec.waypoints[0]}>
        {/* Head */}
        <mesh position={[0, 1.48, 0]} geometry={HEAD_GEO} material={SKIN_MAT} castShadow />
        {/* Nón lá */}
        {spec.hasHat && (
          <mesh position={[0, 1.67, 0]} geometry={HAT_GEO} material={HAT_MAT} castShadow />
        )}
        {/* Torso */}
        <mesh position={[0, 1.05, 0]} geometry={TORSO_GEO} material={shirtMat} castShadow />
        {/* Arms */}
        <mesh ref={leftArmRef} position={[-0.27, 1.05, 0]} geometry={ARM_GEO} material={SKIN_MAT} />
        <mesh ref={rightArmRef} position={[0.27, 1.05, 0]} geometry={ARM_GEO} material={SKIN_MAT} />
        {/* Legs */}
        <mesh ref={leftLegRef} position={[-0.1, 0.39, 0]} geometry={LEG_GEO} material={pantsMat} castShadow />
        <mesh ref={rightLegRef} position={[0.1, 0.39, 0]} geometry={LEG_GEO} material={pantsMat} castShadow />

        {/* Small wooden vendor stall / bamboo baskets beside vendors */}
        {isVendor && (
          <group position={[0.68, 0, 0.25]}>
            <mesh position={[0, 0.35, 0]} material={woodMat} castShadow receiveShadow>
              <boxGeometry args={[0.72, 0.7, 0.52]} />
            </mesh>
            <mesh position={[-0.16, 0.76, 0]} material={STALL_BASKET_MAT}>
              <cylinderGeometry args={[0.18, 0.14, 0.16, 10]} />
            </mesh>
            <mesh position={[0.18, 0.76, 0]} material={STALL_BASKET_MAT}>
              <cylinderGeometry args={[0.16, 0.12, 0.16, 10]} />
            </mesh>
            {/* Stall lantern that lights up at night */}
            <mesh position={[0, 1.32, 0]} material={STALL_LANTERN_MAT}>
              <sphereGeometry args={[0.12, 8, 8]} />
            </mesh>
          </group>
        )}
      </group>
    );
  },
);

export interface HoiAnNpcsProps {
  activeChatNpcId: string | null;
  npcPosRegistry: React.MutableRefObject<Record<string, THREE.Vector3>>;
}

export const HoiAnNpcs: React.FC<HoiAnNpcsProps> = React.memo(
  ({ activeChatNpcId, npcPosRegistry }) => {
    useThree(); // ensure inside R3F context
    return (
      <group name="hoi-an-npcs">
        {HOI_AN_NPCS.map((npc) => (
          <NpcAgent
            key={npc.id}
            spec={npc}
            activeChatNpcId={activeChatNpcId}
            npcPosRegistry={npcPosRegistry}
          />
        ))}
      </group>
    );
  },
);

