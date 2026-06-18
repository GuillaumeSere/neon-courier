"use client";

import { CuboidCollider, Physics, RigidBody } from "@react-three/rapier";
import {
  BOUNDARIES,
  BUILDINGS,
  BUILDING_LIGHTS,
  getLevelConfig,
  MAP_HALF_SIZE,
  MAP_SIZE,
  NEON_ELEMENTS,
  OBSTACLES,
  ROADS,
  ROAD_MARKINGS,
  STREET_PROPS,
  TRAFFIC_VEHICLES
} from "@/lib/game/config";
import { useGameStore } from "@/lib/game/store";
import AnimatedNeon from "./AnimatedNeon";
import BuildingWindows from "./BuildingWindows";
import CityAtmosphere from "./CityAtmosphere";
import Hovercraft from "./Hovercraft";
import LivingCityObjects from "./LivingCityObjects";
import MissionZone from "./MissionZone";
import TrafficVehicle from "./TrafficVehicle";

export default function CityScene() {
  const levelIndex = useGameStore((state) => state.levelIndex);
  const level = getLevelConfig(levelIndex);
  const staticNeonElements = NEON_ELEMENTS.filter(
    (item) => !item.id.startsWith("route-arrow") && !item.id.startsWith("plaza-line")
  );

  return (
    <>
      <color attach="background" args={["#05070a"]} />
      <fog attach="fog" args={["#05070a", 24, 82]} />

      <ambientLight intensity={0.42} />
      <directionalLight position={[12, 18, 10]} intensity={1.4} />
      <pointLight color="#70f1ff" intensity={22} position={[-24, 5, 18]} />
      <pointLight color="#ff3f8d" intensity={18} position={[24, 6, -18]} />
      <CityAtmosphere />
      <LivingCityObjects />
      <BuildingWindows />

      <Physics gravity={[0, -9.81, 0]}>
        <RigidBody type="fixed">
          <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[MAP_SIZE, MAP_SIZE]} />
            <meshStandardMaterial color="#080d12" roughness={0.82} />
          </mesh>
          <CuboidCollider args={[MAP_HALF_SIZE, 0.1, MAP_HALF_SIZE]} position={[0, -0.1, 0]} />
        </RigidBody>

        {ROADS.map((road) => (
          <mesh key={road.id} position={road.position} rotation={road.rotation} scale={road.scale}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#101923" roughness={0.7} />
          </mesh>
        ))}

        {[...ROAD_MARKINGS, ...staticNeonElements, ...level.routeMarkers].map((item) => (
          <AnimatedNeon item={item} key={item.id} />
        ))}

        {[...BUILDINGS, ...OBSTACLES, ...(level.hazards ?? [])].map((item) => (
          <RigidBody key={item.id} type="fixed">
            <mesh
              castShadow
              receiveShadow
              position={item.position}
              rotation={item.rotation}
              scale={item.scale}
            >
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial
                color={item.color}
                emissive={item.emissive ?? "#000000"}
                emissiveIntensity={item.emissiveIntensity ?? 0}
                roughness={0.58}
              />
            </mesh>
          </RigidBody>
        ))}

        {TRAFFIC_VEHICLES.map((vehicle) => (
          <TrafficVehicle key={vehicle.id} vehicle={vehicle} />
        ))}

        {[...BUILDING_LIGHTS, ...STREET_PROPS].map((item) => (
          <mesh
            castShadow
            key={item.id}
            position={item.position}
            rotation={item.rotation}
            scale={item.scale}
          >
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial
              color={item.color}
              emissive={item.emissive ?? "#000000"}
              emissiveIntensity={item.emissiveIntensity ?? 0}
              roughness={0.42}
            />
          </mesh>
        ))}

        {BOUNDARIES.map((boundary) => (
          <RigidBody key={boundary.id} type="fixed">
            <CuboidCollider args={boundary.args} position={boundary.position} />
          </RigidBody>
        ))}

        <MissionZone color="#70f1ff" point={level.pickup} />
        <MissionZone color="#ff3f8d" point={level.delivery} />
        <Hovercraft />
      </Physics>

      <gridHelper args={[MAP_SIZE, MAP_SIZE, "#163947", "#0c1c25"]} position={[0, 0.01, 0]} />
    </>
  );
}
