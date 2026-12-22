import React, { useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useKeyboardControls } from '@react-three/drei';
import { CapsuleCollider, RapierRigidBody, RigidBody, useRapier } from '@react-three/rapier';
import * as THREE from 'three';
import type { CameraMode, PlayerTelemetry } from '../types/game';
import { usePlayTogetherSelector, VEHICLE_CATALOG } from '../systems/playTogetherStore';
import { soundSystem } from '../systems/soundSystem';
import { PlayerAvatar } from './PlayerAvatar';

export const Controls = {
  forward: 'forward',
  backward: 'backward',
  left: 'left',
  right: 'right',
  jump: 'jump',
  sprint: 'sprint',
} as const;

export type ControlName = (typeof Controls)[keyof typeof Controls];

interface PlayerControllerProps {
  spawnPosition: [number, number, number];
  cameraMode: CameraMode;
  onToggleCamera: () => void;
  playerPositionRef?: React.MutableRefObject<THREE.Vector3>;
  onTelemetry?: (data: PlayerTelemetry) => void;
}

const WALK_SPEED = 4.4;
const SPRINT_SPEED = 7.4;
const JUMP_VELOCITY = 5.4;

export const PlayerController: React.FC<PlayerControllerProps> = ({
  spawnPosition,
  cameraMode,
  onToggleCamera,
  playerPositionRef,
  onTelemetry,
}) => {
  const bodyRef = useRef<RapierRigidBody>(null);
  const vehicle = usePlayTogetherSelector((s) => s.vehicle);
  const foodBuffUntil = usePlayTogetherSelector((s) => s.foodBuffUntil);
  const { camera, gl } = useThree();
  const { rapier, world } = useRapier();
  const [, getKeys] = useKeyboardControls<ControlName>();

  const yawRef = useRef(0);
  const pitchRef = useRef(-0.12);
  const isDraggingRef = useRef(false);
  const pointerLockedRef = useRef(false);
  const avatarYawRef = useRef(Math.PI);

  const [isMoving, setIsMoving] = useState(false);
  const [moveSpeed, setMoveSpeed] = useState(0);

  const smoothCamPos = useRef(new THREE.Vector3(spawnPosition[0], spawnPosition[1] + 2, spawnPosition[2] + 4));
  const smoothedPlayerPos = useRef(new THREE.Vector3(spawnPosition[0], spawnPosition[1], spawnPosition[2]));
  const smoothCamDist = useRef(4.2);
  const lookTarget = useRef(new THREE.Vector3());
  const forwardVecRef = useRef(new THREE.Vector3());
  const rightVecRef = useRef(new THREE.Vector3());
  const moveDirRef = useRef(new THREE.Vector3());
  const desiredPosRef = useRef(new THREE.Vector3());
  const rayDirRef = useRef(new THREE.Vector3());
  const eulerRef = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));
  const lastTelemetryRef = useRef<{ x: number; z: number; locked: boolean }>({
    x: spawnPosition[0],
    z: spawnPosition[2],
    locked: false,
  });
  const telemetryClock = useRef(0);

  // Toggle camera with 'V' key
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'KeyV') {
        onToggleCamera();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onToggleCamera]);

  // Pointer Lock + Drag-Look mouse controls
  useEffect(() => {
    const dom = gl.domElement;

    const applyDelta = (dx: number, dy: number) => {
      const sensitivity = 0.0022;
      yawRef.current -= dx * sensitivity;
      pitchRef.current = THREE.MathUtils.clamp(
        pitchRef.current - dy * sensitivity,
        -1.15,
        1.15
      );
    };

    const onMouseDown = (e: MouseEvent) => {
      if (e.button === 0) {
        isDraggingRef.current = true;
        if (document.pointerLockElement !== dom) {
          dom.requestPointerLock?.();
        }
      }
    };

    const onMouseUp = () => {
      isDraggingRef.current = false;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement === dom || isDraggingRef.current) {
        applyDelta(e.movementX, e.movementY);
      }
    };

    const onPointerLockChange = () => {
      pointerLockedRef.current = document.pointerLockElement === dom;
    };

    dom.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('mousemove', onMouseMove);
    document.addEventListener('pointerlockchange', onPointerLockChange);

    return () => {
      dom.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('pointerlockchange', onPointerLockChange);
    };
  }, [gl]);

  useFrame((_, delta) => {
    const body = bodyRef.current;
    if (!body) return;

    const { forward, backward, left, right, jump, sprint } = getKeys();
    const currentVel = body.linvel();
    const pos = body.translation();
    playerPositionRef?.current.set(pos.x, pos.y, pos.z);

    // Movement vector relative to camera yaw (reusing refs to prevent GC allocations)
    const forwardVec = forwardVecRef.current.set(-Math.sin(yawRef.current), 0, -Math.cos(yawRef.current));
    const rightVec = rightVecRef.current.set(Math.cos(yawRef.current), 0, -Math.sin(yawRef.current));

    const moveDir = moveDirRef.current.set(0, 0, 0);
    if (forward) moveDir.add(forwardVec);
    if (backward) moveDir.sub(forwardVec);
    if (right) moveDir.add(rightVec);
    if (left) moveDir.sub(rightVec);

    const moving = moveDir.lengthSq() > 0.001;
    const baseSpeed = sprint ? SPRINT_SPEED : WALK_SPEED;
    const vehicleSpec = vehicle !== 'none' ? VEHICLE_CATALOG.find((v) => v.id === vehicle) : undefined;
    const vehicleMult = vehicleSpec ? vehicleSpec.speedMultiplier : 1;
    const foodMult = Date.now() < foodBuffUntil ? 1.25 : 1;
    const targetSpeed = baseSpeed * vehicleMult * foodMult;

    if (moving) {
      moveDir.normalize().multiplyScalar(targetSpeed);
      avatarYawRef.current = Math.atan2(moveDir.x, moveDir.z);
    }

    const isGrounded = Math.abs(currentVel.y) < 0.16 && pos.y < 1.6;
    if (moving && isGrounded && vehicle === 'none') {
      soundSystem.playFootstep(sprint);
    }
    const nextVy = jump && isGrounded ? JUMP_VELOCITY : currentVel.y;

    // Accelerate into the target velocity instead of snapping every physics tick.
    // This removes the visibly robotic start/stop motion while preserving responsive controls.
    const horizontalDamping = 1 - Math.exp(-(moving ? 18 : 12) * Math.min(delta, 0.05));
    const targetX = moving ? moveDir.x : 0;
    const targetZ = moving ? moveDir.z : 0;
    body.setLinvel(
      {
        x: THREE.MathUtils.lerp(currentVel.x, targetX, horizontalDamping),
        y: nextVy,
        z: THREE.MathUtils.lerp(currentVel.z, targetZ, horizontalDamping),
      },
      true,
    );

    setIsMoving((prev) => (prev !== moving ? moving : prev));
    const horizSpeed = Math.hypot(currentVel.x, currentVel.z);
    setMoveSpeed((prev) => (Math.abs(prev - horizSpeed) > 0.25 ? horizSpeed : prev));

    // Smooth player position with frame-rate-independent damping to eliminate Rapier step jitter
    const d = Math.min(delta, 0.05);
    const xzFactor = 1 - Math.exp(-22 * d);
    const yFactor = isGrounded ? 1 - Math.exp(-10 * d) : 1 - Math.exp(-22 * d);
    const sp = smoothedPlayerPos.current;
    sp.x += (pos.x - sp.x) * xzFactor;
    sp.z += (pos.z - sp.z) * xzFactor;
    sp.y += (pos.y - sp.y) * yFactor;

    // Camera positioning: First-Person vs Third-Person (both anchored to smoothedPlayerPos)
    if (cameraMode === 'first-person') {
      camera.position.set(sp.x, sp.y + 0.68, sp.z);
      eulerRef.current.set(pitchRef.current, yawRef.current, 0, 'YXZ');
      camera.quaternion.setFromEuler(eulerRef.current);
    } else {
      const dist = 4.2;
      const horizDist = dist * Math.cos(pitchRef.current * 0.6);
      const camX = sp.x + Math.sin(yawRef.current) * horizDist;
      const camZ = sp.z + Math.cos(yawRef.current) * horizDist;
      const camY = Math.max(sp.y + 0.6, sp.y + 1.55 - Math.sin(pitchRef.current) * 2.1);

      // Let the vertical mouse look actually steer the third-person camera target.
      lookTarget.current.set(sp.x, sp.y + 0.72 - Math.sin(pitchRef.current) * 1.8, sp.z);
      desiredPosRef.current.set(camX, camY, camZ);

      // Camera collision check via Rapier raycast from player head toward camera
      const rayDir = rayDirRef.current.copy(desiredPosRef.current).sub(lookTarget.current);
      const maxRayLen = rayDir.length();
      let targetDist = maxRayLen;
      if (maxRayLen > 0.1) {
        rayDir.divideScalar(maxRayLen);
        const ray = new rapier.Ray(
          { x: lookTarget.current.x, y: lookTarget.current.y, z: lookTarget.current.z },
          { x: rayDir.x, y: rayDir.y, z: rayDir.z },
        );
        const hit = world.castRay(ray, maxRayLen, false, undefined, undefined, undefined, body);
        if (hit && hit.timeOfImpact < maxRayLen) {
          targetDist = Math.max(0.95, hit.timeOfImpact - 0.35);
        }
      }

      smoothCamDist.current += (targetDist - smoothCamDist.current) * (1 - Math.exp(-16 * d));
      if (maxRayLen > 0.1) {
        smoothCamPos.current.copy(lookTarget.current).addScaledVector(rayDir, smoothCamDist.current);
      } else {
        smoothCamPos.current.copy(desiredPosRef.current);
      }
      camera.position.copy(smoothCamPos.current);
      camera.lookAt(lookTarget.current);
    }

    // Only notify parent when moved >= 0.45m or pointerLock changed to avoid 10Hz App re-renders
    telemetryClock.current += delta;
    if (telemetryClock.current >= 0.25 && onTelemetry) {
      telemetryClock.current = 0;
      const last = lastTelemetryRef.current;
      const movedEnough = Math.hypot(pos.x - last.x, pos.z - last.z) >= 0.45;
      const lockChanged = last.locked !== pointerLockedRef.current;
      if (movedEnough || lockChanged) {
        last.x = pos.x;
        last.z = pos.z;
        last.locked = pointerLockedRef.current;
        onTelemetry({
          position: { x: pos.x, y: pos.y, z: pos.z },
          speed: horizSpeed,
          cameraMode,
          pointerLocked: pointerLockedRef.current,
          isGrounded,
        });
      }
    }
  });

  return (
    <RigidBody
      ref={bodyRef}
      colliders={false}
      mass={1}
      type="dynamic"
      position={spawnPosition}
      enabledRotations={[false, false, false]}
      linearDamping={0.4}
    >
      <CapsuleCollider args={[0.45, 0.35]} />
      <PlayerAvatar
        visible={cameraMode === 'third-person'}
        isMoving={isMoving}
        speed={moveSpeed}
        facingYaw={avatarYawRef.current}
      />
    </RigidBody>
  );
};
