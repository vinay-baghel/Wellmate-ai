export interface DashboardInterview {
  _id: string;
  role: string;
  status: "completed" | "in-progress";
  overallScore: number;
  createdAt: string;
  totalQuestions: number;
}

export interface DashboardStats {
  totalInterviews: number;
  completedInterviews: number;
  averageScore: number;
  resumeScore: number | null;
  recentInterviews: DashboardInterview[];
}

export interface DashboardResponse {
  success: boolean;
  stats: DashboardStats;
}