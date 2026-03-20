import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, Droplets, Award, TrendingUp, BarChart2, Activity } from "lucide-react";
import { motion } from "framer-motion";
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import { donorService, type DonorAnalytics } from "@/services/donorService";
import { useAuth } from "@/contexts/AuthContext";

// ── Design tokens ─────────────────────────────────────────────────────────────
const PRIMARY   = "hsl(4,82%,56%)";
const PRIMARY_L = "hsl(4,82%,90%)";
const EMERALD   = "#10B981";
const AMBER     = "#F59E0B";
const MUTED_BG  = "hsl(210,15%,94%)";

function CustomTooltip({ active, payload, label }: {
  active?: boolean; payload?: Array<{ value: number; name: string; color: string }>; label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-background border border-border rounded-xl shadow-lg px-4 py-3 text-sm min-w-[130px]">
      <p className="font-semibold text-foreground mb-1.5">{label}</p>
      {payload.map(p => (
        <div key={p.name} className="flex items-center justify-between gap-4">
          <span className="text-muted-foreground capitalize">{p.name}</span>
          <span className="font-bold" style={{ color: p.color }}>{p.value}</span>
        </div>
      ))}
    </div>
  );
}

const fadeUp  = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.45 } } };
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.1 } } };

function donorRank(count: number) {
  if (count >= 25) return { label: "Platinum", emoji: "🏆", color: "text-purple-600" };
  if (count >= 10) return { label: "Gold",     emoji: "🥇", color: "text-amber-600"  };
  if (count >= 5)  return { label: "Silver",   emoji: "🥈", color: "text-slate-500"  };
  return               { label: "Active",   emoji: "💚", color: "text-emerald-600" };
}

// ── Skeleton loader ────────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 bg-muted animate-pulse rounded-xl" />
          <div className="flex-1 space-y-2">
            <div className="h-3 bg-muted animate-pulse rounded w-24" />
            <div className="h-6 bg-muted animate-pulse rounded w-16" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─────────────────────────────────────────────────────────────────────────────

