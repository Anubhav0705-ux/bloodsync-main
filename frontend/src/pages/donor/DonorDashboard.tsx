import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Calendar as CalendarUI } from "@/components/ui/calendar";
import {
  Heart,
  Calendar,
  MapPin,
  CheckCircle,
  Clock,
  Droplets,
  Award,
  User,
  Phone,
  Mail,
  Shield,
  ChevronRight,
  AlertCircle,
  Activity,
  CalendarCheck,
  Sparkles,
  CalendarX,
  RotateCcw,
  Info,
} from "lucide-react";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import StatCard from "@/components/cards/StatCard";
import DonationAnalytics from "@/components/DonationAnalytics";
import EmergencyRequests from "@/components/EmergencyRequests";
import NearbyCamps from "@/components/NearbyCamps";

import { useAuth } from "@/contexts/AuthContext";
import {
  donorService,
  type DonorDashboard as DonorDashboardData,
  type Donation,
  type BloodRequestItem,
} from "@/services/donorService";
import {
  useDonorState,
  fmtDate,
  fmtDateShort,
} from "@/hooks/useDonorState";

type BloodGroup = "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-";

// ── Status badges ──────────────────────────────────────────────────────────────

function EligibilityBadge({ eligible, days }: { eligible: boolean; days: number }) {
  if (eligible) {
    return (
      <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 gap-1 text-xs">
        <CheckCircle className="h-3 w-3" />
        Eligible to Donate
      </Badge>
    );
  }

  return (
    <Badge className="bg-amber-100 text-amber-700 border-amber-200 gap-1 text-xs">
      <Clock className="h-3 w-3" />
      Eligible in {days} day{days !== 1 ? "s" : ""}
    </Badge>
  );
}

function VerifiedBadge() {
  return (
    <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 gap-1 text-xs">
      <CheckCircle className="h-3 w-3" />
      Verified
    </Badge>
  );
}

// ── Schedule Modal ─────────────────────────────────────────────────────────────

interface ScheduleModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (d: Date) => void;
  earliestDate: Date;
  initialDate?: Date | null;
}

