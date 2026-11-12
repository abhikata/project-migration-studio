import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database, Json } from '@/integrations/supabase/types';
import { csvCell } from '@/aegis/cloud/researchExport';
import { projectResearchData, studyDay } from '@/aegis/cloud/researchProjection';
export async function requireResearcher(client:SupabaseClient<Database>,userId:string) {
  const {data,error}=await client.from('user_roles').select('role').eq('user_id',userId);
  if(error||!data?.some(r=>r.role==='admin'||r.role==='researcher'))throw new Error('Researcher access required.');
}
export async function buildResearchDataset(includeDates:boolean) {
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const records:{subject_id:string;study_group:string|null;kind:string;updated_study_day:number|null;data:Json}[]=[];
  const calendar:(string|number|boolean|null)[][]=[];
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
        if(s.study_group==='A'&&row.kind!=='checkIns')continue;
        const safe=projectResearchData(row.kind,row.data,s.enrolled_at,includeDates) as Json;
        records.push({subject_id:s.subject_id,study_group:s.study_group,kind:row.kind,updated_study_day:studyDay(row.updated_at,s.enrolled_at),data:safe});
        if(row.kind==='calendarEvents'&&Array.isArray(row.data))for(const raw of row.data){
          if(!raw||typeof raw!=='object'||Array.isArray(raw))continue;
          const e=raw as Record<string,Json|undefined>;
          calendar.push([s.subject_id,s.study_group,includeDates&&studyDay(e['date'],s.enrolled_at)!==null?String(e['date']).slice(0,10):null,studyDay(e['date'],s.enrolled_at),typeof e['category']==='string'&&['workout','study','recovery','meal'].includes(e['category'])?e['category']:null,typeof e['durationMinutes']==='number'?e['durationMinutes']:null,typeof e['completed']==='boolean'?e['completed']:null]);
        }
        if(row.kind==='checkIns'&&Array.isArray(row.data))for(const raw of row.data){
          if(!raw||typeof raw!=='object'||Array.isArray(raw))continue;
          const c=raw as Record<string,Json|undefined>;
          const number=(key:string)=>typeof c[key]==='number'?c[key] as number:null;
          daily.push([s.subject_id,s.study_group,includeDates&&studyDay(c['date'],s.enrolled_at)!==null?String(c['date']).slice(0,10):null,studyDay(c['date'],s.enrolled_at),number('prs'),number('sleepHours'),number('sleepQuality'),number('moodRating'),number('academicStress'),number('muscleSoreness'),number('boundaryIntegrity'),c['scoreVersion']==='aegis-balance-v1'?'aegis-balance-v1':'legacy-unversioned']);
        }
      }
    }if(subjects.length<500)break;
  }
  const headers=['Subject_ID','Study_Group','Calendar_Date','Study_Day','Aegis_Balance_Score','Sleep_Hours','Sleep_Quality','Mood','Academic_Stress','Muscle_Soreness','Boundaries','Score_Version'];
  const values=[headers,...daily];
  const calendarValues=[['Subject_ID','Study_Group','Calendar_Date','Study_Day','Category','Duration_Minutes','Completed'],...calendar];
  return {subjectCount,recordCount:records.length,checkInCount:daily.length,values,calendarValues,csv:values.map(r=>r.map(csvCell).join(',')).join('\r\n'),dataset:{exportVersion:'aegis-research-v3',limitations:'Pseudonymous data, not certified anonymous or HIPAA compliant. Free text and personal identifiers excluded; unreviewed fields are omitted. Current saved state, not a complete edit history. Relative study days are always included; exact calendar dates only when selected.',checkIns:values,calendarEvents:calendarValues,records}};
}