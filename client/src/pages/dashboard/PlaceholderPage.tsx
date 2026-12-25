
import { motion } from "framer-motion";
import { Construction } from "lucide-react";
import { useLocation } from "react-router-dom";

const pageDetails: Record<string, { title: string; description: string }> = {
  "/interview": {
    title: "Mock Interview",
    description: "Prepare for real interviews with AI-powered practice sessions.",
  },
  "/history": {
    title: "Interview History",
    description: "Review your previous interview sessions and results.",
  },
  "/resume": {
    title: "Resume Analyzer",
    description: "Analyze your resume and discover areas for improvement.",
  },
  "/performance": {
    title: "Performance Analytics",
    description: "Track your growth and identify your strengths.",
  },
  "/settings": {
    title: "Settings",
    description: "Manage your account and application preferences.",
  },
};

const PlaceholderPage = () => {
  const location = useLocation();
  const page = pageDetails[location.pathname];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex min-h-[65vh] flex-col items-center justify-center text-center"
    >
      <div className="mb-5 rounded-2xl border border-indigo-500/20 bg-indigo-500/10 p-5 text-indigo-400">
        <Construction size={35} />
      </div>

      <h1 className="text-2xl font-bold text-white">
        {page?.title || "Coming Soon"}
      </h1>

      <p className="mt-3 max-w-md text-sm leading-6 text-gray-400">
        {page?.description}
      </p>

      <span className="mt-6 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-4 py-2 text-xs font-medium text-indigo-400">
        Under Development
      </span>
    </motion.div>
  );
};

export default PlaceholderPage;
