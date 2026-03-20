import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { bloodTypes } from "@/services/mockData";

interface BloodGroupSelectorProps {
  value: string;
  onValueChange: (value: string) => void;
  label?: string;
  required?: boolean;
  id?: string;
}

const BloodGroupSelector = ({ value, onValueChange, label = "Blood Group", required = false }: BloodGroupSelectorProps) => {
  return (
    <div className="space-y-2">
      <Label>{label} {required && "*"}</Label>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger>
          <SelectValue placeholder="Select blood group" />
        </SelectTrigger>
        <SelectContent>
          {bloodTypes.map((type) => (
            <SelectItem key={type} value={type}>
              <span className="font-mono font-semibold">{type}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default BloodGroupSelector;
