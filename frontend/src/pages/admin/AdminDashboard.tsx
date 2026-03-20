import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Users,
  HeartPulse,
  Building2,
  Shield,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { adminService, type AdminStats } from "@/services/adminService";
import { useToast } from "@/hooks/use-toast";

const emptyStats: AdminStats = {
  totalUsers: 0,
  totalDonors: 0,
  totalHospitals: 0,
  totalAdmins: 0,
  pendingVerifications: 0,
  verifiedDonors: 0,
  rejectedDonors: 0,
  needsUpdateDonors: 0,
};

const AdminDashboard = () => {
  const { toast } = useToast();
  const [stats, setStats] = useState<AdminStats>(emptyStats);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadStats = async () => {
      setLoading(true);
      try {
        const data = await adminService.getStats();
        if (!cancelled) {
          setStats(data);
        }
      } catch (err) {
        if (!cancelled) {
          toast({
            title: "Failed to load admin stats",
            description: err instanceof Error ? err.message : "Server error",
            variant: "destructive",
          });
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadStats();

    return () => {
      cancelled = true;
    };
  }, [toast]);

  const cards = [
    {
      title: "Total Users",
      value: stats.totalUsers,
      icon: Users,
      color: "text-foreground",
      bg: "bg-muted/50",
    },
    {
      title: "Total Donors",
      value: stats.totalDonors,
      icon: HeartPulse,
      color: "text-red-600",
      bg: "bg-red-50",
    },
    {
      title: "Hospitals",
      value: stats.totalHospitals,
      icon: Building2,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Admins",
      value: stats.totalAdmins,
      icon: Shield,
      color: "text-violet-600",
      bg: "bg-violet-50",
    },
    {
      title: "Pending Verification",
      value: stats.pendingVerifications,
      icon: Clock,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      title: "Verified Donors",
      value: stats.verifiedDonors,
      icon: CheckCircle,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      title: "Rejected Donors",
      value: stats.rejectedDonors,
      icon: XCircle,
      color: "text-rose-600",
      bg: "bg-rose-50",
    },
    {
      title: "Needs Update",
      value: stats.needsUpdateDonors,
      icon: RefreshCw,
      color: "text-orange-600",
      bg: "bg-orange-50",
    },
  ];

  return (
    <div className="min-h-screen bg-muted/20">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-foreground mb-1">
            Admin Dashboard
          </h1>
          <p className="text-muted-foreground">
            Monitor platform users, hospitals, and donor verification status
          </p>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {cards.map(({ title, value, icon: Icon, color, bg }, index) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04 }}
            >
              <Card className={`${bg} border-0 shadow-sm`}>
                <CardContent className="p-5 flex items-center gap-3">
                  <Icon className={`h-8 w-8 ${color}`} />
                  <div>
                    <p className={`text-2xl font-black ${color}`}>
                      {loading ? "..." : value}
                    </p>
                    <p className="text-xs text-muted-foreground">{title}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Platform Overview</CardTitle>
              <CardDescription>
                Real-time summary of platform accounts
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between border-b pb-2">
                <span className="text-muted-foreground">Total registered users</span>
                <span className="font-semibold">{loading ? "..." : stats.totalUsers}</span>
              </div>
              <div className="flex items-center justify-between border-b pb-2">
                <span className="text-muted-foreground">Total donors</span>
                <span className="font-semibold">{loading ? "..." : stats.totalDonors}</span>
              </div>
              <div className="flex items-center justify-between border-b pb-2">
                <span className="text-muted-foreground">Total hospitals</span>
                <span className="font-semibold">{loading ? "..." : stats.totalHospitals}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Admin accounts</span>
                <span className="font-semibold">{loading ? "..." : stats.totalAdmins}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Verification Overview</CardTitle>
              <CardDescription>
                Current donor verification pipeline status
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between border-b pb-2">
                <span className="text-muted-foreground">Pending verification</span>
                <span className="font-semibold text-amber-600">
                  {loading ? "..." : stats.pendingVerifications}
                </span>
              </div>
              <div className="flex items-center justify-between border-b pb-2">
                <span className="text-muted-foreground">Verified donors</span>
                <span className="font-semibold text-emerald-600">
                  {loading ? "..." : stats.verifiedDonors}
                </span>
              </div>
              <div className="flex items-center justify-between border-b pb-2">
                <span className="text-muted-foreground">Rejected donors</span>
                <span className="font-semibold text-rose-600">
                  {loading ? "..." : stats.rejectedDonors}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Need profile updates</span>
                <span className="font-semibold text-orange-600">
                  {loading ? "..." : stats.needsUpdateDonors}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;