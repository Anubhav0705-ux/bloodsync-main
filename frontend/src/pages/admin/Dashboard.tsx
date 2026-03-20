import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  Activity, AlertTriangle, Droplets, Users, CheckCircle, Clock,
  Plus, Package, Eye, XCircle, Bell, BarChart2, Zap, TrendingUp,
  Trash2, Edit, ChevronDown, ChevronUp, Building2, ShieldCheck,
  MapPin, CalendarDays, Send, ArrowRightLeft, UserCheck, UserX,
  Tent, ClipboardList, AlertCircle, ThumbsUp, ThumbsDown,
  Search, Filter, Star,
} from "lucide-react";
import { bloodTypes, BloodType } from "@/services/mockData";
import { hospitalService } from "@/services/hospitalService";

import { useAuth } from "@/contexts/AuthContext";

// ─── Types ────────────────────────────────────────────────────────────────────

type UrgencyLevel   = "normal" | "urgent" | "critical";
type RequestStatus  = "pending" | "matched" | "in_progress" | "forwarded" | "fulfilled" | "cancelled";
type VerifyStatus   = "pending" | "verified" | "rejected" | "ineligible";
type CampStatus     = "upcoming" | "active" | "completed" | "cancelled";

interface HospRequest {
  id: string;
  bloodGroup: BloodType;
  units: number;
  urgency: UrgencyLevel;
  location: string;
  notes: string;
  status: RequestStatus;
  createdAt: Date;
  matchedDonors: string[];
  matchedInventoryUnits: number;
  forwardedTo?: string;
}

interface InventoryItem {
  bloodGroup: BloodType;
  units: number;
  lastUpdated: Date;
  expiryDays?: number;
}

interface DonorVerification {
  id: string;
  name: string;
  bloodGroup: BloodType;
  city: string;
  docStatus: "uploaded" | "missing";
  verifyStatus: VerifyStatus;
  submittedAt: Date;
}

interface DonationCamp {
  id: string;
  title: string;
  location: string;
  date: string;
  time: string;
  targetGroups: BloodType[];
  targetUnits: number;
  registered: number;
  status: CampStatus;
  notes?: string;
  organizer: string;          // hospital / org name
  isOwn: boolean;             // true = created by this hospital
  contactPerson?: string;
  contactPhone?: string;
  description?: string;
  city?: string;
  isNetwork?: boolean;        // visible from network (other hospitals)
}

interface AppNotification {
  id: string;
  type: "request" | "match" | "fulfilled" | "alert" | "camp" | "verify";
  message: string;
  action?: string;
  time: Date;
  read: boolean;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const urgencyStyles: Record<UrgencyLevel, string> = {
  critical: "bg-red-100 text-red-700 border-red-200",
  urgent:   "bg-amber-100 text-amber-700 border-amber-200",
  normal:   "bg-blue-100 text-blue-700 border-blue-200",
};

const statusStyles: Record<RequestStatus, string> = {
  pending:     "bg-amber-100 text-amber-700 border-amber-200",
  matched:     "bg-blue-100 text-blue-700 border-blue-200",
  in_progress: "bg-violet-100 text-violet-700 border-violet-200",
  forwarded:   "bg-orange-100 text-orange-700 border-orange-200",
  fulfilled:   "bg-emerald-100 text-emerald-700 border-emerald-200",
  cancelled:   "bg-gray-100 text-gray-500 border-gray-200",
};

const verifyStyles: Record<VerifyStatus, string> = {
  pending:    "bg-amber-100 text-amber-700 border-amber-200",
  verified:   "bg-emerald-100 text-emerald-700 border-emerald-200",
  rejected:   "bg-red-100 text-red-700 border-red-200",
  ineligible: "bg-gray-100 text-gray-500 border-gray-200",
};

const campStyles: Record<CampStatus, string> = {
  upcoming:  "bg-blue-100 text-blue-700 border-blue-200",
  active:    "bg-emerald-100 text-emerald-700 border-emerald-200",
  completed: "bg-gray-100 text-gray-500 border-gray-200",
  cancelled: "bg-red-100 text-red-600 border-red-200",
};

function timeAgo(d: Date) {
  const s = Math.floor((Date.now() - d.getTime()) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  return `${Math.floor(s / 3600)}h ago`;
}

function CountUp({ target }: { target: number }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (target === 0) { setVal(0); return; }
    const step = Math.ceil(target / 24);
    const id = setInterval(() => {
      setVal(v => { if (v + step >= target) { clearInterval(id); return target; } return v + step; });
    }, 40);
    return () => clearInterval(id);
  }, [target]);
  return <>{val}</>;
}

// ─── Seed Data ────────────────────────────────────────────────────────────────

function buildInventory(): InventoryItem[] {
  // Inventory is managed locally; backend inventory routes are not yet implemented
  return bloodTypes.map(bg => ({
    bloodGroup: bg,
    units: 0,
    lastUpdated: new Date(),
    expiryDays: 30,
  }));
}

const SEED_REQUESTS: HospRequest[] = [
  { id: "REQ-001", bloodGroup: "O-",  units: 3, urgency: "critical", location: "ICU Ward 2",   notes: "Post-trauma surgery",  status: "pending",   createdAt: new Date(Date.now()-8*60000),    matchedDonors: [],                               matchedInventoryUnits: 0 },
  { id: "REQ-002", bloodGroup: "A+",  units: 2, urgency: "urgent",   location: "Block B ICU",  notes: "",                    status: "matched",   createdAt: new Date(Date.now()-35*60000),   matchedDonors: ["Arjun Mehta","Priya Sharma"],   matchedInventoryUnits: 2 },
  { id: "REQ-003", bloodGroup: "B+",  units: 1, urgency: "normal",   location: "Maternity",    notes: "Scheduled C-section", status: "fulfilled", createdAt: new Date(Date.now()-2*3600000),  matchedDonors: ["Riya Nair"],                    matchedInventoryUnits: 1 },
  { id: "REQ-004", bloodGroup: "AB-", units: 2, urgency: "urgent",   location: "Surgery OT-3", notes: "Elective procedure",  status: "forwarded", createdAt: new Date(Date.now()-90*60000),   matchedDonors: [],                               matchedInventoryUnits: 0, forwardedTo: "Apollo Hospital" },
];

const SEED_DONORS_VERIFY: DonorVerification[] = [
  { id: "DV-001", name: "Rahul Verma",   bloodGroup: "O+",  city: "Pune",    docStatus: "uploaded", verifyStatus: "pending",  submittedAt: new Date(Date.now()-2*3600000) },
  { id: "DV-002", name: "Sneha Patil",   bloodGroup: "A-",  city: "Mumbai",  docStatus: "uploaded", verifyStatus: "pending",  submittedAt: new Date(Date.now()-5*3600000) },
  { id: "DV-003", name: "Karan Das",     bloodGroup: "AB-", city: "Nashik",  docStatus: "missing",  verifyStatus: "pending",  submittedAt: new Date(Date.now()-8*3600000) },
  { id: "DV-004", name: "Meera Singh",   bloodGroup: "B+",  city: "Pune",    docStatus: "uploaded", verifyStatus: "verified", submittedAt: new Date(Date.now()-24*3600000) },
  { id: "DV-005", name: "Vikram Joshi",  bloodGroup: "O-",  city: "Solapur", docStatus: "uploaded", verifyStatus: "rejected", submittedAt: new Date(Date.now()-48*3600000) },
];

const SEED_CAMPS: DonationCamp[] = [
  {
    id: "CAMP-001", title: "City Blood Drive 2026",
    location: "Community Centre, FC Road, Pune", city: "Pune",
    date: "2026-03-28", time: "09:00 – 17:00",
    targetGroups: ["O+","O-","A+","B+"] as BloodType[],
    targetUnits: 80, registered: 54, status: "upcoming",
    organizer: "City Hospital, Pune", isOwn: true,
    contactPerson: "Dr. Anita Kulkarni", contactPhone: "+91-98765-00001",
    description: "Annual blood donation camp organised by City Hospital in partnership with the Pune Municipal Corporation.",
    notes: "Parking available on-site. Light refreshments provided.",
  },
  {
    id: "CAMP-002", title: "Red Cross Spring Camp",
    location: "Apollo Hall, Baner, Pune", city: "Pune",
    date: "2026-04-05", time: "10:00 – 16:00",
    targetGroups: ["A-","B-","AB+"] as BloodType[],
    targetUnits: 60, registered: 22, status: "upcoming",
    organizer: "City Hospital, Pune", isOwn: true,
    contactPerson: "Ravi Patil", contactPhone: "+91-98765-00002",
    description: "Targeting rare blood groups — A-, B-, AB+. Pre-registration encouraged.",
  },
  {
    id: "CAMP-003", title: "World Blood Day Mega Camp",
    location: "Convention Centre, MG Road, Pune", city: "Pune",
    date: "2026-04-22", time: "09:00 – 18:00",
    targetGroups: ["A+","A-","B+","B-","O+","O-","AB+","AB-"] as BloodType[],
    targetUnits: 200, registered: 61, status: "upcoming",
    organizer: "City Hospital, Pune", isOwn: true,
    contactPerson: "Dr. Anita Kulkarni", contactPhone: "+91-98765-00001",
    description: "Largest camp of the year, open to all blood groups. Media coverage expected.",
    notes: "Advance registration preferred.",
  },
  // Network camps — from partner hospitals
  {
    id: "CAMP-N01", title: "Apollo Health Camp — April",
    location: "Apollo Hospital Campus, Bund Garden Rd", city: "Pune",
    date: "2026-04-10", time: "10:00 – 15:00",
    targetGroups: ["O+","A+","B+"] as BloodType[],
    targetUnits: 100, registered: 45, status: "upcoming",
    organizer: "Apollo Hospital", isOwn: false, isNetwork: true,
    contactPerson: "Ms. Deepa Rao", contactPhone: "+91-20-6789-0001",
    description: "Apollo Hospital's quarterly blood donation drive. Open to the public.",
  },
  {
    id: "CAMP-N02", title: "Ruby Hall Community Drive",
    location: "Ruby Hall Clinic, Wanowrie", city: "Pune",
    date: "2026-04-18", time: "09:00 – 14:00",
    targetGroups: ["O-","AB+","AB-"] as BloodType[],
    targetUnits: 50, registered: 11, status: "upcoming",
    organizer: "Ruby Hall Clinic", isOwn: false, isNetwork: true,
    contactPerson: "Dr. Suresh Mehta", contactPhone: "+91-20-6789-0002",
    description: "Focused on rare blood group donors — O-, AB-, AB+.",
  },
  {
    id: "CAMP-N03", title: "KEM Blood Week 2026",
    location: "KEM Hospital, Rasta Peth, Pune", city: "Pune",
    date: "2026-05-01", time: "08:00 – 17:00",
    targetGroups: ["A+","A-","B+","O+"] as BloodType[],
    targetUnits: 150, registered: 29, status: "upcoming",
    organizer: "KEM Hospital Pune", isOwn: false, isNetwork: true,
    contactPerson: "Nursing Officer", contactPhone: "+91-20-6789-0004",
    description: "Week-long blood donation initiative across KEM Hospital. Multiple sessions available.",
  },
];

const NEARBY_HOSPITALS = [
  { name: "Apollo Hospital",    distance: "2.4 km", distKm: 2.4, eta: "8–12 mins",  available: ["A+","O+","B+"] as string[],           phone: "+91-20-6789-0001", recommended: true  },
  { name: "Ruby Hall Clinic",   distance: "3.1 km", distKm: 3.1, eta: "10–15 mins", available: ["O+","AB+"] as string[],                phone: "+91-20-6789-0002", recommended: false },
  { name: "Sahyadri Hospitals", distance: "4.7 km", distKm: 4.7, eta: "15–20 mins", available: ["A+","A-","B+","B-","O-"] as string[], phone: "+91-20-6789-0003", recommended: false },
  { name: "KEM Hospital Pune",  distance: "5.2 km", distKm: 5.2, eta: "18–25 mins", available: ["O+","O-","AB-"] as string[],           phone: "+91-20-6789-0004", recommended: false },
];

// ─── Alert Panel ──────────────────────────────────────────────────────────────

interface AlertItem {
  key: string;
  level: "critical" | "warning" | "info";
  icon: React.ReactNode;
  message: string;
  action?: { label: string; tab: string };
}

