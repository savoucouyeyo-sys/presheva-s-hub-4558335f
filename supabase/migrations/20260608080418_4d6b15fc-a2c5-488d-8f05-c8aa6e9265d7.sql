
REVOKE EXECUTE ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;

CREATE POLICY "No direct access to page views"
ON public.page_views
FOR ALL
TO public
USING (false)
WITH CHECK (false);
