import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bell, AlertTriangle, Clock, Droplets, Info } from "lucide-react";
import { Notification } from "@/services/mockData";
import { motion } from "framer-motion";

interface NotificationCardProps {
  notification: Notification;
  onRead?: (id: string) => void;
}

const NotificationCard = ({ notification, onRead }: NotificationCardProps) => {
  const getIcon = () => {
    switch (notification.type) {
      case "request": return <Droplets className="h-5 w-5 text-primary" />;
      case "alert": return <AlertTriangle className="h-5 w-5 text-destructive" />;
      case "reminder": return <Clock className="h-5 w-5 text-warning" />;
      case "expiry": return <AlertTriangle className="h-5 w-5 text-urgency-medium" />;
      case "info": return <Info className="h-5 w-5 text-muted-foreground" />;
      default: return <Bell className="h-5 w-5" />;
    }
  };

  const getUrgencyBadge = () => {
    if (!notification.urgency) return null;
    const variant = notification.urgency === "critical" ? "destructive" : notification.urgency === "urgent" ? "secondary" : "outline";
    return <Badge variant={variant} className="text-xs">{notification.urgency}</Badge>;
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.2 }}
    >
      <Card
        className={`p-4 cursor-pointer transition-all duration-200 hover:shadow-md ${
          !notification.read ? "border-l-4 border-l-primary bg-primary/5" : "hover:bg-muted/50"
        }`}
        onClick={() => onRead?.(notification.id)}
      >
        <div className="flex gap-3">
          <div className="mt-0.5">{getIcon()}</div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-semibold text-sm text-foreground truncate">{notification.title}</h4>
              {getUrgencyBadge()}
            </div>
            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{notification.message}</p>
            <span className="text-xs text-muted-foreground mt-2 block">{notification.time}</span>
          </div>
        </div>
      </Card>
    </motion.div>
  );
};

export default NotificationCard;
