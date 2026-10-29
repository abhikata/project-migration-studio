import { describe, expect, it } from 'vitest';
import { calculateBalanceScore } from './recoveryScore';
describe('Recorded balance score', () => {
  it('preserves the current 35/25/20/20 weighted formula', () => {
    expect(calculateBalanceScore({sleepHours:8,sleepQuality:8,academicStress:4,muscleSoreness:3,moodRating:7,boundaryIntegrity:7})).toBe(7.9);
  });
  it('uses the recorded boundary instead of a fixed value during sleep edits', () => {
    expect(calculateBalanceScore({sleepHours:8,sleepQuality:8,academicStress:4,muscleSoreness:3,moodRating:7,boundaryIntegrity:1})).toBe(7.2);
  });
});