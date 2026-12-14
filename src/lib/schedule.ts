import type { Tables } from "@/integrations/supabase/types";

export type ScheduleEntry = Tables<"lesson_schedules">;
export type ScheduleView = "day" | "week" | "month";
export type ScheduleForm = Pick<ScheduleEntry, "student_name" | "phone" | "lesson_date" | "start_time" | "topic" | "format" | "status" | "payment_status" | "note"> & { id?: string; student_user_id: string; student_id: string };
export type SchedulePayload = Omit<ScheduleEntry, "id" | "created_at" | "updated_at">;

export const scheduleStatuses: Record<string, string> = {
  pending: "Күтілуде",
  completed: "Өтті",
  rescheduled: "Ауыстырылды",
  no_show: "Келмеді",
  cancelled: "Болдырылмады",
};
export const scheduleFormats: Record<string, string> = { online: "Онлайн", offline: "Офлайн" };
export const paymentStatuses: Record<string, string> = { paid: "Төленді", unpaid: "Төленбеді" };
export const viewLabels: Record<ScheduleView, string> = { day: "Күн", week: "Апта", month: "Ай" };

export function todayIso() { return toDateString(new Date()); }
export function toDateString(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
export function parseLocalDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1, 12);
}
export function addDays(value: string, amount: number) {
  const date = parseLocalDate(value);
  date.setDate(date.getDate() + amount);
  return toDateString(date);
}
export function addMonths(value: string, amount: number) {
  const original = parseLocalDate(value);
  const date = new Date(original.getFullYear(), original.getMonth() + amount, 1, 12);
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0, 12).getDate();
  date.setDate(Math.min(original.getDate(), lastDay));
  return toDateString(date);
}
export function shiftPeriod(value: string, view: ScheduleView, direction: -1 | 1) {
  return view === "month" ? addMonths(value, direction) : addDays(value, view === "week" ? 7 * direction : direction);
}
export function weekStart(value: string) {
  const date = parseLocalDate(value);
  return addDays(value, -((date.getDay() + 6) % 7));
}
export function periodRange(value: string, view: ScheduleView) {
  if (view === "day") return { start: value, end: value };
  if (view === "week") {
    const start = weekStart(value);
    return { start, end: addDays(start, 6) };
  }
  const date = parseLocalDate(value);
  const start = toDateString(new Date(date.getFullYear(), date.getMonth(), 1, 12));
  return { start, end: toDateString(new Date(date.getFullYear(), date.getMonth() + 1, 0, 12)) };
}
export function monthCalendarDays(value: string) {
  const { start } = periodRange(value, "month");
  const first = weekStart(start);
  return Array.from({ length: 42 }, (_, i) => addDays(first, i));
}
export function formatScheduleDate(value: string, options?: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("kk-KZ", options ?? { day: "numeric", month: "long", year: "numeric", weekday: "long" }).format(parseLocalDate(value));
}
export function periodLabel(value: string, view: ScheduleView) {
  if (view === "day") return formatScheduleDate(value);
  if (view === "month") return formatScheduleDate(value, { month: "long", year: "numeric" });
  const { start, end } = periodRange(value, view);
  return `${formatScheduleDate(start, { day: "numeric", month: "long" })} — ${formatScheduleDate(end, { day: "numeric", month: "long", year: "numeric" })}`;
}
export function sortSchedule<T extends Pick<ScheduleEntry, "lesson_date" | "start_time" | "created_at">>(entries: T[]) {
  return [...entries].sort((a, b) => `${a.lesson_date}T${a.start_time}`.localeCompare(`${b.lesson_date}T${b.start_time}`) || a.created_at.localeCompare(b.created_at));
}
export function filterSchedule(entries: ScheduleEntry[], query: string, anchor: string, view: ScheduleView) {
  const normalized = query.trim().toLocaleLowerCase("kk");
  const { start, end } = periodRange(anchor, view);
  return sortSchedule(entries.filter((entry) => entry.lesson_date >= start && entry.lesson_date <= end && (!normalized || `${entry.student_name} ${entry.phone}`.toLocaleLowerCase("kk").includes(normalized))));
}
export function scheduleWarnings(candidate: ScheduleForm, entries: ScheduleEntry[]) {
  if (candidate.status === "cancelled" || !candidate.lesson_date || !candidate.start_time) return [];
  const conflicts = entries.filter((entry) => entry.id !== candidate.id && entry.status !== "cancelled" && entry.lesson_date === candidate.lesson_date && entry.start_time.slice(0, 5) === candidate.start_time.slice(0, 5));
  const sameStudent = conflicts.filter((entry) => candidate.student_id && entry.student_id ? entry.student_id === candidate.student_id : entry.student_name.trim().toLocaleLowerCase("kk") === candidate.student_name.trim().toLocaleLowerCase("kk"));
  const otherStudents = conflicts.filter((entry) => !sameStudent.includes(entry));
  const warnings: string[] = [];
  if (sameStudent.length) warnings.push(`Бұл оқушы осы күн мен уақытқа бұрын жазылған: ${sameStudent.map((entry) => entry.topic).join(", ")}.`);
  if (otherStudents.length) warnings.push(`Бұл уақытқа басқа оқушы жазылған: ${otherStudents.map((entry) => entry.student_name).join(", ")}. Бір уақытқа екі оқушыны жазып қою мүмкін.`);
  return warnings;
}
export function scheduleProblem(form: ScheduleForm, entries: ScheduleEntry[] = []) {
  if (!form.student_id) return "Оқушыны тізімнен таңдаңыз.";
  if (!form.student_name.trim()) return "Оқушының аты-жөнін енгізіңіз.";
  if (!form.lesson_date) return "Сабақ күнін таңдаңыз.";
  if (!form.start_time) return "Басталу уақытын таңдаңыз.";
  const time = form.start_time.slice(0, 5);
  if (time < "10:00" || time > "19:00") return "60 минуттық сабақ 10:00–20:00 аралығында өтуі керек. Басталу уақыты 10:00–19:00 болуы тиіс.";
  if (!form.topic.trim()) return "Сабақ тақырыбын енгізіңіз.";
  if (form.status !== "cancelled") {
    const { start, end } = periodRange(form.lesson_date, "week");
    const weekly = entries.filter((entry) => entry.id !== form.id && entry.student_id === form.student_id && entry.status !== "cancelled" && entry.lesson_date >= start && entry.lesson_date <= end);
    if (weekly.length >= 2) return "Бұл оқушыға апта ішінде қазірдің өзінде 2 сабақ тағайындалған. Алдымен біреуінің күнін немесе статусын өзгертіңіз.";
  }
  return null;
}
export function schedulePayload(form: Omit<ScheduleForm, "student_id" | "student_user_id"> & { student_id: string | null; student_user_id: string | null }): SchedulePayload {
  return {
    student_user_id: form.student_user_id || null, student_id: form.student_id || null, student_name: form.student_name.trim(), phone: form.phone.trim(), lesson_date: form.lesson_date,
    start_time: form.start_time, topic: form.topic.trim(), format: form.format, status: form.status,
    payment_status: form.payment_status, note: form.note.trim(),
  };
}
export function emptySchedule(date = todayIso()): ScheduleForm {
  return { student_user_id: "", student_id: "", student_name: "", phone: "", lesson_date: date, start_time: "10:00", topic: "", format: "online", status: "pending", payment_status: "unpaid", note: "" };
}
