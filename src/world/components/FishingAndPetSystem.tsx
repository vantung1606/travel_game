import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  BUG_CATALOG,
  PET_CATALOG,
  playTogetherActions,
  usePlayTogetherSelector,
} from '../../systems/playTogetherStore';

const BOBBER_RED = new THREE.MeshStandardMaterial({ color: '#EF4444', roughness: 0.4 });
const BOBBER_WHITE = new THREE.MeshStandardMaterial({ color: '#F8FAFC', roughness: 0.4 });
const BITE_RING_MAT = new THREE.MeshBasicMaterial({ color: '#FACC15', transparent: true, opacity: 0.85 });
const EYE_MAT = new THREE.MeshStandardMaterial({ color: '#0F172A', roughness: 0.2 });

export const FishingAndPetSystem: React.FC = React.memo(() => {
  const equippedPet = usePlayTogetherSelector((s) => s.equippedPet);
  const fishingPhase = usePlayTogetherSelector((s) => s.fishingPhase);
  const worldBugs = usePlayTogetherSelector((s) => s.worldBugs);
  const petAffection = usePlayTogetherSelector((s) => s.petAffection);
  const petHeartTrigger = usePlayTogetherSelector((s) => s.petHeartTrigger);
  const petGroupRef = useRef<THREE.Group>(null);
  const petHeartRef = useRef<THREE.Group>(null);
  const petPosRef = useRef(new THREE.Vector3(1.2, 0.02, 33.2));
  const bobberRef = useRef<THREE.Group>(null);
  const bugRefs = useRef<Record<string, THREE.Group | null>>({});
  const lastNearRef = useRef(false);
  const lastBugUidRef = useRef<string | null>(null);

  const petSpec = useMemo(
    () => PET_CATALOG.find((p) => p.id === equippedPet) ?? null,
    [equippedPet],
  );

  useFrame(({ camera, clock }, delta) => {
    const t = clock.getElapsedTime();
    const d = Math.min(delta, 0.05);

    // 1) Check if player is near Hoai Riverfront or Wooden Pier
    const isNearWater = camera.position.z < -56.5 && Math.abs(camera.position.x) < 22;
    if (isNearWater !== lastNearRef.current) {
      lastNearRef.current = isNearWater;
      playTogetherActions.setNearWater(isNearWater);
    }

    // 2) Smoothly follow player with cute Pet Companion
    if (petGroupRef.current && petSpec) {
      const targetX = camera.position.x + 0.95;
      const targetZ = camera.position.z + 0.85;
      const cur = petPosRef.current;
      const dx = targetX - cur.x;
      const dz = targetZ - cur.z;
      const dist = Math.hypot(dx, dz);

      if (dist > 0.35) {
        const moveStep = Math.min(dist, 4.8 * d);
        cur.x += (dx / dist) * moveStep;
        cur.z += (dz / dist) * moveStep;
        petGroupRef.current.rotation.y = Math.atan2(dx, dz);
        petGroupRef.current.position.set(
          cur.x,
          0.02 + Math.abs(Math.sin(t * 11)) * 0.08,
          cur.z,
        );
      } else {
        petGroupRef.current.position.set(cur.x, 0.02 + Math.sin(t * 3) * 0.015, cur.z);
      }
      // Animate pet floating heart when petted or fed
      if (petHeartRef.current) {
        const elapsed = Date.now() - petHeartTrigger;
        if (elapsed < 1600) {
          petHeartRef.current.visible = true;
          petHeartRef.current.position.y = 0.72 + (elapsed / 1600) * 0.55;
        } else {
          petHeartRef.current.visible = false;
        }
      }
    }

    // 3) Floating 3D Fishing Bobber on Hoai River
    if (bobberRef.current && fishingPhase !== 'idle') {
      const bx = Math.max(-18, Math.min(18, camera.position.x));
      const bz = -68.2;
      const bobY =
        fishingPhase === 'bite'
          ? -0.52 + Math.sin(t * 24) * 0.09
          : -0.52 + Math.sin(t * 3.2) * 0.025;
      bobberRef.current.position.set(bx, bobY, bz);
    }

    // 4) Animate 3D fluttering butterflies & fireflies + proximity check
    let nearestBug: string | null = null;
    let bestDistSq = 2.8 * 2.8;
    for (let i = 0; i < worldBugs.length; i++) {
      const b = worldBugs[i];
      if (!b.active) continue;
      const grp = bugRefs.current[b.uid];
      const bx = b.x + Math.sin(t * 1.4 + i) * 0.55;
      const by = b.y + Math.sin(t * 2.8 + i * 1.7) * 0.25;
      const bz = b.z + Math.cos(t * 1.2 + i) * 0.55;
      if (grp) {
        grp.position.set(bx, by, bz);
        grp.rotation.y = t * 1.6 + i;
      }
      const dx = camera.position.x - bx;
      const dz = camera.position.z - bz;
      const dSq = dx * dx + dz * dz;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        nearestBug = b.uid;
      }
    }
    if (nearestBug !== lastBugUidRef.current) {
      lastBugUidRef.current = nearestBug;
      playTogetherActions.setNearbyBug(nearestBug);
    }
  });

  return (
    <group name="play-together-3d-systems">
      {/* 3D Pet Companion */}
      {petSpec && (
        <group ref={petGroupRef} position={[1.2, 0.02, 33.2]}>
          <mesh position={[0, 0.22, 0]} castShadow>
            <boxGeometry
              args={petSpec.id === 'turtle' ? [0.36, 0.16, 0.42] : [0.26, 0.22, 0.42]}
            />
            <meshStandardMaterial color={petSpec.bodyColor} roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.34, 0.22]} castShadow>
            <boxGeometry args={[0.24, 0.22, 0.22]} />
            <meshStandardMaterial color={petSpec.bodyColor} roughness={0.75} />
          </mesh>
          {petSpec.id !== 'turtle' && (
            <>
              <mesh position={[-0.08, 0.48, 0.22]}>
                <coneGeometry args={[0.045, 0.09, 4]} />
                <meshStandardMaterial color={petSpec.accentColor} />
              </mesh>
              <mesh position={[0.08, 0.48, 0.22]}>
                <coneGeometry args={[0.045, 0.09, 4]} />
                <meshStandardMaterial color={petSpec.accentColor} />
              </mesh>
            </>
          )}
          <mesh position={[-0.06, 0.36, 0.335]} material={EYE_MAT}>
            <sphereGeometry args={[0.022, 6, 6]} />
          </mesh>
          <mesh position={[0.06, 0.36, 0.335]} material={EYE_MAT}>
            <sphereGeometry args={[0.022, 6, 6]} />
          </mesh>
          <mesh position={[0, 0.28, -0.24]} rotation={[0.6, 0, 0]}>
            <cylinderGeometry args={[0.025, 0.03, 0.16, 6]} />
            <meshStandardMaterial color={petSpec.accentColor} />
          </mesh>

          {/* VIP Pet Golden Aura Ring */}
          {petAffection >= 3 && (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
              <ringGeometry args={[0.32, 0.42, 20]} />
              <meshBasicMaterial color="#FACC15" transparent opacity={0.75} side={THREE.DoubleSide} />
            </mesh>
          )}

          {/* Floating 3D Heart when petted/fed */}
          <group ref={petHeartRef} position={[0, 0.72, 0.1]} visible={false}>
            <mesh>
              <octahedronGeometry args={[0.09, 0]} />
              <meshStandardMaterial color="#FB7185" emissive="#F43F5E" emissiveIntensity={1.2} />
            </mesh>
          </group>
        </group>
      )}

      {/* 3D Flying Butterflies & Fireflies */}
      {worldBugs.map((b) => {
        if (!b.active) return null;
        const sp = BUG_CATALOG.find((c) => c.id === b.speciesId) ?? BUG_CATALOG[0];
        return (
          <group
            key={b.uid}
            ref={(el) => {
              bugRefs.current[b.uid] = el;
            }}
            position={[b.x, b.y, b.z]}
          >
            <mesh>
              <sphereGeometry args={[0.045, 6, 6]} />
              <meshStandardMaterial color={sp.color} emissive={sp.color} emissiveIntensity={0.8} />
            </mesh>
            <mesh position={[-0.07, 0.02, 0]} rotation={[0, 0, 0.35]}>
              <planeGeometry args={[0.12, 0.08]} />
              <meshStandardMaterial color={sp.color} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0.07, 0.02, 0]} rotation={[0, 0, -0.35]}>
              <planeGeometry args={[0.12, 0.08]} />
              <meshStandardMaterial color={sp.color} side={THREE.DoubleSide} />
            </mesh>
          </group>
        );
      })}

      {/* 3D Fishing Bobber */}
      {fishingPhase !== 'idle' && (
        <group ref={bobberRef} position={[0, -0.52, -68.2]}>
          <mesh position={[0, 0.06, 0]} material={BOBBER_RED}>
            <sphereGeometry args={[0.09, 10, 8]} />
          </mesh>
          <mesh position={[0, -0.02, 0]} material={BOBBER_WHITE}>
            <sphereGeometry args={[0.085, 10, 8]} />
          </mesh>
          {fishingPhase === 'bite' && (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} material={BITE_RING_MAT}>
              <ringGeometry args={[0.24, 0.36, 18]} />
            </mesh>
          )}
        </group>
      )}
    </group>
  );
});
