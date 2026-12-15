import type { ApplicationType } from "@/api/application";

export type OpenRecruitmentResponseDto = {
  id: number;
  applicationType: ApplicationType;
};

export type RecruitmentDetailsResponseDto = {
  id: number;
  title: string;
  applicationType: ApplicationType;
  startDate: string;
  endDate: string;
  status: string;
  teamIntroduction: string;
  announcementDate: string | null;
  processTimeline: string;
  jobDescription: string;
  target: string;
  updatedAt: string;
};

export type RecruitmentWriteRequest = Omit<
  RecruitmentDetailsResponseDto,
  "id" | "status" | "updatedAt" | "announcementDate"
> & { announcementDate: string };

export type RecruitmentSummary = {
  id: number;
  title: string;
  status: string;
};
