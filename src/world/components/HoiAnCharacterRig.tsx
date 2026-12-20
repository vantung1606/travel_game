import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { CharacterVariantId } from '../../types/game';

export type HumanoidAnimState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'agree'
  | 'pedal'
  | 'row'
  | 'photo'
  | 'pose'
  | 'chat';

export interface HoiAnCharacterRigProps {
  variant: CharacterVariantId;
  animState: HumanoidAnimState;
  shirtColor?: string;
  pantsColor?: string;
  skinTone?: string;
  hairColor?: string;
  hasHat?: boolean;
  targetHeight?: number;
  visible?: boolean;
  castShadow?: boolean;
  phaseOffset?: number;
}

function buildPartGeo(
  base: THREE.BufferGeometry,
  pos: [number, number, number] = [0, 0, 0],
  rot: [number, number, number] = [0, 0, 0],
  scale: [number, number, number] | number = 1,
): THREE.BufferGeometry {
  const g = base.index ? base.toNonIndexed() : base.clone();
  const s = typeof scale === 'number' ? [scale, scale, scale] : scale;
  g.applyMatrix4(
    new THREE.Matrix4().compose(
      new THREE.Vector3(pos[0], pos[1], pos[2]),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2])),
      new THREE.Vector3(s[0], s[1], s[2]),
    ),
  );
  return g;
}

function mergeStaticParts(
  parts: Array<{ geo: THREE.BufferGeometry; pos?: [number, number, number]; rot?: [number, number, number]; scale?: [number, number, number] | number }>,
): THREE.BufferGeometry {
  const built = parts.map((p) => buildPartGeo(p.geo, p.pos, p.rot, p.scale));
  const merged = mergeGeometries(built, false);
  built.forEach((b) => b.dispose());
  return merged;
}

// ─── Shared Merged Anatomical Geometries (cuts draw calls by >55%) ───
const neckGeo = new THREE.CylinderGeometry(0.044, 0.052, 0.09, 10);
const thighGeo = new THREE.CapsuleGeometry(0.056, 0.3, 6, 10);
const pelvisGeo = new THREE.SphereGeometry(0.132, 12, 10);
pelvisGeo.scale(1.06, 0.68, 0.74);
const shoeGeo = new THREE.CapsuleGeometry(0.042, 0.09, 6, 10);
shoeGeo.rotateX(Math.PI / 2);
const mouthGeo = new THREE.TorusGeometry(0.016, 0.004, 6, 10, Math.PI * 0.75);
mouthGeo.rotateZ(Math.PI * 1.125);

const mergedHeadSkinGeo = (() => {
  const head = new THREE.SphereGeometry(0.112, 14, 12);
  head.scale(0.88, 1.06, 0.94);
  const nose = new THREE.ConeGeometry(0.014, 0.036, 6);
  nose.rotateX(Math.PI / 2);
  const m = mergeStaticParts([{ geo: head }, { geo: nose, pos: [0, -0.005, 0.105] }]);
  head.dispose();
  nose.dispose();
  return m;
})();

const mergedEyesScleraGeo = (() => {
  const s = new THREE.SphereGeometry(0.015, 8, 8);
  const m = mergeStaticParts([
    { geo: s, pos: [-0.036, 0.015, 0.092] },
    { geo: s, pos: [0.036, 0.015, 0.092] },
  ]);
  s.dispose();
  return m;
})();

const mergedEyesIrisGeo = (() => {
  const ir = new THREE.SphereGeometry(0.009, 8, 8);
  const m = mergeStaticParts([
    { geo: ir, pos: [-0.036, 0.015, 0.102] },
    { geo: ir, pos: [0.036, 0.015, 0.102] },
  ]);
  ir.dispose();
  return m;
})();

const mergedBrowsGeo = (() => {
  const b = new THREE.BoxGeometry(0.028, 0.007, 0.008);
  const m = mergeStaticParts([
    { geo: b, pos: [-0.036, 0.038, 0.096] },
    { geo: b, pos: [0.036, 0.038, 0.096] },
  ]);
  b.dispose();
  return m;
})();

