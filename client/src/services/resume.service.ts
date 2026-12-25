import api from "./api";

export interface ResumeAnalysis {
  _id: string;
  fileName: string;
  targetRole: string;
  atsScore: number;
  summary: string;
  skills: {
    matched: string[];
    missing: string[];
  };
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  createdAt: string;
}

interface ResumeAnalysisResponse {
  success: boolean;
  message: string;
  resume: ResumeAnalysis;
}

export const analyzeResume = async (
  file: File,
  targetRole: string
): Promise<ResumeAnalysis> => {
  const formData = new FormData();

  formData.append("resume", file);
  formData.append("targetRole", targetRole);

  const response = await api.post<ResumeAnalysisResponse>(
    "/resumes/analyze",
    formData
  );

  return response.data.resume;
};