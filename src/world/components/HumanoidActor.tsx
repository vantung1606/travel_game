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
useGLTF.preload('/models/characters/Soldier.glb');

const retargetedClipCache = new Map<string, THREE.AnimationClip>();

function getClipForSkeleton(
  sourceClips: THREE.AnimationClip[],
  clipName: HumanoidAnimState,
  stripPrefix: boolean,
): THREE.AnimationClip | null {
  const cacheKey = `${clipName}:${stripPrefix ? 'noprefix' : 'mixamo'}`;
  const cached = retargetedClipCache.get(cacheKey);
  if (cached) return cached;

  const found =
    sourceClips.find((c) => c.name.toLowerCase() === clipName) ??
    sourceClips.find((c) => c.name.toLowerCase().includes(clipName)) ??
    sourceClips[0];
  if (!found) return null;

  const cloned = found.clone();
  cloned.tracks = cloned.tracks
    .filter((track) => {
      // Remove root Hips translation track so normalized characters stay grounded cleanly
      return !(track.name.includes('Hips.position'));
    })
    .map((track) => {
      const t = track.clone();
      if (stripPrefix) {
        t.name = t.name.replace(/mixamorig:/g, '');
      }
      return t;
    });

  retargetedClipCache.set(cacheKey, cloned);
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
  sharedNonLaGeo = new THREE.LatheGeometry(pts, 20);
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

    const { sceneClone, normalizedScale, groundOffsetY } = useMemo(() => {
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
            // Subtle clothing tint variation only on torso/jacket/shirt meshes, never skin/eyes/hair
            if (
              nameLower.includes('shirt') ||
              nameLower.includes('top') ||
              nameLower.includes('outfit') ||
              nameLower.includes('coat')
            ) {
              const matClone = (mesh.material as THREE.MeshStandardMaterial).clone();
              matClone.color.lerp(new THREE.Color(tintHex), 0.45);
              mesh.material = matClone;
            }
          }
        }
      });

      return { sceneClone: cloned, normalizedScale: scale, groundOffsetY: offsetY };
    }, [gltf.scene, targetHeight, castShadow, tintHex]);

    const mixerRef = useRef<THREE.AnimationMixer | null>(null);
    const activeActionRef = useRef<THREE.AnimationAction | null>(null);
    const actionsMapRef = useRef<Partial<Record<HumanoidAnimState, THREE.AnimationAction>>>({});

    useEffect(() => {
      const mixer = new THREE.AnimationMixer(sceneClone);
      mixerRef.current = mixer;
      actionsMapRef.current = {};

      // Prefer native clips if model is Soldier.glb, otherwise shared Xbot Mixamo clips
      const sourceClips =
        modelUrl.includes('Soldier') && gltf.animations.length > 0
          ? gltf.animations
          : animGltf.animations;

      const states: HumanoidAnimState[] = ['idle', 'walk', 'run', 'agree'];
      for (const st of states) {
        const clip = getClipForSkeleton(sourceClips, st, stripMixamoPrefix);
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
    }, [sceneClone, animGltf.animations, gltf.animations, modelUrl, stripMixamoPrefix]);

    useEffect(() => {
      const nextAction = actionsMapRef.current[animState] ?? actionsMapRef.current.idle;
      const prevAction = activeActionRef.current;
      if (!nextAction || nextAction === prevAction) return;

      nextAction.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).fadeIn(0.22).play();
      prevAction?.fadeOut(0.22);
      activeActionRef.current = nextAction;
    }, [animState]);

    useFrame((_, delta) => {
      if (!visible) return;
      mixerRef.current?.update(Math.min(delta, 0.05));
    });

    const nonLaGeo = getNonLaGeometry();

    return (
      <group visible={visible}>
        <primitive
          object={sceneClone}
          scale={normalizedScale}
          position={[0, groundOffsetY, 0]}
        />
        {hasConicalHat && (
          <mesh
            position={[0, targetHeight - 0.03, 0.02]}
            geometry={nonLaGeo}
            material={NON_LA_MAT}
            castShadow={castShadow}
          />
        )}
      </group>
    );
  },
);
