import { safeResearchValue } from './researchExport';

const fields: Record<string, string[]> = {
  checkIns: ['date','prs','sleepHours','sleepQuality','moodRating','academicStress','muscleSoreness','boundaryIntegrity','trainingIntensityRpe','scoreVersion'],
  journals: ['date'],
  habits: ['category','streak','isCompletedToday','xpReward'],
  tasks: ['category','durationMinutes','actualDurationMinutes','estimatedFriction','isCompleted','isPostponed'],
  foodLogs: ['timestamp','mealType','calories','protein','carbs','fat','glycemicIndex'],
  calendarEvents: ['date','category','durationMinutes','completed'],
  workouts: ['date','durationMinutes','rpe'],
  waterLogs: ['timestamp','amountMl'],
  nutritionTarget: ['calorieTarget','proteinTarget','carbsTarget','fatTarget'],
  muscles: ['sorenessLevel','status','lastWorkedDate'],
  biomarkers: ['steps','restingHeartRate','sleepHours','sleepEfficiency','hrvMs'],
  waterGlasses: [], focusCompletedCount: [], hydrationTarget: [],
};

export function studyDay(value: unknown, enrollment: string): number | null {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}/.test(value)) return null;
  const day = value.slice(0,10);
  const parsed = new Date(day+'T00:00:00Z');
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0,10)!==day) return null;
  const start = Date.parse(enrollment.slice(0,10)+'T00:00:00Z');
  return Number.isFinite(start) ? Math.round((parsed.getTime()-start)/86400000) : null;
}

/** Deliberate field selection: new account fields never silently become research data. */
export function projectResearchData(kind: string, data: unknown, enrollment: string, includeDates: boolean): unknown {
  const allowed = fields[kind];
  if (!allowed) return null;
  if (kind==='waterGlasses'||kind==='focusCompletedCount'||kind==='hydrationTarget') return typeof data==='number'&&Number.isFinite(data)?data:null;
  const item=(raw:unknown):unknown=>{
    if (!raw || typeof raw!=='object' || Array.isArray(raw)) return null;
    return Object.fromEntries(allowed.flatMap<[string,unknown]>(key=>{
      const value=(raw as Record<string,unknown>)[key];
      if(value!==null && typeof value!=='string' && typeof value!=='number' && typeof value!=='boolean')return [];
      if(typeof value==='number'&&!Number.isFinite(value))return [];
      if (['date','timestamp','lastWorkedDate'].includes(key)) {
        const relative=studyDay(value,enrollment);
        if(relative===null)return [];
        const entries:[string,unknown][]=[[key+'StudyDay',relative]];
        if(includeDates)entries.push([key,String(value).slice(0,10)]);
        return entries;
      }
      const safe=safeResearchValue(value,enrollment,key);
      return safe===undefined?[]:[[key,safe]];
    }));
  };
  if(Array.isArray(data))return data.map(item).filter(v=>v!==null);
  if(kind==='muscles'&&data&&typeof data==='object')return Object.fromEntries(Object.entries(data).filter(([key])=>['chest','shoulders','biceps','triceps','core','upper_back','lower_back','glutes','quads','hamstrings','calves'].includes(key)).map(([key,value])=>[key,item(value)]));
  return item(data);
}