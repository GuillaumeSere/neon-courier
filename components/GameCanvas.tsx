"use client";

import { Canvas } from "@react-three/fiber";
import { ACESFilmicToneMapping, SRGBColorSpace } from "three";
import { useGameStore } from "@/lib/game/store";
import CityScene from "./game/CityScene";
import MissionHud from "./game/MissionHud";
import { MissionResult, PauseMenu } from "./game/MissionOverlays";
import MissionTimer from "./game/MissionTimer";
import styles from "./GameCanvas.module.css";

export default function GameCanvas() {
  const cityName = useGameStore((state) => state.cityName);

  return (
    <main className={styles.play}>
      <MissionTimer />
      <Canvas
        camera={{ position: [0, 4, 10], fov: 48 }}
        className={styles.canvas}
        dpr={[1, 1.75]}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = SRGBColorSpace;
          gl.toneMapping = ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.08;
        }}
        shadows
      >
        <CityScene />
      </Canvas>
      <div className={styles.hud} aria-label={cityName}>
        {cityName}
      </div>
      <MissionHud />
      <MissionResult />
      <PauseMenu />
    </main>
  );
}
