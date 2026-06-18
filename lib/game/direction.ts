import { Vector3 } from "three";
import { DIRECTION_LABELS } from "./config";
import type { MissionPoint } from "./types";

export function distanceToZone(position: Vector3, zone: MissionPoint) {
  const dx = position.x - zone.position[0];
  const dz = position.z - zone.position[2];

  return Math.sqrt(dx * dx + dz * dz);
}

export function getDestinationDirection(position: Vector3, target: MissionPoint) {
  const dx = target.position[0] - position.x;
  const dz = target.position[2] - position.z;
  const angle = Math.atan2(dx, -dz);
  const index = Math.round(angle / (Math.PI / 4) + DIRECTION_LABELS.length) % DIRECTION_LABELS.length;

  return DIRECTION_LABELS[index];
}
