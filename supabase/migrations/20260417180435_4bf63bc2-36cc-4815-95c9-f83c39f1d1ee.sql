ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS tracking_id uuid DEFAULT gen_random_uuid();

UPDATE public.leads
SET tracking_id = gen_random_uuid()
WHERE tracking_id IS NULL;

ALTER TABLE public.leads
ALTER COLUMN tracking_id SET NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'leads_tracking_id_key'
      AND conrelid = 'public.leads'::regclass
  ) THEN
    ALTER TABLE public.leads
    ADD CONSTRAINT leads_tracking_id_key UNIQUE (tracking_id);
  END IF;
END $$;

ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'leads'
      AND policyname = 'No direct access to leads'
  ) THEN
    CREATE POLICY "No direct access to leads"
    ON public.leads
    FOR ALL
    USING (false)
    WITH CHECK (false);
  END IF;
END $$;