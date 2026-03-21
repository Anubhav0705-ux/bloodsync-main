import api from "@/lib/apiClient";
import type { BloodGroup, BackendNotification } from "./donorService";

// ─── Hospital types ────────────────────────────────────────────────────────────

export interface HospitalProfile {
  _id: string;
  userId: {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    city?: string;
  };
  hospitalName: string;
  address?: string;
  city?: string;
  licenseNumber?: string;
  contactPerson?: string;
  latitude?: number;
  longitude?: number;
}

export interface HospitalDashboard {
  stats: {
    activeRequests: number;
    fulfilledRequests: number;
    pendingRequests: number;
    cancelledRequests: number;
    donorVerificationQueue: number;
  };
  recentRequests: BloodRequestRecord[];
  recentNotifications: BackendNotification[];
  unreadNotifications: number;
}

export interface BloodRequestRecord {
  _id: string;
  hospitalId: string;
  patientName: string;
  bloodGroup: BloodGroup;
  unitsRequired: number;
  urgency: "normal" | "urgent" | "critical";
  location?: string;
  city?: string;
  notes?: string;
  status: "pending" | "matched" | "in_progress" | "fulfilled" | "cancelled";
  matchedDonors: string[];
  respondedDonors: string[];
  createdAt: string;
}

export interface CreateRequestPayload {
  patientName: string;
  bloodGroup: BloodGroup;
  unitsRequired: number;
  urgency: "normal" | "urgent" | "critical";
  location?: string;
  city?: string;
  notes?: string;
}

export interface CreateRequestResponse {
  request: BloodRequestRecord;
  matchedDonorCount: number;
}

export interface PendingDonor {
  _id: string;
  userId: {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    city?: string;
    createdAt: string;
  };
  bloodGroup?: BloodGroup;
  verificationStatus: "pending" | "verified" | "rejected" | "needs_update";
  idProofUrl?: string;
  medicalCertificateUrl?: string;
  verificationNote?: string;
  createdAt: string;
}

export interface HospitalAnalytics {
  totalRequests: number;
  fulfilledRequests: number;
  pendingRequests: number;
  inProgressRequests: number;
  cancelledRequests: number;
  requestsByBloodGroup: Record<string, number>;
  requestsByUrgency: { normal: number; urgent: number; critical: number };
  requestsByMonth: Record<string, number>;
  donorVerificationCounts: Record<string, number>;
}

export interface UpdateHospitalProfilePayload {
  hospitalName?: string;
  address?: string;
  city?: string;
  licenseNumber?: string;
  contactPerson?: string;
  latitude?: number;
  longitude?: number;
  phone?: string;
}

export interface HospitalInventoryResponse {
  inventory: Record<string, number>;
}

export interface UpdateInventoryPayload {
  bloodGroup: BloodGroup;
  units: number;
}

export interface RequestResponseDonor {
  _id: string;
  name: string;
  email?: string;
  city?: string;
  phone?: string;
}

export interface BloodRequestResponseItem {
  donorId: RequestResponseDonor;
  status: "accepted" | "declined" | "pending";
  respondedAt?: string;
}

export interface BloodRequestDetailRecord {
  _id: string;
  hospitalId: string;
  patientName: string;
  bloodGroup: BloodGroup;
  unitsRequired: number;
  urgency: "normal" | "urgent" | "critical";
  location?: string;
  city?: string;
  notes?: string;
  status: "pending" | "matched" | "in_progress" | "fulfilled" | "cancelled";
  matchedDonors: RequestResponseDonor[];
  respondedDonors: RequestResponseDonor[];
  responses: BloodRequestResponseItem[];
  createdAt: string;
}

export const hospitalService = {
  getProfile: () => api.get<HospitalProfile>("/api/hospital/profile"),

  updateProfile: (payload: UpdateHospitalProfilePayload) =>
    api.put<HospitalProfile>("/api/hospital/profile", payload),

  getDashboard: () => api.get<HospitalDashboard>("/api/hospital/dashboard"),

  createRequest: (payload: CreateRequestPayload) =>
    api.post<CreateRequestResponse>("/api/hospital/request", payload),

  confirmDonation: (requestId: string, donorId: string) =>
    api.post<{ donation: any; requestStatus: string }>(
      `/api/hospital/request/${requestId}/confirm-donation/${donorId}`
    ),

  getRequests: (filters?: {
    status?: string;
    bloodGroup?: string;
    urgency?: string;
  }) => {
    const params = new URLSearchParams();
    if (filters?.status) params.set("status", filters.status);
    if (filters?.bloodGroup) params.set("bloodGroup", filters.bloodGroup);
    if (filters?.urgency) params.set("urgency", filters.urgency);
    const query = params.toString();

    return api.get<BloodRequestRecord[]>(
      `/api/hospital/requests${query ? `?${query}` : ""}`
    );
  },

  getRequestById: (id: string) =>
    api.get<BloodRequestDetailRecord>(`/api/hospital/request/${id}`),

  updateRequestStatus: (
    id: string,
    status: "pending" | "matched" | "in_progress" | "fulfilled" | "cancelled"
  ) =>
    api.put<BloodRequestRecord>(`/api/hospital/request/${id}/status`, {
      status,
    }),

  getPendingDonors: () =>
    api.get<PendingDonor[]>("/api/hospital/donors/pending"),

  verifyDonor: (
    donorId: string,
    verificationStatus: "verified" | "rejected" | "needs_update",
    note?: string
  ) =>
    api.put<PendingDonor>(`/api/hospital/donors/${donorId}/verify`, {
      verificationStatus,
      note,
    }),

  getVerifiedDonors: (filters?: {
    bloodGroup?: string;
    city?: string;
    availability?: string;
  }) => {
    const params = new URLSearchParams();
    if (filters?.bloodGroup) params.set("bloodGroup", filters.bloodGroup);
    if (filters?.city) params.set("city", filters.city);
    if (filters?.availability) params.set("availability", filters.availability);
    const query = params.toString();

    return api.get<PendingDonor[]>(
      `/api/hospital/donors/verified${query ? `?${query}` : ""}`
    );
  },

  getAnalytics: () => api.get<HospitalAnalytics>("/api/hospital/analytics"),

  getInventory: () =>
    api.get<HospitalInventoryResponse>("/api/hospital/inventory"),

  updateInventory: (payload: UpdateInventoryPayload) =>
    api.put<{ bloodGroup: BloodGroup; units: number }>(
      "/api/hospital/inventory",
      payload
    ),
};