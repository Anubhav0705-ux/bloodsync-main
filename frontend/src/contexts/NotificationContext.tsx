import {
  createContext, useContext, useState, useEffect,
  useCallback, ReactNode,
} from "react";
import { notificationService } from "@/services/notificationService";
import { useAuth } from "@/contexts/AuthContext";

// ─── Types ─────────────────────────────────────────────────────────────────────

export type NotificationCategory = "system" | "donation" | "verification" | "emergency" | "request" | "alert" | "reminder" | "info";

export interface AppNotification {
  id: string;
  category: NotificationCategory;
  title: string;
  message: string;
  timestamp: Date;
  isRead: boolean;
  urgent?: boolean;
}

interface NotificationContextValue {
  notifications: AppNotification[];
  unreadCount: number;
  isLoading: boolean;
  markRead: (id: string) => void;
  markAllRead: () => void;
  clearAll: () => void;
  addNotification: (n: Omit<AppNotification, "id" | "timestamp" | "isRead">) => void;
  refetch: () => Promise<void>;
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

function mapType(type: string): NotificationCategory {
  const map: Record<string, NotificationCategory> = {
    request: "emergency", alert: "emergency", reminder: "donation",
    info: "system", verification: "verification", system: "system",
    donation: "donation",
  };
  return map[type] ?? "system";
}

function mapBackend(n: {
  _id: string; title: string; message: string;
  type: string; isRead: boolean; createdAt: string;
  metadata?: Record<string, unknown>;
}): AppNotification {
  return {
    id: n._id, category: mapType(n.type),
    title: n.title, message: n.message,
    timestamp: new Date(n.createdAt), isRead: n.isRead,
    urgent: n.type === "alert" || n.metadata?.urgency === "critical",
  };
}

// ─── Context ───────────────────────────────────────────────────────────────────

const NotificationContext = createContext<NotificationContextValue | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, user } = useAuth();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isLoading, setLoading]           = useState(false);

  const fetchNotifications = useCallback(async () => {
    // ── CRITICAL: never call backend for admin users — they have no JWT ──────
    if (!isAuthenticated || !user || user.role === "admin") return;

    setLoading(true);
    try {
      const { notifications: raw } = await notificationService.getAll();
      setNotifications(raw.map(mapBackend));
    } catch {
      // silent — keep whatever we have
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user?.role]); // eslint-disable-line

  // Fetch only when a real (non-admin) user is authenticated
  useEffect(() => {
    if (isAuthenticated && user && user.role !== "admin") {
      fetchNotifications();
  
      const interval = setInterval(() => {
        fetchNotifications();
      }, 15000);
  
      return () => clearInterval(interval);
    } else {
      setNotifications([]);
    }
  }, [isAuthenticated, user?.role, fetchNotifications]); // eslint-disable-line

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const markRead = useCallback(async (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    try { await notificationService.markAsRead(id); }
    catch { setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: false } : n)); }
  }, []);

  const markAllRead = useCallback(async () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    try { await notificationService.markAllAsRead(); }
    catch { fetchNotifications(); }
  }, [fetchNotifications]);

  const clearAll = useCallback(() => setNotifications([]), []);

  const addNotification = useCallback((n: Omit<AppNotification, "id" | "timestamp" | "isRead">) => {
    setNotifications(prev => [{
      ...n, id: `local-${Date.now()}`, timestamp: new Date(), isRead: false,
    }, ...prev]);
  }, []);

  return (
    <NotificationContext.Provider value={{
      notifications, unreadCount, isLoading,
      markRead, markAllRead, clearAll, addNotification,
      refetch: fetchNotifications,
    }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotifications must be inside <NotificationProvider>");
  return ctx;
}

// ─── Category metadata ────────────────────────────────────────────────────────

export const CATEGORY_META: Record<string, {
  label: string; color: string; textColor: string;
  borderColor: string; dotColor: string;
}> = {
  system:       { label: "System",       color: "bg-slate-100",   textColor: "text-slate-600",   borderColor: "border-l-slate-400",   dotColor: "bg-slate-400"   },
  donation:     { label: "Donation",     color: "bg-emerald-100", textColor: "text-emerald-700", borderColor: "border-l-emerald-500", dotColor: "bg-emerald-500" },
  verification: { label: "Verification", color: "bg-blue-100",    textColor: "text-blue-700",    borderColor: "border-l-blue-500",    dotColor: "bg-blue-500"    },
  emergency:    { label: "Emergency",    color: "bg-red-100",     textColor: "text-red-700",     borderColor: "border-l-red-500",     dotColor: "bg-red-500"     },
  request:      { label: "Request",      color: "bg-red-100",     textColor: "text-red-700",     borderColor: "border-l-red-500",     dotColor: "bg-red-500"     },
  alert:        { label: "Alert",        color: "bg-red-100",     textColor: "text-red-700",     borderColor: "border-l-red-500",     dotColor: "bg-red-500"     },
  reminder:     { label: "Reminder",     color: "bg-emerald-100", textColor: "text-emerald-700", borderColor: "border-l-emerald-500", dotColor: "bg-emerald-500" },
  info:         { label: "Info",         color: "bg-slate-100",   textColor: "text-slate-600",   borderColor: "border-l-slate-400",   dotColor: "bg-slate-400"   },
};

export function formatTimestamp(date: Date): string {
  const diff = Date.now() - date.getTime();
  const min  = Math.floor(diff / 60000);
  const hr   = Math.floor(diff / 3600000);
  const day  = Math.floor(diff / 86400000);
  if (min < 1)  return "just now";
  if (min < 60) return `${min}m ago`;
  if (hr < 24)  return `${hr}h ago`;
  if (day < 7)  return `${day}d ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
