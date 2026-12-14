CREATE FUNCTION public.save_student(
  _id uuid,
  _full_name text,
  _phone text,
  _active boolean,
  _lesson_ids text[],
  _material_ids text[]
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  saved_id uuid;
BEGIN
  IF NOT public.has_role((select auth.uid()), 'admin') THEN
    RAISE EXCEPTION 'ADMIN_REQUIRED';
  END IF;
  IF btrim(_full_name) = '' THEN
    RAISE EXCEPTION 'STUDENT_NAME_REQUIRED';
  END IF;

  IF _id IS NULL THEN
    INSERT INTO public.students (full_name, phone, active)
    VALUES (btrim(_full_name), btrim(_phone), _active)
    RETURNING id INTO saved_id;
  ELSE
    UPDATE public.students
    SET full_name = btrim(_full_name), phone = btrim(_phone), active = _active, updated_at = now()
    WHERE id = _id
    RETURNING id INTO saved_id;
    IF saved_id IS NULL THEN
      RAISE EXCEPTION 'STUDENT_NOT_FOUND';
    END IF;
  END IF;

  DELETE FROM public.student_lessons WHERE student_id = saved_id;
  INSERT INTO public.student_lessons (student_id, lesson_id)
  SELECT saved_id, value FROM unnest(COALESCE(_lesson_ids, ARRAY[]::text[])) AS value
  ON CONFLICT DO NOTHING;

  DELETE FROM public.student_materials WHERE student_id = saved_id;
  INSERT INTO public.student_materials (student_id, material_id)
  SELECT saved_id, value FROM unnest(COALESCE(_material_ids, ARRAY[]::text[])) AS value
  ON CONFLICT DO NOTHING;

  UPDATE public.lesson_schedules
  SET student_name = btrim(_full_name), phone = btrim(_phone), updated_at = now()
  WHERE student_id = saved_id;

  RETURN saved_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.save_student(uuid, text, text, boolean, text[], text[]) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.save_student(uuid, text, text, boolean, text[], text[]) TO authenticated, service_role;