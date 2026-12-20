import * as THREE from 'three';
import type { TimeOfDay } from '../../types/game';

export interface DayNightState {
  hours: number;
  phase: TimeOfDay;
  isNight: boolean;
  skyColor: THREE.Color;
  sunColor: THREE.Color;
  hemiSkyColor: THREE.Color;
  hemiGroundColor: THREE.Color;
  sunPosition: THREE.Vector3;
  sunIntensity: number;
  hemiIntensity: number;
  ambientIntensity: number;
  lanternGlow: number;
  windowGlow: number;
  pointLightIntensity: number;
}

interface DynamicEmissiveEntry {
  material: THREE.MeshStandardMaterial;
  dayIntensity: number;
  nightIntensity: number;
}

const dynamicEmissiveRegistry = new Set<DynamicEmissiveEntry>();

/**
 * Đăng ký shared material để tự động điều chỉnh độ phát sáng (đèn lồng, cửa hàng, thuyền)
 * theo thời gian ngày/đêm trực tiếp trong useFrame mà không gây React re-render.
 */
export function registerDynamicEmissive(
  material: THREE.MeshStandardMaterial,
  dayIntensity: number,
  nightIntensity: number,
): void {
  for (const entry of dynamicEmissiveRegistry) {
    if (entry.material === material) return;
  }
  dynamicEmissiveRegistry.add({ material, dayIntensity, nightIntensity });
}

export function applyDynamicEmissives(nightFactor: number): void {
  const clamped = THREE.MathUtils.clamp(nightFactor, 0, 1);
  for (const entry of dynamicEmissiveRegistry) {
    entry.material.emissiveIntensity = THREE.MathUtils.lerp(
      entry.dayIntensity,
      entry.nightIntensity,
      clamped,
    );
  }
}

// Keyframes across 24h cycle (sorted by hour)
interface LightKeyframe {
  hour: number;
  sky: THREE.Color;
  sun: THREE.Color;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  sunIntensity: number;
  hemiIntensity: number;
  ambientIntensity: number;
  nightFactor: number;
}

const KEYFRAMES: LightKeyframe[] = [
  {
    hour: 0,
    sky: new THREE.Color('#1B2A4A'),
    sun: new THREE.Color('#9DB6E2'),
    hemiSky: new THREE.Color('#2E4470'),
    hemiGround: new THREE.Color('#2A221B'),
    sunIntensity: 0.78,
    hemiIntensity: 0.58,
    ambientIntensity: 0.4,
    nightFactor: 0.95,
  },
  {
    hour: 5.0,
    sky: new THREE.Color('#263759'),
    sun: new THREE.Color('#A8BEE6'),
    hemiSky: new THREE.Color('#3B507A'),
    hemiGround: new THREE.Color('#322921'),
    sunIntensity: 0.85,
    hemiIntensity: 0.6,
    ambientIntensity: 0.42,
    nightFactor: 0.85,
  },
  {
    hour: 6.3, // Bình minh
    sky: new THREE.Color('#E8B899'),
    sun: new THREE.Color('#FFB27A'),
    hemiSky: new THREE.Color('#FAD2B4'),
    hemiGround: new THREE.Color('#5A4635'),
    sunIntensity: 1.9,
    hemiIntensity: 0.68,
    ambientIntensity: 0.38,
    nightFactor: 0.35,
  },
  {
    hour: 9.0,
    sky: new THREE.Color('#CDE0EC'),
    sun: new THREE.Color('#FFF4DF'),
    hemiSky: new THREE.Color('#E5F2FF'),
    hemiGround: new THREE.Color('#6E5A45'),
    sunIntensity: 2.75,
    hemiIntensity: 0.85,
    ambientIntensity: 0.46,
    nightFactor: 0.0,
  },
  {
    hour: 13.0, // Ban ngày
    sky: new THREE.Color('#D4E6F1'),
    sun: new THREE.Color('#FFF8EA'),
    hemiSky: new THREE.Color('#EDF6FF'),
    hemiGround: new THREE.Color('#75604A'),
    sunIntensity: 2.95,
    hemiIntensity: 0.9,
    ambientIntensity: 0.48,
    nightFactor: 0.0,
  },
  {
    hour: 16.5,
    sky: new THREE.Color('#DFCBB0'),
    sun: new THREE.Color('#FFD9A6'),
    hemiSky: new THREE.Color('#FFE9C8'),
    hemiGround: new THREE.Color('#6B543E'),
    sunIntensity: 2.5,
    hemiIntensity: 0.78,
    ambientIntensity: 0.42,
    nightFactor: 0.12,
  },
  {
    hour: 17.8, // Hoàng hôn
    sky: new THREE.Color('#D99A6C'),
    sun: new THREE.Color('#FF9E58'),
    hemiSky: new THREE.Color('#F6B98E'),
    hemiGround: new THREE.Color('#4B3829'),
    sunIntensity: 1.85,
    hemiIntensity: 0.62,
    ambientIntensity: 0.34,
    nightFactor: 0.62,
  },
  {
    hour: 19.2, // Chập tối -> Ban đêm trăng thanh
    sky: new THREE.Color('#203154'),
    sun: new THREE.Color('#A2BBE6'),
    hemiSky: new THREE.Color('#334B78'),
    hemiGround: new THREE.Color('#2C231C'),
    sunIntensity: 0.82,
    hemiIntensity: 0.6,
    ambientIntensity: 0.42,
    nightFactor: 0.92,
  },
  {
    hour: 24.0,
    sky: new THREE.Color('#1B2A4A'),
    sun: new THREE.Color('#9DB6E2'),
    hemiSky: new THREE.Color('#2E4470'),
    hemiGround: new THREE.Color('#2A221B'),
    sunIntensity: 0.78,
    hemiIntensity: 0.58,
    ambientIntensity: 0.4,
    nightFactor: 0.95,
  },
];

