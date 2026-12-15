import type { ApplicationResultResponse } from '../types/apply';

export function getApplicationResultState(
  result: ApplicationResultResponse | undefined,
  isError: boolean
) {
  if (isError) return 'error';
  if (!result) return 'idle';
  if (result.success === true) {
    if (!result.data?.name) return 'not-found';
    if (result.data.isPass === true) return 'passed';
    if (result.data.isPass === false) return 'rejected';
  } else {
    if (result.errorMessage === 'INVALID_RECRUITMENT_CLOSURE_WINDOW') return 'outside-window';
    if (result.errorMessage === 'NOT_FOUND') return 'not-found';
  }
  return 'error';
}

export function getApplicationSubmissionState(response?: {
  success?: boolean;
  errorMessage?: string;
}) {
  if (response?.success === true) return 'submitted';
  return response?.errorMessage === 'RECRUITMENT_NOT_ACTIVE' ? 'inactive' : 'error';
}
