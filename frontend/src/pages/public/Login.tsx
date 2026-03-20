import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Heart, Mail, Lock, LogIn, AlertCircle, Shield, ArrowLeft } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

const Login = () => {
  const navigate  = useNavigate();
  const location  = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [errors, setErrors]     = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setSubmitting] = useState(false);

  // If there's a saved "from" path, use it; otherwise we'll redirect by role below
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname;

  const validate = () => {
    const e: Record<string, string> = {};
    if (!formData.email.trim()) e.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      e.email = "Please enter a valid email address.";
    if (!formData.password) e.password = "Password is required.";
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;
    setSubmitting(true);
    try {
      await login(formData.email, formData.password, "user");
      toast({ title: "Welcome back!", description: "You are now logged in." });

      // Re-read user from context after login to get role
      // We navigate on next tick so context is flushed
      setTimeout(() => {
        if (from && from !== "/login" && from !== "/signup") {
          navigate(from, { replace: true });
        } else {
          // Role-based redirect handled by reading the updated context.
          // We use window.location for simplicity to avoid stale closure.
          const token = localStorage.getItem("bsp_token");
          if (token) {
            // Decode JWT to get role without another API call
            try {
              const payload = JSON.parse(atob(token.split(".")[1]));
              // JWT payload doesn't include role directly — let App handle it
              // Navigate to a neutral route that ProtectedRoute will redirect from
            } catch { /* */ }
          }
          navigate("/redirect", { replace: true });
        }
      }, 0);
    } catch (err: unknown) {
      setServerError(err instanceof Error ? err.message : "Login failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange =
    (f: keyof typeof formData) => (e: React.ChangeEvent<HTMLInputElement>) => {
      setFormData(p => ({ ...p, [f]: e.target.value }));
      if (errors[f]) setErrors(p => ({ ...p, [f]: "" }));
      if (serverError) setServerError("");
    };

  return (
    <div className="min-h-screen bg-muted/20 flex items-center justify-center py-12 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <div className="mb-6">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors">
            <ArrowLeft className="h-4 w-4" />Back to home
          </Link>
        </div>

        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-primary font-bold text-2xl mb-2">
            <Heart className="h-8 w-8" fill="currentColor" />Blood Sync Pro
          </Link>
          <p className="text-muted-foreground text-sm mt-1">Sign in to your account to continue</p>
        </div>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <LogIn className="h-5 w-5 text-primary" />Log In
            </CardTitle>
            <CardDescription>Enter your credentials to access your account</CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {serverError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{serverError}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="email" className="flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-muted-foreground" />Email Address
                </Label>
                <Input
                  id="email" type="email" placeholder="you@example.com"
                  value={formData.email} onChange={handleChange("email")}
                  className={errors.email ? "border-destructive focus-visible:ring-destructive" : ""}
                  autoComplete="email" disabled={isSubmitting}
                />
                {errors.email && <p className="text-xs text-destructive flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.email}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-muted-foreground" />Password
                </Label>
                <Input
                  id="password" type="password" placeholder="Enter your password"
                  value={formData.password} onChange={handleChange("password")}
                  className={errors.password ? "border-destructive focus-visible:ring-destructive" : ""}
                  autoComplete="current-password" disabled={isSubmitting}
                />
                {errors.password && <p className="text-xs text-destructive flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.password}</p>}
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" />
                    Signing in…
                  </span>
                ) : (
                  <span className="flex items-center gap-2"><LogIn className="h-4 w-4" />Sign In</span>
                )}
              </Button>

              <p className="text-center text-sm text-muted-foreground">
                Don't have an account?{" "}
                <Link to="/signup" className="text-primary font-medium hover:underline">Create one</Link>
              </p>
            </form>
          </CardContent>
        </Card>

        <div className="mt-4 text-center">
          <Link to="/admin/login" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors">
            <Shield className="h-3.5 w-3.5" />Admin portal login
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
