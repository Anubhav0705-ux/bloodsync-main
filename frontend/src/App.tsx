import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Navigation from "./components/Navigation";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicOnlyRoute from "./components/PublicOnlyRoute";
import RoleRedirect from "./components/RoleRedirect";
import { AuthProvider } from "./contexts/AuthContext";
import { NotificationProvider } from "./contexts/NotificationContext";

// Public
import Landing from "./pages/public/Landing";
import Home from "./pages/public/Home";
import Login from "./pages/public/Login";
import Signup from "./pages/public/Signup";
import AdminLogin from "./pages/public/AdminLogin";
import Unauthorized from "./pages/public/Unauthorized";

// Admin
import AdminUserVerification from "./pages/admin/AdminUserVerification";
import Dashboard from "./pages/admin/OldDashboardBackup";

// Donor
import DonorRegistration from "./pages/donor/DonorRegistration";
import DonorDashboard from "./pages/donor/DonorDashboard";

// Hospital
import HospitalDashboard from "./pages/hospital/HospitalDashboard";
import BloodRequest from "./pages/hospital/BloodRequest";
import BloodInventory from "./pages/hospital/BloodInventory";

// Shared
import Notifications from "./pages/Notifications";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import AdminDashboard from "./pages/admin/AdminDashboard";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <NotificationProvider>
            <div className="min-h-screen flex flex-col">
              <Navigation />
              <main className="flex-1">
                <Routes>
                  {/* Public */}
                  <Route path="/" element={<Landing />} />
                  <Route path="/home" element={<Home />} />
                  <Route
                    path="/login"
                    element={
                      <PublicOnlyRoute>
                        <Login />
                      </PublicOnlyRoute>
                    }
                  />
                  <Route
                    path="/signup"
                    element={
                      <PublicOnlyRoute>
                        <Signup />
                      </PublicOnlyRoute>
                    }
                  />
                  <Route
                    path="/admin/login"
                    element={
                      <PublicOnlyRoute adminOnly>
                        <AdminLogin />
                      </PublicOnlyRoute>
                    }
                  />
                  <Route path="/unauthorized" element={<Unauthorized />} />

                  {/* Role-based redirect helper */}
                  <Route path="/redirect" element={<RoleRedirect />} />

                  {/* Admin */}
                  <Route
                    path="/admin/dashboard"
                    element={
                      <ProtectedRoute roles={["admin"]} redirectTo="/admin/login">
                        <AdminDashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/verification"
                    element={
                      <ProtectedRoute roles={["admin"]} redirectTo="/admin/login">
                        <AdminUserVerification />
                      </ProtectedRoute>
                    }
                  />

                  {/* Donor */}
                  <Route
                    path="/donor/dashboard"
                    element={
                      <ProtectedRoute roles={["donor"]}>
                        <DonorDashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/donor/donate"
                    element={
                      <ProtectedRoute roles={["donor"]}>
                        <DonorRegistration />
                      </ProtectedRoute>
                    }
                  />

                  {/* Hospital */}
                  <Route
                    path="/hospital/dashboard"
                    element={
                      <ProtectedRoute roles={["hospital"]}>
                        <HospitalDashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/hospital/request-blood"
                    element={
                      <ProtectedRoute roles={["hospital"]}>
                        <BloodRequest />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/hospital/inventory"
                    element={
                      <ProtectedRoute roles={["hospital"]}>
                        <BloodInventory />
                      </ProtectedRoute>
                    }
                  />

                  {/* Shared */}
                  <Route
                    path="/notifications"
                    element={
                      <ProtectedRoute>
                        <Notifications />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute>
                        <Profile />
                      </ProtectedRoute>
                    }
                  />

                  {/* Legacy redirects */}
                  <Route path="/dashboard" element={<Navigate to="/admin/dashboard" replace />} />
                  <Route path="/inventory" element={<Navigate to="/hospital/inventory" replace />} />
                  <Route path="/request-blood" element={<Navigate to="/hospital/request-blood" replace />} />
                  <Route path="/request" element={<Navigate to="/hospital/request-blood" replace />} />
                  <Route path="/donor-dashboard" element={<Navigate to="/donor/dashboard" replace />} />
                  <Route path="/donate" element={<Navigate to="/donor/donate" replace />} />
                  <Route path="/admin" element={<Navigate to="/admin/login" replace />} />

                  {/* Catch-all */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </main>
            </div>
          </NotificationProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;