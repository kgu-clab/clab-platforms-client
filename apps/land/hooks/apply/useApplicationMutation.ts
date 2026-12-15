import { useMutation } from '@tanstack/react-query';
import { isAxiosError } from 'axios';

import { END_POINT, FORM_FIELD_MAX_LENGTH } from '@/constants';
import { apiClient } from '@/lib';
import { getApplicationSubmissionState } from '@/lib/applicationResponse';
import type { ApplicationForm } from '@/types';

async function postApplication(body: ApplicationForm) {
  if (body.interests.length > FORM_FIELD_MAX_LENGTH.INTERESTS) {
    throw new Error(`관심 분야는 최대 ${FORM_FIELD_MAX_LENGTH.INTERESTS}자까지 입력 가능합니다.`);
  }
  if (body.otherActivities.length > FORM_FIELD_MAX_LENGTH.OTHER_ACTIVITIES) {
    throw new Error(
      `다른 동아리/활동은 최대 ${FORM_FIELD_MAX_LENGTH.OTHER_ACTIVITIES}자까지 입력 가능합니다.`
    );
  }

  const { data } = await apiClient.post<ApplicationSubmissionResponse>(
    END_POINT.APPLICATIONS,
    body
  );
  return data;
}

type ApplicationSubmissionResponse = { success: boolean; errorMessage?: string };

interface Props {
  onApplyResult: (state: ReturnType<typeof getApplicationSubmissionState>) => void;
  onApplySuccess: (application: ApplicationForm) => void;
}

/**
 * 동아리를 지원합니다.
 */
export const useApplicationMutation = ({ onApplyResult, onApplySuccess }: Props) => {
  const { mutate: applicationMutate, isPending } = useMutation({
    mutationFn: postApplication,
    onSuccess: (data, application) => {
      const state = getApplicationSubmissionState(data);
      if (state === 'submitted') onApplySuccess(application);
      onApplyResult(state);
    },
    onError: (error) => {
      const response = isAxiosError<ApplicationSubmissionResponse>(error)
        ? error.response?.data
        : undefined;
      onApplyResult(getApplicationSubmissionState(response));
    },
  });

  return { applicationMutate, isPending };
};
