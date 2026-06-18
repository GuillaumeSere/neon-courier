"use client";

import { create } from "zustand";
import { BEST_SCORE_KEY, getLevelConfig, LEVELS } from "./config";
import { calculateScore } from "./scoring";
import type { MissionStatus } from "./types";

type GameState = {
  bestScore: number;
  collisions: number;
  cityName: string;
  destinationDirection: string;
  deliveryEndsAt: number | null;
  gameElapsed: number;
  isGameComplete: boolean;
  lastGameTickAt: number | null;
  levelIndex: number;
  missionStatus: MissionStatus;
  restartToken: number;
  resumeStatus: Exclude<MissionStatus, "paused">;
  score: number;
  timeRemaining: number;
  loadBestScore: () => void;
  startDelivery: (now: number) => void;
  completeDelivery: () => void;
  failDelivery: () => void;
  goToNextLevel: () => void;
  incrementCollision: () => void;
  requestRestart: () => void;
  restartGame: () => void;
  resetMission: () => void;
  setDestinationDirection: (destinationDirection: string) => void;
  setTimeRemaining: (timeRemaining: number) => void;
  tickGame: (now: number) => void;
  togglePause: () => void;
};

function readBestScore() {
  if (typeof window === "undefined") {
    return 0;
  }

  const storedValue = window.localStorage.getItem(BEST_SCORE_KEY);
  const parsedValue = storedValue === null ? 0 : Number.parseInt(storedValue, 10);

  return Number.isFinite(parsedValue) ? parsedValue : 0;
}

function writeBestScore(bestScore: number) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(BEST_SCORE_KEY, String(bestScore));
  }
}