function AlertPanel({ items, onAction, emergencyMode }: { items: AlertItem[]; onAction: (tab: string) => void; emergencyMode: boolean }) {
  const [expanded, setExpanded] = useState(false);
  if (items.length === 0) return null;
  const SHOW = 2;
  const visible = expanded ? items : items.slice(0, SHOW);
  const hidden  = items.length - SHOW;
  const rowStyle: Record<AlertItem["level"], string> = {
    critical: "border-l-red-500 bg-red-50 text-red-800",
    warning:  "border-l-amber-400 bg-amber-50 text-amber-800",
    info:     "border-l-blue-400 bg-blue-50 text-blue-800",
  };
  // In emergency mode, sort critical first
  const sorted = emergencyMode
    ? [...visible].sort((a,b) => a.level === "critical" ? -1 : b.level === "critical" ? 1 : 0)
    : visible;
  return (
    <motion.div initial={{ opacity:0, y:-6 }} animate={{ opacity:1, y:0 }}
      className={`rounded-lg border overflow-hidden transition-all duration-500 ${emergencyMode ? "border-red-300 shadow-[0_0_0_2px_rgba(239,68,68,0.15)]" : "border-border"}`}>
      <div className={`flex items-center justify-between px-4 py-2 border-b ${emergencyMode ? "bg-red-50 border-red-200" : "bg-muted/40 border-border"}`}>
        <span className={`text-xs font-semibold uppercase tracking-wide flex items-center gap-1.5 ${emergencyMode ? "text-red-700" : "text-muted-foreground"}`}>
          <AlertTriangle className="h-3.5 w-3.5" />{items.length} Active Alert{items.length !== 1 ? "s" : ""}
          {emergencyMode && <span className="ml-1 text-red-600 font-bold">· Emergency Active</span>}
        </span>
        {hidden > 0 && (
          <button onClick={() => setExpanded(e => !e)} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors">
            {expanded ? <><ChevronUp className="h-3 w-3" />Show less</> : <><ChevronDown className="h-3 w-3" />+{hidden} more</>}
          </button>
        )}
      </div>
      <AnimatePresence>
        {sorted.map(a => (
          <motion.div key={a.key} initial={{ opacity:0, height:0 }} animate={{ opacity:1, height:"auto" }} exit={{ opacity:0, height:0 }} transition={{ duration:0.15 }}
            className={`flex items-center justify-between gap-3 px-4 py-2.5 border-l-4 border-b last:border-b-0 border-border ${rowStyle[a.level]} ${emergencyMode && a.level === "critical" ? "animate-pulse" : ""}`}>
            <div className="flex items-center gap-2.5">
              <span className="shrink-0 opacity-70">{a.icon}</span>
              <span className="text-sm font-medium">{a.message}</span>
            </div>
            {a.action && (
              <Button size="sm" variant="outline" className="h-6 text-[11px] px-2 shrink-0 border-current/30 hover:bg-current/5"
                onClick={() => onAction(a.action!.tab)}>
                {a.action.label}
              </Button>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────

const HospitalDashboard = () => {
  const { toast } = useToast();

  // ── State ──────────────────────────────────────────────────────────────────
  const { user } = useAuth();

  const [requests,       setRequests]      = useState<HospRequest[]>(SEED_REQUESTS);
  const [inventory,      setInventory]     = useState<InventoryItem[]>(buildInventory);
  const [donorQueue,     setDonorQueue]    = useState<DonorVerification[]>(SEED_DONORS_VERIFY);
  const [camps,          setCamps]         = useState<DonationCamp[]>(SEED_CAMPS);
  const [apiLoading,     setApiLoading]    = useState(true);
  const [hospAnalytics,  setHospAnalytics] = useState<import("@/services/hospitalService").HospitalAnalytics | null>(null);
  const [notifications,  setNotifications] = useState<AppNotification[]>([
    { id:"N-1", type:"alert",   message:"O- stock critically low (15 units)",          action:"Open Inventory", time:new Date(Date.now()-600000), read:false },
    { id:"N-2", type:"request", message:"New critical request REQ-001 for O- received", action:"View Request",   time:new Date(Date.now()-480000), read:false },
    { id:"N-3", type:"verify",  message:"2 donors awaiting verification",               action:"Review Now",     time:new Date(Date.now()-300000), read:true  },
    { id:"N-4", type:"match",   message:"2 donors matched for A+ request REQ-002",      time:new Date(Date.now()-200000), read:true },
  ]);
  const [emergencyMode,  setEmergencyMode] = useState(false);
  const [activeTab,      setActiveTab]     = useState("overview");
  const [detailReq,      setDetailReq]     = useState<HospRequest | null>(null);
  const [detailDonor,    setDetailDonor]   = useState<DonorVerification | null>(null);
  const [showCreateReq,  setShowCreateReq] = useState(false);
  const [showAddInv,     setShowAddInv]    = useState(false);
  const [showCreateCamp, setShowCreateCamp]= useState(false);
  const [showNotifs,     setShowNotifs]    = useState(false);
  const [showForward,    setShowForward]   = useState(false);
  const [forwardTarget,  setForwardTarget] = useState("");
  const [forwardReqId,   setForwardReqId] = useState("");
  const [editInvItem,    setEditInvItem]   = useState<InventoryItem | null>(null);
  const [detailCamp,     setDetailCamp]    = useState<DonationCamp | null>(null);
  const [campFilter,     setCampFilter]    = useState<"all" | "mine" | "network">("all");
  const [campStatusFilter, setCampStatusFilter] = useState<CampStatus | "all">("all");
  const [reqStatusFilter,  setReqStatusFilter]  = useState<RequestStatus | "all">("all");
  const [donorSearch,        setDonorSearch]        = useState("");
  const [donorStatusFilter,  setDonorStatusFilter]  = useState<VerifyStatus | "all">("all");
  const [tick,           setTick]          = useState(0);

  // ── Forms ──────────────────────────────────────────────────────────────────
  const [reqForm,  setReqForm]  = useState({ bloodGroup:"A+" as BloodType, units:1, urgency:"normal" as UrgencyLevel, location:"", notes:"" });
  const [invForm,  setInvForm]  = useState({ bloodGroup:"A+" as BloodType, units:0 });
  const [campForm, setCampForm] = useState({
    title:"", location:"", date:"", time:"09:00 – 17:00",
    targetUnits:50, notes:"", description:"",
    contactPerson:"", contactPhone:"",
    targetGroups:[] as BloodType[],
  });

  // ── Live tick (kept for UI animations only) ───────────────────────────────
  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 15000);
    return () => clearInterval(id);
  }, []);

  // ── Load real data from backend ────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;
    setApiLoading(true);
    Promise.all([
      hospitalService.getDashboard(),
      hospitalService.getRequests(),
      hospitalService.getPendingDonors(),
      hospitalService.getAnalytics(),
    ])
      .then(([dash, reqs, pendingDonors, analytics]) => {
        if (!cancelled) setHospAnalytics(analytics);

        // Map backend requests → local HospRequest shape
        const mapped: HospRequest[] = reqs.map(r => ({
          id: r._id,
          bloodGroup: r.bloodGroup as BloodType,
          units: r.unitsRequired,
          urgency: r.urgency as UrgencyLevel,
          location: r.location ?? "",
          notes: r.notes ?? "",
          status: r.status as RequestStatus,
          createdAt: new Date(r.createdAt),
          matchedDonors: r.matchedDonors ?? [],
          matchedInventoryUnits: 0,
        }));
        if (mapped.length > 0) setRequests(mapped);

        // Map pending donors → local DonorVerification shape
        const mappedDonors: DonorVerification[] = pendingDonors.map(d => ({
          id: d._id,
          name: d.userId?.name ?? "Unknown",
          bloodGroup: (d.bloodGroup ?? "O+") as BloodType,
          city: d.userId?.city ?? "",
          docStatus: d.idProofUrl ? "uploaded" : "missing",
          verifyStatus: (d.verificationStatus === "needs_update" ? "pending" : d.verificationStatus) as VerifyStatus,
          submittedAt: new Date(d.createdAt),
        }));
        if (mappedDonors.length > 0) setDonorQueue(mappedDonors);

        // Update notification count from dashboard
        if (dash.unreadNotifications > 0) {
          addNotif("alert", `You have ${dash.unreadNotifications} unread notification(s)`);
        }
      })
      .catch(() => { /* silent — keep seed data */ })
      .finally(() => { if (!cancelled) setApiLoading(false); });
    return () => { cancelled = true; };
  }, []); // eslint-disable-line

  // ── Notification helper ────────────────────────────────────────────────────
  const addNotif = (type: AppNotification["type"], message: string, action?: string) => {
    setNotifications(prev => [{ id:`N-${Date.now()}`, type, message, action, time:new Date(), read:false }, ...prev]);
  };

  // ── Matching engine ────────────────────────────────────────────────────────
  const runMatching = useCallback((req: HospRequest, inv: InventoryItem[], donors: DonorVerification[]) => {
    const matched    = donors.filter(d => d.verifyStatus === "verified" && d.bloodGroup === req.bloodGroup).map(d => d.name);
    const invEntry   = inv.find(i => i.bloodGroup === req.bloodGroup);
    const invUnits   = invEntry ? Math.min(invEntry.units, req.units) : 0;
    return { donors: matched, inventoryUnits: invUnits };
  }, []);

  // ── Stats ──────────────────────────────────────────────────────────────────
  const stats = useMemo(() => ({
    total:      requests.length,
    active:     requests.filter(r => r.status === "pending" || r.status === "matched" || r.status === "in_progress").length,
    fulfilled:  requests.filter(r => r.status === "fulfilled").length,
    totalUnits: inventory.reduce((s, i) => s + i.units, 0),
    verifiedDonors: donorQueue.filter(d => d.verifyStatus === "verified").length,
    expiringSoon:   inventory.filter(i => (i.expiryDays ?? 99) <= 7).length,
  }), [requests, inventory, donorQueue]);

  const upcomingCampsCount = camps.filter(c => c.status === "upcoming").length;

  const unreadCount = notifications.filter(n => !n.read).length;
  const pendingVerify = donorQueue.filter(d => d.verifyStatus === "pending").length;

  // ── Alert items ────────────────────────────────────────────────────────────
  const alertItems: AlertItem[] = useMemo(() => {
    const items: AlertItem[] = [];
    const critPending = requests.filter(r => r.urgency === "critical" && r.status === "pending");
    if (critPending.length > 0) items.push({ key:"crit", level:"critical", icon:<Zap className="h-4 w-4"/>, message:`${critPending.length} critical request${critPending.length>1?"s":""} pending`, action:{ label:"View Requests", tab:"requests" } });
    if (pendingVerify > 0)      items.push({ key:"verify", level:"warning", icon:<UserCheck className="h-4 w-4"/>, message:`${pendingVerify} donor${pendingVerify>1?"s":""} awaiting verification`, action:{ label:"Review Now", tab:"donors" } });
    inventory.filter(i => i.units < 20).sort((a,b)=>a.units-b.units).forEach(i => {
      items.push({ key:`low-${i.bloodGroup}`, level: i.units < 10 ? "critical" : "warning", icon:<Droplets className="h-4 w-4"/>, message:`${i.bloodGroup} stock ${i.units < 10 ? "critically" : ""} low — ${i.units} units`, action:{ label:"Open Inventory", tab:"inventory" } });
    });
    inventory.filter(i => (i.expiryDays??99) <= 5).forEach(i => {
      items.push({ key:`exp-${i.bloodGroup}`, level:"warning", icon:<Clock className="h-4 w-4"/>, message:`${i.bloodGroup} units expire in ${i.expiryDays} days`, action:{ label:"Open Inventory", tab:"inventory" } });
    });
    return items;
  }, [requests, inventory, pendingVerify]);

  // ── Request handlers ───────────────────────────────────────────────────────
  const handleCreateRequest = async () => {
    if (!reqForm.location) { toast({ title:"Location required", variant:"destructive" }); return; }
    try {
      const result = await hospitalService.createRequest({
        patientName: "Patient",
        bloodGroup: reqForm.bloodGroup,
        unitsRequired: reqForm.units,
        urgency: reqForm.urgency,
        location: reqForm.location,
        city: user?.city,
        notes: reqForm.notes,
      });
      const { request: r, matchedDonorCount } = result;
      const nr: HospRequest = {
        id: r._id,
        bloodGroup: r.bloodGroup as BloodType,
        units: r.unitsRequired,
        urgency: r.urgency as UrgencyLevel,
        location: r.location ?? "",
        notes: r.notes ?? "",
        status: r.status as RequestStatus,
        createdAt: new Date(r.createdAt),
        matchedDonors: [],
        matchedInventoryUnits: 0,
      };
      setRequests(prev => [nr, ...prev]);
      const matched = matchedDonorCount > 0;
      addNotif("request", `Request created for ${reqForm.bloodGroup}${matched ? ` — ${matchedDonorCount} donor(s) notified` : ""}`);
      toast({ title: matched ? `✅ Created & ${matchedDonorCount} donor(s) matched!` : "📋 Request created", description: `ID: ${r._id.slice(-6).toUpperCase()}` });
    } catch (err: unknown) {
      toast({ title: "Failed to create request", description: err instanceof Error ? err.message : "Server error", variant: "destructive" });
    }
    setShowCreateReq(false);
    setReqForm({ bloodGroup:"A+", units:1, urgency:"normal", location:"", notes:"" });
  };

  const handleFulfill = (id: string) => {
    setRequests(prev => prev.map(r => {
      if (r.id !== id) return r;
      setInventory(inv => inv.map(i => i.bloodGroup === r.bloodGroup ? { ...i, units:Math.max(0,i.units-r.units), lastUpdated:new Date() } : i));
      addNotif("fulfilled", `Request ${id} fulfilled — ${r.units}u of ${r.bloodGroup} deducted`);
      toast({ title:"✅ Request fulfilled" });
      return { ...r, status:"fulfilled" as RequestStatus };
    }));
    setDetailReq(null);
  };

  const handleCancel = (id: string) => {
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status:"cancelled" as RequestStatus } : r));
    toast({ title:"Request cancelled" });
    setDetailReq(null);
  };

  const handleForward = () => {
    if (!forwardTarget) { toast({ title:"Select a hospital", variant:"destructive" }); return; }
    setRequests(prev => prev.map(r => r.id === forwardReqId ? { ...r, status:"forwarded" as RequestStatus, forwardedTo:forwardTarget } : r));
    addNotif("alert", `Request ${forwardReqId} forwarded to ${forwardTarget}`);
    toast({ title:`Request forwarded to ${forwardTarget}` });
    setShowForward(false);
    setDetailReq(null);
  };

  const handleAssign = (id: string) => {
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status:"in_progress" as RequestStatus } : r));
    toast({ title:"Request marked In Progress" });
  };

  const handleCancelCamp = (id: string) => {
    setCamps(prev => prev.map(c => c.id === id ? { ...c, status:"cancelled" as CampStatus } : c));
    toast({ title:"Camp cancelled" });
    setDetailCamp(null);
  };

  const handleMarkCampComplete = (id: string) => {
    setCamps(prev => prev.map(c => c.id === id ? { ...c, status:"completed" as CampStatus } : c));
    toast({ title:"Camp marked as completed" });
    setDetailCamp(null);
  };

  // ── Inventory handlers ─────────────────────────────────────────────────────
  const handleAddInventory = () => {
    if (invForm.units <= 0) { toast({ title:"Units must be > 0", variant:"destructive" }); return; }
    setInventory(prev => {
      const e = prev.find(i => i.bloodGroup === invForm.bloodGroup);
      if (e) return prev.map(i => i.bloodGroup === invForm.bloodGroup ? { ...i, units:i.units+invForm.units, lastUpdated:new Date() } : i);
      return [...prev, { bloodGroup:invForm.bloodGroup, units:invForm.units, lastUpdated:new Date(), expiryDays:21 }];
    });
    addNotif("alert", `Inventory +${invForm.units}u of ${invForm.bloodGroup}`);
    toast({ title:"Inventory updated" });
    setShowAddInv(false);
    setEditInvItem(null);
    setInvForm({ bloodGroup:"A+", units:0 });
  };

  const deleteInventory = (bg: BloodType) => {
    setInventory(prev => prev.filter(i => i.bloodGroup !== bg));
    toast({ title:`${bg} cleared from inventory` });
  };

  // ── Donor verification handlers ────────────────────────────────────────────
  const updateDonorStatus = async (id: string, status: VerifyStatus) => {
    // Optimistic update
    setDonorQueue(prev => prev.map(d => d.id === id ? { ...d, verifyStatus:status } : d));
    const donor = donorQueue.find(d => d.id === id);
    const label = status === "verified" ? "approved" : status === "rejected" ? "rejected" : "marked needs update";
    try {
      const backendStatus = status === "ineligible" ? "rejected" : status as "verified" | "rejected" | "needs_update";
      await hospitalService.verifyDonor(id, backendStatus);
      addNotif("verify", `Donor ${donor?.name} ${label}`);
      toast({ title: `Donor ${label}` });
    } catch (err: unknown) {
      // Rollback
      setDonorQueue(prev => prev.map(d => d.id === id ? { ...d, verifyStatus:"pending" as VerifyStatus } : d));
      toast({ title: "Verification failed", description: err instanceof Error ? err.message : "Server error", variant:"destructive" });
    }
    setDetailDonor(null);
  };

  // ── Camp handlers ──────────────────────────────────────────────────────────
  const handleCreateCamp = () => {
    if (!campForm.title || !campForm.location || !campForm.date) { toast({ title:"Title, location & date required", variant:"destructive" }); return; }
    const nc: DonationCamp = {
      id: `CAMP-${String(camps.length+1).padStart(3,"0")}`,
      title: campForm.title, location: campForm.location,
      date: campForm.date, time: campForm.time || "09:00 – 17:00",
      targetGroups: campForm.targetGroups.length > 0 ? campForm.targetGroups : ["A+","B+","O+","AB+"] as BloodType[],
      targetUnits: campForm.targetUnits, registered: 0,
      status: "upcoming",
      organizer: "City Hospital, Pune",
      isOwn: true,
      notes: campForm.notes,
      description: campForm.description,
      contactPerson: campForm.contactPerson,
      contactPhone: campForm.contactPhone,
    };
    setCamps(prev => [nc, ...prev]);
    addNotif("camp", `Donation camp "${nc.title}" created for ${nc.date}`);
    toast({ title:"✅ Camp created successfully", description:`"${nc.title}" added to Upcoming Camps` });
    setShowCreateCamp(false);
    setCampForm({ title:"", location:"", date:"", time:"09:00 – 17:00", targetUnits:50, notes:"", description:"", contactPerson:"", contactPhone:"", targetGroups:[] });
    setActiveTab("camps");
    setCampFilter("mine");
  };

  const markAllRead = () => setNotifications(prev => prev.map(n => ({ ...n, read:true })));

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div className={`min-h-screen transition-colors duration-500 ${emergencyMode ? "bg-red-50/40" : "bg-muted/20"}`}>
      {/* Emergency mode top strip */}
      <AnimatePresence>
        {emergencyMode && (
          <motion.div initial={{ height:0, opacity:0 }} animate={{ height:"auto", opacity:1 }} exit={{ height:0, opacity:0 }} transition={{ duration:0.3 }}
            className="bg-red-600 text-white text-xs font-semibold flex items-center justify-center gap-2 py-1.5 overflow-hidden">
            <AlertCircle className="h-3.5 w-3.5 animate-pulse" />
            EMERGENCY MODE ACTIVE — Critical requests are prioritised · All alerts elevated
            <AlertCircle className="h-3.5 w-3.5 animate-pulse" />
          </motion.div>
        )}
      </AnimatePresence>
      <div className="container mx-auto px-4 py-7 max-w-7xl space-y-5">

        {/* ── 1. HEADER ─────────────────────────────────────────────────────── */}
        <motion.div initial={{ opacity:0, y:-10 }} animate={{ opacity:1, y:0 }} className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-1 flex-wrap">
              <Building2 className="h-5 w-5 text-primary shrink-0" />
              <h1 className="text-xl font-bold text-foreground">Hospital Operations</h1>
              <span className="text-[10px] font-semibold bg-primary/10 text-primary border border-primary/20 rounded-full px-2 py-0.5">City Hospital · Pune</span>
              {emergencyMode && (
                <Badge className="bg-red-100 text-red-700 border-red-300 text-xs animate-pulse gap-1">
                  <AlertCircle className="h-3 w-3" />Emergency Active
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground pl-7">
              Monitor blood requests, donor verification, inventory and emergency coordination
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" onClick={() => setShowCreateReq(true)} className="h-8 gap-1.5 text-xs">
              <Plus className="h-3.5 w-3.5" />New Request
            </Button>
            <Button size="sm" variant="outline" onClick={() => setShowCreateCamp(true)} className="h-8 gap-1.5 text-xs">
              <Tent className="h-3.5 w-3.5" />Create Camp
            </Button>
            <Button size="sm" variant="outline" onClick={() => { setActiveTab("donors"); }} className="h-8 gap-1.5 text-xs">
              <ShieldCheck className="h-3.5 w-3.5" />Verify Donors
            </Button>
            <Button size="sm" variant="outline" onClick={() => setShowAddInv(true)} className="h-8 gap-1.5 text-xs">
              <Package className="h-3.5 w-3.5" />Add Stock
            </Button>
            <Button
              size="sm"
              variant={emergencyMode ? "destructive" : "outline"}
              onClick={() => { setEmergencyMode(e => !e); toast({ title: emergencyMode ? "Emergency mode deactivated" : "⚠️ Emergency mode activated — critical requests prioritised" }); }}
              className={`h-8 gap-1.5 text-xs transition-all duration-200 ${emergencyMode ? "shadow-[0_0_0_3px_rgba(239,68,68,0.25)] ring-1 ring-red-400" : "hover:border-red-300 hover:text-red-600"}`}
            >
              <Zap className={`h-3.5 w-3.5 ${emergencyMode ? "animate-pulse" : ""}`} />
              {emergencyMode ? "Deactivate Emergency" : "Emergency Mode"}
            </Button>
            <Button size="sm" variant="ghost" className="relative h-8 text-muted-foreground" onClick={() => setShowNotifs(true)}>
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && <span className="absolute -top-0.5 -right-0.5 bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">{unreadCount}</span>}
            </Button>
          </div>
        </motion.div>

        {/* ── 2. ALERTS ─────────────────────────────────────────────────────── */}
        <AlertPanel items={alertItems} onAction={(tab) => setActiveTab(tab)} emergencyMode={emergencyMode} />

        {/* ── 3. KPI CARDS ──────────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {([
            { label:"Total Requests",   value:stats.total,           icon:ClipboardList, color:"text-foreground",  bg:"bg-muted/60"   },
            { label:"Active",           value:stats.active,           icon:Activity,      color:"text-amber-600",   bg:"bg-amber-50"   },
            { label:"Fulfilled",        value:stats.fulfilled,        icon:CheckCircle,   color:"text-emerald-600", bg:"bg-emerald-50" },
            { label:"Blood Units",      value:stats.totalUnits,       icon:Droplets,      color:"text-primary",     bg:"bg-primary/10" },
            { label:"Verified Donors",  value:stats.verifiedDonors,   icon:UserCheck,     color:"text-blue-600",    bg:"bg-blue-50"    },
            { label:"Expiring Soon",    value:stats.expiringSoon,     icon:Clock,         color:"text-orange-600",  bg:"bg-orange-50"  },
            { label:"Upcoming Camps",   value:upcomingCampsCount,     icon:Tent,          color:"text-violet-600",  bg:"bg-violet-50"  },
          ] as const).map(({ label, value, icon:Icon, color, bg }, i) => (
            <motion.div key={label} initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.04 }}>
              <Card className={`${bg} border-0 shadow-none cursor-default`}>
                <CardContent className="p-3 flex items-center gap-2">
                  <Icon className={`h-5 w-5 ${color} shrink-0`} />
                  <div>
                    <p className={`text-lg font-black leading-none ${color}`}><CountUp target={value} /></p>
                    <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">{label}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* ── 4. TABS ────────────────────────────────────────────────────────── */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="flex-wrap h-auto gap-0.5">
            <TabsTrigger value="overview"   className="text-xs">Live Feed</TabsTrigger>
            <TabsTrigger value="requests"   className="text-xs">Requests</TabsTrigger>
            <TabsTrigger value="inventory"  className="text-xs">Inventory</TabsTrigger>
            <TabsTrigger value="donors"     className="text-xs flex items-center gap-1">
              Verify Donors {pendingVerify > 0 && <span className="ml-0.5 bg-amber-500 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center">{pendingVerify}</span>}
            </TabsTrigger>
            <TabsTrigger value="camps"      className="text-xs">Camps</TabsTrigger>
            <TabsTrigger value="analytics"  className="text-xs">Analytics</TabsTrigger>
            <TabsTrigger value="nearby"     className="text-xs">Nearby Support</TabsTrigger>
          </TabsList>

          {/* ══ LIVE FEED ══════════════════════════════════════════════════════ */}
          <TabsContent value="overview" className="mt-4">
            <Card>
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Activity className="h-4 w-4 text-primary" />Live Request Feed
                  </CardTitle>
                  <CardDescription className="text-xs">Incoming requests — act directly from this view</CardDescription>
                </div>
                <span className="flex items-center gap-1.5 text-xs text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />Live
                </span>
              </CardHeader>
              <CardContent className="pt-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Blood</TableHead>
                      <TableHead>Units</TableHead>
                      <TableHead>Urgency</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Time</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <AnimatePresence>
                      {[...requests.slice(0, 8)].sort((a,b) => {
                        if (!emergencyMode) return 0;
                        const urgOrd = { critical:0, urgent:1, normal:2 };
                        return urgOrd[a.urgency] - urgOrd[b.urgency];
                      }).map(r => (
                        <motion.tr key={r.id} initial={{ opacity:0, x:-6 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0 }}
                          className={`hover:bg-muted/30 transition-colors ${r.urgency==="critical"&&r.status!=="fulfilled"?"border-l-2 border-l-red-400":""} ${emergencyMode&&r.urgency==="critical"?"bg-red-50/60":""}`}>
                          <TableCell>
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono font-bold text-primary text-sm">{r.bloodGroup}</span>
                              {emergencyMode && r.urgency === "critical" && r.status !== "fulfilled" && (
                                <span className="text-[9px] font-bold bg-red-100 text-red-700 border border-red-200 rounded px-1 py-0.5 leading-none">HIGH PRIORITY</span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-muted-foreground text-sm">{r.units}u</TableCell>
                          <TableCell><Badge className={`text-[11px] ${urgencyStyles[r.urgency]}`}>{r.urgency}</Badge></TableCell>
                          <TableCell><Badge className={`text-[11px] ${statusStyles[r.status]}`}>{r.status.replace("_"," ")}</Badge></TableCell>
                          <TableCell className="text-xs text-muted-foreground max-w-[100px] truncate">{r.location}</TableCell>
                          <TableCell className="text-xs text-muted-foreground">{timeAgo(r.createdAt)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex gap-1 justify-end">
                              <Button size="sm" variant="ghost" className="h-7 px-2 text-[11px] gap-1" onClick={() => setDetailReq(r)}><Eye className="h-3 w-3" />View</Button>
                              {(r.status==="pending"||r.status==="matched") && <>
                                <Button size="sm" variant="ghost" className="h-7 px-2 text-[11px] gap-1 text-violet-600 hover:text-violet-700" onClick={() => handleAssign(r.id)}><Send className="h-3 w-3" />Assign</Button>
                                <Button size="sm" variant="ghost" className="h-7 px-2 text-[11px] gap-1 text-orange-600 hover:text-orange-700" onClick={() => { setForwardReqId(r.id); setShowForward(true); }}><ArrowRightLeft className="h-3 w-3" />Forward</Button>
                              </>}
                              {r.status==="matched"&&<Button size="sm" variant="ghost" className="h-7 px-2 text-[11px] gap-1 text-emerald-600 hover:text-emerald-700" onClick={() => handleFulfill(r.id)}><CheckCircle className="h-3 w-3" />Fulfill</Button>}
                            </div>
                          </TableCell>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Camps Preview — 2 nearest upcoming camps */}
            {(() => {
              const upcoming = camps.filter(c => c.status === "upcoming").sort((a,b)=>a.date.localeCompare(b.date)).slice(0,2);
              if (upcoming.length === 0) return null;
              return (
                <Card>
                  <CardHeader className="pb-2 flex flex-row items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2 text-base"><Tent className="h-4 w-4 text-primary" />Upcoming Donation Camps</CardTitle>
                      <CardDescription className="text-xs">Next scheduled camps — {camps.filter(c=>c.status==="upcoming").length} total upcoming</CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="h-7 text-[11px] gap-1" onClick={() => setShowCreateCamp(true)}><Plus className="h-3 w-3" />Create</Button>
                      <Button size="sm" variant="ghost" className="h-7 text-[11px] gap-1 text-primary" onClick={() => setActiveTab("camps")}><Eye className="h-3 w-3" />View All</Button>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="grid sm:grid-cols-2 gap-3">
                      {upcoming.map(c => {
                        const regPct = Math.min(100, Math.round((c.registered/c.targetUnits)*100));
                        const daysUntil = Math.ceil((new Date(c.date).getTime()-Date.now())/86400000);
                        return (
                          <div key={c.id} className={`rounded-xl border p-4 hover:shadow-sm transition-shadow ${c.isOwn ? "border-primary/20 bg-primary/[0.02]" : "border-border"}`}>
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <p className="text-sm font-semibold text-foreground leading-tight">{c.title}</p>
                                <p className="text-[11px] text-muted-foreground">{c.organizer}</p>
                              </div>
                              {c.isOwn && <span className="text-[9px] font-bold text-primary bg-primary/10 border border-primary/20 rounded px-1 py-0.5 shrink-0">MY CAMP</span>}
                            </div>
                            <div className="space-y-1 mb-2">
                              <p className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3 shrink-0" /><span className="truncate">{c.location}</span></p>
                              <p className="text-xs text-muted-foreground flex items-center gap-1"><CalendarDays className="h-3 w-3 shrink-0" />{c.date} · <span className="text-primary font-medium">{daysUntil === 0 ? "Today" : `in ${daysUntil}d`}</span></p>
                            </div>
                            <div className="h-1 bg-muted rounded-full overflow-hidden mb-2">
                              <div className="h-full bg-primary rounded-full" style={{ width:`${regPct}%` }} />
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] text-muted-foreground">{c.registered}/{c.targetUnits} registered</span>
                              <Button size="sm" variant="ghost" className="h-6 px-2 text-[10px] text-primary" onClick={() => { setDetailCamp(c); }}>Details →</Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              );
            })()}
          </TabsContent>
          <TabsContent value="requests" className="mt-4">
            <Card>
              <CardHeader className="pb-3 flex flex-row items-center justify-between gap-3 flex-wrap">
                <div>
                  <CardTitle className="text-base">Request Management</CardTitle>
                  <CardDescription className="text-xs">{requests.length} total · Assign, forward, or fulfil requests</CardDescription>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <Select value={reqStatusFilter} onValueChange={v => setReqStatusFilter(v as RequestStatus | "all")}>
                    <SelectTrigger className="h-7 text-xs w-36 border-border">
                      <Filter className="h-3 w-3 mr-1 text-muted-foreground" />
                      <SelectValue placeholder="All Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="matched">Matched</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="forwarded">Forwarded</SelectItem>
                      <SelectItem value="fulfilled">Fulfilled</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button size="sm" onClick={() => setShowCreateReq(true)} className="h-8 gap-1.5 text-xs">
                    <Plus className="h-3.5 w-3.5" />New Request
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Blood</TableHead>
                      <TableHead>Units</TableHead>
                      <TableHead>Urgency</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Forwarded To</TableHead>
                      <TableHead>Time</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {[...requests]
                      .filter(r => reqStatusFilter === "all" ? true : r.status === reqStatusFilter)
                      .sort((a, b) => {
                        if (!emergencyMode) return 0;
                        const ord = { critical:0, urgent:1, normal:2 };
                        return ord[a.urgency] - ord[b.urgency];
                      })
                      .map(r => (
                      <TableRow key={r.id} className={`hover:bg-muted/30 ${r.urgency==="critical"&&r.status!=="fulfilled"?"border-l-2 border-l-red-400":""} ${emergencyMode&&r.urgency==="critical"&&r.status!=="fulfilled"?"bg-red-50/40":""}`}>
                        <TableCell className="font-mono text-xs text-muted-foreground">{r.id}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <span className="font-mono font-bold text-primary">{r.bloodGroup}</span>
                            {emergencyMode && r.urgency === "critical" && r.status !== "fulfilled" && (
                              <span className="text-[8px] font-bold bg-red-100 text-red-700 border border-red-200 rounded px-1 leading-none">HP</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">{r.units}u</TableCell>
                        <TableCell><Badge className={`text-[11px] ${urgencyStyles[r.urgency]}`}>{r.urgency}</Badge></TableCell>
                        <TableCell><Badge className={`text-[11px] ${statusStyles[r.status]}`}>{r.status.replace("_"," ")}</Badge></TableCell>
                        <TableCell className="text-xs text-muted-foreground max-w-[90px] truncate">{r.location || "—"}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{r.forwardedTo ?? "—"}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{timeAgo(r.createdAt)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex gap-1 justify-end">
                            <Button size="sm" variant="ghost" className="h-7 px-2 text-[11px]" onClick={() => setDetailReq(r)}><Eye className="h-3 w-3" /></Button>
                            {(r.status==="pending"||r.status==="matched") && <>
                              <Button size="sm" variant="ghost" className="h-7 px-2 text-[11px] text-orange-600" onClick={() => { setForwardReqId(r.id); setShowForward(true); }}><ArrowRightLeft className="h-3 w-3" /></Button>
                              <Button size="sm" variant="ghost" className="h-7 px-2 text-[11px] text-emerald-600" onClick={() => handleFulfill(r.id)}><CheckCircle className="h-3 w-3" /></Button>
                              <Button size="sm" variant="ghost" className="h-7 px-2 text-[11px] text-red-500"    onClick={() => handleCancel(r.id)}><XCircle className="h-3 w-3" /></Button>
                            </>}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {requests.filter(r => reqStatusFilter === "all" ? true : r.status === reqStatusFilter).length === 0 && (
                  <div className="text-center py-8 text-muted-foreground text-sm">No requests match the selected filter.</div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ══ INVENTORY ══════════════════════════════════════════════════════ */}
          <TabsContent value="inventory" className="mt-4 space-y-4">
            {/* Blood group tiles */}
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {inventory.map(i => (
                <div key={i.bloodGroup} className={`p-3 rounded-xl text-center border cursor-default transition-shadow hover:shadow-sm ${i.units<10?"border-red-300 bg-red-50":i.units<20?"border-amber-300 bg-amber-50":"border-border bg-muted/30"}`}>
                  <p className="font-mono font-bold text-primary text-xs">{i.bloodGroup}</p>
                  <p className={`text-2xl font-black mt-1 ${i.units<10?"text-red-600":i.units<20?"text-amber-600":"text-foreground"}`}>{i.units}</p>
                  <p className="text-[10px] text-muted-foreground">{i.units<10?"critical":i.units<20?"low":"ok"}</p>
                </div>
              ))}
            </div>

            {/* Table */}
            <Card>
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base">Stock Management</CardTitle>
                  <CardDescription className="text-xs">Items below 20 units are flagged · Below 10 are critical</CardDescription>
                </div>
                <Button size="sm" onClick={() => setShowAddInv(true)} className="h-8 gap-1.5 text-xs"><Plus className="h-3.5 w-3.5" />Add Stock</Button>
              </CardHeader>
              <CardContent className="pt-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Blood Group</TableHead>
                      <TableHead>Units</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Expires In</TableHead>
                      <TableHead>Updated</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {inventory.map(i => (
                      <TableRow key={i.bloodGroup} className={i.units<10?"border-l-2 border-l-red-400":i.units<20?"border-l-2 border-l-amber-400":""}>
                        <TableCell><span className="font-mono font-bold text-primary">{i.bloodGroup}</span></TableCell>
                        <TableCell><span className={`font-bold ${i.units<10?"text-red-600":i.units<20?"text-amber-600":"text-foreground"}`}>{i.units}</span></TableCell>
                        <TableCell>
                          {i.units<10  ? <Badge className="bg-red-100 text-red-700 border-red-200 text-xs">Critical</Badge>
                          :i.units<20  ? <Badge className="bg-amber-100 text-amber-700 border-amber-200 text-xs">Low</Badge>
                          : <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 text-xs">OK</Badge>}
                        </TableCell>
                        <TableCell className={`text-xs ${(i.expiryDays??99)<=5?"text-red-600 font-semibold":""}`}>{i.expiryDays ? `${i.expiryDays}d` : "—"}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{timeAgo(i.lastUpdated)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex gap-1 justify-end">
                            <Button size="sm" variant="ghost" className="h-7 gap-1 text-[11px]" onClick={() => { setInvForm({ bloodGroup:i.bloodGroup, units:0 }); setEditInvItem(i); setShowAddInv(true); }}><Edit className="h-3 w-3" />Edit</Button>
                            <Button size="sm" variant="ghost" className="h-7 text-[11px] text-red-500 hover:text-red-600" onClick={() => deleteInventory(i.bloodGroup)}><Trash2 className="h-3 w-3" /></Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ══ DONOR VERIFICATION ═════════════════════════════════════════════ */}
          <TabsContent value="donors" className="mt-4">
            <Card>
              <CardHeader className="pb-3 flex flex-row items-center justify-between gap-3 flex-wrap">
                <div>
                  <CardTitle className="text-base flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" />Donor Verification Queue</CardTitle>
                  <CardDescription className="text-xs">{pendingVerify} pending · Review documents and approve or reject donor eligibility</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
                    <Input
                      placeholder="Search donor…"
                      value={donorSearch}
                      onChange={e => setDonorSearch(e.target.value)}
                      className="pl-6 h-7 text-xs w-36"
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                {/* Status filter pills */}
                <div className="flex gap-1.5 mb-3 flex-wrap">
                  {(["all","pending","verified","rejected","ineligible"] as const).map(f => {
                    const count = f === "all" ? donorQueue.length : donorQueue.filter(d=>d.verifyStatus===f).length;
                    const active = donorStatusFilter === f;
                    return (
                      <button key={f}
                        onClick={() => setDonorStatusFilter(f)}
                        className={`text-[11px] px-2.5 py-1 rounded-full border transition-all capitalize font-medium ${active ? "bg-primary text-primary-foreground border-primary" : "bg-background text-muted-foreground border-border hover:border-primary/40 hover:text-foreground"}`}>
                        {f === "all" ? "All" : f} <span className={`ml-0.5 ${active ? "opacity-80" : "opacity-60"}`}>{count}</span>
                      </button>
                    );
                  })}
                </div>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Blood Group</TableHead>
                      <TableHead>City</TableHead>
                      <TableHead>Documents</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Submitted</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {donorQueue
                      .filter(d => donorStatusFilter === "all" ? true : d.verifyStatus === donorStatusFilter)
                      .filter(d => !donorSearch || d.name.toLowerCase().includes(donorSearch.toLowerCase()) || d.bloodGroup.toLowerCase().includes(donorSearch.toLowerCase()) || d.city.toLowerCase().includes(donorSearch.toLowerCase()))
                      .map(d => (
                      <TableRow key={d.id} className={`hover:bg-muted/30 ${d.verifyStatus==="pending"?"border-l-2 border-l-amber-400":d.verifyStatus==="verified"?"border-l-2 border-l-emerald-400":""}`}>
                        <TableCell className="font-medium">{d.name}</TableCell>
                        <TableCell><span className="font-mono font-bold text-primary">{d.bloodGroup}</span></TableCell>
                        <TableCell className="text-muted-foreground text-sm">{d.city}</TableCell>
                        <TableCell>
                          {d.docStatus === "uploaded"
                            ? <Badge className="bg-blue-100 text-blue-700 border-blue-200 text-xs gap-1"><CheckCircle className="h-3 w-3" />Uploaded</Badge>
                            : <Badge className="bg-red-100 text-red-700 border-red-200 text-xs gap-1"><AlertTriangle className="h-3 w-3" />Missing</Badge>}
                        </TableCell>
                        <TableCell><Badge className={`text-xs ${verifyStyles[d.verifyStatus]}`}>{d.verifyStatus}</Badge></TableCell>
                        <TableCell className="text-xs text-muted-foreground">{timeAgo(d.submittedAt)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex gap-1 justify-end">
                            <Button size="sm" variant="ghost" className="h-7 px-2 text-[11px]" onClick={() => setDetailDonor(d)}><Eye className="h-3 w-3" /></Button>
                            {d.verifyStatus === "pending" && <>
                              <Button size="sm" variant="ghost" className="h-7 px-2 text-[11px] text-emerald-600 hover:text-emerald-700" onClick={() => updateDonorStatus(d.id,"verified")}><ThumbsUp className="h-3 w-3" /></Button>
                              <Button size="sm" variant="ghost" className="h-7 px-2 text-[11px] text-red-500 hover:text-red-600" onClick={() => updateDonorStatus(d.id,"rejected")}><ThumbsDown className="h-3 w-3" /></Button>
                              <Button size="sm" variant="ghost" className="h-7 px-2 text-[11px] text-gray-500" onClick={() => updateDonorStatus(d.id,"ineligible")}><UserX className="h-3 w-3" /></Button>
                            </>}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {donorQueue
                  .filter(d => donorStatusFilter === "all" ? true : d.verifyStatus === donorStatusFilter)
                  .filter(d => !donorSearch || d.name.toLowerCase().includes(donorSearch.toLowerCase()) || d.bloodGroup.toLowerCase().includes(donorSearch.toLowerCase()) || d.city.toLowerCase().includes(donorSearch.toLowerCase())).length === 0 && (
                  <div className="text-center py-8 text-muted-foreground text-sm">No donors match your search.</div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ══ CAMPS ══════════════════════════════════════════════════════════ */}
          <TabsContent value="camps" className="mt-4 space-y-4">

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-foreground">Donation Camp Management</h3>
                <p className="text-xs text-muted-foreground">Organise, view, and coordinate blood donation drives</p>
              </div>
              <Button size="sm" onClick={() => setShowCreateCamp(true)} className="h-8 gap-1.5 text-xs self-start sm:self-auto">
                <Plus className="h-3.5 w-3.5" />Create New Camp
              </Button>
            </div>

            {/* Filter bar */}
            <div className="flex flex-wrap items-center gap-2">
              {(["all","mine","network"] as const).map(f => (
                <button key={f} onClick={() => setCampFilter(f)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-all font-medium ${campFilter===f?"bg-primary text-primary-foreground border-primary":"bg-background text-muted-foreground border-border hover:border-primary/40 hover:text-foreground"}`}>
                  {f==="all"?"All Camps":f==="mine"?"My Camps":"Network Camps"}
                  <span className={`ml-1.5 text-[10px] ${campFilter===f?"opacity-80":"opacity-60"}`}>
                    ({f==="all"?camps.length:f==="mine"?camps.filter(c=>c.isOwn).length:camps.filter(c=>c.isNetwork).length})
                  </span>
                </button>
              ))}
              <div className="ml-auto">
                <Select value={campStatusFilter} onValueChange={v => setCampStatusFilter(v as CampStatus | "all")}>
                  <SelectTrigger className="h-7 text-xs w-32 border-border">
                    <SelectValue placeholder="All Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="upcoming">Upcoming</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Camp grid */}
            {(() => {
              const filtered = camps
                .filter(c => campFilter === "all" ? true : campFilter === "mine" ? c.isOwn : c.isNetwork)
                .filter(c => campStatusFilter === "all" ? true : c.status === campStatusFilter)
                .sort((a,b) => a.date.localeCompare(b.date));

              if (filtered.length === 0) return (
                <div className="text-center py-16 text-muted-foreground">
                  <Tent className="h-10 w-10 mx-auto mb-3 opacity-30" />
                  <p className="text-sm font-medium">No camps found</p>
                  <p className="text-xs mt-1">Try adjusting filters or create a new camp</p>
                  <Button size="sm" className="mt-4 gap-1.5 text-xs h-8" onClick={() => setShowCreateCamp(true)}>
                    <Plus className="h-3.5 w-3.5" />Create Camp
                  </Button>
                </div>
              );

              return (
                <AnimatePresence>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filtered.map((c, idx) => {
                      const regPct = Math.min(100, Math.round((c.registered / c.targetUnits) * 100));
                      const daysUntil = Math.ceil((new Date(c.date).getTime() - Date.now()) / 86400000);
                      const startingSoon = daysUntil >= 0 && daysUntil <= 7;
                      return (
                        <motion.div key={c.id} initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay:idx*0.04 }}>
                          <Card className={`h-full hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 ${c.isOwn ? "ring-1 ring-primary/20 border-primary/15" : ""}`}>
                            <CardContent className="p-5 flex flex-col h-full">
                              {/* Card header */}
                              <div className="flex items-start justify-between mb-3 gap-2">
                                <div className="flex items-center gap-2.5">
                                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${c.isOwn ? "bg-primary/10" : "bg-blue-50"}`}>
                                    <Tent className={`h-4 w-4 ${c.isOwn ? "text-primary" : "text-blue-600"}`} />
                                  </div>
                                  <div className="min-w-0">
                                    <h4 className="font-semibold text-foreground text-sm leading-tight line-clamp-2">{c.title}</h4>
                                    <p className="text-[11px] text-muted-foreground mt-0.5">{c.organizer}</p>
                                  </div>
                                </div>
                                <div className="flex flex-col items-end gap-1 shrink-0">
                                  <Badge className={`text-[10px] px-1.5 ${campStyles[c.status]}`}>{c.status}</Badge>
                                  {c.isOwn && <span className="text-[9px] font-bold text-primary bg-primary/10 border border-primary/20 rounded px-1 py-0.5">MY CAMP</span>}
                                  {c.isNetwork && <span className="text-[9px] font-bold text-blue-600 bg-blue-50 border border-blue-200 rounded px-1 py-0.5">NETWORK</span>}
                                  {startingSoon && c.status === "upcoming" && <span className="text-[9px] font-bold text-amber-700 bg-amber-50 border border-amber-200 rounded px-1 py-0.5">SOON</span>}
                                </div>
                              </div>

                              {/* Details */}
                              <div className="space-y-1.5 mb-3">
                                <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                                  <MapPin className="h-3 w-3 shrink-0 text-muted-foreground/60" />
                                  <span className="truncate">{c.location}</span>
                                </p>
                                <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                                  <CalendarDays className="h-3 w-3 shrink-0 text-muted-foreground/60" />
                                  {c.date} · {c.time}
                                  {daysUntil >= 0 && <span className="text-primary font-medium ml-1">({daysUntil === 0 ? "Today" : `in ${daysUntil}d`})</span>}
                                </p>
                              </div>

                              {/* Target blood groups */}
                              <div className="flex flex-wrap gap-1 mb-3">
                                {c.targetGroups.slice(0,6).map(g => (
                                  <span key={g} className="font-mono text-[10px] bg-primary/8 text-primary px-1.5 py-0.5 rounded border border-primary/15">{g}</span>
                                ))}
                                {c.targetGroups.length > 6 && <span className="text-[10px] text-muted-foreground self-center">+{c.targetGroups.length-6} more</span>}
                              </div>

                              {/* Registration progress */}
                              <div className="mt-auto">
                                <div className="flex items-center justify-between text-xs mb-1.5">
                                  <span className="text-muted-foreground">Registration Progress</span>
                                  <span className={`font-semibold ${regPct >= 80 ? "text-emerald-600" : regPct >= 50 ? "text-amber-600" : "text-muted-foreground"}`}>
                                    {c.registered}/{c.targetUnits} ({regPct}%)
                                  </span>
                                </div>
                                <div className="h-1.5 bg-muted rounded-full overflow-hidden mb-3">
                                  <motion.div
                                    className={`h-full rounded-full ${regPct >= 80 ? "bg-emerald-500" : regPct >= 50 ? "bg-amber-400" : "bg-primary"}`}
                                    initial={{ width:0 }} animate={{ width:`${regPct}%` }} transition={{ duration:0.6 }}
                                  />
                                </div>

                                {/* Actions */}
                                <div className="flex gap-1.5">
                                  <Button size="sm" variant="outline" className="flex-1 h-7 text-[11px] gap-1" onClick={() => setDetailCamp(c)}>
                                    <Eye className="h-3 w-3" />View Details
                                  </Button>
                                  {c.isOwn && c.status === "upcoming" && (
                                    <Button size="sm" variant="ghost" className="h-7 px-2 text-[11px] text-muted-foreground" onClick={() => setDetailCamp(c)}>
                                      <Edit className="h-3 w-3" />
                                    </Button>
                                  )}
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </motion.div>
                      );
                    })}
                  </div>
                </AnimatePresence>
              );
            })()}
          </TabsContent>

          {/* ══ ANALYTICS ══════════════════════════════════════════════════════ */}
          <TabsContent value="analytics" className="mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {/* Insight chips — blend local state + backend analytics */}
              <div className="md:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  {
                    label:"Total Requests",
                    value: hospAnalytics ? String(hospAnalytics.totalRequests) : String(requests.length),
                    color:"text-primary", bg:"bg-primary/10",
                  },
                  {
                    label:"Fulfilment Rate",
                    value: hospAnalytics && hospAnalytics.totalRequests > 0
                      ? `${Math.round((hospAnalytics.fulfilledRequests / hospAnalytics.totalRequests) * 100)}%`
                      : requests.length ? `${Math.round((stats.fulfilled/requests.length)*100)}%` : "0%",
                    color:"text-emerald-600", bg:"bg-emerald-50",
                  },
                  {
                    label:"Critical Requests",
                    value: hospAnalytics
                      ? String(hospAnalytics.requestsByUrgency?.critical ?? 0)
                      : String(requests.filter(r=>r.urgency==="critical").length),
                    color:"text-red-600", bg:"bg-red-50",
                  },
                  {
                    label:"Donors Verified",
                    value: hospAnalytics
                      ? String(hospAnalytics.donorVerificationCounts?.["verified"] ?? 0)
                      : String(donorQueue.filter(d=>d.verifyStatus==="verified").length),
                    color:"text-amber-600", bg:"bg-amber-50",
                  },
                ].map(({ label, value, color, bg }) => (
                  <div key={label} className={`${bg} rounded-xl p-3.5 border-0`}>
                    <p className="text-[11px] text-muted-foreground">{label}</p>
                    <p className={`text-lg font-black mt-0.5 ${color}`}>{value}</p>
                  </div>
                ))}
              </div>

              {/* Requests by blood group */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex gap-2 items-center text-base"><BarChart2 className="h-4 w-4 text-primary" />Requests by Blood Group</CardTitle>
                </CardHeader>
                <CardContent className="pt-0 space-y-2">
                  {bloodTypes.map(bg => {
                    const count = requests.filter(r => r.bloodGroup === bg).length;
                    const pct   = requests.length ? Math.round((count/requests.length)*100) : 0;
                    return (
                      <div key={bg}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="font-mono font-semibold text-primary w-8">{bg}</span>
                          <span className="text-muted-foreground">{count} ({pct}%)</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                          <motion.div className="h-full bg-primary rounded-full" initial={{ width:0 }} animate={{ width:`${pct}%` }} transition={{ duration:0.6 }} />
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>

              {/* Fulfillment status */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex gap-2 items-center text-base"><TrendingUp className="h-4 w-4 text-primary" />Fulfillment Breakdown</CardTitle>
                </CardHeader>
                <CardContent className="pt-0 space-y-3">
                  {(["pending","matched","in_progress","forwarded","fulfilled","cancelled"] as RequestStatus[]).map(s => {
                    const count = requests.filter(r => r.status === s).length;
                    const pct   = requests.length ? Math.round((count/requests.length)*100) : 0;
                    const barColors: Record<RequestStatus,string> = { pending:"bg-amber-400", matched:"bg-blue-400", in_progress:"bg-violet-400", forwarded:"bg-orange-400", fulfilled:"bg-emerald-500", cancelled:"bg-gray-300" };
                    return (
                      <div key={s}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="capitalize font-medium">{s.replace("_"," ")}</span>
                          <span className="text-muted-foreground">{count}</span>
                        </div>
                        <div className="h-2 rounded-full bg-muted overflow-hidden">
                          <motion.div className={`h-full rounded-full ${barColors[s]}`} initial={{ width:0 }} animate={{ width:`${pct}%` }} transition={{ duration:0.7 }} />
                        </div>
                      </div>
                    );
                  })}
                  <div className="pt-2 border-t text-xs text-muted-foreground">
                    Fulfilment rate: <span className="font-bold text-foreground">{requests.length ? Math.round((stats.fulfilled/requests.length)*100) : 0}%</span>
                  </div>
                </CardContent>
              </Card>

              {/* Inventory health */}
              <Card className="md:col-span-2">
                <CardHeader className="pb-3">
                  <CardTitle className="flex gap-2 items-center text-base"><Droplets className="h-4 w-4 text-primary" />Inventory Health</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                    {inventory.map(i => (
                      <div key={i.bloodGroup} className={`p-3 rounded-lg text-center border ${i.units<10?"border-red-200 bg-red-50":i.units<20?"border-amber-200 bg-amber-50":"border-border bg-muted/30"}`}>
                        <p className="font-mono font-bold text-primary text-xs">{i.bloodGroup}</p>
                        <p className={`text-2xl font-black mt-1 ${i.units<10?"text-red-600":i.units<20?"text-amber-600":"text-foreground"}`}>{i.units}</p>
                        <p className="text-[10px] text-muted-foreground">units</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* ══ NEARBY SUPPORT ═════════════════════════════════════════════════ */}
          <TabsContent value="nearby" className="mt-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-0.5">Nearby Hospital Network</h3>
                <p className="text-xs text-muted-foreground">Forward requests or coordinate blood transfer · Sorted by distance</p>
              </div>
              {emergencyMode && (
                <Badge className="bg-red-100 text-red-700 border-red-300 text-xs gap-1 animate-pulse">
                  <Zap className="h-3 w-3" />Emergency — prioritise nearest
                </Badge>
              )}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {NEARBY_HOSPITALS.map((h, idx) => {
                // Derive fulfillment capability against active pending requests
                const pendingReqs = requests.filter(r => (r.status === "pending" || r.status === "matched") && !r.forwardedTo);
                const canFulfill  = pendingReqs.filter(r => h.available.includes(r.bloodGroup)).length;
                const fullMatch   = canFulfill >= pendingReqs.length && pendingReqs.length > 0;

                const fulfillLabel = pendingReqs.length === 0
                  ? { text:"No Pending Requests", style:"bg-gray-100 text-gray-500 border-gray-200" }
                  : fullMatch
                  ? { text:"Can Fulfill All",     style:"bg-emerald-100 text-emerald-700 border-emerald-200" }
                  : canFulfill > 0
                  ? { text:`Partial Match (${canFulfill}/${pendingReqs.length})`, style:"bg-amber-100 text-amber-700 border-amber-200" }
                  : { text:"Unavailable",          style:"bg-red-100 text-red-600 border-red-200" };

                return (
                  <Card key={h.name} className={`transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 ${h.recommended ? "ring-1 ring-primary/30 border-primary/20" : ""}`}>
                    <CardContent className="p-5">
                      {/* Header row */}
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${h.recommended ? "bg-primary/10" : "bg-blue-50"}`}>
                            <Building2 className={`h-5 w-5 ${h.recommended ? "text-primary" : "text-blue-600"}`} />
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <p className="text-sm font-semibold text-foreground">{h.name}</p>
                              {h.recommended && idx === 0 && (
                                <span className="text-[9px] font-bold bg-primary/10 text-primary border border-primary/20 rounded px-1 py-0.5 leading-none">RECOMMENDED</span>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                              <MapPin className="h-3 w-3" />{h.distance}
                              <span className="mx-1">·</span>
                              <Clock className="h-3 w-3" />ETA {h.eta}
                            </p>
                          </div>
                        </div>
                        <Badge className={`text-xs ${fulfillLabel.style}`}>{fulfillLabel.text}</Badge>
                      </div>

                      {/* Blood types */}
                      <div className="mb-3">
                        <p className="text-[11px] text-muted-foreground mb-1.5">Available blood types</p>
                        <div className="flex flex-wrap gap-1">
                          {h.available.map(bg => (
                            <span key={bg} className={`font-mono text-[11px] px-1.5 py-0.5 rounded border ${
                              requests.some(r=>r.bloodGroup===bg&&(r.status==="pending"||r.status==="matched"))
                                ? "bg-primary/15 text-primary border-primary/30 font-bold"
                                : "bg-primary/8 text-primary/70 border-primary/15"
                            }`}>{bg}</span>
                          ))}
                        </div>
                        {canFulfill > 0 && (
                          <p className="text-[11px] text-emerald-600 mt-1.5 font-medium">
                            ✓ Best match for {canFulfill} current request{canFulfill > 1 ? "s" : ""}
                          </p>
                        )}
                      </div>

                      {/* Footer */}
                      <div className="flex items-center justify-between pt-2 border-t border-border">
                        <span className="text-xs text-muted-foreground">{h.phone}</span>
                        <Button
                          size="sm"
                          variant={h.recommended ? "default" : "outline"}
                          className="h-7 text-[11px] gap-1.5 font-medium"
                          onClick={() => { setForwardTarget(h.name); setActiveTab("requests"); toast({ title:`Selected ${h.name} · Now choose a request to forward` }); }}
                        >
                          <ArrowRightLeft className="h-3 w-3" />Forward Request
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Quick transfer insight */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><Zap className="h-4 w-4 text-amber-500" />Quick Transfer Insight</CardTitle>
                <CardDescription className="text-xs">Nearest hospitals that can cover current critical shortages</CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-2">
                  {inventory.filter(i=>i.units<10).map(i => {
                    const covering = NEARBY_HOSPITALS.filter(h => h.available.includes(i.bloodGroup));
                    return covering.length > 0 ? (
                      <div key={i.bloodGroup} className="flex items-center justify-between py-2 border-b last:border-0">
                        <div className="flex items-center gap-2">
                          <Badge className="bg-red-100 text-red-700 border-red-200 text-xs font-mono">{i.bloodGroup}</Badge>
                          <span className="text-xs text-muted-foreground">critical — {i.units}u remaining</span>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-medium text-foreground">{covering[0].name}</p>
                          <p className="text-[11px] text-muted-foreground">{covering[0].distance} · ETA {covering[0].eta}</p>
                        </div>
                      </div>
                    ) : null;
                  })}
                  {inventory.filter(i=>i.units<10).length === 0 && (
                    <p className="text-sm text-muted-foreground italic">No critical shortages at this time.</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* ══ ANALYTICS SNAPSHOT (always visible below tabs) ══════════════════ */}
        <div className="pt-2">
          <div className="flex items-center gap-2 mb-4">
            <BarChart2 className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold text-foreground">Analytics Snapshot</h2>
            <span className="text-xs text-muted-foreground">· Live summary across all requests and inventory</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

            {/* Insight mini-cards — 2 rows of 4 */}
            <div className="md:col-span-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(() => {
                const sorted = bloodTypes.map(bg => ({ bg, c:requests.filter(r=>r.bloodGroup===bg).length })).sort((a,b)=>b.c-a.c);
                const topGroup     = sorted[0]?.c > 0 ? sorted[0].bg : "—";
                const critShortage = inventory.filter(i=>i.units<10).map(i=>i.bloodGroup).join(", ") || "None";
                const topFulfilled = (() => {
                  const f = bloodTypes.map(bg => ({ bg, c:requests.filter(r=>r.bloodGroup===bg&&r.status==="fulfilled").length })).sort((a,b)=>b.c-a.c);
                  return f[0]?.c > 0 ? f[0].bg : "—";
                })();
                const rate = requests.length ? Math.round((stats.fulfilled/requests.length)*100) : 0;
                const totalRegistered = camps.filter(c=>c.status==="upcoming"||c.status==="active").reduce((s,c)=>s+c.registered,0);
                return [
                  { label:"Most Requested",      value:topGroup,              color:"text-primary",     bg:"bg-primary/8"   },
                  { label:"Top Fulfilled Group",  value:topFulfilled,          color:"text-emerald-600", bg:"bg-emerald-50"  },
                  { label:"Current Shortage",     value:critShortage,          color:"text-red-600",     bg:"bg-red-50"      },
                  { label:"Fulfilment Rate",       value:`${rate}%`,            color:"text-blue-600",    bg:"bg-blue-50"     },
                  { label:"Upcoming Camps",        value:String(upcomingCampsCount), color:"text-violet-600",  bg:"bg-violet-50"   },
                  { label:"Camp Registrations",    value:String(totalRegistered),    color:"text-teal-600",    bg:"bg-teal-50"     },
                  { label:"Pending Verification",  value:String(donorQueue.filter(d=>d.verifyStatus==="pending").length), color:"text-amber-600", bg:"bg-amber-50" },
                  { label:"Verified Donors",       value:String(stats.verifiedDonors), color:"text-blue-600", bg:"bg-blue-50" },
                ].map(({ label, value, color, bg }) => (
                  <div key={label} className={`${bg} rounded-xl p-3`}>
                    <p className="text-[10px] text-muted-foreground">{label}</p>
                    <p className={`text-base font-black mt-0.5 ${color}`}>{value}</p>
                  </div>
                ));
              })()}
            </div>

            {/* Bar chart — requests by blood group */}
            <Card className="md:col-span-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><BarChart2 className="h-4 w-4 text-primary" />Requests by Blood Group</CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-1.5">
                  {bloodTypes.map(bg => {
                    const count = requests.filter(r => r.bloodGroup === bg).length;
                    const max   = Math.max(...bloodTypes.map(b => requests.filter(r=>r.bloodGroup===b).length), 1);
                    const pct   = Math.round((count/max)*100);
                    const isTop = count === max && count > 0;
                    return (
                      <div key={bg} className="flex items-center gap-2">
                        <span className={`font-mono text-xs w-7 shrink-0 ${isTop ? "text-primary font-bold" : "text-muted-foreground"}`}>{bg}</span>
                        <div className="flex-1 h-5 bg-muted/60 rounded overflow-hidden relative">
                          <motion.div
                            className={`h-full rounded ${isTop ? "bg-primary" : "bg-primary/40"}`}
                            initial={{ width:0 }}
                            animate={{ width:`${pct}%` }}
                            transition={{ duration:0.7, ease:"easeOut" }}
                          />
                          {count > 0 && (
                            <span className="absolute inset-0 flex items-center px-2 text-[10px] font-semibold text-white/90 mix-blend-normal">{count}</span>
                          )}
                        </div>
                        <span className="text-[11px] text-muted-foreground w-6 text-right shrink-0">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Donut-style status distribution */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><TrendingUp className="h-4 w-4 text-primary" />Status Distribution</CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                {/* SVG donut */}
                {(() => {
                  const segments: { status: RequestStatus; label: string; color: string }[] = [
                    { status:"pending",   label:"Pending",    color:"#F59E0B" },
                    { status:"matched",   label:"Matched",    color:"#3B82F6" },
                    { status:"fulfilled", label:"Fulfilled",  color:"#10B981" },
                    { status:"forwarded", label:"Forwarded",  color:"#F97316" },
                    { status:"cancelled", label:"Cancelled",  color:"#9CA3AF" },
                  ];
                  const total = requests.length || 1;
                  let cumPct = 0;
                  const R = 36; const C = 2 * Math.PI * R;
                  return (
                    <div className="flex items-center gap-4">
                      <svg width="88" height="88" viewBox="0 0 88 88" className="shrink-0">
                        <circle cx="44" cy="44" r={R} fill="none" stroke="hsl(210,15%,92%)" strokeWidth="10" />
                        {segments.map(s => {
                          const count = requests.filter(r=>r.status===s.status).length;
                          const pct   = count / total;
                          const dash  = pct * C;
                          const offset= C * (1 - cumPct) + C * 0.25; // rotate -90deg
                          cumPct += pct;
                          return count > 0 ? (
                            <circle key={s.status} cx="44" cy="44" r={R} fill="none"
                              stroke={s.color} strokeWidth="10"
                              strokeDasharray={`${dash} ${C}`}
                              strokeDashoffset={offset}
                              strokeLinecap="butt"
                            />
                          ) : null;
                        })}
                        <text x="44" y="44" textAnchor="middle" dominantBaseline="central" className="text-xs font-black" fontSize="13" fontWeight="900" fill="currentColor">
                          {total}
                        </text>
                      </svg>
                      <div className="space-y-1.5 flex-1 min-w-0">
                        {segments.map(s => {
                          const count = requests.filter(r=>r.status===s.status).length;
                          return (
                            <div key={s.status} className="flex items-center justify-between gap-1">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span className="w-2 h-2 rounded-full shrink-0" style={{ background:s.color }} />
                                <span className="text-[11px] text-muted-foreground capitalize truncate">{s.label}</span>
                              </div>
                              <span className="text-[11px] font-semibold text-foreground shrink-0">{count}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}
              </CardContent>
            </Card>

            {/* Camps activity overview */}
            <Card className="md:col-span-3">
              <CardHeader className="pb-2 flex flex-row items-center justify-between">
                <CardTitle className="text-sm flex items-center gap-2"><Tent className="h-4 w-4 text-violet-600" />Donation Camp Activity</CardTitle>
                <Button size="sm" variant="ghost" className="h-7 text-xs gap-1 text-primary" onClick={() => setActiveTab("camps")}>
                  <Eye className="h-3 w-3" />View All Camps
                </Button>
              </CardHeader>
              <CardContent className="pt-0">
                {camps.filter(c => c.status !== "cancelled").length === 0 ? (
                  <p className="text-sm text-muted-foreground italic">No active camps.</p>
                ) : (
                  <div className="space-y-2">
                    {camps
                      .filter(c => c.status !== "cancelled")
                      .sort((a,b) => a.date.localeCompare(b.date))
                      .slice(0, 4)
                      .map(c => {
                        const regPct = Math.min(100, Math.round((c.registered / c.targetUnits) * 100));
                        const daysUntil = Math.ceil((new Date(c.date).getTime() - Date.now()) / 86400000);
                        return (
                          <div key={c.id} className="flex items-center gap-3 py-2 border-b last:border-0">
                            <div className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 ${c.isOwn ? "bg-primary/10" : "bg-blue-50"}`}>
                              <Tent className={`h-3.5 w-3.5 ${c.isOwn ? "text-primary" : "text-blue-500"}`} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="text-xs font-semibold text-foreground truncate">{c.title}</p>
                                {c.isOwn && <span className="text-[9px] font-bold text-primary bg-primary/10 border border-primary/20 rounded px-1 shrink-0">MY</span>}
                              </div>
                              <p className="text-[11px] text-muted-foreground">{c.organizer} · {c.date}{daysUntil >= 0 ? ` · in ${daysUntil}d` : ""}</p>
                            </div>
                            <div className="text-right shrink-0">
                              <p className="text-xs font-semibold text-foreground">{c.registered}/{c.targetUnits}</p>
                              <div className="w-16 h-1 bg-muted rounded-full overflow-hidden mt-1">
                                <div className={`h-full rounded-full ${regPct >= 80 ? "bg-emerald-500" : "bg-primary"}`} style={{ width:`${regPct}%` }} />
                              </div>
                            </div>
                            <Badge className={`text-[10px] shrink-0 ${campStyles[c.status]}`}>{c.status}</Badge>
                          </div>
                        );
                      })}
                    {camps.filter(c => c.status !== "cancelled").length > 4 && (
                      <button onClick={() => setActiveTab("camps")} className="text-xs text-primary font-medium hover:underline pt-1">
                        +{camps.filter(c => c.status !== "cancelled").length - 4} more camps →
                      </button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

          </div>
        </div>

      </div>

      {/* ══ DIALOGS ══════════════════════════════════════════════════════════════ */}

      {/* Create Request */}
      <Dialog open={showCreateReq} onOpenChange={setShowCreateReq}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Plus className="h-5 w-5 text-primary" />Create Blood Request</DialogTitle>
            <DialogDescription>Matching runs automatically on submit.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Blood Group</label>
                <Select value={reqForm.bloodGroup} onValueChange={v => setReqForm(f=>({...f,bloodGroup:v as BloodType}))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{bloodTypes.map(b=><SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Units</label>
                <Input type="number" min={1} value={reqForm.units} onChange={e=>setReqForm(f=>({...f,units:Math.max(1,+e.target.value)}))} />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Urgency</label>
              <Select value={reqForm.urgency} onValueChange={v=>setReqForm(f=>({...f,urgency:v as UrgencyLevel}))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Ward / Location *</label>
              <Input placeholder="e.g. ICU Ward 3" value={reqForm.location} onChange={e=>setReqForm(f=>({...f,location:e.target.value}))} />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Notes</label>
              <Input placeholder="Additional notes…" value={reqForm.notes} onChange={e=>setReqForm(f=>({...f,notes:e.target.value}))} />
            </div>
            <div className="flex gap-3 pt-1">
              <Button className="flex-1" onClick={handleCreateRequest}>Submit &amp; Match</Button>
              <Button variant="outline" className="flex-1" onClick={()=>setShowCreateReq(false)}>Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add / Edit Inventory */}
      <Dialog open={showAddInv} onOpenChange={v=>{setShowAddInv(v);if(!v)setEditInvItem(null);}}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Package className="h-5 w-5 text-primary" />{editInvItem?"Update":"Add"} Inventory</DialogTitle>
            <DialogDescription>Add units to an existing blood group stock.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Blood Group</label>
              <Select value={invForm.bloodGroup} onValueChange={v=>setInvForm(f=>({...f,bloodGroup:v as BloodType}))} disabled={!!editInvItem}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{bloodTypes.map(b=><SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Units to Add</label>
              <Input type="number" min={1} value={invForm.units||""} placeholder="0" onChange={e=>setInvForm(f=>({...f,units:Math.max(0,+e.target.value)}))} />
            </div>
            <div className="flex gap-3 pt-1">
              <Button className="flex-1" onClick={handleAddInventory}>Add Units</Button>
              <Button variant="outline" className="flex-1" onClick={()=>{setShowAddInv(false);setEditInvItem(null);}}>Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Create Camp */}
      <Dialog open={showCreateCamp} onOpenChange={setShowCreateCamp}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Tent className="h-5 w-5 text-primary" />Create New Donation Camp</DialogTitle>
            <DialogDescription>Set up a blood donation drive. The camp will appear immediately in Upcoming Camps.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Camp Title *</label>
              <Input placeholder="e.g. City Blood Drive 2026" value={campForm.title} onChange={e=>setCampForm(f=>({...f,title:e.target.value}))} />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Venue / Location *</label>
              <Input placeholder="Full venue name and address" value={campForm.location} onChange={e=>setCampForm(f=>({...f,location:e.target.value}))} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Date *</label>
                <Input type="date" value={campForm.date} onChange={e=>setCampForm(f=>({...f,date:e.target.value}))} />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Time</label>
                <Input placeholder="09:00 – 17:00" value={campForm.time} onChange={e=>setCampForm(f=>({...f,time:e.target.value}))} />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">
                Target Blood Groups
                <span className="ml-1 text-muted-foreground/70">(click to select · blank = all groups)</span>
              </label>
              <div className="flex flex-wrap gap-1.5 p-2.5 border border-border rounded-md bg-muted/20 min-h-[44px]">
                {bloodTypes.map(bg => {
                  const selected = campForm.targetGroups.includes(bg);
                  return (
                    <button key={bg} type="button"
                      onClick={() => setCampForm(f => ({
                        ...f,
                        targetGroups: selected
                          ? f.targetGroups.filter(g=>g!==bg)
                          : [...f.targetGroups, bg]
                      }))}
                      className={`font-mono text-xs px-2 py-1 rounded border transition-all ${selected ? "bg-primary text-primary-foreground border-primary" : "bg-background text-muted-foreground border-border hover:border-primary/40"}`}>
                      {bg}
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Target Donor Count</label>
              <Input type="number" min={10} value={campForm.targetUnits} onChange={e=>setCampForm(f=>({...f,targetUnits:Math.max(1,+e.target.value)}))} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Contact Person</label>
                <Input placeholder="Coordinator name" value={campForm.contactPerson} onChange={e=>setCampForm(f=>({...f,contactPerson:e.target.value}))} />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Contact Phone</label>
                <Input placeholder="+91-XXXXX-XXXXX" value={campForm.contactPhone} onChange={e=>setCampForm(f=>({...f,contactPhone:e.target.value}))} />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Description</label>
              <Textarea placeholder="Brief description of the camp, purpose, or target audience…" rows={2} value={campForm.description} onChange={e=>setCampForm(f=>({...f,description:e.target.value}))} />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Notes / Facilities</label>
              <Input placeholder="Parking, refreshments, special instructions…" value={campForm.notes} onChange={e=>setCampForm(f=>({...f,notes:e.target.value}))} />
            </div>
            <div className="flex gap-3 pt-1">
              <Button className="flex-1 gap-1.5" onClick={handleCreateCamp}><Tent className="h-4 w-4" />Create Camp</Button>
              <Button variant="outline" className="flex-1" onClick={()=>setShowCreateCamp(false)}>Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Camp Detail */}
      <Dialog open={!!detailCamp} onOpenChange={v=>!v&&setDetailCamp(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Tent className="h-5 w-5 text-primary" />Camp Details</DialogTitle>
            <DialogDescription>Full information for this donation camp</DialogDescription>
          </DialogHeader>
          {detailCamp && (
            <div className="space-y-4 pt-1">
              {/* Status + badges */}
              <div className="flex items-center gap-2 flex-wrap">
                <Badge className={`text-xs ${campStyles[detailCamp.status]}`}>{detailCamp.status}</Badge>
                {detailCamp.isOwn && <Badge className="bg-primary/10 text-primary border-primary/20 text-xs">My Camp</Badge>}
                {detailCamp.isNetwork && <Badge className="bg-blue-100 text-blue-700 border-blue-200 text-xs">Network Camp</Badge>}
                {(() => {
                  const d = Math.ceil((new Date(detailCamp.date).getTime()-Date.now())/86400000);
                  return d >= 0 && d <= 7 && detailCamp.status === "upcoming"
                    ? <Badge className="bg-amber-100 text-amber-700 border-amber-200 text-xs">{d === 0 ? "Today" : `Starting in ${d}d`}</Badge>
                    : null;
                })()}
              </div>

              {/* Title & organizer */}
              <div className="p-4 rounded-xl bg-primary/[0.04] border border-primary/10">
                <h3 className="font-bold text-foreground text-base mb-1">{detailCamp.title}</h3>
                <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5" />Organized by: <span className="font-medium text-foreground">{detailCamp.organizer}</span>
                </p>
              </div>

              {/* Key details grid */}
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { label:"Date",      value:detailCamp.date },
                  { label:"Time",      value:detailCamp.time },
                  { label:"Location",  value:detailCamp.location },
                  { label:"City",      value:detailCamp.city || "Pune" },
                ].map(({ label, value }) => (
                  <div key={label} className="p-3 rounded-lg bg-muted/30">
                    <p className="text-xs text-muted-foreground mb-0.5">{label}</p>
                    <p className="text-sm font-semibold">{value}</p>
                  </div>
                ))}
              </div>

              {/* Target blood groups */}
              <div className="p-3 rounded-lg border">
                <p className="text-xs text-muted-foreground mb-2">Target Blood Groups</p>
                <div className="flex flex-wrap gap-1.5">
                  {detailCamp.targetGroups.map(g => (
                    <span key={g} className="font-mono text-xs bg-primary/10 text-primary border border-primary/20 px-2 py-1 rounded font-semibold">{g}</span>
                  ))}
                </div>
              </div>

              {/* Registration progress */}
              <div className="p-3 rounded-lg border">
                <div className="flex justify-between text-xs mb-2">
                  <span className="font-medium">Registration Progress</span>
                  <span className="font-bold text-foreground">{detailCamp.registered} / {detailCamp.targetUnits} donors</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-primary rounded-full"
                    initial={{ width:0 }}
                    animate={{ width:`${Math.min(100,Math.round((detailCamp.registered/detailCamp.targetUnits)*100))}%` }}
                    transition={{ duration:0.7 }}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1.5">{Math.min(100,Math.round((detailCamp.registered/detailCamp.targetUnits)*100))}% of target reached</p>
              </div>

              {/* Contact */}
              {(detailCamp.contactPerson || detailCamp.contactPhone) && (
                <div className="p-3 rounded-lg border flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground mb-0.5">Contact Person</p>
                    <p className="text-sm font-semibold">{detailCamp.contactPerson || "—"}</p>
                  </div>
                  {detailCamp.contactPhone && (
                    <p className="text-sm font-medium text-primary">{detailCamp.contactPhone}</p>
                  )}
                </div>
              )}

              {/* Description */}
              {detailCamp.description && (
                <div className="p-3 rounded-lg bg-muted/30">
                  <p className="text-xs text-muted-foreground mb-1">Description</p>
                  <p className="text-sm leading-relaxed">{detailCamp.description}</p>
                </div>
              )}

              {/* Notes */}
              {detailCamp.notes && (
                <div className="p-3 rounded-lg bg-muted/30">
                  <p className="text-xs text-muted-foreground mb-1">Notes &amp; Facilities</p>
                  <p className="text-sm">{detailCamp.notes}</p>
                </div>
              )}

              {/* Actions for own camps */}
              {detailCamp.isOwn && detailCamp.status === "upcoming" && (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Button className="gap-2 bg-emerald-600 hover:bg-emerald-700" onClick={()=>handleMarkCampComplete(detailCamp.id)}>
                    <CheckCircle className="h-4 w-4" />Mark Complete
                  </Button>
                  <Button variant="outline" className="gap-2 text-red-600 border-red-200 hover:bg-red-50" onClick={()=>handleCancelCamp(detailCamp.id)}>
                    <XCircle className="h-4 w-4" />Cancel Camp
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Request Detail */}
      <Dialog open={!!detailReq} onOpenChange={v=>!v&&setDetailReq(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Eye className="h-5 w-5 text-primary" />Request Details</DialogTitle>
          </DialogHeader>
          {detailReq && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { label:"Request ID",  value:detailReq.id },
                  { label:"Blood Group", value:detailReq.bloodGroup },
                  { label:"Units",       value:`${detailReq.units} units` },
                  { label:"Urgency",     value:detailReq.urgency },
                  { label:"Ward",        value:detailReq.location },
                  { label:"Created",     value:timeAgo(detailReq.createdAt) },
                ].map(({label,value}) => (
                  <div key={label} className="p-3 rounded-lg bg-muted/30">
                    <p className="text-xs text-muted-foreground mb-0.5">{label}</p>
                    <p className="text-sm font-semibold capitalize">{value}</p>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg border">
                <span className="text-sm font-medium">Status</span>
                <Badge className={`text-xs ${statusStyles[detailReq.status]}`}>{detailReq.status.replace("_"," ")}</Badge>
              </div>
              {detailReq.forwardedTo && (
                <div className="p-3 rounded-lg bg-orange-50 border border-orange-200">
                  <p className="text-xs text-orange-700 font-medium">Forwarded to: {detailReq.forwardedTo}</p>
                </div>
              )}
              {detailReq.notes && (
                <div className="p-3 rounded-lg bg-muted/30">
                  <p className="text-xs text-muted-foreground mb-0.5">Notes</p>
                  <p className="text-sm">{detailReq.notes}</p>
                </div>
              )}
              <div>
                <p className="text-sm font-semibold mb-2 flex items-center gap-1.5"><Users className="h-4 w-4 text-primary" />Matched Donors</p>
                {detailReq.matchedDonors.length > 0
                  ? <div className="flex flex-wrap gap-1.5">{detailReq.matchedDonors.map(d=><Badge key={d} variant="outline" className="text-xs">{d}</Badge>)}</div>
                  : <p className="text-sm text-muted-foreground italic">No donors matched yet</p>}
              </div>
              <div className="p-3 rounded-lg border flex items-center justify-between">
                <span className="text-sm font-medium flex items-center gap-1.5"><Package className="h-4 w-4 text-primary" />Inventory Match</span>
                <span className="font-bold">{detailReq.matchedInventoryUnits} / {detailReq.units} units</span>
              </div>
              {(detailReq.status==="pending"||detailReq.status==="matched"||detailReq.status==="in_progress") && (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Button className="gap-2 bg-emerald-600 hover:bg-emerald-700" onClick={()=>handleFulfill(detailReq.id)}><CheckCircle className="h-4 w-4" />Mark Fulfilled</Button>
                  <Button variant="outline" className="gap-2 text-orange-600 border-orange-200 hover:bg-orange-50" onClick={()=>{setForwardReqId(detailReq.id);setShowForward(true);}}><ArrowRightLeft className="h-4 w-4" />Forward</Button>
                  <Button variant="outline" className="gap-2 text-red-600 border-red-200 hover:bg-red-50 col-span-2" onClick={()=>handleCancel(detailReq.id)}><XCircle className="h-4 w-4" />Cancel Request</Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Donor Detail */}
      <Dialog open={!!detailDonor} onOpenChange={v=>!v&&setDetailDonor(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><UserCheck className="h-5 w-5 text-primary" />Donor Review</DialogTitle>
            <DialogDescription>Review document status and approve or reject eligibility.</DialogDescription>
          </DialogHeader>
          {detailDonor && (
            <div className="space-y-4 pt-1">
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { label:"Name",       value:detailDonor.name },
                  { label:"Blood Group",value:detailDonor.bloodGroup },
                  { label:"City",       value:detailDonor.city },
                  { label:"Submitted",  value:timeAgo(detailDonor.submittedAt) },
                ].map(({label,value}) => (
                  <div key={label} className="p-3 rounded-lg bg-muted/30">
                    <p className="text-xs text-muted-foreground mb-0.5">{label}</p>
                    <p className="text-sm font-semibold">{value}</p>
                  </div>
                ))}
              </div>
              <div className="p-3 rounded-lg border flex items-center justify-between">
                <span className="text-sm font-medium">Document Upload</span>
                {detailDonor.docStatus==="uploaded"
                  ? <Badge className="bg-blue-100 text-blue-700 border-blue-200 text-xs">Uploaded</Badge>
                  : <Badge className="bg-red-100 text-red-700 border-red-200 text-xs">Missing</Badge>}
              </div>
              <div className="p-3 rounded-lg border flex items-center justify-between">
                <span className="text-sm font-medium">Current Status</span>
                <Badge className={`text-xs ${verifyStyles[detailDonor.verifyStatus]}`}>{detailDonor.verifyStatus}</Badge>
              </div>
              {detailDonor.verifyStatus === "pending" && (
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <Button className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-sm" onClick={()=>updateDonorStatus(detailDonor.id,"verified")}><ThumbsUp className="h-4 w-4" />Approve</Button>
                  <Button variant="outline" className="gap-1.5 text-red-600 border-red-200 hover:bg-red-50 text-sm" onClick={()=>updateDonorStatus(detailDonor.id,"rejected")}><ThumbsDown className="h-4 w-4" />Reject</Button>
                  <Button variant="outline" className="gap-1.5 text-gray-500 text-sm" onClick={()=>updateDonorStatus(detailDonor.id,"ineligible")}><UserX className="h-4 w-4" />Ineligible</Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Forward Request */}
      <Dialog open={showForward} onOpenChange={setShowForward}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><ArrowRightLeft className="h-5 w-5 text-primary" />Forward Request</DialogTitle>
            <DialogDescription>Forward request {forwardReqId} to a nearby hospital.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Forward To</label>
              <Select value={forwardTarget} onValueChange={setForwardTarget}>
                <SelectTrigger><SelectValue placeholder="Select hospital…" /></SelectTrigger>
                <SelectContent>{NEARBY_HOSPITALS.map(h=><SelectItem key={h.name} value={h.name}>{h.name} · {h.distance}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="flex gap-3 pt-1">
              <Button className="flex-1" onClick={handleForward}>Confirm Forward</Button>
              <Button variant="outline" className="flex-1" onClick={()=>setShowForward(false)}>Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Notifications */}
      <Dialog open={showNotifs} onOpenChange={setShowNotifs}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="flex items-center gap-2"><Bell className="h-5 w-5 text-primary" />Notifications
                {unreadCount > 0 && <span className="bg-primary text-primary-foreground text-[10px] font-bold rounded-full px-1.5 py-0.5 ml-1">{unreadCount}</span>}
              </DialogTitle>
              <Button size="sm" variant="ghost" className="text-xs h-7" onClick={markAllRead}>Mark all read</Button>
            </div>
          </DialogHeader>
          <div className="space-y-1.5 max-h-[28rem] overflow-y-auto pr-1">
            {notifications.length === 0 && (
              <p className="text-center text-sm text-muted-foreground py-8">No notifications yet.</p>
            )}
            {notifications.map(n => {
              const iconMap: Record<AppNotification["type"], { icon: React.ReactNode; color: string; bg: string }> = {
                request:   { icon:<Activity className="h-3.5 w-3.5"/>,    color:"text-amber-600",  bg:"bg-amber-50 border-amber-200"   },
                match:     { icon:<CheckCircle className="h-3.5 w-3.5"/>, color:"text-blue-600",   bg:"bg-blue-50 border-blue-200"     },
                fulfilled: { icon:<Star className="h-3.5 w-3.5"/>,        color:"text-emerald-600",bg:"bg-emerald-50 border-emerald-200"},
                alert:     { icon:<AlertTriangle className="h-3.5 w-3.5"/>,color:"text-red-600",   bg:"bg-red-50 border-red-200"       },
                camp:      { icon:<Tent className="h-3.5 w-3.5"/>,         color:"text-violet-600", bg:"bg-violet-50 border-violet-200" },
                verify:    { icon:<ShieldCheck className="h-3.5 w-3.5"/>, color:"text-teal-600",   bg:"bg-teal-50 border-teal-200"     },
              };
              const meta = iconMap[n.type];
              return (
                <div key={n.id}
                  className={`flex gap-3 p-3 rounded-lg border transition-colors cursor-default ${n.read ? "bg-muted/10 border-border opacity-75" : `${meta.bg}`}`}
                  onClick={() => setNotifications(prev => prev.map(x => x.id === n.id ? { ...x, read:true } : x))}
                >
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${n.read ? "bg-muted" : "bg-white/80"}`}>
                    <span className={meta.color}>{meta.icon}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm leading-snug ${n.read ? "text-muted-foreground" : "text-foreground font-medium"}`}>{n.message}</p>
                    <div className="flex items-center justify-between mt-1">
                      <p className="text-xs text-muted-foreground">{timeAgo(n.time)}</p>
                      {n.action && <span className={`text-xs font-semibold ${meta.color}`}>{n.action}</span>}
                    </div>
                  </div>
                  {!n.read && <span className="w-2 h-2 rounded-full bg-primary shrink-0 mt-2" />}
                </div>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default HospitalDashboard;
