
import { NavLink } from "react-router-dom";
import wellmatelogo from "../../assets/wellmatelogo.svg"
import {
  LayoutDashboard,
  BrainCircuit,
  History,
  FileText,
  BarChart3,
  Settings,
  Sparkles,
  X,
} from "lucide-react";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const navItems = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "Mock Interview", path: "/interview", icon: BrainCircuit },
  { name: "Interview History", path: "/history", icon: History },
  { name: "Resume Analyzer", path: "/resume", icon: FileText },
  { name: "Performance", path: "/performance", icon: BarChart3 },
];

const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-64 flex-col border-r border-white/10 bg-[#10121b] transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
               <img src={wellmatelogo} alt="" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">Wellmate AI</h1>
              <p className="text-xs text-gray-500">Interview smarter</p>
            </div>
          </div>

          <button onClick={onClose} className="text-gray-400 lg:hidden">
            <X size={21} />
          </button>
        </div>

        <div className="px-4 py-6">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-gray-500">
            Workspace
          </p>

          <nav className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.name}
                  to={item.path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                      isActive
                        ? "bg-indigo-500/15 text-indigo-400"
                        : "text-gray-400 hover:bg-white/5 hover:text-white"
                    }`
                  }
                >
                  <Icon size={19} />
                  {item.name}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto border-t border-white/10 p-4">
          <NavLink
            to="/settings"
            onClick={onClose}
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-gray-400 transition hover:bg-white/5 hover:text-white"
          >
            <Settings size={19} />
            Settings
          </NavLink>

          <div className="mt-5 rounded-2xl border border-indigo-500/20 bg-indigo-500/10 p-4">
            <Sparkles size={20} className="mb-3 text-indigo-400" />
            <h3 className="text-sm font-semibold text-white">
              Ready to improve?
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-gray-400">
              Practice consistently and track your interview progress.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
