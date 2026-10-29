export const SCORE_VERSION = 'aegis-balance-v1';
export interface RecoveryInputs {
  sleepHours: number;
  sleepQuality: number;
  academicStress: number;
  muscleSoreness: number;
  moodRating: number;
  boundaryIntegrity?: number;
}
const clamp = (n: number, low: number, high: number) => Math.max(low, Math.min(high, n));
/** Aegis heuristic, not the validated self-reported Laurent PRS scale. */
export function calculateBalanceScore(input: RecoveryInputs): number {
  if (Object.values(input).some(v => v !== undefined && !Number.isFinite(v))) throw new Error('Invalid recovery input');
  const sleep = (clamp(input.sleepHours / 8 * 10, 1, 10) + clamp(input.sleepQuality, 1, 10)) / 2;
  const boundaries = clamp(input.boundaryIntegrity ?? 7, 1, 10) * .6 + clamp(input.moodRating, 1, 10) * .4;
  return Number(clamp(sleep * .35 + (11 - clamp(input.academicStress, 1, 10)) * .25 +
    (11 - clamp(input.muscleSoreness, 1, 10)) * .2 + boundaries * .2, 1, 10).toFixed(1));
}