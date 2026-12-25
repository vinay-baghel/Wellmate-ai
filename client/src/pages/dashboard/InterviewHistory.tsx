
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Eye,
  Loader2,
  MessageSquare,
  Sparkles,
  Trash2,
  Trophy,
  X,
  Lightbulb,
} from "lucide-react";

import {
  deleteInterview,
  getInterviewById,
  getInterviewHistory,
} from "../../services/interview.service";

import type {
  Interview,
  InterviewAnswer,
} from "../../types/interview.types";

function InterviewHistory() {
  const navigate = useNavigate();

  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedInterview, setSelectedInterview] =
    useState<Interview | null>(null);

  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const fetchHistory = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getInterviewHistory();
      setInterviews(data.interviews);
    } catch {
      setError("Failed to load interview history.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const handleViewDetails = async (interviewId: string) => {
    try {
      setDetailsLoading(true);
      setDetailsError("");
      setSelectedInterview(null);

      const data = await getInterviewById(interviewId);
      setSelectedInterview(data);
    } catch {
      setDetailsError("Failed to load interview details.");
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    try {
      setDeleting(true);
      setDeleteError("");

      await deleteInterview(deleteTarget);

      setInterviews((prev) =>
        prev.filter((item) => item._id !== deleteTarget)
      );

      if (selectedInterview?._id === deleteTarget) {
        setSelectedInterview(null);
      }

      setDeleteTarget(null);
    } catch {
      setDeleteError("Failed to delete interview. Please try again.");
    } finally {
      setDeleting(false);
    }
  };

  const getProgress = (interview: Interview) => {
    if (!interview.totalQuestions) return 0;

    return Math.min(
      100,
      Math.round(
        (interview.answers.length / interview.totalQuestions) * 100
      )
    );
  };

  const formatDate = (date?: string) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-slate-400">
        <Loader2 className="mr-3 animate-spin text-violet-400" size={24} />
        Loading interview history...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-red-400">
          {error}
          <button
            onClick={fetchHistory}
            className="ml-3 font-semibold underline"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const completedCount = interviews.filter(
    (item) => item.status === "completed"
  ).length;

  const inProgressCount = interviews.filter(
    (item) => item.status === "in-progress"
  ).length;

  return (
    <div className="space-y-7 p-4 text-white sm:p-6">

      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10">
            <Clock3 className="text-violet-400" size={22} />
          </div>

          <div>
            <h1 className="text-2xl font-bold">Interview History</h1>
            <p className="mt-1 text-sm text-slate-400">
              Manage and review your AI mock interviews.
            </p>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Total Interviews</p>
          <h2 className="mt-2 text-3xl font-bold">{interviews.length}</h2>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Completed</p>
          <h2 className="mt-2 text-3xl font-bold text-green-400">
            {completedCount}
          </h2>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">In Progress</p>
          <h2 className="mt-2 text-3xl font-bold text-amber-400">
            {inProgressCount}
          </h2>
        </div>
      </div>

      {/* Interview List */}
      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Your Interviews</h2>

          <button
            onClick={() => navigate("/interview")}
            className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold transition hover:bg-violet-700"
          >
            New Interview
            <ArrowRight size={16} />
          </button>
        </div>

        {interviews.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 px-5 py-14 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-violet-500/10">
              <MessageSquare className="text-violet-400" size={25} />
            </div>

            <h3 className="text-lg font-semibold">
              No interviews yet
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm text-slate-400">
              Start your first AI mock interview and your interview history
              will appear here.
            </p>

            <button
              onClick={() => navigate("/interview")}
              className="mt-6 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold hover:bg-violet-700"
            >
              Start Interview
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {interviews.map((interview) => {
              const progress = getProgress(interview);
              const isCompleted = interview.status === "completed";

              return (
                <div
                  key={interview._id}
                  className="rounded-2xl border border-slate-800 bg-slate-900 p-5 transition hover:border-slate-700 sm:p-6"
                >
                  {/* Card Header */}
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-bold">
                        {interview.role}
                      </h3>

                      <p className="mt-1 text-sm capitalize text-slate-400">
                        {interview.experience} · {interview.difficulty} level
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                        isCompleted
                          ? "bg-green-500/10 text-green-400"
                          : "bg-amber-500/10 text-amber-400"
                      }`}
                    >
                      {isCompleted ? "Completed" : "In Progress"}
                    </span>
                  </div>

                  {/* Metadata */}
                  <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
                    <div>
                      <p className="text-xs text-slate-500">Questions</p>
                      <p className="mt-1 font-semibold">
                        {interview.totalQuestions}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Attempted</p>
                      <p className="mt-1 font-semibold">
                        {interview.answers.length}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Score</p>
                      <p className="mt-1 font-semibold">
                        {isCompleted
                          ? `${interview.overallScore}/100`
                          : "Pending"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Date</p>
                      <p className="mt-1 flex items-center gap-1.5 font-semibold">
                        <CalendarDays size={14} className="text-slate-500" />
                        {formatDate(interview.createdAt)}
                      </p>
                    </div>
                  </div>

                  {/* Progress */}
                  <div className="mt-5">
                    <div className="mb-2 flex justify-between text-xs">
                      <span className="text-slate-400">Progress</span>
                      <span className="font-semibold text-violet-400">
                        {progress}%
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-violet-500 transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Topics */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {interview.topics.map((topic) => (
                      <span
                        key={topic}
                        className="rounded-md bg-slate-800 px-2.5 py-1 text-xs text-slate-300"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-800 pt-5">
                    <button
                      onClick={() => handleViewDetails(interview._id)}
                      className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800"
                    >
                      <Eye size={16} />
                      View Details
                    </button>

                    {!isCompleted && (
                      <button
                        onClick={() =>
                          navigate(`/interview/session/${interview._id}`)
                        }
                        className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold transition hover:bg-violet-700"
                      >
                        Continue Interview
                        <ArrowRight size={16} />
                      </button>
                    )}

                    <button
                      onClick={() => {
                        setDeleteError("");
                        setDeleteTarget(interview._id);
                      }}
                      className="ml-auto flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-red-400 transition hover:bg-red-500/10"
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Details Loading */}
      {detailsLoading && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4">
          <div className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-900 p-6 text-slate-300">
            <Loader2 className="animate-spin text-violet-400" />
            Loading interview details...
          </div>
        </div>
      )}

      {/* Details Error */}
      {detailsError && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl border border-red-500/20 bg-slate-900 p-4 text-sm text-red-400 shadow-xl">
          {detailsError}
          <button
            onClick={() => setDetailsError("")}
            className="ml-3 underline"
          >
            Close
          </button>
        </div>
      )}

      {/* Interview Details Modal */}
      {selectedInterview && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-black/80 p-3 sm:p-6"
          onClick={() => setSelectedInterview(null)}
        >
          <div
            className="mx-auto my-6 max-w-3xl rounded-2xl border border-slate-700 bg-slate-950 p-5 shadow-2xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-5">
              <div>
                <h2 className="text-xl font-bold">
                  Interview Details
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  {selectedInterview.role} · {selectedInterview.difficulty}
                </p>
              </div>

              <button
                onClick={() => setSelectedInterview(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            {/* Summary */}
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl bg-slate-900 p-4">
                <p className="text-xs text-slate-400">Total Questions</p>
                <p className="mt-2 text-xl font-bold">
                  {selectedInterview.totalQuestions}
                </p>
              </div>

              <div className="rounded-xl bg-slate-900 p-4">
                <p className="text-xs text-slate-400">Attempted</p>
                <p className="mt-2 text-xl font-bold">
                  {selectedInterview.answers.length}
                </p>
              </div>

              <div className="rounded-xl bg-slate-900 p-4">
                <p className="text-xs text-slate-400">Progress</p>
                <p className="mt-2 text-xl font-bold text-violet-400">
                  {getProgress(selectedInterview)}%
                </p>
              </div>

              <div className="rounded-xl bg-slate-900 p-4">
                <p className="text-xs text-slate-400">Overall Score</p>
                <p className="mt-2 text-xl font-bold text-green-400">
                  {selectedInterview.status === "completed"
                    ? `${selectedInterview.overallScore}/100`
                    : "Pending"}
                </p>
              </div>
            </div>

            {/* Questions and Answers */}
            <div className="mt-7 space-y-5">
              <h3 className="text-lg font-semibold">
                Questions & AI Evaluations
              </h3>

              {selectedInterview.questions.map((question, index) => {
                const answer = selectedInterview.answers.find(
                  (item) => item.questionIndex === index
                );

                return (
                  <div
                    key={index}
                    className="rounded-xl border border-slate-800 bg-slate-900 p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-violet-400">
                        QUESTION {index + 1}
                      </span>

                      {answer ? (
                        <span className="flex items-center gap-1.5 text-xs text-green-400">
                          <CheckCircle2 size={14} />
                          Attempted
                        </span>
                      ) : (
                        <span className="text-xs text-amber-400">
                          Not attempted
                        </span>
                      )}
                    </div>

                    <h4 className="mt-3 font-semibold leading-relaxed">
                      {question}
                    </h4>

                    {answer ? (
                      <AnswerEvaluation answer={answer} />
                    ) : (
                      <p className="mt-4 text-sm italic text-slate-500">
                        No answer submitted for this question.
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-7 flex flex-wrap justify-end gap-3 border-t border-slate-800 pt-5">
              {!selectedInterview.status.includes("completed") && (
                <button
                  onClick={() =>
                    navigate(
                      `/interview/session/${selectedInterview._id}`
                    )
                  }
                  className="rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold hover:bg-violet-700"
                >
                  Continue Interview
                </button>
              )}

              <button
                onClick={() => setSelectedInterview(null)}
                className="rounded-lg border border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10">
              <Trash2 className="text-red-400" size={23} />
            </div>

            <h3 className="text-lg font-bold">
              Delete Interview?
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              This interview and all its saved answers and AI evaluations
              will be permanently deleted. This action cannot be undone.
            </p>

            {deleteError && (
              <p className="mt-4 text-sm text-red-400">
                {deleteError}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => {
                  setDeleteTarget(null);
                  setDeleteError("");
                }}
                disabled={deleting}
                className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold hover:bg-red-700 disabled:opacity-50"
              >
                {deleting && (
                  <Loader2 className="animate-spin" size={16} />
                )}
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AnswerEvaluation({
  answer,
}: {
  answer: InterviewAnswer;
}) {
  return (
    <div className="mt-5 space-y-5">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Your Answer
        </p>

        <p className="whitespace-pre-wrap rounded-lg bg-slate-950 p-4 text-sm leading-7 text-slate-300">
          {answer.answer}
        </p>
      </div>

      <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-4">
        <div className="flex items-center gap-2">
          <Sparkles size={17} className="text-violet-400" />
          <h5 className="font-semibold text-violet-300">
            AI Evaluation
          </h5>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <Trophy size={17} className="text-amber-400" />
          <span className="text-sm text-slate-400">Score:</span>
          <span className="font-bold text-white">
            {answer.score ?? "—"}/100
          </span>
        </div>

        {answer.feedback && (
          <div className="mt-4">
            <p className="text-sm font-semibold text-slate-200">
              Feedback
            </p>
            <p className="mt-2 text-sm leading-7 text-slate-400">
              {answer.feedback}
            </p>
          </div>
        )}

        {answer.strengths && answer.strengths.length > 0 && (
          <div className="mt-4">
            <h6 className="flex items-center gap-2 text-sm font-semibold text-green-400">
              <CheckCircle2 size={16} />
              Strengths
            </h6>

            <ul className="mt-2 space-y-2">
              {answer.strengths.map((item, index) => (
                <li
                  key={index}
                  className="rounded-lg bg-green-500/5 p-3 text-sm text-slate-300"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}

        {answer.improvements && answer.improvements.length > 0 && (
          <div className="mt-4">
            <h6 className="flex items-center gap-2 text-sm font-semibold text-amber-400">
              <Lightbulb size={16} />
              Areas to Improve
            </h6>

            <ul className="mt-2 space-y-2">
              {answer.improvements.map((item, index) => (
                <li
                  key={index}
                  className="rounded-lg bg-amber-500/5 p-3 text-sm text-slate-300"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

export default InterviewHistory;
