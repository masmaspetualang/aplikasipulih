-- Let superadmins attach a profile to an existing Supabase Auth account that
-- does not yet have a public.profiles row.
CREATE OR REPLACE FUNCTION public.admin_create_profile(
  p_email TEXT,
  p_full_name TEXT,
  p_role TEXT DEFAULT 'patient'
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_user_id UUID;
  v_email TEXT;
  v_role public.user_role;
BEGIN
  IF auth.uid() IS NULL OR public.get_my_role() IS DISTINCT FROM 'superadmin' THEN
    RAISE EXCEPTION 'Only a superadmin can create a profile.' USING ERRCODE = '42501';
  END IF;
  IF nullif(trim(p_email), '') IS NULL OR nullif(trim(p_full_name), '') IS NULL THEN
    RAISE EXCEPTION 'Email and full name are required.' USING ERRCODE = '22023';
  END IF;
  IF p_role IS NULL OR p_role NOT IN ('patient', 'admin', 'superadmin') THEN
    RAISE EXCEPTION 'Invalid profile role.' USING ERRCODE = '22023';
  END IF;

  v_role := p_role::public.user_role;
  SELECT u.id, u.email INTO v_user_id, v_email
  FROM auth.users u
  WHERE lower(u.email) = lower(trim(p_email))
  LIMIT 1;
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'No Supabase Auth account exists for that email. Create the account first.'
      USING ERRCODE = '22023';
  END IF;
  IF EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = v_user_id) THEN
    RAISE EXCEPTION 'A profile already exists for that Auth account.' USING ERRCODE = '23505';
  END IF;

  INSERT INTO public.profiles (id, role, full_name, email)
  VALUES (v_user_id, v_role, trim(p_full_name), v_email);
  RETURN v_user_id;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_create_profile(TEXT, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_create_profile(TEXT, TEXT, TEXT) TO authenticated;

-- Bulk deletion is available only through this role-checked database function.
CREATE OR REPLACE FUNCTION public.admin_delete_all_quiz_attempts()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_deleted INTEGER;
BEGIN
  IF auth.uid() IS NULL OR (
    public.get_my_role() IS DISTINCT FROM 'admin'
    AND public.get_my_role() IS DISTINCT FROM 'superadmin'
  ) THEN
    RAISE EXCEPTION 'Only an admin can delete quiz attempts.' USING ERRCODE = '42501';
  END IF;

  DELETE FROM public.quiz_attempts;
  GET DIAGNOSTICS v_deleted = ROW_COUNT;
  RETURN v_deleted;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_delete_all_quiz_attempts() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_delete_all_quiz_attempts() TO authenticated;

NOTIFY pgrst, 'reload schema';
