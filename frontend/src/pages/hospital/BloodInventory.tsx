import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Droplets, AlertTriangle, Search, MapPin, Clock, Filter } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";
import BloodStockCard from "@/components/BloodStockCard";
import BloodGroupSelector from "@/components/forms/BloodGroupSelector";
import BloodBankCard from "@/components/cards/BloodBankCard";
import StatCard from "@/components/cards/StatCard";
import { bloodStockData, nearbyBloodBanks } from "@/services/mockData";

const BloodInventory = () => {
  const [searchBloodGroup, setSearchBloodGroup] = useState("");
  const [searchLocation, setSearchLocation] = useState("");

  const filteredStock = searchBloodGroup
    ? bloodStockData.filter(s => s.bloodType === searchBloodGroup)
    : bloodStockData;

  const filteredBanks = searchLocation
    ? nearbyBloodBanks.filter(b => b.location.toLowerCase().includes(searchLocation.toLowerCase()) || b.name.toLowerCase().includes(searchLocation.toLowerCase()))
    : nearbyBloodBanks;

  const totalUnits = bloodStockData.reduce((a, b) => a + b.units, 0);
  const criticalTypes = bloodStockData.filter(s => s.urgency === "high").length;
  const expiringUnits = bloodStockData.filter(s => s.expirationDays <= 7);

  return (
    <div className="min-h-screen bg-muted/20">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Blood Inventory</h1>
          <p className="text-muted-foreground">Real-time blood availability and stock management</p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard title="Total Units" value={String(totalUnits)} icon={Droplets} iconColor="text-primary" />
          <StatCard title="Blood Types" value="8" icon={Droplets} iconColor="text-primary" />
          <StatCard title="Critical Shortage" value={String(criticalTypes)} icon={AlertTriangle} iconColor="text-destructive" trend="down" change="Need attention" />
          <StatCard title="Expiring Soon" value={String(expiringUnits.length)} icon={Clock} iconColor="text-urgency-medium" />
        </div>

        {/* Search */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center"><Search className="mr-2 h-5 w-5 text-primary" />Search Blood Availability</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4 items-end">
              <BloodGroupSelector value={searchBloodGroup} onValueChange={setSearchBloodGroup} label="Filter by Blood Group" />
              <div className="space-y-2">
                <label className="text-sm font-medium"><MapPin className="inline mr-1 h-4 w-4" />Search by Location</label>
                <Input placeholder="Enter city or area" value={searchLocation} onChange={e => setSearchLocation(e.target.value)} />
              </div>
              <Button variant="outline" onClick={() => { setSearchBloodGroup(""); setSearchLocation(""); }}>
                <Filter className="mr-2 h-4 w-4" />Clear Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Stock Grid */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-foreground mb-4">Stock Levels</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {filteredStock.map(stock => <BloodStockCard key={stock.bloodType} {...stock} />)}
          </div>
          {filteredStock.length === 0 && (
            <p className="text-center text-muted-foreground py-8">No results for the selected blood group.</p>
          )}
        </div>

        {/* Expiry Alerts */}
        {expiringUnits.length > 0 && (
          <Card className="mb-8 border-urgency-high/20 bg-urgency-high/5">
            <CardHeader>
              <CardTitle className="flex items-center text-destructive"><AlertTriangle className="mr-2 h-5 w-5" />Blood Expiry Alerts</CardTitle>
              <CardDescription>Units nearing expiry that need immediate action</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {expiringUnits.map(unit => (
                <div key={unit.bloodType} className="flex items-center justify-between p-3 border border-urgency-high/20 rounded-lg bg-background">
                  <div className="flex items-center gap-3">
                    <Badge variant="destructive" className="font-mono">{unit.bloodType}</Badge>
                    <div>
                      <div className="font-medium">{unit.units} units</div>
                      <div className="text-sm text-muted-foreground">{unit.expirationDays} days until expiry</div>
                    </div>
                  </div>
                  <Badge variant="destructive">Expiring Soon</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Nearby Blood Banks */}
        <div>
          <h2 className="text-xl font-bold text-foreground mb-4">Blood Banks</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredBanks.map(bank => <BloodBankCard key={bank.id} bank={bank} />)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BloodInventory;
