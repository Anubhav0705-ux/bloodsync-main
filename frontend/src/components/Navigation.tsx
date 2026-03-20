import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Heart,
  Menu,
  X,
  User,
  LogOut,
  LogIn,
  Shield,
  UserPlus,
  Droplets,
  LayoutDashboard,
  Bell,
  ClipboardList,
  Package,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useNotifications } from "@/contexts/NotificationContext";

const Navigation = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const { toast } = useToast();
  const { unreadCount } = useNotifications();

  const handleLogout = () => {
    logout();
    setIsMenuOpen(false);
    toast({
      title: "Logged out",
      description: "You have been signed out successfully.",
    });
    navigate("/");
  };

  const isActive = (path: string) => location.pathname === path;

  const donorLinks = [
    {
      href: "/donor/dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      href: "/donor/donate",
      label: "Donate Blood",
      icon: Droplets,
    },
    {
      href: "/notifications",
      label: "Notifications",
      icon: Bell,
      badge: unreadCount > 0 ? unreadCount : null,
    },
    {
      href: "/profile",
      label: "Profile",
      icon: User,
    },
  ];

  const hospitalLinks = [
    {
      href: "/hospital/dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      href: "/hospital/request-blood",
      label: "Requests",
      icon: ClipboardList,
    },
    {
      href: "/hospital/inventory",
      label: "Inventory",
      icon: Package,
    },
    {
      href: "/notifications",
      label: "Notifications",
      icon: Bell,
      badge: unreadCount > 0 ? unreadCount : null,
    },
    {
      href: "/profile",
      label: "Profile",
      icon: User,
    },
  ];

  const adminLinks = [
    { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/verification", label: "Verify Users", icon: ShieldCheck },
    {
      href: "/notifications",
      label: "Alerts",
      icon: Bell,
      badge: unreadCount > 0 ? unreadCount : null,
    },
  ];

  const visibleLinks = !isAuthenticated
    ? []
    : isAdmin
    ? adminLinks
    : user?.role === "hospital"
    ? hospitalLinks
    : donorLinks;

  return (
    <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center space-x-2 text-primary font-bold text-xl shrink-0">
            <Heart className="h-8 w-8" fill="currentColor" />
            <span className="hidden sm:inline">Blood Sync Pro</span>
          </Link>

          {isAuthenticated && (
            <div className="hidden lg:flex items-center space-x-1">
              {visibleLinks.map((link) => {
                const Icon = link.icon;
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.href}
                    to={link.href}
                    className={`relative flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
                      active
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${active ? "text-primary" : ""}`} />
                    {link.label}
                    {link.badge != null && (
                      <span className="ml-0.5 min-w-[18px] h-[18px] bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full flex items-center justify-center px-1 shadow-sm">
                        {link.badge > 99 ? "99+" : link.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          )}

          <div className="hidden lg:flex items-center gap-2">
            {isAuthenticated && (
              <Badge
                variant="outline"
                className={`text-xs gap-1 ${isAdmin ? "border-primary/40 text-primary" : "border-border"}`}
              >
                {isAdmin && <Shield className="h-3 w-3" />}
                {isAdmin ? "Admin" : user?.role === "hospital" ? "Hospital" : "Donor"}
                {user?.name && (
                  <span className="hidden xl:inline text-muted-foreground">
                    · {user.name.split(" ")[0]}
                  </span>
                )}
              </Badge>
            )}

            {isAuthenticated ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="text-muted-foreground hover:text-foreground gap-1.5"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden xl:inline">Sign Out</span>
              </Button>
            ) : (
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" asChild className="gap-1.5">
                  <Link to="/login">
                    <LogIn className="h-4 w-4" />
                    Sign In
                  </Link>
                </Button>
                <Button size="sm" asChild className="gap-1.5">
                  <Link to="/signup">
                    <UserPlus className="h-4 w-4" />
                    Get Started
                  </Link>
                </Button>
              </div>
            )}
          </div>

          <div className="lg:hidden flex items-center gap-1">
            {isAuthenticated && (
              <Link
                to="/notifications"
                className="relative p-2 rounded-lg hover:bg-muted transition-colors"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5 text-muted-foreground" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full flex items-center justify-center px-1">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </Link>
            )}

            <button
              className="p-2"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Toggle menu"
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <div className="lg:hidden py-4 border-t border-border">
            <div className="flex flex-col space-y-1">
              {visibleLinks.map((link) => {
                const Icon = link.icon;
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.href}
                    to={link.href}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors hover:bg-muted hover:text-primary ${
                      active ? "bg-primary/10 text-primary" : "text-muted-foreground"
                    }`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <Icon className={`h-4 w-4 ${active ? "text-primary" : ""}`} />
                    {link.label}
                    {link.badge != null && (
                      <span className="ml-auto min-w-[18px] h-[18px] bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full flex items-center justify-center px-1">
                        {link.badge > 99 ? "99+" : link.badge}
                      </span>
                    )}
                  </Link>
                );
              })}

              <div className="pt-3 border-t border-border space-y-2 mt-2">
                {isAuthenticated ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full gap-1.5 text-muted-foreground"
                    onClick={handleLogout}
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </Button>
                ) : (
                  <>
                    <Button variant="outline" size="sm" className="w-full gap-1.5" asChild>
                      <Link to="/login" onClick={() => setIsMenuOpen(false)}>
                        <LogIn className="h-4 w-4" />
                        Sign In
                      </Link>
                    </Button>
                    <Button size="sm" className="w-full gap-1.5" asChild>
                      <Link to="/signup" onClick={() => setIsMenuOpen(false)}>
                        <UserPlus className="h-4 w-4" />
                        Get Started
                      </Link>
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;