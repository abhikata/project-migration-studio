import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { safeResearchValue, csvCell } from '@/aegis/cloud/researchExport';
import type { Json } from '@/integrations/supabase/types';

export const researchAccess = createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async ({context}) => {
  const {data,error} = await context.supabase.from('user_roles').select('role').eq('user_id',context.userId);
  if (error) throw error;
  return {allowed: data?.some(r => r.role==='admin' || r.role==='researcher') ?? false};
});
export const exportResearch = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async ({context}) => {
  const {data:roles,error:roleError} = await context.supabase.from('user_roles').select('role').eq('user_id',context.userId);
  if (roleError || !roles?.some(r => r.role==='admin' || r.role==='researcher')) throw new Error('Researcher access required.');
  const {supabaseAdmin} = await import('@/integrations/supabase/client.server');
  const records: {subject_id:string;study_group:string|null;kind:string;data:Json;updated_study_day:number}[]=[];
  const checkIns: unknown[][]=[];
  let count=0;
  for (let offset=0;;offset+=500) {
    const {data:subjects,error} = await supabaseAdmin.from('research_subjects').select('user_id,subject_id,enrolled_at,consent_version,study_group').is('withdrawn_at',null).order('user_id').range(offset,offset+499);
    if (error) throw error;
    if (!subjects?.length) break;
    for (const subject of subjects) {
      const {data:rows,error:readError} = await supabaseAdmin.from('user_data').select('kind,data,updated_at').eq('user_id',subject.user_id);
      if (readError) throw readError;
      count++;
      for (const row of rows ?? []) {
        const safe = (safeResearchValue(row.data,subject.enrolled_at) ?? null) as Json;
        records.push({subject_id:subject.subject_id,study_group:subject.study_group,kind:row.kind,data:safe,updated_study_day:Number(safeResearchValue(row.updated_at,subject.enrolled_at))});
        if (row.kind==='checkIns' && Array.isArray(safe)) for (const item of safe) {
          if (!item || typeof item!=='object') continue;
          const c = item as Record<string,unknown>;
          checkIns.push([subject.subject_id,subject.study_group,c['dateStudyDay'],c['prs'],c['sleepHours'],c['sleepQuality'],c['academicStress'],c['muscleSoreness'],c['moodRating'],c['boundaryIntegrity'],c['scoreVersion'] ?? 'legacy-unversioned']);
        }
      }
    }
    if (subjects.length<500) break;
  }
  const {error:auditError} = await supabaseAdmin.from('research_export_audit').insert({researcher_id:context.userId,subject_count:count,record_count:records.length});
  if(auditError) throw auditError;
  const headers=['Subject_ID','Study_Group','Study_Day','Aegis_Balance_Score','Sleep_Hours','Sleep_Quality','Academic_Stress','Muscle_Soreness','Mood','Boundaries','Score_Version'];
  return {subjectCount:count,recordCount:records.length,csv:[headers,...checkIns].map(r=>r.map(csvCell).join(',')).join('\r\n'),dataset:{exportVersion:'aegis-research-v1',scoreDescription:'Custom Aegis weighted heuristic, not validated Laurent PRS. Sleep 35%, inverted stress 25%, inverted soreness 20%, boundaries/mood 20%.',limitations:'Pseudonymized, not certified anonymous or HIPAA compliant. Only currently opted-in subjects. Dates are relative study days. Free text, names, emails, event titles, locations, auth IDs and credentials omitted. Includes current saved state, not complete edit history.',records}};
});