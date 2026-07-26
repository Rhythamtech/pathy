import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { ProtectedRoute } from "./components/layout/ProtectedRoute";
import { AuthShell } from "./components/layout/AuthShell";
import { Landing } from "./pages/Landing";
import { Signin } from "./pages/Signin";
import { Signup } from "./pages/Signup";
import { Generate } from "./pages/Generate";
import { Run } from "./pages/Run";
import { Roadmap } from "./pages/Roadmap";
import { Roadmaps } from "./pages/Roadmaps";
import { Settings } from "./pages/Settings";
import { useTheme } from "./context/ThemeContext";
import { Toaster } from "sonner";

function ThemedToaster() {
  const { theme } = useTheme();
  return <Toaster position="top-right" theme={theme === "system" ? "system" : theme} richColors />;
}

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <ThemedToaster />
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Landing />} />
            <Route path="/signin" element={<Signin />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/login" element={<Navigate to="/signin" replace />} />

            {/* Authenticated App Shell Routes */}
            <Route
              path="/app/*"
              element={
                <ProtectedRoute>
                  <AuthShell>
                    <Routes>
                      <Route path="/" element={<Generate />} />
                      <Route path="/generate" element={<Generate />} />
                      <Route path="/run/:id" element={<Run />} />
                      <Route path="/roadmap/:id" element={<Roadmap />} />
                      <Route path="/roadmaps" element={<Roadmaps />} />
                      <Route path="/settings" element={<Settings />} />
                      <Route path="*" element={<Navigate to="/app/generate" replace />} />
                    </Routes>
                  </AuthShell>
                </ProtectedRoute>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