function ScheduleModal({
  open,
  onClose,
  onConfirm,
  earliestDate,
  initialDate,
}: ScheduleModalProps) {
  const [selected, setSelected] = useState<Date | undefined>(initialDate ?? undefined);
  const [isConfirming, setIsConfirming] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    if (open) {
      setSelected(initialDate ?? undefined);
      setConfirmed(false);
    }
  }, [open, initialDate]);

  const handleConfirm = async () => {
    if (!selected) return;
    setIsConfirming(true);
    await new Promise((r) => setTimeout(r, 650));
    setIsConfirming(false);
    setConfirmed(true);
    setTimeout(() => {
      onConfirm(selected);
      onClose();
    }, 1400);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarCheck className="h-5 w-5 text-primary" />
            {initialDate ? "Reschedule Donation" : "Schedule Donation"}
          </DialogTitle>
          <DialogDescription>
            Earliest available:{" "}
            <span className="font-medium text-foreground">
              {earliestDate.toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </span>
          </DialogDescription>
        </DialogHeader>

        <AnimatePresence mode="wait">
          {!confirmed ? (
            <motion.div
              key="picker"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-4"
            >
              <div className="flex justify-center">
                <CalendarUI
                  mode="single"
                  selected={selected}
                  onSelect={setSelected}
                  disabled={(date) => {
                    const d = new Date(date);
                    d.setHours(0, 0, 0, 0);
                    return d < earliestDate;
                  }}
                  fromDate={earliestDate}
                  className="rounded-xl border border-border shadow-sm"
                />
              </div>

              <AnimatePresence>
                {selected && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex items-center gap-3 p-3 rounded-xl bg-primary/5 border border-primary/15"
                  >
                    <Calendar className="h-4 w-4 text-primary shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground">Selected date</p>
                      <p className="text-sm font-semibold text-foreground">{fmtDate(selected)}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={onClose}>
                  Cancel
                </Button>
                <Button
                  className="flex-1 gap-2"
                  disabled={!selected || isConfirming}
                  onClick={handleConfirm}
                >
                  {isConfirming ? (
                    <>
                      <span className="h-4 w-4 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" />
                      Booking…
                    </>
                  ) : (
                    <>
                      <CalendarCheck className="h-4 w-4" />
                      Confirm
                    </>
                  )}
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="py-6 text-center space-y-4"
            >
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
                <Sparkles className="h-8 w-8 text-emerald-600" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-foreground">Donation Scheduled!</h3>
                <p className="text-sm text-muted-foreground mt-0.5">{selected && fmtDate(selected)}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

const DonorDashboard = () => {
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();

  // ── API state ─────────────────────────────────────────────────────────────
  const [dashData, setDashData] = useState<DonorDashboardData | null>(null);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [apiLoading, setApiLoading] = useState(true);
  const [matchedRequests, setMatchedRequests] = useState<BloodRequestItem[]>([]);

  const [availability, setAvailability] = useState(true);
  const [showHistory, setShowHistory] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [isRescheduling, setIsRescheduling] = useState(false);

  // Fetch dashboard + donation history from backend
  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      const [dashRes, donationsRes, requestsRes] = await Promise.allSettled([
        donorService.getDashboard(),
        donorService.getDonations(),
        donorService.getRequests(),
      ]);

      if (cancelled) return;

      if (dashRes.status === "fulfilled") {
        const dash = dashRes.value;
        setDashData(dash);

        if (dash?.profile?.availabilityStatus) {
          setAvailability(dash.profile.availabilityStatus === "available");
        }
      } else {
        console.error("Dashboard API failed:", dashRes.reason);
      }

      if (donationsRes.status === "fulfilled") {
        setDonations(donationsRes.value);
      } else {
        console.error("Donations API failed:", donationsRes.reason);
      }

      if (requestsRes.status === "fulfilled") {
        setMatchedRequests(requestsRes.value);
      } else {
        console.error("Requests API failed:", requestsRes.reason);
      }

      if (
        dashRes.status === "rejected" ||
        donationsRes.status === "rejected" ||
        requestsRes.status === "rejected"
      ) {
        toast({
          title: "Some donor data failed to load",
          description: "Parts of the dashboard are using fallback data.",
          variant: "destructive",
        });
      }

      setApiLoading(false);
    };

    setApiLoading(true);
    loadData();

    const interval = setInterval(() => {
      loadData();
    }, 15000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [toast]);

  // ── Donor state via hook (uses lastDonationDate from API or profile) ──────
  const lastDonationDateStr = dashData?.profile?.lastDonationDate ?? null;
  const ds = useDonorState(lastDonationDateStr ?? null);
  const { eligibility, scheduledDate, bookedCamp, hasActiveBooking, bookingType } = ds;

  // Earliest date for the calendar
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const earliestScheduleDate = eligibility.nextEligibleDate
    ? eligibility.nextEligibleDate < today
      ? today
      : eligibility.nextEligibleDate
    : today;

  // Display values — prefer API data, fall back to auth context
  const displayName = dashData?.user?.name ?? user?.name ?? "";
  const bloodGroup = (dashData?.profile?.bloodGroup ?? user?.bloodGroup ?? null) as BloodGroup | null;
  const phone = dashData?.user?.phone ?? user?.phone ?? "";
  const email = dashData?.user?.email ?? user?.email ?? "";
  const location = dashData?.user?.city ?? user?.city ?? "";
  const verStatus = dashData?.verificationStatus ?? user?.verificationStatus ?? "pending";
  const donationCount = dashData?.totalDonations ?? user?.totalDonations ?? 0;
  const livesSaved = donationCount * 3;

  const nextEligibleDisplay = eligibility.isEligible
    ? "Now"
    : eligibility.nextEligibleDate
    ? fmtDateShort(eligibility.nextEligibleDate)
    : "Now";

  const stats = [
    {
      title: "Total Donations",
      value: String(donationCount),
      icon: Droplets,
      change: "+4 in 2024",
      trend: "up" as const,
      iconColor: "text-primary",
    },
    {
      title: "Lives Saved",
      value: String(livesSaved),
      icon: Heart,
      change: "~3 per donation",
      trend: "up" as const,
      iconColor: "text-primary",
    },
    {
      title: "Donor Rank",
      value: donationCount >= 10 ? "Gold 🥇" : donationCount >= 5 ? "Silver 🥈" : "Active",
      icon: Award,
      iconColor: "text-amber-500",
    },
    {
      title: "Next Eligible",
      value: nextEligibleDisplay,
      icon: Calendar,
      iconColor: eligibility.isEligible ? "text-success" : "text-amber-500",
    },
  ];

  const handleToggleAvailability = async () => {
    const newStatus = !availability;
    setAvailability(newStatus);

    toast({
      title: newStatus ? "Status: Available" : "Status: Unavailable",
      description: newStatus
        ? "You're now visible to hospitals."
        : "You won't receive new donation requests.",
    });

    try {
      const { donorService: ds2 } = await import("@/services/donorService");
      await ds2.updateProfile({
        availabilityStatus: newStatus ? "available" : "unavailable",
      });
      await refreshUser();
    } catch {
      setAvailability(!newStatus);
      toast({
        title: "Update failed",
        description: "Could not save your availability.",
        variant: "destructive",
      });
    }
  };

  const handleRespondToRequest = async (
    requestId: string,
    status: "accepted" | "declined"
  ) => {
    try {
      await donorService.respondToRequest(requestId, status);

      setMatchedRequests((prev) => prev.filter((req) => req._id !== requestId));

      toast({
        title: status === "accepted" ? "Request accepted" : "Request declined",
        description:
          status === "accepted"
            ? "The hospital has been notified."
            : "You have declined this request.",
      });
    } catch (err) {
      console.error("Failed to respond to request:", err);
      toast({
        title: "Action failed",
        description: "Could not send your response.",
        variant: "destructive",
      });
    }
  };

  if (apiLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/20">
        <p className="text-muted-foreground text-lg">Loading donor dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/20">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-8">
          {/* ── A. HEADER ─────────────────────────────────────────────── */}
          <motion.div
            variants={fadeUp}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div>
              <p className="text-sm text-muted-foreground font-medium mb-0.5">Welcome back</p>
              <h1 className="text-3xl font-bold text-foreground">{displayName} 👋</h1>
            </div>
            <Button
              variant={availability ? "default" : "outline"}
              onClick={handleToggleAvailability}
              className="gap-2 self-start sm:self-auto"
            >
              <Activity className="h-4 w-4" />
              {availability ? "Available to Donate" : "Currently Unavailable"}
            </Button>
          </motion.div>

          {/* ── Verification nudge ────────────────────────────────────── */}
          {verStatus !== "verified" && (
            <motion.div variants={fadeUp}>
              <Card
                className={`border-l-4 ${
                  verStatus === "rejected"
                    ? "border-l-red-500 bg-red-50/40"
                    : "border-l-amber-400 bg-amber-50/40"
                }`}
              >
                <CardContent className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <AlertCircle
                      className={`h-5 w-5 shrink-0 ${
                        verStatus === "rejected" ? "text-red-500" : "text-amber-500"
                      }`}
                    />
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {verStatus === "rejected" ? "Document Rejected" : "Identity Not Verified"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {verStatus === "rejected"
                          ? "Your document was rejected — please upload a clearer copy."
                          : "Upload your identity proof to become a verified donor."}
                      </p>
                    </div>
                  </div>
                  <Button size="sm" asChild className="shrink-0">
                    <Link to="/profile">
                      Complete Profile <ChevronRight className="ml-1 h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* ── B. STATS ──────────────────────────────────────────────── */}
          <motion.div variants={fadeUp} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((s, i) => (
              <StatCard key={i} {...s} />
            ))}
          </motion.div>

          {/* ── C. EMERGENCY REQUESTS ─────────────────────────────────── */}
          <motion.div variants={fadeUp}>
            <EmergencyRequests eligibility={eligibility} userBloodGroup={bloodGroup} />
          </motion.div>

          {/* ── Main grid ─────────────────────────────────────────────── */}
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Left col */}
            <div className="lg:col-span-2 space-y-6">
              {availability ? (
                <Badge className="bg-emerald-100 text-emerald-700 text-xs">Available</Badge>
              ) : (
                <Badge className="bg-gray-100 text-gray-500 text-xs">Unavailable</Badge>
              )}

              <motion.div variants={fadeUp}>
                <Card>
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center gap-2">
                      <User className="h-5 w-5 text-primary" />
                      Donor Profile
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-col sm:flex-row gap-6">
                      <div className="flex items-center gap-4 sm:flex-col sm:items-center sm:text-center sm:w-28 shrink-0">
                        <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center border-2 border-primary/20">
                          <span className="text-3xl font-black text-primary font-mono">
                            {bloodGroup || "—"}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5 sm:justify-center">
                          <EligibilityBadge
                            eligible={eligibility.isEligible}
                            days={eligibility.daysUntilEligible}
                          />
                          {verStatus === "verified" && <VerifiedBadge />}
                        </div>
                      </div>

                      <Separator orientation="vertical" className="hidden sm:block h-auto" />

                      <div className="flex-1 grid sm:grid-cols-2 gap-3">
                        {[
                          { icon: User, label: "Name", value: displayName },
                          {
                            icon: Droplets,
                            label: "Blood Group",
                            value: bloodGroup || "Not set",
                            mono: true,
                          },
                          { icon: Phone, label: "Phone", value: phone || "Not set" },
                          { icon: Mail, label: "Email", value: email },
                          { icon: MapPin, label: "Location", value: location || "Not set" },
                          {
                            icon: Calendar,
                            label: "Last Donation",
                            value: lastDonationDateStr
                              ? new Date(lastDonationDateStr).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })
                              : "Never",
                          },
                        ].map(({ icon: Icon, label, value, mono }) => (
                          <div
                            key={label}
                            className="flex items-center gap-2.5 p-2.5 rounded-lg bg-muted/30"
                          >
                            <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
                            <div className="min-w-0">
                              <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-medium">
                                {label}
                              </p>
                              <p
                                className={`text-sm font-semibold truncate ${
                                  mono ? "font-mono text-primary" : "text-foreground"
                                }`}
                              >
                                {value}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div variants={fadeUp} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Button variant="outline" className="gap-2 h-11" onClick={handleToggleAvailability}>
                    <Shield className="h-4 w-4" />
                    {availability ? "Set Unavailable" : "Set Available"}
                  </Button>

                  <Button
                    variant="secondary"
                    className="gap-2 h-11"
                    onClick={() => setShowHistory((p) => !p)}
                  >
                    <Calendar className="h-4 w-4" />
                    {showHistory ? "Hide History" : "Donation History"}
                  </Button>
                </div>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Heart className="h-4 w-4 text-primary" />
                      Matching Requests For You
                    </CardTitle>
                    <CardDescription>
                      Real hospital requests matched to your blood group
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-3">
                    {matchedRequests.length === 0 ? (
                      <p className="text-sm text-muted-foreground">No matching requests right now.</p>
                    ) : (
                      matchedRequests.slice(0, 3).map((req) => (
                        <div
                          key={req._id}
                          className="p-4 rounded-xl border bg-background space-y-3"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="font-semibold text-foreground">
                                {req.hospitalId?.name || "Hospital"}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {req.location || req.city || "Location not specified"}
                              </p>
                            </div>

                            <Badge variant="outline" className="font-mono">
                              {req.bloodGroup}
                            </Badge>
                          </div>

                          <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                            <span>{req.unitsRequired} unit(s)</span>
                            <span>•</span>
                            <span className="capitalize">{req.urgency}</span>
                            <span>•</span>
                            <span className="capitalize">{req.status}</span>
                          </div>

                          {req.notes && (
                            <p className="text-sm text-muted-foreground">{req.notes}</p>
                          )}

                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              className="flex-1 gap-2"
                              onClick={() => handleRespondToRequest(req._id, "accepted")}
                            >
                              <CheckCircle className="h-4 w-4" />
                              Accept
                            </Button>

                            <Button
                              size="sm"
                              variant="outline"
                              className="flex-1 gap-2"
                              onClick={() => handleRespondToRequest(req._id, "declined")}
                            >
                              Decline
                            </Button>
                          </div>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>
              </motion.div>

              {showHistory && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}>
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-base">
                        <Calendar className="h-5 w-5 text-primary" />
                        Donation History
                      </CardTitle>
                      <CardDescription>{donations.length} donations recorded</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Hospital</TableHead>
                            <TableHead>Blood Group</TableHead>
                            <TableHead>Units</TableHead>
                            <TableHead>Status</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {donations.length === 0 && (
                            <TableRow>
                              <TableCell
                                colSpan={5}
                                className="text-center text-sm text-muted-foreground py-6"
                              >
                                No donation records yet.
                              </TableCell>
                            </TableRow>
                          )}

                          {donations.map((d) => {
                            const donationBloodGroup =
                              d.bloodGroup ||
                              (typeof d.requestId === "object" ? d.requestId?.bloodGroup : null);

                            const hospitalName =
                              typeof d.hospitalId === "object" && d.hospitalId
                                ? d.hospitalId.name
                                : "—";

                            return (
                              <TableRow key={d._id} className="hover:bg-muted/50 transition-colors">
                                <TableCell className="text-sm">
                                  {new Date(d.donationDate).toLocaleDateString()}
                                </TableCell>

                                <TableCell className="text-sm font-medium">{hospitalName}</TableCell>

                                <TableCell>
                                  <Badge variant="outline" className="text-xs">
                                    {donationBloodGroup || "—"}
                                  </Badge>
                                </TableCell>

                                <TableCell className="text-sm font-medium">{d.units}</TableCell>

                                <TableCell>
                                  <Badge
                                    className={
                                      d.status === "completed"
                                        ? "bg-emerald-100 text-emerald-700"
                                        : d.status === "cancelled"
                                        ? "bg-red-100 text-red-700"
                                        : "bg-gray-100 text-gray-600"
                                    }
                                  >
                                    {d.status}
                                  </Badge>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-5">
              <motion.div variants={fadeUp}>
                <Card
                  className={
                    !eligibility.isEligible
                      ? "border-amber-200 bg-amber-50/30"
                      : hasActiveBooking
                      ? "border-primary/20 bg-primary/5"
                      : "bg-emerald-50/60 border-emerald-200"
                  }
                >
                  <CardContent className="pt-5 pb-5 space-y-4">
                    <div className="flex items-start gap-3">
                      <div
                        className={`mt-0.5 w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          eligibility.isEligible ? "bg-emerald-100" : "bg-amber-100"
                        }`}
                      >
                        {eligibility.isEligible ? (
                          <CheckCircle className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <Clock className="h-4 w-4 text-amber-600" />
                        )}
                      </div>
                      <div>
                        <p
                          className={`text-sm font-bold ${
                            eligibility.isEligible ? "text-emerald-700" : "text-amber-700"
                          }`}
                        >
                          {eligibility.isEligible ? "Eligible to Donate" : "Not eligible yet"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {eligibility.isEligible
                            ? lastDonationDateStr
                              ? `Last donated ${new Date(lastDonationDateStr).toLocaleDateString(
                                  "en-US",
                                  { month: "short", day: "numeric" }
                                )} · Cooldown passed`
                              : "No prior donations · You are eligible"
                            : `Eligible from ${
                                eligibility.nextEligibleDate
                                  ? fmtDateShort(eligibility.nextEligibleDate)
                                  : "—"
                              } (${eligibility.daysUntilEligible} days)`}
                        </p>
                      </div>
                    </div>

                    <Separator />

                    {hasActiveBooking ? (
                      <div className="space-y-3">
                        <div className="flex items-start gap-3">
                          <div className="mt-0.5 w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                            <CalendarCheck className="h-4 w-4 text-primary" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-primary">
                              {bookingType === "camp" ? "Camp Slot Booked" : "Donation Scheduled"}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                              {bookingType === "camp" && bookedCamp
                                ? `${bookedCamp.campName} · ${fmtDateShort(new Date(bookedCamp.date))}`
                                : scheduledDate
                                ? fmtDate(scheduledDate)
                                : ""}
                            </p>
                          </div>
                        </div>

                        {bookingType === "personal" && (
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="flex-1 gap-1.5 text-xs"
                              onClick={() => {
                                setIsRescheduling(true);
                                setScheduleOpen(true);
                              }}
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              Reschedule
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="flex-1 gap-1.5 text-xs text-muted-foreground hover:text-destructive"
                              onClick={() => {
                                ds.cancelPersonal();
                                toast({ title: "Appointment cancelled" });
                              }}
                            >
                              <CalendarX className="h-3.5 w-3.5" />
                              Cancel
                            </Button>
                          </div>
                        )}
                      </div>
                    ) : eligibility.isEligible ? (
                      <div className="space-y-2.5">
                        <p className="text-xs text-muted-foreground">No donation scheduled yet.</p>
                        <Button
                          size="sm"
                          className="w-full gap-2 transition-all hover:shadow-md hover:shadow-primary/20"
                          onClick={() => {
                            setIsRescheduling(false);
                            setScheduleOpen(true);
                          }}
                        >
                          <CalendarCheck className="h-4 w-4" />
                          Schedule Donation
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex items-start gap-2 text-xs text-muted-foreground">
                          <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                          You can donate again after{" "}
                          {eligibility.nextEligibleDate
                            ? fmtDateShort(eligibility.nextEligibleDate)
                            : "—"}
                          . Scheduling is still available to plan ahead.
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          className="w-full gap-2 text-xs"
                          onClick={() => {
                            setIsRescheduling(false);
                            setScheduleOpen(true);
                          }}
                        >
                          <Calendar className="h-3.5 w-3.5" />
                          Plan Ahead (Book Future Date)
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div variants={fadeUp}>
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Award className="h-4 w-4 text-primary" />
                      Donation Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {[
                      { label: "Total Donations", value: donationCount, color: "text-primary" },
                      { label: "Lives Saved", value: livesSaved, color: "text-primary" },
                      {
                        label: "Donor Rank",
                        value:
                          donationCount >= 10
                            ? "Gold 🥇"
                            : donationCount >= 5
                            ? "Silver 🥈"
                            : "Active",
                        color: "text-amber-600",
                      },
                    ].map(({ label, value, color }) => (
                      <div
                        key={label}
                        className="flex items-center justify-between p-2.5 rounded-lg bg-muted/30"
                      >
                        <span className="text-xs text-muted-foreground">{label}</span>
                        <span className={`text-sm font-black ${color}`}>{value}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </div>

          {/* ── D. NEARBY CAMPS ───────────────────────────────────────── */}
          <motion.div variants={fadeUp}>
            <NearbyCamps
              eligibility={eligibility}
              userBloodGroup={bloodGroup}
              bookedCampId={bookedCamp?.campId ?? null}
              onBook={ds.bookCamp}
              onCancelCamp={ds.cancelCamp}
            />
          </motion.div>

          {/* ── E. ANALYTICS ──────────────────────────────────────────── */}
          <div className="border-t border-border/60 pt-8">
            <DonationAnalytics />
          </div>
        </motion.div>
      </div>

      <ScheduleModal
        open={scheduleOpen}
        onClose={() => {
          setScheduleOpen(false);
          setIsRescheduling(false);
        }}
        onConfirm={(date) => {
          ds.schedulePersonal(date);
          setIsRescheduling(false);
          toast({
            title: "Donation Scheduled ✓",
            description: fmtDate(date),
          });
        }}
        earliestDate={earliestScheduleDate}
        initialDate={isRescheduling ? scheduledDate : null}
      />
    </div>
  );
};

export default DonorDashboard;