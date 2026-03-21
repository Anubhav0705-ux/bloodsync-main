import {
  hospitalService,
  type BloodRequestDetailRecord,
} from "@/services/hospitalService";
import { useState, useEffect, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  Activity,
  AlertTriangle,
  Droplets,
  Users,
  CheckCircle,
  Clock,
  Plus,
  Package,
  Eye,
  XCircle,
  RefreshCw,
  Bell,
  BarChart2,
  Zap,
  TrendingUp,
  Trash2,
  Edit,
} from "lucide-react";

const bloodTypes = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;
type BloodType = (typeof bloodTypes)[number];
<<<<<<< HEAD

=======
>>>>>>> a2aeea4 (Almost Final Commit)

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

function urgencyColor(u: UrgencyLevel) {
  if (u === "critical") return "bg-red-100 text-red-700 border-red-200";
  if (u === "urgent") return "bg-amber-100 text-amber-700 border-amber-200";
  return "bg-blue-100 text-blue-700 border-blue-200";
}

function statusColor(s: RequestStatus) {
  if (s === "fulfilled") return "bg-emerald-100 text-emerald-700 border-emerald-200";
  if (s === "matched") return "bg-blue-100 text-blue-700 border-blue-200";
  if (s === "cancelled") return "bg-gray-100 text-gray-500 border-gray-200";
  return "bg-amber-100 text-amber-700 border-amber-200";
}

function timeAgo(d: Date) {
  const sec = Math.floor((Date.now() - d.getTime()) / 1000);
  if (sec < 60) return `${sec}s ago`;
  if (sec < 3600) return `${Math.floor(sec / 60)}m ago`;
  if (sec < 86400) return `${Math.floor(sec / 3600)}h ago`;
  return `${Math.floor(sec / 86400)}d ago`;
}

function CountUp({ target }: { target: number }) {
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (target === 0) {
      setVal(0);
      return;
    }

    const step = Math.ceil(target / 24);
    const id = setInterval(() => {
      setVal((v) => {
        if (v + step >= target) {
          clearInterval(id);
          return target;
        }
        return v + step;
      });
    }, 40);

    return () => clearInterval(id);
  }, [target]);

  return <>{val}</>;
}

function buildInitialInventory(): InventoryItem[] {
  return bloodTypes.map((bg) => ({
    bloodGroup: bg,
    units: 0,
    lastUpdated: new Date(),
  }));
}

