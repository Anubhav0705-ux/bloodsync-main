import { hospitalService } from "@/services/hospitalService";
import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Card, CardContent, CardHeader, CardTitle, CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  Activity, AlertTriangle, Droplets, Users, CheckCircle, Clock,
  Plus, Package, Eye, XCircle, RefreshCw, Bell, BarChart2,
  Zap, TrendingUp, Trash2, Edit,
} from "lucide-react";
import { bloodTypes, BloodType } from "@/services/mockData";

// ─── Types ─────────────────────────────────────────────────────────────────────

type UrgencyLevel = "normal" | "urgent" | "critical";
type RequestStatus = "pending" | "matched" | "fulfilled" | "cancelled";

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
}

interface InventoryItem {
  bloodGroup: BloodType;
  units: number;
  lastUpdated: Date;
}

interface AppNotification {
  id: string;
  type: "request" | "match" | "fulfilled" | "alert";
  message: string;
  time: Date;
  read: boolean;
}

interface MatchResult {
  donors: string[];
  inventoryUnits: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function urgencyColor(u: UrgencyLevel) {
  if (u === "critical") return "bg-red-100 text-red-700 border-red-200";
  if (u === "urgent")   return "bg-amber-100 text-amber-700 border-amber-200";
  return "bg-blue-100 text-blue-700 border-blue-200";
}

function statusColor(s: RequestStatus) {
  if (s === "fulfilled")  return "bg-emerald-100 text-emerald-700 border-emerald-200";
  if (s === "matched")    return "bg-blue-100 text-blue-700 border-blue-200";
  if (s === "cancelled")  return "bg-gray-100 text-gray-500 border-gray-200";
  return "bg-amber-100 text-amber-700 border-amber-200";
}

function timeAgo(d: Date) {
  const sec = Math.floor((Date.now() - d.getTime()) / 1000);
  if (sec < 60) return `${sec}s ago`;
  if (sec < 3600) return `${Math.floor(sec / 60)}m ago`;
  return `${Math.floor(sec / 3600)}h ago`;
}

// ─── Animated Count ───────────────────────────────────────────────────────────

function CountUp({ target }: { target: number }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (target === 0) { setVal(0); return; }
    const step = Math.ceil(target / 24);
    const id = setInterval(() => {
      setVal(v => {
        if (v + step >= target) { clearInterval(id); return target; }
        return v + step;
      });
    }, 40);
    return () => clearInterval(id);
  }, [target]);
  return <>{val}</>;
}

// ─── Seed data ────────────────────────────────────────────────────────────────

function buildInitialInventory(): InventoryItem[] {
  return bloodTypes.map((bg) => ({
    bloodGroup: bg,
    units: 0,
    lastUpdated: new Date(),
  }));
}

const SEED_REQUESTS: HospRequest[] = [
  { id: "REQ-001", bloodGroup: "O-",  units: 3, urgency: "critical", location: "ICU Ward 2",   notes: "Post-trauma surgery",  status: "pending",   createdAt: new Date(Date.now()-8*60000),   matchedDonors: [], matchedInventoryUnits: 0 },
  { id: "REQ-002", bloodGroup: "A+",  units: 2, urgency: "urgent",   location: "Block B ICU",  notes: "",                     status: "matched",   createdAt: new Date(Date.now()-35*60000),  matchedDonors: ["Arjun Mehta", "Priya Sharma"], matchedInventoryUnits: 2 },
  { id: "REQ-003", bloodGroup: "B+",  units: 1, urgency: "normal",   location: "Maternity",    notes: "Scheduled C-section",  status: "fulfilled", createdAt: new Date(Date.now()-2*3600000), matchedDonors: ["Riya Nair"], matchedInventoryUnits: 1 },
];

// const SEED_DONORS = [
//   { id: "D-001", name: "Arjun Mehta",  bloodGroup: "A+", city: "Pune",    available: true  },
//   { id: "D-002", name: "Priya Sharma", bloodGroup: "O+", city: "Mumbai",  available: true  },
//   { id: "D-003", name: "Riya Nair",    bloodGroup: "B+", city: "Pune",    available: false },
//   { id: "D-004", name: "Karan Das",    bloodGroup: "AB-",city: "Nashik",  available: true  },
// ];

