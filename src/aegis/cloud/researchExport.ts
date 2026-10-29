const categories = new Set(['training','academic','recovery','essential','mental','nutrition','focus','breakfast','lunch','dinner','snack','pre-workout','post-workout','fresh','worked','sore','recovering','free','pro','workout','meal','habit','low','medium','high']);
const excluded = /^(id|user_?id|subject_?id|name|email|title|note|notes|journalText|prescriptions|content|message|messages|headline|verdict|strengths|vulnerabilities|priorityFix|lastSyncTime|sourceDevice|recommendedExercises|refuelAdvice|formalName|commonName|targetDescription|academicMajor|sport|level|metabolicImpact|estimatedPortion)$/i;
export function safeResearchValue(value: unknown, enrollment: string, key = ''): unknown {
  if (excluded.test(key)) return undefined;
  if (value === null || typeof value === 'boolean' || typeof value === 'number') return value;
  if (typeof value === 'string') {
    if (/^\d{4}-\d{2}-\d{2}(T.*)?$/.test(value)) {
      const day = value.slice(0,10);
      return Math.round((Date.parse(day+'T00:00:00Z') - Date.parse(enrollment.slice(0,10)+'T00:00:00Z')) / 86400000);
    }
    if (key === 'scoreVersion' && value === 'aegis-balance-v1') return value;
    return categories.has(value) ? value : undefined;
  }
  if (Array.isArray(value)) return value.map(v => safeResearchValue(v,enrollment)).filter(v => v !== undefined);
  if (typeof value === 'object' && value) return Object.fromEntries(Object.entries(value).flatMap(([k,v]) => {
    const safe = safeResearchValue(v,enrollment,k);
    return safe === undefined ? [] : [[/date|timestamp/i.test(k) ? k+'StudyDay' : k,safe]];
  }));
  return undefined;
}
export function csvCell(value: unknown) {
  const text = String(value ?? '');
  return '"'+ (/^[=+@\-\t\r]/.test(text) ? "'" : '') + text.replaceAll('"','""') +'"';
}