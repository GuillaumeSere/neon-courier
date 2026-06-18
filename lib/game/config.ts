import type { Boundary, CityBox, LevelConfig, MissionPoint, Road, Vec3 } from "./types";

export const MAP_SIZE = 70;
export const MAP_HALF_SIZE = MAP_SIZE / 2;
export const DELIVERY_TIME = 70;
export const BEST_SCORE_KEY = "neon-courier-best-score";
export const MAX_SPEED = 15;
export const ACCELERATION = 25;
export const BRAKE_ACCELERATION = 28;
export const TURN_SPEED = 2.05;
export const HOVERCRAFT_START: Vec3 = [0, 0.55, 12];

export const PICKUP_ZONE: MissionPoint = {
  position: [-12.5, 0.04, 11.2],
  radius: 1.75
};

export const DELIVERY_ZONE: MissionPoint = {
  position: [12.4, 0.04, -12.1],
  radius: 1.85
};

type RouteMarkerSeed = {
  position: Vec3;
  rotation: Vec3;
  color: string;
};

function makeRouteMarkers(levelId: number, markers: RouteMarkerSeed[]): CityBox[] {
  return markers.map((marker, index) => ({
    id: `level-${levelId}-${index + 1}`,
    position: marker.position,
    rotation: marker.rotation,
    scale: [1, 0.035, 0.2],
    color: marker.color,
    emissive: marker.color,
    emissiveIntensity: 1.6 + index * 0.05
  }));
}

function widenVec3([x, y, z]: Vec3, factor: number): Vec3 {
  return [x * factor, y, z * factor];
}

function makeLevelHazards(levelId: number, routeMarkers: CityBox[]): CityBox[] {
  const hazardCount = Math.min(routeMarkers.length * 2, Math.max(0, Math.ceil((levelId - 1) * 0.8)));

  return Array.from({ length: hazardCount }, (_, index) => {
    const marker = routeMarkers[index % routeMarkers.length];
    const yaw = marker.rotation?.[1] ?? 0;
    const laneOffset = index % 2 === 0 ? 2.05 : -2.05;
    const forwardOffset = Math.floor(index / routeMarkers.length) * 1.65;
    const difficultyScale = 1 + levelId * 0.045;

    return {
      id: `level-${levelId}-hazard-${index + 1}`,
      position: [
        marker.position[0] + Math.cos(yaw) * laneOffset + Math.sin(yaw) * forwardOffset,
        0.44,
        marker.position[2] - Math.sin(yaw) * laneOffset + Math.cos(yaw) * forwardOffset
      ],
      rotation: [0, yaw + Math.PI / 2, 0],
      scale: [0.58 * difficultyScale, 0.88, 1.45 + levelId * 0.055],
      color: levelId < 8 ? "#2d3645" : "#3a263a",
      emissive: levelId < 8 ? "#70f1ff" : "#ff3f8d",
      emissiveIntensity: levelId < 6 ? 0.08 : 0.16
    };
  });
}

function widenLevel(level: LevelConfig): LevelConfig {
  const factor = 2;
  const routeMarkers: CityBox[] = level.routeMarkers.map((marker) => ({
    ...marker,
    position: widenVec3(marker.position, factor),
    scale: [1.35, marker.scale[1], 0.24] satisfies Vec3
  }));

  return {
    ...level,
    start: widenVec3(level.start, factor),
    pickup: {
      position: widenVec3(level.pickup.position, factor),
      radius: level.pickup.radius * 1.2
    },
    delivery: {
      position: widenVec3(level.delivery.position, factor),
      radius: level.delivery.radius * 1.2
    },
    deliveryTime: Math.round(level.deliveryTime * 1.8),
    hazards: makeLevelHazards(level.id, routeMarkers),
    routeMarkers
  };
}

