import { describe, expect, it } from "vitest";
import { emptySchedule, filterSchedule, monthCalendarDays, periodRange, scheduleProblem, scheduleWarnings, shiftPeriod, type ScheduleEntry } from "./schedule";

const entry = (overrides: Partial<ScheduleEntry> = {}): ScheduleEntry => ({
  id: "one", student_user_id: "student-one", student_name: "Айгерім Сапарова", phone: "+77001234567", lesson_date: "2026-12-14", start_time: "10:00:00",
  topic: "Kaspi Магазинді тіркеу", format: "online", status: "pending", payment_status: "unpaid", note: "",
  created_at: "2026-12-13T00:00:00Z", updated_at: "2026-12-13T00:00:00Z", ...overrides,
});

describe("lesson schedule rules", () => {
  it("warns when two students occupy the same date and time", () => {
    const form = { ...emptySchedule("2026-12-14"), student_name: "Мөлдір", topic: "Жаңа сабақ" };
    expect(scheduleWarnings(form, [entry()]).join(" ")).toContain("басқа оқушы");
  });
  it("warns about a repeated booking for the same student but ignores cancelled lessons", () => {
    const form = { ...emptySchedule("2026-12-14"), student_name: "айгерім сапарова", topic: "Қайта жазу" };
    expect(scheduleWarnings(form, [entry()]).join(" ")).toContain("бұрын жазылған");
    expect(scheduleWarnings(form, [entry({ status: "cancelled" })])).toEqual([]);
  });
  it("does not report the entry being edited as its own conflict", () => {
    const form = { ...emptySchedule("2026-12-14"), id: "one", student_name: "Айгерім Сапарова", topic: "Өңдеу" };
    expect(scheduleWarnings(form, [entry()])).toEqual([]);
  });
  it("uses Monday-first week and exact month ranges", () => {
    expect(periodRange("2026-12-13", "week")).toEqual({ start: "2026-12-07", end: "2026-12-13" });
    expect(periodRange("2026-12-13", "month")).toEqual({ start: "2026-12-01", end: "2026-12-31" });
    expect(monthCalendarDays("2026-12-13")).toHaveLength(42);
  });
  it("moves day, week and month controls predictably", () => {
    expect(shiftPeriod("2026-12-13", "day", 1)).toBe("2026-12-14");
    expect(shiftPeriod("2026-12-13", "week", -1)).toBe("2026-12-06");
    expect(shiftPeriod("2027-01-31", "month", -1)).toBe("2026-12-31");
  });
  it("filters by student name and selected date", () => {
    const entries = [entry(), entry({ id: "two", student_name: "Мөлдір", lesson_date: "2026-12-15" })];
    expect(filterSchedule(entries, "айгерім", "2026-12-14", "day").map((item) => item.id)).toEqual(["one"]);
    expect(filterSchedule(entries, "", "2026-12-14", "day")).toHaveLength(1);
  });
  it("requires student name, date, time and topic", () => {
    const form = emptySchedule("2026-12-14");
    expect(scheduleProblem(form)).toContain("аккаунтын");
    expect(scheduleProblem({ ...form, student_user_id: "student-one" })).toContain("аты-жөнін");
    expect(scheduleProblem({ ...form, student_user_id: "student-one", student_name: "Айгерім", topic: "Тіркеу" })).toBeNull();
  });
});
