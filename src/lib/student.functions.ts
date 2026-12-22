import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader, useSession } from "@tanstack/react-start/server";
import { credentialsMatch, deriveSessionPassword, sanitizedServerError } from "./student-session.server";
import type { Resource } from "./academy";
import type { StudentPortalData, StudentPortalLesson, StudentPortalMaterial } from "./student-portal";
import { mediaUrl } from "./media";

type GateSession = { unlocked?: boolean; studentId?: string };

function sessionConfig() {
  const secret = process.env["SESSION_SECRET"];
  if (!secret) throw new Error("SESSION_SECRET is not configured");
  return {
    password: deriveSessionPassword(secret),
    name: "academy-student",
    maxAge: 60 * 60 * 24 * 7,
    cookie: { httpOnly: true, secure: true, sameSite: "lax" as const, path: "/" },
  };
}

function configured() {
  // The shared login is not usable until both the session and the server-only
  // Supabase client can be initialized. Check every required variable up front
  // so the student page does not accept credentials and fail only at name selection.
  return Boolean(
    process.env["SESSION_SECRET"] &&
    process.env["STUDENT_LOGIN"] &&
    process.env["STUDENT_PASSWORD"] &&
    process.env["SUPABASE_URL"] &&
    process.env["SUPABASE_SERVICE_ROLE_KEY"]
  );
}

const sensitiveEnvironmentNames = ["SESSION_SECRET", "STUDENT_LOGIN", "STUDENT_PASSWORD", "SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_PUBLISHABLE_KEY"] as const;

function logServerError(operation: string, error: unknown) {
  const sensitiveValues = sensitiveEnvironmentNames.map((name) => process.env[name]);
  console.error(`[student-portal] ${operation}: ${sanitizedServerError(error, sensitiveValues)}`);
}

async function unlockedSession() {
  const session = await useSession<GateSession>(sessionConfig());
  if (!session.data.unlocked) return null;
  return session;
}

function privateResponse() {
  setResponseHeader("cache-control", "private, no-store");
}

export const getStudentGate = createServerFn({ method: "GET" }).handler(async () => {
  privateResponse();
  if (!configured()) return { configured: false, unlocked: false, studentId: null as string | null, error: null as string | null };
  try {
    const session = await useSession<GateSession>(sessionConfig());
    return { configured: true, unlocked: session.data.unlocked === true, studentId: session.data.studentId ?? null, error: null as string | null };
  } catch (error) {
    logServerError("getStudentGate", error);
    return { configured: true, unlocked: false, studentId: null as string | null, error: "Кіру сессиясын тексеру мүмкін болмады. Бетті жаңартып, қайта көріңіз." };
  }
});

export const unlockStudent = createServerFn({ method: "POST" })
  .inputValidator((data: { login: string; password: string }) => ({
    login: String(data.login ?? "").trim(),
    password: String(data.password ?? ""),
  }))
  .handler(async ({ data }) => {
    privateResponse();
    if (!configured()) return { ok: false as const, error: "Оқушы кіруі әлі бапталмаған. Әкімшіге хабарласыңыз." };
    try {
      const login = process.env["STUDENT_LOGIN"]!;
      const password = process.env["STUDENT_PASSWORD"]!;
      if (!credentialsMatch(data.login, login) || !credentialsMatch(data.password, password)) {
        return { ok: false as const, error: "Логин немесе құпиясөз дұрыс емес." };
      }
      const session = await useSession<GateSession>(sessionConfig());
      await session.update({ unlocked: true });
      return { ok: true as const };
    } catch (error) {
      logServerError("unlockStudent", error);
      return { ok: false as const, error: "Кіру сессиясын сақтау мүмкін болмады. Бетті жаңартып, қайта көріңіз." };
    }
  });

export const listStudentChoices = createServerFn({ method: "GET" }).handler(async () => {
  privateResponse();
  try {
    const session = await unlockedSession();
    if (!session) return { error: "Алдымен ортақ логин мен құпиясөзді енгізіңіз.", students: [] as { id: string; name: string }[] };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.from("students").select("id,full_name").eq("active", true).order("full_name");
    if (error) {
      logServerError("listStudentChoices query", error);
      return { error: "Оқушылар тізімі жүктелмеді. Кейінірек қайталаңыз.", students: [] as { id: string; name: string }[] };
    }
    return { error: null, students: (data ?? []).map((student) => ({ id: student.id, name: student.full_name })) };
  } catch (error) {
    logServerError("listStudentChoices", error);
    return { error: "Оқушылар тізімін жүктеу мүмкін болмады. Бетті жаңартып, қайта көріңіз.", students: [] as { id: string; name: string }[] };
  }
});

export const chooseStudent = createServerFn({ method: "POST" })
  .inputValidator((data: { studentId: string }) => ({ studentId: String(data.studentId ?? "") }))
  .handler(async ({ data }) => {
    privateResponse();
    try {
      const session = await unlockedSession();
      if (!session) return { ok: false as const, error: "Алдымен ортақ логин мен құпиясөзді енгізіңіз." };
      if (!/^[0-9a-f-]{36}$/i.test(data.studentId)) return { ok: false as const, error: "Оқушыны тізімнен таңдаңыз." };
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: student, error } = await supabaseAdmin.from("students").select("id,full_name").eq("id", data.studentId).eq("active", true).maybeSingle();
      if (error || !student) {
        if (error) logServerError("chooseStudent query", error);
        return { ok: false as const, error: "Бұл оқушы табылмады немесе белсенді емес." };
      }
      await session.update({ unlocked: true, studentId: student.id });
      return { ok: true as const, name: student.full_name };
    } catch (error) {
      logServerError("chooseStudent", error);
      return { ok: false as const, error: "Оқушы таңдауын сақтау мүмкін болмады. Бетті жаңартып, қайта көріңіз." };
    }
  });

