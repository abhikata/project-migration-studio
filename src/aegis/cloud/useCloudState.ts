import { useEffect, useRef, useState, createContext, useContext, type Dispatch, type SetStateAction } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
export const CloudUserContext = createContext('');
export function useAccountState<T>(kind: string, initial: T) {
  return useCloudState(useContext(CloudUserContext), kind, initial);
}

/** State that loads from and saves to the signed-in user's account. */
export function useCloudState<T>(userId: string, kind: string, initial: T): [T, Dispatch<SetStateAction<T>>, boolean] {
  const [value, setValue] = useState<T>(initial);
  const [loaded, setLoaded] = useState(false);
  const latest = useRef(value);
  const dirty = useRef(false);
  const writes = useRef(Promise.resolve());
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    supabase
      .from("user_data")
      .select("data")
      .eq("user_id", userId)
      .eq("kind", kind)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!alive) return;
        if (error) { setError(error.message);window.dispatchEvent(new CustomEvent('aegis-load-error',{detail:{kind,error:error.message}})); return; }
        if (data) {
          setValue(data.data as T);
          latest.current=data.data as T;
        }
        setLoaded(true);
      });
    return () => {
      alive = false;
    };
  }, [userId, kind]);

  const update:Dispatch<SetStateAction<T>>=(action)=>{
    if(!loaded||!userId)return;
    const next=typeof action==='function'?(action as (previous:T)=>T)(latest.current):action;
    latest.current=next;dirty.current=true;setValue(next);setSaving(true);
    window.dispatchEvent(new CustomEvent('aegis-save-status',{detail:{kind,saving:true,error:null}}));
    writes.current=writes.current.then(async()=>{
      const {error}=await supabase.from('user_data').upsert({user_id:userId,kind,data:next as unknown as NonNullable<Json>,updated_at:new Date().toISOString()});
      if(latest.current===next){setError(error?.message??null);dirty.current=!!error;setSaving(false);}
    }).catch(e=>{if(latest.current===next){dirty.current=true;setError(e instanceof Error?e.message:'Save failed');setSaving(false);}});
  };
  useEffect(()=>{
    const warn=(event:BeforeUnloadEvent)=>{if(!dirty.current)return;event.preventDefault();};
    window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);
  },[]);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent('aegis-save-status', { detail: { kind, error, saving } }));
  }, [kind, error, saving]);
  return [value, update, loaded];
}
