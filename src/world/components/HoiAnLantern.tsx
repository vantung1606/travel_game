import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { LanternSpec, TimeOfDay } from '../../types/game';
import { getDarkWoodMaterial } from '../materials/hoiAnPbrMaterials';

interface HoiAnLanternProps {
  spec: LanternSpec;
  timeOfDay: TimeOfDay;
}

let sharedLanternGeo: THREE.LatheGeometry | null = null;
const silkMaterialCache = new Map<string, THREE.MeshStandardMaterial>();
let sharedTasselMat: THREE.MeshStandardMaterial | null = null;
let sharedBrassMat: THREE.MeshStandardMaterial | null = null;

function getLanternBodyGeometry(): THREE.LatheGeometry {
  if (sharedLanternGeo) return sharedLanternGeo;

  const points: THREE.Vector2[] = [];
  const steps = 16;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * Math.PI;
    const baseRadius = Math.sin(angle) * 0.24;
    const rib = Math.sin(t * Math.PI * 10) * 0.008 * Math.sin(angle);
    const r = Math.max(0.055, baseRadius + rib);
    const y = (t - 0.5) * 0.44;
    points.push(new THREE.Vector2(r, y));
  }

  sharedLanternGeo = new THREE.LatheGeometry(points, 14);
  sharedLanternGeo.computeVertexNormals();
  return sharedLanternGeo;
}

function getSilkMaterial(color: string, isGolden: boolean): THREE.MeshStandardMaterial {
  const key = `${color}:${isGolden ? 'g' : 'm'}`;
  const cached = silkMaterialCache.get(key);
  if (cached) return cached;
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: isGolden ? 0.95 : 0.48,
    roughness: 0.65,
    metalness: 0.02,
    envMapIntensity: 0.25,
  });
  silkMaterialCache.set(key, mat);
  return mat;
}

function getTasselMaterial(): THREE.MeshStandardMaterial {
  if (!sharedTasselMat) {
    sharedTasselMat = new THREE.MeshStandardMaterial({
      color: '#9E2A1B',
      roughness: 0.88,
      metalness: 0.0,
    });
  }
  return sharedTasselMat;
}

function getBrassMaterial(): THREE.MeshStandardMaterial {
  if (!sharedBrassMat) {
    sharedBrassMat = new THREE.MeshStandardMaterial({
      color: '#B58938',
      roughness: 0.35,
      metalness: 0.78,
    });
  }
  return sharedBrassMat;
}

export const HoiAnLantern: React.FC<HoiAnLanternProps> = React.memo(({ spec, timeOfDay }) => {
  const { position, color = '#D84B2A', scale = 1 } = spec;
  const isGolden = timeOfDay === 'golden-hour';
  // Limit dynamic pointLights to central lanterns (3 lights total) to keep shader cost low
  const hasLight = isGolden && Math.abs(position[0]) < 0.2 && Math.abs(Math.round(position[2])) % 24 < 6;
  const phase = position[0] * 0.7 + position[2] * 0.35;

  const groupRef = useRef<THREE.Group>(null);
  const bodyGeo = getLanternBodyGeometry();
  const woodMat = getDarkWoodMaterial('dark');
  const silkMat = getSilkMaterial(color, isGolden);
  const tasselMat = getTasselMaterial();
  const brassMat = getBrassMaterial();

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime() + phase;
    groupRef.current.rotation.z = Math.sin(t * 1.15) * 0.04;
    groupRef.current.rotation.x = Math.cos(t * 0.85) * 0.022;
  });

  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.24, 0]} material={woodMat}>
        <cylinderGeometry args={[0.008, 0.008, 0.48, 6]} />
      </mesh>

      <group ref={groupRef} position={[0, -0.02, 0]}>
        <mesh position={[0, 0.26, 0]} material={brassMat}>
          <torusGeometry args={[0.025, 0.005, 6, 10]} />
        </mesh>
        <mesh position={[0, 0.22, 0]} material={woodMat}>
          <cylinderGeometry args={[0.072, 0.082, 0.04, 12]} />
        </mesh>
        <mesh geometry={bodyGeo} material={silkMat} />
        <mesh position={[0, -0.22, 0]} material={woodMat}>
          <cylinderGeometry args={[0.08, 0.065, 0.04, 12]} />
        </mesh>
        <mesh position={[0, -0.255, 0]} material={brassMat}>
          <sphereGeometry args={[0.018, 8, 8]} />
        </mesh>
        <mesh position={[0, -0.37, 0]} material={tasselMat}>
          <cylinderGeometry args={[0.01, 0.026, 0.22, 8]} />
        </mesh>

        {hasLight && (
          <pointLight
            position={[0, -0.1, 0]}
            color="#FFAE5C"
            intensity={2.2}
            distance={11}
            decay={2}
          />
        )}
      </group>
    </group>
  );
});
