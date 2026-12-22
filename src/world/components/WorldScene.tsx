import React, { Suspense, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { GraphicsQuality, MapZoneConfig } from '../../types/game';
import { AssetErrorBoundary, GltfModel } from '../../utils/gltfAssetLoader';
import { ChuaCauBridge } from './ChuaCauBridge';
import { FishingAndPetSystem } from './FishingAndPetSystem';
import { HoaiRiverZone } from './HoaiRiverZone';
import { HoiAnAlleyZone } from './HoiAnAlleyZone';
import { HoiAnHouse } from './HoiAnHouse';
import { HoiAnLantern } from './HoiAnLantern';
import { HoiAnNpcs } from './HoiAnNpcs';
import { HoiAnPerimeterWalls } from './HoiAnPerimeterWalls';
import { HoiAnStreetLife } from './HoiAnStreetLife';
import { HoiAnTree } from './HoiAnTree';
import { LandmarkMarkers } from './LandmarkMarkers';
import type { NearbyInteractionTarget } from './LandmarkMarkers';
import { NaturalLighting } from './NaturalLighting';
import { StreetEnvironment } from './StreetEnvironment';
import { InteractiveWorldProps } from './InteractiveWorldProps';
import { WeatherAndEffects } from './WeatherAndEffects';
import { ExpandedRiverPark } from './ExpandedRiverPark';
import { HoiAnAuthenticDecor } from './HoiAnAuthenticDecor';
import { SkyAtmosphere3D } from './SkyAtmosphere3D';
import { SurroundingWorldExpansion } from './SurroundingWorldExpansion';
import { CinematicAtmosphere } from './CinematicAtmosphere';

interface WorldSceneProps {
  zone: MapZoneConfig;
  timeHoursRef: React.MutableRefObject<number>;
  autoCycle: boolean;
  graphicsQuality?: GraphicsQuality;
  discoveredIds: string[];
  activeChatNpcId: string | null;
  playerPositionRef: React.MutableRefObject<THREE.Vector3>;
  onNearbyChange: (target: NearbyInteractionTarget) => void;
  onAssetError?: (error: Error) => void;
}

const LANTERN_WIRE_ZS = [22, 10, -2, -14, -25];
const WIRE_MAT = new THREE.MeshStandardMaterial({ color: '#1C1917', roughness: 0.9 });

function StreetLanternCables() {
  const cableGeos = useMemo(() => {
    return LANTERN_WIRE_ZS.map((z) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-4.95, 4.75, z),
        new THREE.Vector3(-2.2, 4.55, z),
        new THREE.Vector3(0, 4.72, z),
        new THREE.Vector3(2.2, 4.55, z),
        new THREE.Vector3(4.95, 4.75, z),
      ]);
      return new THREE.TubeGeometry(curve, 16, 0.014, 5, false);
    });
  }, []);

  return (
    <group name="lantern-catenary-wires">
      {cableGeos.map((geo, idx) => (
        <mesh key={`wire-${idx}`} geometry={geo} material={WIRE_MAT} />
      ))}
    </group>
  );
}

export const WorldScene: React.FC<WorldSceneProps> = React.memo(({
  zone,
  timeHoursRef,
  autoCycle,
  graphicsQuality = 'high',
  discoveredIds,
  activeChatNpcId,
  onNearbyChange,
  onAssetError,
  playerPositionRef,
}) => {
  const npcPosRegistry = useRef<Record<string, THREE.Vector3>>({});

  return (
    <>
      <NaturalLighting
        timeHoursRef={timeHoursRef}
        autoCycle={autoCycle}
        graphicsQuality={graphicsQuality}
      />

      <StreetEnvironment
        streetLength={zone.streetLength}
        streetWidth={zone.streetWidth}
      />

      {/* Landmarks: Chua Cau Bridge + Hoai Riverfront + Alleyway & Cafes + Street Life + Perimeter Walls */}
      <ChuaCauBridge position={[0, 0, -49.5]} />
      <HoaiRiverZone />
      <HoiAnAlleyZone />
      <HoiAnPerimeterWalls />
      <HoiAnStreetLife />
      <FishingAndPetSystem />
      <InteractiveWorldProps />
      <WeatherAndEffects />
      <ExpandedRiverPark />
      <HoiAnAuthenticDecor />
      <SkyAtmosphere3D timeHoursRef={timeHoursRef} />
      <CinematicAtmosphere timeHoursRef={timeHoursRef} graphicsQuality={graphicsQuality} />
      <SurroundingWorldExpansion />

      {/* NPCs & Tourism Interaction Beacons */}
      <HoiAnNpcs
        activeChatNpcId={activeChatNpcId}
        playerPositionRef={playerPositionRef}
        npcPosRegistry={npcPosRegistry}
      />
      <LandmarkMarkers
        discoveredIds={discoveredIds}
        npcPosRegistry={npcPosRegistry}
        onNearbyChange={onNearbyChange}
      />

      {zone.buildings.map((building) => (
        <HoiAnHouse key={building.id} spec={building} />
      ))}

      {zone.trees.map((tree) => (
        <HoiAnTree key={tree.id} spec={tree} />
      ))}

      {zone.lanterns.map((lantern) => (
        <HoiAnLantern key={lantern.id} spec={lantern} />
      ))}
      <StreetLanternCables />

      {/* Extensible slot for external GLB/GLTF models with safe Suspense + ErrorBoundary */}
      {zone.externalModels?.map((model) => (
        <AssetErrorBoundary key={model.id} onError={onAssetError}>
          <Suspense fallback={null}>
            <GltfModel
              url={model.url}
              position={model.position}
              rotation={model.rotation}
              scale={model.scale}
              castShadow={model.castShadow}
              receiveShadow={model.receiveShadow}
            />
          </Suspense>
        </AssetErrorBoundary>
      ))}
    </>
  );
});
