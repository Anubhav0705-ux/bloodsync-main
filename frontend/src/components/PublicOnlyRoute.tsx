import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

interface PublicOnlyRouteProps {
  children: React.ReactNode;
  adminOnly?: boolean;
}

function getDashboardPath(role?: string) {
  if (role === "admin") return "/admin/dashboard";
  if (role === "hospital") return "/hospital/dashboard";
  return "/donor/dashboard";
}

const PublicOnlyRoute = ({ children, adminOnly = false }: PublicOnlyRouteProps) => {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <span className="text-sm">Loading…</span>
        </div>
      </div>
    );
  }

  if (isAuthenticated && user) {
    const destination = adminOnly ? "/admin/dashboard" : getDashboardPath(user.role);
    return <Navigate to={destination} replace />;
  }

  return <>{children}</>;
};

export default PublicOnlyRoute;