-- Keep the answer key used for each attempt private and immutable for review.
CREATE TABLE IF NOT EXISTS public.quiz_attempt_answer_keys (
  attempt_id UUID NOT NULL REFERENCES public.quiz_attempts(id) ON DELETE CASCADE,
  question_id UUID NOT NULL,
  position INTEGER NOT NULL,
  question TEXT NOT NULL,
  options JSONB NOT NULL,
  answer_key CHAR(1) NOT NULL CHECK (answer_key IN ('A', 'B', 'C', 'D')),
  PRIMARY KEY (attempt_id, question_id)
);

ALTER TABLE public.quiz_attempt_answer_keys ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.quiz_attempt_answer_keys FROM anon, authenticated, PUBLIC;

CREATE OR REPLACE FUNCTION public.snapshot_quiz_attempt_answer_keys()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.quiz_attempt_answer_keys (
    attempt_id, question_id, position, question, options, answer_key
  )
  SELECT NEW.id, q.id, q.position, q.question, q.options, k.answer_key
  FROM public.quiz_questions q
  JOIN public.quiz_answer_keys k ON k.question_id = q.id
  WHERE q.quiz_id = NEW.quiz_id;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS snapshot_quiz_attempt_answer_keys ON public.quiz_attempts;
CREATE TRIGGER snapshot_quiz_attempt_answer_keys
  AFTER INSERT ON public.quiz_attempts
  FOR EACH ROW EXECUTE FUNCTION public.snapshot_quiz_attempt_answer_keys();

-- Backfill reviews for attempts that predate this migration.
INSERT INTO public.quiz_attempt_answer_keys (
  attempt_id, question_id, position, question, options, answer_key
)
SELECT a.id, q.id, q.position, q.question, q.options, k.answer_key
FROM public.quiz_attempts a
JOIN public.quiz_questions q ON q.quiz_id = a.quiz_id
JOIN public.quiz_answer_keys k ON k.question_id = q.id
ON CONFLICT (attempt_id, question_id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.get_quiz_attempt_review(p_attempt_id UUID)
RETURNS TABLE (
  question_id UUID,
  question_position INTEGER,
  question TEXT,
  options JSONB,
  selected_answer TEXT,
  correct_answer TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_patient_id UUID := auth.uid();
BEGIN
  IF v_patient_id IS NULL OR public.get_my_role() IS DISTINCT FROM 'patient' THEN
    RAISE EXCEPTION 'Only an authenticated patient can review a quiz attempt.'
      USING ERRCODE = '42501';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.quiz_attempts a
    WHERE a.id = p_attempt_id AND a.patient_id = v_patient_id
  ) THEN
    RAISE EXCEPTION 'Quiz attempt was not found.' USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT snapshot.question_id, snapshot.position, snapshot.question, snapshot.options,
         a.answers ->> snapshot.question_id::TEXT,
         btrim(snapshot.answer_key::TEXT)
  FROM public.quiz_attempts a
  JOIN public.quiz_attempt_answer_keys snapshot
    ON snapshot.attempt_id = a.id
  WHERE a.id = p_attempt_id AND a.patient_id = v_patient_id
  ORDER BY snapshot.position;
END;
$$;

REVOKE ALL ON FUNCTION public.get_quiz_attempt_review(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_quiz_attempt_review(UUID) TO authenticated;

NOTIFY pgrst, 'reload schema';
