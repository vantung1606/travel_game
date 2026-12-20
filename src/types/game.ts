export type GameScreenState = 'menu' | 'playing';

export type CameraMode = 'first-person' | 'third-person';

export type TimeOfDay = 'dawn' | 'day' | 'sunset' | 'night';

export const TIME_PHASE_HOURS: Record<TimeOfDay, number> = {
  dawn: 6.25, // 06:15 Bình minh
  day: 10.5, // 10:30 Ban ngày
  sunset: 17.6, // 17:36 Hoàng hôn
  night: 20.5, // 20:30 Ban đêm
};

export const TIME_PHASE_LABELS: Record<TimeOfDay, string> = {
  dawn: 'Bình minh',
  day: 'Ban ngày',
  sunset: 'Hoàng hôn',
  night: 'Ban đêm',
};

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

export interface LandmarkSpec {
  id: string;
  name: string;
  category: string;
  position: [number, number, number];
  radius: number;
  summary: string;
  history: string;
  funFacts: string[];
  accentColor: string;
  badgeTitle: string;
}

export type NpcRole = 'tourist' | 'local' | 'vendor' | 'kid';

export type CharacterVariantId =
  | 'ao-dai-nu'
  | 'ba-ba-vendor'
  | 'local-elder'
  | 'cyclo-driver'
  | 'boat-rower'
  | 'tourist-photographer'
  | 'tourist-woman-hat'
  | 'tourist-backpacker'
  | 'kid-girl'
  | 'kid-boy';

export type NpcBehavior =
  | 'patrol'
  | 'vendor'
  | 'photo-shooter'
  | 'photo-subject'
  | 'chat-pair'
  | 'browse';

export interface NpcSpec {
  id: string;
  name: string;
  role: NpcRole;
  roleLabel: string;
  greeting: string;
  modelVariant?: CharacterVariantId;
  behavior?: NpcBehavior;
  lookAtPos?: [number, number, number];
  shirtColor: string;
  pantsColor: string;
  skinTone?: string;
  hairColor?: string;
  hasHat: boolean;
  height?: number;
  waypoints: Array<[number, number, number]>;
  speed: number;
}

