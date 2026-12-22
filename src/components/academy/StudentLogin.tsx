import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, LogIn, UserRound } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EmptyState, PageHeader } from "./ui";
import { chooseStudent, getStudentGate, listStudentChoices, unlockStudent } from "@/lib/student.functions";

export function StudentLogin() {
  const navigate = useNavigate();
  const unlock = useServerFn(unlockStudent);
  const choose = useServerFn(chooseStudent);
  const [ready, setReady] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [step, setStep] = useState<"login" | "choose">("login");
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [students, setStudents] = useState<{ id: string; name: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadChoices = async () => {
    setBusy(true); setError(null);
    const result = await listStudentChoices();
    setBusy(false);
    if (result.error) { setError(result.error); return; }
    setStudents(result.students); setStep("choose");
  };

  useEffect(() => {
    void getStudentGate().then(async (gate) => {
      setConfigured(gate.configured);
      if (gate.error) { setError(gate.error); setReady(true); return; }
      if (gate.studentId) { await navigate({ to: "/my-lessons" }); return; }
      if (gate.unlocked) await loadChoices();
      setReady(true);
    }).catch(() => { setError("Кіру бетін жүктеу мүмкін болмады. Бетті жаңартыңыз."); setReady(true); });
  }, [navigate]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); if (busy) return;
    setBusy(true); setError(null);
    try {
      const result = await unlock({ data: { login, password } });
      if (!result.ok) { setError(result.error); setBusy(false); return; }
      setPassword("");
      await loadChoices();
    } catch {
      setError("Кіру мүмкін болмады. Интернетті тексеріп, қайта көріңіз."); setBusy(false);
    }
  };

  const select = async (studentId: string) => {
    if (busy) return;
    setBusy(true); setError(null);
    try {
      const result = await choose({ data: { studentId } });
      if (!result.ok) { setError(result.error); setBusy(false); return; }
      toast.success("Жеке кабинет ашылды");
      await navigate({ to: "/my-lessons" });
    } catch { setError("Таңдау сақталмады. Қайта көріңіз."); setBusy(false); }
  };

  if (!ready) return <p className="py-16 text-center text-sm text-muted-foreground">Кіру беті жүктелуде…</p>;
  if (!configured) return <EmptyState icon={LogIn} title="Оқушы кабинеті толық бапталмаған" text="Netlify серверінде сессия кілті, ортақ логин мен құпиясөз және Supabase серверлік параметрлері орнатылуы керек. Құпия мәндерді сайтқа немесе оқушы бетіне енгізбеңіз." />;

  return <div className="mx-auto max-w-md py-4 sm:py-10">
    <PageHeader title={step === "login" ? "Оқушы кабинеті" : "Аты-жөніңізді таңдаңыз"} subtitle={step === "login" ? "Әкімші берген ортақ логин мен құпиясөзді енгізіңіз." : "Сізге тағайындалған сабақ кестесі мен оқу материалдарын көру үшін тізімнен өз атыңызды таңдаңыз."} />
    {error && <p role="alert" className="mb-4 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
    {step === "login" ? <form onSubmit={submit} className="card-surface space-y-4 p-5 sm:p-6">
      <div className="grid gap-2"><Label htmlFor="student-login">Логин</Label><Input id="student-login" className="h-12 text-base" required autoComplete="username" value={login} onChange={(event) => setLogin(event.target.value)} /></div>
      <div className="grid gap-2"><Label htmlFor="student-password">Құпиясөз</Label><Input id="student-password" className="h-12 text-base" required type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} /></div>
      <Button type="submit" size="lg" className="h-12 w-full text-base" disabled={busy}><LogIn />{busy ? "Тексерілуде…" : "Кіру"}</Button>
    </form> : <div className="space-y-3">
      {students.length ? students.map((student) => <button key={student.id} type="button" disabled={busy} onClick={() => void select(student.id)} className="card-surface flex min-h-16 w-full items-center gap-3 p-4 text-left transition-colors hover:bg-accent disabled:opacity-50">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary"><UserRound className="size-5" /></span>
        <span className="min-w-0 flex-1 break-words font-semibold">{student.name}</span><ArrowRight className="size-5 shrink-0 text-primary" />
      </button>) : <EmptyState icon={UserRound} title="Оқушылар тізімі бос" text="Әкімші алдымен оқушыларды қосуы керек." />}
    </div>}
  </div>;
}
