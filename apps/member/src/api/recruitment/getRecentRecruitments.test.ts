import { beforeEach, describe, expect, it, vi } from "vitest";

import { baseApi } from "@/api/config";

import { getRecentRecruitments } from "./getRecentRecruitments";

vi.mock("@/api/config", () => ({
  baseApi: { get: vi.fn() },
  END_POINT: { RECRUITMENT: { BASE: "recruitments" } },
}));

const get = vi.mocked(baseApi.get);

describe("getRecentRecruitments", () => {
  beforeEach(() => get.mockReset());

  it("uses the recent list including closed recruitments", async () => {
    const closed = {
      id: 7,
      status: "종료",
      title: "지난 모집",
      applicationType: "NORMAL",
      startDate: "2026-07-01T00:00:00",
      endDate: "2026-07-15T00:00:00",
    };
    get.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      data: { success: true, data: [closed] },
    });

    await expect(getRecentRecruitments()).resolves.toEqual([closed]);
    expect(get).toHaveBeenCalledWith("recruitments");
  });

  it("treats a business failure with HTTP 200 as a query error", async () => {
    get.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      data: { success: false, data: null },
    });

    await expect(getRecentRecruitments()).rejects.toThrow();
  });

  it("treats a network failure as a query error", async () => {
    get.mockResolvedValue({
      ok: false,
      status: 0,
      error: { message: "Offline" },
    });

    await expect(getRecentRecruitments()).rejects.toThrow();
  });
});