export function getTimePhaseFromHours(hours: number): TimeOfDay {
  const h = ((hours % 24) + 24) % 24;
  if (h >= 5.5 && h < 7.5) return 'dawn';
  if (h >= 7.5 && h < 16.5) return 'day';
  if (h >= 16.5 && h < 18.8) return 'sunset';
  return 'night';
}

export function formatGameClock(hours: number): string {
  const h = ((hours % 24) + 24) % 24;
  const hh = Math.floor(h);
  const mm = Math.floor((h - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function createDayNightState(initialHours = 17.6): DayNightState {
  const state: DayNightState = {
    hours: initialHours,
    phase: getTimePhaseFromHours(initialHours),
    isNight: false,
    skyColor: new THREE.Color('#D99A6C'),
    sunColor: new THREE.Color('#FF9E58'),
    hemiSkyColor: new THREE.Color('#F6B98E'),
    hemiGroundColor: new THREE.Color('#4B3829'),
    sunPosition: new THREE.Vector3(28, 18, -20),
    sunIntensity: 2.0,
    hemiIntensity: 0.65,
    ambientIntensity: 0.36,
    lanternGlow: 0.8,
    windowGlow: 0.35,
    pointLightIntensity: 1.5,
  };
  evaluateDayNightState(initialHours, state);
  return state;
}

export function evaluateDayNightState(rawHours: number, out: DayNightState): void {
  const h = ((rawHours % 24) + 24) % 24;
  out.hours = h;
  out.phase = getTimePhaseFromHours(h);
  out.isNight = out.phase === 'night';

  let k0 = KEYFRAMES[0];
  let k1 = KEYFRAMES[KEYFRAMES.length - 1];
  for (let i = 0; i < KEYFRAMES.length - 1; i++) {
    if (h >= KEYFRAMES[i].hour && h <= KEYFRAMES[i + 1].hour) {
      k0 = KEYFRAMES[i];
      k1 = KEYFRAMES[i + 1];
      break;
    }
  }

  const span = Math.max(0.001, k1.hour - k0.hour);
  const t = THREE.MathUtils.smoothstep((h - k0.hour) / span, 0, 1);

  out.skyColor.copy(k0.sky).lerp(k1.sky, t);
  out.sunColor.copy(k0.sun).lerp(k1.sun, t);
  out.hemiSkyColor.copy(k0.hemiSky).lerp(k1.hemiSky, t);
  out.hemiGroundColor.copy(k0.hemiGround).lerp(k1.hemiGround, t);

  out.sunIntensity = THREE.MathUtils.lerp(k0.sunIntensity, k1.sunIntensity, t);
  out.hemiIntensity = THREE.MathUtils.lerp(k0.hemiIntensity, k1.hemiIntensity, t);
  out.ambientIntensity = THREE.MathUtils.lerp(k0.ambientIntensity, k1.ambientIntensity, t);

  const nightFactor = THREE.MathUtils.lerp(k0.nightFactor, k1.nightFactor, t);
  out.lanternGlow = THREE.MathUtils.lerp(0.18, 1.15, nightFactor);
  out.windowGlow = THREE.MathUtils.lerp(0.06, 0.38, nightFactor);
  out.pointLightIntensity = nightFactor > 0.2 ? nightFactor * 1.65 : 0;
  setLatestTimeSnapshot(out.hours, nightFactor);

  // Sun/Moon arc from East (+X) to West (-X)
  const dayAngle = ((h - 6) / 12) * Math.PI; // 0 at 6am, PI at 6pm
  const isDaySun = h >= 5.5 && h <= 18.5;
  const arcAngle = isDaySun ? dayAngle : ((h - 18.5 + 24) % 24) / 11 * Math.PI;
  const elevation = Math.max(0.22, Math.sin(THREE.MathUtils.clamp(arcAngle, 0.1, Math.PI - 0.1)));
  const horiz = Math.cos(arcAngle);

  out.sunPosition.set(horiz * 42, elevation * 42, -18);
  applyDynamicEmissives(nightFactor);
}

type ClockListener = (clockText: string, phase: TimeOfDay) => void;
const clockListeners = new Set<ClockListener>();

export function subscribeGameClock(listener: ClockListener): () => void {
  clockListeners.add(listener);
  return () => {
    clockListeners.delete(listener);
  };
}

export function publishGameClock(clockText: string, phase: TimeOfDay): void {
  for (const listener of clockListeners) {
    listener(clockText, phase);
  }
}

let latestLiveHours = 17.6;
let latestNightFactor = 0.5;

export function setLatestTimeSnapshot(hours: number, nightFactor: number): void {
  latestLiveHours = hours;
  latestNightFactor = nightFactor;
}

export function getLatestTimeSnapshot(): { hours: number; nightFactor: number; phase: TimeOfDay } {
  return {
    hours: latestLiveHours,
    nightFactor: latestNightFactor,
    phase: getTimePhaseFromHours(latestLiveHours),
  };
}