const RAW_LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: "Boucle sud",
    start: [0, 0.55, 12],
    pickup: PICKUP_ZONE,
    delivery: DELIVERY_ZONE,
    deliveryTime: 70,
    initialDirection: "ouest",
    routeMarkers: [
      { id: "level-1-a", position: [-10.4, 0.13, 9.9], rotation: [0, -Math.PI / 18, 0], scale: [1, 0.035, 0.2], color: "#70f1ff", emissive: "#70f1ff", emissiveIntensity: 1.75 },
      { id: "level-1-b", position: [-4.4, 0.13, 5.4], rotation: [0, -Math.PI / 6, 0], scale: [1, 0.035, 0.2], color: "#70f1ff", emissive: "#70f1ff", emissiveIntensity: 1.55 },
      { id: "level-1-c", position: [4.8, 0.13, -5.8], rotation: [0, -Math.PI / 6, 0], scale: [1, 0.035, 0.2], color: "#ff3f8d", emissive: "#ff3f8d", emissiveIntensity: 1.65 },
      { id: "level-1-d", position: [9.6, 0.13, -10.5], rotation: [0, -Math.PI / 9, 0], scale: [1, 0.035, 0.2], color: "#ff3f8d", emissive: "#ff3f8d", emissiveIntensity: 1.75 }
    ]
  },
  {
    id: 2,
    name: "Traversée nord",
    start: [-12, 0.55, -10.5],
    pickup: {
      position: [-12.8, 0.04, -11.4],
      radius: 1.65
    },
    delivery: {
      position: [12.8, 0.04, 9.7],
      radius: 1.75
    },
    deliveryTime: 62,
    initialDirection: "est",
    routeMarkers: [
      { id: "level-2-a", position: [-9.5, 0.13, -9.6], rotation: [0, Math.PI / 5, 0], scale: [1, 0.035, 0.2], color: "#70f1ff", emissive: "#70f1ff", emissiveIntensity: 1.65 },
      { id: "level-2-b", position: [-1.2, 0.13, -5.5], rotation: [0, Math.PI / 4, 0], scale: [1, 0.035, 0.2], color: "#ffc857", emissive: "#ffc857", emissiveIntensity: 1.55 },
      { id: "level-2-c", position: [6.5, 0.13, 2.1], rotation: [0, Math.PI / 4, 0], scale: [1, 0.035, 0.2], color: "#ff3f8d", emissive: "#ff3f8d", emissiveIntensity: 1.65 },
      { id: "level-2-d", position: [11.3, 0.13, 8.2], rotation: [0, Math.PI / 8, 0], scale: [1, 0.035, 0.2], color: "#ff3f8d", emissive: "#ff3f8d", emissiveIntensity: 1.75 }
    ]
  },
  {
    id: 3,
    name: "Circuit central",
    start: [12.5, 0.55, 12.3],
    pickup: {
      position: [13.1, 0.04, 12.1],
      radius: 1.6
    },
    delivery: {
      position: [-13.2, 0.04, -12.4],
      radius: 1.7
    },
    deliveryTime: 56,
    initialDirection: "ouest",
    routeMarkers: [
      { id: "level-3-a", position: [10.5, 0.13, 9.4], rotation: [0, -Math.PI / 4, 0], scale: [1, 0.035, 0.2], color: "#70f1ff", emissive: "#70f1ff", emissiveIntensity: 1.65 },
      { id: "level-3-b", position: [2.8, 0.13, 2.6], rotation: [0, -Math.PI / 4, 0], scale: [1, 0.035, 0.2], color: "#ffc857", emissive: "#ffc857", emissiveIntensity: 1.55 },
      { id: "level-3-c", position: [-5.7, 0.13, -5.2], rotation: [0, -Math.PI / 4, 0], scale: [1, 0.035, 0.2], color: "#ff3f8d", emissive: "#ff3f8d", emissiveIntensity: 1.65 },
      { id: "level-3-d", position: [-11.7, 0.13, -10.9], rotation: [0, -Math.PI / 4, 0], scale: [1, 0.035, 0.2], color: "#ff3f8d", emissive: "#ff3f8d", emissiveIntensity: 1.75 }
    ]
  },
  {
    id: 4,
    name: "Quais est",
    start: [-14, 0.55, 2],
    pickup: { position: [-14.2, 0.04, 2.8], radius: 1.55 },
    delivery: { position: [14.1, 0.04, -2.7], radius: 1.65 },
    deliveryTime: 54,
    initialDirection: "est",
    routeMarkers: makeRouteMarkers(4, [
      { position: [-9.8, 0.13, 2.4], rotation: [0, Math.PI / 2, 0], color: "#70f1ff" },
      { position: [-2.8, 0.13, 1.2], rotation: [0, Math.PI / 2.4, 0], color: "#ffc857" },
      { position: [5.6, 0.13, -1.4], rotation: [0, Math.PI / 2.4, 0], color: "#ff3f8d" },
      { position: [11.3, 0.13, -2.3], rotation: [0, Math.PI / 2, 0], color: "#ff3f8d" }
    ])
  },
  {
    id: 5,
    name: "Spirale ouest",
    start: [14, 0.55, 1.5],
    pickup: { position: [13.6, 0.04, 1.2], radius: 1.55 },
    delivery: { position: [-12.9, 0.04, 12.6], radius: 1.65 },
    deliveryTime: 52,
    initialDirection: "ouest",
    routeMarkers: makeRouteMarkers(5, [
      { position: [9.8, 0.13, 0.6], rotation: [0, -Math.PI / 2, 0], color: "#70f1ff" },
      { position: [3.2, 0.13, 4.6], rotation: [0, -Math.PI / 3, 0], color: "#ffc857" },
      { position: [-4.2, 0.13, 9.2], rotation: [0, -Math.PI / 3, 0], color: "#ff3f8d" },
      { position: [-10.5, 0.13, 12.2], rotation: [0, -Math.PI / 2.2, 0], color: "#ff3f8d" }
    ])
  },
  {
    id: 6,
    name: "Avenue centrale",
    start: [0, 0.55, -14],
    pickup: { position: [0.5, 0.04, -13.6], radius: 1.55 },
    delivery: { position: [0, 0.04, 13.4], radius: 1.65 },
    deliveryTime: 50,
    initialDirection: "sud",
    routeMarkers: makeRouteMarkers(6, [
      { position: [0.2, 0.13, -9.8], rotation: [0, 0, 0], color: "#70f1ff" },
      { position: [-1.8, 0.13, -2.5], rotation: [0, -Math.PI / 9, 0], color: "#ffc857" },
      { position: [1.7, 0.13, 5.2], rotation: [0, Math.PI / 9, 0], color: "#ff3f8d" },
      { position: [0.2, 0.13, 11.2], rotation: [0, 0, 0], color: "#ff3f8d" }
    ])
  },
  {
    id: 7,
    name: "Arc nord",
    start: [-13, 0.55, 13],
    pickup: { position: [-13.4, 0.04, 13.1], radius: 1.5 },
    delivery: { position: [13.1, 0.04, 13.2], radius: 1.6 },
    deliveryTime: 48,
    initialDirection: "est",
    routeMarkers: makeRouteMarkers(7, [
      { position: [-9.4, 0.13, 11.6], rotation: [0, Math.PI / 2.2, 0], color: "#70f1ff" },
      { position: [-2, 0.13, 14], rotation: [0, Math.PI / 2, 0], color: "#ffc857" },
      { position: [5.6, 0.13, 14], rotation: [0, Math.PI / 2, 0], color: "#ff3f8d" },
      { position: [10.8, 0.13, 12.7], rotation: [0, Math.PI / 2.4, 0], color: "#ff3f8d" }
    ])
  },
  {
    id: 8,
    name: "Descente rapide",
    start: [13, 0.55, -13],
    pickup: { position: [13.3, 0.04, -13.2], radius: 1.5 },
    delivery: { position: [-3.2, 0.04, 13.5], radius: 1.65 },
    deliveryTime: 46,
    initialDirection: "sud-ouest",
    routeMarkers: makeRouteMarkers(8, [
      { position: [10, 0.13, -9.3], rotation: [0, -Math.PI / 5, 0], color: "#70f1ff" },
      { position: [6, 0.13, -2], rotation: [0, -Math.PI / 6, 0], color: "#ffc857" },
      { position: [1.2, 0.13, 5.2], rotation: [0, -Math.PI / 6, 0], color: "#ff3f8d" },
      { position: [-2.4, 0.13, 11.2], rotation: [0, -Math.PI / 8, 0], color: "#ff3f8d" }
    ])
  },
  {
    id: 9,
    name: "Retour diagonal",
    start: [-13.5, 0.55, -13],
    pickup: { position: [-13.6, 0.04, -13.2], radius: 1.5 },
    delivery: { position: [13.4, 0.04, 13.4], radius: 1.6 },
    deliveryTime: 44,
    initialDirection: "sud-est",
    routeMarkers: makeRouteMarkers(9, [
      { position: [-9.8, 0.13, -9.4], rotation: [0, Math.PI / 4, 0], color: "#70f1ff" },
      { position: [-3.2, 0.13, -3.2], rotation: [0, Math.PI / 4, 0], color: "#ffc857" },
      { position: [4.2, 0.13, 4.4], rotation: [0, Math.PI / 4, 0], color: "#ff3f8d" },
      { position: [10.8, 0.13, 10.9], rotation: [0, Math.PI / 4, 0], color: "#ff3f8d" }
    ])
  },
  {
    id: 10,
    name: "Anneau exterieur",
    start: [0, 0.55, 15],
    pickup: { position: [0, 0.04, 14.2], radius: 1.5 },
    delivery: { position: [0, 0.04, -14.2], radius: 1.6 },
    deliveryTime: 42,
    initialDirection: "ouest",
    routeMarkers: makeRouteMarkers(10, [
      { position: [-7.6, 0.13, 13.8], rotation: [0, -Math.PI / 2.4, 0], color: "#70f1ff" },
      { position: [-14, 0.13, 5.6], rotation: [0, -Math.PI / 12, 0], color: "#ffc857" },
      { position: [-9.4, 0.13, -9.6], rotation: [0, Math.PI / 3.4, 0], color: "#ff3f8d" },
      { position: [-1.6, 0.13, -13.8], rotation: [0, Math.PI / 2.3, 0], color: "#ff3f8d" }
    ])
  },
  {
    id: 11,
    name: "Chicane rose",
    start: [14, 0.55, 7],
    pickup: { position: [13.8, 0.04, 6.8], radius: 1.45 },
    delivery: { position: [-12.5, 0.04, -5.8], radius: 1.55 },
    deliveryTime: 40,
    initialDirection: "ouest",
    routeMarkers: makeRouteMarkers(11, [
      { position: [9.7, 0.13, 5.7], rotation: [0, -Math.PI / 2.6, 0], color: "#70f1ff" },
      { position: [3.6, 0.13, 1.5], rotation: [0, -Math.PI / 3.4, 0], color: "#ffc857" },
      { position: [-4.4, 0.13, -2.2], rotation: [0, -Math.PI / 3.2, 0], color: "#ff3f8d" },
      { position: [-10.2, 0.13, -5.2], rotation: [0, -Math.PI / 2.7, 0], color: "#ff3f8d" }
    ])
  },
  {
    id: 12,
    name: "Sprint des docks",
    start: [-14, 0.55, -4],
    pickup: { position: [-14.1, 0.04, -4.2], radius: 1.45 },
    delivery: { position: [6.8, 0.04, 14.1], radius: 1.55 },
    deliveryTime: 38,
    initialDirection: "sud-est",
    routeMarkers: makeRouteMarkers(12, [
      { position: [-10.4, 0.13, -1.6], rotation: [0, Math.PI / 3.2, 0], color: "#70f1ff" },
      { position: [-4.8, 0.13, 3.6], rotation: [0, Math.PI / 4, 0], color: "#ffc857" },
      { position: [1.8, 0.13, 9.3], rotation: [0, Math.PI / 4, 0], color: "#ff3f8d" },
      { position: [5.7, 0.13, 13], rotation: [0, Math.PI / 5, 0], color: "#ff3f8d" }
    ])
  },
  {
    id: 13,
    name: "Couloir neon",
    start: [7, 0.55, -14],
    pickup: { position: [7.2, 0.04, -13.9], radius: 1.4 },
    delivery: { position: [-14.1, 0.04, 5.8], radius: 1.5 },
    deliveryTime: 36,
    initialDirection: "sud-ouest",
    routeMarkers: makeRouteMarkers(13, [
      { position: [4.8, 0.13, -10.8], rotation: [0, -Math.PI / 5, 0], color: "#70f1ff" },
      { position: [0, 0.13, -5.2], rotation: [0, -Math.PI / 4, 0], color: "#ffc857" },
      { position: [-6.4, 0.13, 0.8], rotation: [0, -Math.PI / 4, 0], color: "#ff3f8d" },
      { position: [-12.3, 0.13, 5], rotation: [0, -Math.PI / 3, 0], color: "#ff3f8d" }
    ])
  },
  {
    id: 14,
    name: "Derniere navette",
    start: [-8, 0.55, 14],
    pickup: { position: [-8.3, 0.04, 13.8], radius: 1.4 },
    delivery: { position: [14.2, 0.04, -6.8], radius: 1.5 },
    deliveryTime: 34,
    initialDirection: "nord-est",
    routeMarkers: makeRouteMarkers(14, [
      { position: [-5.2, 0.13, 10.8], rotation: [0, Math.PI / 4, 0], color: "#70f1ff" },
      { position: [0.8, 0.13, 5], rotation: [0, Math.PI / 4, 0], color: "#ffc857" },
      { position: [7.6, 0.13, -1.8], rotation: [0, Math.PI / 4, 0], color: "#ff3f8d" },
      { position: [12.7, 0.13, -5.8], rotation: [0, Math.PI / 3, 0], color: "#ff3f8d" }
    ])
  },
  {
    id: 15,
    name: "Finale skyline",
    start: [14, 0.55, 14],
    pickup: { position: [14, 0.04, 14], radius: 1.35 },
    delivery: { position: [-14, 0.04, -14], radius: 1.45 },
    deliveryTime: 32,
    initialDirection: "nord-ouest",
    routeMarkers: makeRouteMarkers(15, [
      { position: [10.8, 0.13, 10.6], rotation: [0, -Math.PI / 4, 0], color: "#70f1ff" },
      { position: [3.5, 0.13, 3.5], rotation: [0, -Math.PI / 4, 0], color: "#ffc857" },
      { position: [-4.2, 0.13, -4.3], rotation: [0, -Math.PI / 4, 0], color: "#ff3f8d" },
      { position: [-11.5, 0.13, -11.4], rotation: [0, -Math.PI / 4, 0], color: "#ff3f8d" }
    ])
  }
];