// ─── Main Component ────────────────────────────────────────────────────────────

const HospitalDashboard = () => {
  const { toast } = useToast();

  // ── State ──────────────────────────────────────────────────────────────────
  const [requests, setRequests] = useState<HospRequest[]>([]);
  const [inventory, setInventory]       = useState<InventoryItem[]>(buildInitialInventory);
  const [donors, setDonors] = useState<
  { id: string; name: string; bloodGroup: BloodType; city: string; available: boolean }[]
  >([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const [activeTab, setActiveTab]       = useState("overview");
  const [detailReq, setDetailReq]       = useState<HospRequest | null>(null);
  const [showCreateReq, setShowCreateReq] = useState(false);
  const [showAddInv,    setShowAddInv]    = useState(false);
  const [showNotifs,    setShowNotifs]    = useState(false);
  const [editInvItem,   setEditInvItem]   = useState<InventoryItem | null>(null);
  const [tick, setTick] = useState(0);

  // ── Form state ─────────────────────────────────────────────────────────────
  const [reqForm, setReqForm] = useState({ bloodGroup: "A+" as BloodType, units: 1, urgency: "normal" as UrgencyLevel, location: "", notes: "" });
  const [invForm, setInvForm] = useState({ bloodGroup: "A+" as BloodType, units: 0 });

  // ── Real-time tick ─────────────────────────────────────────────────────────
  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 15000);
    return () => clearInterval(id);
  }, []);

  // Simulate a new request arriving occasionally
  // useEffect(() => {
  //   if (tick > 0 && tick % 4 === 0) {
  //     const groups: BloodType[] = ["O+", "B-", "AB+"];
  //     const urgencies: UrgencyLevel[] = ["normal", "urgent", "critical"];
  //     const newReq: HospRequest = {
  //       id: `REQ-${String(requests.length + 1).padStart(3, "0")}`,
  //       bloodGroup: groups[tick % groups.length],
  //       units: (tick % 3) + 1,
  //       urgency: urgencies[tick % urgencies.length],
  //       location: "Emergency Ward",
  //       notes: "Auto-simulated request",
  //       status: "pending",
  //       createdAt: new Date(),
  //       matchedDonors: [],
  //       matchedInventoryUnits: 0,
  //     };
  //     setRequests(prev => [newReq, ...prev]);
  //     addNotification("request", `New ${newReq.urgency} request for ${newReq.bloodGroup} (${newReq.units}u)`);
  //   }
  // }, [tick]); // eslint-disable-line

  useEffect(() => {
  const fetchRequests = async () => {
    try {
      const data = await hospitalService.getRequests();

      const mapped: HospRequest[] = data.map((r) => ({
        id: r._id,
        bloodGroup: r.bloodGroup as BloodType,
        units: r.unitsRequired,
        urgency: r.urgency,
        location: r.location || "",
        notes: r.notes || "",
        status:
          r.status === "in_progress"
            ? "matched"
            : (r.status as "pending" | "matched" | "fulfilled" | "cancelled"),
        createdAt: new Date(r.createdAt),
        matchedDonors: r.matchedDonors || [],
        matchedInventoryUnits: 0,
      }));

      setRequests(mapped);
    } catch (err) {
      console.error("Failed to fetch requests:", err);
    }
  };

  fetchRequests();
}, []);

useEffect(() => {
  const fetchInventory = async () => {
    try {
      const data = await hospitalService.getInventory();

      const mapped: InventoryItem[] = bloodTypes.map((bg) => ({
        bloodGroup: bg,
        units: data.inventory?.[bg] ?? 0,
        lastUpdated: new Date(),
      }));

      setInventory(mapped);
    } catch (err) {
      console.error("Failed to fetch inventory:", err);
    }
  };

  fetchInventory();
}, []);

