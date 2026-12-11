import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ session: vi.fn(), rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { getSession: mocks.session }, rpc: mocks.rpc } }));

import { MAX_VIDEO_BYTES, mediaContentType, videoProblem } from "./cloud-content";
import { createDefaultState, getAcademyState, resetState, setState } from "./academy";
import { emptyContent, mergeLegacyContent } from "./content-transfer";

describe("cloud video rules", () => {
  it("accepts MP4, MOV and WEBM at the 50 MB limit", () => {
    for (const [name, type] of [["phone.mp4", "video/mp4"], ["phone.mov", "video/quicktime"], ["phone.webm", "video/webm"]]) {
      if (!name || !type) throw new Error("Missing file fixture");
      expect(videoProblem({ name, type, size: 50 * 1024 * 1024 })).toBeNull();
    }
    expect(MAX_VIDEO_BYTES).toBe(52428800);
  });
  it("rejects videos larger than 50 MB", () => {
    expect(videoProblem({ name: "big.mp4", type: "video/mp4", size: 52428801 })).not.toBeNull();
  });
  it("rejects unsupported formats and empty files", () => {
    expect(videoProblem({ name: "doc.pdf", type: "application/pdf", size: 100 })).not.toBeNull();
    expect(videoProblem({ name: "empty.mp4", type: "video/mp4", size: 0 })).not.toBeNull();
  });
  it("maps phone extensions to storage MIME types", () => {
    expect(mediaContentType({ name: "PHONE.MOV", type: "" }, "videos")).toBe("video/quicktime");
    expect(mediaContentType({ name: "phone.mp4", type: "" }, "videos")).toBe("video/mp4");
    expect(mediaContentType({ name: "phone.webm", type: "" }, "videos")).toBe("video/webm");
  });
});

describe("content preservation", () => {
  beforeEach(() => { localStorage.clear(); });
  it("reset keeps every shared content kind intact", () => {
    const original = createDefaultState();
    original.quizzes = [{ id: "real-test", title: "Test", description: "", questions: [], published: true }];
    setState(() => original);
    expect(resetState()).toBe(true);
    const result = getAcademyState();
    for (const kind of ["modules", "lessons", "materials", "quizzes", "announcements"] as const) expect(result[kind]).toEqual(original[kind]);
  });
  it("imports conflicting modules and lessons without replacing cloud rows", () => {
    const current = emptyContent();
    current.modules = [{ id: "m", title: "Cloud", description: "", published: true }];
    const legacy = emptyContent();
    legacy.modules = [{ id: "m", title: "Local", description: "", published: true }];
    const lesson = createDefaultState().lessons[0];
    if (!lesson) throw new Error("Missing lesson fixture");
    legacy.lessons = [{ ...lesson, id: "local", moduleId: "m", sample: false }];
    const merged = mergeLegacyContent(current, legacy);
    expect(merged.modules.map((m) => m.title)).toEqual(["Cloud", "Local"]);
    expect(merged.lessons[0]?.moduleId).toBe("m-import-1");
    expect(current.modules).toHaveLength(1);
  });
});