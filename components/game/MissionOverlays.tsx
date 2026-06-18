"use client";

import Link from "next/link";
import { getLevelConfig, LEVELS } from "@/lib/game/config";
import { useGameStore } from "@/lib/game/store";
import styles from "../GameCanvas.module.css";

export function MissionResult() {
  const collisions = useGameStore((state) => state.collisions);
  const bestScore = useGameStore((state) => state.bestScore);
  const goToNextLevel = useGameStore((state) => state.goToNextLevel);
  const isGameComplete = useGameStore((state) => state.isGameComplete);
  const levelIndex = useGameStore((state) => state.levelIndex);
  const missionStatus = useGameStore((state) => state.missionStatus);
  const requestRestart = useGameStore((state) => state.requestRestart);
  const restartGame = useGameStore((state) => state.restartGame);
  const score = useGameStore((state) => state.score);

  if (missionStatus !== "success" && missionStatus !== "failed") {
    return null;
  }

  const nextLevel = getLevelConfig(Math.min(levelIndex + 1, LEVELS.length - 1));

  return (
    <div className={styles.resultOverlay}>
      <section className={styles.resultPanel}>
        <p>
          {isGameComplete
            ? "Jeu termine"
            : missionStatus === "success"
              ? "Mission reussie"
              : "Mission echouee"}
        </p>
        <strong>{score} pts</strong>
        <span>
          Meilleur score: {bestScore} | Collisions: {collisions}
        </span>
        {isGameComplete ? (
          <button type="button" onClick={restartGame}>
            Rejouer depuis le niveau 1
          </button>
        ) : missionStatus === "success" ? (
          <button type="button" onClick={goToNextLevel}>
            Niveau suivant: {nextLevel.name}
          </button>
        ) : (
          <button type="button" onClick={requestRestart}>
            Recommencer
          </button>
        )}
        <Link href="/">Accueil</Link>
      </section>
    </div>
  );
}

export function PauseMenu() {
  const missionStatus = useGameStore((state) => state.missionStatus);
  const requestRestart = useGameStore((state) => state.requestRestart);
  const togglePause = useGameStore((state) => state.togglePause);

  if (missionStatus !== "paused") {
    return null;
  }

  return (
    <div className={styles.resultOverlay}>
      <section className={styles.resultPanel}>
        <p>Pause</p>
        <button type="button" onClick={togglePause}>
          Reprendre
        </button>
        <button type="button" onClick={requestRestart}>
          Recommencer
        </button>
        <Link href="/">Accueil</Link>
      </section>
    </div>
  );
}
