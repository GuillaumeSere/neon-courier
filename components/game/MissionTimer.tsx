"use client";

import { useEffect } from "react";
import { useGameStore } from "@/lib/game/store";

export default function MissionTimer() {
  useEffect(() => {
    useGameStore.getState().loadBestScore();

    const timer = window.setInterval(() => {
      const state = useGameStore.getState();
      const now = performance.now();

      state.tickGame(now);

      if (state.missionStatus !== "delivering" || state.deliveryEndsAt === null) {
        return;
      }

      const timeRemaining = Math.max(0, (state.deliveryEndsAt - now) / 1000);
      state.setTimeRemaining(timeRemaining);

      if (timeRemaining <= 0) {
        state.failDelivery();
      }
    }, 200);

    return () => window.clearInterval(timer);
  }, []);

  return null;
}
