import api from "@/lib/apiClient";

// ─── Shared types ─────────────────────────────────────────────────────────────

export type BloodGroup = "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-";
export type VerificationStatus = "pending" | "verified" | "rejected" | "needs_update";
export type AvailabilityStatus = "available" | "unavailable";

export interface DonorProfile {
  _id: string;
  userId: {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    city?: string;
  };
  bloodGroup?: BloodGroup;
  age?: number;
  weight?: number;
  gender?: "male" | "female" | "other";
  lastDonationDate?: string;
  availabilityStatus: AvailabilityStatus;
  verificationStatus: VerificationStatus;
  medicalNotes?: string;
  idProofUrl?: string;
  medicalCertificateUrl?: string;
  emergencyAvailability: boolean;
  totalDonations: number;
  achievementPoints: number;
  achievements: string[];
  certificateUrls: string[];
  verificationNote?: string;
}

export interface DonorDashboard {
  user: { _id: string; name: string; email: string; phone?: string; city?: string };
  profile: DonorProfile | null;
  verificationStatus: VerificationStatus;
  availabilityStatus: AvailabilityStatus;
  totalDonations: number;
  achievementPoints: number;
  achievements: string[];
  isEligible: boolean;
  nextEligibleDate: string | null;
  recentNotifications: BackendNotification[];
  recentDonations: Donation[];
  unreadNotifications: number;
}

export interface BloodRequestItem {
  _id: string;
  hospitalId: { _id: string; name: string; city?: string; phone?: string };
  patientName: string;
  bloodGroup: BloodGroup;
  unitsRequired: number;
  urgency: "normal" | "urgent" | "critical";
  location?: string;
  city?: string;
  notes?: string;
  status: "pending" | "matched" | "in_progress" | "fulfilled" | "cancelled";
  createdAt: string;
}

export type Donation = {
  _id: string;
  donorId: string;

  hospitalId?: {
    _id?: string;
    name?: string;
    city?: string;
  } | string;

  requestId?: {
    _id?: string;
    bloodGroup?: string;
    patientName?: string;
    location?: string;
    city?: string;
  } | string;

  bloodGroup?: string;
  units: number;
  donationDate: string;

  status?: "scheduled" | "completed" | "cancelled";
  notes?: string;
};

export interface DonorAnalytics {
  totalDonations: number;
  achievementPoints: number;
  certificateCount: number;
  livesSaved: number;
  monthlyDonations: { month: string; donations: number; livesSaved: number }[];
  bloodGroup?: BloodGroup;
}

export interface BackendNotification {
  _id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface UpdateDonorProfilePayload {
  bloodGroup?: BloodGroup;
  age?: number;
  weight?: number;
  gender?: "male" | "female" | "other";
  lastDonationDate?: string;
  availabilityStatus?: AvailabilityStatus;
  medicalNotes?: string;
  emergencyAvailability?: boolean;
  phone?: string;
  city?: string;
}

export interface DonationRecord {
  _id: string;
  donorId: string;
  hospitalId?: {
    _id?: string;
    name?: string;
    city?: string;
  };
  requestId?: {
    _id?: string;
    bloodGroup?: string;
    patientName?: string;
    location?: string;
    city?: string;
  };
  bloodGroup: string;
  units: number;
  donationDate: string;
  status: "scheduled" | "completed" | "cancelled";
  notes?: string;
}

export const donorService = {
  getProfile: () => api.get<DonorProfile>("/api/donor/profile"),

  updateProfile: (payload: UpdateDonorProfilePayload) =>
    api.put<DonorProfile>("/api/donor/profile", payload),

  uploadDocuments: (formData: FormData) =>
    api.upload<DonorProfile>("/api/donor/upload-documents", formData),

  getDashboard: () => api.get<DonorDashboard>("/api/donor/dashboard"),

  getRequests: () => api.get<BloodRequestItem[]>("/api/donor/requests"),

  respondToRequest: (requestId: string, status: "accepted" | "declined") =>
    api.post<BloodRequestItem>(`/api/donor/respond/${requestId}`, { status }),

  getDonations: () => api.get<Donation[]>("/api/donor/donations"),

  getCertificates: () =>
    api.get<{ certificateUrls: string[]; totalDonations: number }>(
      "/api/donor/certificates"
    ),

  getAnalytics: () => api.get<DonorAnalytics>("/api/donor/analytics"),
};
