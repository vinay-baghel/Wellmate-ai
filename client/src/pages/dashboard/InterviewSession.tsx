
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CircleAlert,
  Loader2,
  Sparkles,
  Trophy,
  Target,
  Lightbulb,
  RotateCcw,
} from "lucide-react";
import axios from "axios";

import {
  getInterviewById,
  submitInterviewAnswer,
} from "../../services/interview.service";

import type {
  Interview,
  InterviewEvaluation,
} from "../../types/interview.types";

function InterviewSession() {
  const { interviewId } = useParams();
  const navigate = useNavigate();

  const [interview, setInterview] = useState<Interview | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [evaluation, setEvaluation] =
    useState<InterviewEvaluation | null>(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchInterview = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getInterviewById(interviewId!);

        setInterview(data);

        const firstUnansweredIndex = data.questions.findIndex(
          (_, index) =>
            !data.answers.some(
              (item) => item.questionIndex === index
            )
        );

        setCurrentIndex(
          firstUnansweredIndex === -1
            ? data.questions.length - 1
            : firstUnansweredIndex
        );
      } catch (error) {
        if (axios.isAxiosError(error)) {
          setError(
            error.response?.data?.message ||
              "Failed to load interview"
          );
        } else {
          setError("Something went wrong");
        }
      } finally {
        setLoading(false);
      }
    };

    if (interviewId) {
      fetchInterview();
    }
  }, [interviewId]);

  const handleSubmit = async () => {
    if (!interviewId || !answer.trim()) return;

    try {
      setSubmitting(true);
      setError("");

      const result = await submitInterviewAnswer(
        interviewId,
        currentIndex,
        answer
      );

      setEvaluation(result.evaluation);

      setInterview((prev) =>
        prev
          ? {
              ...prev,
              status: result.completed
                ? "completed"
                : prev.status,
              overallScore: result.overallScore,
              answers: [
                ...prev.answers,
                {
                  questionIndex: currentIndex,
                  question: prev.questions[currentIndex],
                  answer,
                  ...result.evaluation,
                },
              ],
            }
          : prev
      );
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setError(
          error.response?.data?.message ||
            "Failed to submit answer"
        );
      } else {
        setError("Something went wrong");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = () => {
    if (!interview) return;

    if (currentIndex < interview.questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setAnswer("");
      setEvaluation(null);
    } else {
      navigate("/dashboard");
    }
  };

  const isCompleted = interview?.status === "completed";

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="text-center">
          <Loader2 className="mx-auto mb-4 animate-spin text-violet-400" size={36} />
          <p className="text-slate-400">Loading your interview...</p>
        </div>
      </div>
    );
  }

  if (error && !interview) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4">
        <div className="max-w-md w-full rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
          <CircleAlert className="mx-auto mb-4 text-red-400" size={40} />
          <h2 className="text-xl font-semibold text-white">
            Unable to load interview
          </h2>
          <p className="mt-2 text-sm text-slate-400">{error}</p>
          <button
            onClick={() => navigate("/interview")}
            className="mt-6 rounded-xl bg-violet-600 px-5 py-3 text-white hover:bg-violet-700"
          >
            Back to Interview Setup
          </button>
        </div>
      </div>
    );
  }

  if (!interview) return null;

  // Completed screen
  if (isCompleted && !evaluation) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4 py-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-lg w-full rounded-3xl border border-slate-800 bg-slate-900 p-8 text-center"
        >
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-violet-500/10">
            <Trophy className="text-violet-400" size={40} />
          </div>

          <h1 className="text-3xl font-bold text-white">
            Interview Completed!
          </h1>

          <p className="mt-3 text-slate-400">
            Great work! You have successfully completed your
            AI mock interview.
          </p>

          <div className="my-8 rounded-2xl border border-slate-800 bg-slate-950 p-6">
            <p className="text-sm text-slate-400">
              Overall Score
            </p>
            <h2 className="mt-2 text-5xl font-bold text-violet-400">
              {interview.overallScore}
              <span className="text-xl text-slate-500">/100</span>
            </h2>
          </div>

          <div className="mb-8 grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-slate-800/70 p-4">
              <p className="text-sm text-slate-400">Role</p>
              <p className="mt-1 font-semibold text-white">
                {interview.role}
              </p>
            </div>

            <div className="rounded-xl bg-slate-800/70 p-4">
              <p className="text-sm text-slate-400">Questions</p>
              <p className="mt-1 font-semibold text-white">
                {interview.totalQuestions}
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate("/dashboard")}
            className="w-full rounded-xl bg-violet-600 px-5 py-3 font-semibold text-white transition hover:bg-violet-700"
          >
            Go to Dashboard
          </button>

          <button
            onClick={() => navigate("/interview")}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 px-5 py-3 text-slate-300 transition hover:bg-slate-800"
          >
            <RotateCcw size={17} />
            Start New Interview
          </button>
        </motion.div>
      </div>
    );
  }

  const question = interview.questions[currentIndex];
  const progress =
    ((currentIndex + (evaluation ? 1 : 0)) /
      interview.totalQuestions) *
    100;

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-8 text-white sm:px-6">
      <div className="mx-auto max-w-4xl">

        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
          >
            <ArrowLeft size={18} />
            Dashboard
          </button>

          <div className="flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-4 py-2 text-sm text-violet-300">
            <Sparkles size={16} />
            AI Mock Interview
          </div>
        </div>

        {/* Interview Details */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold sm:text-3xl">
            {interview.role} Interview
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            {interview.experience} ·{" "}
            {interview.difficulty} level
          </p>
        </div>

        {/* Progress */}
        <div className="mb-8 rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="mb-3 flex items-center justify-between text-sm">
            <span className="text-slate-400">
              Interview Progress
            </span>

            <span className="font-semibold text-violet-400">
              {currentIndex + 1} / {interview.totalQuestions}
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-slate-800">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="h-full rounded-full bg-violet-500"
            />
          </div>
        </div>

        {/* Question */}
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8"
        >
          <div className="mb-5 flex items-center justify-between">
            <span className="rounded-full bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-300">
              Question {currentIndex + 1}
            </span>

            <span className="text-xs text-slate-500">
              {interview.difficulty}
            </span>
          </div>

          <h2 className="text-xl font-semibold leading-relaxed sm:text-2xl">
            {question}
          </h2>

          <div className="mt-8">
            <label className="mb-3 block text-sm font-medium text-slate-300">
              Your Answer
            </label>

            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              disabled={!!evaluation || submitting}
              rows={7}
              placeholder="Write your answer here..."
              className="w-full resize-none rounded-xl border border-slate-700 bg-slate-950 p-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500 disabled:opacity-70"
            />

            <p className="mt-2 text-xs text-slate-500">
              Explain your answer clearly and provide examples where possible.
            </p>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
              {error}
            </div>
          )}

          {/* Submit Button */}
          {!evaluation && (
            <button
              onClick={handleSubmit}
              disabled={!answer.trim() || submitting}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  Evaluating Answer...
                </>
              ) : (
                <>
                  <Sparkles size={18} />
                  Submit Answer
                </>
              )}
            </button>
          )}
        </motion.div>

        {/* AI Evaluation */}
        {evaluation && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8"
          >
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10">
                <Sparkles className="text-violet-400" size={22} />
              </div>

              <div>
                <h2 className="text-xl font-bold">
                  AI Evaluation
                </h2>
                <p className="text-sm text-slate-400">
                  Your answer has been evaluated
                </p>
              </div>
            </div>

            {/* Score */}
            <div className="mb-6 rounded-xl border border-slate-800 bg-slate-950 p-5">
              <p className="text-sm text-slate-400">
                Your Score
              </p>

              <div className="mt-2 flex items-end gap-2">
                <span className="text-4xl font-bold text-violet-400">
                  {evaluation.score}
                </span>
                <span className="pb-1 text-slate-500">/100</span>
              </div>
            </div>

            {/* Feedback */}
            <div className="mb-6">
              <h3 className="mb-2 font-semibold text-white">
                Overall Feedback
              </h3>
              <p className="text-sm leading-7 text-slate-400">
                {evaluation.feedback}
              </p>
            </div>

            {/* Strengths */}
            <div className="mb-6">
              <h3 className="mb-3 flex items-center gap-2 font-semibold text-green-400">
                <CheckCircle2 size={18} />
                Strengths
              </h3>

              <ul className="space-y-2">
                {evaluation.strengths.map((item, index) => (
                  <li
                    key={index}
                    className="rounded-lg bg-green-500/5 p-3 text-sm text-slate-300"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Improvements */}
            <div>
              <h3 className="mb-3 flex items-center gap-2 font-semibold text-amber-400">
                <Lightbulb size={18} />
                Areas to Improve
              </h3>

              <ul className="space-y-2">
                {evaluation.improvements.map((item, index) => (
                  <li
                    key={index}
                    className="rounded-lg bg-amber-500/5 p-3 text-sm text-slate-300"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Next / Finish */}
            <button
              onClick={handleNext}
              className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 font-semibold text-white transition hover:bg-violet-700"
            >
              {currentIndex === interview.questions.length - 1
                ? "Finish Interview"
                : "Next Question"}

              <ArrowRight size={18} />
            </button>
          </motion.div>
        )}

        {/* Bottom Info */}
        {!evaluation && (
          <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-500">
            <Target size={15} />
            Take your time and give your best answer.
          </div>
        )}
      </div>
    </div>
  );
}

export default InterviewSession;
