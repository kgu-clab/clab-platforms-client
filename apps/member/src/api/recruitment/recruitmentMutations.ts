import { authApi, END_POINT } from "@/api/config";
import type { BaseApiResponse } from "@/api/config/api-base-types";
import type { ApiResult } from "@/api/config/api-client-handler";

import type { RecruitmentWriteRequest } from "./api.model";

function unwrap(result: ApiResult<BaseApiResponse<number>>): number {
  if (
    !result.ok ||
    result.data?.success !== true ||
    !Number.isSafeInteger(result.data.data) ||
    result.data.data <= 0
  ) {
    throw new Error("모집 공고 처리에 실패했습니다. 다시 시도해 주세요.");
  }
  return result.data.data;
}

export async function createRecruitment(body: RecruitmentWriteRequest) {
  return unwrap(
    await authApi.post<BaseApiResponse<number>, RecruitmentWriteRequest>(
      END_POINT.RECRUITMENT.BASE,
      body,
    ),
  );
}

export async function updateRecruitment({
  recruitmentId,
  body,
}: {
  recruitmentId: number;
  body: RecruitmentWriteRequest;
}) {
  return unwrap(
    await authApi.patch<BaseApiResponse<number>, RecruitmentWriteRequest>(
      END_POINT.RECRUITMENT.DETAIL(recruitmentId),
      body,
    ),
  );
}

export async function deleteRecruitment(recruitmentId: number) {
  return unwrap(
    await authApi.del<BaseApiResponse<number>>(
      END_POINT.RECRUITMENT.DETAIL(recruitmentId),
    ),
  );
}
