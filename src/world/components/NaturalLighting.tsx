import React from 'react';
import { ContactShadows, Environment, Sky } from '@react-three/drei';
import type { GraphicsQuality, TimeOfDay } from '../../types/game';

interface NaturalLightingProps {
  timeOfDay: TimeOfDay;
  graphicsQuality?: GraphicsQuality;
}

export const NaturalLighting: React.FC<NaturalLightingProps> = ({
  timeOfDay,
  graphicsQuality = 'high',
}) => {
  const isGolden = timeOfDay === 'golden-hour';

  const sunPosition: [number, number, number] = isGolden ? [32, 16, -24] : [26, 38, 18];
  const sunColor = isGolden ? '#FFC88A' : '#FFF6E5';
  const sunIntensity = isGolden ? 2.8 : 3.1;
  const ambientIntensity = isGolden ? 0.35 : 0.48;
  const fogColor = isGolden ? '#E5C6A4' : '#DCE7EE';

  return (
    <>
      <color attach="background" args={[fogColor]} />
      <fog attach="fog" args={[fogColor, 34, 115]} />

      <Sky
        distance={450000}
        sunPosition={sunPosition}
        inclination={isGolden ? 0.48 : 0.6}
        azimuth={0.25}
        turbidity={isGolden ? 8.5 : 4.2}
        rayleigh={isGolden ? 2.4 : 1.1}
        mieCoefficient={0.005}
        mieDirectionalG={0.82}
      />

      {/* Soft sky/ground bounce illumination */}
      <hemisphereLight
        args={[isGolden ? '#FFE2B8' : '#EBF5FF', '#6F5842', isGolden ? 0.75 : 0.9]}
      />
      <ambientLight intensity={ambientIntensity} color="#FFF8EE" />

      {/* Main Sunlight with soft shadows */}
      <directionalLight
        position={sunPosition}
        intensity={sunIntensity}
        color={sunColor}
        castShadow={graphicsQuality !== 'low'}
        shadow-mapSize-width={graphicsQuality === 'high' ? 2048 : 1024}
        shadow-mapSize-height={graphicsQuality === 'high' ? 2048 : 1024}
        shadow-camera-near={1}
        shadow-camera-far={130}
        shadow-camera-left={-45}
        shadow-camera-right={45}
        shadow-camera-top={45}
        shadow-camera-bottom={-45}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
      />

      {/* Grounded contact shadows for realistic depth */}
      {graphicsQuality === 'high' && (
        <ContactShadows
          position={[0, 0.015, 0]}
          opacity={0.42}
          scale={75}
          blur={1.8}
          far={8}
          resolution={512}
          frames={1}
        />
      )}

      {/* Subtle PBR environment reflections (cached single-frame PMREM) */}
      <Environment
        preset={isGolden ? 'sunset' : 'park'}
        environmentIntensity={isGolden ? 0.36 : 0.38}
        frames={1}
        resolution={128}
      />
    </>
  );
};
