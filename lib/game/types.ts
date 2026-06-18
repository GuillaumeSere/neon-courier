export type Vec3 = [number, number, number];

export type MissionStatus = "ready" | "delivering" | "success" | "failed" | "paused";

export type MissionPoint = {
  position: Vec3;
  radius: number;
};

export type CityBox = {
  id: string;
  position: Vec3;
  rotation?: Vec3;
  scale: Vec3;
  color: string;
  emissive?: string;
  emissiveIntensity?: number;
};

export type Road = {
  id: string;
  position: Vec3;
  rotation?: Vec3;
  scale: Vec3;
};

export type Boundary = {
  id: string;
  position: Vec3;
  args: Vec3;
};

export type LevelConfig = {
  id: number;
  name: string;
  start: Vec3;
  pickup: MissionPoint;
  delivery: MissionPoint;
  deliveryTime: number;
  hazards?: CityBox[];
  initialDirection: string;
  routeMarkers: CityBox[];
};

export type Controls = {
  forward: boolean;
  brake: boolean;
  left: boolean;
  right: boolean;
  reset: boolean;
};
