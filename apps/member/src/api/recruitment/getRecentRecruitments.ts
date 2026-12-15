import { baseApi, END_POINT } from "@/api/config";
import type { BaseApiResponse } from "@/api/config/api-base-types";

import type { RecruitmentSummary } from "./api.model";

export async function getRecentRecruitments() {
  const result = await baseApi.get<BaseApiResponse<RecruitmentSummary[]>>(
    END_POINT.RECRUITMENT.BASE,
  );
  if (
    !result.ok ||
    result.data.success !== true ||
    !Array.isArray(result.data.data)
  ) {
    throw new Error("최근 모집 공고를 불러오지 못했습니다.");
  }
  return result.data.data;
}
