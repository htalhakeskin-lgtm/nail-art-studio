import { describe, expect, it, vi } from "vitest";

import { writeSlot } from "./write-slot";

const pgError = (code: string) => Object.assign(new Error("query"), { cause: { code } });

describe("writeSlot (BR-RND-003)", () => {
  it("returns what the write returns", async () => {
    expect(await writeSlot(() => Promise.resolve(["a"]))).toEqual(["a"]);
  });

  it("is null when the slot is taken", async () => {
    expect(await writeSlot(() => Promise.reject(pgError("23P01")))).toBeNull();
  });

  it("tries again after a deadlock and then finds the slot taken", async () => {
    const write = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(pgError("40P01"))
      .mockRejectedValueOnce(pgError("23P01"));
    expect(await writeSlot(write)).toBeNull();
    expect(write).toHaveBeenCalledTimes(2);
  });

  it("gives up after three deadlocks and passes other errors on", async () => {
    const write = vi.fn(() => Promise.reject(pgError("40P01")));
    await expect(writeSlot(write)).rejects.toThrow();
    expect(write).toHaveBeenCalledTimes(3);
    await expect(writeSlot(() => Promise.reject(pgError("23505")))).rejects.toThrow();
  });
});