const mergedUpperArmGeo = (() => {
  const sh = new THREE.SphereGeometry(0.048, 8, 8);
  const ua = new THREE.CapsuleGeometry(0.038, 0.19, 5, 8);
  const m = mergeStaticParts([{ geo: sh }, { geo: ua, pos: [0, -0.12, 0] }]);
  sh.dispose();
  ua.dispose();
  return m;
})();

const mergedForeArmGeo = (() => {
  const el = new THREE.SphereGeometry(0.036, 8, 8);
  const fa = new THREE.CapsuleGeometry(0.031, 0.18, 5, 8);
  const hd = new THREE.SphereGeometry(0.036, 8, 8);
  hd.scale(0.75, 1.15, 0.65);
  const m = mergeStaticParts([
    { geo: el },
    { geo: fa, pos: [0, -0.11, 0] },
    { geo: hd, pos: [0, -0.23, 0] },
  ]);
  el.dispose();
  fa.dispose();
  hd.dispose();
  return m;
})();

const mergedCalfGeo = (() => {
  const kn = new THREE.SphereGeometry(0.046, 8, 8);
  const ca = new THREE.CapsuleGeometry(0.044, 0.3, 5, 8);
  const m = mergeStaticParts([{ geo: kn }, { geo: ca, pos: [0, -0.19, 0] }]);
  kn.dispose();
  ca.dispose();
  return m;
})();

const mergedOarGeo = (() => {
  const shaft = new THREE.CylinderGeometry(0.018, 0.018, 1.85, 8);
  const blade = new THREE.BoxGeometry(0.13, 0.42, 0.022);
  const m = mergeStaticParts([
    { geo: shaft, pos: [0, -0.55, 0.35], rot: [0.58, 0, 0] },
    { geo: blade, pos: [0, -1.25, 0.8], rot: [0.58, 0, 0] },
  ]);
  shaft.dispose();
  blade.dispose();
  return m;
})();

const hairCapGeo = new THREE.SphereGeometry(0.112, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58);
const mergedHairBunGeo = (() => {
  const bun = new THREE.SphereGeometry(0.052, 10, 8);
  const m = mergeStaticParts([
    { geo: hairCapGeo, pos: [0, 0.04, -0.015] },
    { geo: bun, pos: [0, 0.01, -0.12] },
  ]);
  bun.dispose();
  return m;
})();
const mergedHairLongGeo = (() => {
  const lg = new THREE.CapsuleGeometry(0.078, 0.14, 5, 8);
  const m = mergeStaticParts([
    { geo: hairCapGeo, pos: [0, 0.04, -0.015] },
    { geo: lg, pos: [0, -0.07, -0.07] },
  ]);
  lg.dispose();
  return m;
})();
const mergedHairPigtailsGeo = (() => {
  const pt = new THREE.SphereGeometry(0.045, 8, 8);
  const m = mergeStaticParts([
    { geo: hairCapGeo, pos: [0, 0.04, -0.015] },
    { geo: pt, pos: [-0.12, 0.04, -0.02] },
    { geo: pt, pos: [0.12, 0.04, -0.02] },
  ]);
  pt.dispose();
  return m;
})();
const mergedHairShortGeo = mergeStaticParts([{ geo: hairCapGeo, pos: [0, 0.04, -0.015] }]);

// Sculpted Torsos via LatheGeometry
const torsoMaleGeo = (() => {
  const pts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.135, 0.02),
    new THREE.Vector2(0.13, 0.14),
    new THREE.Vector2(0.155, 0.34),
    new THREE.Vector2(0.168, 0.46),
    new THREE.Vector2(0.075, 0.54),
    new THREE.Vector2(0.01, 0.55),
  ];
  const g = new THREE.LatheGeometry(pts, 14);
  g.scale(1.08, 1, 0.72);
  g.computeVertexNormals();
  return g;
})();