export const useGameStore = create<GameState>((set, get) => ({
  bestScore: 0,
  collisions: 0,
  cityName: "Neon Courrier",
  destinationDirection: getLevelConfig(0).initialDirection,
  deliveryEndsAt: null,
  gameElapsed: 0,
  isGameComplete: false,
  lastGameTickAt: null,
  levelIndex: 0,
  missionStatus: "ready",
  restartToken: 0,
  resumeStatus: "ready",
  score: calculateScore(getLevelConfig(0).deliveryTime, 0, getLevelConfig(0).id),
  timeRemaining: getLevelConfig(0).deliveryTime,
  loadBestScore: () => set({ bestScore: readBestScore() }),
  startDelivery: (now) => {
    const level = getLevelConfig(get().levelIndex);

    set({
      deliveryEndsAt: now + level.deliveryTime * 1000,
      missionStatus: "delivering",
      resumeStatus: "delivering",
      score: calculateScore(level.deliveryTime, get().collisions, level.id),
      timeRemaining: level.deliveryTime
    });
  },
  completeDelivery: () => {
    const state = get();
    const level = getLevelConfig(state.levelIndex);
    const score = calculateScore(state.timeRemaining, state.collisions, level.id);
    const bestScore = Math.max(state.bestScore, score);
    const isGameComplete = state.levelIndex >= LEVELS.length - 1;

    writeBestScore(bestScore);
    set({
      bestScore,
      deliveryEndsAt: null,
      isGameComplete,
      missionStatus: "success",
      resumeStatus: "success",
      score,
      timeRemaining: state.timeRemaining
    });
  },
  failDelivery: () =>
    set({
      deliveryEndsAt: null,
      isGameComplete: false,
      missionStatus: "failed",
      resumeStatus: "failed",
      score: 0,
      timeRemaining: 0
    }),
  goToNextLevel: () => {
    const nextLevelIndex = Math.min(get().levelIndex + 1, LEVELS.length - 1);
    const nextLevel = getLevelConfig(nextLevelIndex);

    set((state) => ({
      collisions: 0,
      deliveryEndsAt: null,
      destinationDirection: nextLevel.initialDirection,
      gameElapsed: 0,
      isGameComplete: false,
      lastGameTickAt: performance.now(),
      levelIndex: nextLevelIndex,
      missionStatus: "ready",
      restartToken: state.restartToken + 1,
      resumeStatus: "ready",
      score: calculateScore(nextLevel.deliveryTime, 0, nextLevel.id),
      timeRemaining: nextLevel.deliveryTime
    }));
  },
  incrementCollision: () =>
    set((state) => {
      const collisions = state.collisions + 1;
      const level = getLevelConfig(state.levelIndex);

      return {
        collisions,
        score:
          state.missionStatus === "failed"
            ? 0
            : calculateScore(state.timeRemaining, collisions, level.id)
      };
    }),
  requestRestart: () =>
    set((state) => {
      const level = getLevelConfig(state.levelIndex);

      return {
        collisions: 0,
        deliveryEndsAt: null,
        destinationDirection: level.initialDirection,
        gameElapsed: 0,
        isGameComplete: false,
        lastGameTickAt: performance.now(),
        missionStatus: "ready",
        restartToken: state.restartToken + 1,
        resumeStatus: "ready",
        score: calculateScore(level.deliveryTime, 0, level.id),
        timeRemaining: level.deliveryTime
      };
    }),
  restartGame: () => {
    const firstLevel = getLevelConfig(0);

    set((state) => ({
      collisions: 0,
      deliveryEndsAt: null,
      destinationDirection: firstLevel.initialDirection,
      gameElapsed: 0,
      isGameComplete: false,
      lastGameTickAt: performance.now(),
      levelIndex: 0,
      missionStatus: "ready",
      restartToken: state.restartToken + 1,
      resumeStatus: "ready",
      score: calculateScore(firstLevel.deliveryTime, 0, firstLevel.id),
      timeRemaining: firstLevel.deliveryTime
    }));
  },
  resetMission: () =>
    set((state) => {
      const level = getLevelConfig(state.levelIndex);

      return {
        collisions: 0,
        deliveryEndsAt: null,
        destinationDirection: level.initialDirection,
        gameElapsed: 0,
        isGameComplete: false,
        lastGameTickAt: performance.now(),
        missionStatus: "ready",
        resumeStatus: "ready",
        score: calculateScore(level.deliveryTime, 0, level.id),
        timeRemaining: level.deliveryTime
      };
    }),
  setDestinationDirection: (destinationDirection) => set({ destinationDirection }),
  setTimeRemaining: (timeRemaining) =>
    set((state) => {
      const level = getLevelConfig(state.levelIndex);

      return {
        score:
          state.missionStatus === "failed"
            ? 0
            : calculateScore(timeRemaining, state.collisions, level.id),
        timeRemaining
      };
    }),
  tickGame: (now) =>
    set((state) => {
      if (state.lastGameTickAt === null) {
        return { lastGameTickAt: now };
      }

      if (
        state.missionStatus === "paused" ||
        state.isGameComplete ||
        state.missionStatus === "success" ||
        state.missionStatus === "failed"
      ) {
        return { lastGameTickAt: now };
      }

      return {
        gameElapsed: state.gameElapsed + (now - state.lastGameTickAt) / 1000,
        lastGameTickAt: now
      };
    }),
  togglePause: () => {
    const state = get();

    if (state.missionStatus === "success" || state.missionStatus === "failed") {
      return;
    }

    if (state.missionStatus === "paused") {
      set({
        deliveryEndsAt:
          state.resumeStatus === "delivering"
            ? performance.now() + state.timeRemaining * 1000
            : state.deliveryEndsAt,
        missionStatus: state.resumeStatus
      });
      return;
    }

    const timeRemaining =
      state.missionStatus === "delivering" && state.deliveryEndsAt !== null
        ? Math.max(0, (state.deliveryEndsAt - performance.now()) / 1000)
        : state.timeRemaining;

    set({
      deliveryEndsAt: null,
      missionStatus: "paused",
      resumeStatus: state.missionStatus,
      score: calculateScore(
        timeRemaining,
        state.collisions,
        getLevelConfig(state.levelIndex).id
      ),
      timeRemaining
    });
  }
}));
