import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Clock, Users, Phone, Building, CheckCircle2, LifeBuoy, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import BloodGroupSelector from "@/components/forms/BloodGroupSelector";
import RequestCard from "@/components/cards/RequestCard";
import { Badge } from "@/components/ui/badge";
import { hospitalService } from "@/services/hospitalService";

const urgencyLevels = [
  { value: "normal", label: "Normal" },
  { value: "urgent", label: "Urgent" },
  { value: "critical", label: "Critical" },
];

type UrgencyLevel = "normal" | "urgent" | "critical";

type RequestCardType = {
  id: string;
  patientName: string;
  bloodGroup: string;
  unitsRequired: number;
  hospitalName: string;
  location: string;
  urgency: string;
  contactNumber: string;
  status: string;
  createdAt: string;
};

const BloodRequest = () => {
  const [submitted, setSubmitted] = useState(false);
  const [requests, setRequests] = useState<RequestCardType[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(true);
  const [formSubmitting, setFormSubmitting] = useState(false);

  const [formData, setFormData] = useState<{
    patientName: string;
    bloodGroup: string;
    unitsRequired: string;
    hospitalName: string;
    location: string;
    urgency: "" | UrgencyLevel;
    contactNumber: string;
  }>({
    patientName: "",
    bloodGroup: "",
    unitsRequired: "",
    hospitalName: "",
    location: "",
    urgency: "",
    contactNumber: "",
  });

  const { toast } = useToast();

  const loadRequests = async () => {
    try {
      const requestsRes = await hospitalService.getRequests();
      const requestList = Array.isArray(requestsRes) ? requestsRes : [];

      const formattedRequests: RequestCardType[] = requestList.map((req: any) => ({
        id: req._id || req.id || `req-${Math.random()}`,
        patientName: req.patientName || "Unknown Patient",
        bloodGroup: req.bloodGroup || "",
        unitsRequired: Number(req.unitsRequired || 0),
        hospitalName: req.hospitalName || "Hospital",
        location: req.location || req.city || "",
        urgency: req.urgency || "normal",
        contactNumber: req.contactNumber || "",
        status: req.status || "pending",
        createdAt: req.createdAt
          ? new Date(req.createdAt).toLocaleString()
          : "Recently created",
      }));

      setRequests(formattedRequests);
    } catch (error) {
      console.error("Failed to load requests:", error);
      toast({
        title: "Failed to load requests",
        description: "Could not load blood request history.",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        setLoadingRequests(true);

        const [profileRes] = await Promise.allSettled([
          hospitalService.getProfile(),
        ]);

        if (profileRes.status === "fulfilled") {
          const profile = profileRes.value;

          setFormData((prev) => ({
            ...prev,
            hospitalName: profile?.hospitalName || "",
            location: profile?.city || "",
          }));
        }

        await loadRequests();
      } catch (error) {
        console.error("Failed to load blood request page data:", error);
        toast({
          title: "Failed to load data",
          description: "Could not load hospital profile or requests.",
          variant: "destructive",
        });
      } finally {
        setLoadingRequests(false);
      }
    };

    loadInitialData();
  }, [toast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const {
      patientName,
      bloodGroup,
      unitsRequired,
      hospitalName,
      location,
      urgency,
      contactNumber,
    } = formData;

    if (
      !patientName ||
      !bloodGroup ||
      !unitsRequired ||
      !hospitalName ||
      !location ||
      !urgency ||
      !contactNumber
    ) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    try {
      setFormSubmitting(true);

      const payload = {
        patientName,
        bloodGroup: bloodGroup as any,
        unitsRequired: Number(unitsRequired),
        hospitalName,
        location,
        urgency: urgency as UrgencyLevel,
        contactNumber,
      };

      await hospitalService.createRequest(payload);

      await loadRequests();

      setSubmitted(true);

      toast({
        title: "Request Submitted",
        description: "Blood request created successfully.",
      });

      setTimeout(() => {
        setSubmitted(false);
        setFormData((prev) => ({
          patientName: "",
          bloodGroup: "",
          unitsRequired: "",
          hospitalName: prev.hospitalName,
          location: prev.location,
          urgency: "",
          contactNumber: "",
        }));
      }, 3000);
    } catch (error) {
      console.error("Failed to submit blood request:", error);
      toast({
        title: "Submission Failed",
        description: "Could not submit the blood request.",
        variant: "destructive",
      });
    } finally {
      setFormSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen py-8 lg:py-12 bg-muted/20">
      <div className="container mx-auto px-4 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-4">
            <LifeBuoy className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-3xl lg:text-4xl font-bold text-foreground mb-2">
            Request Blood Donation
          </h1>
          <p className="text-lg text-muted-foreground">
            Submit a real blood request and track it from your dashboard
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center py-20"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200 }}
                  >
                    <CheckCircle2 className="h-24 w-24 text-success mb-6" />
                  </motion.div>
                  <h2 className="text-2xl font-bold text-foreground mb-2">
                    Request Submitted Successfully!
                  </h2>
                  <p className="text-muted-foreground text-center max-w-md">
                    Your request has been saved to the system and can now be tracked.
                  </p>
                </motion.div>
              ) : (
                <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <Card className="shadow-lg">
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <LifeBuoy className="mr-2 h-5 w-5 text-primary" />
                        Blood Request Form
                      </CardTitle>
                      <CardDescription>
                        Provide details about your blood requirement
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-4">
                          <h3 className="text-lg font-semibold text-foreground">Patient & Blood Info</h3>
                          <div className="grid md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="patientName">Patient Name *</Label>
                              <Input
                                id="patientName"
                                placeholder="Full name"
                                value={formData.patientName}
                                onChange={(e) =>
                                  setFormData({ ...formData, patientName: e.target.value })
                                }
                                required
                              />
                            </div>

                            <BloodGroupSelector
                              value={formData.bloodGroup}
                              onValueChange={(v) =>
                                setFormData({ ...formData, bloodGroup: v })
                              }
                              label="Blood Group Needed"
                              required
                            />

                            <div className="space-y-2">
                              <Label>Units Required *</Label>
                              <Input
                                type="number"
                                placeholder="e.g., 2"
                                min="1"
                                max="10"
                                value={formData.unitsRequired}
                                onChange={(e) =>
                                  setFormData({ ...formData, unitsRequired: e.target.value })
                                }
                                required
                              />
                            </div>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <h3 className="text-lg font-semibold text-foreground">Hospital & Location</h3>
                          <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label>
                                <Building className="inline mr-1 h-4 w-4" />
                                Hospital Name *
                              </Label>
                              <Input
                                placeholder="Hospital name"
                                value={formData.hospitalName}
                                onChange={(e) =>
                                  setFormData({ ...formData, hospitalName: e.target.value })
                                }
                                required
                              />
                            </div>

                            <div className="space-y-2">
                              <Label>
                                <MapPin className="inline mr-1 h-4 w-4" />
                                Location *
                              </Label>
                              <Input
                                placeholder="City or area"
                                value={formData.location}
                                onChange={(e) =>
                                  setFormData({ ...formData, location: e.target.value })
                                }
                                required
                              />
                            </div>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <h3 className="text-lg font-semibold text-foreground">Urgency & Contact</h3>
                          <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label>Urgency Level *</Label>
                              <Select
                                value={formData.urgency}
                                onValueChange={(v) =>
                                  setFormData({ ...formData, urgency: v as UrgencyLevel })
                                }
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select urgency" />
                                </SelectTrigger>
                                <SelectContent>
                                  {urgencyLevels.map((l) => (
                                    <SelectItem key={l.value} value={l.value}>
                                      <div className="flex items-center">
                                        <Clock className="mr-2 h-4 w-4" />
                                        {l.label}
                                      </div>
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>

                            <div className="space-y-2">
                              <Label>
                                <Phone className="inline mr-1 h-4 w-4" />
                                Contact Number *
                              </Label>
                              <Input
                                type="tel"
                                placeholder="+91 9876543210"
                                value={formData.contactNumber}
                                onChange={(e) =>
                                  setFormData({ ...formData, contactNumber: e.target.value })
                                }
                                required
                              />
                            </div>
                          </div>
                        </div>

                        <Button type="submit" size="lg" className="w-full group" disabled={formSubmitting}>
                          <LifeBuoy className="mr-2 h-5 w-5" />
                          {formSubmitting ? "Submitting..." : "Submit Blood Request"}
                        </Button>
                      </form>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-8">
              <h2 className="text-xl font-bold text-foreground mb-4">Recent Requests</h2>

              {loadingRequests ? (
                <p className="text-muted-foreground">Loading requests...</p>
              ) : requests.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-4">
                  {requests.slice(0, 4).map((req) => (
                    <RequestCard key={req.id} request={req as any} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-8">
                    <p className="text-muted-foreground text-center">
                      No blood requests found yet.
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <Users className="mr-2 h-5 w-5 text-primary" />
                  Matching Donors
                </CardTitle>
                <CardDescription>
                  Real donor matching is not connected yet.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="p-3 border rounded-lg bg-muted/30">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline">Coming Soon</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    This section was previously using mock donor data and has been temporarily disabled until real donor matching is connected.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Nearby Blood Banks</CardTitle>
                <CardDescription>
                  Real blood bank discovery is not connected yet.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  This section was using mock blood bank data and has been temporarily disabled.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="pt-6 text-center space-y-2">
                <Clock className="mx-auto h-12 w-12 text-primary" />
                <h3 className="font-semibold">Emergency Support</h3>
                <p className="text-sm text-muted-foreground">
                  For critical emergencies, call your configured emergency contact line.
                </p>
                <Button variant="outline" size="sm" className="w-full">
                  <Phone className="mr-2 h-4 w-4" />
                  Call Emergency Line
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BloodRequest;