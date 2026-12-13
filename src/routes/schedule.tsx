import { createFileRoute } from "@tanstack/react-router";
import { ScheduleManager } from "@/components/academy/ScheduleManager";

export const Route = createFileRoute("/schedule")({
  head: () => ({ meta: [
    { title: "Сабақ кестесі — Kaspi Дүкен Академиясы" },
    { name: "description", content: "Жеке әкімшіге арналған оқушылардың сабақ кестесін басқару." },
    { property: "og:title", content: "Сабақ кестесі — Kaspi Академия" },
    { property: "og:description", content: "Оқушылардың жеке сабақтарын жоспарлау және басқару." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: ScheduleManager,
});
