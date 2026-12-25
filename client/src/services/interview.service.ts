
import api from "./api";
import type {
  DashboardResponse,
  DashboardStats,
} from "../types/dashboard.types";
import type {
  GenerateInterviewData,
  CreateInterviewResponse,
  InterviewHistoryResponse,
  SubmitAnswerResponse,
  Interview,
} from "../types/interview.types";

export const createInterview = async (
  data: GenerateInterviewData
): Promise<CreateInterviewResponse> => {
  const response = await api.post<CreateInterviewResponse>(
    "/interviews/create",
    data
  );

  return response.data;
};

export const submitInterviewAnswer = async (
  interviewId: string,
  questionIndex: number,
  answer: string
): Promise<SubmitAnswerResponse> => {
  const response = await api.post<SubmitAnswerResponse>(
    `/interviews/${interviewId}/answer/${questionIndex}`,
    { answer }
  );

  return response.data;
};

export const getInterviewById = async (
  interviewId: string
): Promise<Interview> => {
  const response = await api.get<{
    success: boolean;
    interview: Interview;
  }>(`/interviews/${interviewId}`);

  return response.data.interview;
};

export const getInterviewHistory = async (): Promise<InterviewHistoryResponse> => {
  const response = await api.get<InterviewHistoryResponse>(
    "/interviews/history"
  );

  return response.data;
};

export const deleteInterview = async (
  interviewId: string
): Promise<{ success: boolean; message: string }> => {
  const response = await api.delete<{
    success: boolean;
    message: string;
  }>(`/interviews/${interviewId}`);

  return response.data;
};
export interface PerformanceAnalytics {
  totalCompleted: number;
  averageScore: number;
  scoreTrend: {
    date: string;
    role: string;
    score: number;
  }[];
  topStrengths: {
    name: string;
    count: number;
  }[];
  areasToImprove: {
    name: string;
    count: number;
  }[];
}

export interface PerformanceAnalyticsResponse {
  success: boolean;
  analytics: PerformanceAnalytics;
}
export const getPerformanceAnalytics = async (): Promise<PerformanceAnalytics> => {
  const response = await api.get<PerformanceAnalyticsResponse>(
    "/interviews/performance"
  );

  return response.data.analytics;
};
export const getDashboardStats = async (): Promise<DashboardStats> => {
  const response = await api.get<DashboardResponse>(
    "/interviews/dashboard"
  );

  return response.data.stats;
};