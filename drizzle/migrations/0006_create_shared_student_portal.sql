CREATE TABLE public.students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  phone text NOT NULL DEFAULT '',
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.students TO authenticated;
GRANT ALL ON public.students TO service_role;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage students"
ON public.students FOR ALL TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')))
WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE INDEX students_active_name_idx ON public.students (active, full_name);

ALTER TABLE public.lesson_schedules ADD COLUMN student_id uuid REFERENCES public.students(id) ON DELETE SET NULL;
CREATE INDEX lesson_schedules_student_id_date_time_idx ON public.lesson_schedules (student_id, lesson_date, start_time);

INSERT INTO public.students (full_name, phone)
SELECT DISTINCT student_name, phone FROM public.lesson_schedules;

UPDATE public.lesson_schedules AS schedule
SET student_id = student.id
FROM public.students AS student
WHERE schedule.student_name = student.full_name AND schedule.phone = student.phone;

CREATE TABLE public.student_lessons (
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  lesson_id text NOT NULL REFERENCES public.academy_lessons(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (student_id, lesson_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.student_lessons TO authenticated;
GRANT ALL ON public.student_lessons TO service_role;
ALTER TABLE public.student_lessons ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage student lessons"
ON public.student_lessons FOR ALL TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')))
WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE INDEX student_lessons_lesson_id_idx ON public.student_lessons (lesson_id);

CREATE TABLE public.student_materials (
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  material_id text NOT NULL REFERENCES public.academy_materials(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (student_id, material_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.student_materials TO authenticated;
GRANT ALL ON public.student_materials TO service_role;
ALTER TABLE public.student_materials ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage student materials"
ON public.student_materials FOR ALL TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')))
WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE INDEX student_materials_material_id_idx ON public.student_materials (material_id);

COMMENT ON COLUMN public.lesson_schedules.student_user_id IS 'DEPRECATED: legacy per-account link; shared student portal uses student_id';