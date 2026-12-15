CREATE OR REPLACE FUNCTION public.handle_new_user_role()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Administrator roles are provisioned explicitly; registration never grants privileges.
  RETURN new;
END;
$$;

COMMENT ON FUNCTION public.handle_new_user_role() IS 'Registration hook only: administrator roles must be provisioned explicitly.';

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(_user_id = (select auth.uid()), false)
    AND EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = _user_id AND role = _role
    )
$$;

DROP POLICY "Anyone reads published modules" ON public.academy_modules;
CREATE POLICY "Anyone reads published modules"
ON public.academy_modules FOR SELECT TO anon, authenticated
USING (published);
CREATE POLICY "Admins read all modules"
ON public.academy_modules FOR SELECT TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')));

DROP POLICY "Anyone reads published lessons" ON public.academy_lessons;
CREATE POLICY "Anyone reads published lessons"
ON public.academy_lessons FOR SELECT TO anon, authenticated
USING (published AND (module_id IS NULL OR EXISTS (
  SELECT 1 FROM public.academy_modules m
  WHERE m.id = academy_lessons.module_id AND m.published
)));
CREATE POLICY "Admins read all lessons"
ON public.academy_lessons FOR SELECT TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')));

DROP POLICY "Read published materials" ON public.academy_materials;
CREATE POLICY "Read published materials"
ON public.academy_materials FOR SELECT TO anon, authenticated
USING (published);
CREATE POLICY "Admins read all materials"
ON public.academy_materials FOR SELECT TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')));

DROP POLICY "Read published quizzes" ON public.academy_quizzes;
CREATE POLICY "Read published quizzes"
ON public.academy_quizzes FOR SELECT TO anon, authenticated
USING (published);
CREATE POLICY "Admins read all quizzes"
ON public.academy_quizzes FOR SELECT TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')));

DROP POLICY "Read published announcements" ON public.academy_announcements;
CREATE POLICY "Read published announcements"
ON public.academy_announcements FOR SELECT TO anon, authenticated
USING (published);
CREATE POLICY "Admins read all announcements"
ON public.academy_announcements FOR SELECT TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')));

DROP POLICY "Read published lesson media" ON storage.objects;
CREATE POLICY "Read published lesson media"
ON storage.objects FOR SELECT TO anon, authenticated
USING (bucket_id = 'lesson-media' AND public.is_published_lesson_media(name));
CREATE POLICY "Admins read lesson media"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'lesson-media' AND (select public.has_role((select auth.uid()), 'admin')));

REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;