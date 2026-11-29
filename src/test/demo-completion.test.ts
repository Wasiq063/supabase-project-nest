import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { completeOneTimeDemo, readOneTimeDemo } from "@/features/grito/demo-completion";

describe("One-time demo completion", () => {
  beforeEach(() => sessionStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it("keeps only the latest completion time in this tab", () => {
    expect(readOneTimeDemo()).toBeNull();
    const first = new Date("2026-12-01T12:00:00Z");
    const second = new Date("2026-12-01T12:05:00Z");
    vi.useFakeTimers();
    try {
      vi.setSystemTime(first);
      expect(completeOneTimeDemo()).toBe(true);
      expect(readOneTimeDemo()).toBe(first.toISOString());
      vi.setSystemTime(second);
      expect(completeOneTimeDemo()).toBe(true);
      expect(readOneTimeDemo()).toBe(second.toISOString());
      expect(sessionStorage.length).toBe(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it("reports unavailable browser storage", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementationOnce(() => {
      throw new DOMException("Storage blocked");
    });
    expect(completeOneTimeDemo()).toBe(false);
    expect(readOneTimeDemo()).toBeNull();
  });
});
