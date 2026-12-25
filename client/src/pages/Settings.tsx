
import { useContext, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  User,
  Lock,
  Save,
  Loader2,
  ShieldCheck,
  LogOut,
  Eye,
  EyeOff,
  Mail,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import { AuthContext } from "../context/AuthContext";

import {
  updateProfile,
  changePassword,
} from "../services/auth.service";

const Settings = () => {
  const auth = useContext(AuthContext);

  const [fullName, setFullName] = useState(
    auth?.user?.fullName || ""
  );

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  const [profileMessage, setProfileMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setFullName(auth?.user?.fullName || "");
  }, [auth?.user?.fullName]);

  if (!auth?.user) {
    return null;
  }

  const { user, updateUser, logout } = auth;

  const handleProfileUpdate = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");
    setProfileMessage("");

    if (fullName.trim().length < 2) {
      setError("Name must contain at least 2 characters.");
      return;
    }

    try {
      setProfileLoading(true);

      const response = await updateProfile({
        fullName: fullName.trim(),
      });

      updateUser(response.user);
      setProfileMessage("Profile updated successfully.");
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Failed to update profile."
      );
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordChange = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");
    setPasswordMessage("");

    if (newPassword.length < 8) {
      setError("New password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setError("New password must be different from current password.");
      return;
    }

    try {
      setPasswordLoading(true);

      const response = await changePassword({
        currentPassword,
        newPassword,
      });

      setPasswordMessage(response.message);

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Failed to change password."
      );
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      setLogoutLoading(true);
      await logout();
    } catch {
      setError("Logout failed. Please try again.");
    } finally {
      setLogoutLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-[#111827] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-indigo-500";

  const labelClass =
    "mb-2 block text-sm font-medium text-gray-300";

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-5xl space-y-7 pb-10"
    >
      <div>
        <h1 className="text-2xl font-bold text-white">
          Account Settings
        </h1>
        <p className="mt-2 text-sm text-gray-400">
          Manage your profile and account security.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Profile Section */}
      <section className="rounded-2xl border border-white/10 bg-[#151b2b] p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-indigo-500/10 p-3 text-indigo-400">
            <User size={21} />
          </div>

          <div>
            <h2 className="font-semibold text-white">
              Profile Information
            </h2>
            <p className="text-xs text-gray-400">
              Update your personal information.
            </p>
          </div>
        </div>

        <form onSubmit={handleProfileUpdate} className="space-y-5">
          <div>
            <label className={labelClass}>Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter your full name"
              maxLength={60}
              className={inputClass}
              required
            />
          </div>

          <div>
            <label className={labelClass}>Email Address</label>

            <div className="relative">
              <Mail
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
              />

              <input
                type="email"
                value={user.email}
                readOnly
                className={`${inputClass} cursor-not-allowed pl-11 opacity-70`}
              />
            </div>

            <p className="mt-2 text-xs text-gray-500">
              Email address cannot be changed.
            </p>
          </div>

          <div>
            <label className={labelClass}>Account Role</label>

            <div className="inline-flex items-center gap-2 rounded-lg border border-indigo-500/20 bg-indigo-500/10 px-3 py-2 text-xs font-medium capitalize text-indigo-400">
              <ShieldCheck size={15} />
              {user.role}
            </div>
          </div>

          {profileMessage && (
            <p className="flex items-center gap-2 text-sm text-green-400">
              <CheckCircle2 size={16} />
              {profileMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={profileLoading || fullName.trim() === user.fullName}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {profileLoading ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}
            Save Changes
          </button>
        </form>
      </section>

      {/* Password Section */}
      <section className="rounded-2xl border border-white/10 bg-[#151b2b] p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-purple-500/10 p-3 text-purple-400">
            <Lock size={21} />
          </div>

          <div>
            <h2 className="font-semibold text-white">
              Change Password
            </h2>
            <p className="text-xs text-gray-400">
              Keep your account secure with a strong password.
            </p>
          </div>
        </div>

        <form onSubmit={handlePasswordChange} className="space-y-5">
          <div>
            <label className={labelClass}>Current Password</label>

            <div className="relative">
              <input
                type={showCurrent ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className={`${inputClass} pr-12`}
                required
              />

              <button
                type="button"
                onClick={() => setShowCurrent(!showCurrent)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
              >
                {showCurrent ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <label className={labelClass}>New Password</label>

            <div className="relative">
              <input
                type={showNew ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                className={`${inputClass} pr-12`}
                minLength={8}
                maxLength={72}
                required
              />

              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
              >
                {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <p className="mt-2 text-xs text-gray-500">
              Minimum 8 characters.
            </p>
          </div>

          <div>
            <label className={labelClass}>Confirm New Password</label>

            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              className={inputClass}
              required
            />
          </div>

          {passwordMessage && (
            <p className="flex items-center gap-2 text-sm text-green-400">
              <CheckCircle2 size={16} />
              {passwordMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={passwordLoading}
            className="flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-purple-500 disabled:opacity-50"
          >
            {passwordLoading ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Lock size={17} />
            )}
            Update Password
          </button>
        </form>
      </section>

      {/* Logout Section */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-red-500/20 bg-red-500/5 p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-semibold text-white">
            Sign Out
          </h2>
          <p className="mt-1 text-sm text-gray-400">
            Sign out from your PrepMate AI account.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={logoutLoading}
          className="flex items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-3 text-sm font-medium text-red-400 transition hover:bg-red-500/20 disabled:opacity-50"
        >
          {logoutLoading ? (
            <Loader2 size={17} className="animate-spin" />
          ) : (
            <LogOut size={17} />
          )}
          Logout
        </button>
      </section>
    </motion.div>
  );
};

export default Settings;
