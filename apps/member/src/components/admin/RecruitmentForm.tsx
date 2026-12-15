import {
  Button,
  Header,
  Input,
  Scrollable,
  Section,
  Textarea,
  Title,
} from "@clab/design-system";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { GoChevronLeft } from "react-icons/go";
import { useNavigate } from "react-router";

import { applicationKeys } from "@/api/application";
import type {
  RecruitmentDetailsResponseDto,
  RecruitmentWriteRequest,
} from "@/api/recruitment";
import { recruitmentKeys } from "@/api/recruitment";
import {
  createRecruitment,
  updateRecruitment,
} from "@/api/recruitment/recruitmentMutations";
import { ROUTE, TOAST_MESSAGES } from "@/constants";
import { showSuccessToast } from "@/utils/toast";

const textFields = [
  ["teamIntroduction", "팀 소개"],
  ["processTimeline", "모집 일정"],
  ["jobDescription", "활동 설명"],
  ["target", "모집 대상"],
] as const;
const dateFields = [
  ["startDate", "모집 시작일"],
  ["endDate", "모집 종료일"],
  ["announcementDate", "합격자 발표일"],
] as const;
// datetime-local may omit zero seconds. Compare and send KST wall-clock values, without timezone conversion.
const withSeconds = (value: string) =>
  value.length === 16
    ? `${value}:00`
    : value.replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");

export default function RecruitmentForm({
  recruitment,
}: {
  recruitment?: RecruitmentDetailsResponseDto;
}) {
  const navigate = useNavigate();
  const client = useQueryClient();
  const busy = useRef(false);
  const [form, setForm] = useState<RecruitmentWriteRequest>(() => ({
    title: recruitment?.title ?? "",
    teamIntroduction: recruitment?.teamIntroduction ?? "",
    startDate: recruitment?.startDate ?? "",
    endDate: recruitment?.endDate ?? "",
    announcementDate: recruitment?.announcementDate ?? "",
    processTimeline: recruitment?.processTimeline ?? "",
    applicationType: recruitment?.applicationType ?? "NORMAL",
    jobDescription: recruitment?.jobDescription ?? "",
    target: recruitment?.target ?? "",
  }));
  const back = `${ROUTE.ADMIN_MEMBER}?tab=APPLICATIONS`;
  const mutation = useMutation({
    mutationFn: (body: RecruitmentWriteRequest) =>
      recruitment
        ? updateRecruitment({ recruitmentId: recruitment.id, body })
        : createRecruitment(body),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: recruitmentKeys.all });
      void client.invalidateQueries({ queryKey: applicationKeys.all });
      showSuccessToast(TOAST_MESSAGES.RECRUITMENT_SAVE);
      navigate(back);
    },
    onSettled: () => {
      busy.current = false;
    },
  });
  const nonblank = Object.values(form).every(
    (value) => value.trim().length > 0,
  );
  const validDates = dateFields.every(([key]) =>
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(form[key]),
  );
  const ordered =
    withSeconds(form.startDate) <= withSeconds(form.endDate) &&
    withSeconds(form.endDate) <= withSeconds(form.announcementDate);
  const valid = nonblank && validDates && ordered;
  const update = (key: keyof RecruitmentWriteRequest, value: string) =>
    setForm((previous) => ({ ...previous, [key]: value }));
  const submit = () => {
    if (!valid || busy.current) return;
    busy.current = true;
    mutation.mutate({
      ...form,
      startDate: withSeconds(form.startDate),
      endDate: withSeconds(form.endDate),
      announcementDate: withSeconds(form.announcementDate),
    });
  };
  return (
    <>
      <Header
        className="absolute left-0 right-0 top-0 bg-white"
        left={
          <button
            type="button"
            aria-label="신청 목록으로"
            onClick={() => navigate(back)}
            className="flex items-center gap-2"
          >
            <GoChevronLeft size={24} />
            <Title>{recruitment ? "모집 공고 수정" : "모집 공고 작성"}</Title>
          </button>
        }
      />
      <Scrollable className="pt-header-height px-gutter gap-xl pb-32">
        <Section title="모집 공고">
          <label>
            제목
            <Input
              name="title"
              value={form.title}
              onChange={(e) => update("title", e.target.value)}
            />
          </label>
          <label>
            모집 유형
            <select
              name="applicationType"
              className="border-gray-2 p-md w-full rounded-md border"
              value={form.applicationType}
              onChange={(e) => update("applicationType", e.target.value)}
            >
              <option value="NORMAL">일반</option>
              <option value="OPERATION">운영진</option>
              <option value="CORE_TEAM">코어팀</option>
            </select>
          </label>
        </Section>
        <Section title="모집 기간">
          <p className="text-14-regular">
            한국 시간(KST) 기준입니다. 발표일을 반드시 입력해 주세요.
          </p>
          {dateFields.map(([key, label]) => (
            <label key={key}>
              {label}
              <Input
                name={key}
                type="datetime-local"
                step="1"
                value={form[key]}
                onChange={(e) => update(key, e.target.value)}
              />
            </label>
          ))}
          {validDates && !ordered && (
            <p role="alert">
              모집 시작일 ≤ 모집 종료일 ≤ 합격자 발표일 순서로 입력해 주세요.
            </p>
          )}
        </Section>
        <Section title="모집 내용">
          {textFields.map(([key, label]) => (
            <label key={key}>
              {label}
              <Textarea
                name={key}
                value={form[key]}
                onChange={(e) => update(key, e.target.value)}
              />
            </label>
          ))}
          <p className="text-14-regular">
            모든 항목을 입력해 주세요. 내용은 일반 텍스트로 저장됩니다.
          </p>
          {mutation.isError && <p role="alert">{mutation.error.message}</p>}
        </Section>
      </Scrollable>
      <div className="border-gray-2 p-xl fixed bottom-0 left-0 right-0 border-t bg-white">
        <Button
          size="large"
          disabled={!valid || mutation.isPending}
          color={!valid || mutation.isPending ? "disabled" : "active"}
          onClick={submit}
        >
          {recruitment ? "수정하기" : "글 작성하기"}
        </Button>
      </div>
    </>
  );
}
