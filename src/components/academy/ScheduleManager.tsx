import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { AlertTriangle, CalendarDays, ChevronLeft, ChevronRight, Clock3, CreditCard, LogIn, LogOut, Pencil, Phone, Plus, Search, ShieldCheck, Trash2, Users, Video } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmDelete, EmptyState, PageHeader } from "./ui";
import { supabase } from "@/integrations/supabase/client";
import { useAdmin } from "@/lib/cloud-content";
import { cn } from "@/lib/utils";
import { StudentManager } from "./StudentManager";
import type { Tables } from "@/integrations/supabase/types";
import { emptySchedule, filterSchedule, formatScheduleDate, monthCalendarDays, parseLocalDate, paymentStatuses, periodLabel, scheduleFormats, schedulePayload, scheduleProblem, scheduleStatuses, scheduleWarnings, shiftPeriod, sortSchedule, todayIso, viewLabels, type ScheduleEntry, type ScheduleForm, type ScheduleView } from "@/lib/schedule";

const selectClass = "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-50";

function FormField({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return <div className="grid gap-2"><Label htmlFor={id}>{label}</Label>{children}</div>;
}

export function ScheduleManager() {
  const auth = useAdmin();
  if (auth.loading) return <p className="py-16 text-center text-sm text-muted-foreground">Тексерілуде…</p>;
  if (!auth.admin) return <div className="mx-auto max-w-md py-10"><EmptyState icon={ShieldCheck} title={auth.email ? "Әкімші рұқсаты жоқ" : "Әкімші ретінде кіріңіз"}
    text={auth.email ? `${auth.email} аккаунтында сабақ кестесін басқару рұқсаты жоқ.` : "Жеке сабақ кестесі тек әкімшіге арналған. Оқушылар бұл бөлімді көре алмайды."}
    action={auth.email ? <Button variant="outline" onClick={() => void supabase.auth.signOut()}><LogOut />Шығу</Button> : <Button asChild><Link to="/auth"><LogIn />Кіру</Link></Button>} /></div>;
  return <ScheduleAdmin key={auth.email} email={auth.email} />;
}

function ScheduleAdmin({ email }: { email: string | null }) {
  const [entries, setEntries] = useState<ScheduleEntry[]>([]);
  const [students, setStudents] = useState<Tables<"students">[]>([]);
  const [studentManagerOpen, setStudentManagerOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [view, setView] = useState<ScheduleView>("week");
  const [anchor, setAnchor] = useState("");
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState<ScheduleForm | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true); setLoadError(false);
    const [scheduleResult, studentResult] = await Promise.all([
      supabase.from("lesson_schedules").select("*").order("lesson_date").order("start_time"),
      supabase.from("students").select("*").eq("active", true).order("full_name"),
    ]);
    if (scheduleResult.error || studentResult.error) { setLoadError(true); setLoading(false); return; }
    setEntries(sortSchedule(scheduleResult.data ?? [])); setStudents(studentResult.data ?? []); setLoading(false);
  }, []);
  useEffect(() => { setAnchor(todayIso()); void load(); }, [load]);

  const visible = useMemo(() => anchor ? filterSchedule(entries, query, anchor, view) : [], [entries, query, anchor, view]);
  const warnings = useMemo(() => draft ? scheduleWarnings(draft, entries) : [], [draft, entries]);
  const monthDays = useMemo(() => anchor ? monthCalendarDays(anchor) : [], [anchor]);
  const grouped = useMemo(() => {
    const groups = new Map<string, ScheduleEntry[]>();
    visible.forEach((item) => groups.set(item.lesson_date, [...(groups.get(item.lesson_date) ?? []), item]));
    return [...groups.entries()];
  }, [visible]);

  const open = (item?: ScheduleEntry, date?: string) => {
    setError(null);
    setDraft(item ? { id: item.id, ...schedulePayload(item), student_user_id: item.student_user_id ?? "", student_id: item.student_id ?? "" } : emptySchedule(date ?? (anchor || todayIso())));
  };
  const update = <K extends keyof ScheduleForm>(key: K, value: ScheduleForm[K]) => {
    setDraft((current) => current ? { ...current, [key]: value } : current);
    setError(null);
  };
  const save = async () => {
    if (!draft || saving) return;
    const problem = scheduleProblem(draft, entries);
    if (problem) { setError(problem); toast.error(problem); return; }
    setSaving(true); setError(null);
    const payload = schedulePayload(draft);
    const result = draft.id
      ? await supabase.from("lesson_schedules").update({ ...payload, updated_at: new Date().toISOString() }).eq("id", draft.id).select().single()
      : await supabase.from("lesson_schedules").insert(payload).select().single();
    setSaving(false);
    if (result.error || !result.data) {
      const message = "Кестеге сақталмады. Интернетті және әкімші рұқсатын тексеріп, қайта көріңіз. Енгізілген деректер формада қалды.";
      setError(message); toast.error(message); return;
    }
    const saved = result.data;
    setEntries((current) => sortSchedule(draft.id ? current.map((item) => item.id === saved.id ? saved : item) : [...current, saved]));
    setDraft(null); toast.success(draft.id ? "Жазылым өзгертілді" : "Оқушы сабаққа жазылды");
  };
  const remove = async (item: ScheduleEntry) => {
    if (deleting) return;
    setDeleting(item.id);
    const { error: problem } = await supabase.from("lesson_schedules").delete().eq("id", item.id);
    setDeleting(null);
    if (problem) { toast.error("Жазылым жойылмады. Интернетті тексеріп, қайта көріңіз."); return; }
    setEntries((current) => current.filter((entry) => entry.id !== item.id));
    toast.success("Жазылым жойылды");
  };

  return <div className="min-w-0">
    <PageHeader title="Сабақ кестесі" subtitle="Жеке оқушылардың сабақтарын жоспарлау, төлемін және келуін бақылау." action={<div className="flex flex-wrap gap-2"><Button variant="outline" onClick={() => setStudentManagerOpen(true)}><Users />Оқушылар</Button><Button onClick={() => open()}><Plus />Жаңа жазылым</Button></div>} />
    <div className="mb-5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="size-4 text-success" />Тек әкімші көреді: {email}<Button asChild variant="ghost" size="sm"><Link to="/admin">Контентті басқару</Link></Button></div>

    <section className="card-surface mb-5 space-y-4 p-4 md:p-5" aria-label="Кесте сүзгілері">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_auto_auto] lg:items-end">
        <div className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input aria-label="Оқушының аты-жөні бойынша іздеу" className="h-10 pl-9" placeholder="Аты-жөні немесе телефон" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
        <Input aria-label="Кесте күнін таңдау" type="date" className="h-10 w-full sm:w-auto" value={anchor} onChange={(event) => setAnchor(event.target.value)} />
        <div className="flex rounded-md border bg-muted p-1">{(["day", "week", "month"] as ScheduleView[]).map((item) => <button key={item} type="button" aria-pressed={view === item} onClick={() => setView(item)} className={cn("min-h-8 flex-1 rounded px-3 text-sm font-medium transition-colors", view === item ? "bg-card text-foreground shadow-sm" : "text-muted-foreground")}>{viewLabels[item]}</button>)}</div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1"><Button variant="outline" size="icon" aria-label="Алдыңғы кезең" disabled={!anchor} onClick={() => setAnchor(shiftPeriod(anchor, view, -1))}><ChevronLeft /></Button><Button variant="outline" size="sm" disabled={!anchor} onClick={() => setAnchor(todayIso())}>Бүгін</Button><Button variant="outline" size="icon" aria-label="Келесі кезең" disabled={!anchor} onClick={() => setAnchor(shiftPeriod(anchor, view, 1))}><ChevronRight /></Button></div>
        {anchor && <h2 className="text-right font-sans text-sm font-semibold capitalize md:text-base">{periodLabel(anchor, view)}</h2>}
      </div>
    </section>

    {loading ? <p className="py-16 text-center text-sm text-muted-foreground">Кесте жүктелуде…</p> : loadError ? <div className="py-10 text-center"><p role="alert" className="text-sm text-destructive">Кесте жүктелмеді. Интернетті тексеріңіз.</p><Button variant="outline" className="mt-4" onClick={() => void load()}>Қайта жүктеу</Button></div> : <>
      {view === "month" ? <div className="card-surface overflow-hidden p-2 sm:p-4">
        <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-muted-foreground sm:text-xs">{["Дс", "Сс", "Ср", "Бс", "Жм", "Сб", "Жс"].map((day) => <div key={day} className="py-2">{day}</div>)}</div>
        <div className="grid grid-cols-7 gap-1 sm:gap-2">{monthDays.map((date) => {
          const items = visible.filter((item) => item.lesson_date === date);
          const outside = parseLocalDate(date).getMonth() !== parseLocalDate(anchor).getMonth();
          return <button key={date} type="button" onClick={() => { setAnchor(date); setView("day"); }} aria-label={`${formatScheduleDate(date)}: ${items.length} жазылым`} className={cn("min-h-[68px] min-w-0 rounded-lg border p-1 text-left align-top transition-colors hover:bg-accent sm:min-h-24 sm:p-2", outside && "bg-muted/40 text-muted-foreground", date === todayIso() && "border-gold")}>
            <span className="text-xs font-semibold sm:text-sm">{parseLocalDate(date).getDate()}</span>
            <span className="mt-1 block space-y-1">{items.slice(0, 2).map((item) => <span key={item.id} className="block truncate rounded bg-primary-soft px-1 py-0.5 text-[9px] font-medium text-primary sm:text-[11px]">{item.start_time.slice(0, 5)} {item.student_name}</span>)}{items.length > 2 && <span className="block px-1 text-[9px] text-muted-foreground">+{items.length - 2}</span>}</span>
          </button>;
        })}</div>
        {!visible.length && <p className="border-t py-8 text-center text-sm text-muted-foreground">{query ? "Іздеу бойынша жазылым табылмады." : "Бұл айда жазылым жоқ."}</p>}
      </div> : grouped.length ? <div className="space-y-6">{grouped.map(([date, items]) => <section key={date}>
        {view === "week" && <h3 className="mb-3 font-sans text-sm font-semibold capitalize">{formatScheduleDate(date)}</h3>}
        <div className="space-y-3">{items.map((item) => <ScheduleCard key={item.id} item={item} deleting={deleting === item.id} onEdit={() => open(item)} onDelete={() => void remove(item)} />)}</div>
      </section>)}</div> : <EmptyState icon={CalendarDays} title={query ? "Жазылым табылмады" : "Бұл кезеңде сабақ жоқ"} text={query ? "Іздеу сөзін немесе күнді өзгертіп көріңіз." : "Оқушыны жеке сабаққа жазу үшін жаңа жазылым қосыңыз."} action={!query ? <Button onClick={() => open()}><Plus />Жаңа жазылым</Button> : undefined} />}
    </>}

    <Dialog open={draft !== null} onOpenChange={(isOpen) => { if (!isOpen && !saving) setDraft(null); }}>
      <DialogContent className="flex max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-2xl flex-col gap-0 overflow-hidden rounded-lg p-0" onEscapeKeyDown={(event) => { if (saving) event.preventDefault(); }} onPointerDownOutside={(event) => { if (saving) event.preventDefault(); }}>
        <DialogHeader className="shrink-0 border-b px-5 py-4 pr-12 text-left"><DialogTitle>{draft?.id ? "Жазылымды өңдеу" : "Жаңа жазылым"}</DialogTitle><DialogDescription>Оқушы мен сабақ туралы деректер тек әкімшіге көрінеді.</DialogDescription></DialogHeader>
        {draft && <form className="flex min-h-0 flex-1 flex-col" onSubmit={(event) => { event.preventDefault(); void save(); }}>
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-5">
            {error && <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
            {warnings.length > 0 && <div role="alert" className="rounded-md border border-gold/60 bg-gold-soft p-3 text-sm"><div className="mb-1 flex items-center gap-2 font-semibold"><AlertTriangle className="size-4" />Уақыт қақтығысы</div>{warnings.map((warning) => <p key={warning} className="mt-1">{warning}</p>)}<p className="mt-2 text-xs text-muted-foreground">Уақытты өзгертіңіз немесе қақтығысты тексеріп болған соң сақтаңыз.</p></div>}
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField id="schedule-student" label="Оқушы *"><select id="schedule-student" required autoFocus className={selectClass} value={draft.student_id} onChange={(event) => {
                const student = students.find((item) => item.id === event.target.value);
                setDraft((current) => current ? { ...current, student_id: student?.id ?? "", student_user_id: "", student_name: student?.full_name ?? "", phone: student?.phone ?? "" } : current);
                setError(null);
              }}><option value="">Оқушыны таңдаңыз</option>{draft.student_id && !students.some((student) => student.id === draft.student_id) && <option value={draft.student_id}>{draft.student_name} (белсенді емес)</option>}{students.map((student) => <option key={student.id} value={student.id}>{student.full_name}</option>)}</select></FormField>
              <FormField id="schedule-phone" label="Телефон нөмірі"><Input id="schedule-phone" type="tel" readOnly aria-readonly="true" placeholder="Оқушы карточкасында толтырылады" value={draft.phone} /></FormField>
              <FormField id="schedule-date" label="Сабақ күні *"><Input id="schedule-date" type="date" required value={draft.lesson_date} onChange={(event) => update("lesson_date", event.target.value)} /></FormField>
              <FormField id="schedule-time" label="Басталу уақыты * (60 минут)"><Input id="schedule-time" type="time" required min="10:00" max="19:00" step={900} value={draft.start_time.slice(0, 5)} onChange={(event) => update("start_time", event.target.value)} /></FormField>
            </div>
            <FormField id="schedule-topic" label="Сабақ тақырыбы *"><Input id="schedule-topic" required placeholder="Мысалы: Kaspi Магазинді тіркеу" value={draft.topic} onChange={(event) => update("topic", event.target.value)} /></FormField>
            <div className="grid gap-4 sm:grid-cols-3">
              <FormField id="schedule-format" label="Форматы"><select id="schedule-format" className={selectClass} value={draft.format} onChange={(event) => update("format", event.target.value)}>{Object.entries(scheduleFormats).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></FormField>
              <FormField id="schedule-status" label="Статус"><select id="schedule-status" className={selectClass} value={draft.status} onChange={(event) => update("status", event.target.value)}>{Object.entries(scheduleStatuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></FormField>
              <FormField id="schedule-payment" label="Төлем статусы"><select id="schedule-payment" className={selectClass} value={draft.payment_status} onChange={(event) => update("payment_status", event.target.value)}>{Object.entries(paymentStatuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></FormField>
            </div>
            <FormField id="schedule-note" label="Ескерту"><Textarea id="schedule-note" rows={3} placeholder="Қосымша ақпарат" value={draft.note} onChange={(event) => update("note", event.target.value)} /></FormField>
          </div>
          <div className="flex shrink-0 flex-wrap justify-end gap-2 border-t bg-background px-5 py-4"><Button type="button" variant="ghost" disabled={saving} onClick={() => setDraft(null)}>Бас тарту</Button><Button type="submit" disabled={saving}>{saving ? "Сақталуда…" : warnings.length ? "Қақтығыспен сақтау" : "Сақтау"}</Button></div>
        </form>}
      </DialogContent>
    </Dialog>
    <StudentManager open={studentManagerOpen} onOpenChange={setStudentManagerOpen} onChanged={() => void load()} />
  </div>;
}

function ScheduleCard({ item, deleting, onEdit, onDelete }: { item: ScheduleEntry; deleting: boolean; onEdit: () => void; onDelete: () => void }) {
  const phone = item.phone.replace(/[^\d+]/g, "");
  return <article className="card-surface min-w-0 p-4">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0"><div className="mb-2 flex flex-wrap gap-1.5"><span className="rounded-full bg-primary-soft px-2.5 py-1 text-[11px] font-semibold text-primary">{scheduleStatuses[item.status] ?? item.status}</span><span className={cn("rounded-full px-2.5 py-1 text-[11px] font-semibold", item.payment_status === "paid" ? "bg-success-soft text-success" : "bg-gold-soft text-foreground")}>{paymentStatuses[item.payment_status] ?? item.payment_status}</span></div><h3 className="break-words font-sans text-base font-semibold">{item.student_name}</h3><p className="mt-1 break-words text-sm font-medium">{item.topic}</p></div>
      <div className="flex shrink-0"><Button variant="ghost" size="icon" aria-label={`${item.student_name}: өңдеу`} onClick={onEdit}><Pencil /></Button><ConfirmDelete title={`${item.student_name}, ${formatScheduleDate(item.lesson_date)}`} onConfirm={onDelete}><Button variant="ghost" size="icon" disabled={deleting} aria-label={`${item.student_name}: жою`} className="text-destructive"><Trash2 /></Button></ConfirmDelete></div>
    </div>
    <div className="mt-3 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
      <p className="flex items-center gap-2"><CalendarDays className="size-4 shrink-0" /><span className="capitalize">{formatScheduleDate(item.lesson_date, { day: "numeric", month: "long", weekday: "short" })}</span></p>
      <p className="flex items-center gap-2"><Clock3 className="size-4 shrink-0" />{item.start_time.slice(0, 5)}</p>
      <p className="flex items-center gap-2"><Video className="size-4 shrink-0" />{scheduleFormats[item.format] ?? item.format}</p>
      {item.phone && <a className="flex items-center gap-2 text-primary" href={`tel:${phone}`}><Phone className="size-4 shrink-0" />{item.phone}</a>}
      <p className="flex items-center gap-2"><CreditCard className="size-4 shrink-0" />{paymentStatuses[item.payment_status] ?? item.payment_status}</p>
    </div>
    {item.note && <p className="mt-3 whitespace-pre-wrap break-words border-t pt-3 text-sm text-muted-foreground">{item.note}</p>}
  </article>;
}
