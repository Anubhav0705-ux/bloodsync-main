import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { AlertTriangle, MapPin, Clock, Droplets, CheckCircle, Navigation, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { BloodType } from "@/services/mockData";
import { donorService, type BloodRequestItem } from "@/services/donorService";
import { useToast } from "@/hooks/use-toast";
import { EligibilityInfo } from "@/hooks/useDonorState";
import { useAuth } from "@/contexts/AuthContext";

const URGENCY = {
  critical: {
    badge: "bg-red-100 text-red-700 border-red-200",
    accent: "border-l-red-500",
    bg: "bg-red-50/40",
    dot: "bg-red-500",
    label: "Critical",
    icon: "text-red-500",
  },
  urgent: {
    badge: "bg-orange-100 text-orange-700 border-orange-200",
    accent: "border-l-orange-400",
    bg: "bg-orange-50/30",
    dot: "bg-orange-400",
    label: "Urgent",
    icon: "text-orange-500",
  },
  normal: {
    badge: "bg-amber-100 text-amber-700 border-amber-200",
    accent: "border-l-amber-400",
    bg: "bg-amber-50/20",
    dot: "bg-amber-400",
    label: "Normal",
    icon: "text-amber-500",
  },
};

type ResponseStatus = "accepted" | "declined" | "responded" | null;

type ResponseRecord = {
  donorId?: string | { _id?: string; id?: string };
  status?: "accepted" | "declined";
};

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60000);
  const hr = Math.floor(diff / 3600000);
  if (min < 1) return "just now";
  if (min < 60) return `${min}m ago`;
  if (hr < 24) return `${hr}h ago`;
  return `${Math.floor(hr / 24)}d ago`;
}

function getDonorResponseStatus(
  request: BloodRequestItem,
  currentUserId: string | null
): ResponseStatus {
  const responses = (request as BloodRequestItem & { responses?: ResponseRecord[] }).responses;

  if (!currentUserId || !Array.isArray(responses)) return null;

  const match = responses.find((r) => {
    const donorId =
      typeof r.donorId === "object"
        ? r.donorId?._id || r.donorId?.id
        : r.donorId;

    return donorId === currentUserId;
  });

  if (!match) return null;
  if (match.status === "accepted") return "accepted";
  if (match.status === "declined") return "declined";
  return "responded";
}

function getResponseBadgeClass(status: ResponseStatus): string {
  if (status === "accepted") return "bg-emerald-100 text-emerald-700 border-emerald-200";
  if (status === "declined") return "bg-red-100 text-red-700 border-red-200";
  return "bg-blue-100 text-blue-700 border-blue-200";
}

function getResponseBadgeLabel(status: ResponseStatus): string {
  if (status === "accepted") return "Accepted";
  if (status === "declined") return "Declined";
  return "Responded";
}

