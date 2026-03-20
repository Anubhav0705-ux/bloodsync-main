import api from "@/lib/apiClient";

export type AdminVerificationStatus =
  | "pending"
  | "verified"
  | "rejected"
  | "needs_update";

export interface AdminUserItem {
  id: string;
  name: string;
  email: string;
  role: "donor" | "hospital" | "admin";
  phone?: string;
  city?: string;
  bloodGroup?: string;
  verificationStatus: AdminVerificationStatus;
  identityProofName?: string;
  identityProofData?: string;
}

export interface AdminStats {
  totalUsers: number;
  totalDonors: number;
  totalHospitals: number;
  totalAdmins: number;
  pendingVerifications: number;
  verifiedDonors: number;
  rejectedDonors: number;
  needsUpdateDonors: number;
}

export const adminService = {
  getStats: () => api.get<AdminStats>("/api/admin/stats"),

  getUsers: () => api.get<AdminUserItem[]>("/api/admin/users"),

  updateVerification: (userId: string, status: AdminVerificationStatus) =>
    api.put<{ id: string; verificationStatus: AdminVerificationStatus }>(
      `/api/admin/verify/${userId}`,
      { status }
    ),
};