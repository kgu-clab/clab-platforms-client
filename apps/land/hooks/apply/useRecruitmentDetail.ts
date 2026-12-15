import { useQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';

import { END_POINT, RECRUITMENT_QUERY_KEY } from '@/constants';
import { apiClient } from '@/lib';
import type { RecruitmentDetailResponse } from '@/types';

async function getRecruitmentDetail(id: number): Promise<RecruitmentDetailResponse> {
  try {
    const { data } = await apiClient.get<RecruitmentDetailResponse>(
      END_POINT.RECRUITMENT_DETAIL(id)
    );
    return data;
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) {
      return { success: false, errorMessage: 'NOT_FOUND' };
    }
    throw error;
  }
}

/**
 * 모집 공고 상세를 조회합니다.
 */
export function useRecruitmentDetail(id: number) {
  return useQuery({
    queryKey: RECRUITMENT_QUERY_KEY.DETAIL(id),
    queryFn: () => getRecruitmentDetail(id),
    enabled: id > 0,
  });
}