export const LEVELS: LevelConfig[] = RAW_LEVELS.map(widenLevel);

export function getLevelConfig(levelIndex: number) {
  return LEVELS[levelIndex] ?? LEVELS[0];
}

export const DIRECTION_LABELS = [
  "nord",
  "nord-est",
  "est",
  "sud-est",
  "sud",
  "sud-ouest",
  "ouest",
  "nord-ouest"
] as const;

export const BUILDINGS: CityBox[] = [
  { id: "north-tower", position: [-6, 2.4, -6.2], scale: [1.5, 4.8, 1.5], color: "#132331" },
  { id: "signal-block", position: [-2.3, 1.7, -5.4], scale: [2.1, 3.4, 1.2], color: "#192d3a" },
  { id: "market-stack", position: [2.1, 3, -6.1], scale: [1.4, 6, 1.6], color: "#0f2530" },
  { id: "east-hub", position: [6.2, 1.9, -2.7], scale: [2, 3.8, 2], color: "#1b2734" },
  { id: "low-dock", position: [-5.4, 0.9, 0.4], scale: [2.5, 1.8, 2], color: "#18202c" },
  { id: "courier-gate", position: [1.5, 1.2, 1.5], scale: [1.6, 2.4, 1.6], color: "#102936" },
  { id: "south-array", position: [5.2, 1.3, 4.3], scale: [2.7, 2.6, 1.3], color: "#161d29" },
  { id: "clinic-spire", position: [-1.9, 2.4, 4.4], scale: [1.2, 4.8, 1.2], color: "#122832" },
  { id: "skyline-vault", position: [7, 2.8, 5.8], scale: [1.1, 5.6, 2], color: "#121923" },
  { id: "west-terminal", position: [-7.1, 1.5, -2.8], scale: [1.4, 3, 2.6], color: "#151f2c" },
  { id: "northwest-slab", position: [-7.4, 2.1, -7.4], scale: [1.6, 4.2, 1.4], color: "#0f1b27" },
  { id: "northeast-hotel", position: [5.4, 2.7, -7.5], scale: [2.3, 5.4, 1.1], color: "#142230" },
  { id: "southwest-stack", position: [-7.2, 2.6, 6.8], scale: [1.5, 5.2, 1.8], color: "#151a26" },
  { id: "south-lab", position: [-1.1, 1.4, 7.2], scale: [2.2, 2.8, 1.2], color: "#172734" },
  { id: "east-arcology", position: [7.3, 3.2, 1.8], scale: [1.2, 6.4, 2.1], color: "#101f2b" },
  { id: "delivery-plaza", position: [7.2, 1, -6.2], scale: [1.2, 2, 1.4], color: "#1b1724" },
  { id: "pickup-depot", position: [-14.5, 1.2, 10.5], scale: [1.6, 2.4, 2.8], color: "#102633" },
  { id: "southwest-warehouse", position: [-13.2, 1.3, 14.7], scale: [3.4, 2.6, 1.3], color: "#17202b" },
  { id: "west-megaboard", position: [-15.2, 2.5, 2.8], scale: [1.1, 5, 2.2], color: "#101923" },
  { id: "north-market", position: [-4.6, 1.5, -13.8], scale: [3.6, 3, 1.4], color: "#151f2b" },
  { id: "north-courtyard", position: [2.6, 1.1, -14.8], scale: [2.5, 2.2, 1.4], color: "#172431" },
  { id: "delivery-tower", position: [14.7, 2.7, -12.8], scale: [1.6, 5.4, 2.2], color: "#211727" },
  { id: "east-parking", position: [14.4, 1, -4.5], scale: [1.5, 2, 3.4], color: "#14202d" },
  { id: "north-east-slab", position: [12.4, 2.3, 8.4], scale: [2, 4.6, 1.5], color: "#111d28" },
  { id: "south-transit-hall", position: [5.2, 1.4, 14.5], scale: [4.2, 2.8, 1.3], color: "#151b27" },
  { id: "far-west-stack", position: [-28, 3.1, -18], scale: [2.4, 6.2, 2.2], color: "#101a26" },
  { id: "far-west-depot", position: [-30, 1.5, 18], scale: [3.8, 3, 2.2], color: "#17212d" },
  { id: "far-east-spire", position: [28, 4.2, 16], scale: [2, 8.4, 2], color: "#111e2a" },
  { id: "far-east-terminal", position: [29, 1.8, -17], scale: [3.4, 3.6, 2.4], color: "#1a1f2b" },
  { id: "north-megaframe", position: [-16, 3.3, -28], scale: [4, 6.6, 2], color: "#121b27" },
  { id: "north-service-hub", position: [14, 1.8, -29], scale: [5, 3.6, 2.2], color: "#151f2c" },
  { id: "south-finance-tower", position: [-15, 4, 28], scale: [2, 8, 2.2], color: "#101d29" },
  { id: "south-station", position: [18, 1.6, 29], scale: [5.4, 3.2, 2], color: "#151b26" },
  { id: "west-night-market", position: [-31, 1.4, -4], scale: [2.2, 2.8, 4.8], color: "#141f2b" },
  { id: "west-habitat-column", position: [-31.5, 4.2, 8.5], scale: [1.8, 8.4, 2.2], color: "#101b27" },
  { id: "east-administration", position: [31.2, 3, 4.5], scale: [2.4, 6, 4], color: "#111c28" },
  { id: "east-cargo-hotel", position: [31.4, 2.2, -8.2], scale: [2, 4.4, 3], color: "#17202c" },
  { id: "north-stack-housing", position: [-4, 4.6, -31.2], scale: [3.4, 9.2, 1.8], color: "#0f1b26" },
  { id: "north-clinic-block", position: [6.8, 2.6, -31.4], scale: [3, 5.2, 1.7], color: "#162532" },
  { id: "south-media-tower", position: [0, 4.8, 31], scale: [2.3, 9.6, 2], color: "#111a25" },
  { id: "south-courier-barracks", position: [-6.8, 1.9, 31.2], scale: [4, 3.8, 1.8], color: "#172330" },
  { id: "central-microtower-a", position: [-11.4, 2.7, -10.8], scale: [1.2, 5.4, 1.3], color: "#13212d" },
  { id: "central-microtower-b", position: [10.8, 2.5, 10.6], scale: [1.4, 5, 1.2], color: "#171d29" }
];

