import { beforeEach, describe, expect, it, vi } from "vitest";

import { authApi } from "@/api/config";

import {
  createRecruitment,
  updateRecruitment,
  deleteRecruitment,
} from "./recruitmentMutations";
vi.mock("@/api/config", () => ({
  authApi: { post: vi.fn(), patch: vi.fn(), del: vi.fn() },
  END_POINT: {
    RECRUITMENT: {
      BASE: "recruitments",
      DETAIL: (id: number) => `recruitments/${id}`,
    },
  },
}));
const body = {
  title: "공고",
  teamIntroduction: "소개",
  startDate: "2026-12-01T09:12:34",
  endDate: "2026-12-02T09:12:34",
  announcementDate: "2026-12-03T09:12:34",
  processTimeline: "면접",
  applicationType: "NORMAL" as const,
  jobDescription: "설명",
  target: "대상",
};
beforeEach(() => vi.resetAllMocks());
describe.each([
  ["post", () => createRecruitment(body), ["recruitments", body]],
  [
    "patch",
    () => updateRecruitment({ recruitmentId: 7, body }),
    ["recruitments/7", body],
  ],
  ["del", () => deleteRecruitment(7), ["recruitments/7"]],
] as const)("recruitment %s", (method, mutate, args) => {
  it("uses authenticated API and unwraps numeric ID", async () => {
    vi.mocked(authApi[method]).mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      data: { success: true, data: 7 },
    });
    await expect(mutate()).resolves.toBe(7);
    expect(authApi[method]).toHaveBeenCalledWith(...args);
  });
  it.each([
    { success: false, data: 7 },
    { success: true, data: null },
    { success: true, data: "7" },
    { success: true, data: 0 },
    { success: true, data: 1.5 },
  ])("rejects HTTP OK with invalid envelope %j", async (data) => {
    vi.mocked(authApi[method]).mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      data,
    });
    await expect(mutate()).rejects.toThrow();
  });
  it("rejects transport failures", async () => {
    vi.mocked(authApi[method]).mockResolvedValue({
      ok: false,
      status: 403,
      error: { message: "Forbidden" },
    });
    await expect(mutate()).rejects.toThrow();
  });
});
