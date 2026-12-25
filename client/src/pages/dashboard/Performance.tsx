
import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  Award,
  Target,
  TrendingUp,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import {
  getPerformanceAnalytics,
  type PerformanceAnalytics,
} from "../../services/interview.service";

const Performance = () => {
  const [analytics, setAnalytics] = useState<PerformanceAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getPerformanceAnalytics();
      setAnalytics(data);
    } catch {
      setError("Failed to load performance analytics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <RefreshCw className="animate-spin text-indigo-400" size={30} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <AlertCircle className="mb-3 text-red-400" size={35} />
        <p className="text-gray-300">{error}</p>
        <button
          onClick={fetchAnalytics}
          className="mt-4 rounded-lg bg-indigo-600 px-5 py-2 text-sm text-white hover:bg-indigo-500"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!analytics || analytics.totalCompleted === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <Activity className="mb-4 text-indigo-400" size={40} />
        <h2 className="text-xl font-semibold text-white">
          No Performance Data Yet
        </h2>
        <p className="mt-2 max-w-md text-sm text-gray-400">
          Complete your first mock interview to see your scores, strengths and
          areas for improvement here.
        </p>
      </div>
    );
  }

  const stats = [
    {
      title: "Completed Interviews",
      value: analytics.totalCompleted,
      icon: Award,
    },
    {
      title: "Average Score",
      value: `${analytics.averageScore}%`,
      icon: Target,
    },
    {
      title: "Latest Score",
      value: `${analytics.scoreTrend.at(-1)?.score ?? 0}%`,
      icon: TrendingUp,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-7"
    >
      <div>
        <h1 className="text-2xl font-bold text-white">
          Performance Analytics
        </h1>
        <p className="mt-2 text-sm text-gray-400">
          Track your interview progress and identify areas to improve.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-400">{stat.title}</p>
                <Icon className="text-indigo-400" size={21} />
              </div>
              <p className="mt-4 text-3xl font-bold text-white">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <h2 className="mb-5 font-semibold text-white">Score Trend</h2>

          <div className="space-y-4">
            {analytics.scoreTrend.map((item, index) => (
              <div key={`${item.date}-${index}`}>
                <div className="mb-2 flex justify-between gap-3 text-sm">
                  <span className="truncate text-gray-300">
                    {item.role}
                  </span>
                  <span className="font-semibold text-indigo-400">
                    {item.score}%
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-indigo-500"
                    style={{
                      width: `${Math.min(100, Math.max(0, item.score))}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <h2 className="mb-5 font-semibold text-white">Top Strengths</h2>

          {analytics.topStrengths.length === 0 ? (
            <p className="text-sm text-gray-400">No strengths available yet.</p>
          ) : (
            <div className="space-y-3">
              {analytics.topStrengths.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-3 rounded-xl bg-white/[0.04] p-3"
                >
                  <span className="text-sm text-gray-300">{item.name}</span>
                  <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-400">
                    {item.count} times
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 xl:col-span-2">
          <h2 className="mb-5 font-semibold text-white">
            Areas to Improve
          </h2>

          {analytics.areasToImprove.length === 0 ? (
            <p className="text-sm text-gray-400">
              No improvement areas available yet.
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {analytics.areasToImprove.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-3 rounded-xl bg-white/[0.04] p-3"
                >
                  <span className="text-sm text-gray-300">{item.name}</span>
                  <span className="rounded-full bg-amber-500/10 px-3 py-1 text-xs text-amber-400">
                    {item.count} times
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </motion.div>
  );
};

export default Performance;
