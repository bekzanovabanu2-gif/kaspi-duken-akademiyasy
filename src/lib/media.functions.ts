import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader, useSession } from "@tanstack/react-start/server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { deriveSessionPassword } from "./student-session.server";
import { ADMIN_MEDIA_COOKIE } from "./media";

type AdminMediaSession = { userId?: string };

function sessionConfig() {
  const secret = process.env["SESSION_SECRET"];
  if (!secret) throw new Error("SESSION_SECRET is not configured");
  return {
    password: deriveSessionPassword(secret),
    name: ADMIN_MEDIA_COOKIE,
    maxAge: 15 * 60,
    cookie: { httpOnly: true, secure: true, sameSite: "lax" as const, path: "/" },
  };
}

/** Creates an HttpOnly admin-media session only after a server-side role check. */
export const prepareAdminMedia = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    setResponseHeader("cache-control", "private, no-store");
    const { data: isAdmin, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (error || isAdmin !== true) return { ok: false as const };
    const session = await useSession<AdminMediaSession>(sessionConfig());
    await session.update({ userId: context.userId });
    return { ok: true as const };
  });
