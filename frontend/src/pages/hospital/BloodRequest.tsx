import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { LifeBuoy, MapPin, Clock, Users, Phone, Building, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import BloodGroupSelector from "@/components/forms/BloodGroupSelector";
import BloodBankCard from "@/components/cards/BloodBankCard";
import RequestCard from "@/components/cards/RequestCard";
import { urgencyLevels, nearbyBloodBanks, matchingDonors, bloodRequestsData, type BloodRequest as BloodRequestType } from "@/services/mockData";

const BloodRequest = () => {
  const [submitted, setSubmitted] = useState(false);
  const [requests, setRequests] = useState<BloodRequestType[]>(bloodRequestsData);
  const [formData, setFormData] = useState({
    patientName: "",
    bloodGroup: "",
    unitsRequired: "",
    hospitalName: "",
    location: "",
    urgency: "",
    contactNumber: "",
  });
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { patientName, bloodGroup, unitsRequired, hospitalName, location, urgency, contactNumber } = formData;
    if (!patientName || !bloodGroup || !unitsRequired || !hospitalName || !location || !urgency || !contactNumber) {
      toast({ title: "Missing Information", description: "Please fill in all required fields.", variant: "destructive" });
      return;
    }

    const newRequest: BloodRequestType = {
      id: `REQ-${String(requests.length + 1).padStart(3, "0")}`,
      patientName,
      bloodGroup: bloodGroup as BloodRequestType["bloodGroup"],
      unitsRequired: parseInt(unitsRequired),
      hospitalName,
      location,
      urgency: urgency as BloodRequestType["urgency"],
      contactNumber,
      status: "pending",
      createdAt: "Just now",
    };

    setRequests([newRequest, ...requests]);
    setSubmitted(true);

    if (urgency === "critical") {
      toast({ title: "🚨 Emergency Alert Sent!", description: "Nearby donors with matching blood type have been notified immediately.", variant: "destructive" });
    }

    setTimeout(() => {
      setSubmitted(false);
      setFormData({ patientName: "", bloodGroup: "", unitsRequired: "", hospitalName: "", location: "", urgency: "", contactNumber: "" });
    }, 3000);
  };

  const filteredDonors = formData.bloodGroup
    ? matchingDonors.filter(d => d.bloodType === formData.bloodGroup)
    : matchingDonors;

  return (
    <div className="min-h-screen py-8 lg:py-12 bg-muted/20">
      <div className="container mx-auto px-4 max-w-6xl">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-4">
            <LifeBuoy className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-3xl lg:text-4xl font-bold text-foreground mb-2">Request Blood Donation</h1>
          <p className="text-lg text-muted-foreground">Submit a request and connect with nearby donors instantly</p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div key="success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center justify-center py-20">
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200 }}>
                    <CheckCircle2 className="h-24 w-24 text-success mb-6" />
                  </motion.div>
                  <h2 className="text-2xl font-bold text-foreground mb-2">Request Submitted Successfully!</h2>
                  <p className="text-muted-foreground text-center max-w-md">Nearby donors and blood banks have been notified. You'll receive updates shortly.</p>
                </motion.div>
              ) : (
                <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <Card className="shadow-lg">
                    <CardHeader>
                      <CardTitle className="flex items-center"><LifeBuoy className="mr-2 h-5 w-5 text-primary" />Blood Request Form</CardTitle>
                      <CardDescription>Provide details about your blood requirement</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-4">
                          <h3 className="text-lg font-semibold text-foreground">Patient & Blood Info</h3>
                          <div className="grid md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="patientName">Patient Name *</Label>
                              <Input id="patientName" placeholder="Full name" value={formData.patientName} onChange={e => setFormData({...formData, patientName: e.target.value})} required />
                            </div>
                            <BloodGroupSelector value={formData.bloodGroup} onValueChange={v => setFormData({...formData, bloodGroup: v})} label="Blood Group Needed" required />
                            <div className="space-y-2">
                              <Label>Units Required *</Label>
                              <Input type="number" placeholder="e.g., 2" min="1" max="10" value={formData.unitsRequired} onChange={e => setFormData({...formData, unitsRequired: e.target.value})} required />
                            </div>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <h3 className="text-lg font-semibold text-foreground">Hospital & Location</h3>
                          <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label><Building className="inline mr-1 h-4 w-4" />Hospital Name *</Label>
                              <Input placeholder="Hospital name" value={formData.hospitalName} onChange={e => setFormData({...formData, hospitalName: e.target.value})} required />
                            </div>
                            <div className="space-y-2">
                              <Label><MapPin className="inline mr-1 h-4 w-4" />Location *</Label>
                              <Input placeholder="City or area" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} required />
                            </div>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <h3 className="text-lg font-semibold text-foreground">Urgency & Contact</h3>
                          <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label>Urgency Level *</Label>
                              <Select value={formData.urgency} onValueChange={v => setFormData({...formData, urgency: v})}>
                                <SelectTrigger><SelectValue placeholder="Select urgency" /></SelectTrigger>
                                <SelectContent>
                                  {urgencyLevels.map(l => (
                                    <SelectItem key={l.value} value={l.value}>
                                      <div className="flex items-center"><Clock className="mr-2 h-4 w-4" />{l.label}</div>
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-2">
                              <Label><Phone className="inline mr-1 h-4 w-4" />Contact Number *</Label>
                              <Input type="tel" placeholder="+1 (555) 123-4567" value={formData.contactNumber} onChange={e => setFormData({...formData, contactNumber: e.target.value})} required />
                            </div>
                          </div>
                        </div>

                        <Button type="submit" size="lg" className="w-full group">
                          <LifeBuoy className="mr-2 h-5 w-5" />
                          Submit Blood Request
                        </Button>
                      </form>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Recent Requests */}
            <div className="mt-8">
              <h2 className="text-xl font-bold text-foreground mb-4">Recent Requests</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {requests.slice(0, 4).map((req, i) => (
                  <RequestCard key={req.id} request={req} />
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Matching Donors */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-lg"><Users className="mr-2 h-5 w-5 text-primary" />Matching Donors</CardTitle>
                <CardDescription>
                  {formData.bloodGroup ? `Donors with ${formData.bloodGroup} blood type` : "Available donors in your area"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {filteredDonors.map((donor, i) => (
                  <div key={i} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex items-center space-x-3">
                      <Badge variant="outline" className="font-mono">{donor.bloodType}</Badge>
                      <div>
                        <div className="font-medium text-sm">{donor.count} donors</div>
                        <div className="text-xs text-muted-foreground flex items-center"><MapPin className="mr-1 h-3 w-3" />{donor.distance}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Nearby Blood Banks */}
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-3">Nearby Blood Banks</h3>
              <div className="space-y-3">
                {nearbyBloodBanks.slice(0, 3).map(bank => (
                  <BloodBankCard key={bank.id} bank={bank} />
                ))}
              </div>
            </div>

            {/* Emergency Card */}
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="pt-6 text-center space-y-2">
                <Clock className="mx-auto h-12 w-12 text-primary" />
                <h3 className="font-semibold">Emergency Support</h3>
                <p className="text-sm text-muted-foreground">For critical emergencies, call our 24/7 hotline</p>
                <Button variant="outline" size="sm" className="w-full"><Phone className="mr-2 h-4 w-4" />Call Emergency Line</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BloodRequest;