const torsoFemaleGeo = (() => {
  const pts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.135, 0.02),
    new THREE.Vector2(0.11, 0.16),
    new THREE.Vector2(0.14, 0.34),
    new THREE.Vector2(0.145, 0.46),
    new THREE.Vector2(0.068, 0.53),
    new THREE.Vector2(0.01, 0.54),
  ];
  const g = new THREE.LatheGeometry(pts, 14);
  g.scale(1.04, 1, 0.72);
  g.computeVertexNormals();
  return g;
})();

const aoDaiSkirtGeo = (() => {
  const pts = [
    new THREE.Vector2(0.11, 0.0),
    new THREE.Vector2(0.135, -0.18),
    new THREE.Vector2(0.17, -0.45),
    new THREE.Vector2(0.195, -0.62),
  ];
  const g = new THREE.LatheGeometry(pts, 14, -Math.PI * 0.42, Math.PI * 0.84);
  g.scale(1.02, 1, 0.76);
  g.computeVertexNormals();
  return g;
})();

const sundressSkirtGeo = (() => {
  const pts = [
    new THREE.Vector2(0.112, 0.05),
    new THREE.Vector2(0.165, -0.14),
    new THREE.Vector2(0.225, -0.44),
    new THREE.Vector2(0.24, -0.58),
  ];
  const g = new THREE.LatheGeometry(pts, 16);
  g.scale(1.0, 1, 0.82);
  g.computeVertexNormals();
  return g;
})();

const mergedAoDaiTorsoGeo = mergeStaticParts([
  { geo: torsoFemaleGeo },
  { geo: aoDaiSkirtGeo, pos: [0, 0.04, 0] },
  { geo: aoDaiSkirtGeo, pos: [0, 0.04, 0], rot: [0, Math.PI, 0] },
]);

const mergedSundressTorsoGeo = mergeStaticParts([
  { geo: torsoFemaleGeo },
  { geo: sundressSkirtGeo, pos: [0, 0.05, 0] },
]);

const nonLaGeo = (() => {
  const pts = [
    new THREE.Vector2(0.004, 0.155),
    new THREE.Vector2(0.11, 0.095),
    new THREE.Vector2(0.22, 0.028),
    new THREE.Vector2(0.265, 0.0),
    new THREE.Vector2(0.26, -0.012),
    new THREE.Vector2(0.09, 0.082),
  ];
  const g = new THREE.LatheGeometry(pts, 18);
  g.computeVertexNormals();
  return g;
})();

const sunHatGeo = (() => {
  const pts = [
    new THREE.Vector2(0.005, 0.105),
    new THREE.Vector2(0.105, 0.095),
    new THREE.Vector2(0.115, 0.02),
    new THREE.Vector2(0.275, 0.0),
    new THREE.Vector2(0.27, -0.01),
    new THREE.Vector2(0.11, 0.01),
  ];
  const g = new THREE.LatheGeometry(pts, 18);
  g.computeVertexNormals();
  return g;
})();

// ─── Material Cache ───
const matCache = new Map<string, THREE.MeshStandardMaterial>();
function getCachedMat(
  color: string,
  roughness = 0.82,
  side: THREE.Side = THREE.FrontSide,
): THREE.MeshStandardMaterial {
  const k = `${color}_${roughness}_${side}`;
  let m = matCache.get(k);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness: 0.02,
      side,
      envMapIntensity: 0.28,
    });
    matCache.set(k, m);
  }
  return m;
}

const WHITE_EYE_MAT = getCachedMat('#F8FAFC', 0.3);
const IRIS_MAT = getCachedMat('#1E1B18', 0.2);
const NON_LA_MAT = getCachedMat('#DFC58B', 0.86, THREE.DoubleSide);
const STRAW_HAT_MAT = getCachedMat('#E6CE9A', 0.84, THREE.DoubleSide);
const HAT_RIBBON_MAT = getCachedMat('#9F1239', 0.75);
const SHOE_MAT = getCachedMat('#292524', 0.75);
const CAMERA_BODY_MAT = getCachedMat('#18181B', 0.45);
const CAMERA_LENS_MAT = getCachedMat('#0F172A', 0.25);
const BACKPACK_MAT = getCachedMat('#3F6212', 0.85);
const OAR_WOOD_MAT = getCachedMat('#784A26', 0.82);