export default function DonationAnalytics() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<DonorAnalytics | null>(null);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    donorService.getAnalytics()
      .then(setAnalytics)
      .catch(() => {/* show empty state */})
      .finally(() => setLoading(false));
  }, []);

  // Derived values
  const totalDonations = analytics?.totalDonations ?? 0;
  const livesSaved     = analytics?.livesSaved ?? totalDonations * 3;
  const userBloodGroup = analytics?.bloodGroup ?? user?.bloodGroup ?? "—";
  const rank           = donorRank(totalDonations);

  // Bar chart data from API monthlyDonations
  const barData = (analytics?.monthlyDonations ?? []).map(m => ({
    label: m.month,
    donations: m.donations,
    lives: m.livesSaved,
  }));

  // Cumulative line chart — build from monthly data
  let cumulative = 0;
  const lineData = (analytics?.monthlyDonations ?? []).map(m => {
    cumulative += m.livesSaved;
    return { label: m.month, lives: cumulative, donations: m.donations };
  });

  // Blood group demand — we don't have per-group demand from the donor analytics endpoint,
  // so we show a simple indicator for the user's own blood group
  const currentYear = new Date().getFullYear();
  const donationsThisYear = (analytics?.monthlyDonations ?? [])
    .filter(m => m.month.includes(String(currentYear).slice(2)))
    .reduce((s, m) => s + m.donations, 0);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <SkeletonCard key={i} />)}
        </div>
        <div className="grid lg:grid-cols-2 gap-6">
          <Card><CardContent className="p-6"><div className="h-52 bg-muted animate-pulse rounded" /></CardContent></Card>
          <Card><CardContent className="p-6"><div className="h-52 bg-muted animate-pulse rounded" /></CardContent></Card>
        </div>
      </div>
    );
  }

  return (
    <motion.section
      variants={stagger} initial="hidden" whileInView="show"
      viewport={{ once: true, amount: 0.1 }} className="space-y-6"
    >
      {/* Section heading */}
      <motion.div variants={fadeUp} className="flex items-center gap-3">
        <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
          <BarChart2 className="h-4 w-4 text-primary" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-foreground">Donation Insights</h2>
          <p className="text-sm text-muted-foreground">Your contribution analytics over time</p>
        </div>
      </motion.div>

      {/* ── Row 1: Summary stats ──────────────────────────────────────── */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Droplets, label: "Total Donations",  value: totalDonations,          sub: `${donationsThisYear} this year`,             color: "text-primary",      bg: "bg-primary/10" },
          { icon: Heart,    label: "Lives Saved",       value: livesSaved,              sub: "≈3 per donation",                             color: "text-rose-500",     bg: "bg-rose-50"    },
          { icon: Award,    label: "Donor Rank",        value: `${rank.emoji} ${rank.label}`, sub: totalDonations < 25 ? `${25 - totalDonations} to Platinum` : "Top tier!", color: rank.color, bg: "bg-amber-50" },
          { icon: TrendingUp, label: "Achievement Pts", value: analytics?.achievementPoints ?? 0, sub: `${analytics?.certificateCount ?? 0} certificate(s)`, color: "text-emerald-600", bg: "bg-emerald-50" },
        ].map(({ icon: Icon, label, value, sub, color, bg }) => (
          <motion.div key={label} variants={fadeUp}>
            <Card className="hover:shadow-md transition-shadow duration-200">
              <CardContent className="p-5 flex items-center gap-4">
                <div className={`w-11 h-11 ${bg} rounded-xl flex items-center justify-center shrink-0`}>
                  <Icon className={`h-5 w-5 ${color}`} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground font-medium">{label}</p>
                  <p className={`text-xl font-black ${color} truncate`}>{value}</p>
                  <p className="text-[10px] text-muted-foreground">{sub}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* ── Row 2: Bar chart + Line chart ────────────────────────────── */}
      <div className="grid lg:grid-cols-2 gap-6">

        {/* Monthly Donations Bar Chart */}
        <motion.div variants={fadeUp}>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <BarChart2 className="h-4 w-4 text-primary" />Monthly Donations
              </CardTitle>
              <CardDescription>Donations per month from your history</CardDescription>
            </CardHeader>
            <CardContent>
              {barData.length === 0 ? (
                <div className="h-52 flex items-center justify-center text-muted-foreground text-sm">
                  No donation data yet
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={210}>
                  <BarChart data={barData} barSize={14} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={MUTED_BG} vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 10, fill: "hsl(210,10%,50%)" }} tickLine={false} axisLine={false} interval={1} />
                    <YAxis tick={{ fontSize: 10, fill: "hsl(210,10%,50%)" }} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: "hsl(210,15%,96%)" }} />
                    <Bar dataKey="donations" name="donations" radius={[4,4,0,0]}>
                      {barData.map((entry, i) => (
                        <Cell key={i} fill={entry.donations > 0 ? PRIMARY : PRIMARY_L} fillOpacity={entry.donations > 0 ? 1 : 0.35} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Lives Saved Cumulative Line Chart */}
        <motion.div variants={fadeUp}>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Activity className="h-4 w-4 text-primary" />Lives Impact Trend
              </CardTitle>
              <CardDescription>Cumulative lives saved since first donation</CardDescription>
            </CardHeader>
            <CardContent>
              {lineData.length === 0 ? (
                <div className="h-52 flex items-center justify-center text-muted-foreground text-sm">
                  No donation data yet
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={210}>
                  <LineChart data={lineData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={MUTED_BG} vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 10, fill: "hsl(210,10%,50%)" }} tickLine={false} axisLine={false} interval={1} />
                    <YAxis tick={{ fontSize: 10, fill: "hsl(210,10%,50%)" }} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Line type="monotone" dataKey="lives" name="lives saved" stroke={EMERALD} strokeWidth={2.5}
                      dot={{ r: 3, fill: EMERALD, strokeWidth: 0 }} activeDot={{ r: 5 }} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* ── Row 3: Blood Group highlight ─────────────────────────────── */}
      <motion.div variants={fadeUp}>
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-start justify-between gap-4">
              <div>
                <CardTitle className="text-base flex items-center gap-2">
                  <Droplets className="h-4 w-4 text-primary" />Your Blood Group
                </CardTitle>
                <CardDescription>
                  Your registered blood type — used for matching you to requests
                </CardDescription>
              </div>
              {userBloodGroup !== "—" && (
                <Badge className="bg-primary/10 text-primary border-primary/20 shrink-0">
                  {userBloodGroup} · Registered
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {userBloodGroup === "—" ? (
              <p className="text-sm text-muted-foreground py-4">
                Update your profile to set your blood group and start receiving matching requests.
              </p>
            ) : (
              <div className="flex items-center gap-4 py-2">
                <div className="w-16 h-16 rounded-full bg-primary/10 border-2 border-primary flex items-center justify-center">
                  <span className="text-2xl font-black text-primary">{userBloodGroup}</span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">Blood Group: {userBloodGroup}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    You will receive requests matching this blood type from verified hospitals.
                  </p>
                  <p className="text-xs text-emerald-600 mt-1 font-medium">
                    {totalDonations} donation{totalDonations !== 1 ? "s" : ""} · {livesSaved} lives saved
                  </p>
                </div>
              </div>
            )}

            {/* Monthly summary bar if we have data */}
            {barData.length > 0 && (
              <div className="mt-4 pt-4 border-t">
                <p className="text-xs text-muted-foreground mb-3 font-medium uppercase tracking-wide">Monthly breakdown</p>
                <ResponsiveContainer width="100%" height={120}>
                  <BarChart data={barData} barSize={16} margin={{ top: 2, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={MUTED_BG} vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 9, fill: "hsl(210,10%,50%)" }} tickLine={false} axisLine={false} interval={1} />
                    <YAxis tick={{ fontSize: 9, fill: "hsl(210,10%,50%)" }} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: "hsl(210,15%,96%)" }} />
                    <Bar dataKey="lives" name="lives saved" radius={[3,3,0,0]}>
                      {barData.map((_, i) => <Cell key={i} fill={AMBER} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </motion.section>
  );
}
