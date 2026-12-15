import { useQuery } from "@tanstack/react-query";
import { Link, Navigate, useParams } from "react-router";

import RecruitmentForm from "@/components/admin/RecruitmentForm";

import { recruitmentQueries } from "@/api/recruitment";
import { userQueries } from "@/api/user/api.query";
import { ROUTE } from "@/constants";

export default function AdminRecruitmentWritePage() {
  const { id } = useParams();
  const user = useQuery(userQueries.getUserInfoQuery());
  const allowed =
    !user.isError &&
    user.data?.success === true &&
    user.data.data.roleLevel === 3;
  const recruitmentId = Number(id);
  const validId = Number.isSafeInteger(recruitmentId) && recruitmentId > 0;
  const detail = useQuery({
    ...recruitmentQueries.getRecruitmentDetailsQuery(recruitmentId),
    enabled: allowed && id !== undefined && validId,
  });
  if (user.isPending) return <p role="status">권한 확인 중...</p>;
  if (!allowed)
    return <Navigate to={`${ROUTE.ADMIN_MEMBER}?tab=APPLICATIONS`} replace />;
  if (id === undefined) return <RecruitmentForm key="create" />;
  if (validId && detail.isPending)
    return <p role="status">모집 공고를 불러오는 중...</p>;
  const response = detail.data;
  const recruitment =
    response?.ok &&
    response.data &&
    (!("success" in response.data) || response.data.success === true)
      ? response.data.data
      : undefined;
  if (!validId || detail.isError || !recruitment)
    return (
      <div className="pt-header-height px-gutter">
        <p role="alert">모집 공고를 불러오지 못했습니다.</p>
        <Link to={`${ROUTE.ADMIN_MEMBER}?tab=APPLICATIONS`}>신청 목록으로</Link>
      </div>
    );
  return <RecruitmentForm key={id} recruitment={recruitment} />;
}
