import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { CalendarDays, Clock3, LogIn, ShieldCheck, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, PageHeader } from "./ui";
import { supabase } from "@/integrations/supabase/client";
import { useAdmin } from "@/lib/cloud-content";
import { formatScheduleDate, scheduleFormats, scheduleStatuses } from "@/lib/schedule";

type StudentLesson = { id: string; lesson_date: string; start_time: string; topic: string; format: string; status: string };

export function MyLessons() {
  const auth = useAdmin();
  if (auth.loading) return <p className="py-16 text-center text-sm text-muted-foreground">Тексерілуде…</p>;
  if (!auth.email) return <div className="mx-auto max-w-md py-10"><EmptyState icon={ShieldCheck} title="Аккаунтқа кіріңіз" text="Әкімші сабақты сіздің аккаунтыңызға белгілегеннен кейін ол осы бетте көрінеді." action={<Button asChild><Link to="/auth"><LogIn />Кіру</Link></Button>} /></div>;
  return <StudentLessons key={auth.email} />;
}

function StudentLessons() {
  const [lessons, setLessons] = useState<StudentLesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    setLoading(true); setFailed(false);
    const load = async () => {
      const { data: auth, error: authError } = await supabase.auth.getUser();
      if (authError || !auth.user) { if (live) { setFailed(true); setLoading(false); } return; }
      const { data, error } = await supabase.from("lesson_schedules")
        .select("id,lesson_date,start_time,topic,format,status")
        .eq("student_user_id", auth.user.id)
        .order("lesson_date").order("start_time");
      if (!live) return;
      if (error) setFailed(true); else setLessons(data ?? []);
      setLoading(false);
    };
    void load();
    return () => { live = false; };
  }, [attempt]);

  return <div>
    <PageHeader title="Менің сабақтарым" subtitle="Әкімші аккаунтыңызға белгілеген жеке сабақтардың күні, уақыты және статусы." />
    {loading ? <p className="py-16 text-center text-sm text-muted-foreground">Сабақтар жүктелуде…</p> : failed ? <div className="py-10 text-center"><p role="alert" className="text-sm text-destructive">Сабақ кестесі жүктелмеді. Интернетті тексеріңіз.</p><Button variant="outline" className="mt-4" onClick={() => setAttempt((n) => n + 1)}>Қайта жүктеу</Button></div> : lessons.length === 0 ? <EmptyState icon={CalendarDays} title="Сабақ әлі белгіленген жоқ" text="Әкімші сіздің аккаунтыңызға сабақ қосқаннан кейін ол осында көрінеді." /> : <div className="space-y-3">{lessons.map((lesson) => <article key={lesson.id} className="card-surface p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="break-words font-sans text-base font-semibold">{lesson.topic}</h2><span className="rounded-full bg-primary-soft px-2.5 py-1 text-xs font-semibold text-primary">{scheduleStatuses[lesson.status] ?? lesson.status}</span></div>
      <div className="grid gap-2 text-sm text-muted-foreground sm:grid-cols-3">
        <p className="flex items-center gap-2"><CalendarDays className="size-4 shrink-0" /><span className="capitalize">{formatScheduleDate(lesson.lesson_date)}</span></p>
        <p className="flex items-center gap-2"><Clock3 className="size-4 shrink-0" />{lesson.start_time.slice(0, 5)}</p>
        <p className="flex items-center gap-2"><Video className="size-4 shrink-0" />{scheduleFormats[lesson.format] ?? lesson.format}</p>
      </div>
    </article>)}</div>}
  </div>;
}
