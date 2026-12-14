import { createFileRoute } from "@tanstack/react-router";
import { StudentLogin } from "@/components/academy/StudentLogin";

export const Route = createFileRoute("/student-login")({
  head: () => ({ meta: [
    { title: "Оқушы кабинетіне кіру — Kaspi Дүкен Академиясы" },
    { name: "description", content: "Оқушыға тағайындалған жеке сабақ кестесі мен оқу материалдарына кіру." },
    { property: "og:title", content: "Оқушы кабинеті — Kaspi Академия" },
    { property: "og:description", content: "Жеке сабақ кестесі мен оқу материалдары." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: StudentLogin,
});
