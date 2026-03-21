import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
<<<<<<< HEAD
import { Clock, Users, Phone, Building, CheckCircle2, LifeBuoy, MapPin } from "lucide-react";
=======
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Clock, Users, Phone, Building, CheckCircle2, LifeBuoy, MapPin, Eye } from "lucide-react";
>>>>>>> a2aeea4 (Almost Final Commit)
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import BloodGroupSelector from "@/components/forms/BloodGroupSelector";
<<<<<<< HEAD
import RequestCard from "@/components/cards/RequestCard";
=======
>>>>>>> a2aeea4 (Almost Final Commit)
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
<<<<<<< HEAD
=======

const urgencyBadgeClass = (urgency: string) => {
  if (urgency === "critical") return "bg-red-100 text-red-700 border-red-200";
  if (urgency === "urgent") return "bg-amber-100 text-amber-700 border-amber-200";
  return "bg-blue-100 text-blue-700 border-blue-200";
};

const statusBadgeClass = (status: string) => {
  if (status === "fulfilled") return "bg-emerald-100 text-emerald-700 border-emerald-200";
  if (status === "cancelled") return "bg-gray-100 text-gray-600 border-gray-200";
  if (status === "matched" || status === "in_progress") return "bg-blue-100 text-blue-700 border-blue-200";
  return "bg-amber-100 text-amber-700 border-amber-200";
};
>>>>>>> a2aeea4 (Almost Final Commit)

