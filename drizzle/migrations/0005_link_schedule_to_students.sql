ALTER TABLE public.lesson_schedules ADD COLUMN student_user_id uuid;

CREATE INDEX lesson_schedules_student_date_time_idx ON public.lesson_schedules (student_user_id, lesson_date, start_time);

DROP POLICY "Admins manage lesson schedule" ON public.lesson_schedules;

CREATE POLICY "Admins and students read lesson schedule"
ON public.lesson_schedules
FOR SELECT
TO authenticated
USING (
  (select public.has_role((select auth.uid()), 'admin'))
  OR (student_user_id IS NOT NULL AND student_user_id = (select auth.uid()))
);

CREATE POLICY "Admins insert lesson schedule"
ON public.lesson_schedules
FOR INSERT
TO authenticated
WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Admins update lesson schedule"
ON public.lesson_schedules
FOR UPDATE
TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')))
WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Admins delete lesson schedule"
ON public.lesson_schedules
FOR DELETE
TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')));

CREATE FUNCTION public.list_student_accounts()
RETURNS TABLE (user_id uuid, email text, display_name text)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.has_role((select auth.uid()), 'admin') THEN
    RAISE EXCEPTION 'ADMIN_REQUIRED';
  END IF;
  RETURN QUERY
    SELECT
      u.id,
      COALESCE(u.email, '')::text,
      COALESCE(
        NULLIF(BTRIM(u.raw_user_meta_data ->> 'full_name'), ''),
        NULLIF(BTRIM(u.raw_user_meta_data ->> 'name'), ''),
        u.email,
        'Аккаунт'
      )::text
    FROM auth.users u
    WHERE NOT EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = u.id AND ur.role = 'admin'
    )
    ORDER BY COALESCE(NULLIF(BTRIM(u.raw_user_meta_data ->> 'full_name'), ''), u.email, u.id::text);
END;
$$;

REVOKE EXECUTE ON FUNCTION public.list_student_accounts() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.list_student_accounts() TO authenticated, service_role;