export const OBSTACLES: CityBox[] = [
  { id: "cargo-1", position: [-2.9, 0.35, 1.7], scale: [1.4, 0.7, 0.9], color: "#27303b" },
  { id: "cargo-2", position: [3.1, 0.45, -1.6], scale: [0.9, 0.9, 1.5], color: "#2b2532" },
  { id: "barrier-1", position: [0, 0.3, -2.7], scale: [2.4, 0.6, 0.35], color: "#303846" },
  { id: "barrier-2", position: [4.2, 0.3, 1.7], scale: [0.35, 0.6, 2.2], color: "#303846" },
  { id: "generator", position: [-1.2, 0.55, -6.9], scale: [1.6, 1.1, 0.8], color: "#242b38" },
  { id: "data-kiosk", position: [6.8, 0.65, 0.8], scale: [0.8, 1.3, 0.8], color: "#222a36" },
  { id: "turn-crate-a", position: [-4.5, 0.34, -2.3], scale: [1.2, 0.68, 0.9], color: "#2b3440" },
  { id: "turn-crate-b", position: [-3.8, 0.34, -3.3], scale: [0.8, 0.68, 1.1], color: "#29303c" },
  { id: "median-pillar-a", position: [1.6, 0.62, -2.1], scale: [0.55, 1.24, 0.55], color: "#252f3c" },
  { id: "median-pillar-b", position: [2.9, 0.62, -3.4], scale: [0.55, 1.24, 0.55], color: "#252f3c" },
  { id: "delivery-bollard-a", position: [4.6, 0.42, -5.4], scale: [0.42, 0.84, 0.42], color: "#342233" },
  { id: "delivery-bollard-b", position: [6.7, 0.42, -4.4], scale: [0.42, 0.84, 0.42], color: "#342233" },
  { id: "wide-route-crate-a", position: [-9.2, 0.34, 7.4], scale: [1.4, 0.68, 1], color: "#293443" },
  { id: "wide-route-crate-b", position: [-7.3, 0.34, 5.6], scale: [0.9, 0.68, 1.5], color: "#303747" },
  { id: "central-divider-a", position: [-1.2, 0.42, 6.8], scale: [2.2, 0.84, 0.36], color: "#2a3442" },
  { id: "central-divider-b", position: [2.2, 0.42, 3.2], scale: [2.2, 0.84, 0.36], color: "#2a3442" },
  { id: "north-chicane-a", position: [5.8, 0.38, -7.2], scale: [1.8, 0.76, 0.46], color: "#332a3b" },
  { id: "north-chicane-b", position: [8.2, 0.38, -9.4], scale: [0.5, 0.76, 1.7], color: "#332a3b" },
  { id: "delivery-gate-left", position: [10.7, 0.55, -11.1], scale: [0.42, 1.1, 1.5], color: "#392238" },
  { id: "delivery-gate-right", position: [13.7, 0.55, -13.1], scale: [0.42, 1.1, 1.5], color: "#392238" },
  { id: "outer-crate-west-a", position: [-24.2, 0.42, -11.4], scale: [1.4, 0.84, 1.8], color: "#2d3440" },
  { id: "outer-crate-west-b", position: [-21.4, 0.42, 13.6], scale: [1.8, 0.84, 1.1], color: "#303846" },
  { id: "outer-crate-east-a", position: [21.6, 0.42, -13.8], scale: [1.2, 0.84, 1.9], color: "#342a3b" },
  { id: "outer-crate-east-b", position: [24.4, 0.42, 10.8], scale: [1.7, 0.84, 1.2], color: "#283342" },
  { id: "north-divider-a", position: [-9.6, 0.36, -24.9], scale: [2, 0.72, 0.42], color: "#303846" },
  { id: "north-divider-b", position: [9.6, 0.36, -24.9], scale: [2, 0.72, 0.42], color: "#303846" },
  { id: "south-divider-a", position: [-10.6, 0.36, 24.9], scale: [2, 0.72, 0.42], color: "#303846" },
  { id: "south-divider-b", position: [10.6, 0.36, 24.9], scale: [2, 0.72, 0.42], color: "#303846" },
  { id: "west-sensor-post", position: [-25.2, 0.72, -2.6], scale: [0.42, 1.44, 0.42], color: "#22303c", emissive: "#70f1ff", emissiveIntensity: 0.22 },
  { id: "east-sensor-post", position: [25.2, 0.72, 2.6], scale: [0.42, 1.44, 0.42], color: "#2f2235", emissive: "#ff3f8d", emissiveIntensity: 0.22 }
];

