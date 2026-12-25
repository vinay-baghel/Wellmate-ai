
import { GoogleGenAI } from "@google/genai";
import "dotenv/config";

import type {
  GenerateInterviewData,
  InterviewEvaluation,
  InterviewQuestion,
 
} from "../types/interview.types.js";
import type {
  ResumeAnalysisInput,
  ResumeAnalysisResult,
} from "../types/resume.types.js";
const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("GEMINI_API_KEY is missing from environment variables");
}

const ai = new GoogleGenAI({ apiKey });

const MODEL = "gemini-3.5-flash-lite";

const sleep = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

const generateWithRetry = async (prompt: string): Promise<string> => {
  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: MODEL,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      if (!response.text) {
        throw new Error("AI returned an empty response");
      }

      return response.text;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : String(error);

      const isRetryable =
        /503|UNAVAILABLE|high demand|timeout|fetch failed|429|RESOURCE_EXHAUSTED/i.test(
          message
        );

      if (!isRetryable || attempt === maxAttempts) {
        throw error;
      }

      const delay = attempt * 3000;

      console.log(
        `Gemini request failed. Retrying ${attempt + 1}/${maxAttempts} in ${delay / 1000}s...`
      );

      await sleep(delay);
    }
  }

  throw new Error("Gemini request failed after all retry attempts");
};

export const generateInterviewQuestions = async (
  input: GenerateInterviewData
): Promise<InterviewQuestion[]> => {
  const prompt = `
You are an expert technical interviewer.

Generate exactly ${input.totalQuestions} interview questions.

Role: ${input.role}
Experience: ${input.experience}
Difficulty: ${input.difficulty}
Topics: ${input.topics.join(", ")}

Return ONLY valid JSON in this format:
{
  "questions": [
    {
      "question": "Question text",
      "category": "JavaScript",
      "difficulty": "${input.difficulty}"
    }
  ]
}

Rules:
- Questions must be relevant to the given role.
- Avoid duplicate questions.
- Mix conceptual and practical questions.
- Return exactly ${input.totalQuestions} questions.
- Do not include markdown or explanations.
`;

  const rawResponse = await generateWithRetry(prompt);

  const parsed = JSON.parse(rawResponse) as {
    questions: InterviewQuestion[];
  };

  if (
    !Array.isArray(parsed.questions) ||
    parsed.questions.length !== input.totalQuestions ||
    parsed.questions.some(
      (item) =>
        typeof item.question !== "string" ||
        typeof item.category !== "string"
    )
  ) {
    throw new Error("AI returned an invalid question format");
  }

  return parsed.questions;
};

export const evaluateInterviewAnswer = async (
  question: string,
  answer: string
): Promise<InterviewEvaluation> => {
  const prompt = `
You are a professional technical interview evaluator.

Evaluate this candidate's answer.

Question:
${question}

Candidate Answer:
${answer}

Return ONLY valid JSON:
{
  "score": 75,
  "feedback": "Detailed feedback",
  "strengths": ["Strength 1", "Strength 2"],
  "improvements": ["Improvement 1", "Improvement 2"]
}

Rules:
- Score must be between 0 and 100.
- Evaluate technical accuracy, clarity and completeness.
- Be constructive and specific.
- Do not give an artificially high score.
`;

  const rawResponse = await generateWithRetry(prompt);

  const result = JSON.parse(rawResponse) as InterviewEvaluation;

  if (
    typeof result.score !== "number" ||
    result.score < 0 ||
    result.score > 100 ||
    typeof result.feedback !== "string" ||
    !Array.isArray(result.strengths) ||
    !Array.isArray(result.improvements)
  ) {
    throw new Error("AI returned an invalid evaluation format");
  }

  return result;
};

export const analyzeResume = async (
  input: ResumeAnalysisInput
): Promise<ResumeAnalysisResult> => {
  const prompt = `
You are an expert technical recruiter and ATS resume evaluator.

Analyze the following resume for the target job role.

Target Role: ${input.targetRole}

Resume:
${input.resumeText}

Return ONLY valid JSON in this exact format:
{
  "atsScore": 75,
  "summary": "Resume summary",
  "skills": {
    "matched": ["React", "JavaScript"],
    "missing": ["TypeScript", "Next.js"]
  },
  "strengths": ["Strength 1", "Strength 2"],
  "weaknesses": ["Weakness 1", "Weakness 2"],
  "suggestions": ["Suggestion 1", "Suggestion 2"]
}

Rules:
- ATS score must be between 0 and 100.
- Evaluate relevance to the target role.
- Identify relevant matched and missing skills.
- Provide specific and actionable suggestions.
- Do not invent experience or qualifications.
- Return only JSON without markdown.
`;

  const rawResponse = await generateWithRetry(prompt);

  const result = JSON.parse(rawResponse) as ResumeAnalysisResult;

  if (
    typeof result.atsScore !== "number" ||
    result.atsScore < 0 ||
    result.atsScore > 100 ||
    typeof result.summary !== "string" ||
    !result.skills ||
    !Array.isArray(result.skills.matched) ||
    !Array.isArray(result.skills.missing) ||
    !Array.isArray(result.strengths) ||
    !Array.isArray(result.weaknesses) ||
    !Array.isArray(result.suggestions)
  ) {
    throw new Error("AI returned an invalid resume analysis format");
  }

  return result;
};
