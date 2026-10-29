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
  const skipNext = useRef(true);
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
        if (error) { setError(error.message); return; }
        if (data) {
          skipNext.current = true;
          setValue(data.data as T);
        }
        setLoaded(true);
      });
    return () => {
      alive = false;
    };
  }, [userId, kind]);

  useEffect(() => {
    if (!loaded) return;
    if (skipNext.current) {
      skipNext.current = false;
      return;
    }
    const t = setTimeout(() => {
      setSaving(true);
      supabase
        .from("user_data")
        .upsert({ user_id: userId, kind, data: value as unknown as Json, updated_at: new Date().toISOString() })
        .then(({ error }) => { setSaving(false); setError(error?.message ?? null); });
    }, 200);
    return () => clearTimeout(t);
  }, [value, loaded, userId, kind]);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent('aegis-save-status', { detail: { kind, error, saving } }));
  }, [kind, error, saving]);
  return [value, setValue, loaded];
}
