import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { clone as cloneSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js';
import type { CharacterVariantId } from '../../types/game';

export type HumanoidAnimState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'sit'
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

const VARIANT_GLB_MAP: Record<CharacterVariantId, string> = {
  'ao-dai-nu': '/models/characters/cc0/kimono-female.glb',
  'ba-ba-vendor': '/models/characters/cc0/old-classy-female.glb',
  'local-elder': '/models/characters/cc0/old-classy-male.glb',
  'cyclo-driver': '/models/characters/cc0/worker-male.glb',
  'boat-rower': '/models/characters/cc0/casual-3-female.glb',
  'tourist-photographer': '/models/characters/cc0/casual-male.glb',
  'tourist-woman-hat': '/models/characters/cc0/casual-female.glb',
  'tourist-backpacker': '/models/characters/cc0/casual-2-male.glb',
  'kid-girl': '/models/characters/cc0/casual-2-female.glb',
  'kid-boy': '/models/characters/cc0/casual-3-male.glb',
};

// Preload all 10 CC0 character models
Object.values(VARIANT_GLB_MAP).forEach((url) => useGLTF.preload(url));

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

const NON_LA_MAT = new THREE.MeshStandardMaterial({
  color: '#DFC58B',
  roughness: 0.86,
  metalness: 0.0,
  side: THREE.DoubleSide,
  envMapIntensity: 0.25,
});

const CAMERA_BODY_MAT = new THREE.MeshStandardMaterial({ color: '#18181B', roughness: 0.45 });
const CAMERA_LENS_MAT = new THREE.MeshStandardMaterial({ color: '#0F172A', roughness: 0.25 });
const OAR_WOOD_MAT = new THREE.MeshStandardMaterial({ color: '#784A26', roughness: 0.82 });

function findClipByKeyword(clips: THREE.AnimationClip[], keyword: string): THREE.AnimationClip | undefined {
  const lower = keyword.toLowerCase();
  return (
    clips.find((c) => c.name.toLowerCase().endsWith(`|${lower}`)) ??
    clips.find((c) => c.name.toLowerCase().includes(lower))
  );
}

const InnerGlbCharacter: React.FC<HoiAnCharacterRigProps> = React.memo(
  ({
    variant,
    animState,
    skinTone,
    hairColor,
    hasHat = false,
    targetHeight = 1.7,
    visible = true,
    castShadow = true,
    phaseOffset = 0,
  }) => {
    const modelUrl = VARIANT_GLB_MAP[variant];
    const gltf = useGLTF(modelUrl);
    const flashRef = useRef<THREE.Mesh | null>(null);
    const oarGroupRef = useRef<THREE.Group | null>(null);

    const { sceneClone, normalizedScale, groundOffsetY, mixer, actions, bones } = useMemo(() => {
      const cloned = cloneSkeleton(gltf.scene);
      cloned.updateMatrixWorld(true);

      const box = new THREE.Box3().setFromObject(cloned);
      const size = new THREE.Vector3();
      box.getSize(size);
      const scale = size.y > 0.1 ? targetHeight / size.y : 1;
      const offsetY = -box.min.y * scale;
      const invScale = 1 / scale;

      cloned.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.castShadow = castShadow;
          mesh.receiveShadow = false;
          mesh.frustumCulled = false;
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          const fixedMats = mats.map((m) => {
            if (!m) return m;
            const mat = (m as THREE.MeshStandardMaterial).clone();
            const mName = (mat.name || '').toLowerCase();
            // CC0 GLBs exported with alphaMode=MASK and baseColorFactor alpha=0
            mat.transparent = false;
            mat.opacity = 1.0;
            mat.alphaTest = 0;
            mat.roughness = Math.max(mat.roughness ?? 0.7, 0.74);
            mat.envMapIntensity = 0.35;
            if (mName.includes('skin')) {
              mat.color.set(skinTone ?? '#E8BC9C');
            } else if (mName.includes('hair')) {
              mat.color.set(
                hairColor ??
                  (variant === 'local-elder' || variant === 'ba-ba-vendor'
                    ? '#6B6661'
                    : '#261D18'),
              );
            }
            mat.needsUpdate = true;
            return mat;
          });
          mesh.material = Array.isArray(mesh.material) ? fixedMats : fixedMats[0];
        }
      });

      const headBone = cloned.getObjectByName('Head');
      if (hasHat && headBone) {
        const hat = new THREE.Mesh(nonLaGeo, NON_LA_MAT);
        hat.scale.setScalar(invScale * 1.45);
        hat.position.set(0, 0.22 * invScale, 0.01 * invScale);
        hat.castShadow = castShadow;
        headBone.add(hat);
      }

      const rightHand = cloned.getObjectByName('Fist.R');
      let flashMesh: THREE.Mesh | null = null;
      let oarGrp: THREE.Group | null = null;

      if (variant === 'tourist-photographer' && rightHand) {
        const camGroup = new THREE.Group();
        camGroup.scale.setScalar(invScale);
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.075, 0.055), CAMERA_BODY_MAT);
        const lens = new THREE.Mesh(
          new THREE.CylinderGeometry(0.026, 0.028, 0.045, 10),
          CAMERA_LENS_MAT,
        );
        lens.rotation.x = Math.PI / 2;
        lens.position.set(0, 0, 0.045);
        flashMesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.042, 8, 8),
          new THREE.MeshBasicMaterial({ color: '#FFFBEB', transparent: true, opacity: 0.9 }),
        );
        flashMesh.position.set(0, 0.04, 0.07);
        flashMesh.visible = false;
        camGroup.add(body, lens, flashMesh);
        camGroup.position.set(0, 0.04 * invScale, 0.04 * invScale);
        rightHand.add(camGroup);
      }

      if (animState === 'row' && rightHand) {
        oarGrp = new THREE.Group();
        oarGrp.scale.setScalar(invScale);
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.85, 8), OAR_WOOD_MAT);
        shaft.position.set(0, -0.55, 0.35);
        shaft.rotation.x = 0.58;
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.42, 0.022), OAR_WOOD_MAT);
        blade.position.set(0, -1.25, 0.8);
        blade.rotation.x = 0.58;
        oarGrp.add(shaft, blade);
        rightHand.add(oarGrp);
      }

      flashRef.current = flashMesh;
      oarGroupRef.current = oarGrp;

      const animMixer = new THREE.AnimationMixer(cloned);
      const clips = gltf.animations || [];
      const idleClip = findClipByKeyword(clips, 'Idle');
      const walkClip = findClipByKeyword(clips, 'Walk');
      const sitClipRaw = findClipByKeyword(clips, 'SitDown');
      // Strip arm tracks from SitDown so Idle keeps arms relaxed instead of T-pose
      const sitClip = sitClipRaw
        ? new THREE.AnimationClip(
            `${sitClipRaw.name}_legs`,
            sitClipRaw.duration,
            sitClipRaw.tracks.filter(
              (tr) => !tr.name.includes('Arm') && !tr.name.includes('Fist') && !tr.name.includes('Shoulder'),
            ),
          )
        : undefined;
      const victoryClip = findClipByKeyword(clips, 'Victory');
      const shootClip = findClipByKeyword(clips, 'Shoot_OneHanded');

      const actionMap: Record<string, THREE.AnimationAction | undefined> = {
        idle: idleClip ? animMixer.clipAction(idleClip) : undefined,
        walk: walkClip ? animMixer.clipAction(walkClip) : undefined,
        sit: sitClip ? animMixer.clipAction(sitClip) : undefined,
        victory: victoryClip ? animMixer.clipAction(victoryClip) : undefined,
        shoot: shootClip ? animMixer.clipAction(shootClip) : undefined,
      };

      if (actionMap.sit) {
        actionMap.sit.setLoop(THREE.LoopOnce, 1);
        actionMap.sit.clampWhenFinished = true;
      }

      const boneNodes = {
        upperArmL: cloned.getObjectByName('UpperArm.L'),
        upperArmR: cloned.getObjectByName('UpperArm.R'),
        upperLegL: cloned.getObjectByName('UpperLeg.L'),
        upperLegR: cloned.getObjectByName('UpperLeg.R'),
        lowerLegL: cloned.getObjectByName('LowerLeg.L'),
        lowerLegR: cloned.getObjectByName('LowerLeg.R'),
        torso: cloned.getObjectByName('Torso'),
        head: headBone,
      };

      return {
        sceneClone: cloned,
        normalizedScale: scale,
        groundOffsetY: offsetY,
        mixer: animMixer,
        actions: actionMap,
        bones: boneNodes,
      };
    }, [gltf.scene, gltf.animations, targetHeight, castShadow, hasHat, variant, skinTone, hairColor]);

    const currentActionRef = useRef<THREE.AnimationAction | null>(null);

    useEffect(() => {
      let desired: THREE.AnimationAction | undefined = actions.idle;
      let timeScale = 1;

      if (animState === 'walk') {
        desired = actions.walk ?? actions.idle;
      } else if (animState === 'run') {
        desired = actions.walk ?? actions.idle;
        timeScale = 1.55;
      } else if (animState === 'sit' || animState === 'pedal') {
        desired = actions.sit ?? actions.idle;
      } else if (animState === 'agree' || animState === 'pose') {
        desired = actions.victory ?? actions.idle;
      } else if (animState === 'photo') {
        desired = actions.shoot ?? actions.idle;
      } else {
        desired = actions.idle;
      }

      if (desired && currentActionRef.current !== desired) {
        const prev = currentActionRef.current;
        if ((animState === 'sit' || animState === 'pedal') && actions.idle && actions.idle !== desired) {
          actions.idle.reset().play();
        }
        desired.reset();
        desired.timeScale = timeScale;
        desired.play();
        if (animState === 'sit' || animState === 'pedal') {
          // Jump straight into seated pose cleanly
          desired.time = desired.getClip().duration * 0.9;
        } else if (phaseOffset > 0) {
          desired.time = phaseOffset % Math.max(0.5, desired.getClip().duration);
        }
        if (prev && !(animState === 'sit' || animState === 'pedal')) {
          prev.crossFadeTo(desired, 0.28, true);
        }
        currentActionRef.current = desired;
      } else if (desired) {
        desired.timeScale = timeScale;
      }
    }, [animState, actions, phaseOffset]);

    useEffect(() => {
      return () => {
        mixer.stopAllAction();
        currentActionRef.current = null;
      };
    }, [mixer]);

    useFrame(({ clock }, delta) => {
      if (!visible) return;
      // Self-heal if StrictMode or visibility toggle stopped an active AnimationAction
      if (currentActionRef.current && !currentActionRef.current.isRunning()) {
        currentActionRef.current.reset().play();
        if (animState === 'sit' || animState === 'pedal') {
          currentActionRef.current.time = currentActionRef.current.getClip().duration * 0.9;
        }
      }
      if ((animState === 'sit' || animState === 'pedal') && actions.idle && !actions.idle.isRunning()) {
        actions.idle.reset().play();
      }
      const d = Math.min(delta, 0.05);
      mixer.update(d);

      const t = clock.getElapsedTime() + phaseOffset;

      if (animState === 'pedal') {
        const p = t * 5.2;
        if (bones.upperLegL) bones.upperLegL.rotation.x = -1.1 + Math.sin(p) * 0.32;
        if (bones.upperLegR) bones.upperLegR.rotation.x = -1.1 - Math.sin(p) * 0.32;
        if (bones.lowerLegL) bones.lowerLegL.rotation.x = 1.15 + Math.cos(p) * 0.32;
        if (bones.lowerLegR) bones.lowerLegR.rotation.x = 1.15 - Math.cos(p) * 0.32;
      } else if (animState === 'row') {
        const r = Math.sin(t * 2.4);
        if (bones.torso) bones.torso.rotation.x = 0.16 + r * 0.18;
        if (bones.upperArmR) bones.upperArmR.rotation.x = -0.85 - r * 0.32;
        if (oarGroupRef.current) {
          oarGroupRef.current.rotation.x = r * 0.25;
        }
      } else if (animState === 'chat') {
        if (bones.head) {
          bones.head.rotation.y = Math.sin(t * 1.9) * 0.14;
          bones.head.rotation.x = Math.sin(t * 3.1) * 0.08;
        }
      } else if (animState === 'photo' && flashRef.current) {
        const cycle = t % 4.2;
        flashRef.current.visible = cycle > 3.85 && cycle < 3.98;
      }
    });

    return (
      <group visible={visible}>
        <primitive
          object={sceneClone}
          scale={normalizedScale}
          position={[0, groundOffsetY, 0]}
        />
      </group>
    );
  },
);

export const HoiAnCharacterRig: React.FC<HoiAnCharacterRigProps> = React.memo((props) => {
  return (
    <Suspense fallback={null}>
      <InnerGlbCharacter {...props} />
    </Suspense>
  );
});
