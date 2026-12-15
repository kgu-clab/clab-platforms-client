'use client';

import { ApplyFormSection, ApplyProcessSection, FAQSection } from '@/components/apply';
import { useRecruitmentDetail } from '@/hooks/apply';
import { Button } from '@clab/design-system';

export default function ApplyDetailContent({ id }: { id: string }) {
  const recruitmentId = Number(id);
  const isValidId = Number.isSafeInteger(recruitmentId) && recruitmentId > 0;
  const { data, isLoading, isFetching, refetch } = useRecruitmentDetail(
    isValidId ? recruitmentId : 0
  );
  const recruitment = data?.success === true ? data.data : null;

  if (!isValidId) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-gray-500">잘못된 접근입니다.</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-gray-500">로딩 중...</p>
      </div>
    );
  }

  if (!recruitment) {
    const notFound = data?.errorMessage === 'NOT_FOUND' || data?.success === true;
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gray-50">
        <p className="text-gray-500">
          {notFound
            ? '모집 공고를 찾을 수 없습니다.'
            : '모집 공고를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'}
        </p>
        {!notFound && (
          <Button size="small" disabled={isFetching} onClick={() => void refetch()}>
            다시 시도
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-gray-50 pt-24">
      <ApplyProcessSection applicationType={recruitment.applicationType} />
      <ApplyFormSection key={recruitmentId} recruitment={recruitment} />
      <FAQSection />
    </div>
  );
}
