import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Heart,
  ArrowRight,
  Activity,
  Users,
  Shield,
  CheckCircle,
  Star,
  FileCheck,
  Award,
  BarChart3,
  Zap,
  Building2,
  UserCheck,
  HeartHandshake,
  ClipboardList,
  ChevronRight,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useRef, useState } from "react";

// ── Animation Variants ────────────────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: "easeOut" },
  },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

// ── Animated Counter ──────────────────────────────────────────────────────────
function AnimatedCounter({
  target,
  suffix = "",
}: {
  target: number;
  suffix?: string;
}) {
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !started) setStarted(true);
      },
      { threshold: 0.5 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [started]);

  useEffect(() => {
    if (!started) return;
    let start = 0;
    const duration = 1600;

    const step = (ts: number) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      setCount(Math.floor(p * target));
      if (p < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  }, [started, target]);

  return (
    <span ref={ref}>
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

// ── Landing Page ──────────────────────────────────────────────────────────────
const Landing = () => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
useEffect(() => {
  if (isAuthenticated && user) {
    navigate("/redirect", { replace: true });
  }
}, [isAuthenticated, user, navigate]);

  const features = [
    {
      icon: FileCheck,
      title: "Donor Verification",
      description:
        "Hospitals review uploaded documents and verify donor eligibility before any blood collection, ensuring safer and more reliable coordination.",
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      icon: HeartHandshake,
      title: "Smart Donor Matching",
      description:
        "Blood requests are matched with verified and available donors based on blood group, location, and urgency.",
      color: "text-orange-600",
      bg: "bg-orange-50",
    },
    {
      icon: Activity,
      title: "Live Blood Availability",
      description:
        "Track shortage groups, monitor units across the network, and identify priority blood types in one clear view.",
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      icon: Zap,
      title: "Emergency Coordination",
      description:
        "Urgent requests are highlighted clearly so hospitals can act faster and connect with the nearest possible support.",
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      icon: Award,
      title: "Donation Certificates",
      description:
        "Donors can access certificates, view donation history, and track recognition milestones from their own portal.",
      color: "text-rose-600",
      bg: "bg-rose-50",
    },
    {
      icon: BarChart3,
      title: "Analytics & Reporting",
      description:
        "Both donors and hospitals get clean dashboards with useful insights around requests, activity, and outcomes.",
      color: "text-red-600",
      bg: "bg-red-50",
    },
  ];

  const steps = [
    {
      icon: Users,
      title: "Donor Registers",
      description:
        "Donors create a profile, upload verification documents, and submit their details for review.",
    },
    {
      icon: UserCheck,
      title: "Hospital Verifies",
      description:
        "Hospitals review the submitted information and verify eligible donors for active coordination.",
    },
    {
      icon: ClipboardList,
      title: "Request Created",
      description:
        "A hospital raises a blood request with the required blood group, urgency, and location details.",
    },
    {
      icon: CheckCircle,
      title: "Matched & Fulfilled",
      description:
        "The system surfaces available support so the request can move quickly toward fulfilment.",
    },
  ];

  const stats = [
    { icon: Users, value: 3200, suffix: "+", label: "Registered Donors" },
    { icon: Activity, value: 142, suffix: "", label: "Active Requests" },
    { icon: Shield, value: 2800, suffix: "+", label: "Verified Donors" },
    { icon: CheckCircle, value: 9400, suffix: "+", label: "Fulfilled Requests" },
  ];

  const testimonials = [
    {
      quote:
        "Blood Sync Pro helped us respond to a mass casualty event in under 20 minutes. The request workflow and matching were extraordinary.",
      name: "Dr. Priya Menon",
      role: "Head of Emergency, City Medical Center",
      initials: "PM",
    },
    {
      quote:
        "As a regular donor, I love how I get notified only when my blood type is urgently needed. Clear, structured, and easy to use.",
      name: "Arjun Sharma",
      role: "Registered Blood Donor · O−",
      initials: "AS",
    },
    {
      quote:
        "We reduced fulfilment time significantly after switching to Blood Sync Pro. The donor verification and request pipeline is seamless.",
      name: "Meera Krishnan",
      role: "Blood Bank Manager, Apollo Network",
      initials: "MK",
    },
  ];

  return (
    <div
      className="min-h-screen overflow-x-hidden bg-background"
      style={{
        background:
          "radial-gradient(circle at top right, rgba(249,115,22,0.08), transparent 26%), radial-gradient(circle at top left, rgba(239,68,68,0.06), transparent 28%), hsl(var(--background))",
      }}
    >
      {/* ═══════════════════════════════════════════════════════════════════
          1. HERO
      ═══════════════════════════════════════════════════════════════════ */}
      <section className="relative min-h-[88vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-primary/[0.05]" />

        <div
          className="absolute inset-0 opacity-[0.022]"
          style={{
            backgroundImage:
              "radial-gradient(hsl(18,90%,54%) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />

        <div
          className="absolute -top-40 -right-40 w-[560px] h-[560px] rounded-full pointer-events-none"
          style={{
            background:
              "radial-gradient(circle, rgba(249,115,22,0.12) 0%, rgba(239,68,68,0.08) 28%, transparent 70%)",
          }}
        />

        <div
          className="absolute -bottom-40 -left-32 w-[360px] h-[360px] rounded-full pointer-events-none"
          style={{
            background:
              "radial-gradient(circle, rgba(239,68,68,0.08) 0%, transparent 70%)",
          }}
        />

        <div className="container mx-auto px-4 relative z-10 py-20 lg:py-28">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* ── Left: Copy ── */}
            <motion.div initial="hidden" animate="visible" variants={stagger}>
              <motion.div variants={fadeUp} className="mb-5">
                <Badge className="bg-primary/10 text-primary border-primary/20 gap-1.5 px-3 py-1.5 text-xs font-medium">
                  <Heart className="h-3 w-3" fill="currentColor" />
                  Verified Blood Coordination Platform
                </Badge>
              </motion.div>

              <motion.h1
                variants={fadeUp}
                className="text-5xl lg:text-[4.25rem] font-black leading-[1.06] tracking-tight text-foreground mb-5"
              >
                Coordinated Care.
                <span className="text-primary block">Cleaner Response.</span>
              </motion.h1>

              <motion.p
                variants={fadeUp}
                className="text-lg text-muted-foreground mb-7 leading-relaxed max-w-xl"
              >
                Blood Sync Pro brings donors and hospitals onto one structured
                platform for registration, verification, request handling,
                certificates, notifications, and better day-to-day blood
                coordination.
              </motion.p>

              <motion.div variants={fadeUp} className="flex flex-wrap gap-2 mb-8">
                {[
                  "Donor Verification",
                  "Hospital Portal",
                  "Request Tracking",
                  "Certificates & Achievements",
                ].map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground bg-background/80 backdrop-blur border border-border rounded-full px-3 py-1.5 shadow-sm"
                  >
                    <CheckCircle className="h-3 w-3 text-primary" />
                    {item}
                  </span>
                ))}
              </motion.div>

              <motion.div
                variants={fadeUp}
                className="rounded-2xl border border-primary/15 bg-gradient-to-r from-primary/[0.05] via-orange-500/[0.05] to-transparent p-4 sm:p-5 max-w-xl"
              >
                <div className="flex flex-wrap items-center gap-5 text-xs sm:text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <Shield className="h-3.5 w-3.5 text-primary" />
                    Structured verification flow
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-primary" />
                    3,200+ Active Donors
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle className="h-3.5 w-3.5 text-primary" />
                    127 Partner Hospitals
                  </span>
                </div>
              </motion.div>
            </motion.div>

            {/* ── Right: Visual card ── */}
            <motion.div
              initial={{ opacity: 0, x: 32 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.75, ease: "easeOut", delay: 0.25 }}
              className="relative hidden lg:block"
            >
              <div className="bg-card border border-border rounded-2xl p-6 shadow-xl">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                    <span className="text-sm font-semibold text-foreground">
                      Live Blood Inventory
                    </span>
                  </div>
                  <Badge
                    variant="outline"
                    className="text-xs text-emerald-600 border-emerald-200 bg-emerald-50"
                  >
                    Live
                  </Badge>
                </div>

                <div className="grid grid-cols-4 gap-3 mb-5">
                  {[
                    { type: "A+", units: 42, pct: 70, color: "#E53935" },
                    { type: "B+", units: 28, pct: 45, color: "#3B82F6" },
                    { type: "O+", units: 61, pct: 90, color: "#10B981" },
                    { type: "AB−", units: 8, pct: 13, color: "#F59E0B" },
                  ].map(({ type, units, pct, color }) => (
                    <div key={type} className="text-center">
                      <div className="relative w-full aspect-square mb-1">
                        <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                          <circle
                            cx="18"
                            cy="18"
                            r="15.9"
                            fill="none"
                            stroke="hsl(210,15%,92%)"
                            strokeWidth="3"
                          />
                          <circle
                            cx="18"
                            cy="18"
                            r="15.9"
                            fill="none"
                            stroke={color}
                            strokeWidth="3"
                            strokeDasharray={`${pct} 100`}
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span
                            className="text-[10px] font-bold"
                            style={{ color }}
                          >
                            {type}
                          </span>
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground">{units}u</div>
                    </div>
                  ))}
                </div>

                <div className="space-y-2 pt-2 border-t border-border">
                  {[
                    {
                      id: "REQ-041",
                      bg: "O−",
                      status: "pending",
                      color: "text-red-600 bg-red-50 border-red-200",
                    },
                    {
                      id: "REQ-042",
                      bg: "A+",
                      status: "matched",
                      color: "text-blue-600 bg-blue-50 border-blue-200",
                    },
                    {
                      id: "REQ-043",
                      bg: "B+",
                      status: "fulfilled",
                      color: "text-emerald-600 bg-emerald-50 border-emerald-200",
                    },
                  ].map((r) => (
                    <div key={r.id} className="flex items-center justify-between py-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-primary">
                          {r.bg}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {r.id}
                        </span>
                      </div>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${r.color}`}
                      >
                        {r.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9, duration: 0.5 }}
                className="absolute -bottom-6 -left-8 bg-card border border-border rounded-xl p-4 shadow-lg w-60"
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                    <Zap className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-foreground mb-0.5">
                      Donor Matched
                    </p>
                    <p className="text-[11px] text-muted-foreground leading-snug">
                      O− donor verified · Emergency request fulfilled
                    </p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: -16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.1, duration: 0.5 }}
                className="absolute -top-5 -right-5 bg-card border border-border rounded-xl px-4 py-3 shadow-lg"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 bg-orange-50 rounded-lg flex items-center justify-center">
                    <Award className="h-4 w-4 text-orange-500" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-foreground">
                      Certificate Issued
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      Arjun M. · Donation #12
                    </p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          2. ROLE ENTRY SECTION
      ═══════════════════════════════════════════════════════════════════ */}
      <section className="py-20 bg-muted/25 border-y border-border">
        <div className="container mx-auto px-4">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={stagger}
            className="text-center mb-10"
          >
            <motion.div variants={fadeUp}>
              <Badge className="bg-primary/10 text-primary border-primary/20 mb-3">
                Choose Your Role
              </Badge>
            </motion.div>
            <motion.h2
              variants={fadeUp}
              className="text-3xl lg:text-4xl font-black text-foreground mb-3 tracking-tight"
            >
              Two Portals, One Platform
            </motion.h2>
            <motion.p
              variants={fadeUp}
              className="text-muted-foreground max-w-xl mx-auto"
            >
              Blood Sync Pro is built for two user types. Select the portal
              that fits your role.
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={stagger}
            className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto"
          >
            <motion.div variants={fadeUp}>
              <Card className="h-full border-border/80 hover:border-primary/40 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                <CardContent className="p-8">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-5 group-hover:bg-primary/15 transition-colors">
                    <Heart className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-2">
                    Donor Portal
                  </h3>
                  <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
                    Register as a verified donor, manage your profile, and track
                    every donation you've made.
                  </p>
                  <ul className="space-y-2 mb-7">
                    {[
                      "Register and upload verification documents",
                      "Track full donation history",
                      "Earn achievements and badges",
                      "Download donation certificates",
                      "Receive alerts for matching requests",
                    ].map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-sm text-muted-foreground"
                      >
                        <CheckCircle className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <Button
                    className="w-full gap-2 group-hover:shadow-md transition-shadow"
                    asChild
                  >
                    <Link to="/donor/donate">
                      Continue as Donor
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div variants={fadeUp}>
              <Card className="h-full border-border/80 hover:border-primary/40 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group bg-foreground/[0.015]">
                <CardContent className="p-8">
                  <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center mb-5 group-hover:bg-orange-100 transition-colors">
                    <Building2 className="h-6 w-6 text-orange-600" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-2">
                    Hospital Portal
                  </h3>
                  <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
                    Manage blood requests, verify donors, monitor inventory, and
                    respond to emergencies in one structured workflow.
                  </p>
                  <ul className="space-y-2 mb-7">
                    {[
                      "Create and manage blood requests",
                      "Verify donor documents and eligibility",
                      "Monitor live blood availability",
                      "Respond to urgent alerts and shortages",
                      "Access analytics and fulfilment reports",
                    ].map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-sm text-muted-foreground"
                      >
                        <CheckCircle className="h-4 w-4 text-orange-500 shrink-0 mt-0.5" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <Button
                    variant="outline"
                    className="w-full gap-2 hover:bg-orange-50 hover:border-orange-300 hover:text-orange-700 transition-colors"
                    asChild
                  >
                    <Link to="/hospital/dashboard">
                      Continue as Hospital
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          3. FEATURES
      ═══════════════════════════════════════════════════════════════════ */}
      <section className="py-20" id="features">
        <div className="container mx-auto px-4">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={stagger}
            className="text-center mb-14"
          >
            <motion.div variants={fadeUp}>
              <Badge className="bg-primary/10 text-primary border-primary/20 mb-3">
                Platform Features
              </Badge>
            </motion.div>
            <motion.h2
              variants={fadeUp}
              className="text-3xl lg:text-4xl font-black text-foreground mb-3 tracking-tight"
            >
              Built for Real Healthcare Workflows
            </motion.h2>
            <motion.p
              variants={fadeUp}
              className="text-muted-foreground max-w-2xl mx-auto"
            >
              Every feature is designed around the actual needs of donors and
              hospital coordinators.
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.08 }}
            variants={stagger}
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {features.map((f, i) => (
              <motion.div key={i} variants={fadeUp}>
                <Card className="h-full hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 border-border/70 group">
                  <CardContent className="p-6">
                    <div
                      className={`w-11 h-11 ${f.bg} rounded-xl flex items-center justify-center mb-4 group-hover:scale-105 transition-transform`}
                    >
                      <f.icon className={`h-5 w-5 ${f.color}`} />
                    </div>
                    <h3 className="text-base font-bold text-foreground mb-2">
                      {f.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {f.description}
                    </p>
                    <div className="mt-4 flex items-center text-xs font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                      Learn more <ChevronRight className="ml-0.5 h-3.5 w-3.5" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          4. HOW IT WORKS
      ═══════════════════════════════════════════════════════════════════ */}
      <section className="py-20 bg-muted/20 border-y border-border" id="how-it-works">
        <div className="container mx-auto px-4">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={stagger}
            className="text-center mb-14"
          >
            <motion.div variants={fadeUp}>
              <Badge className="bg-primary/10 text-primary border-primary/20 mb-3">
                The Process
              </Badge>
            </motion.div>
            <motion.h2
              variants={fadeUp}
              className="text-3xl lg:text-4xl font-black text-foreground mb-3 tracking-tight"
            >
              How It Works
            </motion.h2>
            <motion.p
              variants={fadeUp}
              className="text-muted-foreground max-w-xl mx-auto"
            >
              A structured four-step cycle from registration to fulfilment.
            </motion.p>
          </motion.div>

          <div className="relative max-w-4xl mx-auto">
            <div className="hidden lg:block absolute top-10 left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-primary/10 via-primary/40 to-orange-400/20" />

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
              variants={stagger}
              className="grid grid-cols-2 lg:grid-cols-4 gap-8"
            >
              {steps.map((step, i) => (
                <motion.div key={i} variants={fadeUp} className="text-center">
                  <div className="relative mx-auto w-20 h-20 mb-5">
                    <div className="w-20 h-20 bg-background border-2 border-primary/20 rounded-full flex items-center justify-center relative z-10 shadow-sm">
                      <step.icon className="h-8 w-8 text-primary" />
                    </div>
                    <div className="absolute -top-1.5 -right-1.5 w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-black z-20">
                      {i + 1}
                    </div>
                  </div>
                  <h3 className="text-sm font-bold text-foreground mb-1.5">
                    {step.title}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {step.description}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          5. IMPACT STATS
      ═══════════════════════════════════════════════════════════════════ */}
      <section
        className="py-20 relative overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, hsl(4,82%,56%) 0%, hsl(18,90%,54%) 100%)",
        }}
      >
        <div
          className="absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage: "radial-gradient(white 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        />
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={stagger}
          >
            <motion.div variants={fadeUp} className="text-center mb-12">
              <Badge className="bg-white/20 text-white border-white/25 mb-3">
                Platform Impact
              </Badge>
              <h2 className="text-3xl lg:text-4xl font-black text-white mb-3">
                Numbers That Matter
              </h2>
              <p className="text-white/75 max-w-xl mx-auto">
                Real usage data across our network of hospitals, blood banks,
                and registered donors.
              </p>
            </motion.div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {stats.map((s, i) => (
                <motion.div key={i} variants={fadeUp} className="text-center">
                  <div className="w-14 h-14 bg-white/15 rounded-2xl flex items-center justify-center mx-auto mb-3">
                    <s.icon className="h-7 w-7 text-white" />
                  </div>
                  <div className="text-4xl font-black text-white mb-1">
                    <AnimatedCounter target={s.value} suffix={s.suffix} />
                  </div>
                  <div className="text-white/70 text-sm">{s.label}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          6. TESTIMONIALS
      ═══════════════════════════════════════════════════════════════════ */}
      <section className="py-20" id="testimonials">
        <div className="container mx-auto px-4">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={stagger}
            className="text-center mb-12"
          >
            <motion.div variants={fadeUp}>
              <Badge className="bg-primary/10 text-primary border-primary/20 mb-3">
                Testimonials
              </Badge>
            </motion.div>
            <motion.h2
              variants={fadeUp}
              className="text-3xl lg:text-4xl font-black text-foreground mb-3 tracking-tight"
            >
              Trusted by Healthcare Teams
            </motion.h2>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            variants={stagger}
            className="grid lg:grid-cols-3 gap-5 max-w-5xl mx-auto"
          >
            {testimonials.map((t, i) => (
              <motion.div key={i} variants={fadeUp}>
                <Card className="h-full hover:shadow-md transition-all duration-300 border-border/70">
                  <CardContent className="p-6">
                    <div className="flex mb-4">
                      {Array(5)
                        .fill(0)
                        .map((_, j) => (
                          <Star
                            key={j}
                            className="h-3.5 w-3.5 text-amber-400 fill-amber-400"
                          />
                        ))}
                    </div>
                    <blockquote className="text-sm text-foreground leading-relaxed mb-5 italic">
                      "{t.quote}"
                    </blockquote>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold text-xs shrink-0">
                        {t.initials}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-foreground">
                          {t.name}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {t.role}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

          

      {/* ═══════════════════════════════════════════════════════════════════
          7. FOOTER
      ═══════════════════════════════════════════════════════════════════ */}
      <footer className="border-t border-border bg-foreground/[0.02] py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div className="md:col-span-2">
              <Link
                to="/"
                className="flex items-center gap-2 text-primary font-bold text-lg mb-3"
              >
                <Heart className="h-6 w-6" fill="currentColor" />
                Blood Sync Pro
              </Link>
              <p className="text-muted-foreground text-sm leading-relaxed max-w-xs">
                A structured platform connecting verified blood donors with
                hospitals for faster, more organised blood coordination.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-foreground mb-3 text-sm">
                Portal
              </h4>
              <ul className="space-y-2">
                {[
                  { label: "Sign Up", to: "/signup" },
                  { label: "Login", to: "/login" },
                  { label: "Donor Portal", to: "/donor/donate" },
                  { label: "Hospital Portal", to: "/hospital/dashboard" },
                ].map(({ label, to }) => (
                  <li key={label}>
                    <Link
                      to={to}
                      className="text-sm text-muted-foreground hover:text-primary transition-colors"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-foreground mb-3 text-sm">
                Features
              </h4>
              <ul className="space-y-2">
                {[
                  "Donor Verification",
                  "Blood Request Handling",
                  "Live Inventory Tracking",
                  "Emergency Coordination",
                  "Donation Certificates",
                  "Analytics &amp; Reporting",
                ].map((item) => (
                  <li key={item}>
                    <span
                      className="text-sm text-muted-foreground"
                      dangerouslySetInnerHTML={{ __html: item }}
                    />
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              © 2026 Blood Sync Pro. Built to save lives.
            </p>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Shield className="h-3.5 w-3.5 text-primary" />
              HIPAA Compliant
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;