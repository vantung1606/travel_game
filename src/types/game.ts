export type GameScreenState = 'menu' | 'playing';

export type CameraMode = 'first-person' | 'third-person';

export type TimeOfDay = 'morning' | 'golden-hour';

export type GraphicsQuality = 'low' | 'medium' | 'high';

export interface PerformanceStats {
  fps: number;
  drawCalls: number;
  triangles: number;
}

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface BuildingSpec {
  id: string;
  name: string;
  position: [number, number, number];
  rotationY: number;
  width: number;
  depth: number;
  height: number;
  floors: 1 | 2;
  wallTint?: string;
  roofTint?: string;
  hasBalcony?: boolean;
  lanternColor?: string;
  signText?: string;
}

export interface TreeSpec {
  id: string;
  position: [number, number, number];
  scale: number;
  variant: 'banyan' | 'bougainvillea';
}

export interface LanternSpec {
  id: string;
  position: [number, number, number];
  color: string;
  scale?: number;
}

export interface MapZoneConfig {
  id: string;
  name: string;
  subtitle: string;
  streetLength: number;
  streetWidth: number;
  spawnPosition: [number, number, number];
  buildings: BuildingSpec[];
  trees: TreeSpec[];
  lanterns: LanternSpec[];
  /** Optional external GLB/GLTF props to stream into the scene when available. */
  externalModels?: ExternalModelSpec[];
}

export interface ExternalModelSpec {
  id: string;
  url: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  castShadow?: boolean;
  receiveShadow?: boolean;
}

export interface PlayerTelemetry {
  position: Vec3;
  speed: number;
  cameraMode: CameraMode;
  pointerLocked: boolean;
  isGrounded: boolean;
}

