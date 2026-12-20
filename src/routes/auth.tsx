import type React from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [
    { title: "Кіру — Kaspi Дүкен Академиясы" },
    { name: "description", content: "Әкімші панеліне қорғалған кіру." },
    { name: "robots", content: "noindex, nofollow" },
    { property: "og:title", content: "Кіру — Kaspi Академия" },
    { property: "og:description", content: "Контентті басқару үшін кіріңіз." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    void navigate({ to: "/admin" });
  };
  const google = async () => {
    setBusy(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/admin` },
    });
    if (error) {
      setBusy(false);
      toast.error("Google арқылы кіру сәтсіз: " + error.message);
    }
  };
  return <div className="mx-auto max-w-sm space-y-5 py-10">
    <h1 className="text-2xl font-semibold">Әкімші кіруі</h1>
    <form onSubmit={submit} className="space-y-3">
      <Input type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <Input type="password" required minLength={6} placeholder="Құпиясөз" value={password} onChange={(e) => setPassword(e.target.value)} />
      <Button type="submit" className="w-full" disabled={busy}>Кіру</Button>
    </form>
    <Button variant="outline" className="w-full" onClick={() => void google()} disabled={busy}>Google арқылы жалғастыру</Button>
    <Button asChild variant="link" className="w-full"><Link to="/student-login">Оқушы кабинетіне кіру</Link></Button>
  </div>;
}
