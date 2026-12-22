import React, { useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { CapsuleCollider, RapierRigidBody, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import type { CharacterVariantId, NpcSpec } from '../../types/game';
import { HOI_AN_NPCS } from '../data/hoiAnNpcs';
import { getDarkWoodMaterial } from '../materials/hoiAnPbrMaterials';
import { getLatestTimeSnapshot, registerDynamicEmissive } from '../systems/dayNightCycle';
import { HoiAnCharacterRig } from './HoiAnCharacterRig';
import type { HumanoidAnimState } from './HoiAnCharacterRig';

const STALL_BASKET_MAT = new THREE.MeshStandardMaterial({ color: '#B48248', roughness: 0.88 });
const STALL_LANTERN_MAT = new THREE.MeshStandardMaterial({
  color: '#F59E0B',
  emissive: '#FF9E2C',
  emissiveIntensity: 0.7,
  roughness: 0.45,
});
registerDynamicEmissive(STALL_LANTERN_MAT, 0.15, 1.35);

const MAX_ACTIVE_NPC_DIST_SQ = 34 * 34;

function resolveVariant(spec: NpcSpec): CharacterVariantId {
  if (spec.modelVariant) return spec.modelVariant;
  if (spec.role === 'vendor') return 'ba-ba-vendor';
  if (spec.role === 'local') return 'local-elder';
  if (spec.role === 'kid') return 'kid-girl';
  return 'tourist-backpacker';
}

interface NpcAgentProps {
  spec: NpcSpec;
  index: number;
  activeChatNpcId: string | null;
  playerPositionRef: React.MutableRefObject<THREE.Vector3>;
  npcPosRegistry: React.MutableRefObject<Record<string, THREE.Vector3>>;
}

const NpcAgent: React.FC<NpcAgentProps> = React.memo(
  ({ spec, index, activeChatNpcId, playerPositionRef, npcPosRegistry }) => {
    const rigidRef = useRef<RapierRigidBody>(null);
    const visualRef = useRef<THREE.Group>(null);
    const wpIndexRef = useRef(0);
    const posRef = useRef(new THREE.Vector3(...spec.waypoints[0]));
    const targetVecRef = useRef(new THREE.Vector3());
    const [animState, setAnimState] = useState<HumanoidAnimState>('idle');
    const [inRange, setInRange] = useState(true);
    const lastAnimRef = useRef<HumanoidAnimState>('idle');
    const lastInRangeRef = useRef(true);

    const variant = useMemo(() => resolveVariant(spec), [spec]);
    const woodMat = getDarkWoodMaterial('warm');
    const isVendor = spec.role === 'vendor';
    const isPatrol = spec.speed > 0 && spec.waypoints.length > 1 && !spec.behavior?.includes('pair');

    useFrame(({ camera }, delta) => {
      const visual = visualRef.current;
      if (!visual) return;

      const cur = posRef.current;
      npcPosRegistry.current[spec.id] = cur;

      // Distance culling beyond 44m to save GPU cost
      const distSq = cur.distanceToSquared(camera.position);
      const nowInRange = distSq <= MAX_ACTIVE_NPC_DIST_SQ;
      if (nowInRange !== lastInRangeRef.current) {
        lastInRangeRef.current = nowInRange;
        setInRange(nowInRange);
      }
      if (!nowInRange) return;

      const { phase } = getLatestTimeSnapshot();
      const isEveningFestival = phase === 'sunset' || phase === 'night';
      const isTalkingToPlayer = activeChatNpcId === spec.id;
      let nextAnim: HumanoidAnimState = 'idle';

      const activeSpeed = isEveningFestival
        ? spec.role === 'local'
          ? spec.speed * 0.78
          : spec.speed * 0.92
        : spec.speed;

      const rotateToward = (tx: number, tz: number, speedFactor = 7) => {
        const dx = tx - cur.x;
        const dz = tz - cur.z;
        const desiredYaw = Math.atan2(dx, dz);
        let diff = desiredYaw - visual.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        visual.rotation.y += diff * Math.min(1, delta * speedFactor);
      };

      if (isTalkingToPlayer) {
        nextAnim = 'agree';
        rotateToward(camera.position.x, camera.position.z, 8);
      } else if (spec.behavior === 'photo-shooter') {
        nextAnim = 'photo';
        if (spec.lookAtPos) rotateToward(spec.lookAtPos[0], spec.lookAtPos[2], 5);
      } else if (spec.behavior === 'photo-subject') {
        nextAnim = 'pose';
        if (spec.lookAtPos) rotateToward(spec.lookAtPos[0], spec.lookAtPos[2], 5);
      } else if (spec.behavior === 'chat-pair') {
        nextAnim = 'chat';
        if (spec.lookAtPos) rotateToward(spec.lookAtPos[0], spec.lookAtPos[2], 5);
      } else if (activeSpeed > 0 && spec.waypoints.length > 1) {
        const nextWp = spec.waypoints[(wpIndexRef.current + 1) % spec.waypoints.length];
        targetVecRef.current.set(nextWp[0], nextWp[1], nextWp[2]);
        const toTarget = targetVecRef.current.sub(cur);
        const dist = toTarget.length();

        if (dist < 0.25) {
          wpIndexRef.current = (wpIndexRef.current + 1) % spec.waypoints.length;
        } else {
          toTarget.normalize();
          const step = Math.min(dist, activeSpeed * delta);
          const nextX = cur.x + toTarget.x * step;
          const nextZ = cur.z + toTarget.z * step;

          // Prevent NPC from walking through the player or other NPCs
          const playerPosition = playerPositionRef.current;
          const playerDx = playerPosition.x - nextX;
          const playerDz = playerPosition.z - nextZ;
          let blocked = playerDx * playerDx + playerDz * playerDz < 0.92 * 0.92;

          if (!blocked) {
            const registry = npcPosRegistry.current;
            for (const otherId in registry) {
              if (otherId === spec.id) continue;
              const op = registry[otherId];
              const odx = op.x - nextX;
              const odz = op.z - nextZ;
              if (odx * odx + odz * odz < 0.78 * 0.78) {
                blocked = true;
                break;
              }
            }
          }

          rotateToward(cur.x + toTarget.x, cur.z + toTarget.z, 6);
          if (!blocked) {
            nextAnim = 'walk';
            cur.set(nextX, cur.y + toTarget.y * step, nextZ);
            if (rigidRef.current && isPatrol) {
              rigidRef.current.setNextKinematicTranslation({ x: cur.x, y: cur.y, z: cur.z });
            }
          }
        }
      } else if (isVendor) {
        visual.rotation.y = cur.x < 0 ? Math.PI / 2 : -Math.PI / 2;
      }

      if (nextAnim !== lastAnimRef.current) {
        lastAnimRef.current = nextAnim;
        setAnimState(nextAnim);
      }
    });

    return (
      <RigidBody
        ref={rigidRef}
        type={isPatrol ? 'kinematicPosition' : 'fixed'}
        position={spec.waypoints[0]}
        colliders={false}
      >
        <CapsuleCollider args={[0.45, 0.34]} position={[0, 0.85, 0]} />
        <group ref={visualRef}>
          <HoiAnCharacterRig
            variant={variant}
            animState={animState}
            shirtColor={spec.shirtColor}
            pantsColor={spec.pantsColor}
            skinTone={spec.skinTone}
            hairColor={spec.hairColor}
            hasHat={spec.hasHat}
            targetHeight={spec.height ?? 1.68}
            visible={inRange}
            castShadow={false}
            phaseOffset={index * 0.73}
          />

          {isVendor && inRange && (
            <group position={[0.72, 0, 0.22]}>
              <mesh position={[0, 0.35, 0]} material={woodMat} castShadow receiveShadow>
                <boxGeometry args={[0.72, 0.7, 0.52]} />
              </mesh>
              <mesh position={[-0.16, 0.76, 0]} material={STALL_BASKET_MAT}>
                <cylinderGeometry args={[0.18, 0.14, 0.16, 10]} />
              </mesh>
              <mesh position={[0.18, 0.76, 0]} material={STALL_BASKET_MAT}>
                <cylinderGeometry args={[0.16, 0.12, 0.16, 10]} />
              </mesh>
              <mesh position={[0, 1.32, 0]} material={STALL_LANTERN_MAT}>
                <sphereGeometry args={[0.12, 8, 8]} />
              </mesh>
            </group>
          )}
        </group>
      </RigidBody>
    );
  },
);

export interface HoiAnNpcsProps {
  activeChatNpcId: string | null;
  playerPositionRef: React.MutableRefObject<THREE.Vector3>;
  npcPosRegistry: React.MutableRefObject<Record<string, THREE.Vector3>>;
}

export const HoiAnNpcs: React.FC<HoiAnNpcsProps> = React.memo(
  ({ activeChatNpcId, playerPositionRef, npcPosRegistry }) => {
    useThree();
    return (
      <group name="hoi-an-npcs">
        {HOI_AN_NPCS.map((npc, idx) => (
          <NpcAgent
            key={npc.id}
            spec={npc}
            index={idx}
            activeChatNpcId={activeChatNpcId}
            playerPositionRef={playerPositionRef}
            npcPosRegistry={npcPosRegistry}
          />
        ))}
      </group>
    );
  },
);
