import React, { Suspense, useRef } from 'react';
import * as THREE from 'three';
import type { GraphicsQuality, MapZoneConfig } from '../../types/game';
import { AssetErrorBoundary, GltfModel } from '../../utils/gltfAssetLoader';
import { ChuaCauBridge } from './ChuaCauBridge';
import { HoaiRiverZone } from './HoaiRiverZone';
import { HoiAnAlleyZone } from './HoiAnAlleyZone';
import { HoiAnHouse } from './HoiAnHouse';
import { HoiAnLantern } from './HoiAnLantern';
import { HoiAnNpcs } from './HoiAnNpcs';
import { HoiAnTree } from './HoiAnTree';
import { LandmarkMarkers } from './LandmarkMarkers';
import type { NearbyInteractionTarget } from './LandmarkMarkers';
import { NaturalLighting } from './NaturalLighting';
import { StreetEnvironment } from './StreetEnvironment';

interface WorldSceneProps {
  zone: MapZoneConfig;
  timeHoursRef: React.MutableRefObject<number>;
  autoCycle: boolean;
  graphicsQuality?: GraphicsQuality;
  discoveredIds: string[];
  activeChatNpcId: string | null;
  onNearbyChange: (target: NearbyInteractionTarget) => void;
  onAssetError?: (error: Error) => void;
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

      {/* Landmarks: Chua Cau Bridge + Hoai Riverfront + Alleyway & Cafes */}
      <ChuaCauBridge position={[0, 0, -49.5]} />
      <HoaiRiverZone />
      <HoiAnAlleyZone />

      {/* NPCs & Tourism Interaction Beacons */}
      <HoiAnNpcs activeChatNpcId={activeChatNpcId} npcPosRegistry={npcPosRegistry} />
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
