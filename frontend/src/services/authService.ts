import api from "@/lib/apiClient";

export interface BackendUser {
  _id: string;
  name: string;
  email: string;
  role: "donor" | "hospital";
  phone?: string;
  city?: string;
  isActive: boolean;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: BackendUser;
}

export interface MeResponse {
  user: BackendUser;
  profile: Record<string, unknown> | null;
}

export const authService = {
  signup: (payload: {
    name: string;
    email: string;
    password: string;
    role: "donor" | "hospital";
    phone?: string;
    city?: string;
  }) => api.post<AuthResponse>("/api/auth/signup", payload),

  login: (email: string, password: string) =>
    api.post<AuthResponse>("/api/auth/login", { email, password }),

  getMe: () => api.get<MeResponse>("/api/auth/me"),
};
