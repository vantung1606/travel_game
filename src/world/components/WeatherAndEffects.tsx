import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { usePlayTogetherSelector } from '../../systems/playTogetherStore';

const RAIN_COUNT = 240;
const PETAL_COUNT = 42;
const FIREWORK_COUNT = 36;

const RAIN_MAT = new THREE.MeshBasicMaterial({
  color: '#BAE6FD',
  transparent: true,
  opacity: 0.5,
});
const PETAL_MAT = new THREE.MeshStandardMaterial({
  color: '#F472B6',
  roughness: 0.7,
  side: THREE.DoubleSide,
});
const FW_MAT = new THREE.MeshBasicMaterial({ color: '#FACC15' });

/**
 * Hiệu ứng thời tiết & hạt 3D: Mưa rào nhiệt đới, cánh hoa giấy rơi, và pháo hoa chúc mừng.
 */
export const WeatherAndEffects: React.FC = React.memo(() => {
    const rainEnabled = usePlayTogetherSelector((s) => s.rainEnabled);
    const fireworksTrigger = usePlayTogetherSelector((s) => s.fireworksTrigger);
    const rainRef = useRef<THREE.InstancedMesh>(null);
    const petalRef = useRef<THREE.InstancedMesh>(null);
    const fwRef = useRef<THREE.InstancedMesh>(null);
    const dummy = useMemo(() => new THREE.Object3D(), []);

    const rainDrops = useMemo(
      () =>
        Array.from({ length: RAIN_COUNT }, () => ({
          ox: (Math.random() - 0.5) * 34,
          oy: Math.random() * 14 + 1,
          oz: (Math.random() - 0.5) * 34,
          speed: 14 + Math.random() * 6,
        })),
      [],
    );

    const petals = useMemo(
      () =>
        Array.from({ length: PETAL_COUNT }, () => ({
          x: (Math.random() - 0.5) * 26,
          y: Math.random() * 7 + 1,
          z: (Math.random() - 0.5) * 80 - 15,
          phase: Math.random() * Math.PI * 2,
          speed: 0.7 + Math.random() * 0.6,
        })),
      [],
    );

    const fwParticles = useMemo(
      () =>
        Array.from({ length: FIREWORK_COUNT }, () => {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.random() * Math.PI;
          const spd = 2.5 + Math.random() * 4.5;
          return {
            vx: Math.sin(phi) * Math.cos(theta) * spd,
            vy: Math.cos(phi) * spd + 3.2,
            vz: Math.sin(phi) * Math.sin(theta) * spd,
          };
        }),
      [],
    );

    useFrame((state, delta) => {
      const px = state.camera.position.x;
      const pz = state.camera.position.z;
      const t = state.clock.elapsedTime;

      if (rainRef.current && rainEnabled) {
        for (let i = 0; i < RAIN_COUNT; i++) {
          const d = rainDrops[i];
          d.oy -= delta * d.speed;
          if (d.oy < 0) d.oy = 14 + Math.random() * 2;
          dummy.position.set(px + d.ox, d.oy, pz + d.oz);
          dummy.rotation.set(0, 0, 0.08);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          rainRef.current.setMatrixAt(i, dummy.matrix);
        }
        rainRef.current.instanceMatrix.needsUpdate = true;
      }

      if (petalRef.current) {
        for (let i = 0; i < PETAL_COUNT; i++) {
          const p = petals[i];
          p.y -= delta * p.speed;
          if (p.y < 0.1) p.y = 7.5;
          dummy.position.set(p.x + Math.sin(t + p.phase) * 0.8, p.y, p.z + Math.cos(t * 0.7 + p.phase) * 0.6);
          dummy.rotation.set(t + p.phase, t * 0.8, p.phase);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          petalRef.current.setMatrixAt(i, dummy.matrix);
        }
        petalRef.current.instanceMatrix.needsUpdate = true;
      }

      if (fwRef.current && fireworksTrigger > 0) {
        const age = (Date.now() - fireworksTrigger) / 1000;
        if (age < 1.8) {
          fwRef.current.visible = true;
          const sc = Math.max(0.01, 1 - age / 1.8);
          for (let i = 0; i < FIREWORK_COUNT; i++) {
            const fp = fwParticles[i];
            dummy.position.set(
              px + fp.vx * age,
              2.6 + fp.vy * age - 4.2 * age * age,
              pz + fp.vz * age,
            );
            dummy.scale.setScalar(sc);
            dummy.updateMatrix();
            fwRef.current.setMatrixAt(i, dummy.matrix);
          }
          fwRef.current.instanceMatrix.needsUpdate = true;
        } else {
          fwRef.current.visible = false;
        }
      }
    });

    return (
      <group>
        {rainEnabled && (
          <instancedMesh ref={rainRef} args={[undefined, undefined, RAIN_COUNT]} material={RAIN_MAT} frustumCulled={false}>
            <boxGeometry args={[0.018, 0.55, 0.018]} />
          </instancedMesh>
        )}

        <instancedMesh ref={petalRef} args={[undefined, undefined, PETAL_COUNT]} material={PETAL_MAT} frustumCulled={false}>
          <planeGeometry args={[0.09, 0.06]} />
        </instancedMesh>

        <instancedMesh
          ref={fwRef}
          args={[undefined, undefined, FIREWORK_COUNT]}
          material={FW_MAT}
          visible={false}
          frustumCulled={false}
        >
          <sphereGeometry args={[0.075, 6, 6]} />
        </instancedMesh>
      </group>
    );
  });