const BloodRequest = () => {
  const [submitted, setSubmitted] = useState(false);
  const [requests, setRequests] = useState<RequestCardType[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(true);
  const [formSubmitting, setFormSubmitting] = useState(false);
<<<<<<< HEAD
=======
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [isRequestDetailOpen, setIsRequestDetailOpen] = useState(false);
  const [isLoadingRequestDetail, setIsLoadingRequestDetail] = useState(false);
>>>>>>> a2aeea4 (Almost Final Commit)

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

<<<<<<< HEAD
=======
  const handleViewRequest = async (requestId: string) => {
    try {
      setIsLoadingRequestDetail(true);
      const request = await hospitalService.getRequestById(requestId);
      setSelectedRequest(request);
      setIsRequestDetailOpen(true);
    } catch (error) {
      toast({
        title: "Failed to load request",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoadingRequestDetail(false);
    }
  };

>>>>>>> a2aeea4 (Almost Final Commit)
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

<<<<<<< HEAD
        const [profileRes] = await Promise.allSettled([
          hospitalService.getProfile(),
        ]);
=======
        const [profileRes] = await Promise.allSettled([hospitalService.getProfile()]);
>>>>>>> a2aeea4 (Almost Final Commit)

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
<<<<<<< HEAD

=======
>>>>>>> a2aeea4 (Almost Final Commit)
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
<<<<<<< HEAD
                    <RequestCard key={req.id} request={req as any} />
=======
                    <Card key={req.id} className="shadow-sm rounded-2xl">
                      <CardContent className="p-4 space-y-4">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">{req.bloodGroup || "—"}</Badge>
                            <Badge className={urgencyBadgeClass(req.urgency)}>{req.urgency}</Badge>
                          </div>
                          <Badge className={statusBadgeClass(req.status)}>{req.status}</Badge>
                        </div>

                        <div>
                          <p className="font-semibold text-foreground">{req.patientName}</p>
                        </div>

                        <div className="space-y-2 text-sm text-muted-foreground">
                          <p className="flex items-center gap-2">
                            <Building className="h-4 w-4" />
                            {req.hospitalName || "Hospital"}
                          </p>
                          <p className="flex items-center gap-2">
                            <MapPin className="h-4 w-4" />
                            {req.location || "—"}
                          </p>
                          <p className="flex items-center gap-2">
                            <Phone className="h-4 w-4" />
                            {req.contactNumber || "—"}
                          </p>
                          <p className="flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            {req.createdAt}
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-2">
                          <p className="font-medium text-foreground">{req.unitsRequired} unit(s) needed</p>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewRequest(req.id)}
                          >
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
>>>>>>> a2aeea4 (Almost Final Commit)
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
<<<<<<< HEAD
            <Card>
=======
          <Card>
>>>>>>> a2aeea4 (Almost Final Commit)
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <Users className="mr-2 h-5 w-5 text-primary" />
                  Matching Donors
                </CardTitle>
                <CardDescription>
<<<<<<< HEAD
                  Real donor matching is not connected yet.
=======
                  Showing matched donors for the selected request
>>>>>>> a2aeea4 (Almost Final Commit)
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-3">
<<<<<<< HEAD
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

=======
                {selectedRequest ? (
                  selectedRequest.matchedDonors?.length ? (
                    <div className="space-y-3">
                      {selectedRequest.matchedDonors.map((donor: any) => {
                        const response =
                          selectedRequest.responses?.find(
                            (r: any) =>
                              (r.donorId?._id || r.donorId) === donor._id
                          ) || null;

                        return (
                          <div key={donor._id} className="p-3 border rounded-lg bg-muted/20">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p className="font-medium text-foreground">
                                  {donor.name || "Unknown donor"}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  {donor.city || "No city"}
                                  {donor.phone ? ` • ${donor.phone}` : ""}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  {donor.bloodGroup || selectedRequest.bloodGroup}
                                </p>
                              </div>

                              <Badge
                                className={
                                  response?.status === "accepted"
                                    ? "bg-emerald-100 text-emerald-700"
                                    : response?.status === "declined"
                                    ? "bg-red-100 text-red-700"
                                    : "bg-amber-100 text-amber-700"
                                }
                              >
                                {response?.status || "matched"}
                              </Badge>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="p-3 border rounded-lg bg-muted/30">
                      <p className="text-sm text-muted-foreground">
                        No matched donors for this request yet.
                      </p>
                    </div>
                  )
                ) : (
                  <div className="p-3 border rounded-lg bg-muted/30">
                    <p className="text-sm text-muted-foreground">
                      Open a request using <strong>View Details</strong> to see matched donors here.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  🚨 Emergency Insights
                </CardTitle>
                <CardDescription>
                  Real-time system awareness
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">

                {/* Critical Requests */}
                <div>
                  <p className="text-sm font-semibold mb-2">Critical Requests</p>

                  {requests.filter(r => r.urgency === "critical" && r.status !== "fulfilled").length > 0 ? (
                    requests
                      .filter(r => r.urgency === "critical" && r.status !== "fulfilled")
                      .slice(0, 2)
                      .map(r => (
                        <div key={r.id} className="p-2 border rounded-md mb-2 bg-red-50">
                          <p className="text-sm font-medium">{r.patientName}</p>
                          <p className="text-xs text-muted-foreground">
                            {r.bloodGroup} • {r.unitsRequired} units
                          </p>
                        </div>
                      ))
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      No critical requests
                    </p>
                  )}
                </div>

                {/* Request Stats */}
                <div>
                  <p className="text-sm font-semibold mb-2">Quick Stats</p>

                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="p-2 rounded bg-muted/30">
                      <p className="text-lg font-bold">{requests.length}</p>
                      <p className="text-xs text-muted-foreground">Total</p>
                    </div>

                    <div className="p-2 rounded bg-muted/30">
                      <p className="text-lg font-bold">
                        {requests.filter(r => r.status === "fulfilled").length}
                      </p>
                      <p className="text-xs text-muted-foreground">Fulfilled</p>
                    </div>
                  </div>
                </div>

                {/* Emergency CTA */}
                <div className="pt-2">
                  <Button variant="outline" size="sm" className="w-full">
                    📞 Call Emergency Line
                  </Button>
                </div>

              </CardContent>
            </Card>

>>>>>>> a2aeea4 (Almost Final Commit)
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

      <Dialog
        open={isRequestDetailOpen}
        onOpenChange={(open) => {
          setIsRequestDetailOpen(open);
          if (!open) {
            setSelectedRequest(null);
          }
        }}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Blood Request Details</DialogTitle>
            <DialogDescription>
              Full request information and donor response details
            </DialogDescription>
          </DialogHeader>

          {isLoadingRequestDetail ? (
            <p className="text-sm text-muted-foreground">Loading request details...</p>
          ) : selectedRequest ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 rounded-lg bg-muted/30">
                  <p className="text-xs text-muted-foreground">Patient</p>
                  <p className="font-medium">{selectedRequest.patientName || "—"}</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/30">
                  <p className="text-xs text-muted-foreground">Blood Group</p>
                  <p className="font-medium">{selectedRequest.bloodGroup || "—"}</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/30">
                  <p className="text-xs text-muted-foreground">Units Required</p>
                  <p className="font-medium">{selectedRequest.unitsRequired || "—"}</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/30">
                  <p className="text-xs text-muted-foreground">Urgency</p>
                  <p className="font-medium capitalize">{selectedRequest.urgency || "—"}</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/30">
                  <p className="text-xs text-muted-foreground">Status</p>
                  <p className="font-medium capitalize">{selectedRequest.status || "—"}</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/30">
                  <p className="text-xs text-muted-foreground">Location</p>
                  <p className="font-medium">{selectedRequest.location || selectedRequest.city || "—"}</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/30 col-span-2">
                  <p className="text-xs text-muted-foreground">Contact</p>
                  <p className="font-medium">{selectedRequest.contactNumber || "—"}</p>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Matched Donors</h3>
                {selectedRequest.matchedDonors?.length ? (
                  <div className="space-y-2">
                    {selectedRequest.matchedDonors.map((donor: any) => (
                      <div key={donor._id} className="border rounded-lg p-3">
                        <p className="font-medium">{donor.name || "Unknown donor"}</p>
                        <p className="text-sm text-muted-foreground">
                          {donor.city || "No city"} {donor.phone ? `• ${donor.phone}` : ""}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No matched donors yet.</p>
                )}
              </div>

              <div>
                <h3 className="font-semibold mb-2">Donor Responses</h3>
                {selectedRequest.responses?.length ? (
                  <div className="space-y-2">
                    {selectedRequest.responses.map((resp: any, index: number) => (
                      <div key={resp.donorId?._id || index} className="border rounded-lg p-3 flex items-center justify-between">
                        <div>
                          <p className="font-medium">{resp.donorId?.name || "Unknown donor"}</p>
                          <p className="text-sm text-muted-foreground">
                            {resp.donorId?.city || "No city"}
                          </p>
                        </div>
                        <Badge
                          className={
                            resp.status === "accepted"
                              ? "bg-emerald-100 text-emerald-700"
                              : resp.status === "declined"
                              ? "bg-red-100 text-red-700"
                              : "bg-gray-100 text-gray-600"
                          }
                        >
                          {resp.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No donor responses yet.</p>
                )}
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No request details found.</p>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BloodRequest;