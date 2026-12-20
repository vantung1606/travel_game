import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface CinematicAtmosphereProps {
  timeHoursRef: React.MutableRefObject<number>;
  graphicsQuality?: 'high' | 'medium' | 'low';
}

type MoteSeed = { x: number; y: number; z: number; phase: number; speed: number; radius: number };

const FIREFLY_COUNT = 56;
const DUST_COUNT = 72;

const FIREFLY_MAT = new THREE.MeshBasicMaterial({
  color: '#FFD27A',
  transparent: true,
  opacity: 0,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});

const DUST_MAT = new THREE.MeshBasicMaterial({
  color: '#FFE8C2',
  transparent: true,
  opacity: 0.12,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});

/** Small, low-cost atmosphere pass for depth and a premium evening mood. */
export const CinematicAtmosphere: React.FC<CinematicAtmosphereProps> = React.memo(
  ({ timeHoursRef, graphicsQuality = 'high' }) => {
    const fireflyRef = useRef<THREE.InstancedMesh>(null);
    const dustRef = useRef<THREE.InstancedMesh>(null);
    const dummy = useMemo(() => new THREE.Object3D(), []);

    const fireflies = useMemo<MoteSeed[]>(
      () =>
        Array.from({ length: FIREFLY_COUNT }, (_, i) => ({
          x: ((i * 17.13) % 30) - 15,
          y: 0.6 + ((i * 7.7) % 5.8),
          z: ((i * 23.17) % 72) - 44,
          phase: i * 1.71,
          speed: 0.35 + (i % 5) * 0.08,
          radius: 0.28 + (i % 4) * 0.08,
        })),
      [],
    );

    const dust = useMemo<MoteSeed[]>(
      () =>
        Array.from({ length: DUST_COUNT }, (_, i) => ({
          x: ((i * 11.9) % 24) - 12,
          y: 1.2 + ((i * 5.3) % 7.5),
          z: ((i * 19.1) % 68) - 42,
          phase: i * 0.93,
          speed: 0.08 + (i % 4) * 0.025,
          radius: 0.08 + (i % 3) * 0.035,
        })),
      [],
    );

    useFrame(({ clock }) => {
      const t = clock.elapsedTime;
      const hour = timeHoursRef.current;
      const night = hour >= 18.2 || hour <= 5.2;
      const dusk = hour >= 17.0 && hour < 18.2;
      const fireflyOpacity = night ? 0.88 : dusk ? (hour - 17.0) / 1.2 * 0.32 : 0;

      if (fireflyRef.current) {
        fireflyRef.current.visible = graphicsQuality !== 'low' && fireflyOpacity > 0.01;
        FIREFLY_MAT.opacity = fireflyOpacity;
        for (let i = 0; i < fireflies.length; i += 1) {
          const mote = fireflies[i];
          const pulse = 0.7 + 0.3 * Math.sin(t * 3.2 + mote.phase);
          dummy.position.set(
            mote.x + Math.sin(t * mote.speed + mote.phase) * mote.radius,
            mote.y + Math.sin(t * 0.8 + mote.phase) * 0.16,
            mote.z + Math.cos(t * mote.speed * 0.75 + mote.phase) * mote.radius,
          );
          dummy.scale.setScalar(0.055 + pulse * 0.04);
          dummy.updateMatrix();
          fireflyRef.current.setMatrixAt(i, dummy.matrix);
        }
        fireflyRef.current.instanceMatrix.needsUpdate = true;
      }

      if (dustRef.current) {
        dustRef.current.visible = graphicsQuality !== 'low';
        for (let i = 0; i < dust.length; i += 1) {
          const mote = dust[i];
          dummy.position.set(
            mote.x + Math.sin(t * mote.speed + mote.phase) * 0.18,
            mote.y + Math.sin(t * 0.3 + mote.phase) * 0.2,
            mote.z + Math.cos(t * mote.speed + mote.phase) * 0.16,
          );
          dummy.scale.setScalar(mote.radius);
          dummy.updateMatrix();
          dustRef.current.setMatrixAt(i, dummy.matrix);
        }
        dustRef.current.instanceMatrix.needsUpdate = true;
      }
    });

    return (
      <group name="cinematic-atmosphere" frustumCulled={false}>
        <instancedMesh ref={fireflyRef} args={[undefined, undefined, FIREFLY_COUNT]} material={FIREFLY_MAT}>
          <sphereGeometry args={[1, 6, 6]} />
        </instancedMesh>
        <instancedMesh ref={dustRef} args={[undefined, undefined, DUST_COUNT]} material={DUST_MAT}>
          <sphereGeometry args={[1, 5, 5]} />
        </instancedMesh>
      </group>
    );
  },
);
