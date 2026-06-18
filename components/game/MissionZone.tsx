import type { MissionPoint } from "@/lib/game/types";

type MissionZoneProps = {
  color: string;
  point: MissionPoint;
};

export default function MissionZone({ color, point }: MissionZoneProps) {
  return (
    <group position={point.position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[point.radius - 0.08, point.radius, 64]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.45} />
      </mesh>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[point.radius - 0.18, 64]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.22} transparent opacity={0.16} />
      </mesh>
    </group>
  );
}
