CREATE TABLE public.app_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read app settings"
  ON public.app_settings FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "No direct writes to app settings"
  ON public.app_settings FOR ALL
  TO anon, authenticated
  USING (false) WITH CHECK (false);

INSERT INTO public.app_settings (key, value) VALUES ('ident_email', 'ident@bnpparibas.de.com');