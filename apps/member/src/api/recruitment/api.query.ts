import { mutationOptions, queryOptions } from "@tanstack/react-query";

import { getOpenRecruitments } from "./getOpenRecruitments";
import { getRecentRecruitments } from "./getRecentRecruitments";
import { getRecruitmentDetails } from "./getRecruitmentDetails";
import {
  createRecruitment,
  updateRecruitment,
  deleteRecruitment,
} from "./recruitmentMutations";

export const recruitmentKeys = {
  all: ["recruitment"] as const,
  recent: () => [...recruitmentKeys.all, "recent"] as const,
  open: () => [...recruitmentKeys.all, "open"] as const,
  detail: (recruitmentId: number) =>
    [...recruitmentKeys.all, "detail", recruitmentId] as const,
};

export const recruitmentQueries = {
  createMutation: mutationOptions({ mutationFn: createRecruitment }),
  updateMutation: mutationOptions({ mutationFn: updateRecruitment }),
  deleteMutation: mutationOptions({ mutationFn: deleteRecruitment }),
  getRecentRecruitmentsQuery: () =>
    queryOptions({
      queryKey: recruitmentKeys.recent(),
      queryFn: getRecentRecruitments,
    }),
  getOpenRecruitmentsQuery: () =>
    queryOptions({
      queryKey: recruitmentKeys.open(),
      queryFn: () => getOpenRecruitments(),
    }),
  getRecruitmentDetailsQuery: (recruitmentId: number) =>
    queryOptions({
      queryKey: recruitmentKeys.detail(recruitmentId),
      queryFn: () => getRecruitmentDetails(recruitmentId),
    }),
};
