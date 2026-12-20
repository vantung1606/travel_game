import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { TITLE_CATALOG, usePlayTogetherStore } from '../systems/playTogetherStore';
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
const CHROME_MAT = new THREE.MeshStandardMaterial({ color: '#CBD5E1', metalness: 0.75, roughness: 0.25 });
const BIKE_FRAME_MAT = new THREE.MeshStandardMaterial({ color: '#0F766E', metalness: 0.35, roughness: 0.4 });
const BASKET_MAT = new THREE.MeshStandardMaterial({ color: '#B45309', roughness: 0.85 });
const SCOOTER_MAT = new THREE.MeshStandardMaterial({ color: '#FACC15', metalness: 0.25, roughness: 0.35 });
const HEADLIGHT_MAT = new THREE.MeshStandardMaterial({
  color: '#FEF9C3',
  emissive: '#FDE047',
  emissiveIntensity: 1.6,
});
const NET_WOOD_MAT = new THREE.MeshStandardMaterial({ color: '#92400E', roughness: 0.75 });
const NET_MESH_MAT = new THREE.MeshStandardMaterial({
  color: '#E0F2FE',
  transparent: true,
  opacity: 0.65,
  side: THREE.DoubleSide,
});
const CUP_MAT = new THREE.MeshStandardMaterial({ color: '#16A34A', roughness: 0.4 });
const BREAD_MAT = new THREE.MeshStandardMaterial({ color: '#D97706', roughness: 0.75 });
const BOWL_MAT = new THREE.MeshStandardMaterial({ color: '#F8FAFC', roughness: 0.3 });
const ROD_BAMBOO_MAT = new THREE.MeshStandardMaterial({ color: '#B45309', roughness: 0.65 });
const ROD_CARBON_MAT = new THREE.MeshStandardMaterial({ color: '#1E293B', metalness: 0.5, roughness: 0.3 });
const ROD_DRAGON_MAT = new THREE.MeshStandardMaterial({
  color: '#EAB308',
  metalness: 0.75,
  roughness: 0.2,
  emissive: '#CA8A04',
  emissiveIntensity: 0.25,
});
const BOAT_WOOD_MAT = new THREE.MeshStandardMaterial({ color: '#78350F', roughness: 0.8 });
const BOAT_TRIM_MAT = new THREE.MeshStandardMaterial({ color: '#B45309', roughness: 0.7 });

/**
 * Nhân vật du khách 3D dùng hệ thống Play Together (trang phục, nón lá, emote, phương tiện 3D, vợt bắt bọ, đồ ăn).
 */
