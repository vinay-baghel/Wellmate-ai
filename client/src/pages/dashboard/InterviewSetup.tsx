
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { BrainCircuit, Sparkles, ArrowRight, Loader2 } from "lucide-react";
import axios from "axios";

import { createInterview } from "../../services/interview.service";
import type { InterviewDifficulty} from "../../types/interview.types";

const InterviewSetup = () => {
  const navigate = useNavigate();

  const [role, setRole] = useState("Frontend Developer");
  const [experience, setExperience] = useState("Fresher");
  const [difficulty, setDifficulty] =
    useState<InterviewDifficulty>("intermediate");
  const [topics, setTopics] = useState("JavaScript, React.js, HTML, CSS");
  const [totalQuestions, setTotalQuestions] = useState(10);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const topicList = topics
      .split(",")
      .map((topic) => topic.trim())
      .filter(Boolean);

    if (!topicList.length) {
      setError("Please enter at least one interview topic.");
      return;
    }

    try {
      setLoading(true);

      const response = await createInterview({
        role,
        experience,
        difficulty,
        topics: topicList,
        totalQuestions,
      });

      navigate(`/interview/session/${response.interview._id}`);
    } catch (error: unknown) {
      const message = axios.isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined;

      setError(message || "Unable to generate interview. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1.5 text-xs text-indigo-400">
          <Sparkles size={14} />
          AI Interview Generator
        </div>

        <h1 className="text-3xl font-bold text-white">
          Configure Your Interview
        </h1>

        <p className="mt-2 text-sm text-gray-400">
          Customize your interview and let AI prepare questions based on your
          goals.
        </p>
      </div>

      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl border border-white/10 bg-[#11131d] p-6 sm:p-8"
      >
        <div className="mb-8 flex items-center gap-3">
          <div className="rounded-xl bg-indigo-500/10 p-3 text-indigo-400">
            <BrainCircuit size={23} />
          </div>
          <div>
            <h2 className="font-semibold text-white">Interview Details</h2>
            <p className="text-xs text-gray-500">
              Set your preferences below.
            </p>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Target Job Role
            </label>
            <input
              required
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Full Stack Developer"
              className="w-full rounded-xl border border-white/10 bg-[#0b0d14] px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Experience Level
            </label>
            <select
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#0b0d14] px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
            >
              <option value="Fresher">Fresher</option>
              <option value="0-1 years">0-1 years</option>
              <option value="1-3 years">1-3 years</option>
              <option value="3-5 years">3-5 years</option>
              <option value="5+ years">5+ years</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Difficulty Level
            </label>
            <select
              value={difficulty}
              onChange={(e) =>
                setDifficulty(e.target.value as InterviewDifficulty)
              }
              className="w-full rounded-xl border border-white/10 bg-[#0b0d14] px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Number of Questions
            </label>
            <select
              value={totalQuestions}
              onChange={(e) => setTotalQuestions(Number(e.target.value))}
              className="w-full rounded-xl border border-white/10 bg-[#0b0d14] px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
            >
              <option value={5}>5 Questions</option>
              <option value={10}>10 Questions</option>
              <option value={15}>15 Questions</option>
              <option value={20}>20 Questions</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-2 block text-sm text-gray-300">
              Interview Topics
            </label>
            <textarea
              required
              rows={4}
              value={topics}
              onChange={(e) => setTopics(e.target.value)}
              placeholder="JavaScript, React.js, Node.js, MongoDB"
              className="w-full resize-none rounded-xl border border-white/10 bg-[#0b0d14] px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500"
            />
            <p className="mt-2 text-xs text-gray-500">
              Separate topics using commas.
            </p>
          </div>
        </div>

        {error && (
          <p className="mt-5 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-500 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Generating Interview...
            </>
          ) : (
            <>
              Generate AI Interview
              <ArrowRight size={18} />
            </>
          )}
        </button>
      </motion.form>
    </div>
  );
};

export default InterviewSetup;
