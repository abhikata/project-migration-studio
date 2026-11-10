import { useEffect, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { supabase } from '@/integrations/supabase/client';
import { researchAccess } from '@/lib/research.functions';
import { Button } from '@/components/ui/button';
import { LogOut, Download } from 'lucide-react';
import {InstallApp} from './InstallApp';

export function AccountTools({userId,onResearch,onAccess}:{userId:string;onResearch:()=>void;onAccess:(allowed:boolean)=>void}) {
  const access=useServerFn(researchAccess);
  const [allowed,setAllowed]=useState(false);
  const [subject,setSubject]=useState<{subject_id:string;withdrawn_at:string|null}|null>(null);
  const [msg,setMsg]=useState('');
  const [saving,setSaving]=useState(false);
  const [errors,setErrors]=useState<Record<string,string>>({});
  const [pending,setPending]=useState<Record<string,boolean>>({});
  useEffect(()=>{
    access().then(r=>{setAllowed(r.allowed);onAccess(r.allowed);}).catch(()=>onAccess(false));
    supabase.from('research_subjects').select('subject_id,withdrawn_at').eq('user_id',userId).maybeSingle().then(({data,error})=>{setSubject(data);if(error)setMsg(error.message);});
    const listener=(e:Event)=>{const d=(e as CustomEvent).detail;setErrors(old=>({...old,[d.kind]:d.error??''}));setPending(old=>({...old,[d.kind]:d.saving}));};
    window.addEventListener('aegis-save-status',listener);
    return ()=>window.removeEventListener('aegis-save-status',listener);
  },[userId]);
  const enroll=async()=>{
    setSaving(true);
    const {data,error}=await supabase.from('research_subjects').upsert({user_id:userId,withdrawn_at:null},{onConflict:'user_id'}).select('subject_id,withdrawn_at').single();
    setSaving(false); if(error)return setMsg(error.message);setSubject(data);setMsg('Study sharing enabled.');window.dispatchEvent(new Event('aegis-study-change'));
  };
  const withdraw=async()=>{
    const {error}=await supabase.from('research_subjects').update({withdrawn_at:new Date().toISOString()}).eq('user_id',userId);
    if(error)return setMsg(error.message);setSubject(old=>old?{...old,withdrawn_at:new Date().toISOString()}:null);setMsg('Excluded from future research exports. Earlier downloads cannot be recalled.');
  };
  const saveErrors=Object.values(errors).filter(Boolean);
  const isPending=Object.values(pending).some(Boolean);
  return <section className="border-b border-border bg-background text-foreground px-4 py-3">
    <div className="max-w-7xl mx-auto flex flex-wrap items-center gap-3 text-xs">
      <span role="status">{saveErrors.length?'Not saved — '+saveErrors[0]:isPending?'Saving…':'Account saving on'}</span>
      {allowed&&<Button size="sm" variant="outline" onClick={onResearch}><Download/>Research exports</Button>}
      <InstallApp/>
      <Button className="ml-auto" size="sm" variant="ghost" disabled={isPending||saveErrors.length>0} onClick={()=>supabase.auth.signOut()}><LogOut/>Sign out</Button>
    </div>
    <details className="max-w-7xl mx-auto mt-2 text-xs">
      <summary className="cursor-pointer">Study sharing {subject&&!subject.withdrawn_at?'· enrolled':'· optional'}</summary>
      <div className="mt-3 space-y-3 max-w-2xl">
        <p>Your numeric logs can be shared with authorized researchers under a stable subject ID. Names, emails and journals are excluded. Participation is optional. Do not enroll real participants until your mentor has approved the study information and required consent documents, including guardian permission for minors.</p>
        {subject&&!subject.withdrawn_at?<><p>Subject {subject.subject_id}</p><Button size="sm" variant="outline" onClick={withdraw}>Stop study sharing</Button></>:<Button size="sm" disabled={saving} onClick={enroll}>I agree to share my numeric logs for the study</Button>}
        {msg&&<p role="status">{msg}</p>}
      </div>
    </details>
  </section>;
}