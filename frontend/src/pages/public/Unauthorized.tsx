import { Button } from "@/components/ui/button";
import { ShieldX, ArrowLeft, LogIn } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";

const Unauthorized = () => {
  const navigate      = useNavigate();
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center max-w-md"
      >
        <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <ShieldX className="h-10 w-10 text-destructive" />
        </div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Access Denied</h1>
        <p className="text-muted-foreground mb-8">
          You don't have permission to view this page. This area is restricted to authorised roles only.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button variant="outline" onClick={() => navigate(-1)} className="gap-2">
            <ArrowLeft className="h-4 w-4" />Go Back
          </Button>
          {isAuthenticated ? (
            <Button asChild className="gap-2">
              <Link to="/donor-dashboard">My Dashboard</Link>
            </Button>
          ) : (
            <Button asChild className="gap-2">
              <Link to="/login"><LogIn className="h-4 w-4" />Sign In</Link>
            </Button>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default Unauthorized;
