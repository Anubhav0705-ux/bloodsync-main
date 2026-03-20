import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Phone, Clock, Building } from "lucide-react";
import { BloodRequest } from "@/services/mockData";
import { motion } from "framer-motion";

interface RequestCardProps {
  request: BloodRequest;
  onViewDetails?: (id: string) => void;
}

const RequestCard = ({ request, onViewDetails }: RequestCardProps) => {
  const getUrgencyVariant = (urgency: string) => {
    switch (urgency) {
      case "critical": return "destructive" as const;
      case "urgent": return "secondary" as const;
      default: return "outline" as const;
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "fulfilled": return "default" as const;
      case "in_progress": return "secondary" as const;
      default: return "outline" as const;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 overflow-hidden">
        {request.urgency === "critical" && (
          <div className="h-1 bg-destructive" />
        )}
        <CardContent className="p-5">
          <div className="flex items-start justify-between mb-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Badge variant="outline" className="font-mono font-bold text-base px-2.5">
                  {request.bloodGroup}
                </Badge>
                <Badge variant={getUrgencyVariant(request.urgency)}>
                  {request.urgency}
                </Badge>
              </div>
              <h3 className="font-semibold text-foreground">{request.patientName}</h3>
            </div>
            <Badge variant={getStatusVariant(request.status)} className="capitalize">
              {request.status.replace("_", " ")}
            </Badge>
          </div>

          <div className="space-y-1.5 text-sm text-muted-foreground mb-4">
            <div className="flex items-center gap-2">
              <Building className="h-3.5 w-3.5" />
              <span>{request.hospitalName}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5" />
              <span>{request.location}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5" />
              <span>{request.contactNumber}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-3.5 w-3.5" />
              <span>{request.createdAt}</span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">{request.unitsRequired} unit(s) needed</span>
            <Button size="sm" variant="outline" onClick={() => onViewDetails?.(request.id)}>
              View Details
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default RequestCard;