const HospitalDashboard = () => {
  const { toast } = useToast();

  const [requests, setRequests] = useState<HospRequest[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>(buildInitialInventory);
  const [donors, setDonors] = useState<
    { id: string; name: string; bloodGroup: BloodType; city: string; available: boolean }[]
  >([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [detailReq, setDetailReq] = useState<HospRequest | null>(null);
<<<<<<< HEAD
=======
  const [fullRequest, setFullRequest] = useState<BloodRequestDetailRecord | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

>>>>>>> a2aeea4 (Almost Final Commit)
  const [showCreateReq, setShowCreateReq] = useState(false);
  const [showAddInv, setShowAddInv] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  const [editInvItem, setEditInvItem] = useState<InventoryItem | null>(null);
<<<<<<< HEAD
  const [fullRequest, setFullRequest] = useState<BloodRequestDetailRecord | null>(null);
=======
>>>>>>> a2aeea4 (Almost Final Commit)

  const [reqForm, setReqForm] = useState({
    bloodGroup: "A+" as BloodType,
    units: 1,
    urgency: "normal" as UrgencyLevel,
    location: "",
    notes: "",
  });

  const [invForm, setInvForm] = useState({
    bloodGroup: "A+" as BloodType,
    units: 0,
  });
<<<<<<< HEAD

  const addNotification = useCallback(
    (type: AppNotification["type"], message: string) => {
      setNotifications((prev) => [
        {
          id: `N-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          type,
          message,
          time: new Date(),
          read: false,
        },
        ...prev,
      ]);
    },
    []
  );

  const runMatching = useCallback(
    (
      req: HospRequest,
      inv: InventoryItem[],
      dons: { id: string; name: string; bloodGroup: BloodType; city: string; available: boolean }[]
    ): MatchResult => {
      const matchedDonors = dons
        .filter((d) => d.available && d.bloodGroup === req.bloodGroup)
        .map((d) => d.name);

      const invEntry = inv.find((i) => i.bloodGroup === req.bloodGroup);
      const inventoryUnits = invEntry ? Math.min(invEntry.units, req.units) : 0;

      return {
        donors: matchedDonors,
        inventoryUnits,
      };
    },
    []
  );

  const loadRequests = useCallback(async () => {
    const data = await hospitalService.getRequests();

    const mapped: HospRequest[] = data.map((r: any) => ({
      id: r._id || r.id,
      bloodGroup: (r.bloodGroup || "O+") as BloodType,
      units: Number(r.unitsRequired || 0),
      urgency: (r.urgency || "normal") as UrgencyLevel,
      location: r.location || "",
      notes: r.notes || "",
      status:
        r.status === "in_progress"
          ? "matched"
          : (r.status as RequestStatus),
      createdAt: r.createdAt ? new Date(r.createdAt) : new Date(),
      matchedDonors: Array.isArray(r.matchedDonors) ? r.matchedDonors : [],
      matchedInventoryUnits: 0,
    }));

    setRequests(mapped);
  }, []);

  const loadInventory = useCallback(async () => {
    const data = await hospitalService.getInventory();

    const mapped: InventoryItem[] = bloodTypes.map((bg) => ({
      bloodGroup: bg,
      units: data.inventory?.[bg] ?? 0,
      lastUpdated: new Date(),
    }));

    setInventory(mapped);
  }, []);

  const loadDonors = useCallback(async () => {
    const data = await hospitalService.getVerifiedDonors();

    const mapped = data.map((d: any) => ({
      id: d._id || d.id,
      name: d.userId?.name || "Unknown",
      bloodGroup: (d.bloodGroup || "O+") as BloodType,
      city: d.userId?.city || "",
      available: true,
    }));

    setDonors(mapped);
  }, []);

  useEffect(() => {
    const loadAll = async () => {
      try {
        setLoading(true);
        await Promise.all([loadRequests(), loadInventory(), loadDonors()]);
      } catch (err) {
        console.error("Failed to load hospital dashboard:", err);
        toast({
          title: "Failed to load dashboard",
          description: "Could not fetch dashboard data from backend.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    loadAll();
  }, [loadRequests, loadInventory, loadDonors, toast]);

  const stats = useMemo(
    () => ({
      total: requests.length,
      active: requests.filter((r) => r.status === "pending" || r.status === "matched").length,
      fulfilled: requests.filter((r) => r.status === "fulfilled").length,
      totalUnits: inventory.reduce((s, i) => s + i.units, 0),
      donors: donors.length,
    }),
    [requests, inventory, donors]
  );

  const unreadCount = notifications.filter((n) => !n.read).length;
  const lowStock = inventory.filter((i) => i.units < 20);

  const handleCreateRequest = async () => {
    if (!reqForm.location.trim()) {
      toast({
        title: "Location required",
        variant: "destructive",
      });
      return;
    }

    try {
      const result = await hospitalService.createRequest({
        patientName: "Patient",
        bloodGroup: reqForm.bloodGroup as any,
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
        urgency: r.urgency as UrgencyLevel,
        location: r.location || "",
        notes: r.notes || "",
        status:
          r.status === "in_progress"
            ? "matched"
            : (r.status as RequestStatus),
        createdAt: new Date(r.createdAt),
        matchedDonors: [],
        matchedInventoryUnits: 0,
      };

      const match = runMatching(newReq, inventory, donors);
      newReq.matchedDonors = match.donors;
      newReq.matchedInventoryUnits = match.inventoryUnits;

      setRequests((prev) => [newReq, ...prev]);

      addNotification(
        "request",
        `New ${newReq.urgency} request created for ${newReq.bloodGroup} (${newReq.units} units)`
      );

      if (match.donors.length > 0 || match.inventoryUnits > 0) {
        addNotification(
          "match",
          `${newReq.bloodGroup} request has ${match.donors.length} donor match(es) and ${match.inventoryUnits} inventory unit(s) available`
        );
      }

      toast({
        title: "Request created",
        description: "Saved to backend successfully.",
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

=======

  const addNotification = useCallback(
    (type: AppNotification["type"], message: string) => {
      setNotifications((prev) => [
        {
          id: `N-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          type,
          message,
          time: new Date(),
          read: false,
        },
        ...prev,
      ]);
    },
    []
  );

  const runMatching = useCallback(
    (
      req: HospRequest,
      inv: InventoryItem[],
      dons: { id: string; name: string; bloodGroup: BloodType; city: string; available: boolean }[]
    ): MatchResult => {
      const matchedDonors = dons
        .filter((d) => d.available && d.bloodGroup === req.bloodGroup)
        .map((d) => d.name);

      const invEntry = inv.find((i) => i.bloodGroup === req.bloodGroup);
      const inventoryUnits = invEntry ? Math.min(invEntry.units, req.units) : 0;

      return {
        donors: matchedDonors,
        inventoryUnits,
      };
    },
    []
  );

  const loadRequests = useCallback(async () => {
    const data = await hospitalService.getRequests();

    const mapped: HospRequest[] = data.map((r: any) => ({
      id: r._id || r.id,
      bloodGroup: (r.bloodGroup || "O+") as BloodType,
      units: Number(r.unitsRequired || 0),
      urgency: (r.urgency || "normal") as UrgencyLevel,
      location: r.location || "",
      notes: r.notes || "",
      status: r.status === "in_progress" ? "matched" : (r.status as RequestStatus),
      createdAt: r.createdAt ? new Date(r.createdAt) : new Date(),
      matchedDonors: Array.isArray(r.matchedDonors) ? r.matchedDonors : [],
      matchedInventoryUnits: 0,
    }));

    setRequests(mapped);
  }, []);

  const loadInventory = useCallback(async () => {
    const data = await hospitalService.getInventory();

    const mapped: InventoryItem[] = bloodTypes.map((bg) => ({
      bloodGroup: bg,
      units: data.inventory?.[bg] ?? 0,
      lastUpdated: new Date(),
    }));

    setInventory(mapped);
  }, []);

  const loadDonors = useCallback(async () => {
    const data = await hospitalService.getVerifiedDonors();

    const mapped = data.map((d: any) => ({
      id: d._id || d.id,
      name: d.userId?.name || "Unknown",
      bloodGroup: (d.bloodGroup || "O+") as BloodType,
      city: d.userId?.city || "",
      available: true,
    }));

    setDonors(mapped);
  }, []);

  const openRequestDetail = async (requestId: string, summary?: HospRequest) => {
    try {
      const data = await hospitalService.getRequestById(requestId);
      setFullRequest(data);

      if (summary) {
        setDetailReq(summary);
      } else {
        setDetailReq({
          id: data._id || requestId,
          bloodGroup: (data.bloodGroup || "O+") as BloodType,
          units: Number(data.unitsRequired || 0),
          urgency: (data.urgency || "normal") as UrgencyLevel,
          location: data.location || data.city || "",
          notes: data.notes || "",
          status: data.status === "in_progress" ? "matched" : (data.status as RequestStatus),
          createdAt: data.createdAt ? new Date(data.createdAt) : new Date(),
          matchedDonors: Array.isArray(data.matchedDonors)
            ? data.matchedDonors.map((d: any) => d._id || d.id || d.name)
            : [],
          matchedInventoryUnits: 0,
        });
      }

      setIsDetailOpen(true);
    } catch (err) {
      console.error("Failed to load request details:", err);
      toast({
        title: "Failed to load request details",
        description: err instanceof Error ? err.message : "Could not fetch donor response details.",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    let cancelled = false;
  
    const loadAll = async () => {
      try {
        if (!cancelled) {
          setLoading(true);
        }
  
        await Promise.all([loadRequests(), loadInventory(), loadDonors()]);
      } catch (err) {
        console.error("Failed to load hospital dashboard:", err);
        if (!cancelled) {
          toast({
            title: "Failed to load dashboard",
            description: "Could not fetch dashboard data from backend.",
            variant: "destructive",
          });
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };
  
    loadAll();
  
    const interval = setInterval(() => {
      loadRequests();
      loadInventory();
      loadDonors();
    }, 15000);
  
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [loadRequests, loadInventory, loadDonors, toast]);

  const stats = useMemo(
    () => ({
      total: requests.length,
      active: requests.filter((r) => r.status === "pending" || r.status === "matched").length,
      fulfilled: requests.filter((r) => r.status === "fulfilled").length,
      totalUnits: inventory.reduce((s, i) => s + i.units, 0),
      donors: donors.length,
    }),
    [requests, inventory, donors]
  );

  const unreadCount = notifications.filter((n) => !n.read).length;
  const lowStock = inventory.filter((i) => i.units < 20);

  const handleCreateRequest = async () => {
    if (!reqForm.location.trim()) {
      toast({
        title: "Location required",
        variant: "destructive",
      });
      return;
    }

    try {
      const result = await hospitalService.createRequest({
        patientName: "Patient",
        bloodGroup: reqForm.bloodGroup as any,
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
        urgency: r.urgency as UrgencyLevel,
        location: r.location || "",
        notes: r.notes || "",
        status: r.status === "in_progress" ? "matched" : (r.status as RequestStatus),
        createdAt: new Date(r.createdAt),
        matchedDonors: [],
        matchedInventoryUnits: 0,
      };

      const match = runMatching(newReq, inventory, donors);
      newReq.matchedDonors = match.donors;
      newReq.matchedInventoryUnits = match.inventoryUnits;

      setRequests((prev) => [newReq, ...prev]);

      addNotification(
        "request",
        `New ${newReq.urgency} request created for ${newReq.bloodGroup} (${newReq.units} units)`
      );

      if (match.donors.length > 0 || match.inventoryUnits > 0) {
        addNotification(
          "match",
          `${newReq.bloodGroup} request has ${match.donors.length} donor match(es) and ${match.inventoryUnits} inventory unit(s) available`
        );
      }

      toast({
        title: "Request created",
        description: "Saved to backend successfully.",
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

>>>>>>> a2aeea4 (Almost Final Commit)
  const handleAddInventory = async () => {
    if (invForm.units <= 0) {
      toast({
        title: "Units must be greater than 0",
        variant: "destructive",
      });
      return;
    }

    try {
      const existing = inventory.find((i) => i.bloodGroup === invForm.bloodGroup);
      const newUnits = editInvItem ? invForm.units : (existing?.units || 0) + invForm.units;

      await hospitalService.updateInventory({
        bloodGroup: invForm.bloodGroup as any,
        units: newUnits,
      });

      setInventory((prev) =>
        prev.map((i) =>
          i.bloodGroup === invForm.bloodGroup
            ? { ...i, units: newUnits, lastUpdated: new Date() }
            : i
        )
      );

<<<<<<< HEAD
      addNotification(
        "alert",
        `Inventory updated for ${invForm.bloodGroup}: now ${newUnits} units`
      );
=======
      addNotification("alert", `Inventory updated for ${invForm.bloodGroup}: now ${newUnits} units`);
>>>>>>> a2aeea4 (Almost Final Commit)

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
<<<<<<< HEAD

      setRequests((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: "fulfilled" } : r))
      );

      addNotification("fulfilled", `Request ${id} marked as fulfilled`);

      toast({ title: "Request fulfilled" });
      setDetailReq(null);
=======
  
      await loadRequests();
  
      if (fullRequest && fullRequest._id === id) {
        const updated = await hospitalService.getRequestById(id);
        setFullRequest(updated);
        setDetailReq((prev) =>
          prev
            ? {
                ...prev,
                status: "fulfilled",
              }
            : prev
        );
      }
  
      addNotification("fulfilled", `Request ${id} marked as fulfilled`);
  
      toast({ title: "Request fulfilled" });
>>>>>>> a2aeea4 (Almost Final Commit)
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
<<<<<<< HEAD

      setRequests((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: "cancelled" } : r))
      );

      addNotification("alert", `Request ${id} was cancelled`);

      toast({ title: "Request cancelled" });
      setDetailReq(null);
=======
  
      await loadRequests();
  
      if (fullRequest && fullRequest._id === id) {
        const updated = await hospitalService.getRequestById(id);
        setFullRequest(updated);
        setDetailReq((prev) =>
          prev
            ? {
                ...prev,
                status: "cancelled",
              }
            : prev
        );
      }
  
      addNotification("alert", `Request ${id} was cancelled`);
  
      toast({ title: "Request cancelled" });
>>>>>>> a2aeea4 (Almost Final Commit)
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
        bloodGroup: bg as any,
        units: 0,
      });

      setInventory((prev) =>
        prev.map((i) =>
          i.bloodGroup === bg
            ? { ...i, units: 0, lastUpdated: new Date() }
            : i
        )
      );

      addNotification("alert", `${bg} inventory cleared`);
      toast({ title: `${bg} inventory cleared` });
    } catch (err) {
      toast({
        title: "Failed to clear inventory",
        description: err instanceof Error ? err.message : "Server error",
        variant: "destructive",
      });
    }
  };

<<<<<<< HEAD
=======
  useEffect(() => {
    if (!isDetailOpen || !detailReq?.id) return;
  
    const interval = setInterval(async () => {
      try {
        const updated = await hospitalService.getRequestById(detailReq.id);
        setFullRequest(updated);
      } catch (err) {
        console.error("Failed to refresh request detail:", err);
      }
    }, 10000);
  
    return () => clearInterval(interval);
  }, [isDetailOpen, detailReq?.id]);

>>>>>>> a2aeea4 (Almost Final Commit)
  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-muted/20 flex items-center justify-center">
        <p className="text-muted-foreground text-lg">Loading dashboard...</p>
      </div>
    );
  }
<<<<<<< HEAD
=======

  const acceptedCount = fullRequest?.responses?.filter((r: any) => r.status === "accepted").length || 0;
  const declinedCount = fullRequest?.responses?.filter((r: any) => r.status === "declined").length || 0;
  const matchedCount = fullRequest?.matchedDonors?.length || 0;
  const pendingResponseCount = Math.max(matchedCount - acceptedCount - declinedCount, 0);
>>>>>>> a2aeea4 (Almost Final Commit)

  return (
    <div className="min-h-screen bg-muted/20">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-1 flex items-center gap-2">
              <Droplets className="h-8 w-8 text-primary" />
              Hospital Dashboard
            </h1>
            <p className="text-muted-foreground">
              Manage blood requests, inventory, and donor matching
            </p>
          </div>

          <div className="flex gap-2 flex-wrap">
            <Button size="sm" onClick={() => setShowCreateReq(true)} className="gap-1.5">
              <Plus className="h-4 w-4" />
              Create Request
            </Button>

            <Button size="sm" variant="outline" onClick={() => setShowAddInv(true)} className="gap-1.5">
              <Package className="h-4 w-4" />
              Add Inventory
            </Button>

            <Button size="sm" variant="outline" onClick={() => setActiveTab("donors")} className="gap-1.5">
              <Users className="h-4 w-4" />
              View Donors
            </Button>

            <Button size="sm" variant="ghost" className="relative gap-1.5" onClick={() => setShowNotifs(true)}>
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </Button>
          </div>
        </motion.div>

        {lowStock.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6 flex flex-wrap gap-2">
            {lowStock.map((s) => (
              <div
                key={s.bloodGroup}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-50 border border-red-200 text-red-700 text-sm"
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                <span>
                  <strong>{s.bloodGroup}</strong> low — {s.units} units
                </span>
              </div>
            ))}

            {requests.filter((r) => r.urgency === "critical" && r.status === "pending").length > 0 && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-sm">
                <Zap className="h-3.5 w-3.5" />
                {requests.filter((r) => r.urgency === "critical" && r.status === "pending").length} critical request(s) pending
              </div>
            )}
          </motion.div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          {[
            { label: "Total Requests", value: stats.total, icon: Activity, color: "text-foreground", bg: "bg-muted/60" },
            { label: "Active Requests", value: stats.active, icon: Clock, color: "text-amber-600", bg: "bg-amber-50" },
            { label: "Fulfilled", value: stats.fulfilled, icon: CheckCircle, color: "text-emerald-600", bg: "bg-emerald-50" },
            { label: "Total Blood Units", value: stats.totalUnits, icon: Droplets, color: "text-primary", bg: "bg-primary/10" },
            { label: "Total Donors", value: stats.donors, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
          ].map(({ label, value, icon: Icon, color, bg }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
            >
              <Card className={`${bg} border-0`}>
                <CardContent className="p-5 flex items-center gap-3">
                  <Icon className={`h-8 w-8 ${color} shrink-0`} />
                  <div>
                    <p className={`text-2xl font-black ${color}`}>
                      <CountUp target={value} />
                    </p>
                    <p className="text-xs text-muted-foreground">{label}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="overview">Live Feed</TabsTrigger>
            <TabsTrigger value="requests">Requests</TabsTrigger>
            <TabsTrigger value="inventory">Inventory</TabsTrigger>
            <TabsTrigger value="donors">Donors</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <Card>
              <CardHeader className="pb-4 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5 text-primary" />
                    Live Request Feed
                  </CardTitle>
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
<<<<<<< HEAD
                    {requests.slice(0, 10).map((r) => (
                      <TableRow
                        key={r.id}
                        className={`hover:bg-muted/30 transition-colors ${r.urgency === "critical" ? "bg-red-50/60" : ""}`}
                      >
                        <TableCell>
                          <span className="font-mono font-bold text-primary">{r.bloodGroup}</span>
                        </TableCell>
                        <TableCell>{r.units}u</TableCell>
                        <TableCell>
                          <Badge className={`text-xs ${urgencyColor(r.urgency)}`}>{r.urgency}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={`text-xs ${statusColor(r.status)}`}>{r.status}</Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {timeAgo(r.createdAt)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 gap-1 text-xs"
                            onClick={async () => {
                              try {
                                const data = await hospitalService.getRequestById(r.id);
                                console.log("Request detail:", data);
                                setFullRequest(data);
                                setDetailReq(r);
                              } catch (err) {
                                console.error("Failed to load request details:", err);
                                toast({
                                  title: "Failed to load request details",
                                  description: "Could not fetch donor response details.",
                                  variant: "destructive",
                                });
                              }
                            }}
                          >
                            <Eye className="h-3 w-3" />
                            View
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
=======
                      {requests.slice(0, 10).map((r) => (
                        <TableRow
                          key={r.id}
                          className={`hover:bg-muted/30 transition-colors ${r.urgency === "critical" ? "bg-red-50/60" : ""}`}
                        >
                          <TableCell>
                            <span className="font-mono font-bold text-primary">{r.bloodGroup}</span>
                          </TableCell>
                          <TableCell>{r.units}u</TableCell>
                          <TableCell>
                            <Badge className={`text-xs ${urgencyColor(r.urgency)}`}>{r.urgency}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge className={`text-xs ${statusColor(r.status)}`}>{r.status}</Badge>
                          </TableCell>
                          <TableCell className="text-muted-foreground text-sm">
                            {timeAgo(r.createdAt)}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 gap-1 text-xs"
                              onClick={() => openRequestDetail(r.id, r)}
                            >
                              <Eye className="h-3 w-3" />
                              View
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
>>>>>>> a2aeea4 (Almost Final Commit)
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="requests">
            <Card>
              <CardHeader className="pb-4 flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Request Management</CardTitle>
                  <CardDescription>{requests.length} total requests</CardDescription>
                </div>
                <Button size="sm" onClick={() => setShowCreateReq(true)} className="gap-1.5">
                  <Plus className="h-3.5 w-3.5" />
                  New Request
                </Button>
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
                      {requests.map((r) => (
                        <TableRow
                          key={r.id}
                          className={`hover:bg-muted/30 ${r.urgency === "critical" ? "bg-red-50/40" : ""}`}
                        >
                          <TableCell className="font-mono text-xs text-muted-foreground">{r.id}</TableCell>
                          <TableCell>
                            <span className="font-mono font-bold text-primary">{r.bloodGroup}</span>
                          </TableCell>
                          <TableCell>{r.units}u</TableCell>
                          <TableCell>
                            <Badge className={`text-xs ${statusColor(r.status)}`}>{r.status}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge className={`text-xs ${urgencyColor(r.urgency)}`}>{r.urgency}</Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 gap-1 text-xs"
<<<<<<< HEAD
                              onClick={async () => {
                                try {
                                  const data = await hospitalService.getRequestById(r.id);
                                  setFullRequest(data);
                                  setDetailReq(r);
                                } catch (err) {
                                  console.error("Failed to load request details:", err);
                                  toast({
                                    title: "Failed to load request details",
                                    description: "Could not fetch donor response details.",
                                    variant: "destructive",
                                  });
                                }
                              }}
=======
                              onClick={() => openRequestDetail(r.id, r)}
>>>>>>> a2aeea4 (Almost Final Commit)
                            >
                              <Eye className="h-3 w-3" />
                              Details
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

          <TabsContent value="inventory">
            <Card>
              <CardHeader className="pb-4 flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Blood Inventory</CardTitle>
                  <CardDescription>
                    Current stock levels — highlighted items are low (&lt; 20 units)
                  </CardDescription>
                </div>
                <Button size="sm" onClick={() => setShowAddInv(true)} className="gap-1.5">
                  <Plus className="h-3.5 w-3.5" />
                  Add Stock
                </Button>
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
                      {inventory.map((i) => (
                        <TableRow key={i.bloodGroup} className={i.units < 20 ? "bg-red-50/50" : ""}>
                          <TableCell>
                            <span className="font-mono font-bold text-primary">{i.bloodGroup}</span>
                          </TableCell>
                          <TableCell>
                            <span className={`font-bold ${i.units < 20 ? "text-red-600" : "text-foreground"}`}>
                              {i.units}
                            </span>
                          </TableCell>
                          <TableCell>
                            {i.units < 20 ? (
                              <Badge className="bg-red-100 text-red-700 border-red-200 text-xs">
                                Low Stock
                              </Badge>
                            ) : (
                              <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 text-xs">
                                OK
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-muted-foreground text-sm">
                            {timeAgo(i.lastUpdated)}
                          </TableCell>
                          <TableCell className="text-right flex gap-1 justify-end">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 gap-1 text-xs"
                              onClick={() => {
                                setInvForm({ bloodGroup: i.bloodGroup, units: i.units });
                                setEditInvItem(i);
                                setShowAddInv(true);
                              }}
                            >
                              <Edit className="h-3 w-3" />
                              Edit
                            </Button>

                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 gap-1 text-xs text-red-600 hover:text-red-700"
                              onClick={() => deleteInventory(i.bloodGroup)}
                            >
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

          <TabsContent value="donors">
            <Card>
              <CardHeader className="pb-4">
                <CardTitle>Donor Management</CardTitle>
                <CardDescription>{donors.filter((d) => d.available).length} available donors</CardDescription>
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
                      {donors.map((d) => (
                        <TableRow key={d.id} className="hover:bg-muted/30">
                          <TableCell className="font-semibold">{d.name}</TableCell>
                          <TableCell>
                            <span className="font-mono font-bold text-primary">{d.bloodGroup}</span>
                          </TableCell>
                          <TableCell className="text-muted-foreground">{d.city}</TableCell>
                          <TableCell>
                            {d.available ? (
                              <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 text-xs">
                                Available
                              </Badge>
                            ) : (
                              <Badge className="bg-gray-100 text-gray-500 border-gray-200 text-xs">
                                Unavailable
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs"
                              onClick={() => toggleDonorAvailability(d.id)}
                            >
                              <RefreshCw className="h-3 w-3 mr-1" />
                              Toggle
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

          <TabsContent value="analytics">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex gap-2 items-center">
                    <BarChart2 className="h-5 w-5 text-primary" />
                    Requests by Blood Group
                  </CardTitle>
                </CardHeader>

                <CardContent>
                  {bloodTypes.map((bg) => {
                    const count = requests.filter((r) => r.bloodGroup === bg).length;
                    const pct = requests.length ? Math.round((count / requests.length) * 100) : 0;

                    return (
                      <div key={bg} className="mb-3">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="font-mono font-semibold text-primary">{bg}</span>
                          <span className="text-muted-foreground">
                            {count} ({pct}%)
                          </span>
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

              <Card>
                <CardHeader>
                  <CardTitle className="flex gap-2 items-center">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    Fulfillment Status
                  </CardTitle>
                </CardHeader>

                <CardContent className="space-y-4">
                  {(["pending", "matched", "fulfilled", "cancelled"] as RequestStatus[]).map((s) => {
                    const count = requests.filter((r) => r.status === s).length;
                    const pct = requests.length ? Math.round((count / requests.length) * 100) : 0;
                    const colors: Record<RequestStatus, string> = {
                      pending: "bg-amber-400",
                      matched: "bg-blue-400",
                      fulfilled: "bg-emerald-500",
                      cancelled: "bg-gray-300",
                    };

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
                      Fulfillment rate:{" "}
                      <span className="font-bold text-foreground">
                        {requests.length ? Math.round((stats.fulfilled / requests.length) * 100) : 0}%
                      </span>
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle className="flex gap-2 items-center">
                    <Droplets className="h-5 w-5 text-primary" />
                    Inventory Overview
                  </CardTitle>
                </CardHeader>

                <CardContent>
                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
                    {inventory.map((i) => (
                      <div
                        key={i.bloodGroup}
                        className={`p-3 rounded-xl text-center border ${
                          i.units < 20 ? "border-red-200 bg-red-50" : "border-border bg-muted/30"
                        }`}
                      >
                        <p className="font-mono font-bold text-primary text-sm">{i.bloodGroup}</p>
                        <p
                          className={`text-xl font-black mt-1 ${
                            i.units < 20 ? "text-red-600" : "text-foreground"
                          }`}
                        >
                          {i.units}
                        </p>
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

      <Dialog open={showCreateReq} onOpenChange={setShowCreateReq}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5 text-primary" />
              Create Blood Request
            </DialogTitle>
            <DialogDescription>Fill in request details. Matching runs automatically on submit.</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 pt-2">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">
                  Blood Group
                </label>
                <Select
                  value={reqForm.bloodGroup}
                  onValueChange={(v) => setReqForm((f) => ({ ...f, bloodGroup: v as BloodType }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {bloodTypes.map((b) => (
                      <SelectItem key={b} value={b}>
                        {b}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">
                  Units Required
                </label>
                <Input
                  type="number"
                  min={1}
                  value={reqForm.units}
                  onChange={(e) =>
                    setReqForm((f) => ({ ...f, units: Math.max(1, +e.target.value) }))
                  }
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Urgency</label>
              <Select
                value={reqForm.urgency}
                onValueChange={(v) => setReqForm((f) => ({ ...f, urgency: v as UrgencyLevel }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Location *</label>
              <Input
                placeholder="e.g. ICU Ward 3"
                value={reqForm.location}
                onChange={(e) => setReqForm((f) => ({ ...f, location: e.target.value }))}
              />
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Notes</label>
              <Input
                placeholder="Additional notes…"
                value={reqForm.notes}
                onChange={(e) => setReqForm((f) => ({ ...f, notes: e.target.value }))}
              />
            </div>

            <div className="flex gap-3 pt-2">
              <Button className="flex-1" onClick={handleCreateRequest}>
                Submit &amp; Match
              </Button>
              <Button variant="outline" className="flex-1" onClick={() => setShowCreateReq(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={showAddInv}
        onOpenChange={(v) => {
          setShowAddInv(v);
          if (!v) {
            setEditInvItem(null);
            setInvForm({ bloodGroup: "A+" as BloodType, units: 0 });
          }
        }}
      >
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Package className="h-5 w-5 text-primary" />
              {editInvItem ? "Update" : "Add"} Inventory
            </DialogTitle>
            <DialogDescription>
              {editInvItem ? "Set the current stock value." : "Add new blood units to inventory."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 pt-2">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Blood Group</label>
              <Select
                value={invForm.bloodGroup}
                onValueChange={(v) => setInvForm((f) => ({ ...f, bloodGroup: v as BloodType }))}
                disabled={!!editInvItem}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {bloodTypes.map((b) => (
                    <SelectItem key={b} value={b}>
                      {b}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">
                {editInvItem ? "Set Units" : "Units to Add"}
              </label>
              <Input
                type="number"
                min={1}
                value={invForm.units || ""}
                placeholder="0"
                onChange={(e) =>
                  setInvForm((f) => ({ ...f, units: Math.max(0, +e.target.value) }))
                }
              />
            </div>

            <div className="flex gap-3 pt-2">
              <Button className="flex-1" onClick={handleAddInventory}>
                {editInvItem ? "Update Units" : "Add Units"}
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  setShowAddInv(false);
                  setEditInvItem(null);
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
<<<<<<< HEAD
      open={!!detailReq}
      onOpenChange={(v) => {
        if (!v) {
          setDetailReq(null);
          setFullRequest(null);
        }
      }}
    >
=======
        open={isDetailOpen}
        onOpenChange={(v) => {
          setIsDetailOpen(v);
          if (!v) {
            setDetailReq(null);
            setFullRequest(null);
          }
        }}
      >
>>>>>>> a2aeea4 (Almost Final Commit)
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-primary" />
              Request Details
            </DialogTitle>
<<<<<<< HEAD
            <DialogDescription>Full info, matched donors and inventory</DialogDescription>
          </DialogHeader>

          {detailReq && fullRequest &&(
=======
            <DialogDescription>Full info, matched donors and donor responses</DialogDescription>
          </DialogHeader>

          {detailReq && fullRequest ? (
>>>>>>> a2aeea4 (Almost Final Commit)
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Request ID", value: detailReq.id },
                  { label: "Blood Group", value: detailReq.bloodGroup },
                  { label: "Units", value: `${detailReq.units} units` },
                  { label: "Urgency", value: detailReq.urgency },
<<<<<<< HEAD
                  { label: "Location", value: detailReq.location },
=======
                  { label: "Location", value: detailReq.location || "—" },
>>>>>>> a2aeea4 (Almost Final Commit)
                  { label: "Created", value: timeAgo(detailReq.createdAt) },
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

<<<<<<< HEAD
              <div>
                <p className="text-sm font-semibold mb-2 flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-primary" />
                  Matched Donors ({fullRequest?.matchedDonors?.length || 0})
                </p>

                {fullRequest?.matchedDonors?.length ? (
                  <div className="space-y-2">
                    {fullRequest.matchedDonors.map((d) => (
=======
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-lg bg-blue-50 border border-blue-200">
                  <p className="text-xs text-blue-700">Matched</p>
                  <p className="text-xl font-bold text-blue-800">{matchedCount}</p>
                </div>

                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
                  <p className="text-xs text-emerald-700">Accepted</p>
                  <p className="text-xl font-bold text-emerald-800">{acceptedCount}</p>
                </div>

                <div className="p-3 rounded-lg bg-red-50 border border-red-200">
                  <p className="text-xs text-red-700">Declined</p>
                  <p className="text-xl font-bold text-red-800">{declinedCount}</p>
                </div>

                <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
                  <p className="text-xs text-amber-700">Pending</p>
                  <p className="text-xl font-bold text-amber-800">{pendingResponseCount}</p>
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold mb-2 flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-primary" />
                  Matched Donors ({fullRequest.matchedDonors?.length || 0})
                </p>

                {fullRequest.matchedDonors?.length ? (
                  <div className="space-y-2">
                    {fullRequest.matchedDonors.map((d: any) => (
>>>>>>> a2aeea4 (Almost Final Commit)
                      <div
                        key={d._id}
                        className="p-2 rounded border flex justify-between items-center"
                      >
                        <span className="font-medium">{d.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {d.city || "No city"}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground italic">No donors matched yet</p>
                )}
              </div>

              <div>
                <p className="text-sm font-semibold mb-2">Donor Responses</p>

<<<<<<< HEAD
                {fullRequest?.responses?.length ? (
                  <div className="space-y-2">
                    {fullRequest.responses.map((r) => (
                      <div
                        key={r.donorId._id}
                        className="p-2 rounded border flex justify-between items-center"
                      >
                        <div>
                          <p className="font-medium">{r.donorId.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {r.donorId.city || "No city"}
                          </p>
                        </div>

                        <Badge
                          className={
                            r.status === "accepted"
                              ? "bg-emerald-100 text-emerald-700"
                              : r.status === "declined"
                              ? "bg-red-100 text-red-700"
                              : "bg-gray-100 text-gray-600"
                          }
                        >
                          {r.status}
                        </Badge>
=======
                {fullRequest.responses?.length ? (
                  <div className="space-y-2">
                    {fullRequest.responses.map((r: any, index: number) => (
                      <div
                        key={r.donorId?._id || index}
                        className="p-2 rounded border flex justify-between items-center gap-3"
                      >
                        <div>
                          <p className="font-medium">{r.donorId?.name || "Unknown donor"}</p>
                          <p className="text-xs text-muted-foreground">
                            {r.donorId?.city || "No city"}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <Badge
                            className={
                              r.status === "accepted"
                                ? "bg-emerald-100 text-emerald-700"
                                : r.status === "declined"
                                ? "bg-red-100 text-red-700"
                                : "bg-gray-100 text-gray-600"
                            }
                          >
                            {r.status}
                          </Badge>

                          {r.status === "accepted" && (
                            <Button
                              size="sm"
                              className="h-8"
                              onClick={async () => {
                                try {
                                  await hospitalService.confirmDonation(detailReq.id, r.donorId._id);

                                  toast({
                                    title: "Donation confirmed",
                                    description: `${r.donorId?.name || "Donor"} marked as completed.`,
                                  });

                                  await loadRequests();
                                  const updated = await hospitalService.getRequestById(detailReq.id);
                                  setFullRequest(updated);
                                  setDetailReq((prev) =>
                                    prev
                                      ? {
                                          ...prev,
                                          status:
                                            updated.status === "in_progress"
                                              ? "matched"
                                              : updated.status,
                                        }
                                      : prev
                                  );
                                } catch (err) {
                                  toast({
                                    title: "Failed to confirm donation",
                                    description:
                                      err instanceof Error ? err.message : "Server error",
                                    variant: "destructive",
                                  });
                                }
                              }}
                            >
                              Confirm Donation
                            </Button>
                          )}
                        </div>
>>>>>>> a2aeea4 (Almost Final Commit)
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No responses yet</p>
                )}
              </div>

              <div className="flex gap-4 text-sm">
                <span>
                  ✅ Accepted:{" "}
                  <strong>
                    {fullRequest.responses?.filter((r: any) => r.status === "accepted").length || 0}
                  </strong>
                </span>

                <span>
                  ❌ Declined:{" "}
                  <strong>
                    {fullRequest.responses?.filter((r: any) => r.status === "declined").length || 0}
                  </strong>
                </span>
              </div>

              <div className="p-3 rounded-lg border flex items-center justify-between">
                <span className="text-sm font-medium flex items-center gap-1.5">
                  <Package className="h-4 w-4 text-primary" />
                  Inventory Match
                </span>
                <span className="font-bold">
                  {detailReq.matchedInventoryUnits} / {detailReq.units} units
                </span>
              </div>

              {(detailReq.status === "pending" || detailReq.status === "matched") && (
                <div className="flex gap-3 pt-2">
                  <Button
                    className="flex-1 gap-2 bg-emerald-600 hover:bg-emerald-700"
                    onClick={() => handleFulfill(detailReq.id)}
                  >
                    <CheckCircle className="h-4 w-4" />
                    Mark Fulfilled
                  </Button>

                  <Button
                    variant="outline"
                    className="flex-1 gap-2 border-red-200 text-red-600 hover:bg-red-50"
                    onClick={() => handleCancel(detailReq.id)}
                  >
                    <XCircle className="h-4 w-4" />
                    Cancel
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No request details found.</p>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={showNotifs} onOpenChange={setShowNotifs}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-primary" />
                Notifications
              </span>
              <Button size="sm" variant="ghost" className="text-xs" onClick={markAllRead}>
                Mark all read
              </Button>
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-2 max-h-96 overflow-y-auto">
            {notifications.length > 0 ? (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-3 rounded-lg border ${n.read ? "bg-muted/20" : "bg-primary/5 border-primary/20"}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className={`text-sm ${n.read ? "text-muted-foreground" : "text-foreground font-medium"}`}>
                      {n.message}
                    </p>
                    {!n.read && <span className="w-2 h-2 rounded-full bg-primary shrink-0 mt-1" />}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{timeAgo(n.time)}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No notifications yet.</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default HospitalDashboard;