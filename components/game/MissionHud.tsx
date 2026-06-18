"use client";

import { useGameStore } from "@/lib/game/store";
import { getLevelConfig, LEVELS } from "@/lib/game/config";
import type { MissionStatus } from "@/lib/game/types";
import styles from "../GameCanvas.module.css";

export default function MissionHud() {
  const bestScore = useGameStore((state) => state.bestScore);
  const collisions = useGameStore((state) => state.collisions);
  const destinationDirection = useGameStore((state) => state.destinationDirection);
  const gameElapsed = useGameStore((state) => state.gameElapsed);
  const levelIndex = useGameStore((state) => state.levelIndex);
  const missionStatus = useGameStore((state) => state.missionStatus);
  const resumeStatus = useGameStore((state) => state.resumeStatus);
  const score = useGameStore((state) => state.score);
  const timeRemaining = useGameStore((state) => state.timeRemaining);

  const activeStatus = missionStatus === "paused" ? resumeStatus : missionStatus;
  const level = getLevelConfig(levelIndex);
  const objectiveByStatus: Record<Exclude<MissionStatus, "paused">, string> = {
    ready: "Entrer dans la zone de collecte",
    delivering: "Rejoindre la zone de livraison",
    success: "Livraison terminee",
    failed: "Recommencer la livraison"
  };

  return (
    <div className={styles.missionHud}>
      <dl>
        <div>
          <dt>Niveau</dt>
          <dd>
            {level.id}/{LEVELS.length} - {level.name}
          </dd>
        </div>
        <div>
          <dt>Difficulte</dt>
          <dd>{level.hazards?.length ?? 0} obstacles bonus</dd>
        </div>
        <div>
          <dt>Objectif</dt>
          <dd>{missionStatus === "paused" ? "Pause" : objectiveByStatus[activeStatus]}</dd>
        </div>
        <div>
          <dt>Temps de jeu</dt>
          <dd>{Math.floor(gameElapsed)}s</dd>
        </div>
        <div>
          <dt>Temps restant</dt>
          <dd>{missionStatus === "ready" ? "en attente" : `${Math.ceil(timeRemaining)}s`}</dd>
        </div>
        <div>
          <dt>Score</dt>
          <dd>{score}</dd>
        </div>
        <div>
          <dt>Meilleur</dt>
          <dd>{bestScore}</dd>
        </div>
        <div>
          <dt>Collisions</dt>
          <dd>{collisions}</dd>
        </div>
        <div>
          <dt>Destination</dt>
          <dd>{destinationDirection}</dd>
        </div>
      </dl>
    </div>
  );
}
