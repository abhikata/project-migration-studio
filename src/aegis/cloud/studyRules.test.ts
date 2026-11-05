import { describe, it, expect } from 'vitest';
import { studyExperience } from './studyRules';
describe('study access', () => {
  it('Group A has sliders only', () => expect(studyExperience('A')).toBe('sliders-only'));
  it('Group B has the full app', () => expect(studyExperience('B')).toBe('full'));
  it('nonparticipants retain normal access', () => expect(studyExperience(null)).toBe('full'));
});