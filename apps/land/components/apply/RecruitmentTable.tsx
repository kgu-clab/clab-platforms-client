'use client';

import { LandingSection } from '@/components/common';
import Link from 'next/link';

import ApplicationHistorySection from './ApplicationHistorySection';
import { APPLICATION_TYPE, ROUTES } from '@/constants';
import { useRecruitments } from '@/hooks/apply';

import { formatDate } from '@/lib';
import type { Recruitment } from '@/types';
import { Chip } from '@clab/design-system';

export default function RecruitmentTable() {
  const { data, isPending, isError } = useRecruitments();
  const recruitments: Recruitment[] = data?.data ?? [];
  const openRecruitments = recruitments.filter(({ status }) => status === '진행중');
  let emptyMessage = '현재 접수 중인 모집 공고가 없습니다.';
  if (isPending) {
    emptyMessage = '모집 공고를 불러오는 중입니다.';
  } else if (isError) {
    emptyMessage = '모집 공고를 불러오지 못했습니다.';
  }

  return (
    <LandingSection
      className="h-auto items-stretch bg-gray-50 px-10 py-16 lg:px-[30%]"
      innerClassName="max-w-none"
    >
      <ApplicationHistorySection />
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-sm font-bold text-sky-600">지원 접수</p>
          <h2 className="text-2xl font-bold">모집 공고</h2>
        </div>
      </div>
      <div className="flex flex-col gap-4">
        {openRecruitments.map((recruitment) => (
          <RecruitmentCard key={recruitment.id} recruitment={recruitment} />
        ))}
        {openRecruitments.length === 0 && (
          <p className="py-10 text-center text-gray-500">{emptyMessage}</p>
        )}
      </div>
    </LandingSection>
  );
}

function RecruitmentCard({ recruitment }: { recruitment: Recruitment }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="flex items-center justify-between mb-3">
        <Chip color="green">{recruitment.status}</Chip>
        <span className="text-xs text-gray-400">
          {APPLICATION_TYPE[recruitment.applicationType]}
        </span>
      </div>
      <h3 className="font-semibold text-gray-900 mb-1">{recruitment.title}</h3>
      <p className="text-sm text-gray-500 mb-1">
        {formatDate(recruitment.startDate)} ~ {formatDate(recruitment.endDate)}
      </p>
      <p className="text-sm text-gray-400 mb-4">대상: {recruitment.target}</p>
      <Link
        className="flex h-8.25 w-fit cursor-pointer items-center justify-center rounded-full bg-primary px-lg py-md text-[14px] font-medium text-white active:brightness-90"
        href={`${ROUTES.APPLY}/${recruitment.id}`}
      >
        지원하기
      </Link>
    </div>
  );
}
