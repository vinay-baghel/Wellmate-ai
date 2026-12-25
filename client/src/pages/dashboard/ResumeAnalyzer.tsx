
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import type { ReactNode } from "react";
import {
  Upload,
  FileText,
  X,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  Target,
  TrendingUp,
  Lightbulb,
} from "lucide-react";
import {
  analyzeResume,
  type ResumeAnalysis,
} from "../../services/resume.service";

const ResumeAnalyzer = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [targetRole, setTargetRole] = useState("");
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (selectedFile?: File) => {
    if (!selectedFile) return;

    if (selectedFile.type !== "application/pdf") {
      setError("Only PDF files are allowed.");
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("File size must be less than 5 MB.");
      return;
    }

    setFile(selectedFile);
    setAnalysis(null);
    setError("");
  };

  const handleAnalyze = async () => {
    if (!file || !targetRole.trim()) {
      setError("Please upload your resume and enter your target role.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setAnalysis(null);

      const result = await analyzeResume(file, targetRole.trim());
      setAnalysis(result);
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Failed to analyze resume. Try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-5xl space-y-7"
    >
      <div>
        <h1 className="text-2xl font-bold text-white">Resume Analyzer</h1>
        <p className="mt-2 text-sm text-gray-400">
          Upload your resume and get AI-powered feedback with an ATS score.
        </p>
      </div>

      <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-indigo-500/10 p-3 text-indigo-400">
            <Sparkles size={22} />
          </div>
          <div>
            <h2 className="font-semibold text-white">Analyze Your Resume</h2>
            <p className="text-xs text-gray-400">
              PDF format only · Maximum 5 MB
            </p>
          </div>
        </div>

        <label className="mb-2 block text-sm font-medium text-gray-300">
          Target Job Role
        </label>
        <input
          type="text"
          value={targetRole}
          onChange={(e) => setTargetRole(e.target.value)}
          placeholder="e.g. Full Stack Developer"
          className="mb-6 w-full rounded-xl border border-white/10 bg-[#151827] px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
        />

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFileChange(e.dataTransfer.files[0]);
          }}
          onClick={() => fileInputRef.current?.click()}
          className="cursor-pointer rounded-2xl border-2 border-dashed border-white/15 bg-white/[0.02] p-8 text-center transition hover:border-indigo-500/60"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            onChange={(e) => handleFileChange(e.target.files?.[0])}
          />

          {file ? (
            <div className="flex items-center justify-center gap-3">
              <FileText className="text-indigo-400" size={30} />
              <div className="text-left">
                <p className="text-sm font-medium text-white">{file.name}</p>
                <p className="text-xs text-gray-400">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setFile(null);
                  setAnalysis(null);
                }}
                className="ml-3 rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>
          ) : (
            <>
              <Upload className="mx-auto mb-3 text-indigo-400" size={35} />
              <p className="text-sm font-medium text-white">
                Click to upload or drag and drop
              </p>
              <p className="mt-2 text-xs text-gray-400">PDF up to 5 MB</p>
            </>
          )}
        </div>

        {error && (
          <div className="mt-4 flex items-center gap-2 text-sm text-red-400">
            <AlertCircle size={17} />
            {error}
          </div>
        )}

        <button
          onClick={handleAnalyze}
          disabled={loading || !file || !targetRole.trim()}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" size={18} />
              Analyzing Resume...
            </>
          ) : (
            <>
              <Sparkles size={18} />
              Analyze Resume
            </>
          )}
        </button>
      </section>

      {analysis && (
        <div className="space-y-5">
          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <div className="flex flex-col items-center gap-5 sm:flex-row">
              <div className="flex h-32 w-32 shrink-0 flex-col items-center justify-center rounded-full border-8 border-indigo-500/30">
                <span className="text-3xl font-bold text-white">
                  {analysis.atsScore}
                </span>
                <span className="text-xs text-gray-400">ATS Score</span>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-white">
                  Resume Analysis Complete
                </h2>
                <p className="mt-2 text-sm text-gray-400">
                  {analysis.summary}
                </p>
                <p className="mt-3 text-xs text-gray-500">
                  Target role: {analysis.targetRole}
                </p>
              </div>
            </div>
          </section>

          <div className="grid gap-5 md:grid-cols-2">
            <ResultSection
              title="Matched Skills"
              icon={<CheckCircle2 size={19} />}
              items={analysis.skills.matched}
              color="text-emerald-400"
            />
            <ResultSection
              title="Missing Skills"
              icon={<Target size={19} />}
              items={analysis.skills.missing}
              color="text-amber-400"
            />
            <ResultSection
              title="Strengths"
              icon={<TrendingUp size={19} />}
              items={analysis.strengths}
              color="text-emerald-400"
            />
            <ResultSection
              title="Weaknesses"
              icon={<AlertCircle size={19} />}
              items={analysis.weaknesses}
              color="text-red-400"
            />
          </div>

          <ResultSection
            title="Improvement Suggestions"
            icon={<Lightbulb size={19} />}
            items={analysis.suggestions}
            color="text-indigo-400"
          />
        </div>
      )}
    </motion.div>
  );
};

interface ResultSectionProps {
  title: string;
 icon: ReactNode;
  items: string[];
  color: string;
}

const ResultSection = ({
  title,
  icon,
  items,
  color,
}: ResultSectionProps) => (
  <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
    <h2 className={`mb-4 flex items-center gap-2 font-semibold ${color}`}>
      {icon}
      {title}
    </h2>

    {items.length === 0 ? (
      <p className="text-sm text-gray-500">No data available.</p>
    ) : (
      <ul className="space-y-3">
        {items.map((item, index) => (
          <li key={`${item}-${index}`} className="flex gap-2 text-sm text-gray-300">
            <span className={color}>•</span>
            {item}
          </li>
        ))}
      </ul>
    )}
  </section>
);

export default ResumeAnalyzer;
