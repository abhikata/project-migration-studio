import { useEffect, useState, type ReactNode, type FormEvent } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Button } from '@/components/ui/button';

export const TERMS_VERSION = "2026-10-research-v1";

type Stage = "loading" | "signed-out" | "needs-consent" | "ready";

export function AccountGate({ children }: { children: (user: User) => ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [stage, setStage] = useState<Stage>("loading");

  useEffect(() => {
    const originalFetch=window.fetch.bind(window);
    window.fetch=async (input,init)=>{
      const url=new URL(input instanceof Request?input.url:String(input),window.location.origin);
      if(url.origin!==window.location.origin||!url.pathname.startsWith('/api/'))return originalFetch(input,init);
      const {data}=await supabase.auth.getSession();
      const headers=new Headers(input instanceof Request?input.headers:init?.headers);
      if(data.session)headers.set('Authorization',`Bearer ${data.session.access_token}`);
      return originalFetch(input,{...init,headers});
    };
    const check = async (u: User | null) => {
      setUser(u);
      if (!u) return setStage("signed-out");
      const { data } = await supabase.from("consents").select("user_id").eq("user_id", u.id).maybeSingle();
      setStage(data ? "ready" : "needs-consent");
    };
    supabase.auth.getUser().then(({ data }) => check(data.user));
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT") check(session?.user ?? null);
    });
    return () => {sub.subscription.unsubscribe();window.fetch=originalFetch;};
  }, []);

  if (stage === "loading") return <div className="min-h-screen bg-background" />;
  if (stage === "signed-out") return <SignIn />;
  if (stage === "needs-consent" && user) return <Consent user={user} onDone={() => setStage("ready")} />;
  return <>{user && children(user)}</>;
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-8 space-y-5">{children}</div>
    </div>
  );
}

function SignIn() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const res =
      mode === "in"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
    setBusy(false);
    if (res.error) return setMsg(res.error.message);
    if (mode === "up" && !res.data.session) setMsg("Check your email for a link to finish signing up.");
  };

  const google = async () => {
    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
    if (r.error) setMsg(r.error.message);
  };

  return (
    <Shell>
      <div>
        <h1 className="text-2xl font-semibold">Aegis Athlete</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {mode === "in" ? "Sign in to pick up where you left off." : "Make an account so your check-ins are saved."}
        </p>
      </div>
      <Button type="button" variant="outline" onClick={google} className="w-full">
        Continue with Google
      </Button>
      <Button type="button" variant="outline" className="w-full" onClick={async()=>{const r=await lovable.auth.signInWithOAuth('lovable',{redirect_uri:window.location.origin});if(r.error)setMsg(r.error.message);}}>Continue with Lovable</Button>
      <div className="text-xs text-center text-muted-foreground">or use email</div>
      <form onSubmit={submit} className="space-y-3">
        <input type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
        <input type="password" required minLength={8} placeholder="Password (8+ characters)" value={password}
          onChange={(e) => setPassword(e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
        <button disabled={busy} className="w-full rounded-md bg-primary text-primary-foreground py-2 text-sm font-medium disabled:opacity-60">
          {mode === "in" ? "Sign in" : "Create account"}
        </button>
      </form>
      {msg && <p className="text-sm text-muted-foreground">{msg}</p>}
      <button type="button" onClick={() => setMode(mode === "in" ? "up" : "in")} className="text-sm underline text-muted-foreground">
        {mode === "in" ? "New here? Create an account" : "Already have an account? Sign in"}
      </button>
    </Shell>
  );
}

function Consent({ user, onDone }: { user: User; onDone: () => void }) {
  const [agreed, setAgreed] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const accept = async () => {
    const { error } = await supabase.from("consents").insert({ user_id: user.id, terms_version: TERMS_VERSION });
    if (error) return setErr(error.message);
    onDone();
  };

  return (
    <Shell>
      <h1 className="text-xl font-semibold">Before you start</h1>
      <div className="text-sm text-muted-foreground space-y-3">
        <p>Aegis is part of a student research study on athlete stress and recovery.</p>
        <p>Your check-ins, journal, sleep, habits and meals are saved to your account. Study sharing is a separate, optional choice inside the app. Authorized researchers can export numeric logs under subject IDs only after you opt in.</p>
        <p>This is draft information, not an approved research consent form. Real participant enrollment needs mentor review and any required ethics approval, participant assent and documented guardian permission.</p>
        <p>You can stop at any time. If you're under 18, a parent or guardian needs to agree too.</p>
        <p>This app is not medical care. If you're in crisis, call or text 988.</p>
      </div>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-1" />
        <span>I've read this and agree to account data storage. This does not enroll me in the study.</span>
      </label>
      <button disabled={!agreed} onClick={accept} className="w-full rounded-md bg-primary text-primary-foreground py-2 text-sm font-medium disabled:opacity-50">
        Continue
      </button>
      {err && <p className="text-sm text-destructive">{err}</p>}
      <button type="button" onClick={() => supabase.auth.signOut()} className="text-sm underline text-muted-foreground">Sign out</button>
    </Shell>
  );
}
