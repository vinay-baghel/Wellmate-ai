export interface ResumeAnalysisInput {
  resumeText: string;
  targetRole: string;
}

export interface ResumeAnalysisResult {
  atsScore: number;
  summary: string;
  skills: {
    matched: string[];
    missing: string[];
  };
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
}