export const TRAFFIC_VEHICLES: CityBox[] = [
  { id: "traffic-car-west-1", position: [-18.8, 0.42, 19.6], rotation: [0, Math.PI / 2.4, 0], scale: [1, 1, 1.12], color: "#1b3340", emissive: "#70f1ff", emissiveIntensity: 0.75 },
  { id: "traffic-car-west-2", position: [-24.6, 0.42, 2.6], rotation: [0, Math.PI / 2, 0], scale: [1.08, 1, 1.08], color: "#2a2038", emissive: "#ff3f8d", emissiveIntensity: 0.8 },
  { id: "traffic-car-north-1", position: [-6.2, 0.42, -25.1], rotation: [0, 0, 0], scale: [0.96, 1, 1.18], color: "#21313b", emissive: "#ffc857", emissiveIntensity: 0.7 },
  { id: "traffic-car-north-2", position: [13.8, 0.42, -23.6], rotation: [0, -Math.PI / 10, 0], scale: [1.05, 1, 1.08], color: "#172c38", emissive: "#70f1ff", emissiveIntensity: 0.75 },
  { id: "traffic-car-east-1", position: [24.4, 0.42, -8.6], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1.16], color: "#312338", emissive: "#ff3f8d", emissiveIntensity: 0.75 },
  { id: "traffic-car-east-2", position: [21.5, 0.42, 15.8], rotation: [0, Math.PI / 2.7, 0], scale: [1.14, 1, 1.05], color: "#1e3340", emissive: "#70f1ff", emissiveIntensity: 0.72 },
  { id: "traffic-car-south-1", position: [-3.8, 0.42, 24.5], rotation: [0, Math.PI, 0], scale: [1, 1, 1.14], color: "#2f2634", emissive: "#ffc857", emissiveIntensity: 0.72 },
  { id: "traffic-car-south-2", position: [15.2, 0.42, 22.8], rotation: [0, Math.PI * 0.92, 0], scale: [1.12, 1, 1.08], color: "#19313c", emissive: "#70f1ff", emissiveIntensity: 0.74 },
  { id: "traffic-van-center-1", position: [-8.7, 0.5, 2.8], rotation: [0, Math.PI / 2.9, 0], scale: [1.18, 1.18, 1.38], color: "#26313e", emissive: "#70f1ff", emissiveIntensity: 0.55 },
  { id: "traffic-van-center-2", position: [8.6, 0.5, -3.6], rotation: [0, Math.PI / 2.8, 0], scale: [1.2, 1.18, 1.32], color: "#332837", emissive: "#ff3f8d", emissiveIntensity: 0.55 }
];

