export function calculateScore(timeRemaining: number, collisions: number, levelId = 1) {
  const collisionPenalty = 150 + (levelId - 1) * 35;

  return Math.max(0, Math.round(timeRemaining * 100) - collisions * collisionPenalty);
}
