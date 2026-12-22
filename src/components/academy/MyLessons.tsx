import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { BookOpen, CalendarDays, ChevronLeft, ChevronRight, Clock3, Download, FileText, LogIn, LogOut, PlayCircle, RefreshCw, ShieldCheck, UserRound, Video } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { EmptyState, PageHeader, RichText } from "./ui";
import { changeStudent, getStudentGate, getStudentPortal, lockStudent } from "@/lib/student.functions";
import type { StudentPortalData } from "@/lib/student-portal";
import { formatScheduleDate, periodLabel, periodRange, scheduleFormats, scheduleStatuses, shiftPeriod, todayIso } from "@/lib/schedule";

export function MyLessons() {
  const navigate = useNavigate();
  const change = useServerFn(changeStudent);
  const lock = useServerFn(lockStudent);
  const [data, setData] = useState<StudentPortalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [needsLogin, setNeedsLogin] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [anchor, setAnchor] = useState(todayIso());
  const [accountActionBusy, setAccountActionBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const gate = await getStudentGate();
      if (!gate.unlocked || !gate.studentId) { setNeedsLogin(true); setData(null); setLoading(false); return; }
      setNeedsLogin(false);
      const result = await getStudentPortal();
      if (!result.data) { setError(result.error); setData(null); if (result.error === "Аты-жөніңізді таңдаңыз.") setNeedsLogin(true); }
      else setData(result.data);
    } catch { setError("Кабинет жүктелмеді. Интернетті тексеріп, қайта көріңіз."); }
    setLoading(false);
  }, []);
  useEffect(() => { void load(); }, [load]);

  const schedule = useMemo(() => {
    if (!data) return [];
    const { start, end } = periodRange(anchor, "week");
    return data.schedule.filter((item) => item.lesson_date >= start && item.lesson_date <= end);
  }, [data, anchor]);

  if (loading) return <p className="py-16 text-center text-sm text-muted-foreground">Жеке кабинет жүктелуде…</p>;
  if (needsLogin) return <div className="mx-auto max-w-md py-10"><EmptyState icon={ShieldCheck} title="Оқушы кабинетіне кіріңіз" text="Ортақ логин мен құпиясөзді енгізіп, тізімнен өз аты-жөніңізді таңдаңыз." action={<Button asChild size="lg"><Link to="/student-login"><LogIn />Кіру</Link></Button>} /></div>;
  if (!data) return <div className="py-10 text-center"><p role="alert" className="text-sm text-destructive">{error ?? "Кабинет жүктелмеді."}</p><Button variant="outline" className="mt-4" onClick={() => void load()}><RefreshCw />Қайта жүктеу</Button></div>;

  const switchStudent = async () => {
    if (accountActionBusy) return;
    setAccountActionBusy(true);
    try {
      const result = await change();
      if (!result.ok) { toast.error(result.error); return; }
      await navigate({ to: "/student-login" });
    } catch {
      toast.error("Оқушыны ауыстыру мүмкін болмады. Қайта көріңіз.");
    } finally { setAccountActionBusy(false); }
  };
  const signOut = async () => {
    if (accountActionBusy) return;
    setAccountActionBusy(true);
    try {
      const result = await lock();
      if (!result.ok) { toast.error(result.error); return; }
      await navigate({ to: "/student-login" });
    } catch {
      toast.error("Кабинеттен шығу мүмкін болмады. Қайта көріңіз.");
    } finally { setAccountActionBusy(false); }
  };

  return <div className="space-y-8">
    <PageHeader title={data.student.name} subtitle="Сізге тағайындалған апталық сабақ кестесі, бейнесабақтар мен оқу материалдары." action={<div className="flex flex-wrap gap-2"><Button variant="outline" disabled={accountActionBusy} onClick={() => void switchStudent()}><UserRound />Атты өзгерту</Button><Button variant="ghost" disabled={accountActionBusy} onClick={() => void signOut()}><LogOut />Шығу</Button></div>} />

    <section aria-labelledby="student-schedule">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><h2 id="student-schedule" className="text-xl font-semibold">Апталық сабақ кестесі</h2><div className="flex items-center gap-2"><Button variant="outline" size="icon" aria-label="Алдыңғы апта" onClick={() => setAnchor(shiftPeriod(anchor, "week", -1))}><ChevronLeft /></Button><Button variant="outline" className="min-h-10" onClick={() => setAnchor(todayIso())}>Осы апта</Button><Button variant="outline" size="icon" aria-label="Келесі апта" onClick={() => setAnchor(shiftPeriod(anchor, "week", 1))}><ChevronRight /></Button></div></div>
      <p className="mb-3 text-sm font-medium capitalize text-muted-foreground">{periodLabel(anchor, "week")}</p>
      {schedule.length ? <div className="space-y-3">{schedule.map((lesson) => <article key={lesson.id} className="card-surface p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h3 className="break-words font-sans text-base font-semibold">{lesson.topic}</h3><span className="rounded-full bg-primary-soft px-2.5 py-1 text-xs font-semibold text-primary">{scheduleStatuses[lesson.status] ?? lesson.status}</span></div>
        <div className="grid gap-2 text-sm text-muted-foreground sm:grid-cols-3"><p className="flex items-center gap-2"><CalendarDays className="size-4 shrink-0" /><span className="capitalize">{formatScheduleDate(lesson.lesson_date)}</span></p><p className="flex items-center gap-2"><Clock3 className="size-4 shrink-0" />{lesson.start_time.slice(0, 5)} · 60 минут</p><p className="flex items-center gap-2"><Video className="size-4 shrink-0" />{scheduleFormats[lesson.format] ?? lesson.format}</p></div>
      </article>)}</div> : <EmptyState icon={CalendarDays} title="Бұл аптада сабақ жоқ" text="Әкімші сабақ тағайындағаннан кейін күні мен уақыты осында көрінеді." />}
    </section>

    <section aria-labelledby="student-lessons"><h2 id="student-lessons" className="mb-4 text-xl font-semibold">Менің бейнесабақтарым</h2>
      {data.lessons.length ? <div className="space-y-4">{data.lessons.map((lesson) => <article key={lesson.id} className="card-surface overflow-hidden">
        <div className="p-4 sm:p-5"><div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground"><Clock3 className="size-3.5" />{lesson.duration} минут</div><h3 className="font-sans text-lg font-semibold">{lesson.title}</h3>{lesson.description && <p className="mt-1 text-sm text-muted-foreground">{lesson.description}</p>}</div>
        {lesson.videoName && <div className="px-4 pb-4 sm:px-5 sm:pb-5">{lesson.videoUrl ? <video src={lesson.videoUrl} controls playsInline preload="metadata" aria-label={lesson.title} className="aspect-video w-full rounded-2xl border bg-muted" /> : <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">Бейне файлы табылмады. Әкімшіге хабарласыңыз.</p>}</div>}
        {(lesson.content.trim() || lesson.resources.length > 0) && <details className="border-t px-4 py-3 sm:px-5"><summary className="min-h-10 cursor-pointer py-2 text-sm font-semibold text-primary">Сабақ мәтіні мен ресурстары</summary><div className="pt-3">{lesson.content.trim() && <RichText source={lesson.content} />}{lesson.resources.length > 0 && <div className="mt-4 grid gap-2 sm:grid-cols-2">{lesson.resources.map((resource) => <Button asChild variant="outline" key={resource.id} className="max-w-full"><a href={resource.url} target="_blank" rel="noreferrer"><Download /><span className="truncate">{resource.title}</span></a></Button>)}</div>}</div></details>}
      </article>)}</div> : <EmptyState icon={BookOpen} title="Бейнесабақ тағайындалмаған" text="Әкімші сізге сабақ тағайындағаннан кейін бейне мен мәтін осында пайда болады." />}
    </section>

    <section aria-labelledby="student-materials"><h2 id="student-materials" className="mb-4 text-xl font-semibold">Менің оқу материалдарым</h2>
      {data.materials.length ? <div className="grid gap-3 sm:grid-cols-2">{data.materials.map((material) => <article key={material.id} className="card-surface flex items-center gap-3 p-4"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gold-soft text-primary"><FileText className="size-5" /></span><div className="min-w-0 flex-1"><h3 className="break-words font-sans font-semibold">{material.title}</h3>{material.description && <p className="mt-1 text-sm text-muted-foreground">{material.description}</p>}</div><Button asChild variant="outline" size="icon" aria-label={`${material.title}: ашу`}><a href={material.url} target="_blank" rel="noreferrer"><Download /></a></Button></article>)}</div> : <EmptyState icon={PlayCircle} title="Материал тағайындалмаған" text="Әкімші тағайындаған файлдар мен сілтемелер осында көрінеді." />}
    </section>
  </div>;
}