interface VariantDefaults {
  shirt: string;
  pants: string;
  skin: string;
  hair: string;
  hairStyle: 'short' | 'bun' | 'long' | 'pigtails' | 'elder' | 'parted';
  isFemale: boolean;
  isKid: boolean;
  shoulderHalfWidth: number;
  hasAoDai?: boolean;
  hasSundress?: boolean;
  hasApron?: boolean;
  hasBackpack?: boolean;
  hasCamera?: boolean;
  hasSunHat?: boolean;
  hasCap?: boolean;
  hasMustache?: boolean;
}

const VARIANT_DEFAULTS: Record<CharacterVariantId, VariantDefaults> = {
  'ao-dai-nu': {
    shirt: '#F43F5E',
    pants: '#F8FAFC',
    skin: '#ECC4A8',
    hair: '#1E1B18',
    hairStyle: 'bun',
    isFemale: true,
    isKid: false,
    shoulderHalfWidth: 0.165,
    hasAoDai: true,
  },
  'ba-ba-vendor': {
    shirt: '#7C4A2D',
    pants: '#1C1917',
    skin: '#E2B496',
    hair: '#292524',
    hairStyle: 'bun',
    isFemale: true,
    isKid: false,
    shoulderHalfWidth: 0.168,
    hasApron: true,
  },
  'local-elder': {
    shirt: '#D97706',
    pants: '#292524',
    skin: '#DDA887',
    hair: '#78716C',
    hairStyle: 'elder',
    isFemale: false,
    isKid: false,
    shoulderHalfWidth: 0.195,
    hasMustache: true,
  },
  'cyclo-driver': {
    shirt: '#4D7C0F',
    pants: '#334155',
    skin: '#D59C78',
    hair: '#1C1917',
    hairStyle: 'short',
    isFemale: false,
    isKid: false,
    shoulderHalfWidth: 0.195,
  },
  'boat-rower': {
    shirt: '#374151',
    pants: '#1F2937',
    skin: '#D7A07C',
    hair: '#292524',
    hairStyle: 'bun',
    isFemale: true,
    isKid: false,
    shoulderHalfWidth: 0.172,
  },
  'tourist-photographer': {
    shirt: '#0284C7',
    pants: '#D6D3D1',
    skin: '#F1CBB3',
    hair: '#3F2E21',
    hairStyle: 'parted',
    isFemale: false,
    isKid: false,
    shoulderHalfWidth: 0.195,
    hasCamera: true,
  },
  'tourist-woman-hat': {
    shirt: '#FDE047',
    pants: '#FEF08A',
    skin: '#F5D5BE',
    hair: '#4A3222',
    hairStyle: 'long',
    isFemale: true,
    isKid: false,
    shoulderHalfWidth: 0.165,
    hasSundress: true,
    hasSunHat: true,
  },
  'tourist-backpacker': {
    shirt: '#059669',
    pants: '#475569',
    skin: '#F2CCB4',
    hair: '#5C4033',
    hairStyle: 'parted',
    isFemale: false,
    isKid: false,
    shoulderHalfWidth: 0.195,
    hasBackpack: true,
  },
  'kid-girl': {
    shirt: '#FB7185',
    pants: '#F8FAFC',
    skin: '#F0C8AE',
    hair: '#1E1B18',
    hairStyle: 'pigtails',
    isFemale: true,
    isKid: true,
    shoulderHalfWidth: 0.155,
    hasSundress: true,
  },
  'kid-boy': {
    shirt: '#0EA5E9',
    pants: '#334155',
    skin: '#EBC2A4',
    hair: '#1E1B18',
    hairStyle: 'short',
    isFemale: false,
    isKid: true,
    shoulderHalfWidth: 0.165,
    hasCap: true,
  },
};

