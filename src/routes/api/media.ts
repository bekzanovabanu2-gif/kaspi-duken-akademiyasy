import { createFileRoute } from "@tanstack/react-router";
import { useSession } from "@tanstack/react-start/server";
import { ADMIN_MEDIA_COOKIE, validMediaPath } from "@/lib/media";

type MediaSession = { userId?: string; unlocked?: boolean; studentId?: string };

async function requestSession(name: string) {
  const secret = process.env["SESSION_SECRET"];
  if (!secret) return null;
  const { createHash } = await import("node:crypto");
  return useSession<MediaSession>({
    password: createHash("sha256").update(secret, "utf8").digest("hex"),
    name,
    maxAge: name === ADMIN_MEDIA_COOKIE ? 15 * 60 : 60 * 60 * 24 * 7,
    cookie: { httpOnly: true, secure: true, sameSite: "lax" as const, path: "/" },
  });
}

function resourceMatches(resources: unknown, path: string) {
  return Array.isArray(resources) && resources.some((item) => typeof item === "object" && item !== null && "path" in item && item.path === path);
}

function materialMatches(data: unknown, path: string) {
  return typeof data === "object" && data !== null && "filePath" in data && data.filePath === path;
}

async function authorized(path: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  const adminSession = await requestSession(ADMIN_MEDIA_COOKIE);
  const adminUserId = adminSession?.data.userId;
  if (adminUserId) {
    const { data: role, error } = await supabaseAdmin.from("user_roles").select("id").eq("user_id", adminUserId).eq("role", "admin").maybeSingle();
    if (!error && role) return true;
  }

  const studentSession = await requestSession("academy-student");
  const studentId = studentSession?.data.unlocked ? studentSession.data.studentId : undefined;
  if (studentId) {
    const { data: student } = await supabaseAdmin.from("students").select("id,active").eq("id", studentId).maybeSingle();
    if (student?.active) {
      const [lessonLinks, materialLinks] = await Promise.all([
        supabaseAdmin.from("student_lessons").select("lesson_id").eq("student_id", studentId),
        supabaseAdmin.from("student_materials").select("material_id").eq("student_id", studentId),
      ]);
      const lessonIds = (lessonLinks.data ?? []).map((item) => item.lesson_id);
      if (lessonIds.length) {
        const { data: lessons } = await supabaseAdmin.from("academy_lessons").select("id,module_id,video_path,resources").in("id", lessonIds).eq("published", true);
        const matching = (lessons ?? []).filter((lesson) => lesson.video_path === path || resourceMatches(lesson.resources, path));
        const moduleIds = [...new Set(matching.flatMap((lesson) => lesson.module_id ? [lesson.module_id] : []))];
        const { data: modules } = moduleIds.length
          ? await supabaseAdmin.from("academy_modules").select("id").in("id", moduleIds).eq("published", true)
          : { data: [] };
        const publishedModules = new Set((modules ?? []).map((module) => module.id));
        if (matching.some((lesson) => !lesson.module_id || publishedModules.has(lesson.module_id))) return true;
      }
      const materialIds = (materialLinks.data ?? []).map((item) => item.material_id);
      if (materialIds.length) {
        const { data: materials } = await supabaseAdmin.from("academy_materials").select("id,data").in("id", materialIds).eq("published", true);
        if ((materials ?? []).some((material) => materialMatches(material.data, path))) return true;
      }
    }
  }

  const { data: publishedLessonMedia } = await supabaseAdmin.rpc("is_published_lesson_media", { _name: path });
  if (publishedLessonMedia === true) return true;
  const { data: publishedMaterial } = await supabaseAdmin.from("academy_materials").select("id").eq("published", true).filter("data->>filePath", "eq", path).limit(1).maybeSingle();
  return Boolean(publishedMaterial);
}

async function serveMedia(request: Request) {
  const path = new URL(request.url).searchParams.get("path");
  if (!validMediaPath(path)) return new Response("Not found", { status: 404 });
  try {
    if (!(await authorized(path))) return new Response("Not found", { status: 404 });
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // This internal URL is never returned to the browser; each upstream range request is re-authorized above.
    const { data, error } = await supabaseAdmin.storage.from("lesson-media").createSignedUrl(path, 60);
    if (error || !data?.signedUrl) return new Response("Not found", { status: 404 });
    const init: RequestInit = { method: request.method };
    const range = request.headers.get("range");
    if (range) init.headers = { range };
    const upstream = await fetch(data.signedUrl, init);
    const headers = new Headers({ "cache-control": "private, no-store", "x-content-type-options": "nosniff" });
    for (const name of ["accept-ranges", "content-disposition", "content-length", "content-range", "content-type", "etag", "last-modified"]) {
      const value = upstream.headers.get(name);
      if (value) headers.set(name, value);
    }
    return new Response(request.method === "HEAD" ? null : upstream.body, { status: upstream.status, headers });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}

export const Route = createFileRoute("/api/media")({
  server: {
    handlers: {
      GET: async ({ request }) => serveMedia(request),
      HEAD: async ({ request }) => serveMedia(request),
    },
  },
});
