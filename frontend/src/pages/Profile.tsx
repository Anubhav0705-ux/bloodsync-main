import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  User, Phone, Mail, MapPin, Calendar, Heart, Shield, Save,
  Upload, CheckCircle, Clock, XCircle, Award, Droplets, FileText,
  Download, Star, AlertCircle, Camera, Edit3, Lock
} from "lucide-react";
import { useState, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import BloodGroupSelector from "@/components/forms/BloodGroupSelector";
import { useAuth, VerificationStatus } from "@/contexts/AuthContext";
import { donorService } from "@/services/donorService";
import { hospitalService } from "@/services/hospitalService";

// ── Helpers ───────────────────────────────────────────────────────────────────

const ALLOWED_FILE_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const MAX_FILE_SIZE_MB = 5;

function getCompletionScore(user: ReturnType<typeof useAuth>["user"]): { score: number; missing: string[] } {
  if (!user) return { score: 0, missing: [] };
  const checks: [boolean, string][] = [
    [!!user.name, "Full name"],
    [!!user.email, "Email"],
    [!!user.phone, "Phone number"],
    [!!(user as Record<string, unknown>).age, "Age"],
    [!!user.bloodGroup, "Blood group"],
    [!!(user as Record<string, unknown>).city, "Location"],
    [false, "Identity proof"],
    [user.verificationStatus === "verified", "Verification"],
  ];
  const missing = checks.filter(([ok]) => !ok).map(([, label]) => label);
  const score = Math.round((checks.filter(([ok]) => ok).length / checks.length) * 100);
  return { score, missing };
}

function getDonorBadge(count: number): { label: string; color: string; icon: string } | null {
  if (count >= 25) return { label: "Platinum Donor", color: "bg-purple-100 text-purple-700 border-purple-200", icon: "🏆" };
  if (count >= 10) return { label: "Gold Donor", color: "bg-amber-100 text-amber-700 border-amber-200", icon: "🥇" };
  if (count >= 5)  return { label: "Silver Donor", color: "bg-slate-100 text-slate-600 border-slate-200", icon: "🥈" };
  if (count >= 1)  return { label: "Active Donor", color: "bg-emerald-100 text-emerald-700 border-emerald-200", icon: "💚" };
  return null;
}

function getEligibilityInfo(lastDate?: string): { eligible: boolean; label: string; detail: string } {
  if (!lastDate) return { eligible: true, label: "Eligible to Donate", detail: "No prior donations recorded" };
  const last = new Date(lastDate);
  const daysSince = Math.floor((Date.now() - last.getTime()) / (1000 * 60 * 60 * 24));
  if (daysSince >= 90) return { eligible: true, label: "Eligible to Donate", detail: `${daysSince} days since last donation` };
  return {
    eligible: false,
    label: `${90 - daysSince} days until eligible`,
    detail: `Last donated ${daysSince} days ago — must wait 90 days`,
  };
}

// ── Sub-components ────────────────────────────────────────────────────────────

function VerificationBadge({ status }: { status?: VerificationStatus }) {
  if (status === "verified")
    return <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 gap-1.5"><CheckCircle className="h-3.5 w-3.5" />Verified</Badge>;
  if (status === "rejected")
    return <Badge className="bg-red-100 text-red-700 border-red-200 gap-1.5"><XCircle className="h-3.5 w-3.5" />Rejected</Badge>;
  return <Badge className="bg-amber-100 text-amber-700 border-amber-200 gap-1.5"><Clock className="h-3.5 w-3.5" />Pending Verification</Badge>;
}

function CertificateCard({ donation }: {
  donation: { date: string; location: string; units: number; bloodGroup: string; id: string }
}) {
  const handleDownload = () => {
    const formatted = new Date(donation.date).toLocaleDateString("en-US", {
      year: "numeric", month: "long", day: "numeric"
    });
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="560" viewBox="0 0 800 560">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#fff5f5"/>
          <stop offset="100%" style="stop-color:#ffffff"/>
        </linearGradient>
      </defs>
      <rect width="800" height="560" fill="url(#bg)"/>
      <rect x="20" y="20" width="760" height="520" fill="none" stroke="#E53935" stroke-width="3" rx="12"/>
      <rect x="30" y="30" width="740" height="500" fill="none" stroke="#E53935" stroke-width="1" stroke-dasharray="6,4" rx="8"/>
      <text x="400" y="100" font-family="Georgia,serif" font-size="36" font-weight="bold" fill="#E53935" text-anchor="middle">BLOOD SYNC PRO</text>
      <text x="400" y="140" font-family="Georgia,serif" font-size="18" fill="#666" text-anchor="middle">Certificate of Blood Donation</text>
      <line x1="150" y1="160" x2="650" y2="160" stroke="#E53935" stroke-width="1.5"/>
      <text x="400" y="220" font-family="Georgia,serif" font-size="15" fill="#444" text-anchor="middle">This certifies that a donation was made on</text>
      <text x="400" y="258" font-family="Georgia,serif" font-size="22" font-weight="bold" fill="#222" text-anchor="middle">${formatted}</text>
      <text x="400" y="300" font-family="Georgia,serif" font-size="15" fill="#444" text-anchor="middle">at ${donation.location}</text>
      <text x="400" y="350" font-family="Georgia,serif" font-size="18" fill="#E53935" text-anchor="middle">Blood Group: ${donation.bloodGroup}  ·  Units Donated: ${donation.units}</text>
      <text x="400" y="420" font-family="Georgia,serif" font-size="13" fill="#888" text-anchor="middle">Certificate ID: CERT-${donation.id.toUpperCase()}</text>
      <text x="400" y="490" font-family="Georgia,serif" font-size="12" fill="#aaa" text-anchor="middle">Every drop saves a life. Thank you for your generosity.</text>
    </svg>`;
    const blob = new Blob([svg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `certificate-${donation.id}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex items-center justify-between p-4 bg-gradient-to-r from-primary/5 to-transparent border border-primary/15 rounded-xl hover:border-primary/30 transition-colors group">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center group-hover:bg-primary/20 transition-colors">
          <FileText className="h-5 w-5 text-primary" />
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">Donation Certificate</p>
          <p className="text-xs text-muted-foreground">
            {new Date(donation.date).toLocaleDateString()} · {donation.location} · {donation.bloodGroup}
          </p>
        </div>
      </div>
      <Button size="sm" variant="outline" className="gap-1.5 text-xs" onClick={handleDownload}>
        <Download className="h-3.5 w-3.5" />Download
      </Button>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

const Profile = () => {
  const { user, refreshUser, patchUser } = useAuth();
  const { toast } = useToast();
  const fileInputRef    = useRef<HTMLInputElement>(null);
  const avatarInputRef  = useRef<HTMLInputElement>(null);

  const [isEditingBasic, setIsEditingBasic] = useState(false);
  const [isSaving, setIsSaving]             = useState(false);
  const [isUploading, setIsUploading]       = useState(false);
  const [fileError, setFileError]           = useState("");

  // ── Avatar / profile picture state ──────────────────────────────────────
  const [avatarPreview, setAvatarPreview]   = useState<string | null>(
    // Restore saved avatar from localStorage on mount
    () => { try { return localStorage.getItem(`avatar_${user?.id}`) ?? null; } catch { return null; } }
  );
  const [isUploadingAvatar, setUploadingAvatar] = useState(false);

  const [form, setForm] = useState({
    name: user?.name ?? "",
    phone: user?.phone ?? "",
    age: "",
    bloodGroup: user?.bloodGroup ?? "",
    location: user?.city ?? "",
  });

  const { score: completionScore, missing: missingFields } = getCompletionScore(user);
  const donorBadge = getDonorBadge(user?.totalDonations ?? 0);
  const eligibility = getEligibilityInfo(undefined);

  // Donations are loaded from the donor dashboard — show empty here
  const donations: { id: string; date: string; location: string; units: number; bloodGroup: string }[] = [];

  const handleSaveBasic = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (user?.role === "donor") {
        await donorService.updateProfile({
          bloodGroup: form.bloodGroup as import("@/services/donorService").BloodGroup || undefined,
          phone: form.phone,
          city: form.location,
        });
      } else if (user?.role === "hospital") {
        await hospitalService.updateProfile({
          phone: form.phone,
          city: form.location,
          hospitalName: form.name,
        });
      }
      // Optimistic local update
      patchUser({ name: form.name, phone: form.phone, city: form.location, bloodGroup: form.bloodGroup || undefined });
      await refreshUser();
      toast({ title: "Profile saved!", description: "Your details have been updated." });
      setIsEditingBasic(false);
    } catch (err: unknown) {
      toast({ title: "Save failed", description: err instanceof Error ? err.message : "Could not save profile.", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileError("");

    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      setFileError("Only JPG, PNG, WEBP, or PDF files are accepted.");
      return;
    }
    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setFileError(`File must be under ${MAX_FILE_SIZE_MB}MB.`);
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("idProof", file);
      await donorService.uploadDocuments(formData);
      await refreshUser();
      toast({ title: "Document uploaded!", description: "Your identity proof is under review." });
    } catch (err: unknown) {
      toast({ title: "Upload failed", description: err instanceof Error ? err.message : "Please try again.", variant: "destructive" });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // ── Avatar upload handler ────────────────────────────────────────────────
  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!IMAGE_TYPES.includes(file.type)) {
      toast({ title: "Invalid file", description: "Please upload a JPG, PNG, WEBP, or GIF image.", variant: "destructive" });
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      toast({ title: "File too large", description: "Profile photo must be under 4 MB.", variant: "destructive" });
      return;
    }

    setUploadingAvatar(true);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setAvatarPreview(dataUrl);
      // Persist in localStorage keyed by user id
      try { localStorage.setItem(`avatar_${user?.id}`, dataUrl); } catch { /* quota */ }
      toast({ title: "Profile photo updated!", description: "Your new photo has been saved." });
      setUploadingAvatar(false);
    };
    reader.onerror = () => {
      toast({ title: "Upload failed", description: "Could not read the image file.", variant: "destructive" });
      setUploadingAvatar(false);
    };
    reader.readAsDataURL(file);
    if (avatarInputRef.current) avatarInputRef.current.value = "";
  };

  const fadeUp = {
    hidden: { opacity: 0, y: 16 },
    visible: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.4, delay: i * 0.07 } }),
  };

  return (
    <div className="min-h-screen bg-muted/20">
      <div className="container mx-auto px-4 py-8 max-w-5xl">

        {/* ── Profile Header ─────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative bg-gradient-to-br from-primary/10 via-primary/5 to-transparent rounded-2xl p-8 mb-8 border border-primary/15 overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-64 h-64 opacity-[0.04]"
               style={{ background: "radial-gradient(circle, hsl(4,82%,56%) 0%, transparent 70%)" }} />

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 relative z-10">
            {/* Avatar — real image upload */}
            <div className="relative shrink-0">
              <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-primary/20 bg-primary/15 flex items-center justify-center">
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt="Profile photo"
                    className="w-full h-full object-cover"
                  />
                ) : user?.bloodGroup ? (
                  <span className="text-3xl font-black text-primary font-mono">{user.bloodGroup}</span>
                ) : (
                  <User className="h-12 w-12 text-primary" />
                )}
              </div>
              {/* Camera button — triggers hidden file input */}
              <button
                className="absolute -bottom-2 -right-2 w-8 h-8 bg-primary text-primary-foreground rounded-lg flex items-center justify-center shadow-md hover:bg-primary/90 transition-colors disabled:opacity-60"
                onClick={() => avatarInputRef.current?.click()}
                disabled={isUploadingAvatar}
                title="Upload profile photo"
                type="button"
              >
                {isUploadingAvatar
                  ? <span className="h-3.5 w-3.5 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" />
                  : <Camera className="h-4 w-4" />
                }
              </button>
              {/* Hidden file input for avatar */}
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={handleAvatarChange}
              />
            </div>

            {/* Name & badges */}
            <div className="flex-1 min-w-0">
              <h1 className="text-3xl font-black text-foreground tracking-tight mb-1 truncate">
                {user?.name ?? "Your Profile"}
              </h1>
              <p className="text-muted-foreground text-sm mb-3">{user?.email}</p>
              <div className="flex flex-wrap gap-2">
                <VerificationBadge status={user?.verificationStatus} />
                {donorBadge && (
                  <Badge variant="outline" className={`gap-1 ${donorBadge.color}`}>
                    {donorBadge.icon} {donorBadge.label}
                  </Badge>
                )}
                {user?.role === "admin" && (
                  <Badge className="bg-primary/10 text-primary border-primary/20 gap-1.5">
                    <Shield className="h-3.5 w-3.5" />Administrator
                  </Badge>
                )}
              </div>
            </div>

            {/* Profile completion widget */}
            <div className="w-full sm:w-48 shrink-0">
              <div className="bg-background/70 rounded-xl p-4 border border-border/60">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-muted-foreground">Profile Complete</span>
                  <span className="text-sm font-black text-primary">{completionScore}%</span>
                </div>
                <Progress value={completionScore} className="h-2 mb-2" />
                {missingFields.length > 0 && (
                  <p className="text-xs text-muted-foreground leading-snug">
                    Missing: {missingFields.slice(0, 2).join(", ")}
                    {missingFields.length > 2 && ` +${missingFields.length - 2} more`}
                  </p>
                )}
                {completionScore === 100 && (
                  <p className="text-xs text-emerald-600 font-medium">✓ All complete!</p>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">

          {/* ── Left (main) column ───────────────────────────────────── */}
          <div className="lg:col-span-2 space-y-6">

            {/* Basic Details */}
            <motion.div custom={0} initial="hidden" animate="visible" variants={fadeUp}>
              <Card>
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <User className="h-5 w-5 text-primary" />
                        Basic Information
                      </CardTitle>
                      <CardDescription>Your personal details and contact info</CardDescription>
                    </div>
                    {!isEditingBasic && (
                      <Button variant="outline" size="sm" className="gap-1.5" onClick={() => setIsEditingBasic(true)}>
                        <Edit3 className="h-3.5 w-3.5" />Edit
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <AnimatePresence mode="wait">
                    {isEditingBasic ? (
                      <motion.form
                        key="edit"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onSubmit={handleSaveBasic}
                        className="space-y-4"
                      >
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                              <User className="h-3.5 w-3.5" />Full Name
                            </Label>
                            <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Jane Doe" />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                              <Phone className="h-3.5 w-3.5" />Phone Number
                            </Label>
                            <Input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+91 98765 43210" />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                              <Calendar className="h-3.5 w-3.5" />Age
                            </Label>
                            <Input type="number" value={form.age} min="18" max="65"
                              onChange={e => setForm(f => ({ ...f, age: e.target.value }))} placeholder="25" />
                          </div>
                          <BloodGroupSelector value={form.bloodGroup} onValueChange={v => setForm(f => ({ ...f, bloodGroup: v }))} />
                          <div className="space-y-1.5 sm:col-span-2">
                            <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                              <MapPin className="h-3.5 w-3.5" />Location / City
                            </Label>
                            <Input value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} placeholder="Pune, Maharashtra" />
                          </div>
                        </div>
                        <div className="flex gap-3 pt-2">
                          <Button type="submit" className="gap-1.5" disabled={isSaving}>
                            {isSaving ? (
                              <span className="flex items-center gap-2">
                                <span className="h-3.5 w-3.5 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" />
                                Saving…
                              </span>
                            ) : <><Save className="h-4 w-4" />Save Changes</>}
                          </Button>
                          <Button type="button" variant="outline" onClick={() => setIsEditingBasic(false)}>Cancel</Button>
                        </div>
                      </motion.form>
                    ) : (
                      <motion.div key="view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="grid sm:grid-cols-2 gap-3"
                      >
                        {[
                          { icon: User,     label: "Full Name",    value: user?.name,                              empty: "Not set — click Edit" },
                          { icon: Mail,     label: "Email",        value: user?.email,                             empty: "Not set" },
                          { icon: Phone,    label: "Phone",        value: user?.phone,                             empty: "Add phone number" },
                          { icon: Calendar, label: "Age",          value: null,  empty: "Add age" },
                          { icon: Heart,    label: "Blood Group",  value: user?.bloodGroup,                        empty: "Select blood group", mono: true },
                          { icon: MapPin,   label: "Location",     value: user?.city,                              empty: "Add location" },
                        ].map(({ icon: Icon, label, value, empty, mono }) => (
                          <div key={label} className="flex items-start gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                            <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                              <Icon className="h-4 w-4 text-primary" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs text-muted-foreground mb-0.5">{label}</p>
                              <p className={`text-sm font-semibold truncate ${!value ? "text-muted-foreground/50 italic font-normal" : "text-foreground"} ${mono ? "font-mono text-primary text-base" : ""}`}>
                                {value ?? empty}
                              </p>
                            </div>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </CardContent>
              </Card>
            </motion.div>

            {/* Identity Verification */}
            <motion.div custom={1} initial="hidden" animate="visible" variants={fadeUp}>
              <Card>
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-primary" />
                    Identity Verification
                  </CardTitle>
                  <CardDescription>Upload a government-issued ID to get verified as a donor</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Status row */}
                  <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-muted/20">
                    <div className="flex items-center gap-3">
                      {user?.verificationStatus === "verified"  && <CheckCircle className="h-5 w-5 text-emerald-600" />}
                      {user?.verificationStatus === "rejected"  && <XCircle    className="h-5 w-5 text-red-500"     />}
                      {(!user?.verificationStatus || user.verificationStatus === "pending") && <Clock className="h-5 w-5 text-amber-500" />}
                      <div>
                        <p className="text-sm font-semibold text-foreground">Verification Status</p>
                        <p className="text-xs text-muted-foreground">
                          {user?.verificationStatus === "verified"  && "Your identity has been verified by our team"}
                          {user?.verificationStatus === "rejected"  && "Document rejected — please re-upload a clearer copy"}
                          {(!user?.verificationStatus || user.verificationStatus === "pending") &&
                            (user?.verificationStatus === "pending" ? "Document submitted — awaiting review" : user?.verificationStatus === "verified" ? "Verified" : "No document uploaded yet")}
                        </p>
                      </div>
                    </div>
                    <VerificationBadge status={user?.verificationStatus} />
                  </div>

                  {/* Uploaded file indicator */}
                  {user?.verificationStatus === "pending" && (
                    <div className="flex items-center gap-3 p-3 rounded-lg border border-primary/20 bg-primary/5">
                      <FileText className="h-4 w-4 text-primary shrink-0" />
                      <span className="text-sm text-foreground truncate">Document submitted</span>
                      <Badge variant="outline" className="text-xs shrink-0">Under Review</Badge>
                    </div>
                  )}

                  {/* Upload UI */}
                  {user?.verificationStatus !== "verified" && (
                    <div>
                      {fileError && (
                        <Alert variant="destructive" className="mb-3">
                          <AlertCircle className="h-4 w-4" />
                          <AlertDescription>{fileError}</AlertDescription>
                        </Alert>
                      )}
                      <div
                        className="border-2 border-dashed border-primary/25 rounded-xl p-8 text-center cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-all"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <Upload className="h-10 w-10 text-primary/40 mx-auto mb-3" />
                        <p className="text-sm font-semibold text-foreground mb-1">
                          "Upload Identity Proof"
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Aadhar Card, PAN, Passport, or Voter ID · JPG, PNG, PDF · Max 5MB
                        </p>
                      </div>
                      <input ref={fileInputRef} type="file" accept={ALLOWED_FILE_TYPES.join(",")} className="hidden" onChange={handleFileChange} />
                      <Button className="w-full mt-3 gap-2" variant="outline" disabled={isUploading}
                        onClick={() => fileInputRef.current?.click()}>
                        {isUploading ? (
                          <><span className="h-4 w-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />Uploading…</>
                        ) : <><Upload className="h-4 w-4" />Choose File</>}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Donation Certificates */}
            <motion.div custom={2} initial="hidden" animate="visible" variants={fadeUp}>
              <Card>
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2">
                    <Award className="h-5 w-5 text-primary" />
                    Donation Certificates
                  </CardTitle>
                  <CardDescription>Download SVG certificates for each of your blood donations</CardDescription>
                </CardHeader>
                <CardContent>
                  {donations.length === 0 ? (
                    <div className="text-center py-8">
                      <Heart className="h-12 w-12 text-muted-foreground/40 mx-auto mb-3" />
                      <p className="text-muted-foreground text-sm">No donations recorded yet</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {donations.map(d => <CertificateCard key={d.id} donation={d} />)}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* ── Right column (sidebar) ───────────────────────────────── */}
          <div className="space-y-6">

            {/* Eligibility */}
            <motion.div custom={0} initial="hidden" animate="visible" variants={fadeUp}>
              <Card className={eligibility.eligible
                ? "border-emerald-200 bg-emerald-50/40"
                : "border-amber-200 bg-amber-50/40"}>
                <CardContent className="pt-6">
                  <div className="text-center">
                    {eligibility.eligible
                      ? <CheckCircle className="h-12 w-12 text-emerald-600 mx-auto mb-3" />
                      : <Clock       className="h-12 w-12 text-amber-500 mx-auto mb-3"   />}
                    <h3 className={`font-bold text-sm mb-1 ${eligibility.eligible ? "text-emerald-700" : "text-amber-700"}`}>
                      {eligibility.label}
                    </h3>
                    <p className="text-xs text-muted-foreground">{eligibility.detail}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Donation Stats */}
            <motion.div custom={1} initial="hidden" animate="visible" variants={fadeUp}>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Droplets className="h-4 w-4 text-primary" />Donation Stats
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {[
                    { label: "Total Donations", value: user?.totalDonations ?? 0, icon: Droplets, color: "text-primary" },
                    { label: "Lives Saved",      value: (user?.totalDonations ?? 0) * 3, icon: Heart, color: "text-red-500" },
                  ].map(({ label, value, icon: Icon, color }) => (
                    <div key={label} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                      <div className="flex items-center gap-2">
                        <Icon className={`h-4 w-4 ${color}`} />
                        <span className="text-sm text-muted-foreground">{label}</span>
                      </div>
                      <span className={`text-xl font-black ${color}`}>{value}</span>
                    </div>
                  ))}
                  {false && (
                    <div className="p-3 rounded-lg bg-muted/30">
                      <p className="text-xs text-muted-foreground mb-1">Last Donation</p>
                      <p className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-primary" />
                        {new Date(user.lastDonationDate).toLocaleDateString("en-US", {
                          year: "numeric", month: "short", day: "numeric"
                        })}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Achievements */}
            <motion.div custom={2} initial="hidden" animate="visible" variants={fadeUp}>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Star className="h-4 w-4 text-primary" />Achievements
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {[
                      { emoji: "🩸", label: "First Drop",       desc: "Made first donation",      earned: (user?.totalDonations ?? 0) >= 1     },
                      { emoji: "💚", label: "Active Donor",     desc: "1+ donations",              earned: (user?.totalDonations ?? 0) >= 1     },
                      { emoji: "🥈", label: "Silver Donor",     desc: "5+ donations",              earned: (user?.totalDonations ?? 0) >= 5     },
                      { emoji: "🥇", label: "Gold Donor",       desc: "10+ donations",             earned: (user?.totalDonations ?? 0) >= 10    },
                      { emoji: "✅", label: "Verified",         desc: "Identity verified",         earned: user?.verificationStatus === "verified"            },
                      { emoji: "📋", label: "Profile Complete", desc: "100% profile filled",       earned: completionScore === 100                            },
                    ].map(({ emoji, label, desc, earned }) => (
                      <div key={label} className={`flex items-center gap-3 p-2.5 rounded-lg transition-colors ${earned ? "bg-primary/5 border border-primary/15" : "opacity-35"}`}>
                        <span className="text-base">{emoji}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-foreground">{label}</p>
                          <p className="text-xs text-muted-foreground">{desc}</p>
                        </div>
                        {earned && <CheckCircle className="h-3.5 w-3.5 text-primary shrink-0" />}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Account info */}
            <motion.div custom={3} initial="hidden" animate="visible" variants={fadeUp}>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Lock className="h-4 w-4 text-primary" />Account
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="p-3 rounded-lg bg-muted/30">
                    <p className="text-xs text-muted-foreground mb-0.5">Account Role</p>
                    <p className="text-sm font-semibold capitalize text-foreground">{user?.role ?? "Donor"}</p>
                  </div>
                  <Separator />
                  <p className="text-xs text-muted-foreground">
                    To change your password or email, please contact the admin team.
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