function RequestDetailModal({
  request,
  open,
  onClose,
  onAccept,
  onDecline,
  eligibility,
  alreadyResponded,
  responseStatus,
}: {
  request: BloodRequestItem | null;
  open: boolean;
  onClose: () => void;
  onAccept: (req: BloodRequestItem) => Promise<void>;
  onDecline: (req: BloodRequestItem) => Promise<void>; // 👈 ADD THIS LINE
  eligibility: EligibilityInfo;
  alreadyResponded: boolean;
  responseStatus: ResponseStatus;
}){
  if (!request) return null;

  const urgencyKey = request.urgency in URGENCY ? request.urgency : "normal";
  const u = URGENCY[urgencyKey as keyof typeof URGENCY];
  const hospitalName =
    typeof request.hospitalId === "object" && request.hospitalId
      ? request.hospitalId.name
      : "Hospital";
  const area = request.city ?? request.location ?? "";
  const phone =
    typeof request.hospitalId === "object" && request.hospitalId
      ? (request.hospitalId as { phone?: string }).phone ?? "—"
      : "—";

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onClose(); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className={`h-5 w-5 ${u.icon}`} />
            Emergency Blood Request
          </DialogTitle>
          <DialogDescription>
            Review the details and respond if you are able to help.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className={`flex items-start justify-between p-4 rounded-xl border-l-4 ${u.accent} ${u.bg}`}>
            <div>
              <p className="font-bold text-foreground">{hospitalName}</p>
              {area && (
                <p className="text-sm text-muted-foreground flex items-center gap-1 mt-0.5">
                  <MapPin className="h-3.5 w-3.5" />
                  {area}
                </p>
              )}
            </div>
            <Badge className={u.badge}>{u.label}</Badge>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Blood Group Needed", value: request.bloodGroup, mono: true },
              {
                label: "Units Required",
                value: `${request.unitsRequired} unit${request.unitsRequired > 1 ? "s" : ""}`,
              },
              { label: "Location", value: request.location ?? area ?? "—" },
              { label: "Posted", value: timeAgo(request.createdAt) },
              { label: "Contact", value: phone },
              { label: "Patient", value: request.patientName },
            ].map(({ label, value, mono }) => (
              <div key={label} className="p-3 rounded-lg bg-muted/30">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-medium">
                  {label}
                </p>
                <p
                  className={`text-sm font-semibold mt-0.5 ${
                    mono ? "font-mono text-primary text-base" : "text-foreground"
                  }`}
                >
                  {value}
                </p>
              </div>
            ))}
          </div>

          {request.notes && (
            <div className="p-3 rounded-lg bg-muted/30">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-medium mb-1">
                Notes
              </p>
              <p className="text-sm text-foreground">{request.notes}</p>
            </div>
          )}

          {!eligibility.isEligible && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 text-sm">
              <Clock className="h-4 w-4 shrink-0" />
              You are not yet eligible to donate. Eligible in {eligibility.daysUntilEligible} days.
            </div>
          )}

          {alreadyResponded && (
            <div className="flex items-center justify-between gap-2 p-3 rounded-lg bg-muted/30 border">
              <span className="text-sm text-foreground">You have already responded to this request.</span>
              <Badge className={getResponseBadgeClass(responseStatus)}>
                {getResponseBadgeLabel(responseStatus)}
              </Badge>
            </div>
          )}

            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={onClose}>
                Close
              </Button>

              <Button
                variant="destructive"
                className="flex-1 gap-2"
                disabled={alreadyResponded}
                onClick={async () => {
                  await onDecline(request);
                  onClose();
                }}
              >
                ❌ Decline
              </Button>

              <Button
                className="flex-1 gap-2"
                disabled={!eligibility.isEligible || alreadyResponded}
                onClick={async () => {
                  await onAccept(request);
                  onClose();
                }}
              >
                <CheckCircle className="h-4 w-4" />
                {alreadyResponded ? "Already Responded" : "Accept"}
              </Button>
            </div>

          <Button
            variant="ghost"
            className="w-full gap-2 text-muted-foreground text-xs"
            onClick={() => {
              window.open(
                `https://maps.google.com/?q=${encodeURIComponent(hospitalName + " " + area)}`,
                "_blank"
              );
            }}
          >
            <Navigation className="h-3.5 w-3.5" />
            Get Directions
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface EmergencyRequestsProps {
  eligibility: EligibilityInfo;
  userBloodGroup: BloodType | null;
}

