import React, { useMemo, useRef } from 'react';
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

useGLTF.preload('/models/characters/readyplayer.me.glb');
useGLTF.preload('/models/characters/Michelle.glb');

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

interface BoneBinding {
  node: THREE.Object3D;
  baseQuat: THREE.Quaternion;
}

interface RigProfile {
  isMichelle: boolean;
  leftArm?: BoneBinding;
  rightArm?: BoneBinding;
  leftForeArm?: BoneBinding;
  rightForeArm?: BoneBinding;
  leftUpLeg?: BoneBinding;
  rightUpLeg?: BoneBinding;
  leftLeg?: BoneBinding;
  rightLeg?: BoneBinding;
  head?: BoneBinding;
}

function findBone(root: THREE.Object3D, names: string[]): BoneBinding | undefined {
  for (const name of names) {
    const node = root.getObjectByName(name);
    if (node) {
      return { node, baseQuat: node.quaternion.clone() };
    }
  }
  return undefined;
}

const X_AXIS = new THREE.Vector3(1, 0, 0);
const Z_AXIS = new THREE.Vector3(0, 0, 1);

export const HumanoidActor: React.FC<HumanoidActorProps> = React.memo(
  ({
    modelUrl,
    animState,
    tintHex,
    hasConicalHat = false,
    targetHeight = 1.72,
    visible = true,
    castShadow = true,
  }) => {
    const gltf = useGLTF(modelUrl);
    const isMichelle = modelUrl.includes('Michelle');

    // Reusable temp objects to keep useFrame allocation-free
    const tempQuat = useRef(new THREE.Quaternion());
    const swingQuat = useRef(new THREE.Quaternion());
    const targetQuat = useRef(new THREE.Quaternion());

    const { sceneClone, normalizedScale, groundOffsetY, rig } = useMemo(() => {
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

          if (mesh.material && !Array.isArray(mesh.material)) {
            const nameLower = mesh.name.toLowerCase();
            const stdMat = mesh.material as THREE.MeshStandardMaterial;
            if (isMichelle) {
              // Brighten dark skin/eyes slightly on Michelle.glb so face remains clear in shade
              const matClone = stdMat.clone();
              matClone.emissive.set('#2A1E18');
              matClone.emissiveIntensity = 0.14;
              if (tintHex) {
                matClone.color.lerp(new THREE.Color(tintHex), 0.35);
              }
              mesh.material = matClone;
            } else if (
              tintHex &&
              (nameLower.includes('shirt') ||
                nameLower.includes('top') ||
                nameLower.includes('outfit') ||
                nameLower.includes('coat') ||
                nameLower.includes('wolf3d_outfit'))
            ) {
              const matClone = stdMat.clone();
              matClone.color.lerp(new THREE.Color(tintHex), 0.62);
              matClone.roughness = Math.max(matClone.roughness, 0.75);
              mesh.material = matClone;
            }
          }
        }
      });

      const profile: RigProfile = {
        isMichelle,
        leftArm: findBone(cloned, ['LeftArm', 'mixamorigLeftArm', 'mixamorig:LeftArm']),
        rightArm: findBone(cloned, ['RightArm', 'mixamorigRightArm', 'mixamorig:RightArm']),
        leftForeArm: findBone(cloned, ['LeftForeArm', 'mixamorigLeftForeArm', 'mixamorig:LeftForeArm']),
        rightForeArm: findBone(cloned, ['RightForeArm', 'mixamorigRightForeArm', 'mixamorig:RightForeArm']),
        leftUpLeg: findBone(cloned, ['LeftUpLeg', 'mixamorigLeftUpLeg', 'mixamorig:LeftUpLeg']),
        rightUpLeg: findBone(cloned, ['RightUpLeg', 'mixamorigRightUpLeg', 'mixamorig:RightUpLeg']),
        leftLeg: findBone(cloned, ['LeftLeg', 'mixamorigLeftLeg', 'mixamorig:LeftLeg']),
        rightLeg: findBone(cloned, ['RightLeg', 'mixamorigRightLeg', 'mixamorig:RightLeg']),
        head: findBone(cloned, ['Head', 'mixamorigHead', 'mixamorig:Head']),
      };

      // Attach Vietnamese Conical Hat directly onto Head bone
      if (hasConicalHat && profile.head) {
        const hatMesh = new THREE.Mesh(getNonLaGeometry(), NON_LA_MAT);
        const invScale = 1 / scale;
        hatMesh.scale.setScalar(invScale);
        hatMesh.position.set(0, 0.14 * invScale, 0.015 * invScale);
        hatMesh.castShadow = castShadow;
        profile.head.node.add(hatMesh);
      }

      return { sceneClone: cloned, normalizedScale: scale, groundOffsetY: offsetY, rig: profile };
    }, [gltf.scene, isMichelle, targetHeight, castShadow, tintHex, hasConicalHat]);

    useFrame(({ clock }, delta) => {
      if (!visible) return;

      const t = clock.getElapsedTime();
      const lerpAlpha = Math.min(1, delta * 12);
      const isMoving = animState === 'walk' || animState === 'run';
      const freq = animState === 'run' ? 9.5 : 6.0;
      const amp = animState === 'run' ? 0.52 : animState === 'walk' ? 0.34 : 0;
      const swing = isMoving ? Math.sin(t * freq) * amp : 0;
      const breathe = Math.sin(t * 2.0) * 0.02;

      const applyRelative = (
        binding: BoneBinding | undefined,
        axis1: THREE.Vector3,
        angle1: number,
        axis2?: THREE.Vector3,
        angle2 = 0,
      ) => {
        if (!binding) return;
        tempQuat.current.setFromAxisAngle(axis1, angle1);
        targetQuat.current.copy(binding.baseQuat).multiply(tempQuat.current);
        if (axis2 && angle2 !== 0) {
          swingQuat.current.setFromAxisAngle(axis2, angle2);
          targetQuat.current.multiply(swingQuat.current);
        }
        binding.node.quaternion.slerp(targetQuat.current, lerpAlpha);
      };

      if (rig.isMichelle) {
        // Michelle.glb rest pose is T-pose: lower arms around local Z (+/-1.28 rad), keep Spine/Hips untouched
        applyRelative(rig.leftArm, Z_AXIS, 1.28, X_AXIS, -swing * 0.65 + breathe);
        const rightSwing =
          animState === 'agree'
            ? -0.85 + Math.sin(t * 4.5) * 0.18
            : swing * 0.65 + breathe;
        applyRelative(rig.rightArm, Z_AXIS, -1.28, X_AXIS, rightSwing);
        applyRelative(rig.leftForeArm, X_AXIS, -0.18 - Math.max(0, -swing) * 0.3);
        applyRelative(rig.rightForeArm, X_AXIS, -0.18 - Math.max(0, swing) * 0.3);
        applyRelative(rig.leftUpLeg, X_AXIS, swing);
        applyRelative(rig.rightUpLeg, X_AXIS, -swing);
        applyRelative(rig.leftLeg, X_AXIS, isMoving ? Math.max(0, -swing) * 0.6 : 0.03);
        applyRelative(rig.rightLeg, X_AXIS, isMoving ? Math.max(0, swing) * 0.6 : 0.03);
        applyRelative(rig.head, X_AXIS, animState === 'agree' ? Math.sin(t * 3.8) * 0.12 : breathe);
      } else {
        // readyplayer.me.glb rest pose is A-pose: lower arms +0.36 rad around X
        applyRelative(rig.leftArm, X_AXIS, 0.36 - swing * 0.65 + breathe);
        const rightGreet =
          animState === 'agree'
            ? -0.9 + Math.sin(t * 4.5) * 0.2
            : 0.36 + swing * 0.65 + breathe;
        applyRelative(rig.rightArm, X_AXIS, rightGreet);
        applyRelative(rig.leftForeArm, X_AXIS, -0.22 - Math.max(0, -swing) * 0.32);
        applyRelative(rig.rightForeArm, X_AXIS, -0.22 - Math.max(0, swing) * 0.32);
        applyRelative(rig.leftUpLeg, X_AXIS, swing);
        applyRelative(rig.rightUpLeg, X_AXIS, -swing);
        applyRelative(rig.leftLeg, X_AXIS, isMoving ? Math.max(0, -swing) * 0.65 : 0.04);
        applyRelative(rig.rightLeg, X_AXIS, isMoving ? Math.max(0, swing) * 0.65 : 0.04);
        applyRelative(rig.head, X_AXIS, animState === 'agree' ? Math.sin(t * 3.8) * 0.12 : breathe);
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
