import React, { useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { NpcSpec } from '../../types/game';
import { HOI_AN_NPCS } from '../data/hoiAnNpcs';
import { getDarkWoodMaterial } from '../materials/hoiAnPbrMaterials';
import { getLatestTimeSnapshot, registerDynamicEmissive } from '../systems/dayNightCycle';
import { HumanoidActor } from './HumanoidActor';
import type { HumanoidAnimState } from './HumanoidActor';

const STALL_BASKET_MAT = new THREE.MeshStandardMaterial({ color: '#B48248', roughness: 0.88 });
const STALL_LANTERN_MAT = new THREE.MeshStandardMaterial({
  color: '#F59E0B',
  emissive: '#FF9E2C',
  emissiveIntensity: 0.7,
  roughness: 0.45,
});
registerDynamicEmissive(STALL_LANTERN_MAT, 0.15, 1.35);

const MAX_ACTIVE_NPC_DIST_SQ = 40 * 40;

function pickNpcModel(spec: NpcSpec): { url: string; stripPrefix: boolean; height: number } {
  if (
    spec.id === 'npc-tourist-1' ||
    spec.id === 'npc-tourist-3' ||
    spec.id === 'npc-local-2' ||
    spec.id === 'npc-local-4' ||
    spec.id === 'npc-vendor-1' ||
    spec.id === 'npc-vendor-3' ||
    spec.id === 'npc-kid-1' ||
    spec.id === 'npc-kid-3'
  ) {
    return { url: '/models/characters/Michelle.glb', stripPrefix: false, height: spec.height ?? 1.66 };
  }
  return { url: '/models/characters/readyplayer.me.glb', stripPrefix: true, height: spec.height ?? 1.74 };
}

interface NpcAgentProps {
  spec: NpcSpec;
  activeChatNpcId: string | null;
  npcPosRegistry: React.MutableRefObject<Record<string, THREE.Vector3>>;
}

const NpcAgent: React.FC<NpcAgentProps> = React.memo(
  ({ spec, activeChatNpcId, npcPosRegistry }) => {
    const groupRef = useRef<THREE.Group>(null);
    const wpIndexRef = useRef(0);
    const posRef = useRef(new THREE.Vector3(...spec.waypoints[0]));
    const targetVecRef = useRef(new THREE.Vector3());
    const [animState, setAnimState] = useState<HumanoidAnimState>('idle');
    const [inRange, setInRange] = useState(true);
    const lastAnimRef = useRef<HumanoidAnimState>('idle');
    const lastInRangeRef = useRef(true);

    const modelCfg = pickNpcModel(spec);
    const woodMat = getDarkWoodMaterial('warm');
    const isVendor = spec.role === 'vendor';

    useFrame(({ camera }, delta) => {
      const group = groupRef.current;
      if (!group) return;

      const cur = posRef.current;
      npcPosRegistry.current[spec.id] = cur;

      // Distance culling beyond 45m to save GPU triangles & skinning cost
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
          ? spec.speed * 0.75
          : spec.speed * 0.9
        : spec.speed;

      if (isTalkingToPlayer) {
        nextAnim = 'agree';
        const dx = camera.position.x - cur.x;
        const dz = camera.position.z - cur.z;
        const desiredYaw = Math.atan2(dx, dz);
        let diff = desiredYaw - group.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        group.rotation.y += diff * Math.min(1, delta * 8);
      } else if (activeSpeed > 0 && spec.waypoints.length > 1) {
        const nextWp = spec.waypoints[(wpIndexRef.current + 1) % spec.waypoints.length];
        targetVecRef.current.set(nextWp[0], nextWp[1], nextWp[2]);
        const toTarget = targetVecRef.current.sub(cur);
        const dist = toTarget.length();

        if (dist < 0.25) {
          wpIndexRef.current = (wpIndexRef.current + 1) % spec.waypoints.length;
        } else {
          nextAnim = 'walk';
          toTarget.normalize();
          const step = Math.min(dist, activeSpeed * delta);
          cur.addScaledVector(toTarget, step);

          const desiredYaw = Math.atan2(toTarget.x, toTarget.z);
          let diff = desiredYaw - group.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          group.rotation.y += diff * Math.min(1, delta * 6);
        }
      } else if (isVendor) {
        group.rotation.y = cur.x < 0 ? Math.PI / 2 : -Math.PI / 2;
      }

      group.position.copy(cur);

      if (nextAnim !== lastAnimRef.current) {
        lastAnimRef.current = nextAnim;
        setAnimState(nextAnim);
      }
    });

    return (
      <group ref={groupRef} position={spec.waypoints[0]}>
        <HumanoidActor
          modelUrl={modelCfg.url}
          animState={animState}
          stripMixamoPrefix={modelCfg.stripPrefix}
          tintHex={spec.shirtColor}
          hasConicalHat={spec.hasHat}
          targetHeight={modelCfg.height}
          visible={inRange}
          castShadow={false}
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
    );
  },
);

export interface HoiAnNpcsProps {
  activeChatNpcId: string | null;
  npcPosRegistry: React.MutableRefObject<Record<string, THREE.Vector3>>;
}

export const HoiAnNpcs: React.FC<HoiAnNpcsProps> = React.memo(
  ({ activeChatNpcId, npcPosRegistry }) => {
    useThree();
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
