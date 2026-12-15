import { Chip, Section } from "@clab/design-system";

import type { ApplicationResponseDto } from "@/api/application";

import AdminListState from "./AdminListState";
import AdminPagination from "./AdminPagination";
import ApplicationCard from "./ApplicationCard";

export type ApplicationPassFilter = "ALL" | "PASS" | "FAIL";

interface ApplicationSectionProps {
  selectedRecruitmentId: number | null;
  passFilter: ApplicationPassFilter;
  applications: ApplicationResponseDto[];
  totalItems: number;
  currentPage: number;
  totalPages: number;
  isPending: boolean;
  isError: boolean;
  isMutating: boolean;

  onSelectPassFilter: (filter: ApplicationPassFilter) => void;
  onApprove: (application: ApplicationResponseDto) => void;
  onReject: (application: ApplicationResponseDto) => void;
  onPageChange: (page: number) => void;
}

export default function ApplicationSection({
  selectedRecruitmentId,
  passFilter,
  applications,
  totalItems,
  currentPage,
  totalPages,
  isPending,
  isError,
  isMutating,

  onSelectPassFilter,
  onApprove,
  onReject,
  onPageChange,
}: ApplicationSectionProps) {
  if (selectedRecruitmentId === null) {
    return (
      <Section title="지원자">
        <AdminListState
          isPending={isPending}
          isError={isError}
          isEmpty={!isPending && !isError}
          emptyMessage="조회할 모집 공고를 선택해 주세요."
          errorMessage="모집 공고를 불러온 뒤 지원자를 조회할 수 있어요."
        />
      </Section>
    );
  }

  return (
    <Section
      title={isPending || isError ? "지원자" : `가입 신청 ${totalItems}건`}
    >
      <div className="gap-sm mb-lg flex flex-wrap">
        {(
          [
            ["ALL", "전체"],
            ["PASS", "합격"],
            ["FAIL", "불합격"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => onSelectPassFilter(value)}
          >
            <Chip color={passFilter === value ? "primary" : "disabled"}>
              {label}
            </Chip>
          </button>
        ))}
      </div>
      <AdminListState
        isPending={isPending}
        isError={isError}
        isEmpty={!isPending && !isError && applications.length === 0}
        emptyMessage="조건에 맞는 가입 신청이 없습니다."
      />

      <div className="gap-md flex flex-col">
        {applications.map((application) => (
          <ApplicationCard
            key={`${application.recruitmentId}-${application.studentId}`}
            application={application}
            isMutating={isMutating}
            onApprove={() => onApprove(application)}
            onReject={() => onReject(application)}
          />
        ))}
      </div>
      <AdminPagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={onPageChange}
      />
    </Section>
  );
}
