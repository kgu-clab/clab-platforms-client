import { Chip, Dropdown, PlusButton, Section } from "@clab/design-system";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { IoEllipsisHorizontal } from "react-icons/io5";
import { useNavigate } from "react-router";

import { ConfirmModal } from "@/components/common";

import { applicationKeys } from "@/api/application";
import { recruitmentKeys, recruitmentQueries } from "@/api/recruitment";
import type { RecruitmentSummary } from "@/api/recruitment";
import { userQueries } from "@/api/user/api.query";
import { ROUTE, TOAST_MESSAGES } from "@/constants";
import { showSuccessToast } from "@/utils/toast";

import AdminListState from "./AdminListState";

interface Props {
  recruitments: RecruitmentSummary[];
  selectedId: number | null;
  isPending: boolean;
  isError: boolean;
  onSelect: (id: number) => void;
  onDeleted: (id: number) => void;
}

export default function RecruitmentSection({
  recruitments,
  selectedId,
  isPending,
  isError,
  onSelect,
  onDeleted,
}: Props) {
  const { data: user, isError: isUserError } = useQuery(
    userQueries.getUserInfoQuery(),
  );
  const canManage =
    !isUserError && user?.success === true && user.data.roleLevel === 3;
  const navigate = useNavigate();
  const client = useQueryClient();
  const [confirm, setConfirm] = useState<RecruitmentSummary | null>(null);
  const busy = useRef(false);
  const mutation = useMutation({
    ...recruitmentQueries.deleteMutation,
    onSuccess: (_result, id) => {
      onDeleted(id);
      setConfirm(null);
      void client.invalidateQueries({ queryKey: recruitmentKeys.all });
      void client.invalidateQueries({ queryKey: applicationKeys.all });
      showSuccessToast(TOAST_MESSAGES.RECRUITMENT_DELETE);
    },
    onSettled: () => {
      busy.current = false;
    },
  });

  return (
    <Section className="mb-xl" aria-labelledby="recruitment-heading">
      <h2 id="recruitment-heading" className="text-20-semibold">
        모집 공고
      </h2>
      {recruitments.length > 0 ? (
        <>
          <p className="text-14-regular text-gray-4">
            공고를 선택하면 아래에서 지원자를 확인할 수 있어요.
          </p>
          <ul className="gap-sm grid sm:grid-cols-2">
            {recruitments.map((post) => {
              const selected = post.id === selectedId;
              return (
                <li
                  key={post.id}
                  className={`flex min-w-0 items-center rounded-xl border ${selected ? "border-primary bg-primary/10" : "border-gray-2 bg-gray-1"}`}
                >
                  <button
                    type="button"
                    aria-pressed={selected}
                    className="gap-sm p-lg focus-visible:outline-primary flex min-w-0 flex-1 cursor-pointer flex-col items-start rounded-xl text-left focus-visible:outline-2 focus-visible:-outline-offset-2"
                    onClick={() => onSelect(post.id)}
                  >
                    <span className="text-15-medium w-full break-words text-black">
                      {post.title}
                    </span>
                    <Chip
                      color={post.status === "종료" ? "disabled" : "primary"}
                    >
                      {post.status}
                    </Chip>
                  </button>
                  {canManage && (
                    <Dropdown
                      align="end"
                      trigger={
                        <button
                          type="button"
                          aria-label={`${post.title} 관리 메뉴`}
                          disabled={mutation.isPending}
                          className="mr-sm hover:bg-gray-2 focus-visible:outline-primary grid size-11 shrink-0 cursor-pointer place-items-center rounded-full focus-visible:outline-2 disabled:opacity-50"
                        >
                          <IoEllipsisHorizontal size={20} />
                        </button>
                      }
                    >
                      <Dropdown.Item
                        onSelect={() =>
                          navigate(
                            ROUTE.ADMIN_RECRUITMENT_EDIT.replace(
                              ":id",
                              String(post.id),
                            ),
                          )
                        }
                      >
                        수정
                      </Dropdown.Item>
                      <Dropdown.Item
                        destructive
                        onSelect={() => {
                          mutation.reset();
                          setConfirm(post);
                        }}
                      >
                        삭제
                      </Dropdown.Item>
                    </Dropdown>
                  )}
                </li>
              );
            })}
          </ul>
          {isError && (
            <p role="status" className="text-14-regular text-gray-4">
              일부 모집 공고를 불러오지 못했습니다.
            </p>
          )}
        </>
      ) : (
        <AdminListState
          isPending={isPending}
          isError={isError}
          isEmpty={!isPending && !isError}
          emptyMessage="등록된 모집 공고가 없습니다."
        />
      )}
      {canManage && (
        <PlusButton
          aria-label="모집 공고 작성"
          onClick={() => navigate(ROUTE.ADMIN_RECRUITMENT_WRITE)}
        />
      )}
      {canManage && confirm && (
        <ConfirmModal
          message={`“${confirm.title}” 모집 공고를 삭제하시겠습니까?`}
          error={mutation.error?.message}
          confirmLabel={mutation.isPending ? "삭제 중..." : "삭제"}
          onClose={() => {
            if (!busy.current) setConfirm(null);
          }}
          onConfirm={() => {
            if (busy.current) return;
            busy.current = true;
            mutation.mutate(confirm.id);
          }}
        />
      )}
    </Section>
  );
}
