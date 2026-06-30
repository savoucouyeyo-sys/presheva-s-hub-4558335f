
-- Leads table: persists partial + complete onboarding submissions
CREATE TABLE public.leads (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  application_id TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'incomplete', -- 'incomplete' | 'complete'
  first_name TEXT,
  last_name TEXT,
  email TEXT,
  phone TEXT,
  salutation TEXT,
  birth_date TEXT,
  birth_place TEXT,
  nationality TEXT,
  street TEXT,
  house_number TEXT,
  zip TEXT,
  city TEXT,
  country TEXT,
  account_type TEXT,
  product TEXT,
  term INTEGER,
  amount NUMERIC,
  origin TEXT,
  ip TEXT,
  ip_country TEXT,
  last_step TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ
);

CREATE INDEX leads_status_idx ON public.leads(status);
CREATE INDEX leads_created_at_idx ON public.leads(created_at DESC);

-- Page views: one row per unique visitor per day
CREATE TABLE public.page_views (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  visitor_hash TEXT NOT NULL,
  view_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (visitor_hash, view_date)
);

CREATE INDEX page_views_created_at_idx ON public.page_views(created_at DESC);

-- RLS: lock down. Only edge functions (service role) read/write.
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_views ENABLE ROW LEVEL SECURITY;

-- No policies = no anon/auth access. Service role bypasses RLS.

-- updated_at trigger
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;

CREATE TRIGGER leads_set_updated_at
BEFORE UPDATE ON public.leads
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
