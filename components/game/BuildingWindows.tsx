"use client";

import { BUILDINGS } from "@/lib/game/config";
import type { Vec3 } from "@/lib/game/types";

type WindowPanel = {
  id: string;
  position: Vec3;
  rotation?: Vec3;
  scale: Vec3;
  color: string;
};

const WINDOW_COLORS = ["#70f1ff", "#ff3f8d", "#ffc857"];

function createWindowPanels(): WindowPanel[] {
  return BUILDINGS.flatMap((building, buildingIndex) => {
    const [width, height, depth] = building.scale;

    if (height < 3) {
      return [];
    }

    const floorCount = Math.min(8, Math.max(3, Math.floor(height)));
    const frontSlots = width > 3 ? 4 : width > 1.8 ? 3 : 2;
    const sideSlots = depth > 3 ? 4 : depth > 1.8 ? 3 : 2;
    const baseY = building.position[1] - height / 2;
    const panels: WindowPanel[] = [];

    for (let floor = 0; floor < floorCount; floor += 1) {
      const y = baseY + ((floor + 1) * height) / (floorCount + 1);
      const color = WINDOW_COLORS[(buildingIndex + floor) % WINDOW_COLORS.length];

      for (let slot = 0; slot < frontSlots; slot += 1) {
        const xOffset = ((slot + 1) / (frontSlots + 1) - 0.5) * width * 0.72;
        panels.push({
          id: `${building.id}-front-${floor}-${slot}`,
          position: [building.position[0] + xOffset, y, building.position[2] + depth / 2 + 0.022],
          scale: [Math.min(0.42, width / (frontSlots + 1)), 0.075, 0.035],
          color
        });
      }

      if (height > 4.2) {
        for (let slot = 0; slot < sideSlots; slot += 1) {
          const zOffset = ((slot + 1) / (sideSlots + 1) - 0.5) * depth * 0.72;
          panels.push({
            id: `${building.id}-side-${floor}-${slot}`,
            position: [building.position[0] + width / 2 + 0.022, y, building.position[2] + zOffset],
            rotation: [0, Math.PI / 2, 0],
            scale: [Math.min(0.42, depth / (sideSlots + 1)), 0.075, 0.035],
            color: WINDOW_COLORS[(buildingIndex + floor + 1) % WINDOW_COLORS.length]
          });
        }
      }
    }

    return panels;
  });
}

const WINDOW_PANELS = createWindowPanels();

export default function BuildingWindows() {
  return (
    <>
      {WINDOW_PANELS.map((panel) => (
        <mesh key={panel.id} position={panel.position} rotation={panel.rotation} scale={panel.scale}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial
            color={panel.color}
            emissive={panel.color}
            emissiveIntensity={1.05}
            roughness={0.34}
          />
        </mesh>
      ))}
    </>
  );
}
