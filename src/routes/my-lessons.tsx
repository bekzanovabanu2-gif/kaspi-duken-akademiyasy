import { createFileRoute } from "@tanstack/react-router";
import { MyLessons } from "@/components/academy/MyLessons";

export const Route = createFileRoute("/my-lessons")({
  head: () => ({ meta: [
    { title: "Менің сабақтарым — Kaspi Дүкен Академиясы" },
    { name: "description", content: "Оқушыға тағайындалған жеке сабақ кестесі, бейнелер мен материалдар." },
    { property: "og:title", content: "Менің сабақтарым — Kaspi Академия" },
    { property: "og:description", content: "Жеке сабақтарыңыздың күні, уақыты және статусы." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: MyLessons,
});
