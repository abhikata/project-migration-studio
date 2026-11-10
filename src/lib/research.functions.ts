import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import {z} from 'zod';

export const researchAccess = createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async ({context}) => {
  const {data,error} = await context.supabase.from('user_roles').select('role').eq('user_id',context.userId);
  if (error) throw error;
  return {allowed: data?.some(r => r.role==='admin' || r.role==='researcher') ?? false};
});
export const exportResearch = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:{includeDates:boolean})=>z.object({includeDates:z.boolean()}).parse(input)).handler(async ({context,data}) => {
  const {requireResearcher,buildResearchDataset}=await import('./researchDataset.server');
  await requireResearcher(context.supabase,context.userId);
  const result=await buildResearchDataset(data.includeDates);
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const {error}=await supabaseAdmin.from('research_export_audit').insert({researcher_id:context.userId,subject_count:result.subjectCount,record_count:result.recordCount});
  if(error)throw error;return result;
});
export const exportResearchToSheets=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:{includeDates:boolean})=>z.object({includeDates:z.boolean()}).parse(input)).handler(async({context,data})=>{
  const {requireResearcher,buildResearchDataset}=await import('./researchDataset.server');
  await requireResearcher(context.supabase,context.userId);
  const result=await buildResearchDataset(data.includeDates);
  const workspaceKey=process.env['LOVABLE_API_KEY'];const connectionKey=process.env['GOOGLE_SHEETS_API_KEY'];
  if(!workspaceKey||!connectionKey)throw new Error('Google Sheets connection is not configured.');
  const call=async(path:string,body:object)=>{
    const response=await fetch(`https://connector-gateway.lovable.dev/google_sheets/v4${path}`,{method:'POST',headers:{Authorization:`Bearer ${workspaceKey}`,'X-Connection-Api-Key':connectionKey,'Content-Type':'application/json'},body:JSON.stringify(body)});
    if(!response.ok){const text=await response.text();console.error(`Sheets export [${response.status}]: ${text}`);throw new Error(`Google Sheets export failed [${response.status}]: ${text}`);}return response.json();
  };
  const created=await call('/spreadsheets',{properties:{title:`Aegis study — ${new Date().toISOString().slice(0,10)}`},sheets:[{properties:{title:'Daily check-ins',gridProperties:{rowCount:Math.max(result.values.length+10,1000),columnCount:12,frozenRowCount:1}}},{properties:{title:'Saved data',gridProperties:{rowCount:Math.max(result.recordCount+10,1000),columnCount:5,frozenRowCount:1}}},{properties:{title:'Calendar events',gridProperties:{rowCount:Math.max(result.calendarValues.length+10,1000),columnCount:7,frozenRowCount:1}}},{properties:{title:'Notes'}}]});
  const id=typeof created.spreadsheetId==='string'?created.spreadsheetId:null;if(!id)throw new Error('Google Sheets did not return a spreadsheet.');
  await call(`/spreadsheets/${id}/values:batchUpdate`,{valueInputOption:'RAW',data:[{range:"'Daily check-ins'!A1:L"+result.values.length,values:result.values},{range:"'Calendar events'!A1:G"+result.calendarValues.length,values:result.calendarValues},{range:"'Saved data'!A1:E"+(result.recordCount+1),values:[['Subject_ID','Study_Group','Data_Kind','Updated_Study_Day','Data_JSON'],...result.dataset.records.map(r=>[r.subject_id,r.study_group,r.kind,r.updated_study_day,JSON.stringify(r.data)])]},{range:'Notes!A1:A3',values:[[result.dataset.limitations],['Score: custom Aegis weighted heuristic; not validated Laurent PRS.'],['Each export creates a new snapshot; withdrawn participants are excluded from future exports, not previous snapshots.']]}]});
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const {error}=await supabaseAdmin.from('research_export_audit').insert({researcher_id:context.userId,subject_count:result.subjectCount,record_count:result.recordCount});if(error)throw error;
  return {url:`https://docs.google.com/spreadsheets/d/${id}/edit`,subjectCount:result.subjectCount,checkInCount:result.checkInCount};
});