import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database, Json } from '@/integrations/supabase/types';
import { safeResearchValue, csvCell } from '@/aegis/cloud/researchExport';
export async function requireResearcher(client:SupabaseClient<Database>,userId:string) {
  const {data,error}=await client.from('user_roles').select('role').eq('user_id',userId);
  if(error||!data?.some(r=>r.role==='admin'||r.role==='researcher'))throw new Error('Researcher access required.');
}
export async function buildResearchDataset(includeDates:boolean) {
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const records:{subject_id:string;study_group:string|null;kind:string;updated_study_day:number;data:Json}[]=[];
  const daily:(string|number|null)[][]=[];
  let subjectCount=0;
  for(let offset=0;;offset+=500){
    const {data:subjects,error}=await supabaseAdmin.from('research_subjects').select('user_id,subject_id,study_group,enrolled_at').is('withdrawn_at',null).order('user_id').range(offset,offset+499);
    if(error)throw error;if(!subjects?.length)break;
    for(const s of subjects){
      subjectCount++;
      const {data:rows,error}=await supabaseAdmin.from('user_data').select('kind,data,updated_at').eq('user_id',s.user_id);
      if(error)throw error;
      for(const row of rows??[]){
        const safe=(safeResearchValue(row.data,s.enrolled_at)??null) as Json;
        records.push({subject_id:s.subject_id,study_group:s.study_group,kind:row.kind,updated_study_day:Number(safeResearchValue(row.updated_at,s.enrolled_at)),data:safe});
        if(row.kind==='checkIns'&&Array.isArray(row.data))for(const raw of row.data){
          if(!raw||typeof raw!=='object'||Array.isArray(raw))continue;
          const c=raw as Record<string,Json|undefined>;
          const number=(key:string)=>typeof c[key]==='number'?c[key] as number:null;
          daily.push([s.subject_id,s.study_group,includeDates&&typeof c['date']==='string'?c['date'].slice(0,10):null,Number(safeResearchValue(c['date'],s.enrolled_at)),number('prs'),number('sleepHours'),number('sleepQuality'),number('moodRating'),number('academicStress'),number('muscleSoreness'),number('boundaryIntegrity'),c['scoreVersion']==='aegis-balance-v1'?'aegis-balance-v1':'legacy-unversioned']);
        }
      }
    }if(subjects.length<500)break;
  }
  const headers=['Subject_ID','Study_Group','Calendar_Date','Study_Day','Aegis_Balance_Score','Sleep_Hours','Sleep_Quality','Mood','Academic_Stress','Muscle_Soreness','Boundaries','Score_Version'];
  const values=[headers,...daily];
  return {subjectCount,recordCount:records.length,checkInCount:daily.length,values,csv:values.map(r=>r.map(csvCell).join(',')).join('\r\n'),dataset:{exportVersion:'aegis-research-v2',limitations:'Pseudonymous data, not certified anonymous or HIPAA compliant. Free text and personal identifiers excluded. Current saved state, not a complete edit history. Exact dates are sensitive and included in score rows only when explicitly selected.',records}};
}