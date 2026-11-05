export type StudyGroup = 'A' | 'B';
export function studyExperience(group: StudyGroup | null) {
  return group === 'A' ? 'sliders-only' : 'full';
}