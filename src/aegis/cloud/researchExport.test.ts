import { expect, it } from 'vitest';
import { safeResearchValue, csvCell } from './researchExport';
it('exports subjects without names, emails, journals or exact dates', () => {
  expect(safeResearchValue({name:'Alice',email:'a@test.com',journalText:'My name is Alice',date:'2026-10-29',prs:7.9,moodRating:7},'2026-10-28')).toEqual({dateStudyDay:1,prs:7.9,moodRating:7});
});
it('keeps each real numeric observation rather than synthetic data', () => {
  expect(safeResearchValue([{prs:4.2,sleepHours:6},{prs:7.9,sleepHours:8}],'2026-10-28')).toEqual([{prs:4.2,sleepHours:6},{prs:7.9,sleepHours:8}]);
});
it('neutralizes spreadsheet formulas', () => { expect(csvCell('=HYPERLINK("x")')).toBe('"\'=HYPERLINK(""x"")"'); });