import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Bell, CheckCheck, Trash2, BellOff, Search,
  AlertTriangle, Shield, Droplets, Settings, Filter
} from "lucide-react";
import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  useNotifications,
  CATEGORY_META,
  formatTimestamp,
  NotificationCategory,
  AppNotification,
} from "@/contexts/NotificationContext";

// ── Category icon ─────────────────────────────────────────────────────────────
function CategoryIcon({ category, className }: { category: NotificationCategory; className?: string }) {
  const p = { className: className ?? "h-4 w-4" };
  switch (category) {
    case "emergency":    return <AlertTriangle {...p} />;
    case "donation":     return <Droplets      {...p} />;
    case "verification": return <Shield        {...p} />;
    default:             return <Settings      {...p} />;
  }
}

// ── Single notification item ──────────────────────────────────────────────────
function NotificationItem({ notification, onRead }: {
  notification: AppNotification;
  onRead: (id: string) => void;
}) {
  const { id, category, title, message, timestamp, isRead, urgent } = notification;
  const meta = CATEGORY_META[category];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 30, height: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div
        onClick={() => onRead(id)}
        className={`
          flex gap-4 p-5 rounded-xl border cursor-pointer transition-all duration-200 group
          ${!isRead
            ? `border-l-4 ${meta.borderColor} bg-card shadow-sm hover:shadow-md`
            : "border border-border/60 hover:bg-muted/40"
          }
          ${urgent && !isRead ? "bg-red-50/40" : "bg-card"}
        `}
      >
        {/* Icon */}
        <div className={`mt-0.5 w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${meta.color} group-hover:scale-105 transition-transform`}>
          <CategoryIcon category={category} className={`h-5 w-5 ${meta.textColor}`} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <h4 className={`text-sm font-bold leading-snug ${!isRead ? "text-foreground" : "text-muted-foreground"}`}>
              {title}
            </h4>
            <div className="flex items-center gap-2 shrink-0">
              {urgent && (
                <span className="text-[10px] font-black text-red-600 uppercase tracking-widest">URGENT</span>
              )}
              {!isRead && (
                <span className={`w-2.5 h-2.5 rounded-full ${meta.dotColor} shrink-0`} />
              )}
            </div>
          </div>
          <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{message}</p>
          <div className="flex items-center gap-2.5 mt-2.5">
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${meta.color} ${meta.textColor}`}>
              {meta.label}
            </span>
            <span className="text-xs text-muted-foreground">{formatTimestamp(timestamp)}</span>
            {!isRead && (
              <span className="text-xs text-primary font-medium ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                Click to mark read
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
const CATEGORIES: Array<{ value: NotificationCategory | "all"; label: string }> = [
  { value: "all",          label: "All" },
  { value: "emergency",    label: "Emergency" },
  { value: "donation",     label: "Donation" },
  { value: "verification", label: "Verification" },
  { value: "system",       label: "System" },
];

const Notifications = () => {
  const { notifications, unreadCount, markRead, markAllRead, clearAll, refetch, isLoading } = useNotifications();
  const [activeCategory, setActiveCategory] = useState<NotificationCategory | "all">("all");
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    return [...notifications]
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .filter(n => {
        if (activeCategory !== "all" && n.category !== activeCategory) return false;
        if (showUnreadOnly && n.isRead) return false;
        if (search && !n.title.toLowerCase().includes(search.toLowerCase()) &&
            !n.message.toLowerCase().includes(search.toLowerCase())) return false;
        return true;
      });
  }, [notifications, activeCategory, showUnreadOnly, search]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: notifications.length };
    notifications.forEach(n => {
      counts[n.category] = (counts[n.category] ?? 0) + 1;
    });
    return counts;
  }, [notifications]);

  return (
    <div className="min-h-screen bg-muted/20">
      <div className="container mx-auto px-4 py-8 max-w-3xl">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
                <Bell className="h-8 w-8 text-primary" />
                Notifications
                {unreadCount > 0 && (
                  <Badge variant="destructive" className="text-sm">{unreadCount} new</Badge>
                )}
              </h1>
              <p className="text-muted-foreground mt-1">
                Stay updated with donation alerts, verification status, and more
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
              <Button variant="ghost" size="sm" onClick={refetch} disabled={isLoading} className="gap-1.5 text-xs">
                {isLoading ? <span className="h-3 w-3 rounded-full border border-current border-t-transparent animate-spin" /> : <span>↻</span>}
                Refresh
              </Button>
              {unreadCount > 0 && (
                <Button variant="outline" size="sm" onClick={markAllRead} className="gap-1.5 text-xs">
                  <CheckCheck className="h-3.5 w-3.5" />Mark all read
                </Button>
              )}
              {notifications.length > 0 && (
                <Button
                  variant="outline" size="sm"
                  onClick={clearAll}
                  className="gap-1.5 text-xs text-muted-foreground hover:text-destructive hover:border-destructive/40"
                >
                  <Trash2 className="h-3.5 w-3.5" />Clear all
                </Button>
              )}
            </div>
          </div>
        </motion.div>

        {/* Controls */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="space-y-3 mb-6"
        >
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search notifications…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          {/* Category chips */}
          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
            {CATEGORIES.map(({ value, label }) => {
              const meta = value !== "all" ? CATEGORY_META[value] : null;
              const count = categoryCounts[value] ?? 0;
              const active = activeCategory === value;
              return (
                <button
                  key={value}
                  onClick={() => setActiveCategory(value)}
                  className={`
                    flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all duration-150
                    ${active
                      ? "bg-primary text-primary-foreground border-primary shadow-sm"
                      : "bg-background border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                    }
                  `}
                >
                  {meta && (
                    <span className={`w-1.5 h-1.5 rounded-full ${meta.dotColor}`} />
                  )}
                  {label}
                  <span className={`text-[10px] ${active ? "opacity-70" : "opacity-50"}`}>
                    {count}
                  </span>
                </button>
              );
            })}

            <div className="ml-auto">
              <button
                onClick={() => setShowUnreadOnly(p => !p)}
                className={`
                  text-xs font-medium px-3 py-1.5 rounded-full border transition-all
                  ${showUnreadOnly
                    ? "bg-primary/10 text-primary border-primary/30"
                    : "border-border text-muted-foreground hover:border-primary/30"
                  }
                `}
              >
                Unread only
              </button>
            </div>
          </div>
        </motion.div>

        {/* Notification list */}
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {filtered.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <Card>
                  <CardContent className="py-16 flex flex-col items-center gap-3">
                    <BellOff className="h-12 w-12 text-muted-foreground/30" />
                    <p className="text-muted-foreground font-medium">
                      {search ? "No matching notifications" : showUnreadOnly ? "No unread notifications" : "No notifications"}
                    </p>
                    {(search || showUnreadOnly) && (
                      <Button variant="ghost" size="sm" onClick={() => { setSearch(""); setShowUnreadOnly(false); }}>
                        Clear filters
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ) : (
              filtered.map(n => (
                <NotificationItem key={n.id} notification={n} onRead={markRead} />
              ))
            )}
          </AnimatePresence>
        </div>

        {/* Footer count */}
        {filtered.length > 0 && (
          <p className="text-xs text-muted-foreground text-center mt-6">
            Showing {filtered.length} of {notifications.length} notifications
          </p>
        )}
      </div>
    </div>
  );
};

export default Notifications;
