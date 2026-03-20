import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Phone } from "lucide-react";
import { BloodBank } from "@/services/mockData";
import { motion } from "framer-motion";

interface BloodBankCardProps {
  bank: BloodBank;
}

const BloodBankCard = ({ bank }: BloodBankCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="hover:shadow-md transition-all duration-200">
        <CardContent className="p-4">
          <h4 className="font-semibold text-foreground mb-2">{bank.name}</h4>
          <div className="space-y-1.5 text-sm text-muted-foreground mb-3">
            <div className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5" />
              <span>{bank.location} • {bank.distance}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5" />
              <span>{bank.phone}</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-1 mb-3">
            {bank.availableTypes.map((type) => (
              <Badge key={type} variant="outline" className="font-mono text-xs">{type}</Badge>
            ))}
          </div>
          <Button size="sm" variant="outline" className="w-full">Contact</Button>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default BloodBankCard;
