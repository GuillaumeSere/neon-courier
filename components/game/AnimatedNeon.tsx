"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { MeshStandardMaterial } from "three";
import type { CityBox } from "@/lib/game/types";

type AnimatedNeonProps = {
  item: CityBox;
};

function getStablePhase(id: string) {
  return Array.from(id).reduce((total, character) => total + character.charCodeAt(0), 0) * 0.37;
}

export default function AnimatedNeon({ item }: AnimatedNeonProps) {
  const materialRef = useRef<MeshStandardMaterial>(null);
  const phaseRef = useRef(getStablePhase(item.id));

  useFrame(({ clock }) => {
    const material = materialRef.current;

    if (!material) {
      return;
    }

    material.emissiveIntensity =
      (item.emissiveIntensity ?? 1) + Math.sin(clock.elapsedTime * 2.8 + phaseRef.current) * 0.35;
  });

  return (
    <mesh position={item.position} scale={item.scale}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial
        ref={materialRef}
        color={item.color}
        emissive={item.emissive ?? item.color}
        emissiveIntensity={item.emissiveIntensity ?? 1}
      />
    </mesh>
  );
}
