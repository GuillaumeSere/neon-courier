"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Points,
  PointsMaterial
} from "three";
import { MAP_HALF_SIZE } from "@/lib/game/config";

const DUST_COUNT = 220;

function pseudoRandom(index: number, salt: number) {
  const value = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;

  return value - Math.floor(value);
}

export default function CityAtmosphere() {
  const pointsRef = useRef<Points>(null);
  const materialRef = useRef<PointsMaterial>(null);

  const geometry = useMemo(() => {
    const positions = new Float32Array(DUST_COUNT * 3);
    const spread = MAP_HALF_SIZE * 1.85;

    for (let index = 0; index < DUST_COUNT; index += 1) {
      positions[index * 3] = (pseudoRandom(index, 1) - 0.5) * spread;
      positions[index * 3 + 1] = 0.25 + pseudoRandom(index, 2) * 7.5;
      positions[index * 3 + 2] = (pseudoRandom(index, 3) - 0.5) * spread;
    }

    const bufferGeometry = new BufferGeometry();
    bufferGeometry.setAttribute("position", new BufferAttribute(positions, 3));

    return bufferGeometry;
  }, []);

  useFrame(({ clock }, delta) => {
    const points = pointsRef.current;
    const material = materialRef.current;

    if (!points || !material) {
      return;
    }

    const positionAttribute = points.geometry.getAttribute("position") as BufferAttribute;
    const positions = positionAttribute.array;

    for (let index = 0; index < DUST_COUNT; index += 1) {
      const xIndex = index * 3;
      const zIndex = index * 3 + 2;
      positions[xIndex] += Math.sin(clock.elapsedTime * 0.35 + index) * delta * 0.08;
      positions[zIndex] += delta * 0.22;

      if (positions[zIndex] > MAP_HALF_SIZE) {
        positions[zIndex] = -MAP_HALF_SIZE;
      }
    }

    positionAttribute.needsUpdate = true;
    material.opacity = 0.18 + Math.sin(clock.elapsedTime * 0.9) * 0.05;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        ref={materialRef}
        color="#8df5ff"
        blending={AdditiveBlending}
        depthWrite={false}
        opacity={0.18}
        size={0.045}
        transparent
      />
    </points>
  );
}