export default function EmergencyRequests({ eligibility, userBloodGroup }: EmergencyRequestsProps) {
  const { toast } = useToast();
  const { user } = useAuth();

  const [requests, setRequests] = useState<BloodRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<BloodRequestItem | null>(null);
  const [responded, setResponded] = useState<Set<string>>(new Set());
  const [modalOpen, setModalOpen] = useState(false);

  const currentUserId =user?.id || null;

  const fetchRequests = useCallback(() => {
    setLoading(true);
    donorService.getRequests()
      .then((data) => {
        setRequests(data);
      })
      .catch((err: unknown) => {
        console.error("Failed to load requests:", err);
        toast({
          title: "Failed to load requests",
          description: "Could not fetch emergency blood requests.",
          variant: "destructive",
        });
      })
      .finally(() => setLoading(false));
  }, [toast]);

  useEffect(() => {
    fetchRequests();
  
    const interval = setInterval(() => {
      fetchRequests();
    }, 15000); // every 15 seconds
  
    return () => clearInterval(interval);
  }, [fetchRequests]);

  const urgencyOrder = { critical: 0, urgent: 1, normal: 2 };
  const sorted = [...requests].sort(
    (a, b) => (urgencyOrder[a.urgency] ?? 2) - (urgencyOrder[b.urgency] ?? 2)
  );

  const handleAccept = async (req: BloodRequestItem) => {
    try {
      await donorService.respondToRequest(req._id, "accepted");
      setResponded((p) => new Set([...p, req._id]));

      const hospitalName =
        typeof req.hospitalId === "object" && req.hospitalId
          ? req.hospitalId.name
          : "The hospital";

      toast({
        title: "Response Sent ✓",
        description: `${hospitalName} has been notified. Please proceed to ${
          req.city ?? req.location ?? "the hospital"
        }.`,
      });

      fetchRequests();
    } catch (err: unknown) {
      toast({
        title: "Response failed",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDecline = async (req: BloodRequestItem) => {
  try {
    await donorService.respondToRequest(req._id, "declined");

    setResponded((p) => new Set([...p, req._id]));
    fetchRequests();

    toast({
      title: "Response Sent",
      description: "You have declined this request.",
    });
  } catch (err: unknown) {
    toast({
      title: "Decline failed",
      description: err instanceof Error ? err.message : "Try again.",
      variant: "destructive",
    });
  }
};

  const selectedResponseStatus = selected
    ? getDonorResponseStatus(selected, currentUserId)
    : null;

  const selectedAlreadyResponded = selected
    ? responded.has(selected._id) || !!getDonorResponseStatus(selected, currentUserId)
    : false;

  return (
    <>
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-destructive" />
                Emergency Blood Requests
              </CardTitle>
              <CardDescription>
                Urgent hospital needs matching your blood type — respond immediately if eligible
              </CardDescription>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {!eligibility.isEligible && (
                <Badge className="bg-amber-100 text-amber-700 border-amber-200 text-xs">
                  <Clock className="h-3 w-3 mr-1" />
                  Eligible in {eligibility.daysUntilEligible}d
                </Badge>
              )}

              <Button
                variant="ghost"
                size="sm"
                onClick={fetchRequests}
                disabled={loading}
                className="h-7 w-7 p-0"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          {loading && requests.length === 0 && (
            <div className="flex items-center justify-center py-8 text-muted-foreground">
              <div className="flex flex-col items-center gap-2">
                <div className="h-6 w-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                <span className="text-sm">Loading requests…</span>
              </div>
            </div>
          )}

          {!loading && sorted.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8 text-center gap-2">
              <CheckCircle className="h-10 w-10 text-emerald-400" />
              <p className="font-medium text-foreground">No active requests right now</p>
              <p className="text-sm text-muted-foreground">
                {userBloodGroup
                  ? `No open requests for ${userBloodGroup} in your area.`
                  : "Set your blood group in your profile to see matching requests."}
              </p>
            </div>
          )}

          <AnimatePresence>
            {sorted.map((req, i) => {
              const urgencyKey = req.urgency in URGENCY ? req.urgency : "normal";
              const u = URGENCY[urgencyKey as keyof typeof URGENCY];
              const responseStatus = getDonorResponseStatus(req, currentUserId);
              const hasResponded = responded.has(req._id) || !!responseStatus;
              const hospitalName =
                typeof req.hospitalId === "object" && req.hospitalId
                  ? req.hospitalId.name
                  : "Hospital";
              const area = req.city ?? req.location ?? "";

              return (
                <motion.div
                  key={req._id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ delay: i * 0.06 }}
                >
                  <div
                    className={`flex items-center gap-4 p-4 rounded-xl border-l-4 ${u.accent} ${u.bg} border border-transparent hover:border-border/50 transition-colors`}
                  >
                    <div className="shrink-0 flex flex-col items-center gap-1">
                      <div
                        className={`w-2.5 h-2.5 rounded-full ${u.dot} ${
                          req.urgency === "critical" ? "animate-pulse" : ""
                        }`}
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start gap-2 flex-wrap">
                        <span className="font-semibold text-sm text-foreground truncate">
                          {hospitalName}
                        </span>
                        <Badge className={`${u.badge} text-[10px] shrink-0`}>{u.label}</Badge>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-1">
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Droplets className="h-3 w-3" />
                          <span className="font-mono font-bold text-primary">{req.bloodGroup}</span>
                          · {req.unitsRequired} unit{req.unitsRequired > 1 ? "s" : ""}
                        </span>

                        {area && (
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {area}
                          </span>
                        )}

                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {timeAgo(req.createdAt)}
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {hasResponded ? (
                        <Badge className={`${getResponseBadgeClass(responseStatus)} gap-1`}>
                          <CheckCircle className="h-3 w-3" />
                          {getResponseBadgeLabel(responseStatus)}
                        </Badge>
                      ) : (
                        <Button
                          size="sm"
                          variant={req.urgency === "critical" ? "default" : "outline"}
                          className="gap-1.5 text-xs h-8"
                          disabled={!eligibility.isEligible}
                          onClick={() => {
                            setSelected(req);
                            setModalOpen(true);
                          }}
                        >
                          {eligibility.isEligible ? "Respond" : `${eligibility.daysUntilEligible}d`}
                        </Button>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </CardContent>
      </Card>

      <RequestDetailModal
        request={selected}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onAccept={handleAccept}
        onDecline={handleDecline}
        eligibility={eligibility}
        alreadyResponded={selectedAlreadyResponded}
        responseStatus={selectedResponseStatus}
      />
      
    </>
  );
}   