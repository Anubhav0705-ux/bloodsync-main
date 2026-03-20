import api from "@/lib/apiClient";

export interface BackendUser {
  _id: string;
  name: string;
  email: string;
  role: "donor" | "hospital" | "admin";
  phone?: string;
  city?: string;
}

export interface LoginResponse {
  token: string;
  user: BackendUser;
}

export interface MeResponse {
  user: BackendUser;
  profile: Record<string, unknown> | null;
}

export interface SignupPayload {
  name: string;
  email: string;
  password: string;
  role: "donor" | "hospital";
  phone?: string;
  city?: string;
}

export const authService = {
  login: (email: string, password: string) =>
    api.post<LoginResponse>("/api/auth/login", { email, password }),

  signup: (payload: SignupPayload) =>
    api.post<LoginResponse>("/api/auth/signup", payload),

  getMe: () =>
    api.get<MeResponse>("/api/auth/me"),
};