-- Allow only admins and superadmins to remove a patient's quiz attempt.
DROP POLICY IF EXISTS "Admins can delete quiz attempts" ON public.quiz_attempts;
CREATE POLICY "Admins can delete quiz attempts"
  ON public.quiz_attempts FOR DELETE
  USING (public.get_my_role() IN ('admin', 'superadmin'));

GRANT DELETE ON public.quiz_attempts TO authenticated;
REVOKE DELETE ON public.quiz_attempts FROM anon;
