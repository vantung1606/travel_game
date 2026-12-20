import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { playTogetherActions, SHOP_ZONES, usePlayTogetherSelector } from '../../systems/playTogetherStore';

const CHEST_WOOD_MAT = new THREE.MeshStandardMaterial({ color: '#78350F', roughness: 0.75 });
const CHEST_GOLD_MAT = new THREE.MeshStandardMaterial({
  color: '#FACC15',
  metalness: 0.8,
  roughness: 0.25,
  emissive: '#CA8A04',
  emissiveIntensity: 0.35,
});
const GOLDEN_LANTERN_MAT = new THREE.MeshStandardMaterial({
  color: '#FDE047',
  emissive: '#F59E0B',
  emissiveIntensity: 1.3,
  roughness: 0.3,
});
const LOTUS_MAT = new THREE.MeshStandardMaterial({
  color: '#FB7185',
  emissive: '#F43F5E',
  emissiveIntensity: 0.7,
  roughness: 0.5,
});
const FLAME_MAT = new THREE.MeshStandardMaterial({
  color: '#FEF08A',
  emissive: '#FACC15',
  emissiveIntensity: 2.0,
});
const DECK_WOOD_MAT = new THREE.MeshStandardMaterial({ color: '#92400E', roughness: 0.8 });
const TANK_GLASS_MAT = new THREE.MeshStandardMaterial({
  color: '#38BDF8',
  transparent: true,
  opacity: 0.45,
  roughness: 0.15,
});
const POT_MAT = new THREE.MeshStandardMaterial({ color: '#B45309', roughness: 0.7 });
const BLOOM_MAT = new THREE.MeshStandardMaterial({ color: '#EC4899', roughness: 0.65 });
const LEAF_MAT = new THREE.MeshStandardMaterial({ color: '#15803D', roughness: 0.75 });
const SAND_MOUND_MAT = new THREE.MeshStandardMaterial({ color: '#D6B88D', roughness: 0.92 });

/**
 * Các vật thể 3D tương tác Play Together: Rương kho báu, Đèn lồng vàng, Đèn hoa đăng trôi sông, và Sân Nhà Riêng.
 */
