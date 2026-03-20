import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Heart, Mail, Lock, Shield, AlertCircle, ArrowLeft } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

const AdminLogin = () => {
  const navigate  = useNavigate();
  const location  = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();

  const [formData, setFormData]   = useState({ email: "", password: "" });
  const [errors, setErrors]       = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setSubmitting] = useState(false);

  const from =
    (location.state as { from?: { pathname: string } })?.from?.pathname ||
    "/dashboard";

  const validate = () => {
    const e: Record<string, string> = {};
    if (!formData.email.trim()) e.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      e.email = "Enter a valid email address.";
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
      await login(formData.email, formData.password, "admin");
      toast({ title: "Admin access granted", description: "Welcome to the admin dashboard." });
      navigate(from, { replace: true });
    } catch (err: unknown) {
      setServerError(err instanceof Error ? err.message : "Login failed.");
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
        {/* Back to landing */}
        <div className="mb-6">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>
        </div>

        {/* Brand */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-primary font-bold text-2xl mb-3">
            <Heart className="h-8 w-8" fill="currentColor" />
            Blood Sync Pro
          </Link>
          <div className="flex justify-center mb-2">
            <Badge className="bg-primary/10 text-primary border-primary/20 gap-1.5 px-3 py-1">
              <Shield className="h-3.5 w-3.5" />
              Admin Portal
            </Badge>
          </div>
          <p className="text-muted-foreground text-sm">Restricted access — authorised personnel only</p>
        </div>

        <Card className="shadow-lg border-primary/20">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-xl">
                <Shield className="h-5 w-5 text-primary" />
                Admin Sign In
              </CardTitle>
              <Badge variant="outline" className="text-xs">Admin</Badge>
            </div>
            <CardDescription>Enter your admin credentials to access the control panel</CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {serverError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{serverError}</AlertDescription>
                </Alert>
              )}

              {/* Demo hint */}
              <Alert className="bg-primary/5 border-primary/20">
                <Shield className="h-4 w-4 text-primary" />
                <AlertDescription className="text-xs text-muted-foreground">
                  <strong className="text-foreground">Demo admin:</strong>{" "}
                  admin@bloodsync.com / Admin@1234
                </AlertDescription>
              </Alert>

              <div className="space-y-2">
                <Label htmlFor="email" className="flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                  Admin Email
                </Label>
                <Input
                  id="email" type="email" placeholder="admin@bloodsync.com"
                  value={formData.email} onChange={handleChange("email")}
                  className={errors.email ? "border-destructive focus-visible:ring-destructive" : ""}
                  autoComplete="email" disabled={isSubmitting}
                />
                {errors.email && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />{errors.email}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                  Password
                </Label>
                <Input
                  id="password" type="password" placeholder="Enter admin password"
                  value={formData.password} onChange={handleChange("password")}
                  className={errors.password ? "border-destructive focus-visible:ring-destructive" : ""}
                  autoComplete="current-password" disabled={isSubmitting}
                />
                {errors.password && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />{errors.password}
                  </p>
                )}
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" />
                    Verifying…
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Shield className="h-4 w-4" />
                    Sign In as Admin
                  </span>
                )}
              </Button>

              <p className="text-center text-sm text-muted-foreground">
                Not an admin?{" "}
                <Link to="/login" className="text-primary font-medium hover:underline">
                  User login
                </Link>
              </p>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default AdminLogin;
