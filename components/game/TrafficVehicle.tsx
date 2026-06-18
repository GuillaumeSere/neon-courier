"use client";

import { CuboidCollider, RigidBody } from "@react-three/rapier";
import type { CityBox } from "@/lib/game/types";

type TrafficVehicleProps = {
  vehicle: CityBox;
};

export default function TrafficVehicle({ vehicle }: TrafficVehicleProps) {
  const [scaleX, scaleY, scaleZ] = vehicle.scale;
  const glowColor = vehicle.emissive ?? "#70f1ff";

  return (
    <RigidBody colliders={false} position={vehicle.position} rotation={vehicle.rotation} type="fixed">
      <CuboidCollider args={[0.62 * scaleX, 0.36 * scaleY, 1.03 * scaleZ]} />
      <group scale={vehicle.scale}>
        <mesh castShadow receiveShadow position={[0, -0.02, 0]}>
          <boxGeometry args={[1.2, 0.42, 1.9]} />
          <meshStandardMaterial
            color={vehicle.color}
            emissive={vehicle.emissive ?? "#000000"}
            emissiveIntensity={(vehicle.emissiveIntensity ?? 0) * 0.42}
            roughness={0.48}
            metalness={0.28}
          />
        </mesh>

        <mesh castShadow receiveShadow position={[0, 0.27, -0.12]}>
          <boxGeometry args={[0.72, 0.36, 0.82]} />
          <meshStandardMaterial color="#111a24" roughness={0.38} metalness={0.22} />
        </mesh>

        <mesh position={[-0.38, 0.49, -0.13]}>
          <boxGeometry args={[0.08, 0.04, 0.62]} />
          <meshStandardMaterial color={glowColor} emissive={glowColor} emissiveIntensity={1.6} />
        </mesh>

        <mesh position={[0.38, 0.49, -0.13]}>
          <boxGeometry args={[0.08, 0.04, 0.62]} />
          <meshStandardMaterial color={glowColor} emissive={glowColor} emissiveIntensity={1.6} />
        </mesh>

        <mesh position={[-0.32, 0.05, 0.98]}>
          <boxGeometry args={[0.22, 0.08, 0.06]} />
          <meshStandardMaterial color="#ff3f8d" emissive="#ff3f8d" emissiveIntensity={1.8} />
        </mesh>

        <mesh position={[0.32, 0.05, 0.98]}>
          <boxGeometry args={[0.22, 0.08, 0.06]} />
          <meshStandardMaterial color="#ff3f8d" emissive="#ff3f8d" emissiveIntensity={1.8} />
        </mesh>

        {[-0.52, 0.52].map((x) =>
          [-0.58, 0.58].map((z) => (
            <mesh castShadow key={`${x}-${z}`} position={[x, -0.22, z]}>
              <boxGeometry args={[0.16, 0.22, 0.34]} />
              <meshStandardMaterial color="#090d12" roughness={0.7} />
            </mesh>
          ))
        )}
      </group>
    </RigidBody>
  );
}
