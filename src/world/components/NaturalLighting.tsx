import React, { useMemo, useRef } from 'react';
import { ContactShadows, Environment, Sky } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { GraphicsQuality } from '../../types/game';
import {
  createDayNightState,
  evaluateDayNightState,
  formatGameClock,
  publishGameClock,
} from '../systems/dayNightCycle';

interface NaturalLightingProps {
  timeHoursRef: React.MutableRefObject<number>;
  autoCycle: boolean;
  graphicsQuality?: GraphicsQuality;
}

const STREET_POINT_LIGHT_POSITIONS: Array<[number, number, number]> = [
  [0, 3.8, 22],
  [0, 3.8, 4],
  [0, 3.8, -16],
  [0, 3.2, -49.5], // Chùa Cầu warm glow at night
];

export const NaturalLighting: React.FC<NaturalLightingProps> = React.memo(({
  timeHoursRef,
  autoCycle,
  graphicsQuality = 'high',
}) => {
  const stateRef = useRef(createDayNightState(timeHoursRef.current));
  const bgRef = useRef<THREE.Color>(null);
  const fogRef = useRef<THREE.Fog>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const dirLightRef = useRef<THREE.DirectionalLight>(null);
  const pointLightRefs = useRef<Array<THREE.PointLight | null>>([]);
  const skyGroupRef = useRef<THREE.Group>(null);
  const lastClockRef = useRef('');
  const clockAccumRef = useRef(0);

  const initial = useMemo(() => createDayNightState(timeHoursRef.current), [timeHoursRef]);

  useFrame((_, delta) => {
    if (autoCycle) {
      // Gentle cycle (~0.065 game-hours/sec) so players enjoy each phase comfortably
      timeHoursRef.current = (timeHoursRef.current + delta * 0.065) % 24;
    }

    const s = stateRef.current;
    evaluateDayNightState(timeHoursRef.current, s);

    if (bgRef.current) bgRef.current.copy(s.skyColor);
    if (fogRef.current) fogRef.current.color.copy(s.skyColor);

    if (hemiRef.current) {
      hemiRef.current.color.copy(s.hemiSkyColor);
      hemiRef.current.groundColor.copy(s.hemiGroundColor);
      hemiRef.current.intensity = s.hemiIntensity;
    }

    if (ambientRef.current) {
      ambientRef.current.intensity = s.ambientIntensity;
    }

    if (dirLightRef.current) {
      dirLightRef.current.position.copy(s.sunPosition);
      dirLightRef.current.color.copy(s.sunColor);
      dirLightRef.current.intensity = s.sunIntensity;
    }

    if (skyGroupRef.current) {
      skyGroupRef.current.visible = !s.isNight;
    }

    for (const pl of pointLightRefs.current) {
      if (pl) {
        pl.intensity = s.pointLightIntensity;
      }
    }

    // Publish clock updates directly to HUD subscribers without re-rendering App/Canvas
    clockAccumRef.current += delta;
    if (clockAccumRef.current >= 0.45) {
      clockAccumRef.current = 0;
      const text = formatGameClock(s.hours);
      if (text !== lastClockRef.current) {
        lastClockRef.current = text;
        publishGameClock(text, s.phase);
      }
    }
  });

  return (
    <>
      <color ref={bgRef} attach="background" args={[initial.skyColor.getStyle()]} />
      <fog ref={fogRef} attach="fog" args={[initial.skyColor.getStyle(), 36, 125]} />

      {/* Realistic daytime/sunset sky dome */}
      <group ref={skyGroupRef}>
        <Sky
          distance={450000}
          sunPosition={[26, 22, -18]}
          inclination={0.55}
          azimuth={0.25}
          turbidity={5.5}
          rayleigh={1.6}
          mieCoefficient={0.005}
          mieDirectionalG={0.82}
        />
      </group>

      <hemisphereLight
        ref={hemiRef}
        args={[initial.hemiSkyColor, initial.hemiGroundColor, initial.hemiIntensity]}
      />
      <ambientLight ref={ambientRef} intensity={initial.ambientIntensity} color="#FFF6E8" />

      <directionalLight
        ref={dirLightRef}
        position={[initial.sunPosition.x, initial.sunPosition.y, initial.sunPosition.z]}
        intensity={initial.sunIntensity}
        color={initial.sunColor}
        castShadow={graphicsQuality !== 'low'}
        shadow-mapSize-width={graphicsQuality === 'high' ? 1536 : 1024}
        shadow-mapSize-height={graphicsQuality === 'high' ? 1536 : 1024}
        shadow-camera-near={1}
        shadow-camera-far={135}
        shadow-camera-left={-48}
        shadow-camera-right={48}
        shadow-camera-top={48}
        shadow-camera-bottom={-48}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
      />

      {/* Fixed 4 warm street pointLights whose intensity scales smoothly at night (no shader recompile) */}
      {STREET_POINT_LIGHT_POSITIONS.map((pos, idx) => (
        <pointLight
          key={`street-pl-${idx}`}
          ref={(el) => {
            pointLightRefs.current[idx] = el;
          }}
          position={pos}
          color="#FFE2B5"
          intensity={initial.pointLightIntensity}
          distance={24}
          decay={1.65}
        />
      ))}

      {graphicsQuality === 'high' && (
        <ContactShadows
          position={[0, 0.015, 0]}
          opacity={0.4}
          scale={75}
          blur={1.8}
          far={8}
          resolution={512}
          frames={1}
        />
      )}

      <Environment preset="sunset" environmentIntensity={0.34} frames={1} resolution={128} />
    </>
  );
});
