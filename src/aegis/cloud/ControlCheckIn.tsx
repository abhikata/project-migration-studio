import { useEffect, useState } from 'react';
import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { calculateBalanceScore, SCORE_VERSION, type RecoveryInputs } from './recoveryScore';
import type { DailyCheckIn } from '../types';
import { localDay, doneToday } from './studyDay';
import {InstallApp} from './InstallApp';

const fields: {key:keyof RecoveryInputs;label:string;min:number;max:number;step:number}[] = [
  {key:'sleepHours',label:'Sleep hours',min:0,max:12,step:.5},
  {key:'sleepQuality',label:'Sleep quality',min:1,max:10,step:1},
  {key:'academicStress',label:'School and life stress',min:1,max:10,step:1},
  {key:'muscleSoreness',label:'Body tension',min:1,max:10,step:1},
  {key:'boundaryIntegrity',label:'Work and life boundaries',min:1,max:10,step:1},
  {key:'moodRating',label:'Mood',min:1,max:10,step:1},
];
export function ControlCheckIn({userId,subjectId}:{userId:string;subjectId:string}) {
  const [inputs,setInputs]=useState<RecoveryInputs>({sleepHours:7.5,sleepQuality:7,academicStress:6,muscleSoreness:4,boundaryIntegrity:7,moodRating:7});
  const [rows,setRows]=useState<DailyCheckIn[]>([]);
  const [loaded,setLoaded]=useState(false);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  useEffect(()=>{let alive=true;supabase.from('user_data').select('data').eq('user_id',userId).eq('kind','checkIns').maybeSingle().then(({data,error})=>{
    if(!alive)return;
    if(error){setMessage(error.message);return;}
    const saved=Array.isArray(data?.data)?data.data as unknown as DailyCheckIn[]:[];
    setRows(saved);const last=saved.at(-1);if(last)setInputs({sleepHours:last.sleepHours,sleepQuality:last.sleepQuality,academicStress:last.academicStress,muscleSoreness:last.muscleSoreness,moodRating:last.moodRating,boundaryIntegrity:last.boundaryIntegrity??7});setLoaded(true);
  });return()=>{alive=false;};},[userId]);
  const score=calculateBalanceScore(inputs);
  const save=async()=>{
    setBusy(true);setMessage('');
    const date=localDay();
    const row:DailyCheckIn={...inputs,id:crypto.randomUUID(),date,prs:score,scoreVersion:SCORE_VERSION,trainingIntensityRpe:inputs.muscleSoreness,journalText:'',prescriptions:[]};
    const next=[...rows.filter(r=>r.date!==date),row];
    const {error}=await supabase.from('user_data').upsert({user_id:userId,kind:'checkIns',data:next as unknown as NonNullable<import('@/integrations/supabase/types').Json>,updated_at:new Date().toISOString()});
    setBusy(false);if(error)return setMessage('Not saved — '+error.message);setRows(next);setMessage('Check-in saved.');
  };
  return <div className="min-h-screen bg-background text-foreground">
    <header className="border-b border-border px-5 py-4 flex flex-wrap items-center justify-between gap-3"><span className="font-serif text-xl">Aegis Athlete</span><InstallApp/><Button variant="ghost" size="sm" disabled={busy} onClick={()=>supabase.auth.signOut()}><LogOut/>Sign out</Button></header>
    <main className="max-w-xl mx-auto px-5 py-8 space-y-7">
      <div><p className="text-sm text-muted-foreground break-words">Group A · Subject {subjectId}</p><h1 className="font-serif text-3xl mt-3">Daily check-in</h1></div>
      {loaded&&doneToday(rows)?<section role="status" className="border-y border-border py-10 space-y-3"><h2 className="font-serif text-3xl">Done for the day</h2><p>Thank you for participating!</p></section>:<><div className="space-y-6">{fields.map(f=><label key={f.key} className="block space-y-2"><span className="flex justify-between gap-3 text-sm"><span>{f.label}</span><output className="tabular-nums">{inputs[f.key]}{f.key==='sleepHours'?' h':' / 10'}</output></span><input className="w-full accent-primary" aria-label={f.label} type="range" min={f.min} max={f.max} step={f.step} value={inputs[f.key]} disabled={!loaded||busy} onChange={e=>{setInputs(old=>({...old,[f.key]:Number(e.target.value)}));setMessage('');}}/></label>)}</div>
      <div className="border-t border-border pt-5 flex justify-between items-end"><span className="text-sm">Aegis balance score</span><output className="font-serif text-4xl tabular-nums">{score}<span className="text-base text-muted-foreground"> / 10</span></output></div>
      <p className="text-xs text-muted-foreground">Custom Aegis estimate, not a validated PRS measure.</p>
      <Button className="w-full" disabled={!loaded||busy} onClick={save}>{busy?'Saving…':'Save check-in'}</Button>
      </>}
      {message&&<p role="status" className="text-sm">{message}</p>}
      <details className="text-xs text-muted-foreground"><summary>Study participation</summary><Button variant="outline" size="sm" className="mt-3" onClick={async()=>{if(!window.confirm('Stop sharing your data with the study? Your group will remain unchanged.'))return;const {error}=await supabase.from('research_subjects').update({withdrawn_at:new Date().toISOString()}).eq('user_id',userId);setMessage(error?error.message:'Excluded from future study exports. Earlier downloads cannot be recalled.');}}>Stop study sharing</Button></details>
    </main>
  </div>;
}