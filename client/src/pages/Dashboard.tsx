
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  BrainCircuit,
  FileText,
  Target,
  TrendingUp,
  Sparkles,
  Play,
  CalendarDays,
  ChevronRight,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { Link } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { getDashboardStats } from "../services/interview.service";
import type { DashboardStats } from "../types/dashboard.types";

const Dashboard = () => {
  const { user } = useAuth();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getDashboardStats();
      setStats(data);
    } catch (err) {
      console.error("Dashboard fetch error:", err);
      setError("Unable to load dashboard data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const statCards = [
    {
      title: "Interviews Completed",
      value: stats?.completedInterviews ?? 0,
      description: "Successfully completed",
      icon: BrainCircuit,
    },
    {
      title: "Average Score",
      value: `${stats?.averageScore ?? 0}%`,
      description: "Across completed interviews",
      icon: Target,
    },
    {
      title: "Total Interviews",
      value: stats?.totalInterviews ?? 0,
      description: "All practice sessions",
      icon: TrendingUp,
    },
    {
      title: "Resume Score",
      value:
        stats?.resumeScore !== null && stats?.resumeScore !== undefined
          ? `${stats.resumeScore}/100`
          : "Not analyzed",
      description: "Latest ATS score",
      icon: FileText,
    },
  ];

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl border border-indigo-700/20 bg-gradient-to-br from-indigo-500/20 via-[#171a2c] to-[#11131d] p-7 sm:p-10"
      >
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl" />

        <div className="relative z-10 max-w-2xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-400/10 px-3 py-1.5 text-xs font-medium text-indigo-300">
            <Sparkles size={14} />
            AI-powered interview preparation
          </div>

          <h1 className="text-2xl font-bold leading-tight text-white sm:text-4xl">
            Welcome back, {user?.fullName?.split(" ")[0] || "there"}!
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 text-gray-400 sm:text-base">
            Every interview is an opportunity to improve. Keep practicing,
            track your progress, and get closer to your dream job.
          </p>

          <Link
            to="/interview"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600"
          >
            Start Mock Interview
            <ArrowUpRight size={17} />
          </Link>
        </div>
      </motion.section>

      {/* Statistics */}
      <section>
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-white">Your Progress</h2>
          <p className="mt-1 text-sm text-gray-500">
            Track your interview preparation journey.
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-40 items-center justify-center rounded-2xl border border-white/10 bg-[#11131d]">
            <Loader2 className="animate-spin text-indigo-400" size={28} />
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-500/20 bg-[#11131d] p-6 text-center">
            <p className="text-sm text-red-400">{error}</p>
            <button
              onClick={fetchDashboard}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2 text-sm text-white hover:bg-indigo-600"
            >
              <RefreshCw size={15} />
              Try Again
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {statCards.map((stat, index) => {
              const Icon = stat.icon;

              return (
                <motion.div
                  key={stat.title}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.08 }}
                  className="rounded-2xl border border-white/10 bg-[#11131d] p-5"
                >
                  <div className="flex items-center justify-between">
                    <div className="rounded-xl bg-indigo-500/10 p-3 text-indigo-400">
                      <Icon size={21} />
                    </div>
                    <TrendingUp size={17} className="text-emerald-400" />
                  </div>

                  <p className="mt-5 text-sm text-gray-400">{stat.title}</p>
                  <h3 className="mt-1 text-2xl font-bold text-white">
                    {stat.value}
                  </h3>
                  <p className="mt-2 text-xs text-gray-500">
                    {stat.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>

      {/* Main Content */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Recent Activity */}
        <div className="rounded-2xl border border-white/10 bg-[#11131d] p-6 xl:col-span-2">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-white">Recent Interviews</h2>
              <p className="mt-1 text-xs text-gray-500">
                Your latest practice sessions.
              </p>
            </div>

            <Link
              to="/history"
              className="flex items-center gap-1 text-xs font-medium text-indigo-400 hover:text-indigo-300"
            >
              View all <ChevronRight size={15} />
            </Link>
          </div>

          {loading ? (
            <div className="flex min-h-40 items-center justify-center">
              <Loader2 className="animate-spin text-indigo-400" size={25} />
            </div>
          ) : error ? (
            <p className="py-8 text-center text-sm text-gray-500">
              Interview data unavailable.
            </p>
          ) : stats?.recentInterviews.length === 0 ? (
            <div className="py-10 text-center">
              <BrainCircuit
                size={35}
                className="mx-auto text-gray-600"
              />
              <p className="mt-3 text-sm text-gray-400">
                No interviews yet.
              </p>
              <Link
                to="/interview"
                className="mt-3 inline-block text-sm text-indigo-400 hover:text-indigo-300"
              >
                Start your first interview
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {stats?.recentInterviews.map((activity) => (
                <Link
                  to={
                    activity.status === "completed"
                      ? `/history`
                      : `/interview/session/${activity._id}`
                  }
                  key={activity._id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/5 bg-white/[0.02] p-4 transition hover:bg-white/[0.04]"
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-indigo-500/10 p-3 text-indigo-400">
                      <BrainCircuit size={19} />
                    </div>

                    <div>
                      <h3 className="text-sm font-medium text-white">
                        {activity.role}
                      </h3>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-500">
                        <CalendarDays size={12} />
                        {formatDate(activity.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    {activity.status === "completed" ? (
                      <span className="text-sm font-semibold text-emerald-400">
                        {activity.overallScore}%
                      </span>
                    ) : (
                      <span className="text-xs text-gray-400">
                        In progress
                      </span>
                    )}

                    <span
                      className={`rounded-full px-3 py-1 text-xs ${
                        activity.status === "completed"
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-yellow-500/10 text-yellow-400"
                      }`}
                    >
                      {activity.status === "completed"
                        ? "Completed"
                        : "In Progress"}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="rounded-2xl border border-white/10 bg-[#11131d] p-6">
          <h2 className="font-semibold text-white">Quick Actions</h2>
          <p className="mt-1 text-xs text-gray-500">
            Continue your preparation.
          </p>

          <div className="mt-6 space-y-3">
            <Link
              to="/interview"
              className="flex items-center gap-3 rounded-xl border border-white/10 p-4 transition hover:border-indigo-500/40 hover:bg-indigo-500/5"
            >
              <div className="rounded-lg bg-indigo-500/10 p-2.5 text-indigo-400">
                <Play size={19} />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-medium text-white">
                  Mock Interview
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  Practice with AI
                </p>
              </div>
              <ArrowUpRight size={16} className="text-gray-500" />
            </Link>

            <Link
              to="/resume"
              className="flex items-center gap-3 rounded-xl border border-white/10 p-4 transition hover:border-indigo-500/40 hover:bg-indigo-500/5"
            >
              <div className="rounded-lg bg-purple-500/10 p-2.5 text-purple-400">
                <FileText size={19} />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-medium text-white">
                  Resume Analysis
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  Improve your resume
                </p>
              </div>
              <ArrowUpRight size={16} className="text-gray-500" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
