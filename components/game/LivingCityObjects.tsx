"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { AdditiveBlending, Group, Mesh, MeshStandardMaterial } from "three";
import { getLevelConfig } from "@/lib/game/config";
import { useGameStore } from "@/lib/game/store";

type DroneConfig = {
  id: string;
  center: [number, number, number];
  radius: number;
  speed: number;
  phase: number;
  color: string;
};

const DRONES: DroneConfig[] = [
  { id: "patrol-cyan", center: [-7.5, 3.25, 5.8], radius: 4.2, speed: 0.42, phase: 0, color: "#70f1ff" },
  { id: "courier-pink", center: [7.8, 3.6, -6.8], radius: 4.8, speed: -0.34, phase: 1.7, color: "#ff3f8d" },
  { id: "service-amber", center: [0.4, 4.4, -5.4], radius: 3.6, speed: 0.54, phase: 3.1, color: "#ffc857" }
];

function Drone({ color }: { color: string }) {
  const rotorARef = useRef<Mesh>(null);
  const rotorBRef = useRef<Mesh>(null);

  useFrame((_, delta) => {
    if (rotorARef.current) {
      rotorARef.current.rotation.y += delta * 18;
    }

    if (rotorBRef.current) {
      rotorBRef.current.rotation.y -= delta * 18;
    }
  });

  return (
    <group>
      <mesh castShadow scale={[0.58, 0.18, 0.36]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#182631" metalness={0.4} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.03, -0.22]} scale={[0.34, 0.08, 0.16]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.6} />
      </mesh>
      {[-0.52, 0.52].map((x, index) => (
        <group key={x} position={[x, 0.02, 0]}>
          <mesh scale={[0.12, 0.08, 0.12]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#253541" metalness={0.35} roughness={0.28} />
          </mesh>
          <mesh ref={index === 0 ? rotorARef : rotorBRef} position={[0, 0.08, 0]}>
            <boxGeometry args={[0.8, 0.018, 0.08]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.2} transparent opacity={0.72} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function DroneTraffic() {
  const groupRef = useRef<Group>(null);

  useFrame(({ clock }) => {
    const group = groupRef.current;

    if (!group) {
      return;
    }

    group.children.forEach((child, index) => {
      const drone = DRONES[index];
      const time = clock.elapsedTime * drone.speed + drone.phase;
      child.position.set(
        drone.center[0] + Math.cos(time) * drone.radius,
        drone.center[1] + Math.sin(time * 1.7) * 0.32,
        drone.center[2] + Math.sin(time) * drone.radius
      );
      child.rotation.y = -time + Math.PI / 2;
    });
  });

  return (
    <group ref={groupRef}>
      {DRONES.map((drone) => (
        <group key={drone.id}>
          <Drone color={drone.color} />
        </group>
      ))}
    </group>
  );
}

function HologramBillboards() {
  const cyanRef = useRef<MeshStandardMaterial>(null);
  const pinkRef = useRef<MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    if (cyanRef.current) {
      cyanRef.current.opacity = 0.24 + Math.sin(clock.elapsedTime * 2.1) * 0.08;
    }

    if (pinkRef.current) {
      pinkRef.current.opacity = 0.2 + Math.cos(clock.elapsedTime * 1.8) * 0.07;
    }
  });

  return (
    <>
      <mesh position={[-5.2, 2.55, 6.05]} rotation={[0, 0.35, 0]} scale={[1.5, 0.72, 0.04]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          ref={cyanRef}
          blending={AdditiveBlending}
          color="#70f1ff"
          depthWrite={false}
          emissive="#70f1ff"
          emissiveIntensity={1.7}
          opacity={0.26}
          transparent
        />
      </mesh>
      <mesh position={[11.8, 2.85, -8.9]} rotation={[0, -0.45, 0]} scale={[1.9, 0.9, 0.04]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          ref={pinkRef}
          blending={AdditiveBlending}
          color="#ff3f8d"
          depthWrite={false}
          emissive="#ff3f8d"
          emissiveIntensity={1.7}
          opacity={0.22}
          transparent
        />
      </mesh>
    </>
  );
}

function RooftopDetails() {
  return (
    <>
      {[
        [-6, 5.2, -6.2],
        [2.1, 6.3, -6.1],
        [7.3, 6.6, 1.8],
        [-7.2, 5.35, 6.8]
      ].map(([x, y, z]) => (
        <group key={`${x}-${z}`} position={[x, y, z]}>
          <mesh scale={[0.08, 0.9, 0.08]}>
            <cylinderGeometry args={[1, 1, 1, 12]} />
            <meshStandardMaterial color="#263743" metalness={0.45} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.52, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.38, 0.38, 0.04]}>
            <torusGeometry args={[1, 0.08, 8, 32]} />
            <meshStandardMaterial color="#70f1ff" emissive="#70f1ff" emissiveIntensity={1.25} />
          </mesh>
        </group>
      ))}
    </>
  );
}

function DeliveryPadDetails() {
  const levelIndex = useGameStore((state) => state.levelIndex);
  const level = getLevelConfig(levelIndex);

  return (
    <>
      {[
        { position: level.pickup.position, color: "#70f1ff" },
        { position: level.delivery.position, color: "#ff3f8d" }
      ].map((pad) => (
        <group key={pad.color} position={[pad.position[0], 0.1, pad.position[2]]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.1, 0.035, 8, 48]} />
            <meshStandardMaterial color={pad.color} emissive={pad.color} emissiveIntensity={1.4} />
          </mesh>
          <mesh position={[0, 0.55, 0]} scale={[0.08, 1.1, 0.08]}>
            <cylinderGeometry args={[1, 1, 1, 10]} />
            <meshStandardMaterial color={pad.color} emissive={pad.color} emissiveIntensity={0.9} transparent opacity={0.38} />
          </mesh>
        </group>
      ))}
    </>
  );
}

export default function LivingCityObjects() {
  return (
    <>
      <DroneTraffic />
      <HologramBillboards />
      <RooftopDetails />
      <DeliveryPadDetails />
    </>
  );
}
