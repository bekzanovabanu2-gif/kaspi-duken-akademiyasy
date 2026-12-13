CREATE TABLE public.lesson_schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_name text NOT NULL,
  phone text NOT NULL DEFAULT '',
  lesson_date date NOT NULL,
  start_time time NOT NULL,
  topic text NOT NULL,
  format text NOT NULL DEFAULT 'online' CHECK (format IN ('online', 'offline')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'rescheduled', 'no_show', 'cancelled')),
  payment_status text NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('paid', 'unpaid')),
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.lesson_schedules TO authenticated;
GRANT ALL ON public.lesson_schedules TO service_role;

ALTER TABLE public.lesson_schedules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage lesson schedule"
ON public.lesson_schedules
FOR ALL
TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')))
WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

CREATE INDEX lesson_schedules_date_time_idx ON public.lesson_schedules (lesson_date, start_time);
CREATE INDEX lesson_schedules_student_name_idx ON public.lesson_schedules (student_name);