export const changeStudent = createServerFn({ method: "POST" }).handler(async () => {
  privateResponse();
  try {
    const session = await unlockedSession();
    if (session) await session.update({ unlocked: true });
    return { ok: true as const };
  } catch (error) {
    logServerError("changeStudent", error);
    return { ok: false as const, error: "Оқушы кабинетін ауыстыру мүмкін болмады. Қайта кіріп көріңіз." };
  }
});

export const lockStudent = createServerFn({ method: "POST" }).handler(async () => {
  privateResponse();
  try {
    if (process.env["SESSION_SECRET"]) {
      const session = await useSession<GateSession>(sessionConfig());
      await session.clear();
    }
    return { ok: true as const };
  } catch (error) {
    logServerError("lockStudent", error);
    return { ok: false as const, error: "Сеансты жабу мүмкін болмады. Бетті жаңартып көріңіз." };
  }
});

export const getStudentPortal = createServerFn({ method: "GET" }).handler(async (): Promise<{ data: StudentPortalData | null; error: string | null }> => {
  privateResponse();
  try {
  const session = await unlockedSession();
  if (!session) return { data: null, error: "Оқушы кабинетіне кіру қажет." };
  const studentId = session.data.studentId;
  if (!studentId) return { data: null, error: "Аты-жөніңізді таңдаңыз." };
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: student, error: studentError } = await supabaseAdmin.from("students").select("id,full_name,active").eq("id", studentId).maybeSingle();
  if (studentError || !student || !student.active) {
    await session.update({ unlocked: true });
    return { data: null, error: "Оқушы аккаунты белсенді емес. Әкімшіге хабарласыңыз." };
  }

  const [scheduleResult, lessonLinks, materialLinks] = await Promise.all([
    supabaseAdmin.from("lesson_schedules").select("id,lesson_date,start_time,topic,format,status").eq("student_id", studentId).order("lesson_date").order("start_time"),
    supabaseAdmin.from("student_lessons").select("lesson_id").eq("student_id", studentId),
    supabaseAdmin.from("student_materials").select("material_id").eq("student_id", studentId),
  ]);
  if (scheduleResult.error || lessonLinks.error || materialLinks.error) return { data: null, error: "Кабинет деректері жүктелмеді. Қайта көріңіз." };

  const lessonIds = (lessonLinks.data ?? []).map((item) => item.lesson_id);
  const materialIds = (materialLinks.data ?? []).map((item) => item.material_id);
  const [lessonResult, materialResult] = await Promise.all([
    lessonIds.length ? supabaseAdmin.from("academy_lessons").select("id,module_id,title,description,duration,video_path,video_name,content,resources,published").in("id", lessonIds).eq("published", true) : Promise.resolve({ data: [], error: null }),
    materialIds.length ? supabaseAdmin.from("academy_materials").select("id,title,published,data").in("id", materialIds).eq("published", true) : Promise.resolve({ data: [], error: null }),
  ]);
  if (lessonResult.error || materialResult.error) return { data: null, error: "Оқу мазмұны жүктелмеді. Қайта көріңіз." };

  const moduleIds = [...new Set((lessonResult.data ?? []).flatMap((lesson) => lesson.module_id ? [lesson.module_id] : []))];
  const moduleResult = moduleIds.length ? await supabaseAdmin.from("academy_modules").select("id").in("id", moduleIds).eq("published", true) : { data: [], error: null };
  if (moduleResult.error) return { data: null, error: "Модульдер жүктелмеді. Қайта көріңіз." };
  const publishedModules = new Set((moduleResult.data ?? []).map((module) => module.id));

  const lessons: StudentPortalLesson[] = [];
  for (const lesson of lessonResult.data ?? []) {
    if (lesson.module_id && !publishedModules.has(lesson.module_id)) continue;
    const resources = Array.isArray(lesson.resources) ? lesson.resources as unknown as Resource[] : [];
    const resourceUrls = resources.map((resource) => ({
      id: resource.id,
      title: resource.title,
      url: resource.path ? mediaUrl(resource.path) : resource.url,
    }));
    lessons.push({
      id: lesson.id,
      title: lesson.title,
      description: lesson.description,
      duration: lesson.duration,
      videoName: lesson.video_name,
      videoUrl: lesson.video_path ? mediaUrl(lesson.video_path) : null,
      content: lesson.content,
      resources: resourceUrls.filter((resource) => resource.url),
    });
  }

  const materials: StudentPortalMaterial[] = [];
  for (const row of materialResult.data ?? []) {
    const data = row.data as { description?: unknown; category?: unknown; url?: unknown; filePath?: unknown; fileName?: unknown };
    const filePath = typeof data.filePath === "string" ? data.filePath : null;
    const url = filePath ? mediaUrl(filePath) : typeof data.url === "string" ? data.url : "";
    if (!url) continue;
    materials.push({
      id: row.id,
      title: row.title,
      description: typeof data.description === "string" ? data.description : "",
      category: typeof data.category === "string" ? data.category : "",
      url,
    });
  }

  return {
    error: null,
    data: {
      student: { id: student.id, name: student.full_name },
      schedule: scheduleResult.data ?? [],
      lessons,
      materials,
    },
  };
  } catch (error) {
    logServerError("getStudentPortal", error);
    return { data: null, error: "Оқушы кабинетін жүктеу кезінде қате шықты. Бетті жаңартып, қайта кіріңіз." };
  }
});
