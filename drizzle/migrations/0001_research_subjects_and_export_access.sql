CREATE TABLE public.user_roles (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, role text NOT NULL CHECK (role IN ('researcher','admin')), UNIQUE(user_id,role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read own roles" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid()=user_id);
CREATE TABLE public.research_subjects (
 user_id uuid PRIMARY KEY, subject_id uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(), enrolled_at timestamptz NOT NULL DEFAULT now(), consent_version text NOT NULL DEFAULT 'research-draft-v1', withdrawn_at timestamptz
);
GRANT SELECT, INSERT, UPDATE ON public.research_subjects TO authenticated;
GRANT ALL ON public.research_subjects TO service_role;
ALTER TABLE public.research_subjects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own subject read" ON public.research_subjects FOR SELECT TO authenticated USING (user_id=auth.uid());
CREATE POLICY "own subject enroll" ON public.research_subjects FOR INSERT TO authenticated WITH CHECK (user_id=auth.uid() AND withdrawn_at IS NULL AND exists(select 1 from public.consents where user_id=auth.uid()));
CREATE POLICY "own subject withdraw" ON public.research_subjects FOR UPDATE TO authenticated USING(user_id=auth.uid()) WITH CHECK(user_id=auth.uid());
CREATE FUNCTION public.protect_subject_identity() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN IF NEW.subject_id IS DISTINCT FROM OLD.subject_id OR NEW.enrolled_at IS DISTINCT FROM OLD.enrolled_at OR NEW.consent_version IS DISTINCT FROM OLD.consent_version THEN RAISE EXCEPTION 'Subject identity cannot change'; END IF; RETURN NEW; END $$;
CREATE TRIGGER immutable_subject_identity BEFORE UPDATE ON public.research_subjects FOR EACH ROW EXECUTE FUNCTION public.protect_subject_identity();
CREATE TABLE public.research_export_audit (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), researcher_id uuid NOT NULL, exported_at timestamptz NOT NULL DEFAULT now(), subject_count integer NOT NULL, record_count integer NOT NULL
);
GRANT ALL ON public.research_export_audit TO service_role;
ALTER TABLE public.research_export_audit ENABLE ROW LEVEL SECURITY;