useEffect(() => {
  const fetchVerifiedDonors = async () => {
    try {
      const data = await hospitalService.getVerifiedDonors();

      const mapped = data.map((d) => ({
        id: d._id,
        name: d.userId?.name || "Unknown",
        bloodGroup: (d.bloodGroup || "O+") as BloodType,
        city: d.userId?.city || "",
        available: true,
      }));

      setDonors(mapped);
    } catch (err) {
      console.error("Failed to fetch verified donors:", err);
    }
  };

  fetchVerifiedDonors();
}, []);

  // ── Matching engine ─────────────────────────────────────────────────────────
  const runMatching = useCallback((req: HospRequest, inv: InventoryItem[], dons: typeof donors): MatchResult => {
    const matchedDonors = dons
      .filter(d => d.available && d.bloodGroup === req.bloodGroup)
      .map(d => d.name);
    const invEntry = inv.find(i => i.bloodGroup === req.bloodGroup);
    const inventoryUnits = invEntry ? Math.min(invEntry.units, req.units) : 0;
    return { donors: matchedDonors, inventoryUnits };
  }, []);

  // ── Notifications helper ───────────────────────────────────────────────────
  const addNotification = (type: AppNotification["type"], message: string) => {
    setNotifications(prev => [
      { id: `N-${Date.now()}`, type, message, time: new Date(), read: false },
      ...prev,
    ]);
  };

  // ── Stats ──────────────────────────────────────────────────────────────────
  const stats = useMemo(() => ({
    total:      requests.length,
    active:     requests.filter(r => r.status === "pending" || r.status === "matched").length,
    fulfilled:  requests.filter(r => r.status === "fulfilled").length,
    totalUnits: inventory.reduce((s, i) => s + i.units, 0),
    donors:     donors.length,
  }), [requests, inventory, donors]);

  const unreadCount = notifications.filter(n => !n.read).length;

  // ── Low stock alerts ───────────────────────────────────────────────────────
  const lowStock = inventory.filter(i => i.units < 20);

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleCreateRequest = async () => {
  if (!reqForm.location) {
    toast({ title: "Location required", variant: "destructive" });
    return;
  }

  try {
    const result = await hospitalService.createRequest({
      patientName: "Patient",
      bloodGroup: reqForm.bloodGroup,
      unitsRequired: reqForm.units,
      urgency: reqForm.urgency,
      location: reqForm.location,
      notes: reqForm.notes,
    });

    const r = result.request;

    const newReq: HospRequest = {
      id: r._id,
      bloodGroup: r.bloodGroup as BloodType,
      units: r.unitsRequired,
      urgency: r.urgency,
      location: r.location || "",
      notes: r.notes || "",
      status:
        r.status === "in_progress"
          ? "matched"
          : (r.status as "pending" | "matched" | "fulfilled" | "cancelled"),
      createdAt: new Date(r.createdAt),
      matchedDonors: r.matchedDonors || [],
      matchedInventoryUnits: 0,
    };

    setRequests((prev) => [newReq, ...prev]);

    toast({
      title: "✅ Request created",
      description: `Saved to backend successfully`,
    });

    setShowCreateReq(false);
    setReqForm({
      bloodGroup: "A+" as BloodType,
      units: 1,
      urgency: "normal" as UrgencyLevel,
      location: "",
      notes: "",
    });
  } catch (err) {
    toast({
      title: "Failed to create request",
      description: err instanceof Error ? err.message : "Server error",
      variant: "destructive",
    });
  }
};

  const handleAddInventory = async () => {
  if (invForm.units <= 0) {
    toast({ title: "Units must be > 0", variant: "destructive" });
    return;
  }

  try {
    const existing = inventory.find((i) => i.bloodGroup === invForm.bloodGroup);
    const newUnits = (existing?.units || 0) + invForm.units;

    await hospitalService.updateInventory({
      bloodGroup: invForm.bloodGroup,
      units: newUnits,
    });

    setInventory((prev) =>
      prev.map((i) =>
        i.bloodGroup === invForm.bloodGroup
          ? { ...i, units: newUnits, lastUpdated: new Date() }
          : i
      )
    );

    toast({ title: "Inventory updated" });
    setShowAddInv(false);
    setInvForm({ bloodGroup: "A+" as BloodType, units: 0 });
    setEditInvItem(null);
  } catch (err) {
    toast({
      title: "Failed to update inventory",
      description: err instanceof Error ? err.message : "Server error",
      variant: "destructive",
    });
  }
};


  const handleFulfill = async (id: string) => {
  try {
    await hospitalService.updateRequestStatus(id, "fulfilled");

    setRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "fulfilled" } : r))
    );

    toast({ title: "✅ Request fulfilled" });
    setDetailReq(null);
  } catch (err) {
    toast({
      title: "Failed to fulfill request",
      description: err instanceof Error ? err.message : "Server error",
      variant: "destructive",
    });
  }
};

  const handleCancel = async (id: string) => {
  try {
    await hospitalService.updateRequestStatus(id, "cancelled");

    setRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "cancelled" } : r))
    );

    toast({ title: "Request cancelled" });
    setDetailReq(null);
  } catch (err) {
    toast({
      title: "Failed to cancel request",
      description: err instanceof Error ? err.message : "Server error",
      variant: "destructive",
    });
  }
};

  const toggleDonorAvailability = (_id: string) => {
  toast({
    title: "Not implemented yet",
    description: "Donor availability is currently managed from donor profiles.",
  });
};

  const deleteInventory = async (bg: BloodType) => {
  try {
    await hospitalService.updateInventory({
      bloodGroup: bg,
      units: 0,
    });

    setInventory((prev) =>
      prev.map((i) =>
        i.bloodGroup === bg
          ? { ...i, units: 0, lastUpdated: new Date() }
          : i
      )
    );

    toast({ title: `${bg} inventory cleared` });
  } catch (err) {
    toast({
      title: "Failed to clear inventory",
      description: err instanceof Error ? err.message : "Server error",
      variant: "destructive",
    });
  }
};
  const markAllRead = () => setNotifications(prev => prev.map(n => ({ ...n, read: true })));

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-muted/20">
      <div className="container mx-auto px-4 py-8 max-w-7xl">

        {/* ── Header ── */}
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-1 flex items-center gap-2">
              <Droplets className="h-8 w-8 text-primary" />
              Hospital Dashboard
            </h1>
            <p className="text-muted-foreground">Manage blood requests, inventory, and donor matching</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button size="sm" onClick={() => setShowCreateReq(true)} className="gap-1.5">
              <Plus className="h-4 w-4" />Create Request
            </Button>
            <Button size="sm" variant="outline" onClick={() => setShowAddInv(true)} className="gap-1.5">
              <Package className="h-4 w-4" />Add Inventory
            </Button>
            <Button size="sm" variant="outline" onClick={() => setActiveTab("donors")} className="gap-1.5">
              <Users className="h-4 w-4" />View Donors
            </Button>
            <Button size="sm" variant="ghost" className="relative gap-1.5" onClick={() => setShowNotifs(true)}>
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center">{unreadCount}</span>
              )}
            </Button>
          </div>
        </motion.div>

        {/* ── Alert Panel ── */}
        {lowStock.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6 flex flex-wrap gap-2">
            {lowStock.map(s => (
              <div key={s.bloodGroup} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-50 border border-red-200 text-red-700 text-sm">
                <AlertTriangle className="h-3.5 w-3.5" />
                <span><strong>{s.bloodGroup}</strong> low — {s.units} units</span>
              </div>
            ))}
            {requests.filter(r => r.urgency === "critical" && r.status === "pending").length > 0 && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-sm">
                <Zap className="h-3.5 w-3.5" />
                {requests.filter(r => r.urgency === "critical" && r.status === "pending").length} critical request(s) pending
              </div>
            )}
          </motion.div>
        )}

        {/* ── Stats ── */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          {[
            { label: "Total Requests",    value: stats.total,      icon: Activity,    color: "text-foreground",   bg: "bg-muted/60"   },
            { label: "Active Requests",   value: stats.active,     icon: Clock,       color: "text-amber-600",    bg: "bg-amber-50"   },
            { label: "Fulfilled",         value: stats.fulfilled,  icon: CheckCircle, color: "text-emerald-600",  bg: "bg-emerald-50" },
            { label: "Total Blood Units", value: stats.totalUnits, icon: Droplets,    color: "text-primary",      bg: "bg-primary/10" },
            { label: "Total Donors",      value: stats.donors,     icon: Users,       color: "text-blue-600",     bg: "bg-blue-50"    },
          ].map(({ label, value, icon: Icon, color, bg }, i) => (
            <motion.div key={label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
              <Card className={`${bg} border-0`}>
                <CardContent className="p-5 flex items-center gap-3">
                  <Icon className={`h-8 w-8 ${color} shrink-0`} />
                  <div>
                    <p className={`text-2xl font-black ${color}`}><CountUp target={value} /></p>
                    <p className="text-xs text-muted-foreground">{label}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* ── Tabs ── */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="overview">Live Feed</TabsTrigger>
            <TabsTrigger value="requests">Requests</TabsTrigger>
            <TabsTrigger value="inventory">Inventory</TabsTrigger>
            <TabsTrigger value="donors">Donors</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* ── LIVE FEED ── */}
          <TabsContent value="overview">
            <Card>
              <CardHeader className="pb-4 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2"><Activity className="h-5 w-5 text-primary" />Live Request Feed</CardTitle>
                  <CardDescription>Real-time blood request activity</CardDescription>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Live
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Blood Group</TableHead>
                        <TableHead>Units</TableHead>
                        <TableHead>Urgency</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Time</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <AnimatePresence>
                        {requests.slice(0, 10).map(r => (
                          <motion.tr
                            key={r.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0 }}
                            className={`hover:bg-muted/30 transition-colors ${r.urgency === "critical" ? "bg-red-50/60" : ""}`}
                          >
                            <TableCell><span className="font-mono font-bold text-primary">{r.bloodGroup}</span></TableCell>
                            <TableCell>{r.units}u</TableCell>
                            <TableCell><Badge className={`text-xs ${urgencyColor(r.urgency)}`}>{r.urgency}</Badge></TableCell>
                            <TableCell><Badge className={`text-xs ${statusColor(r.status)}`}>{r.status}</Badge></TableCell>
                            <TableCell className="text-muted-foreground text-sm">{timeAgo(r.createdAt)}</TableCell>
                            <TableCell className="text-right">
                              <Button size="sm" variant="ghost" className="h-7 gap-1 text-xs" onClick={() => setDetailReq(r)}>
                                <Eye className="h-3 w-3" />View
                              </Button>
                            </TableCell>
                          </motion.tr>
                        ))}
                      </AnimatePresence>
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── REQUESTS ── */}
          <TabsContent value="requests">
            <Card>
              <CardHeader className="pb-4 flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Request Management</CardTitle>
                  <CardDescription>{requests.length} total requests</CardDescription>
                </div>
                <Button size="sm" onClick={() => setShowCreateReq(true)} className="gap-1.5"><Plus className="h-3.5 w-3.5" />New Request</Button>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>ID</TableHead>
                        <TableHead>Blood Group</TableHead>
                        <TableHead>Units</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Urgency</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {requests.map(r => (
                        <TableRow key={r.id} className={`hover:bg-muted/30 ${r.urgency === "critical" ? "bg-red-50/40" : ""}`}>
                          <TableCell className="font-mono text-xs text-muted-foreground">{r.id}</TableCell>
                          <TableCell><span className="font-mono font-bold text-primary">{r.bloodGroup}</span></TableCell>
                          <TableCell>{r.units}u</TableCell>
                          <TableCell><Badge className={`text-xs ${statusColor(r.status)}`}>{r.status}</Badge></TableCell>
                          <TableCell><Badge className={`text-xs ${urgencyColor(r.urgency)}`}>{r.urgency}</Badge></TableCell>
                          <TableCell className="text-right">
                            <Button size="sm" variant="ghost" className="h-7 gap-1 text-xs" onClick={() => setDetailReq(r)}>
                              <Eye className="h-3 w-3" />Details
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── INVENTORY ── */}
          <TabsContent value="inventory">
            <Card>
              <CardHeader className="pb-4 flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Blood Inventory</CardTitle>
                  <CardDescription>Current stock levels — highlighted items are low (&lt; 20 units)</CardDescription>
                </div>
                <Button size="sm" onClick={() => setShowAddInv(true)} className="gap-1.5"><Plus className="h-3.5 w-3.5" />Add Stock</Button>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Blood Group</TableHead>
                        <TableHead>Units</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Last Updated</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {inventory.map(i => (
                        <TableRow key={i.bloodGroup} className={i.units < 20 ? "bg-red-50/50" : ""}>
                          <TableCell><span className="font-mono font-bold text-primary">{i.bloodGroup}</span></TableCell>
                          <TableCell>
                            <span className={`font-bold ${i.units < 20 ? "text-red-600" : "text-foreground"}`}>{i.units}</span>
                          </TableCell>
                          <TableCell>
                            {i.units < 20
                              ? <Badge className="bg-red-100 text-red-700 border-red-200 text-xs">Low Stock</Badge>
                              : <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 text-xs">OK</Badge>}
                          </TableCell>
                          <TableCell className="text-muted-foreground text-sm">{timeAgo(i.lastUpdated)}</TableCell>
                          <TableCell className="text-right flex gap-1 justify-end">
                            <Button size="sm" variant="ghost" className="h-7 gap-1 text-xs" onClick={() => { setInvForm({ bloodGroup: i.bloodGroup, units: 0 }); setEditInvItem(i); setShowAddInv(true); }}>
                              <Edit className="h-3 w-3" />Edit
                            </Button>
                            <Button size="sm" variant="ghost" className="h-7 gap-1 text-xs text-red-600 hover:text-red-700" onClick={() => deleteInventory(i.bloodGroup)}>
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── DONORS ── */}
          <TabsContent value="donors">
            <Card>
              <CardHeader className="pb-4">
                <CardTitle>Donor Management</CardTitle>
                <CardDescription>{donors.filter(d => d.available).length} available donors</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Blood Group</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Availability</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {donors.map((d: any) => (
                        <TableRow key={d.id} className="hover:bg-muted/30">
                          <TableCell className="font-semibold">{d.name}</TableCell>
                          <TableCell><span className="font-mono font-bold text-primary">{d.bloodGroup}</span></TableCell>
                          <TableCell className="text-muted-foreground">{d.city}</TableCell>
                          <TableCell>
                            {d.available
                              ? <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 text-xs">Available</Badge>
                              : <Badge className="bg-gray-100 text-gray-500 border-gray-200 text-xs">Unavailable</Badge>}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => toggleDonorAvailability(d.id)}>
                              <RefreshCw className="h-3 w-3 mr-1" />Toggle
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── ANALYTICS ── */}
          <TabsContent value="analytics">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Requests by blood group */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex gap-2 items-center"><BarChart2 className="h-5 w-5 text-primary" />Requests by Blood Group</CardTitle>
                </CardHeader>
                <CardContent>
                  {bloodTypes.map(bg => {
                    const count = requests.filter(r => r.bloodGroup === bg).length;
                    const pct = requests.length ? Math.round((count / requests.length) * 100) : 0;
                    return (
                      <div key={bg} className="mb-3">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="font-mono font-semibold text-primary">{bg}</span>
                          <span className="text-muted-foreground">{count} ({pct}%)</span>
                        </div>
                        <div className="h-2 rounded-full bg-muted overflow-hidden">
                          <motion.div
                            className="h-full bg-primary rounded-full"
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 0.6 }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>

              {/* Fulfilled vs Pending */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex gap-2 items-center"><TrendingUp className="h-5 w-5 text-primary" />Fulfillment Status</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {(["pending","matched","fulfilled","cancelled"] as RequestStatus[]).map(s => {
                    const count = requests.filter(r => r.status === s).length;
                    const pct = requests.length ? Math.round((count / requests.length) * 100) : 0;
                    const colors: Record<RequestStatus, string> = { pending: "bg-amber-400", matched: "bg-blue-400", fulfilled: "bg-emerald-500", cancelled: "bg-gray-300" };
                    return (
                      <div key={s}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="capitalize font-medium">{s}</span>
                          <span className="text-muted-foreground">{count}</span>
                        </div>
                        <div className="h-2.5 rounded-full bg-muted overflow-hidden">
                          <motion.div
                            className={`h-full rounded-full ${colors[s]}`}
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 0.7 }}
                          />
                        </div>
                      </div>
                    );
                  })}
                  <div className="pt-4 border-t">
                    <p className="text-sm text-muted-foreground">
                      Fulfillment rate: <span className="font-bold text-foreground">
                        {requests.length ? Math.round((stats.fulfilled / requests.length) * 100) : 0}%
                      </span>
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Inventory overview */}
              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle className="flex gap-2 items-center"><Droplets className="h-5 w-5 text-primary" />Inventory Overview</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
                    {inventory.map(i => (
                      <div key={i.bloodGroup} className={`p-3 rounded-xl text-center border ${i.units < 20 ? "border-red-200 bg-red-50" : "border-border bg-muted/30"}`}>
                        <p className="font-mono font-bold text-primary text-sm">{i.bloodGroup}</p>
                        <p className={`text-xl font-black mt-1 ${i.units < 20 ? "text-red-600" : "text-foreground"}`}>{i.units}</p>
                        <p className="text-[10px] text-muted-foreground">units</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* ── Create Request Dialog ── */}
      <Dialog open={showCreateReq} onOpenChange={setShowCreateReq}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Plus className="h-5 w-5 text-primary" />Create Blood Request</DialogTitle>
            <DialogDescription>Fill in request details. Matching runs automatically on submit.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Blood Group</label>
                <Select value={reqForm.bloodGroup} onValueChange={v => setReqForm(f => ({ ...f, bloodGroup: v as BloodType }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{bloodTypes.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Units Required</label>
                <Input type="number" min={1} value={reqForm.units} onChange={e => setReqForm(f => ({ ...f, units: Math.max(1, +e.target.value) }))} />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Urgency</label>
              <Select value={reqForm.urgency} onValueChange={v => setReqForm(f => ({ ...f, urgency: v as UrgencyLevel }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Location *</label>
              <Input placeholder="e.g. ICU Ward 3" value={reqForm.location} onChange={e => setReqForm(f => ({ ...f, location: e.target.value }))} />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Notes</label>
              <Input placeholder="Additional notes…" value={reqForm.notes} onChange={e => setReqForm(f => ({ ...f, notes: e.target.value }))} />
            </div>
            <div className="flex gap-3 pt-2">
              <Button className="flex-1" onClick={handleCreateRequest}>Submit &amp; Match</Button>
              <Button variant="outline" className="flex-1" onClick={() => setShowCreateReq(false)}>Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ── Add Inventory Dialog ── */}
      <Dialog open={showAddInv} onOpenChange={v => { setShowAddInv(v); if (!v) setEditInvItem(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Package className="h-5 w-5 text-primary" />{editInvItem ? "Update" : "Add"} Inventory</DialogTitle>
            <DialogDescription>{editInvItem ? "Update existing stock." : "Add new blood units to inventory."}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Blood Group</label>
              <Select value={invForm.bloodGroup} onValueChange={v => setInvForm(f => ({ ...f, bloodGroup: v as BloodType }))} disabled={!!editInvItem}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{bloodTypes.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Units to Add</label>
              <Input type="number" min={1} value={invForm.units || ""} placeholder="0" onChange={e => setInvForm(f => ({ ...f, units: Math.max(0, +e.target.value) }))} />
            </div>
            <div className="flex gap-3 pt-2">
              <Button className="flex-1" onClick={handleAddInventory}>Add Units</Button>
              <Button variant="outline" className="flex-1" onClick={() => { setShowAddInv(false); setEditInvItem(null); }}>Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ── Request Detail Dialog ── */}
      <Dialog open={!!detailReq} onOpenChange={v => !v && setDetailReq(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Eye className="h-5 w-5 text-primary" />Request Details</DialogTitle>
            <DialogDescription>Full info, matched donors and inventory</DialogDescription>
          </DialogHeader>
          {detailReq && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Request ID",   value: detailReq.id },
                  { label: "Blood Group",  value: detailReq.bloodGroup },
                  { label: "Units",        value: `${detailReq.units} units` },
                  { label: "Urgency",      value: detailReq.urgency },
                  { label: "Location",     value: detailReq.location },
                  { label: "Created",      value: timeAgo(detailReq.createdAt) },
                ].map(({ label, value }) => (
                  <div key={label} className="p-3 rounded-lg bg-muted/30">
                    <p className="text-xs text-muted-foreground mb-0.5">{label}</p>
                    <p className="text-sm font-semibold capitalize">{value}</p>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg border">
                <span className="text-sm font-medium">Status</span>
                <Badge className={`text-xs ${statusColor(detailReq.status)}`}>{detailReq.status}</Badge>
              </div>

              {detailReq.notes && (
                <div className="p-3 rounded-lg bg-muted/30">
                  <p className="text-xs text-muted-foreground mb-0.5">Notes</p>
                  <p className="text-sm">{detailReq.notes}</p>
                </div>
              )}

              {/* Matched donors */}
              <div>
                <p className="text-sm font-semibold mb-2 flex items-center gap-1.5"><Users className="h-4 w-4 text-primary" />Matched Donors</p>
                {detailReq.matchedDonors.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {detailReq.matchedDonors.map(d => (
                      <Badge key={d} variant="outline" className="text-xs">{d}</Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground italic">No donors matched yet</p>
                )}
              </div>

              {/* Matched inventory */}
              <div className="p-3 rounded-lg border flex items-center justify-between">
                <span className="text-sm font-medium flex items-center gap-1.5"><Package className="h-4 w-4 text-primary" />Inventory Match</span>
                <span className="font-bold">{detailReq.matchedInventoryUnits} / {detailReq.units} units</span>
              </div>

              {/* Actions */}
              {(detailReq.status === "pending" || detailReq.status === "matched") && (
                <div className="flex gap-3 pt-2">
                  <Button className="flex-1 gap-2 bg-emerald-600 hover:bg-emerald-700" onClick={() => handleFulfill(detailReq.id)}>
                    <CheckCircle className="h-4 w-4" />Mark Fulfilled
                  </Button>
                  <Button variant="outline" className="flex-1 gap-2 border-red-200 text-red-600 hover:bg-red-50" onClick={() => handleCancel(detailReq.id)}>
                    <XCircle className="h-4 w-4" />Cancel
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ── Notifications Dialog ── */}
      <Dialog open={showNotifs} onOpenChange={setShowNotifs}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2"><Bell className="h-5 w-5 text-primary" />Notifications</span>
              <Button size="sm" variant="ghost" className="text-xs" onClick={markAllRead}>Mark all read</Button>
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {notifications.map(n => (
              <div key={n.id} className={`p-3 rounded-lg border ${n.read ? "bg-muted/20" : "bg-primary/5 border-primary/20"}`}>
                <div className="flex items-start justify-between gap-2">
                  <p className={`text-sm ${n.read ? "text-muted-foreground" : "text-foreground font-medium"}`}>{n.message}</p>
                  {!n.read && <span className="w-2 h-2 rounded-full bg-primary shrink-0 mt-1" />}
                </div>
                <p className="text-xs text-muted-foreground mt-1">{timeAgo(n.time)}</p>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default HospitalDashboard;
