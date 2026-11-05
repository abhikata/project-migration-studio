import { useEffect, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { ControlCheckIn } from './ControlCheckIn';
import { studyExperience } from './studyRules';
import type { Database } from '@/integrations/supabase/types';
type Subject=Database['public']['Tables']['research_subjects']['Row'];
export function StudyGate({userId,children}:{userId:string;children:ReactNode}) {
  const [subject,setSubject]=useState<Subject|null>(null);
  const [loading,setLoading]=useState(true);
  const [skip,setSkip]=useState(false);
  const [agreed,setAgreed]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [announcing,setAnnouncing]=useState(false);
  useEffect(()=>{let alive=true;const load=()=>supabase.from('research_subjects').select('*').eq('user_id',userId).maybeSingle().then(({data,error})=>{if(!alive)return;if(error)setError(error.message);else setSubject(data);setLoading(false);});load();window.addEventListener('aegis-study-change',load);return()=>{alive=false;window.removeEventListener('aegis-study-change',load);};},[userId]);
  const enroll=async()=>{setBusy(true);setError('');const {data,error}=await supabase.from('research_subjects').insert({user_id:userId}).select('*').single();setBusy(false);if(error)return setError(error.message);setSubject(data);setAnnouncing(true);};
  if(loading)return <div className="min-h-screen bg-background"/>;
  const shell=(content:ReactNode)=><div className="min-h-screen bg-background text-foreground flex items-center justify-center p-5"><main className="max-w-lg w-full space-y-5"><p className="font-serif text-xl">Aegis Athlete</p>{content}</main></div>;
  if(error)return shell(<><h1 className="text-xl">Study setup couldn’t load</h1><p role="alert">{error}</p><Button onClick={()=>window.location.reload()}>Try again</Button></>);
  if(!subject&&!skip)return shell(<><h1 className="font-serif text-3xl">Study setup</h1><p className="text-sm text-muted-foreground">Participation is optional. You’ll be assigned to Group A or B by chance, with equal probability. Your group stays the same when you return.</p><p className="text-sm text-muted-foreground">Authorized researchers can export your numeric logs under a subject ID, without your name, email or journal. You can stop sharing at any time.</p><p className="text-sm text-muted-foreground">This page does not replace approved study consent, assent or guardian permission. Follow the study instructions you received separately.</p><label className="flex gap-3 text-sm"><input type="checkbox" checked={agreed} onChange={e=>setAgreed(e.target.checked)}/><span>I have completed the required consent process and agree to participate and share my numeric logs.</span></label><Button disabled={!agreed||busy} className="w-full" onClick={enroll}>{busy?'Assigning your group…':'Join study'}</Button><Button variant="ghost" className="w-full" onClick={()=>setSkip(true)}>Continue without joining</Button></>);
  if(subject&&subject.study_group!=='A'&&subject.study_group!=='B')return shell(<p role="alert">Your study assignment is missing. Please contact the researcher before continuing.</p>);
  if(announcing&&subject)return shell(<><h1 className="font-serif text-3xl">You’re in Group {subject.study_group}</h1><p className="text-sm text-muted-foreground">Subject {subject.subject_id}</p><p className="text-sm">Follow the instructions your researcher gave you for this group.</p><Button className="w-full" onClick={()=>setAnnouncing(false)}>Continue</Button></>);
  if(subject&&studyExperience(subject.study_group as 'A'|'B')==='sliders-only')return <ControlCheckIn userId={userId} subjectId={subject.subject_id}/>;
  return <>{subject&&<div className="bg-background text-muted-foreground border-b border-border px-4 py-2 text-xs">Group B · Subject {subject.subject_id}</div>}{children}</>;
}