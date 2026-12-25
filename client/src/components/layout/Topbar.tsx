
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  Menu,
  Search,
  User,
  Settings,
  LogOut,
  ChevronDown,
  LayoutDashboard,
  BrainCircuit,
  History,
  FileText,
  TrendingUp,
  X,
} from "lucide-react";

import useAuth from "../../hooks/useAuth";

interface TopbarProps {
  onMenuClick: () => void;
}

const pages = [
  { title: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { title: "Mock Interview", path: "/interview", icon: BrainCircuit },
  { title: "Interview History", path: "/history", icon: History },
  { title: "Resume Analyzer", path: "/resume", icon: FileText },
  { title: "Performance", path: "/performance", icon: TrendingUp },
  { title: "Settings", path: "/settings", icon: Settings },
];

const Topbar = ({ onMenuClick }: TopbarProps) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  const filteredPages = pages.filter((page) =>
    page.title.toLowerCase().includes(search.toLowerCase())
  );

  const handleLogout = async () => {
    try {
      setLogoutLoading(true);
      await logout();
      navigate("/login", { replace: true });
    } catch {
      navigate("/login", { replace: true });
    } finally {
      setLogoutLoading(false);
    }
  };

  const closeMenus = () => {
    setShowProfile(false);
    setShowNotifications(false);
    setShowSearch(false);
    setSearch("");
  };

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-white/10 bg-[#0b0d14]/90 px-5 backdrop-blur-xl sm:px-8">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          aria-label="Open menu"
          className="text-gray-400 transition hover:text-white lg:hidden"
        >
          <Menu size={23} />
        </button>

        <div>
          <h2 className="text-lg font-semibold text-white">Overview</h2>
          <p className="hidden text-xs text-gray-500 sm:block">
            Welcome back, {user?.fullName?.split(" ")[0] || "there"}!
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        {/* Search */}
        <div className="relative hidden md:block">
          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
            <Search size={17} className="text-gray-500" />

            <input
              type="text"
              value={search}
              onFocus={() => setShowSearch(true)}
              onChange={(e) => {
                setSearch(e.target.value);
                setShowSearch(true);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  closeMenus();
                }

                if (e.key === "Enter" && filteredPages.length > 0) {
                  navigate(filteredPages[0].path);
                  closeMenus();
                }
              }}
              placeholder="Search anything..."
              className="w-36 bg-transparent text-sm text-white outline-none placeholder:text-gray-500"
            />

            {search ? (
              <button
                onClick={() => setSearch("")}
                className="text-gray-500 hover:text-white"
              >
                <X size={14} />
              </button>
            ) : (
              <span className="rounded border border-white/10 px-1.5 py-0.5 text-[10px] text-gray-500">
                /
              </span>
            )}
          </div>

          {showSearch && search && (
            <div className="absolute right-0 top-14 z-50 w-72 overflow-hidden rounded-xl border border-white/10 bg-[#151b2b] p-2 shadow-2xl">
              <p className="px-3 py-2 text-xs text-gray-500">
                Search results
              </p>

              {filteredPages.length > 0 ? (
                filteredPages.map((page) => {
                  const Icon = page.icon;

                  return (
                    <button
                      key={page.path}
                      onClick={() => {
                        navigate(page.path);
                        closeMenus();
                      }}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm text-gray-300 transition hover:bg-indigo-500/10 hover:text-white"
                    >
                      <Icon size={17} className="text-indigo-400" />
                      {page.title}
                    </button>
                  );
                })
              ) : (
                <p className="px-3 py-4 text-center text-sm text-gray-500">
                  No pages found.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfile(false);
              setShowSearch(false);
            }}
            aria-label="Notifications"
            className="relative rounded-xl border border-white/10 p-2.5 text-gray-400 transition hover:bg-white/5 hover:text-white"
          >
            <Bell size={19} />
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-14 z-50 w-72 rounded-xl border border-white/10 bg-[#151b2b] p-5 shadow-2xl sm:w-80">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-white">
                  Notifications
                </h3>

                <button
                  onClick={() => setShowNotifications(false)}
                  className="text-gray-500 hover:text-white"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="py-8 text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-400">
                  <Bell size={21} />
                </div>

                <p className="text-sm font-medium text-white">
                  You're all caught up!
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  No notifications yet.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="relative">
          <button
            onClick={() => {
              setShowProfile(!showProfile);
              setShowNotifications(false);
              setShowSearch(false);
            }}
            aria-label="Open profile menu"
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-1.5 transition hover:bg-white/[0.07]"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500/20 text-sm font-bold text-indigo-300">
              {user?.fullName?.charAt(0).toUpperCase() || "U"}
            </div>

            <ChevronDown
              size={15}
              className="mr-1 text-gray-400"
            />
          </button>

          {showProfile && (
            <div className="absolute right-0 top-14 z-50 w-64 overflow-hidden rounded-xl border border-white/10 bg-[#151b2b] shadow-2xl">
              <div className="border-b border-white/10 p-4">
                <p className="truncate text-sm font-semibold text-white">
                  {user?.fullName}
                </p>

                <p className="mt-1 truncate text-xs text-gray-500">
                  {user?.email}
                </p>
              </div>

              <div className="p-2">
                <button
                  onClick={() => {
                    navigate("/settings");
                    closeMenus();
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-300 transition hover:bg-white/5 hover:text-white"
                >
                  <User size={17} />
                  My Profile & Settings
                </button>

                <button
                  onClick={handleLogout}
                  disabled={logoutLoading}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                >
                  <LogOut size={17} />
                  {logoutLoading ? "Signing out..." : "Logout"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Topbar;
