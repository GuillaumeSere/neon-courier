"use client";

import { useFrame } from "@react-three/fiber";
import type { RefObject } from "react";
import { useMemo, useRef } from "react";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Points,
  PointsMaterial
} from "three";

type SpeedTrailProps = {
  throttleRef: RefObject<number>;
};

const PARTICLE_COUNT = 72;

function pseudoRandom(index: number, salt: number) {
  const value = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;

  return value - Math.floor(value);
}

export default function SpeedTrail({ throttleRef }: SpeedTrailProps) {
  const pointsRef = useRef<Points>(null);
  const materialRef = useRef<PointsMaterial>(null);

  const geometry = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3);

    for (let index = 0; index < PARTICLE_COUNT; index += 1) {
      positions[index * 3] = (pseudoRandom(index, 1) - 0.5) * 1.2;
      positions[index * 3 + 1] = -0.16 + pseudoRandom(index, 2) * 0.16;
      positions[index * 3 + 2] = 0.6 + pseudoRandom(index, 3) * 4.8;
    }

    const bufferGeometry = new BufferGeometry();
    bufferGeometry.setAttribute("position", new BufferAttribute(positions, 3));

    return bufferGeometry;
  }, []);

  useFrame((_, delta) => {
    const points = pointsRef.current;
    const material = materialRef.current;

    if (!points || !material) {
      return;
    }

    const throttle = Math.max(0, throttleRef.current);
    const positionAttribute = points.geometry.getAttribute("position") as BufferAttribute;
    const positions = positionAttribute.array;

    for (let index = 0; index < PARTICLE_COUNT; index += 1) {
      const zIndex = index * 3 + 2;
      positions[zIndex] += (2.8 + throttle * 10) * delta;

      if (positions[zIndex] > 5.4) {
        positions[index * 3] = (pseudoRandom(index, positions[zIndex]) - 0.5) * 1.25;
        positions[index * 3 + 1] = -0.18 + pseudoRandom(index, positions[zIndex] + 2) * 0.18;
        positions[zIndex] = 0.65 + pseudoRandom(index, positions[zIndex] + 4) * 0.45;
      }
    }

    positionAttribute.needsUpdate = true;
    material.opacity = 0.08 + throttle * 0.42;
    material.size = 0.035 + throttle * 0.045;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        ref={materialRef}
        color="#70f1ff"
        blending={AdditiveBlending}
        depthWrite={false}
        opacity={0.18}
        size={0.04}
        transparent
      />
    </points>
  );
}