export const ROADS: Road[] = [
  { id: "main-north", position: [0, 0.025, 0], scale: [4.2, 0.02, 66] },
  { id: "main-east", position: [0, 0.03, 0], scale: [66, 0.02, 4.2] },
  {
    id: "diagonal-link",
    position: [0, 0.035, 0],
    rotation: [0, Math.PI / 4, 0],
    scale: [56, 0.02, 1.55]
  },
  {
    id: "pickup-loop",
    position: [-20.8, 0.04, 21.2],
    rotation: [0, -Math.PI / 18, 0],
    scale: [16.8, 0.02, 1.7]
  },
  {
    id: "delivery-loop",
    position: [20.4, 0.045, -21.4],
    rotation: [0, -Math.PI / 9, 0],
    scale: [17.6, 0.02, 1.7]
  },
  {
    id: "west-ring",
    position: [-22.8, 0.038, 4.4],
    rotation: [0, Math.PI / 2.8, 0],
    scale: [24, 0.02, 1.55]
  },
  {
    id: "east-ring",
    position: [22.4, 0.038, -4.4],
    rotation: [0, Math.PI / 2.8, 0],
    scale: [24, 0.02, 1.55]
  },
  {
    id: "outer-north",
    position: [0, 0.04, -25],
    scale: [50, 0.02, 2.4]
  },
  {
    id: "outer-south",
    position: [0, 0.04, 25],
    scale: [50, 0.02, 2.4]
  },
  {
    id: "outer-west",
    position: [-25, 0.04, 0],
    rotation: [0, Math.PI / 2, 0],
    scale: [50, 0.02, 2.4]
  },
  {
    id: "outer-east",
    position: [25, 0.04, 0],
    rotation: [0, Math.PI / 2, 0],
    scale: [50, 0.02, 2.4]
  }
];

