import React, { useEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { clone as cloneSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js';

export type HumanoidAnimState = 'idle' | 'walk' | 'run' | 'agree';

export interface HumanoidActorProps {
  modelUrl: string;
  animState: HumanoidAnimState;
  stripMixamoPrefix?: boolean;
  tintHex?: string;
  hasConicalHat?: boolean;
  targetHeight?: number;
  visible?: boolean;
  castShadow?: boolean;
}

const ANIM_SOURCE_URL = '/models/characters/Xbot.glb';
useGLTF.preload(ANIM_SOURCE_URL);
useGLTF.preload('/models/characters/readyplayer.me.glb');
useGLTF.preload('/models/characters/Michelle.glb');

const mixamoClipCache = new Map<HumanoidAnimState, THREE.AnimationClip>();

function getMixamoClip(
  sourceClips: THREE.AnimationClip[],
  clipName: HumanoidAnimState,
): THREE.AnimationClip | null {
  const cached = mixamoClipCache.get(clipName);
  if (cached) return cached;

  const found =
    sourceClips.find((c) => c.name.toLowerCase() === clipName) ??
    sourceClips.find((c) => c.name.toLowerCase().includes(clipName)) ??
    sourceClips[0];
  if (!found) return null;

  const cloned = found.clone();
  cloned.tracks = cloned.tracks
    .filter((track) => track.name.endsWith('.quaternion') && !track.name.includes('Hips.quaternion'))
    .map((track) => track.clone());

  mixamoClipCache.set(clipName, cloned);
  return cloned;
}

let sharedNonLaGeo: THREE.LatheGeometry | null = null;
function getNonLaGeometry(): THREE.LatheGeometry {
  if (sharedNonLaGeo) return sharedNonLaGeo;
  const pts = [
    new THREE.Vector2(0.005, 0.16),
    new THREE.Vector2(0.11, 0.1),
    new THREE.Vector2(0.22, 0.03),
    new THREE.Vector2(0.27, 0.0),
    new THREE.Vector2(0.265, -0.012),
    new THREE.Vector2(0.09, 0.085),
  ];
  sharedNonLaGeo = new THREE.LatheGeometry(pts, 18);
  sharedNonLaGeo.computeVertexNormals();
  return sharedNonLaGeo;
}

const NON_LA_MAT = new THREE.MeshStandardMaterial({
  color: '#DFC58B',
  roughness: 0.86,
  metalness: 0.0,
  side: THREE.DoubleSide,
  envMapIntensity: 0.25,
});

interface RpmBoneRefs {
  leftArm?: THREE.Object3D;
  rightArm?: THREE.Object3D;
  leftForeArm?: THREE.Object3D;
  rightForeArm?: THREE.Object3D;
  leftUpLeg?: THREE.Object3D;
  rightUpLeg?: THREE.Object3D;
  leftLeg?: THREE.Object3D;
  rightLeg?: THREE.Object3D;
  spine?: THREE.Object3D;
  head?: THREE.Object3D;
  baseLeftArmX: number;
  baseRightArmX: number;
}

export const HumanoidActor: React.FC<HumanoidActorProps> = React.memo(
  ({
    modelUrl,
    animState,
    stripMixamoPrefix = false,
    tintHex,
    hasConicalHat = false,
    targetHeight = 1.72,
    visible = true,
    castShadow = true,
  }) => {
    const gltf = useGLTF(modelUrl);
    const animGltf = useGLTF(ANIM_SOURCE_URL);
    const isRpm = stripMixamoPrefix || modelUrl.includes('readyplayer.me');

    const { sceneClone, normalizedScale, groundOffsetY, rpmBones } = useMemo(() => {
      const cloned = cloneSkeleton(gltf.scene);
      cloned.updateMatrixWorld(true);

      const box = new THREE.Box3().setFromObject(cloned);
      const size = new THREE.Vector3();
      box.getSize(size);
      const scale = size.y > 0.1 ? targetHeight / size.y : 1;
      const offsetY = -box.min.y * scale;

      cloned.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.castShadow = castShadow;
          mesh.receiveShadow = false;

          if (tintHex && mesh.material && !Array.isArray(mesh.material)) {
            const nameLower = mesh.name.toLowerCase();
            if (
              nameLower.includes('shirt') ||
              nameLower.includes('top') ||
              nameLower.includes('outfit') ||
              nameLower.includes('coat') ||
              nameLower.includes('ch03')
            ) {
              const matClone = (mesh.material as THREE.MeshStandardMaterial).clone();
              matClone.color.lerp(new THREE.Color(tintHex), 0.48);
              matClone.roughness = Math.max(matClone.roughness, 0.72);
              mesh.material = matClone;
            }
          }
        }
      });

      const leftArm = cloned.getObjectByName('LeftArm');
      const rightArm = cloned.getObjectByName('RightArm');
      const bones: RpmBoneRefs = {
        leftArm,
        rightArm,
        leftForeArm: cloned.getObjectByName('LeftForeArm'),
        rightForeArm: cloned.getObjectByName('RightForeArm'),
        leftUpLeg: cloned.getObjectByName('LeftUpLeg'),
        rightUpLeg: cloned.getObjectByName('RightUpLeg'),
        leftLeg: cloned.getObjectByName('LeftLeg'),
        rightLeg: cloned.getObjectByName('RightLeg'),
        spine: cloned.getObjectByName('Spine1') ?? cloned.getObjectByName('Spine'),
        head: cloned.getObjectByName('Head'),
        baseLeftArmX: leftArm ? leftArm.rotation.x : 0,
        baseRightArmX: rightArm ? rightArm.rotation.x : 0,
      };

      // Attach Vietnamese Conical Hat directly onto Head bone
      if (hasConicalHat) {
        const headBone =
          cloned.getObjectByName('Head') ??
          cloned.getObjectByName('mixamorigHead') ??
          cloned.getObjectByName('mixamorig:Head');
        if (headBone) {
          const hatMesh = new THREE.Mesh(getNonLaGeometry(), NON_LA_MAT);
          const invScale = 1 / scale;
          hatMesh.scale.setScalar(invScale);
          hatMesh.position.set(0, 0.14 * invScale, 0.015 * invScale);
          hatMesh.castShadow = castShadow;
          headBone.add(hatMesh);
        }
      }

      return { sceneClone: cloned, normalizedScale: scale, groundOffsetY: offsetY, rpmBones: bones };
    }, [gltf.scene, targetHeight, castShadow, tintHex, hasConicalHat]);

    const mixerRef = useRef<THREE.AnimationMixer | null>(null);
    const activeActionRef = useRef<THREE.AnimationAction | null>(null);
    const actionsMapRef = useRef<Partial<Record<HumanoidAnimState, THREE.AnimationAction>>>({});

    useEffect(() => {
      if (isRpm) return;
      const mixer = new THREE.AnimationMixer(sceneClone);
      mixerRef.current = mixer;
      actionsMapRef.current = {};

      const states: HumanoidAnimState[] = ['idle', 'walk', 'run', 'agree'];
      for (const st of states) {
        const clip = getMixamoClip(animGltf.animations, st);
        if (clip) {
          actionsMapRef.current[st] = mixer.clipAction(clip);
        }
      }

      const initialAction = actionsMapRef.current[animState] ?? actionsMapRef.current.idle;
      if (initialAction) {
        initialAction.reset().play();
        activeActionRef.current = initialAction;
      }

      return () => {
        mixer.stopAllAction();
        mixer.uncacheRoot(sceneClone);
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sceneClone, animGltf.animations, isRpm]);

    useEffect(() => {
      if (isRpm) return;
      const nextAction = actionsMapRef.current[animState] ?? actionsMapRef.current.idle;
      const prevAction = activeActionRef.current;
      if (!nextAction || nextAction === prevAction) return;

      nextAction.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).fadeIn(0.22).play();
      prevAction?.fadeOut(0.22);
      activeActionRef.current = nextAction;
    }, [animState, isRpm]);

    useFrame(({ clock }, delta) => {
      if (!visible) return;
      if (!isRpm) {
        mixerRef.current?.update(Math.min(delta, 0.05));
        return;
      }

      // Clean skeletal procedural pose & locomotion for RPM rigs (avoids Mixamo Z-up Hips flip)
      const t = clock.getElapsedTime();
      const isMoving = animState === 'walk' || animState === 'run';
      const freq = animState === 'run' ? 9.5 : 6.2;
      const amp = animState === 'run' ? 0.55 : animState === 'walk' ? 0.36 : 0;
      const swing = isMoving ? Math.sin(t * freq) * amp : 0;
      const breathe = Math.sin(t * 2.1) * 0.02;

      if (rpmBones.leftArm) {
        const targetX = rpmBones.baseLeftArmX + 0.36 - swing * 0.65 + breathe;
        rpmBones.leftArm.rotation.x = THREE.MathUtils.lerp(rpmBones.leftArm.rotation.x, targetX, 0.2);
      }
      if (rpmBones.rightArm) {
        const greetX = animState === 'agree' ? rpmBones.baseRightArmX - 0.9 + Math.sin(t * 5) * 0.2 : rpmBones.baseRightArmX + 0.36 + swing * 0.65 + breathe;
        rpmBones.rightArm.rotation.x = THREE.MathUtils.lerp(rpmBones.rightArm.rotation.x, greetX, 0.2);
      }
      if (rpmBones.leftForeArm) {
        rpmBones.leftForeArm.rotation.x = -0.22 - Math.max(0, -swing) * 0.35;
      }
      if (rpmBones.rightForeArm) {
        rpmBones.rightForeArm.rotation.x = -0.22 - Math.max(0, swing) * 0.35;
      }
      if (rpmBones.leftUpLeg) {
        rpmBones.leftUpLeg.rotation.x = THREE.MathUtils.lerp(rpmBones.leftUpLeg.rotation.x, swing, 0.22);
      }
      if (rpmBones.rightUpLeg) {
        rpmBones.rightUpLeg.rotation.x = THREE.MathUtils.lerp(rpmBones.rightUpLeg.rotation.x, -swing, 0.22);
      }
      if (rpmBones.leftLeg) {
        rpmBones.leftLeg.rotation.x = isMoving ? Math.max(0, -swing) * 0.7 : 0.04;
      }
      if (rpmBones.rightLeg) {
        rpmBones.rightLeg.rotation.x = isMoving ? Math.max(0, swing) * 0.7 : 0.04;
      }
      if (rpmBones.head) {
        rpmBones.head.rotation.x = animState === 'agree' ? Math.sin(t * 4) * 0.14 : breathe;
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