export const InteractiveWorldProps: React.FC = React.memo(() => {
    const worldChests = usePlayTogetherSelector((s) => s.worldChests);
    const goldenLanterns = usePlayTogetherSelector((s) => s.goldenLanterns);
    const releasedHoaDangs = usePlayTogetherSelector((s) => s.releasedHoaDangs);
    const placedFurniture = usePlayTogetherSelector((s) => s.placedFurniture);
    const digSpots = usePlayTogetherSelector((s) => s.digSpots);
    const chestLidRefs = useRef<Record<string, THREE.Group | null>>({});
    const lanternRefs = useRef<Record<string, THREE.Group | null>>({});
    const hoaDangRefs = useRef<Record<string, THREE.Group | null>>({});
    const tankFishRef = useRef<THREE.Mesh>(null);
    const frameCount = useRef(0);

    useFrame((state, delta) => {
      const t = state.clock.elapsedTime;
      frameCount.current += 1;
      const px = state.camera.position.x;
      const pz = state.camera.position.z;

      // Animate chest lids smoothly
      for (const c of worldChests) {
        const lid = chestLidRefs.current[c.id];
        if (lid) {
          const targetRot = c.opened ? -1.15 : 0;
          lid.rotation.x += (targetRot - lid.rotation.x) * Math.min(1, delta * 8);
        }
      }

      // Spin & bob golden lanterns
      for (let i = 0; i < goldenLanterns.length; i++) {
        const gl = goldenLanterns[i];
        const grp = lanternRefs.current[gl.id];
        if (grp && !gl.collected) {
          grp.rotation.y += delta * 1.8;
          grp.position.y = gl.y + Math.sin(t * 2.5 + i) * 0.14;
        }
      }

      // Float released hoa dangs gently on Hoai River
      for (let i = 0; i < releasedHoaDangs.length; i++) {
        const hd = releasedHoaDangs[i];
        const grp = hoaDangRefs.current[hd.id];
        if (grp) {
          const age = (Date.now() - hd.createdAt) / 1000;
          grp.position.y = -0.34 + Math.sin(t * 2.2 + i) * 0.035;
          grp.position.x = hd.x + Math.sin(t * 0.5 + i) * 0.6;
          grp.position.z = hd.z - Math.min(14, age * 0.25);
          grp.rotation.y += delta * 0.3;
        }
      }

      // Swim fish inside My Home aquarium
      if (tankFishRef.current) {
        tankFishRef.current.position.x = Math.sin(t * 1.8) * 0.22;
        tankFishRef.current.rotation.y = Math.cos(t * 1.8) > 0 ? 0 : Math.PI;
      }

      // Proximity checks every 12 frames
      if (frameCount.current % 12 === 0) {
        let foundChest: string | null = null;
        for (const c of worldChests) {
          if (c.opened) continue;
          if (Math.hypot(px - c.x, pz - c.z) < 2.6) {
            foundChest = c.id;
            break;
          }
        }
        playTogetherActions.setNearbyChest(foundChest);

        let foundLantern: string | null = null;
        for (const gl of goldenLanterns) {
          if (gl.collected) continue;
          if (Math.hypot(px - gl.x, pz - gl.z) < 2.6) {
            foundLantern = gl.id;
            break;
          }
        }
        playTogetherActions.setNearbyLantern(foundLantern);

        let foundDig: string | null = null;
        for (const ds of digSpots) {
          if (!ds.active) continue;
          if (Math.hypot(px - ds.x, pz - ds.z) < 2.6) {
            foundDig = ds.id;
            break;
          }
        }
        playTogetherActions.setNearbyDig(foundDig);

        let foundShop: string | null = null;
        for (const sz of SHOP_ZONES) {
          if (Math.hypot(px - sz.x, pz - sz.z) < 2.8) {
            foundShop = sz.id;
            break;
          }
        }
        playTogetherActions.setNearbyShop(foundShop);

        playTogetherActions.setNearBoatDock(pz < -51);
      }
    });

    return (
      <group>
        {/* 1. 3D Treasure Chests */}
        {worldChests.map((c) => (
          <group key={c.id} position={[c.x, c.y, c.z]}>
            <mesh position={[0, 0.22, 0]} material={CHEST_WOOD_MAT} castShadow>
              <boxGeometry args={[0.72, 0.42, 0.48]} />
            </mesh>
            <mesh position={[0, 0.24, 0.245]} material={CHEST_GOLD_MAT}>
              <boxGeometry args={[0.14, 0.14, 0.03]} />
            </mesh>
            <group
              ref={(el) => {
                chestLidRefs.current[c.id] = el;
              }}
              position={[0, 0.43, -0.24]}
            >
              <mesh position={[0, 0.09, 0.24]} material={CHEST_WOOD_MAT} castShadow>
                <boxGeometry args={[0.74, 0.18, 0.5]} />
              </mesh>
              <mesh position={[0, 0.185, 0.24]} material={CHEST_GOLD_MAT}>
                <boxGeometry args={[0.75, 0.03, 0.12]} />
              </mesh>
            </group>
            {!c.opened && (
              <mesh position={[0, 0.85, 0]} material={CHEST_GOLD_MAT}>
                <octahedronGeometry args={[0.12, 0]} />
              </mesh>
            )}
          </group>
        ))}

        {/* 2. 3D Golden Lanterns Hunt */}
        {goldenLanterns.map(
          (gl) =>
            !gl.collected && (
              <group
                key={gl.id}
                ref={(el) => {
                  lanternRefs.current[gl.id] = el;
                }}
                position={[gl.x, gl.y, gl.z]}
              >
                <mesh material={GOLDEN_LANTERN_MAT}>
                  <sphereGeometry args={[0.24, 14, 12]} />
                </mesh>
                <mesh position={[0, 0.26, 0]} material={CHEST_GOLD_MAT}>
                  <cylinderGeometry args={[0.08, 0.1, 0.06, 10]} />
                </mesh>
                <mesh position={[0, -0.28, 0]} material={CHEST_GOLD_MAT}>
                  <cylinderGeometry args={[0.08, 0.05, 0.1, 10]} />
                </mesh>
              </group>
            ),
        )}

        {/* 3. 3D Released Hoa Dang on Hoai River */}
        {releasedHoaDangs.map((hd) => (
          <group
            key={hd.id}
            ref={(el) => {
              hoaDangRefs.current[hd.id] = el;
            }}
            position={[hd.x, -0.34, hd.z]}
          >
            <mesh material={LOTUS_MAT}>
              <cylinderGeometry args={[0.22, 0.12, 0.1, 8]} />
            </mesh>
            <mesh position={[0, 0.1, 0]} material={FLAME_MAT}>
              <sphereGeometry args={[0.06, 8, 8]} />
            </mesh>
          </group>
        ))}

        {/* 5. 3D Riverside Dig Spots */}
        {digSpots.map(
          (ds) =>
            ds.active && (
              <group key={ds.id} position={[ds.x, 0.02, ds.z]}>
                <mesh material={SAND_MOUND_MAT} receiveShadow>
                  <cylinderGeometry args={[0.38, 0.56, 0.14, 12]} />
                </mesh>
                <mesh position={[0, 0.35, 0]} material={CHEST_GOLD_MAT}>
                  <octahedronGeometry args={[0.09, 0]} />
                </mesh>
              </group>
            ),
        )}

        {/* 6. 3D Interactive Shopfront Beacons */}
        {SHOP_ZONES.map((sz) => (
          <mesh key={sz.id} position={[sz.x, 0.05, sz.z]} rotation={[-Math.PI / 2, 0, 0]} material={CHEST_GOLD_MAT}>
            <ringGeometry args={[0.58, 0.74, 24]} />
          </mesh>
        ))}

        {/* 4. 3D My Home Patio (Sân Nhà Riêng Hội An) */}
        <group position={[8.6, 0.02, 24.5]}>
          <mesh position={[0, 0.04, 0]} material={DECK_WOOD_MAT} receiveShadow>
            <boxGeometry args={[3.4, 0.08, 3.2]} />
          </mesh>

          {placedFurniture.includes('tea-table') && (
            <group position={[-0.7, 0.08, 0]}>
              <mesh position={[0, 0.36, 0]} material={CHEST_WOOD_MAT} castShadow>
                <cylinderGeometry args={[0.42, 0.42, 0.06, 14]} />
              </mesh>
              <mesh position={[0, 0.18, 0]} material={CHEST_WOOD_MAT}>
                <cylinderGeometry args={[0.08, 0.12, 0.36, 10]} />
              </mesh>
              <mesh position={[-0.65, 0.22, 0]} material={CHEST_WOOD_MAT} castShadow>
                <cylinderGeometry args={[0.18, 0.18, 0.44, 10]} />
              </mesh>
              <mesh position={[0.65, 0.22, 0]} material={CHEST_WOOD_MAT} castShadow>
                <cylinderGeometry args={[0.18, 0.18, 0.44, 10]} />
              </mesh>
            </group>
          )}

          {placedFurniture.includes('garden-lantern') && (
            <group position={[1.1, 0.08, -1.0]}>
              <mesh position={[0, 0.9, 0]} material={CHEST_WOOD_MAT} castShadow>
                <cylinderGeometry args={[0.05, 0.06, 1.8, 8]} />
              </mesh>
              <mesh position={[0, 1.75, 0]} material={GOLDEN_LANTERN_MAT}>
                <sphereGeometry args={[0.2, 12, 12]} />
              </mesh>
            </group>
          )}

          {placedFurniture.includes('bougainvillea-pot') && (
            <group position={[-1.1, 0.08, -1.0]}>
              <mesh position={[0, 0.22, 0]} material={POT_MAT} castShadow>
                <cylinderGeometry args={[0.24, 0.16, 0.44, 12]} />
              </mesh>
              <mesh position={[0, 0.62, 0]} material={LEAF_MAT} castShadow>
                <dodecahedronGeometry args={[0.34, 0]} />
              </mesh>
              <mesh position={[0.14, 0.72, 0.12]} material={BLOOM_MAT}>
                <sphereGeometry args={[0.14, 8, 8]} />
              </mesh>
              <mesh position={[-0.14, 0.68, -0.1]} material={BLOOM_MAT}>
                <sphereGeometry args={[0.12, 8, 8]} />
              </mesh>
            </group>
          )}

          {placedFurniture.includes('fish-tank') && (
            <group position={[0.8, 0.08, 0.9]}>
              <mesh position={[0, 0.25, 0]} material={CHEST_WOOD_MAT} castShadow>
                <boxGeometry args={[0.9, 0.5, 0.46]} />
              </mesh>
              <mesh position={[0, 0.72, 0]} material={TANK_GLASS_MAT}>
                <boxGeometry args={[0.84, 0.44, 0.4]} />
              </mesh>
              <mesh ref={tankFishRef} position={[0, 0.72, 0]} material={CHEST_GOLD_MAT}>
                <sphereGeometry args={[0.07, 8, 8]} />
              </mesh>
            </group>
          )}
        </group>
      </group>
    );
  });
