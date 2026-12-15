'use client';

import { useApplyPassed, useRecruitmentDetail } from '@/hooks/apply';

import { formatDate, getApplicationHistory } from '@/lib';
import type { ApplicationHistory } from '@/lib';
import { getApplicationResultState } from '@/lib/applicationResponse';
import { Button } from '@clab/design-system';
import Link from 'next/link';
import { useSyncExternalStore } from 'react';

function getResultMessage(state: ReturnType<typeof getApplicationResultState>, name?: string) {
  switch (state) {
    case 'idle':
      return null;
    case 'passed':
      return {
        eyebrow: '최종 결과',
        title: '합격을 축하드립니다!',
        description: `${name}님과 함께할 활동을 기대하고 응원합니다. \n자세한 안내는 개별 연락으로 드립니다.`,
      };
    case 'rejected':
      return {
        eyebrow: '최종 결과',
        title: '지원과 관심에 감사드립니다.',
        description: '이번 모집에서는 함께하지 못하게 되었습니다. \n지원해 주셔서 감사합니다.',
      };
    case 'outside-window':
      return {
        eyebrow: '최종 결과',
        title: '결과 확인 가능 기간이 아닙니다.',
        description: '발표 시각부터 발표일로부터 7일째 되는 날까지 확인할 수 있습니다.',
      };
    case 'not-found':
      return {
        eyebrow: '지원 내역',
        title: '지원 내역을 찾을 수 없습니다.',
        description: '모집 공고와 학번 정보를 다시 확인해 주세요.',
      };
    case 'error':
      return {
        eyebrow: '최종 결과',
        title: '결과를 불러오지 못했습니다.',
        description: '잠시 후 다시 시도해 주세요.',
      };
  }
}

const subscribeToApplicationHistory = () => () => undefined;

export default function ApplicationHistorySection() {
  const history = useSyncExternalStore<ApplicationHistory | null>(
    subscribeToApplicationHistory,
    getApplicationHistory,
    () => null
  );
  const detailQuery = useRecruitmentDetail(history?.recruitmentId ?? 0);

  const {
    data: result,
    isError,
    isFetching,
    refetch,
  } = useApplyPassed({
    recruitmentId: history?.recruitmentId ?? 0,
    studentId: history?.studentId ?? '',
  });

  if (!history) return null;

  const recruitment = detailQuery.data?.success === true ? detailQuery.data.data : undefined;
  const resultState = getApplicationResultState(result, isError);
  const announcementDate = recruitment?.announcementDate;
  const message =
    announcementDate && !isFetching ? getResultMessage(resultState, result?.data?.name) : null;

  return (
    <div className="mb-10 rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
      <p className="mb-2 text-sm font-bold text-sky-600">지원 내역</p>
      <h2 className="text-2xl font-bold text-gray-900">
        {recruitment?.title ?? '지원한 모집 공고'}
      </h2>
      <p className="mt-2 text-sm text-gray-600">지원이 완료되었습니다.</p>
      {recruitment && (
        <p className="mt-1 text-sm text-gray-500">
          모집 종료일 · {formatDate(recruitment.endDate)}
        </p>
      )}

      <div className="mt-6">
        {detailQuery.isPending || (!recruitment && detailQuery.isFetching) ? (
          <p role="status" className="text-sm text-gray-600">
            결과 확인 일정을 불러오는 중입니다.
          </p>
        ) : detailQuery.data?.success === false && detailQuery.data.errorMessage === 'NOT_FOUND' ? (
          <p role="status" className="text-sm text-gray-600">
            모집 공고를 찾을 수 없어 결과를 확인할 수 없습니다.
          </p>
        ) : !recruitment ? (
          <>
            <p role="status" className="mb-2 text-sm text-gray-600">
              결과 확인 일정을 불러오지 못했습니다.
            </p>
            <Button size="small" onClick={() => void detailQuery.refetch()}>
              일정 다시 불러오기
            </Button>
          </>
        ) : !announcementDate ? (
          <p role="status" className="text-sm text-gray-600">
            최종 결과 발표 일정이 아직 등록되지 않았습니다.
          </p>
        ) : (
          <>
            <p className="mb-2 text-sm text-gray-600">
              최종 결과 발표일 · {formatDate(announcementDate)}
            </p>
            <Button
              className="whitespace-nowrap px-4"
              onClick={() => void refetch()}
              disabled={isFetching}
              color={isFetching ? 'disabled' : 'active'}
            >
              {isFetching ? '확인 중...' : '최종 결과 확인'}
            </Button>
          </>
        )}
      </div>

      {message && (
        <section
          className="mt-8 border-t border-gray-200 px-4 py-10 text-center sm:px-8 sm:py-12"
          aria-live="polite"
        >
          <span className="mt-5 block text-5xl leading-none" aria-hidden="true">
            {resultState === 'passed' ? '🎉' : '✦'}
          </span>
          <h3 className="mt-5 break-keep text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
            {message.title}
          </h3>
          <p className="whitespace-pre-line mx-auto mt-4 max-w-128 break-keep text-sm leading-6 text-gray-600 sm:text-base">
            {message.description}
          </p>
          <div className="mt-8 flex justify-center">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-slate-950 px-5 text-sm font-bold text-white transition-colors hover:bg-sky-600"
            >
              동아리 더 살펴보기
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
