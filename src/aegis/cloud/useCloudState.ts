import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";

/** State that loads from and saves to the signed-in user's account. */
export function useCloudState<T>(userId: string, kind: string, initial: T): [T, Dispatch<SetStateAction<T>>, boolean] {
  const [value, setValue] = useState<T>(initial);
  const [loaded, setLoaded] = useState(false);
  const skipNext = useRef(true);

  useEffect(() => {
    let alive = true;
    supabase
      .from("user_data")
      .select("data")
      .eq("user_id", userId)
      .eq("kind", kind)
      .maybeSingle()
      .then(({ data }) => {
        if (!alive) return;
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
      supabase
        .from("user_data")
        .upsert({ user_id: userId, kind, data: value as unknown as Json, updated_at: new Date().toISOString() })
        .then(({ error }) => error && console.error("Save failed", kind, error.message));
    }, 800);
    return () => clearTimeout(t);
  }, [value, loaded, userId, kind]);

  return [value, setValue, loaded];
}
