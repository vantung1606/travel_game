import { Component, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { AdaptiveDpr, KeyboardControls } from '@react-three/drei';
import type { KeyboardControlsEntry } from '@react-three/drei';
import { Physics } from '@react-three/rapier';
import * as THREE from 'three';

import { Controls, PlayerController } from './player/PlayerController';
import type { ControlName } from './player/PlayerController';
import type {
  CameraMode,
  GameScreenState,
  GraphicsQuality,
  LandmarkSpec,
  NpcSpec,
  PerformanceStats,
  PlayerTelemetry,
  TimeOfDay,
} from './types/game';
import { TIME_PHASE_HOURS } from './types/game';
import { GameHud } from './ui/GameHud';
import { PlayTogetherHud } from './components/PlayTogetherHud';
import { LoadingOverlay, SceneErrorFallback } from './ui/LoadingOverlay';
import { MainMenu } from './ui/MainMenu';
import { TourismMapModal } from './ui/TourismMapModal';
import { TourismModal } from './ui/TourismModal';
import type { NearbyInteractionTarget } from './world/components/LandmarkMarkers';
import { PerformanceMonitor } from './world/components/PerformanceMonitor';
import { playTogetherActions } from './systems/playTogetherStore';
import { WorldScene } from './world/components/WorldScene';
import { HOI_AN_LANDMARKS, getNextTourLandmark } from './world/data/hoiAnLandmarks';
import { HOI_AN_STREET_ZONE } from './world/data/hoiAnStreetZone';

interface RootErrorBoundaryState {
  error: Error | null;
}

class CanvasErrorBoundary extends Component<
  { children: ReactNode; onReset: () => void },
  RootErrorBoundaryState
> {
  state: RootErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): RootErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error) {
    console.error('[HoiAn3D] WebGL/Scene error:', error);
  }

  render() {
    if (this.state.error) {
      return (
        <SceneErrorFallback
          errorMessage={this.state.error.message || 'Trình duyệt không hỗ trợ WebGL hoặc gặp lỗi tải tài nguyên.'}
          onRetry={() => {
            this.setState({ error: null });
            this.props.onReset();
          }}
        />
      );
    }
    return this.props.children;
  }
}

