"use client";

import { useFrame } from "@react-three/fiber";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import type { RapierRigidBody } from "@react-three/rapier";
import { useEffect, useRef } from "react";
import { Euler, Group, MathUtils, Quaternion, Vector3 } from "three";
import {
  ACCELERATION,
  BRAKE_ACCELERATION,
  getLevelConfig,
  MAX_SPEED,
  TURN_SPEED
} from "@/lib/game/config";
import { distanceToZone, getDestinationDirection } from "@/lib/game/direction";
import { useGameStore } from "@/lib/game/store";
import type { Controls } from "@/lib/game/types";
import SpeedTrail from "./SpeedTrail";

export default function Hovercraft() {
  const bodyRef = useRef<RapierRigidBody>(null);
  const visualRef = useRef<Group>(null);
  const controlsRef = useRef<Controls>({
    forward: false,
    brake: false,
    left: false,
    right: false,
    reset: false
  });
  const throttleRef = useRef(0);
  const turnRef = useRef(0);
  const directionRef = useRef(new Vector3());
  const rotationRef = useRef(new Quaternion());
  const eulerRef = useRef(new Euler());
  const positionRef = useRef(new Vector3());
  const cameraTargetRef = useRef(new Vector3());
  const cameraOffsetRef = useRef(new Vector3());
  const cameraLookAtRef = useRef(new Vector3());
  const directionUpdateRef = useRef(0);
  const restartTokenRef = useRef(0);

  const resetVehicle = () => {
    const body = bodyRef.current;
    const level = getLevelConfig(useGameStore.getState().levelIndex);

    if (!body) {
      return;
    }

    throttleRef.current = 0;
    turnRef.current = 0;
    body.setTranslation(
      {
        x: level.start[0],
        y: level.start[1],
        z: level.start[2]
      },
      true
    );
    body.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
    body.setLinvel({ x: 0, y: 0, z: 0 }, true);
    body.setAngvel({ x: 0, y: 0, z: 0 }, true);
  };

  useEffect(() => {
    const setControl = (event: KeyboardEvent, pressed: boolean) => {
      switch (event.key.toLowerCase()) {
        case "z":
        case "w":
        case "arrowup":
          controlsRef.current.forward = pressed;
          break;
        case "s":
        case "arrowdown":
          controlsRef.current.brake = pressed;
          break;
        case "q":
        case "a":
        case "arrowleft":
          controlsRef.current.left = pressed;
          break;
        case "d":
        case "arrowright":
          controlsRef.current.right = pressed;
          break;
        case "r":
          if (pressed) {
            controlsRef.current.reset = true;
          }
          break;
        case "p":
        case "escape":
          if (pressed && !event.repeat) {
            useGameStore.getState().togglePause();
          }
          break;
        default:
          return;
      }

      event.preventDefault();
    };

    const handleKeyDown = (event: KeyboardEvent) => setControl(event, true);
    const handleKeyUp = (event: KeyboardEvent) => setControl(event, false);

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  useFrame(({ camera }, frameDelta) => {
    const body = bodyRef.current;
    const visual = visualRef.current;

    if (!body || !visual) {
      return;
    }

    const delta = Math.min(frameDelta, 0.05);
    const controls = controlsRef.current;
    const storeState = useGameStore.getState();
    const missionStatus = storeState.missionStatus;
    const level = getLevelConfig(storeState.levelIndex);

    if (restartTokenRef.current !== storeState.restartToken) {
      restartTokenRef.current = storeState.restartToken;
      resetVehicle();
    }

    if (controls.reset) {
      controls.reset = false;
      useGameStore.getState().resetMission();
      resetVehicle();
    }

    const translation = body.translation();
    positionRef.current.set(translation.x, translation.y, translation.z);

    const rotation = body.rotation();
    rotationRef.current.set(rotation.x, rotation.y, rotation.z, rotation.w);
    directionRef.current.set(0, 0, -1).applyQuaternion(rotationRef.current);
    directionRef.current.y = 0;
    directionRef.current.normalize();

    if (missionStatus === "paused") {
      body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      body.setAngvel({ x: 0, y: 0, z: 0 }, true);
      throttleRef.current = MathUtils.damp(throttleRef.current, 0, 8, delta);
      turnRef.current = MathUtils.damp(turnRef.current, 0, 8, delta);
    } else {
      const targetThrottle = controls.forward ? 1 : controls.brake ? -0.72 : 0;
      const targetTurn = Number(controls.left) - Number(controls.right);
      throttleRef.current = MathUtils.damp(throttleRef.current, targetThrottle, 5, delta);
      turnRef.current = MathUtils.damp(turnRef.current, targetTurn, 8, delta);

      const linvel = body.linvel();
      const accel =
        throttleRef.current >= 0
          ? ACCELERATION * throttleRef.current
          : BRAKE_ACCELERATION * throttleRef.current;
      const nextVelocity = new Vector3(linvel.x, 0, linvel.z).addScaledVector(
        directionRef.current,
        accel * delta
      );

      if (!controls.forward && !controls.brake) {
        nextVelocity.multiplyScalar(MathUtils.damp(1, 0, 2.5, delta));
      }

      if (nextVelocity.length() > MAX_SPEED) {
        nextVelocity.setLength(MAX_SPEED);
      }

      body.setLinvel({ x: nextVelocity.x, y: 0, z: nextVelocity.z }, true);
      body.setAngvel({ x: 0, y: turnRef.current * TURN_SPEED, z: 0 }, true);
    }

    const state = useGameStore.getState();

    if (
      state.missionStatus === "ready" &&
      distanceToZone(positionRef.current, level.pickup) <= level.pickup.radius
    ) {
      state.startDelivery(performance.now());
    }

    if (
      state.missionStatus === "delivering" &&
      distanceToZone(positionRef.current, level.delivery) <= level.delivery.radius
    ) {
      state.completeDelivery();
    }

    directionUpdateRef.current += delta;

    if (directionUpdateRef.current >= 0.2) {
      directionUpdateRef.current = 0;
      const latestState = useGameStore.getState();
      const target =
        latestState.missionStatus === "delivering" ||
        (latestState.missionStatus === "paused" && latestState.resumeStatus === "delivering")
          ? getLevelConfig(latestState.levelIndex).delivery
          : getLevelConfig(latestState.levelIndex).pickup;
      const nextDirection = getDestinationDirection(positionRef.current, target);

      if (nextDirection !== latestState.destinationDirection) {
        latestState.setDestinationDirection(nextDirection);
      }
    }

    eulerRef.current.set(
      MathUtils.damp(visual.rotation.x, -throttleRef.current * 0.12, 7, delta),
      0,
      MathUtils.damp(visual.rotation.z, turnRef.current * 0.18, 7, delta)
    );
    visual.rotation.copy(eulerRef.current);

    cameraOffsetRef.current.set(0, 3.9, 7.4).applyQuaternion(rotationRef.current);
    cameraTargetRef.current.copy(positionRef.current).add(cameraOffsetRef.current);
    cameraLookAtRef.current.copy(positionRef.current).addScaledVector(directionRef.current, 2.8);
    cameraLookAtRef.current.y += 1.1;
    camera.position.lerp(cameraTargetRef.current, 1 - Math.exp(-4 * delta));
    camera.lookAt(cameraLookAtRef.current);
  });

  return (
    <RigidBody
      ref={bodyRef}
      colliders={false}
      enabledRotations={[false, true, false]}
      gravityScale={0}
      linearDamping={0.7}
      onCollisionEnter={() => useGameStore.getState().incrementCollision()}
      position={getLevelConfig(0).start}
    >
      <group ref={visualRef}>
        <mesh castShadow scale={[1.3, 0.26, 2.25]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#14222b" metalness={0.35} roughness={0.28} />
        </mesh>
        <mesh castShadow position={[0, 0.18, -0.25]} scale={[0.78, 0.34, 0.92]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#8df5ff" emissive="#153942" emissiveIntensity={0.35} roughness={0.16} />
        </mesh>
        <mesh castShadow position={[0, 0.12, 0.62]} scale={[0.62, 0.28, 0.72]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#263341" metalness={0.28} roughness={0.24} />
        </mesh>
        <mesh position={[0, -0.2, -0.1]} scale={[1.1, 0.07, 1.65]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#ff3f8d" emissive="#ff3f8d" emissiveIntensity={1.8} />
        </mesh>
        {[-0.86, 0.86].map((x) => (
          <group key={x} position={[x, -0.05, -0.28]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.22, 0.28, 0.48, 24]} />
              <meshStandardMaterial color="#1c2b35" metalness={0.45} roughness={0.22} />
            </mesh>
            <mesh position={[0, -0.27, 0]}>
              <cylinderGeometry args={[0.17, 0.17, 0.05, 24]} />
              <meshStandardMaterial color="#70f1ff" emissive="#70f1ff" emissiveIntensity={1.7} />
            </mesh>
          </group>
        ))}
        {[-0.56, 0.56].map((x) => (
          <mesh key={x} castShadow position={[x, -0.26, 0.1]} scale={[0.15, 0.08, 2.15]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#31424e" metalness={0.25} roughness={0.34} />
          </mesh>
        ))}
        <mesh castShadow position={[0, 0.04, 1.28]} scale={[0.75, 0.22, 0.42]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#384353" metalness={0.2} roughness={0.38} />
        </mesh>
        <mesh position={[0, 0.09, -1.18]} scale={[0.95, 0.09, 0.12]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#70f1ff" emissive="#70f1ff" emissiveIntensity={1.5} />
        </mesh>
        <SpeedTrail throttleRef={throttleRef} />
      </group>
      <CuboidCollider args={[0.72, 0.27, 1.15]} />
    </RigidBody>
  );
}
