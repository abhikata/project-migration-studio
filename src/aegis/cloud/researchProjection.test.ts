import {expect,it} from 'vitest';
import {projectResearchData,studyDay} from './researchProjection';
it('includes PRS sleep mood by subject observation without free text or unexpected numeric identifiers',()=>{
 expect(projectResearchData('checkIns',[{date:'2026-11-08',prs:7.9,sleepHours:8,moodRating:7,journalText:'private',phoneNumber:123456789,name:'Alice'}],'2026-11-07',false)).toEqual([{dateStudyDay:1,prs:7.9,sleepHours:8,moodRating:7}]);
});
it('includes calendar dates only when selected, retaining event duration but not its title',()=>{
 const row=[{date:'2026-11-08',title:'Private place',durationMinutes:45,completed:true}];
 expect(projectResearchData('calendarEvents',row,'2026-11-07',true)).toEqual([{dateStudyDay:1,date:'2026-11-08',durationMinutes:45,completed:true}]);
 expect(projectResearchData('calendarEvents',row,'2026-11-07',false)).toEqual([{dateStudyDay:1,durationMinutes:45,completed:true}]);
});
it('does not export journal text or conversations',()=>{
 expect(projectResearchData('journals',[{date:'2026-11-08',text:'private'}],'2026-11-07',false)).toEqual([{dateStudyDay:1}]);
 expect(projectResearchData('coachMessages',[{content:'private'}],'2026-11-07',true)).toBeNull();
});
it('returns null rather than NaN or guessed dates',()=>{
 expect(studyDay(undefined,'2026-11-07')).toBeNull();expect(studyDay('2026-02-30','2026-11-07')).toBeNull();expect(studyDay('2026-11-08','invalid')).toBeNull();
});
it('rejects nested private content disguised as an allowed observation',()=>{
 expect(projectResearchData('checkIns',[{prs:{phoneNumber:1234},sleepHours:Infinity,moodRating:7}],'2026-11-07',false)).toEqual([{moodRating:7}]);
});