export function App() {
  const [screenState, setScreenState] = useState<GameScreenState>('menu');
  const [cameraMode, setCameraMode] = useState<CameraMode>('third-person');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('sunset');
  const [autoCycle, setAutoCycle] = useState(true);
  const timeHoursRef = useRef<number>(TIME_PHASE_HOURS.sunset);
  const [telemetry, setTelemetry] = useState<PlayerTelemetry | null>(null);
  const [sceneKey, setSceneKey] = useState(0);
  const [assetError, setAssetError] = useState<string | null>(null);
  const [graphicsQuality, setGraphicsQuality] = useState<GraphicsQuality>('high');
  const [showPerfHud, setShowPerfHud] = useState(true);
  const [perfStats, setPerfStats] = useState<PerformanceStats | null>(null);
  const [discoveredIds, setDiscoveredIds] = useState<string[]>([]);
  const [nearbyTarget, setNearbyTarget] = useState<NearbyInteractionTarget>(null);
  const [selectedLandmark, setSelectedLandmark] = useState<{
    landmark: LandmarkSpec;
    isNew: boolean;
  } | null>(null);
  const [activeNpcChat, setActiveNpcChat] = useState<NpcSpec | null>(null);
  const [showMapModal, setShowMapModal] = useState(false);
  const [customNavTarget, setCustomNavTarget] = useState<LandmarkSpec | null>(null);
  const [tourGuideEnabled, setTourGuideEnabled] = useState(true);
  const [showControlsHint, setShowControlsHint] = useState(true);
  const [souvenirCount, setSouvenirCount] = useState(0);
  const playerPositionRef = useRef(new THREE.Vector3(...HOI_AN_STREET_ZONE.spawnPosition));

  const activeNavTarget = useMemo(() => {
    if (customNavTarget) return customNavTarget;
    if (tourGuideEnabled) return getNextTourLandmark(discoveredIds);
    return null;
  }, [customNavTarget, discoveredIds, tourGuideEnabled]);

  const handleToggleMap = useCallback(() => {
    setShowMapModal((prev) => {
      const next = !prev;
      if (next && document.pointerLockElement) {
        document.exitPointerLock?.();
      }
      return next;
    });
  }, []);

  const handleInteract = useCallback(() => {
    if (selectedLandmark) {
      setSelectedLandmark(null);
      return;
    }
    if (activeNpcChat) {
      setActiveNpcChat(null);
      return;
    }
    if (!nearbyTarget) return;

    if (nearbyTarget.kind === 'landmark') {
      if (document.pointerLockElement) {
        document.exitPointerLock?.();
      }
      const lm = nearbyTarget.landmark;
      const isNew = !discoveredIds.includes(lm.id);
      if (isNew) {
        setDiscoveredIds((prev) => (prev.includes(lm.id) ? prev : [...prev, lm.id]));
        playTogetherActions.recordQuestProgress('discover', discoveredIds.length + 1);
      }
      setSelectedLandmark({ landmark: lm, isNew });
    } else if (nearbyTarget.kind === 'npc') {
      setActiveNpcChat(nearbyTarget.npc);
      playTogetherActions.recordQuestProgress('talk');
    }
  }, [activeNpcChat, discoveredIds, nearbyTarget, selectedLandmark]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'F3') {
        e.preventDefault();
        setShowPerfHud((prev) => !prev);
      } else if (e.code === 'KeyE' && !e.repeat && screenState === 'playing') {
        e.preventDefault();
        handleInteract();
      } else if (e.code === 'KeyM' && !e.repeat && screenState === 'playing') {
        e.preventDefault();
        handleToggleMap();
      } else if (e.code === 'KeyH' && !e.repeat && screenState === 'playing') {
        e.preventDefault();
        setShowControlsHint((prev) => !prev);
      } else if (e.code === 'Escape') {
        if (selectedLandmark) setSelectedLandmark(null);
        if (showMapModal) setShowMapModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleInteract, handleToggleMap, screenState, selectedLandmark, showMapModal]);

  const handleCycleQuality = useCallback(() => {
    setGraphicsQuality((prev) =>
      prev === 'high' ? 'medium' : prev === 'medium' ? 'low' : 'high',
    );
  }, []);

  const handleAssetError = useCallback((err: Error) => {
    setAssetError(err.message);
  }, []);

  const handleTogglePerfHud = useCallback(() => {
    setShowPerfHud((prev) => !prev);
  }, []);

  const activeZone = HOI_AN_STREET_ZONE;

  const keyMap = useMemo<KeyboardControlsEntry<ControlName>[]>(
    () => [
      { name: Controls.forward, keys: ['ArrowUp', 'KeyW'] },
      { name: Controls.backward, keys: ['ArrowDown', 'KeyS'] },
      { name: Controls.left, keys: ['ArrowLeft', 'KeyA'] },
      { name: Controls.right, keys: ['ArrowRight', 'KeyD'] },
      { name: Controls.jump, keys: ['Space'] },
      { name: Controls.sprint, keys: ['ShiftLeft', 'ShiftRight'] },
    ],
    []
  );

  const handleToggleCamera = useCallback(() => {
    setCameraMode((prev) => (prev === 'first-person' ? 'third-person' : 'first-person'));
  }, []);

  const handleSelectTime = useCallback((next: TimeOfDay) => {
    setTimeOfDay(next);
    timeHoursRef.current = TIME_PHASE_HOURS[next];
  }, []);

  const handleToggleTime = useCallback(() => {
    setTimeOfDay((prev) => {
      const order: TimeOfDay[] = ['dawn', 'day', 'sunset', 'night'];
      const next = order[(order.indexOf(prev) + 1) % order.length];
      timeHoursRef.current = TIME_PHASE_HOURS[next];
      return next;
    });
  }, []);

  const handleToggleAutoCycle = useCallback(() => {
    setAutoCycle((prev) => !prev);
  }, []);

  const handleExitToMenu = useCallback(() => {
    if (document.pointerLockElement) {
      document.exitPointerLock?.();
    }
    setScreenState('menu');
  }, []);

  return (
    <div className="game-viewport">
      <CanvasErrorBoundary onReset={() => setSceneKey((k) => k + 1)}>
        <KeyboardControls map={keyMap}>
          <Suspense fallback={<LoadingOverlay />}>
            <Canvas
              key={sceneKey}
              shadows={graphicsQuality === 'high' ? 'soft' : graphicsQuality !== 'low'}
              dpr={graphicsQuality === 'high' ? [1, 1.25] : [1, 1]}
              camera={{
                fov: 62,
                near: 0.1,
                far: 240,
                position: [0, 4.5, 40],
              }}
              gl={{
                antialias: true,
                preserveDrawingBuffer: true,
                powerPreference: 'high-performance',
                toneMapping: THREE.ACESFilmicToneMapping,
                toneMappingExposure: 1.0,
              }}
              onCreated={({ gl }) => {
                gl.outputColorSpace = THREE.SRGBColorSpace;
                gl.shadowMap.type = THREE.PCFSoftShadowMap;
              }}
            >
              <AdaptiveDpr pixelated={false} />
              <PerformanceMonitor
                enabled={screenState === 'playing' && showPerfHud}
                onStats={setPerfStats}
              />
              <Physics gravity={[0, -18, 0]}>
                <WorldScene
                  zone={activeZone}
                  timeHoursRef={timeHoursRef}
                  autoCycle={autoCycle}
                  graphicsQuality={graphicsQuality}
                  discoveredIds={discoveredIds}
                  activeChatNpcId={activeNpcChat?.id ?? null}
                  playerPositionRef={playerPositionRef}
                  onNearbyChange={setNearbyTarget}
                  onAssetError={handleAssetError}
                />

                {screenState === 'playing' && (
                  <PlayerController
                    spawnPosition={activeZone.spawnPosition}
                    cameraMode={cameraMode}
                    onToggleCamera={handleToggleCamera}
                    playerPositionRef={playerPositionRef}
                    onTelemetry={setTelemetry}
                  />
                )}
              </Physics>
            </Canvas>
          </Suspense>
        </KeyboardControls>
      </CanvasErrorBoundary>

      {assetError && (
        <div className="asset-toast" role="alert">
          <span>Cảnh báo tài nguyên 3D: {assetError}</span>
          <button type="button" onClick={() => setAssetError(null)}>
            Đóng
          </button>
        </div>
      )}

      {screenState === 'menu' ? (
        <MainMenu
          zoneName={activeZone.name}
          zoneSubtitle={activeZone.subtitle}
          timeOfDay={timeOfDay}
          onChangeTimeOfDay={handleSelectTime}
          onStart={() => setScreenState('playing')}
        />
      ) : (
        <>
          <GameHud
            zoneName={activeZone.name}
            cameraMode={cameraMode}
            timeOfDay={timeOfDay}
            autoCycle={autoCycle}
            graphicsQuality={graphicsQuality}
          showPerfHud={showPerfHud}
          showControlsHint={showControlsHint}
          perfStats={perfStats}
          telemetry={telemetry}
          discoveredIds={discoveredIds}
          nearbyTarget={nearbyTarget}
          activeNpcChat={activeNpcChat}
          navTarget={activeNavTarget}
          souvenirCount={souvenirCount}
          onBuySouvenir={() => setSouvenirCount((c) => c + 1)}
          onToggleMap={handleToggleMap}
          onClearNavTarget={() => {
            setCustomNavTarget(null);
            setTourGuideEnabled(false);
          }}
          onInteract={handleInteract}
          onCloseNpcChat={() => setActiveNpcChat(null)}
          onToggleCamera={handleToggleCamera}
          onToggleTimeOfDay={handleToggleTime}
          onToggleAutoCycle={handleToggleAutoCycle}
          onCycleQuality={handleCycleQuality}
          onTogglePerfHud={handleTogglePerfHud}
          onToggleControlsHint={() => setShowControlsHint((prev) => !prev)}
          onExitToMenu={handleExitToMenu}
        />
        <PlayTogetherHud />
        </>
      )}

      {selectedLandmark && (
        <TourismModal
          landmark={selectedLandmark.landmark}
          isNewlyDiscovered={selectedLandmark.isNew}
          discoveredCount={discoveredIds.length}
          totalLandmarks={HOI_AN_LANDMARKS.length}
          onClose={() => setSelectedLandmark(null)}
        />
      )}

      {showMapModal && (
        <TourismMapModal
          playerPosition={
            telemetry?.position ?? {
              x: activeZone.spawnPosition[0],
              y: activeZone.spawnPosition[1],
              z: activeZone.spawnPosition[2],
            }
          }
          discoveredIds={discoveredIds}
          navTargetId={activeNavTarget?.id ?? null}
          tourGuideEnabled={tourGuideEnabled}
          onEnableTourGuide={() => {
            setCustomNavTarget(null);
            setTourGuideEnabled(true);
            setShowMapModal(false);
          }}
          onSelectNavTarget={(lm) => {
            setCustomNavTarget(lm);
            setTourGuideEnabled(false);
            setShowMapModal(false);
          }}
          onClearNavTarget={() => {
            setCustomNavTarget(null);
            setTourGuideEnabled(false);
          }}
          onClose={() => setShowMapModal(false)}
        />
      )}
    </div>
  );
}

export default App;
