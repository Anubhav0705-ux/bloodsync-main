import { useRef, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bell, CheckCheck, ArrowRight, BellOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import {
  useNotifications,
  CATEGORY_META,
  formatTimestamp,
  NotificationCategory,
} from "@/contexts/NotificationContext";

// ── Category icon map ─────────────────────────────────────────────────────────
import { Shield, Droplets, AlertTriangle, Settings } from "lucide-react";

function CategoryIcon({ category, className }: { category: NotificationCategory; className?: string }) {
  const props = { className: className ?? "h-4 w-4" };
  switch (category) {
    case "emergency":     return <AlertTriangle {...props} />;
    case "donation":      return <Droplets      {...props} />;
    case "verification":  return <Shield        {...props} />;
    default:              return <Settings      {...props} />;
  }
}

// ── Single notification row ───────────────────────────────────────────────────

function NotifRow({
  id, category, title, message, timestamp, isRead, urgent, onRead,
}: {
  id: string; category: NotificationCategory; title: string; message: string;
  timestamp: Date; isRead: boolean; urgent?: boolean;
  onRead: (id: string) => void;
}) {
  const meta = CATEGORY_META[category];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className={`
        flex gap-3 px-4 py-3 cursor-pointer border-l-2 transition-colors
        ${!isRead
          ? `${meta.borderColor} bg-primary/[0.03] hover:bg-primary/[0.06]`
          : "border-l-transparent hover:bg-muted/50"
        }
        ${urgent && !isRead ? "bg-red-50/60 hover:bg-red-50" : ""}
      `}
      onClick={() => onRead(id)}
    >
      {/* Icon bubble */}
      <div className={`mt-0.5 w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${meta.color}`}>
        <CategoryIcon category={category} className={`h-4 w-4 ${meta.textColor}`} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className={`text-sm font-semibold leading-tight truncate ${!isRead ? "text-foreground" : "text-muted-foreground"}`}>
            {title}
          </p>
          {!isRead && (
            <span className={`mt-1 w-2 h-2 rounded-full shrink-0 ${meta.dotColor}`} />
          )}
        </div>
        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2 leading-relaxed">{message}</p>
        <div className="flex items-center gap-2 mt-1.5">
          <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${meta.color} ${meta.textColor}`}>
            {meta.label}
          </span>
          <span className="text-[10px] text-muted-foreground">{formatTimestamp(timestamp)}</span>
          {urgent && (
            <span className="text-[10px] font-bold text-red-600 uppercase tracking-wide">Urgent</span>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// ── Main bell + dropdown ──────────────────────────────────────────────────────

export function NotificationBell() {
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Most recent 6 for the dropdown preview
  const preview = [...notifications]
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
    .slice(0, 6);

  return (
    <div ref={ref} className="relative">
      {/* Bell button */}
      <button
        onClick={() => setOpen(o => !o)}
        className={`
          relative p-2 rounded-lg transition-colors
          ${open ? "bg-primary/10 text-primary" : "hover:bg-muted text-muted-foreground hover:text-foreground"}
        `}
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ""}`}
      >
        <Bell className="h-5 w-5" />
        <AnimatePresence>
          {unreadCount > 0 && (
            <motion.span
              key="badge"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="absolute -top-0.5 -right-0.5 bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 shadow-sm"
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute right-0 top-full mt-2 w-96 bg-background border border-border rounded-xl shadow-2xl shadow-black/10 overflow-hidden z-50"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/30">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-primary" />
                <span className="text-sm font-bold text-foreground">Notifications</span>
                {unreadCount > 0 && (
                  <Badge variant="destructive" className="text-[10px] h-4 px-1.5">{unreadCount}</Badge>
                )}
              </div>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    onClick={markAllRead}
                    className="text-[11px] text-primary font-medium hover:underline flex items-center gap-1"
                  >
                    <CheckCheck className="h-3 w-3" />Mark all read
                  </button>
                )}
              </div>
            </div>

            {/* Notification list */}
            <div className="max-h-[420px] overflow-y-auto divide-y divide-border/60">
              <AnimatePresence initial={false}>
                {preview.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center py-12 text-center"
                  >
                    <BellOff className="h-10 w-10 text-muted-foreground/30 mb-3" />
                    <p className="text-sm text-muted-foreground">All caught up!</p>
                    <p className="text-xs text-muted-foreground/60">No notifications yet</p>
                  </motion.div>
                ) : (
                  preview.map(n => (
                    <NotifRow key={n.id} {...n} onRead={id => { markRead(id); }} />
                  ))
                )}
              </AnimatePresence>
            </div>

            {/* Footer */}
            {notifications.length > 0 && (
              <div className="px-4 py-3 border-t border-border bg-muted/20">
                <Link
                  to="/notifications"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-center gap-1.5 text-xs text-primary font-medium hover:underline"
                >
                  View all notifications
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
