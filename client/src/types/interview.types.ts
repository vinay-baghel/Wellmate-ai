
export type InterviewDifficulty =
  | "beginner"
  | "intermediate"
  | "advanced";

export interface GenerateInterviewData {
  role: string;
  experience: string;
  difficulty: InterviewDifficulty;
  topics: string[];
  totalQuestions: number;
}

export interface InterviewQuestion {
  question: string;
  category: string;
  difficulty: InterviewDifficulty;
}

export interface InterviewAnswer {
  questionIndex: number;
  question: string;
  answer: string;
  score?: number;
  feedback?: string;
  strengths?: string[];
  improvements?: string[];
}

export interface Interview {
  _id: string;
  role: string;
  experience: string;
  difficulty: InterviewDifficulty;
  topics: string[];
  questions: string[];
  answers: InterviewAnswer[];
  totalQuestions: number;
  overallScore: number;
  status: "in-progress" | "completed";
  createdAt?: string;
  updatedAt?: string;
}

export interface InterviewEvaluation {
  score: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
}

export interface CreateInterviewResponse {
  success: boolean;
  message: string;
  interview: Interview;
}

export interface SubmitAnswerResponse {
  success: boolean;
  message: string;
  evaluation: InterviewEvaluation;
  completed: boolean;
  overallScore: number;
}

export interface InterviewHistoryResponse {
  success: boolean;
  count: number;
  interviews: Interview[];
}
