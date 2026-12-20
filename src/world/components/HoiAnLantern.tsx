import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { LanternSpec, TimeOfDay } from '../../types/game';
import { getDarkWoodMaterial } from '../materials/hoiAnPbrMaterials';

interface HoiAnLanternProps {
  spec: LanternSpec;
  timeOfDay: TimeOfDay;
}

let sharedLanternGeo: THREE.LatheGeometry | null = null;

function getLanternBodyGeometry(): THREE.LatheGeometry {
  if (sharedLanternGeo) return sharedLanternGeo;

  const points: THREE.Vector2[] = [];
  const steps = 20;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps; // 0 (bottom) to 1 (top)
    const angle = t * Math.PI;
    // Bulging oval profile with subtle bamboo-rib ripples
    const baseRadius = Math.sin(angle) * 0.24;
    const rib = Math.sin(t * Math.PI * 10) * 0.008 * Math.sin(angle);
    const r = Math.max(0.055, baseRadius + rib);
    const y = (t - 0.5) * 0.44;
    points.push(new THREE.Vector2(r, y));
  }

  sharedLanternGeo = new THREE.LatheGeometry(points, 16);
  sharedLanternGeo.computeVertexNormals();
  return sharedLanternGeo;
}

export function HoiAnLantern({ spec, timeOfDay }: HoiAnLanternProps) {
  const { position, color = '#D84B2A', scale = 1 } = spec;
  const isGolden = timeOfDay === 'golden-hour';
  const hasLight = isGolden && Math.abs(Math.round(position[2])) % 12 < 5;
  const phase = position[0] * 0.7 + position[2] * 0.35;

  const groupRef = useRef<THREE.Group>(null);
  const bodyGeo = useMemo(() => getLanternBodyGeometry(), []);
  const woodMat = useMemo(() => getDarkWoodMaterial('dark'), []);

  const silkMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: hasLight ? 0.85 : 0.42,
        roughness: 0.62,
        metalness: 0.02,
      }),
    [color, hasLight],
  );

  const tasselMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#9E2A1B',
        roughness: 0.85,
        metalness: 0.0,
      }),
    [],
  );

  const brassMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#B58938',
        roughness: 0.35,
        metalness: 0.78,
      }),
    [],
  );

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime() + phase;
    groupRef.current.rotation.z = Math.sin(t * 1.15) * 0.045;
    groupRef.current.rotation.x = Math.cos(t * 0.85) * 0.025;
  });

  return (
    <group position={position} scale={scale}>
      {/* Suspension cord */}
      <mesh position={[0, 0.24, 0]} material={woodMat}>
        <cylinderGeometry args={[0.008, 0.008, 0.48, 6]} />
      </mesh>

      <group ref={groupRef} position={[0, -0.02, 0]}>
        {/* Brass top ring */}
        <mesh position={[0, 0.26, 0]} material={brassMat}>
          <torusGeometry args={[0.025, 0.005, 6, 12]} />
        </mesh>

        {/* Top wooden collar */}
        <mesh position={[0, 0.22, 0]} material={woodMat} castShadow>
          <cylinderGeometry args={[0.072, 0.082, 0.04, 14]} />
        </mesh>

        {/* Pleated silk lantern body */}
        <mesh geometry={bodyGeo} material={silkMat} castShadow />

        {/* Bottom wooden collar */}
        <mesh position={[0, -0.22, 0]} material={woodMat} castShadow>
          <cylinderGeometry args={[0.08, 0.065, 0.04, 14]} />
        </mesh>

        {/* Brass bead */}
        <mesh position={[0, -0.255, 0]} material={brassMat}>
          <sphereGeometry args={[0.018, 8, 8]} />
        </mesh>

        {/* Hanging silk tassel */}
        <mesh position={[0, -0.37, 0]} material={tasselMat}>
          <cylinderGeometry args={[0.01, 0.026, 0.22, 8]} />
        </mesh>

        {hasLight && (
          <pointLight
            position={[0, 0, 0]}
            color="#FFB86C"
            intensity={1.6}
            distance={6.5}
            decay={2}
          />
        )}
      </group>
    </group>
  );
}
