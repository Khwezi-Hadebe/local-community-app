import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ApiResult } from "@/lib/client/api";
import { saveForLater, sendSavedReports } from "@/lib/client/offlineReports";
import type { FareReportInput } from "@/lib/fares/schemas";

const report = (routeId: string): FareReportInput => ({
  reportId: `id-${routeId}`,
  routeId,
  fareCents: 1700,
  travelledOn: "2026-06-30",
  locale: "zu",
});

/** The three localStorage methods the queue uses, kept in memory. */
function memoryStorage(): Storage {
  const items = new Map<string, string>();
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
    removeItem: (key: string) => void items.delete(key),
  } as Storage;
}

let storage: Storage;
beforeEach(() => {
  storage = memoryStorage();
  saveForLater(report("a"), storage);
  saveForLater(report("b"), storage);
});

const answer = (result: ApiResult<unknown>) => vi.fn(async () => result);

describe("sendSavedReports", () => {
  it("sends every saved report once", async () => {
    const send = answer({ ok: true, data: {} });
    expect(await sendSavedReports(send, storage)).toBe(2);
    expect(await sendSavedReports(send, storage)).toBe(0);
    expect(send).toHaveBeenCalledTimes(2);
  });

  it("keeps reports while the phone is still offline", async () => {
    expect(await sendSavedReports(answer({ ok: false, error: "offline" }), storage)).toBe(0);
    expect(await sendSavedReports(answer({ ok: true, data: {} }), storage)).toBe(2);
  });

  it("still has a report if the page closes before the server answers", () => {
    void sendSavedReports(() => new Promise(() => {}), storage);
    expect(storage.getItem("malini.offlineReports")).toContain('"routeId":"a"');
  });

  it("counts a duplicate as delivered, because the server already has it", async () => {
    expect(await sendSavedReports(answer({ ok: false, error: "duplicate" }), storage)).toBe(2);
  });

  it("drops reports the server will never accept", async () => {
    await sendSavedReports(answer({ ok: false, error: "invalid_request" }), storage);
    const send = answer({ ok: true, data: {} });
    await sendSavedReports(send, storage);
    expect(send).not.toHaveBeenCalled();
  });
});
