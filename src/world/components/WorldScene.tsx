import React, { Suspense } from 'react';
import type { GraphicsQuality, MapZoneConfig, TimeOfDay } from '../../types/game';
import { AssetErrorBoundary, GltfModel } from '../../utils/gltfAssetLoader';
import { ChuaCauBridge } from './ChuaCauBridge';
import { HoaiRiverZone } from './HoaiRiverZone';
import { HoiAnHouse } from './HoiAnHouse';
import { HoiAnLantern } from './HoiAnLantern';
import { HoiAnTree } from './HoiAnTree';
import { NaturalLighting } from './NaturalLighting';
import { StreetEnvironment } from './StreetEnvironment';

interface WorldSceneProps {
  zone: MapZoneConfig;
  timeOfDay: TimeOfDay;
  graphicsQuality?: GraphicsQuality;
  onAssetError?: (error: Error) => void;
}

export const WorldScene: React.FC<WorldSceneProps> = React.memo(({
  zone,
  timeOfDay,
  graphicsQuality = 'high',
  onAssetError,
}) => {
  return (
    <>
      <NaturalLighting timeOfDay={timeOfDay} graphicsQuality={graphicsQuality} />

      <StreetEnvironment
        streetLength={zone.streetLength}
        streetWidth={zone.streetWidth}
      />

      {/* Landmarks: Chua Cau Bridge + Hoai Riverfront & Boat Dock */}
      <ChuaCauBridge position={[0, 0, -49.5]} />
      <HoaiRiverZone />

      {zone.buildings.map((building) => (
        <HoiAnHouse key={building.id} spec={building} />
      ))}

      {zone.trees.map((tree) => (
        <HoiAnTree key={tree.id} spec={tree} />
      ))}

      {zone.lanterns.map((lantern) => (
        <HoiAnLantern key={lantern.id} spec={lantern} timeOfDay={timeOfDay} />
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