export const HoiAnCharacterRig: React.FC<HoiAnCharacterRigProps> = React.memo(
  ({
    variant,
    animState,
    shirtColor,
    pantsColor,
    skinTone,
    hairColor,
    hasHat = false,
    targetHeight = 1.7,
    visible = true,
    castShadow = true,
    phaseOffset = 0,
  }) => {
    const def = VARIANT_DEFAULTS[variant];
    const scale = targetHeight / 1.7;

    const shirtMat = useMemo(() => getCachedMat(shirtColor ?? def.shirt, 0.8), [shirtColor, def.shirt]);
    const pantsMat = useMemo(() => getCachedMat(pantsColor ?? def.pants, 0.84), [pantsColor, def.pants]);
    const skinMat = useMemo(() => getCachedMat(skinTone ?? def.skin, 0.68), [skinTone, def.skin]);
    const hairMat = useMemo(() => getCachedMat(hairColor ?? def.hair, 0.78), [hairColor, def.hair]);
    const apronMat = useMemo(() => getCachedMat('#F1EFEA', 0.85), []);

    // Articulated joint refs
    const bodyRootRef = useRef<THREE.Group>(null);
    const spineRef = useRef<THREE.Group>(null);
    const headRef = useRef<THREE.Group>(null);
    const lShoulderRef = useRef<THREE.Group>(null);
    const rShoulderRef = useRef<THREE.Group>(null);
    const lElbowRef = useRef<THREE.Group>(null);
    const rElbowRef = useRef<THREE.Group>(null);
    const lHipRef = useRef<THREE.Group>(null);
    const rHipRef = useRef<THREE.Group>(null);
    const lKneeRef = useRef<THREE.Group>(null);
    const rKneeRef = useRef<THREE.Group>(null);
    const flashRef = useRef<THREE.Mesh>(null);
    const oarRef = useRef<THREE.Group>(null);

    useFrame(({ clock }, delta) => {
      if (!visible) return;
      const t = clock.getElapsedTime() + phaseOffset;
      const d = Math.min(delta, 0.05);

      // Desired target angles
      let hipY = 0.88;
      let spineX = 0;
      let spineY = 0;
      let headX = 0;
      let headY = 0;
      let lShX = 0;
      let rShX = 0;
      let lShZ = 0.08;
      let rShZ = -0.08;
      let lElX = -0.14;
      let rElX = -0.14;
      let lHipX = 0;
      let rHipX = 0;
      let lKnX = 0.04;
      let rKnX = 0.04;

      if (animState === 'walk' || animState === 'run') {
        const freq = animState === 'run' ? 9.8 : 6.2;
        const amp = animState === 'run' ? 0.62 : 0.42;
        const s = Math.sin(t * freq);
        const bob = Math.abs(Math.cos(t * freq)) * (animState === 'run' ? 0.045 : 0.025);
        hipY = 0.88 + bob;
        spineX = animState === 'run' ? 0.14 : 0.04;
        spineY = -s * 0.06;
        lHipX = s * amp;
        rHipX = -s * amp;
        lKnX = Math.max(0.05, -s * amp * 1.15);
        rKnX = Math.max(0.05, s * amp * 1.15);
        lShX = -s * amp * 0.72;
        rShX = s * amp * 0.72;
        lElX = -0.22 - Math.max(0, s) * 0.35;
        rElX = -0.22 - Math.max(0, -s) * 0.35;
      } else if (animState === 'agree') {
        headX = Math.sin(t * 4.2) * 0.14;
        rShX = -1.15 + Math.sin(t * 5.2) * 0.25;
        rShZ = -0.28;
        rElX = -0.65;
        lShX = -0.12;
      } else if (animState === 'pedal') {
        // Seated & pedaling cyclo
        hipY = 0.76;
        spineX = 0.22;
        const p = t * 5.2;
        lHipX = -1.05 + Math.sin(p) * 0.34;
        rHipX = -1.05 - Math.sin(p) * 0.34;
        lKnX = 1.18 + Math.cos(p) * 0.36;
        rKnX = 1.18 - Math.cos(p) * 0.36;
        lShX = -0.78;
        rShX = -0.78;
        lElX = -0.35;
        rElX = -0.35;
      } else if (animState === 'row') {
        // Standing/braced at stern rowing wooden oar
        const r = Math.sin(t * 2.4);
        const rc = Math.cos(t * 2.4);
        hipY = 0.85;
        spineX = 0.18 + r * 0.22;
        lShX = -0.82 - r * 0.32;
        rShX = -0.82 - r * 0.32;
        lShZ = 0.16;
        rShZ = -0.16;
        lElX = -0.52 + rc * 0.24;
        rElX = -0.52 + rc * 0.24;
        lHipX = -0.12;
        rHipX = 0.14;
        lKnX = 0.22;
        rKnX = 0.14;
        if (oarRef.current) {
          oarRef.current.rotation.x = r * 0.36;
          oarRef.current.rotation.z = rc * 0.18;
        }
      } else if (animState === 'photo') {
        // Holding DSLR camera to eye level with both hands inward, periodic flash
        spineX = -0.04;
        headX = 0.08;
        headY = Math.sin(t * 0.9) * 0.06;
        rShX = -1.32 + Math.sin(t * 1.4) * 0.03;
        lShX = -1.25 + Math.sin(t * 1.4) * 0.03;
        rShZ = -0.26;
        lShZ = 0.26;
        rElX = -1.35;
        lElX = -1.28;
        if (flashRef.current) {
          const cycle = (t % 4.2);
          const isFlashing = cycle > 3.85 && cycle < 3.98;
          flashRef.current.visible = isFlashing;
        }
      } else if (animState === 'pose') {
        // Friendly photo pose: hand on hip / gentle wave + head tilt
        const wave = Math.sin(t * 2.2) * 0.12;
        spineY = 0.14;
        headY = -0.12;
        headX = -0.04;
        rShX = -0.25;
        rShZ = -0.45;
        rElX = -1.05;
        lShX = -1.45 + wave;
        lShZ = 0.35;
        lElX = -0.45 + wave;
        lHipX = -0.06;
        rHipX = 0.08;
      } else if (animState === 'chat') {
        // Conversational gestures + friendly nodding
        const g1 = Math.sin(t * 2.8);
        const g2 = Math.cos(t * 2.1);
        spineY = g2 * 0.06;
        headX = Math.sin(t * 3.1) * 0.08;
        headY = g2 * 0.1;
        rShX = -0.55 + g1 * 0.22;
        rShZ = -0.18;
        rElX = -0.95 + g1 * 0.2;
        lShX = -0.32 - g2 * 0.16;
        lElX = -0.65 - g2 * 0.16;
      } else {
        // Idle breathing & subtle weight shift
        const br = Math.sin(t * 1.8);
        hipY = 0.88 + br * 0.006;
        lShZ = 0.08 + br * 0.015;
        rShZ = -0.08 - br * 0.015;
        headY = Math.sin(t * 0.6) * 0.08;
      }

      const damp = (cur: number, tgt: number, speed = 10) =>
        THREE.MathUtils.damp(cur, tgt, speed, d);

      if (bodyRootRef.current) {
        bodyRootRef.current.position.y = damp(bodyRootRef.current.position.y, hipY, 12);
      }
      if (spineRef.current) {
        spineRef.current.rotation.x = damp(spineRef.current.rotation.x, spineX, 10);
        spineRef.current.rotation.y = damp(spineRef.current.rotation.y, spineY, 10);
      }
      if (headRef.current) {
        headRef.current.rotation.x = damp(headRef.current.rotation.x, headX, 10);
        headRef.current.rotation.y = damp(headRef.current.rotation.y, headY, 10);
      }
      if (lShoulderRef.current) {
        lShoulderRef.current.rotation.x = damp(lShoulderRef.current.rotation.x, lShX, 11);
        lShoulderRef.current.rotation.z = damp(lShoulderRef.current.rotation.z, lShZ, 11);
      }
      if (rShoulderRef.current) {
        rShoulderRef.current.rotation.x = damp(rShoulderRef.current.rotation.x, rShX, 11);
        rShoulderRef.current.rotation.z = damp(rShoulderRef.current.rotation.z, rShZ, 11);
      }
      if (lElbowRef.current) {
        lElbowRef.current.rotation.x = damp(lElbowRef.current.rotation.x, lElX, 12);
      }
      if (rElbowRef.current) {
        rElbowRef.current.rotation.x = damp(rElbowRef.current.rotation.x, rElX, 12);
      }
      if (lHipRef.current) {
        lHipRef.current.rotation.x = damp(lHipRef.current.rotation.x, lHipX, 12);
      }
      if (rHipRef.current) {
        rHipRef.current.rotation.x = damp(rHipRef.current.rotation.x, rHipX, 12);
      }
      if (lKneeRef.current) {
        lKneeRef.current.rotation.x = damp(lKneeRef.current.rotation.x, lKnX, 12);
      }
      if (rKneeRef.current) {
        rKneeRef.current.rotation.x = damp(rKneeRef.current.rotation.x, rKnX, 12);
      }
    });

    const sw = def.shoulderHalfWidth;
    const torsoGeo = def.hasAoDai
      ? mergedAoDaiTorsoGeo
      : def.hasSundress
        ? mergedSundressTorsoGeo
        : def.isFemale
          ? torsoFemaleGeo
          : torsoMaleGeo;
    const hairGeo =
      def.hairStyle === 'bun'
        ? mergedHairBunGeo
        : def.hairStyle === 'long'
          ? mergedHairLongGeo
          : def.hairStyle === 'pigtails'
            ? mergedHairPigtailsGeo
            : mergedHairShortGeo;

    return (
      <group visible={visible} scale={scale}>
        {/* Hip / Pelvis Anchor */}
        <group ref={bodyRootRef} position={[0, 0.88, 0]}>
          <mesh geometry={pelvisGeo} material={pantsMat} position={[0, -0.02, 0]} castShadow={castShadow} />
          {/* Spine & Upper Body */}
          <group ref={spineRef}>
            <mesh geometry={torsoGeo} material={shirtMat} castShadow={castShadow} />

            {/* Vendor apron */}
            {def.hasApron && (
              <mesh position={[0, 0.1, 0.105]} material={apronMat} castShadow={castShadow}>
                <boxGeometry args={[0.2, 0.34, 0.025]} />
              </mesh>
            )}

            {/* Travel backpack */}
            {def.hasBackpack && (
              <group position={[0, 0.29, -0.145]}>
                <mesh material={BACKPACK_MAT} castShadow={castShadow}>
                  <boxGeometry args={[0.24, 0.32, 0.13]} />
                </mesh>
                <mesh position={[0, 0.1, -0.055]} material={getCachedMat('#65A30D', 0.85)}>
                  <boxGeometry args={[0.2, 0.1, 0.04]} />
                </mesh>
              </group>
            )}

            {/* Neck & Head */}
            <mesh geometry={neckGeo} material={skinMat} position={[0, 0.56, 0]} />
            <group ref={headRef} position={[0, 0.69, 0]}>
              <mesh geometry={mergedHeadSkinGeo} material={skinMat} castShadow={castShadow} />

              {/* Merged Facial features: Eyes, Brows, Smile */}
              <mesh geometry={mergedEyesScleraGeo} material={WHITE_EYE_MAT} />
              <mesh geometry={mergedEyesIrisGeo} material={IRIS_MAT} />
              <mesh geometry={mergedBrowsGeo} material={hairMat} />
              <mesh
                geometry={mouthGeo}
                material={getCachedMat('#9F4A44', 0.65)}
                position={[0, -0.042, 0.094]}
              />

              {/* Elder mustache */}
              {def.hasMustache && (
                <mesh position={[0, -0.028, 0.1]} material={hairMat}>
                  <boxGeometry args={[0.056, 0.012, 0.016]} />
                </mesh>
              )}

              {/* Merged Hairstyle */}
              <mesh geometry={hairGeo} material={hairMat} castShadow={castShadow} />

              {/* Hats */}
              {hasHat && !def.hasSunHat && !def.hasCap && (
                <mesh
                  geometry={nonLaGeo}
                  material={NON_LA_MAT}
                  position={[0, 0.09, 0.005]}
                  castShadow={castShadow}
                />
              )}
              {def.hasSunHat && (
                <group position={[0, 0.085, 0]}>
                  <mesh geometry={sunHatGeo} material={STRAW_HAT_MAT} castShadow={castShadow} />
                  <mesh position={[0, 0.02, 0]} material={HAT_RIBBON_MAT}>
                    <cylinderGeometry args={[0.116, 0.118, 0.022, 16]} />
                  </mesh>
                </group>
              )}
              {def.hasCap && (
                <group position={[0, 0.075, 0]}>
                  <mesh material={getCachedMat('#1D4ED8', 0.8)}>
                    <sphereGeometry args={[0.114, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
                  </mesh>
                  <mesh position={[0, 0.005, 0.115]} rotation={[0.12, 0, 0]} material={getCachedMat('#1E40AF', 0.8)}>
                    <boxGeometry args={[0.14, 0.014, 0.09]} />
                  </mesh>
                </group>
              )}
            </group>

            {/* Left Arm */}
            <group ref={lShoulderRef} position={[-sw, 0.48, 0]}>
              <mesh geometry={mergedUpperArmGeo} material={shirtMat} castShadow={castShadow} />
              <group ref={lElbowRef} position={[0, -0.24, 0]}>
                <mesh geometry={mergedForeArmGeo} material={skinMat} castShadow={castShadow} />
              </group>
            </group>

            {/* Right Arm (+ optional Camera or Oar) */}
            <group ref={rShoulderRef} position={[sw, 0.48, 0]}>
              <mesh geometry={mergedUpperArmGeo} material={shirtMat} castShadow={castShadow} />
              <group ref={rElbowRef} position={[0, -0.24, 0]}>
                <mesh geometry={mergedForeArmGeo} material={skinMat} castShadow={castShadow} />

                {/* DSLR Camera prop for photographer */}
                {def.hasCamera && (
                  <group position={[-0.08, -0.24, 0.08]} rotation={[Math.PI / 2, 0, 0]}>
                    <mesh material={CAMERA_BODY_MAT}>
                      <boxGeometry args={[0.11, 0.075, 0.055]} />
                    </mesh>
                    <mesh position={[0, 0, 0.045]} rotation={[Math.PI / 2, 0, 0]} material={CAMERA_LENS_MAT}>
                      <cylinderGeometry args={[0.026, 0.028, 0.045, 10]} />
                    </mesh>
                    <mesh
                      ref={flashRef}
                      visible={false}
                      position={[0, 0.04, 0.07]}
                    >
                      <sphereGeometry args={[0.045, 8, 8]} />
                      <meshBasicMaterial color="#FFFBEB" transparent opacity={0.85} />
                    </mesh>
                  </group>
                )}

                {/* Wooden Boat Oar when rowing */}
                {animState === 'row' && (
                  <group ref={oarRef} position={[-sw, -0.22, 0.06]}>
                    <mesh geometry={mergedOarGeo} material={OAR_WOOD_MAT} />
                  </group>
                )}
              </group>
            </group>
          </group>

          {/* Left Leg */}
          <group ref={lHipRef} position={[-0.085, 0, 0]}>
            <mesh
              geometry={thighGeo}
              material={pantsMat}
              position={[0, -0.21, 0]}
              castShadow={castShadow}
            />
            <group ref={lKneeRef} position={[0, -0.43, 0]}>
              <mesh geometry={mergedCalfGeo} material={pantsMat} castShadow={castShadow} />
              <mesh
                geometry={shoeGeo}
                material={SHOE_MAT}
                position={[0, -0.41, 0.035]}
                castShadow={castShadow}
              />
            </group>
          </group>

          {/* Right Leg */}
          <group ref={rHipRef} position={[0.085, 0, 0]}>
            <mesh
              geometry={thighGeo}
              material={pantsMat}
              position={[0, -0.21, 0]}
              castShadow={castShadow}
            />
            <group ref={rKneeRef} position={[0, -0.43, 0]}>
              <mesh geometry={mergedCalfGeo} material={pantsMat} castShadow={castShadow} />
              <mesh
                geometry={shoeGeo}
                material={SHOE_MAT}
                position={[0, -0.41, 0.035]}
                castShadow={castShadow}
              />
            </group>
          </group>
        </group>
      </group>
    );
  },
);