export const ROAD_MARKINGS: CityBox[] = [
  { id: "lane-a", position: [0, 0.07, -4], scale: [0.08, 0.02, 1.4], color: "#70f1ff", emissive: "#70f1ff", emissiveIntensity: 1.2 },
  { id: "lane-b", position: [0, 0.07, 0], scale: [0.08, 0.02, 1.4], color: "#70f1ff", emissive: "#70f1ff", emissiveIntensity: 1.2 },
  { id: "lane-c", position: [0, 0.07, 4], scale: [0.08, 0.02, 1.4], color: "#70f1ff", emissive: "#70f1ff", emissiveIntensity: 1.2 },
  { id: "lane-d", position: [-4, 0.075, 0], scale: [1.4, 0.02, 0.08], color: "#ff3f8d", emissive: "#ff3f8d", emissiveIntensity: 1.2 },
  { id: "lane-e", position: [4, 0.075, 0], scale: [1.4, 0.02, 0.08], color: "#ff3f8d", emissive: "#ff3f8d", emissiveIntensity: 1.2 }
];

export const NEON_ELEMENTS: CityBox[] = [
  { id: "pickup-sign", position: [-12.5, 1.1, 9.7], scale: [1.5, 0.08, 0.12], color: "#70f1ff", emissive: "#70f1ff", emissiveIntensity: 2 },
  { id: "delivery-sign", position: [12.4, 1.2, -10.4], scale: [1.6, 0.08, 0.12], color: "#ff3f8d", emissive: "#ff3f8d", emissiveIntensity: 2 },
  { id: "tower-cyan", position: [-6, 4.9, -5.4], scale: [1.1, 0.08, 0.12], color: "#70f1ff", emissive: "#70f1ff", emissiveIntensity: 1.8 },
  { id: "tower-pink", position: [2.1, 6.1, -5.2], scale: [0.12, 0.08, 1.1], color: "#ff3f8d", emissive: "#ff3f8d", emissiveIntensity: 1.8 },
  { id: "dock-amber", position: [-5.4, 1.85, 1.45], scale: [1.4, 0.08, 0.1], color: "#ffc857", emissive: "#ffc857", emissiveIntensity: 1.4 },
  { id: "route-arrow-a", position: [-10.4, 0.11, 9.9], rotation: [0, -Math.PI / 18, 0], scale: [1, 0.03, 0.18], color: "#70f1ff", emissive: "#70f1ff", emissiveIntensity: 1.6 },
  { id: "route-arrow-b", position: [-4.4, 0.11, 5.4], rotation: [0, -Math.PI / 6, 0], scale: [1, 0.03, 0.18], color: "#70f1ff", emissive: "#70f1ff", emissiveIntensity: 1.45 },
  { id: "route-arrow-c", position: [4.8, 0.11, -5.8], rotation: [0, -Math.PI / 6, 0], scale: [1, 0.03, 0.18], color: "#ff3f8d", emissive: "#ff3f8d", emissiveIntensity: 1.55 },
  { id: "route-arrow-d", position: [9.6, 0.11, -10.5], rotation: [0, -Math.PI / 9, 0], scale: [1, 0.03, 0.18], color: "#ff3f8d", emissive: "#ff3f8d", emissiveIntensity: 1.6 },
  { id: "plaza-line-a", position: [11.8, 0.1, -12.8], scale: [0.1, 0.03, 1.4], color: "#ff3f8d", emissive: "#ff3f8d", emissiveIntensity: 1.5 },
  { id: "plaza-line-b", position: [12.9, 0.1, -11.5], scale: [1.4, 0.03, 0.1], color: "#ff3f8d", emissive: "#ff3f8d", emissiveIntensity: 1.5 }
];

