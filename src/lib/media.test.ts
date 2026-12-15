import { describe, expect, it } from "vitest";
import { mediaUrl, validMediaPath } from "./media";

describe("access-checked media URLs", () => {
  it("uses a same-origin endpoint without a reusable storage token", () => {
    const url = mediaUrl("videos/123-file.mp4");
    expect(url).toBe("/api/media?path=videos%2F123-file.mp4");
    expect(url).not.toContain("token=");
  });

  it("accepts generated video and resource paths", () => {
    expect(validMediaPath("videos/550e8400-e29b-41d4-a716-446655440000-lesson.mp4")).toBe(true);
    expect(validMediaPath("files/550e8400-e29b-41d4-a716-446655440000-notes.pdf")).toBe(true);
  });

  it("rejects traversal, external URLs, and unknown folders", () => {
    expect(validMediaPath("videos/../private.mp4")).toBe(false);
    expect(validMediaPath("https://example.com/file.mp4")).toBe(false);
    expect(validMediaPath("private/file.mp4")).toBe(false);
  });
});
