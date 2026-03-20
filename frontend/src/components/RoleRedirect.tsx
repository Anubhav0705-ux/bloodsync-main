import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

function getDashboardPath(role?: string) {
  if (role === "admin") return "/admin/dashboard";
  if (role === "hospital") return "/hospital/dashboard";
  return "/donor/dashboard";
}

const RoleRedirect = () => {
  const { isLoading, user } = useAuth();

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

  if (!user) return <Navigate to="/login" replace />;

  return <Navigate to={getDashboardPath(user.role)} replace />;
};

export default RoleRedirect;