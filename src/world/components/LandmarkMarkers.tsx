import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { LandmarkSpec, NpcSpec } from '../../types/game';
import { HOI_AN_LANDMARKS } from '../data/hoiAnLandmarks';
import { HOI_AN_NPCS } from '../data/hoiAnNpcs';

export type NearbyInteractionTarget =
  | { kind: 'landmark'; landmark: LandmarkSpec }
  | { kind: 'npc'; npc: NpcSpec }
  | null;

interface LandmarkMarkersProps {
  discoveredIds: string[];
  npcPosRegistry: React.MutableRefObject<Record<string, THREE.Vector3>>;
  onNearbyChange: (target: NearbyInteractionTarget) => void;
}

const RING_GEO = new THREE.RingGeometry(0.85, 1.05, 24);
const BEACON_GEO = new THREE.OctahedronGeometry(0.24, 0);

const UNDISCOVERED_MAT = new THREE.MeshStandardMaterial({
  color: '#F59E0B',
  emissive: '#F59E0B',
  emissiveIntensity: 0.9,
  roughness: 0.35,
  side: THREE.DoubleSide,
});

const DISCOVERED_MAT = new THREE.MeshStandardMaterial({
  color: '#10B981',
  emissive: '#10B981',
  emissiveIntensity: 0.65,
  roughness: 0.4,
  side: THREE.DoubleSide,
});

export const LandmarkMarkers: React.FC<LandmarkMarkersProps> = React.memo(
  ({ discoveredIds, npcPosRegistry, onNearbyChange }) => {
    const { camera } = useThree();
    const beaconRefs = useRef<Array<THREE.Mesh | null>>([]);
    const lastKeyRef = useRef<string>('none');
    const checkClockRef = useRef(0);
    const landmarkVecRef = useRef(new THREE.Vector3());

    useFrame(({ clock }, delta) => {
      const t = clock.getElapsedTime();
      for (let i = 0; i < beaconRefs.current.length; i++) {
        const m = beaconRefs.current[i];
        if (m) {
          m.rotation.y = t * 1.4 + i;
          m.position.y = 1.15 + Math.sin(t * 2.2 + i) * 0.12;
        }
      }

      // Check proximity ~6 times/sec and notify only if target actually changed
      checkClockRef.current += delta;
      if (checkClockRef.current < 0.16) return;
      checkClockRef.current = 0;

      let bestLandmark: LandmarkSpec | null = null;
      let bestLandmarkDist = Infinity;

      for (const lm of HOI_AN_LANDMARKS) {
        landmarkVecRef.current.set(lm.position[0], camera.position.y, lm.position[2]);
        const d = landmarkVecRef.current.distanceTo(camera.position);
        if (d <= lm.radius && d < bestLandmarkDist) {
          bestLandmark = lm;
          bestLandmarkDist = d;
        }
      }

      if (bestLandmark) {
        const key = `landmark:${bestLandmark.id}`;
        if (lastKeyRef.current !== key) {
          lastKeyRef.current = key;
          onNearbyChange({ kind: 'landmark', landmark: bestLandmark });
        }
        return;
      }

      let bestNpc: NpcSpec | null = null;
      let bestNpcDist = 3.2;
      for (const npc of HOI_AN_NPCS) {
        const npcPos = npcPosRegistry.current[npc.id];
        if (!npcPos) continue;
        const d = Math.hypot(camera.position.x - npcPos.x, camera.position.z - npcPos.z);
        if (d < bestNpcDist) {
          bestNpc = npc;
          bestNpcDist = d;
        }
      }

      if (bestNpc) {
        const key = `npc:${bestNpc.id}`;
        if (lastKeyRef.current !== key) {
          lastKeyRef.current = key;
          onNearbyChange({ kind: 'npc', npc: bestNpc });
        }
        return;
      }

      if (lastKeyRef.current !== 'none') {
        lastKeyRef.current = 'none';
        onNearbyChange(null);
      }
    });

    return (
      <group name="hoi-an-landmark-markers">
        {HOI_AN_LANDMARKS.map((lm, idx) => {
          const isDone = discoveredIds.includes(lm.id);
          const mat = isDone ? DISCOVERED_MAT : UNDISCOVERED_MAT;
          return (
            <group key={lm.id} position={lm.position}>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]} geometry={RING_GEO} material={mat} />
              <mesh
                ref={(el) => {
                  beaconRefs.current[idx] = el;
                }}
                position={[0, 1.15, 0]}
                geometry={BEACON_GEO}
                material={mat}
              />
            </group>
          );
        })}
      </group>
    );
  },
);

