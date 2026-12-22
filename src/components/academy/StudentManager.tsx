import { useCallback, useEffect, useState } from "react";
import { BookOpen, FileText, Pencil, Plus, UserRound, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EmptyState } from "./ui";
import { supabase } from "@/integrations/supabase/client";
import { useAcademy } from "@/lib/academy";
import type { Tables } from "@/integrations/supabase/types";
import { cn } from "@/lib/utils";

type Student = Tables<"students">;
type StudentDraft = { id: string | null; name: string; phone: string; active: boolean; lessonIds: string[]; materialIds: string[] };
const blank: StudentDraft = { id: null, name: "", phone: "", active: true, lessonIds: [], materialIds: [] };

export function StudentManager({ open, onOpenChange, onChanged }: { open: boolean; onOpenChange: (open: boolean) => void; onChanged: () => void }) {
  const academy = useAcademy();
  const [students, setStudents] = useState<Student[]>([]);
  const [lessonLinks, setLessonLinks] = useState<{ student_id: string; lesson_id: string }[]>([]);
  const [materialLinks, setMaterialLinks] = useState<{ student_id: string; material_id: string }[]>([]);
  const [draft, setDraft] = useState<StudentDraft | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const [studentResult, lessonResult, materialResult] = await Promise.all([
        supabase.from("students").select("*").order("full_name"),
        supabase.from("student_lessons").select("student_id,lesson_id"),
        supabase.from("student_materials").select("student_id,material_id"),
      ]);
      if (studentResult.error || lessonResult.error || materialResult.error) {
        setError("Оқушылар тізімі жүктелмеді. Интернет пен әкімші рұқсатын тексеріп, қайта көріңіз.");
        return;
      }
      setStudents(studentResult.data ?? []);
      setLessonLinks(lessonResult.data ?? []);
      setMaterialLinks(materialResult.data ?? []);
    } catch {
      setError("Оқушылар тізімін жүктеу кезінде байланыс қатесі болды. Қайта көріңіз.");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { if (open) void load(); }, [open, load]);

  const edit = (student: Student) => {
    setError(null);
    setDraft({ id: student.id, name: student.full_name, phone: student.phone, active: student.active,
      lessonIds: lessonLinks.filter((link) => link.student_id === student.id).map((link) => link.lesson_id),
      materialIds: materialLinks.filter((link) => link.student_id === student.id).map((link) => link.material_id),
    });
  };
  const toggle = (key: "lessonIds" | "materialIds", id: string) => setDraft((current) => current ? { ...current, [key]: current[key].includes(id) ? current[key].filter((item) => item !== id) : [...current[key], id] } : current);
  const save = async (event: React.FormEvent) => {
    event.preventDefault(); if (!draft || saving) return;
    if (!draft.name.trim()) { setError("Оқушының аты-жөнін енгізіңіз."); return; }
    setSaving(true); setError(null);
    try {
      const { error: problem } = await supabase.rpc("save_student", {
        // SQL accepts NULL when creating a new student; the generated client type is stricter than the function.
        _id: draft.id ?? null as unknown as string, _full_name: draft.name.trim(), _phone: draft.phone.trim(), _active: draft.active,
        _lesson_ids: draft.lessonIds, _material_ids: draft.materialIds,
      });
      if (problem) {
        setError("Оқушы сақталмады. Әкімші рұқсатын тексеріп, қайта көріңіз. Енгізілген деректер формада қалды.");
        return;
      }
    } catch {
      setError("Сақтау кезінде байланыс қатесі болды. Деректер формада қалды, қайта көріңіз.");
      return;
    } finally {
      setSaving(false);
    }
    toast.success(draft.id ? "Оқушы және тағайындалған мазмұн жаңартылды" : "Оқушы қосылды");
    setDraft(null); await load(); onChanged();
  };

  return <Dialog open={open} onOpenChange={(value) => { if (!saving) { onOpenChange(value); if (!value) setDraft(null); } }}>
    <DialogContent className="flex max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-3xl flex-col gap-0 overflow-hidden rounded-lg p-0">
      <DialogHeader className="shrink-0 border-b px-5 py-4 pr-12 text-left"><DialogTitle>{draft ? draft.id ? "Оқушыны өңдеу" : "Жаңа оқушы" : "Оқушылар"}</DialogTitle><DialogDescription>Оқушыға жеке сабақтар мен материалдар тағайындаңыз. Жарияланбаған мазмұн кабинетте көрінбейді.</DialogDescription></DialogHeader>
      {draft ? <form className="flex min-h-0 flex-1 flex-col" onSubmit={(event) => void save(event)}>
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-5">
          {error && <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
          <div className="grid gap-4 sm:grid-cols-2"><div className="grid gap-2"><Label htmlFor="student-full-name">Аты-жөні *</Label><Input id="student-full-name" required autoFocus autoComplete="name" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></div><div className="grid gap-2"><Label htmlFor="student-phone">Телефон нөмірі</Label><Input id="student-phone" type="tel" autoComplete="tel" value={draft.phone} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} /></div></div>
          <label className="flex min-h-12 items-center gap-3 rounded-lg border p-3 text-sm font-medium"><input type="checkbox" className="size-5 accent-[var(--primary)]" checked={draft.active} onChange={(event) => setDraft({ ...draft, active: event.target.checked })} />Оқушы кабинетке кіре алады</label>
          <AssignmentList title="Сабақтар мен бейнелер" icon={BookOpen} items={academy.lessons.map((lesson) => ({ id: lesson.id, title: lesson.title, published: lesson.published }))} selected={draft.lessonIds} onToggle={(id) => toggle("lessonIds", id)} />
          <AssignmentList title="Оқу материалдары" icon={FileText} items={academy.materials.map((material) => ({ id: material.id, title: material.title, published: material.published !== false }))} selected={draft.materialIds} onToggle={(id) => toggle("materialIds", id)} />
        </div>
        <div className="flex shrink-0 flex-wrap justify-end gap-2 border-t bg-background px-5 py-4"><Button type="button" variant="ghost" disabled={saving} onClick={() => setDraft(null)}>Артқа</Button><Button type="submit" disabled={saving}>{saving ? "Сақталуда…" : "Сақтау"}</Button></div>
      </form> : <div className="min-h-0 flex-1 overflow-y-auto p-5">
        <Button className="mb-5 w-full sm:w-auto" onClick={() => { setError(null); setDraft(blank); }}><Plus />Оқушы қосу</Button>
        {error && <div className="mb-4"><p role="alert" className="text-sm text-destructive">{error}</p><Button variant="outline" size="sm" className="mt-2" onClick={() => void load()}>Қайта жүктеу</Button></div>}
        {loading ? <p className="py-10 text-center text-sm text-muted-foreground">Оқушылар жүктелуде…</p> : students.length ? <div className="space-y-3">{students.map((student) => <article key={student.id} className={cn("card-surface flex items-center gap-3 p-4", !student.active && "opacity-70")}><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary"><UserRound className="size-5" /></span><div className="min-w-0 flex-1"><h3 className="break-words font-sans font-semibold">{student.full_name}</h3><p className="text-sm text-muted-foreground">{student.phone || "Телефон көрсетілмеген"} · {student.active ? "Белсенді" : "Кіруі өшірілген"}</p><p className="mt-1 text-xs text-muted-foreground">{lessonLinks.filter((link) => link.student_id === student.id).length} сабақ · {materialLinks.filter((link) => link.student_id === student.id).length} материал</p></div><Button variant="ghost" size="icon" aria-label={`${student.full_name}: өңдеу`} onClick={() => edit(student)}><Pencil /></Button></article>)}</div> : <EmptyState icon={Users} title="Оқушылар әлі қосылмаған" text="Ортақ кіруден кейін аты-жөні шығуы үшін алғашқы оқушыны қосыңыз." action={<Button onClick={() => setDraft(blank)}><Plus />Оқушы қосу</Button>} />}
      </div>}
    </DialogContent>
  </Dialog>;
}

function AssignmentList({ title, icon: Icon, items, selected, onToggle }: { title: string; icon: typeof BookOpen; items: { id: string; title: string; published: boolean }[]; selected: string[]; onToggle: (id: string) => void }) {
  return <section><h3 className="mb-3 flex items-center gap-2 font-sans font-semibold"><Icon className="size-4 text-primary" />{title}</h3>{items.length ? <div className="grid gap-2">{items.map((item) => <label key={item.id} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border bg-card p-3 text-sm"><input type="checkbox" className="size-5 shrink-0 accent-[var(--primary)]" checked={selected.includes(item.id)} onChange={() => onToggle(item.id)} /><span className="min-w-0 flex-1 break-words">{item.title}</span><span className={cn("shrink-0 text-xs", item.published ? "text-success" : "text-muted-foreground")}>{item.published ? "Жарияланған" : "Жоба"}</span></label>)}</div> : <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">Алдымен «Контентті басқару» бөлімінде мазмұн қосыңыз.</p>}</section>;
}