export const PlayerAvatar: React.FC<PlayerAvatarProps> = React.memo(
  ({ visible, isMoving, speed, facingYaw }) => {
    const rootRef = useRef<THREE.Group>(null);
    const wheelRefs = useRef<Array<THREE.Mesh | null>>([]);
    const netRef = useRef<THREE.Group>(null);
    const rodRef = useRef<THREE.Group>(null);
    const shovelRef = useRef<THREE.Group>(null);
    const boatRef = useRef<THREE.Group>(null);
    const oarRef = useRef<THREE.Group>(null);

    const {
      equippedVariant,
      hasHat,
      activeEmote,
      vehicle,
      heldFood,
      netSwingAt,
      shovelSwingAt,
      fishingPhase,
      equippedRod,
      boatRiding,
      equippedTitle,
      quickChatBubble,
    } = usePlayTogetherStore();

    useFrame((state, delta) => {
      if (!rootRef.current || !visible) return;
      const tClock = state.clock.elapsedTime;
      const currentYaw = rootRef.current.rotation.y;
      let diff = facingYaw - currentYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      rootRef.current.rotation.y += diff * Math.min(1, delta * 12);

      // Spin vehicle wheels proportional to speed
      if (vehicle !== 'none' && isMoving) {
        const spin = delta * Math.max(2, speed * 2.4);
        wheelRefs.current.forEach((w) => {
          if (w) w.rotation.x += spin;
        });
      }

      // Animate bug net swing
      if (netRef.current) {
        const elapsed = Date.now() - netSwingAt;
        if (elapsed < 600) {
          const t = elapsed / 600;
          netRef.current.visible = true;
          netRef.current.rotation.x = -0.4 + Math.sin(t * Math.PI) * 1.65;
          netRef.current.rotation.z = -0.3 + Math.sin(t * Math.PI) * 0.45;
        } else {
          netRef.current.visible = false;
        }
      }

      // Animate shovel dig swing
      if (shovelRef.current) {
        const elapsed = Date.now() - shovelSwingAt;
        if (elapsed < 650) {
          const t = elapsed / 650;
          shovelRef.current.visible = true;
          shovelRef.current.rotation.x = 0.3 + Math.sin(t * Math.PI * 2) * 0.9;
        } else {
          shovelRef.current.visible = false;
        }
      }

      // Animate fishing rod flex
      if (rodRef.current && fishingPhase !== 'idle') {
        rodRef.current.rotation.x =
          fishingPhase === 'bite' ? 0.32 + Math.sin(tClock * 24) * 0.14 : 0.12 + Math.sin(tClock * 2) * 0.03;
      }

      // Animate boat bobbing & rowing oar
      if (boatRef.current && boatRiding) {
        boatRef.current.position.y = Math.sin(tClock * 2.6) * 0.035;
        boatRef.current.rotation.z = Math.sin(tClock * 2.1) * 0.035;
      }
      if (oarRef.current && boatRiding) {
        oarRef.current.rotation.x = isMoving ? Math.sin(tClock * 6.5) * 0.55 : Math.sin(tClock * 1.2) * 0.08;
      }
    });

    const onVehicle = vehicle !== 'none' || boatRiding;
    let animState: HumanoidAnimState = !isMoving ? 'idle' : speed > 5.5 ? 'run' : 'walk';
    if (onVehicle) {
      animState = 'idle';
    } else if (!isMoving && activeEmote !== 'none') {
      animState = activeEmote === 'photo' ? 'photo' : 'pose';
    }

    const avatarOffsetY =
      boatRiding
        ? 0.22
        : vehicle === 'bicycle'
          ? 0.24
          : vehicle === 'scooter'
            ? 0.16
            : vehicle === 'skateboard'
              ? 0.08
              : 0;

    const rodMat =
      equippedRod === 'dragon' ? ROD_DRAGON_MAT : equippedRod === 'carbon' ? ROD_CARBON_MAT : ROD_BAMBOO_MAT;
    const titleSpec = TITLE_CATALOG.find((t) => t.id === equippedTitle) ?? TITLE_CATALOG[0];

    return (
      <group ref={rootRef} position={[0, -0.8, 0]}>
        <group position={[0, avatarOffsetY, 0]}>
          <HoiAnCharacterRig
            variant={equippedVariant}
            animState={animState}
            hasHat={hasHat}
            targetHeight={1.74}
            visible={visible}
            castShadow
          />

          {/* 3D Handheld Food / Drink */}
          {heldFood !== 'none' && (
            <group position={[0.26, 0.98, 0.22]}>
              {heldFood === 'nuoc-mot' && (
                <group>
                  <mesh material={CUP_MAT} castShadow>
                    <cylinderGeometry args={[0.045, 0.036, 0.14, 10]} />
                  </mesh>
                  <mesh position={[0.01, 0.09, 0]} rotation={[0, 0, -0.2]} material={CHROME_MAT}>
                    <cylinderGeometry args={[0.005, 0.005, 0.09, 6]} />
                  </mesh>
                </group>
              )}
              {heldFood === 'banh-mi' && (
                <mesh rotation={[0.4, 0, 0.3]} material={BREAD_MAT} castShadow>
                  <capsuleGeometry args={[0.035, 0.14, 4, 8]} />
                </mesh>
              )}
              {heldFood === 'cao-lau' && (
                <mesh material={BOWL_MAT} castShadow>
                  <cylinderGeometry args={[0.08, 0.045, 0.07, 12]} />
                </mesh>
              )}
            </group>
          )}

          {/* 3D Bug Net Swing */}
          <group ref={netRef} position={[0.28, 1.05, 0.18]} visible={false}>
            <mesh position={[0, 0.25, 0.25]} rotation={[Math.PI / 4, 0, 0]} material={NET_WOOD_MAT}>
              <cylinderGeometry args={[0.015, 0.018, 0.75, 6]} />
            </mesh>
            <mesh position={[0, 0.54, 0.55]} rotation={[Math.PI / 2, 0, 0]} material={CHROME_MAT}>
              <torusGeometry args={[0.16, 0.012, 8, 18]} />
            </mesh>
            <mesh position={[0, 0.54, 0.68]} rotation={[Math.PI / 2, 0, 0]} material={NET_MESH_MAT}>
              <coneGeometry args={[0.155, 0.28, 12, 1, true]} />
            </mesh>
          </group>

          {/* 3D Fishing Rod in hand */}
          {fishingPhase !== 'idle' && (
            <group ref={rodRef} position={[0.25, 0.98, 0.22]}>
              <mesh position={[0, 0.45, 0.85]} rotation={[1.05, 0, 0]} material={rodMat} castShadow>
                <cylinderGeometry args={[0.008, 0.022, 2.0, 8]} />
              </mesh>
              <mesh position={[0, 0.05, 0.12]} material={CHROME_MAT}>
                <cylinderGeometry args={[0.032, 0.032, 0.06, 10]} />
              </mesh>
            </group>
          )}

          {/* 3D Shovel Swing */}
          <group ref={shovelRef} position={[0.28, 0.95, 0.2]} visible={false}>
            <mesh position={[0, 0.1, 0.28]} rotation={[Math.PI / 3, 0, 0]} material={NET_WOOD_MAT}>
              <cylinderGeometry args={[0.018, 0.018, 0.95, 6]} />
            </mesh>
            <mesh position={[0, -0.18, 0.72]} rotation={[Math.PI / 3, 0, 0]} material={CHROME_MAT}>
              <boxGeometry args={[0.18, 0.24, 0.02]} />
            </mesh>
          </group>
        </group>

        {/* 3D Rideable Wooden Sampan Boat */}
        {boatRiding && (
          <group ref={boatRef} position={[0, 0.02, 0]}>
            <mesh position={[0, 0.12, 0]} material={BOAT_WOOD_MAT} castShadow>
              <boxGeometry args={[1.05, 0.24, 2.6]} />
            </mesh>
            <mesh position={[0, 0.26, 0.25]} material={BOAT_TRIM_MAT}>
              <boxGeometry args={[0.96, 0.06, 0.24]} />
            </mesh>
            <mesh position={[0, 0.26, -0.45]} material={BOAT_TRIM_MAT}>
              <boxGeometry args={[0.96, 0.06, 0.24]} />
            </mesh>
            {/* Bow Lantern */}
            <mesh position={[0, 0.52, 1.24]} material={NET_WOOD_MAT}>
              <cylinderGeometry args={[0.025, 0.03, 0.55, 6]} />
            </mesh>
            <mesh position={[0, 0.72, 1.24]} material={HEADLIGHT_MAT}>
              <sphereGeometry args={[0.1, 10, 10]} />
            </mesh>
            {/* Animated Rowing Oar */}
            <group ref={oarRef} position={[0.56, 0.3, 0.1]}>
              <mesh position={[0.25, -0.18, 0]} rotation={[0, 0, -0.9]} material={BOAT_TRIM_MAT}>
                <cylinderGeometry args={[0.02, 0.02, 1.35, 6]} />
              </mesh>
              <mesh position={[0.72, -0.52, 0]} rotation={[0, 0, -0.9]} material={BOAT_WOOD_MAT}>
                <boxGeometry args={[0.14, 0.38, 0.03]} />
              </mesh>
            </group>
          </group>
        )}

        {/* VIP Title Nameplate above player head */}
        {visible && (
          <Html position={[0, 1.98 + avatarOffsetY, 0]} center distanceFactor={10}>
            <div
              style={{
                background: 'rgba(15, 23, 42, 0.82)',
                color: titleSpec.color,
                padding: '2px 9px',
                borderRadius: 999,
                border: `1px solid ${titleSpec.color}`,
                fontSize: 10,
                fontWeight: 800,
                whiteSpace: 'nowrap',
                pointerEvents: 'none',
              }}
            >
              {titleSpec.label}
            </div>
          </Html>
        )}

        {/* Quick Chat Bubble above player head */}
        {visible && quickChatBubble && (
          <Html position={[0, 2.34 + avatarOffsetY, 0]} center distanceFactor={9}>
            <div
              style={{
                background: 'rgba(255,255,255,0.96)',
                color: '#0F172A',
                padding: '5px 12px',
                borderRadius: 14,
                border: '2px solid #FACC15',
                fontSize: 12,
                fontWeight: 700,
                whiteSpace: 'nowrap',
                boxShadow: '0 4px 12px rgba(0,0,0,0.25)',
              }}
            >
              {quickChatBubble}
            </div>
          </Html>
        )}

        {/* 1. 3D Skateboard */}
        {vehicle === 'skateboard' && (
          <group position={[0, 0.04, 0]}>
            <mesh position={[0, 0.02, 0]} material={DECK_MAT} castShadow>
              <boxGeometry args={[0.24, 0.03, 0.74]} />
            </mesh>
            {[
              [-0.1, -0.015, 0.22],
              [0.1, -0.015, 0.22],
              [-0.1, -0.015, -0.22],
              [0.1, -0.015, -0.22],
            ].map((wp, i) => (
              <mesh
                key={i}
                ref={(el) => {
                  wheelRefs.current[i] = el;
                }}
                position={wp as [number, number, number]}
                rotation={[0, 0, Math.PI / 2]}
                material={WHEEL_MAT}
              >
                <cylinderGeometry args={[0.032, 0.032, 0.04, 10]} />
              </mesh>
            ))}
          </group>
        )}

        {/* 2. 3D Vintage Hoi An Bicycle */}
        {vehicle === 'bicycle' && (
          <group position={[0, 0.02, 0]}>
            {/* Front & Rear Wheels */}
            {[0.48, -0.48].map((wz, i) => (
              <mesh
                key={i}
                ref={(el) => {
                  wheelRefs.current[i] = el;
                }}
                position={[0, 0.24, wz]}
                rotation={[0, Math.PI / 2, 0]}
                material={WHEEL_MAT}
                castShadow
              >
                <torusGeometry args={[0.22, 0.03, 8, 20]} />
              </mesh>
            ))}
            {/* Frame & Fork */}
            <mesh position={[0, 0.36, 0]} rotation={[Math.PI / 2, 0, 0]} material={BIKE_FRAME_MAT}>
              <cylinderGeometry args={[0.022, 0.022, 0.88, 8]} />
            </mesh>
            <mesh position={[0, 0.56, 0.42]} rotation={[-0.25, 0, 0]} material={CHROME_MAT}>
              <cylinderGeometry args={[0.018, 0.018, 0.62, 8]} />
            </mesh>
            {/* Handlebars */}
            <mesh position={[0, 0.86, 0.36]} rotation={[0, 0, Math.PI / 2]} material={CHROME_MAT}>
              <cylinderGeometry args={[0.016, 0.016, 0.44, 8]} />
            </mesh>
            {/* Rattan Front Basket */}
            <mesh position={[0, 0.68, 0.54]} material={BASKET_MAT} castShadow>
              <boxGeometry args={[0.26, 0.18, 0.2]} />
            </mesh>
          </group>
        )}

        {/* 3. 3D Electric Scooter */}
        {vehicle === 'scooter' && (
          <group position={[0, 0.02, 0]}>
            {[0.44, -0.44].map((wz, i) => (
              <mesh
                key={i}
                ref={(el) => {
                  wheelRefs.current[i] = el;
                }}
                position={[0, 0.14, wz]}
                rotation={[0, 0, Math.PI / 2]}
                material={WHEEL_MAT}
                castShadow
              >
                <cylinderGeometry args={[0.14, 0.14, 0.09, 14]} />
              </mesh>
            ))}
            {/* Deck & Body */}
            <mesh position={[0, 0.18, 0]} material={SCOOTER_MAT} castShadow>
              <boxGeometry args={[0.3, 0.08, 0.92]} />
            </mesh>
            <mesh position={[0, 0.38, -0.28]} material={SCOOTER_MAT} castShadow>
              <boxGeometry args={[0.26, 0.28, 0.34]} />
            </mesh>
            {/* Steering Column & Handlebars */}
            <mesh position={[0, 0.56, 0.36]} rotation={[-0.22, 0, 0]} material={SCOOTER_MAT}>
              <cylinderGeometry args={[0.045, 0.055, 0.72, 10]} />
            </mesh>
            <mesh position={[0, 0.88, 0.3]} rotation={[0, 0, Math.PI / 2]} material={CHROME_MAT}>
              <cylinderGeometry args={[0.02, 0.02, 0.46, 8]} />
            </mesh>
            {/* Headlight */}
            <mesh position={[0, 0.78, 0.42]} material={HEADLIGHT_MAT}>
              <sphereGeometry args={[0.055, 10, 10]} />
            </mesh>
          </group>
        )}
      </group>
    );
  },
);
