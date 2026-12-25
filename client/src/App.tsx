
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import InterviewSetup from "./pages/dashboard/InterviewSetup";
import ProtectedRoute from "./routes/ProtectedRoute";
import DashboardLayout from "./components/layout/DashboardLayout";
import { AuthProvider } from "./context/AuthContext";
import InterviewSession from "./pages/dashboard/InterviewSession";
import InterviewHistory from "./pages/dashboard/InterviewHistory";
import Performance from "./pages/dashboard/Performance";
import ResumeAnalyzer from "./pages/dashboard/ResumeAnalyzer";
import Settings from "./pages/Settings";
function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/interview" element={<InterviewSetup />} />
<Route path="/history" element={<InterviewHistory />} />
<Route path="/resume" element={<ResumeAnalyzer />} />
             <Route path="/performance" element={<Performance />} />
              <Route path="/settings" element={<Settings />} />
            </Route>
          </Route>
<Route
  path="/interview/session/:interviewId"
  element={<InterviewSession />}
/>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