export const BUILDING_LIGHTS: CityBox[] = [
  { id: "north-tower-window-a", position: [-6, 3.2, -5.42], scale: [0.95, 0.08, 0.06], color: "#70f1ff", emissive: "#70f1ff", emissiveIntensity: 1.2 },
  { id: "north-tower-window-b", position: [-6, 4.1, -5.42], scale: [0.75, 0.08, 0.06], color: "#ffc857", emissive: "#ffc857", emissiveIntensity: 1 },
  { id: "hotel-window-a", position: [5.4, 3.4, -6.92], scale: [1.4, 0.07, 0.06], color: "#70f1ff", emissive: "#70f1ff", emissiveIntensity: 1.1 },
  { id: "hotel-window-b", position: [5.4, 4.55, -6.92], scale: [1.2, 0.07, 0.06], color: "#ff3f8d", emissive: "#ff3f8d", emissiveIntensity: 1.1 },
  { id: "arcology-window-a", position: [6.68, 3.2, 1.8], rotation: [0, Math.PI / 2, 0], scale: [1.3, 0.08, 0.06], color: "#70f1ff", emissive: "#70f1ff", emissiveIntensity: 1 },
  { id: "arcology-window-b", position: [6.68, 4.7, 1.8], rotation: [0, Math.PI / 2, 0], scale: [1.1, 0.08, 0.06], color: "#ff3f8d", emissive: "#ff3f8d", emissiveIntensity: 1 },
  { id: "south-lab-window", position: [-1.1, 2.15, 6.58], scale: [1.4, 0.08, 0.06], color: "#70f1ff", emissive: "#70f1ff", emissiveIntensity: 1.2 },
  { id: "terminal-window", position: [-6.38, 2.2, -2.8], rotation: [0, Math.PI / 2, 0], scale: [1.6, 0.08, 0.06], color: "#ffc857", emissive: "#ffc857", emissiveIntensity: 0.95 }
];

export const STREET_PROPS: CityBox[] = [
  { id: "lamp-a", position: [-3.6, 0.9, 2.9], scale: [0.12, 1.8, 0.12], color: "#20303b", emissive: "#70f1ff", emissiveIntensity: 0.18 },
  { id: "lamp-a-head", position: [-3.6, 1.86, 2.9], scale: [0.36, 0.12, 0.36], color: "#70f1ff", emissive: "#70f1ff", emissiveIntensity: 1.5 },
  { id: "lamp-b", position: [3.8, 0.9, -2.6], scale: [0.12, 1.8, 0.12], color: "#20303b", emissive: "#ff3f8d", emissiveIntensity: 0.18 },
  { id: "lamp-b-head", position: [3.8, 1.86, -2.6], scale: [0.36, 0.12, 0.36], color: "#ff3f8d", emissive: "#ff3f8d", emissiveIntensity: 1.5 },
  { id: "vent-a", position: [0.8, 0.18, 3.6], scale: [0.9, 0.36, 0.55], color: "#1d2834" },
  { id: "vent-b", position: [-1.1, 0.18, -4.4], scale: [0.8, 0.36, 0.5], color: "#1d2834" },
  { id: "ad-board-a", position: [-7.95, 2.1, 2.6], rotation: [0, Math.PI / 2, 0], scale: [1.5, 0.75, 0.08], color: "#70f1ff", emissive: "#70f1ff", emissiveIntensity: 0.8 },
  { id: "ad-board-b", position: [7.95, 2.4, -1.8], rotation: [0, Math.PI / 2, 0], scale: [1.6, 0.8, 0.08], color: "#ff3f8d", emissive: "#ff3f8d", emissiveIntensity: 0.8 },
  { id: "overpass-top", position: [0, 2.35, -5.1], scale: [4.2, 0.3, 0.5], color: "#202b37" },
  { id: "overpass-left", position: [-1.85, 1.15, -5.1], scale: [0.32, 2.3, 0.42], color: "#202b37" },
  { id: "overpass-right", position: [1.85, 1.15, -5.1], scale: [0.32, 2.3, 0.42], color: "#202b37" }
];

export const BOUNDARIES: Boundary[] = [
  { id: "north-wall", position: [0, 0.9, -35], args: [35, 0.9, 0.25] },
  { id: "south-wall", position: [0, 0.9, 35], args: [35, 0.9, 0.25] },
  { id: "west-wall", position: [-35, 0.9, 0], args: [0.25, 0.9, 35] },
  { id: "east-wall", position: [35, 0.9, 0], args: [0.25, 0.9, 35] }
];
