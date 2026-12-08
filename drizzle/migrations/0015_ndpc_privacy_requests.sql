CREATE TABLE public.privacy_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  email text NOT NULL,
  full_name text,
  phone text,
  request_type text NOT NULL CHECK (request_type IN ('access', 'correction', 'erasure', 'restriction', 'objection', 'portability', 'grievance')),
  details text NOT NULL,
  desired_outcome text,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_review', 'resolved')),
  admin_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, UPDATE ON public.privacy_requests TO authenticated;
GRANT ALL ON public.privacy_requests TO service_role;
ALTER TABLE public.privacy_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Readers view own privacy requests" ON public.privacy_requests
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins update privacy requests" ON public.privacy_requests
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.submit_privacy_request(
  _email text,
  _full_name text,
  _phone text,
  _request_type text,
  _details text,
  _desired_outcome text DEFAULT NULL
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid uuid := auth.uid();
  clean_email text := lower(trim(_email));
  request_id uuid;
BEGIN
  IF uid IS NOT NULL THEN
    clean_email := lower(coalesce(auth.jwt() ->> 'email', ''));
  END IF;
  IF clean_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' OR length(clean_email) > 254 THEN
    RAISE EXCEPTION 'Enter a valid email address.';
  END IF;
  IF _request_type NOT IN ('access', 'correction', 'erasure', 'restriction', 'objection', 'portability', 'grievance') THEN
    RAISE EXCEPTION 'Choose a valid request type.';
  END IF;
  IF length(trim(_details)) < 20 OR length(_details) > 5000 THEN
    RAISE EXCEPTION 'Describe your request in 20 to 5000 characters.';
  END IF;
  IF length(coalesce(_full_name, '')) > 100 OR length(coalesce(_phone, '')) > 40 OR length(coalesce(_desired_outcome, '')) > 2000 THEN
    RAISE EXCEPTION 'One of the fields is too long.';
  END IF;
  IF (SELECT count(*) FROM public.privacy_requests WHERE email = clean_email AND created_at > now() - interval '1 hour') >= 3 THEN
    RAISE EXCEPTION 'Too many requests. Please wait an hour or email ummatanko@gmail.com.';
  END IF;
  INSERT INTO public.privacy_requests (user_id, email, full_name, phone, request_type, details, desired_outcome)
  VALUES (uid, clean_email, nullif(trim(_full_name), ''), nullif(trim(_phone), ''), _request_type, trim(_details), nullif(trim(_desired_outcome), ''))
  RETURNING id INTO request_id;
  RETURN request_id;
END;
$$;

REVOKE ALL ON FUNCTION public.submit_privacy_request(text, text, text, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_privacy_request(text, text, text, text, text, text) TO anon, authenticated, service_role;