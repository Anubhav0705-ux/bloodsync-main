import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { authService, type BackendUser } from "@/services/authService";
import { setToken, getToken, clearToken } from "@/lib/apiClient";

// ─── Types ────────────────────────────────────────────────────────────────────

export type UserRole = "donor" | "hospital" | "admin";
export type VerificationStatus =
  | "pending"
  | "verified"
  | "rejected"
  | "needs_update";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  city?: string;
  bloodGroup?: string;
  verificationStatus?: VerificationStatus;
  availabilityStatus?: "available" | "unavailable";
  totalDonations?: number;
  achievementPoints?: number;
  hospitalName?: string;
}

// Legacy alias — keeps older pages compiling
export type StoredUser = AuthUser & {
  verificationStatus: VerificationStatus;
  donationCount?: number;
  donations?: unknown[];
};

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  login: (
    email: string,
    password: string,
    expectedRole?: "admin" | "user"
  ) => Promise<void>;
  signup: (
    name: string,
    email: string,
    password: string,
    role?: UserRole,
    extra?: { phone?: string; city?: string }
  ) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  patchUser: (updates: Partial<AuthUser>) => void;
  updateProfile: (updates: Partial<AuthUser>) => Promise<void>;
  uploadIdentityProof: (file: File) => Promise<void>;
  getAllUsers: () => StoredUser[];
  adminVerifyUser: (userId: string, status: VerificationStatus) => void;
}

// ─── Backend user mapper ───────────────────────────────────────────────────────

function mapBackendUser(
  user: BackendUser,
  profile: Record<string, unknown> | null
): AuthUser {
  const base: AuthUser = {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role as UserRole,
    phone: user.phone,
    city: user.city,
  };

  if (profile) {
    if (user.role === "donor") {
      base.bloodGroup = profile.bloodGroup as string | undefined;
      base.verificationStatus =
        profile.verificationStatus as VerificationStatus | undefined;
      base.availabilityStatus = profile.availabilityStatus as
        | "available"
        | "unavailable"
        | undefined;
      base.totalDonations = profile.totalDonations as number | undefined;
      base.achievementPoints = profile.achievementPoints as number | undefined;
    } else if (user.role === "hospital") {
      base.hospitalName = profile.hospitalName as string | undefined;
    }
  }

  if (user.role === "admin" && !base.verificationStatus) {
    base.verificationStatus = "verified";
  }

  return base;
}

// ─── Context ──────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setLoading] = useState(true);

  useEffect(() => {
    const token = getToken();

    if (!token) {
      setLoading(false);
      return;
    }

    authService
      .getMe()
      .then(({ user: u, profile }) => {
        setUser(mapBackendUser(u, profile));
      })
      .catch(() => {
        clearToken();
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const refreshUser = async () => {
    try {
      const { user: u, profile } = await authService.getMe();
      setUser(mapBackendUser(u, profile));
    } catch {
      clearToken();
      setUser(null);
    }
  };

  const patchUser = (updates: Partial<AuthUser>) => {
    setUser((prev) => (prev ? { ...prev, ...updates } : prev));
  };

  const login = async (
    email: string,
    password: string,
    _expectedRole?: "admin" | "user"
  ) => {
    const { token, user: u } = await authService.login(email, password);
    setToken(token);

    try {
      const { user: me, profile } = await authService.getMe();
      setUser(mapBackendUser(me, profile));
    } catch {
      setUser(mapBackendUser(u, null));
    }
  };

  const signup = async (
    name: string,
    email: string,
    password: string,
    role: UserRole = "donor",
    extra?: { phone?: string; city?: string }
  ) => {
    const safeRole = role === "hospital" ? "hospital" : "donor";

    const { token, user: u } = await authService.signup({
      name,
      email,
      password,
      role: safeRole,
      phone: extra?.phone,
      city: extra?.city,
    });

    setToken(token);

    try {
      const { user: me, profile } = await authService.getMe();
      setUser(mapBackendUser(me, profile));
    } catch {
      setUser(mapBackendUser(u, null));
    }
  };

  const logout = () => {
    clearToken();
    setUser(null);
  };

  // Legacy stubs kept so older pages don’t break immediately
  const updateProfile = async (updates: Partial<AuthUser>) => {
    patchUser(updates);
  };

  const uploadIdentityProof = async (_file: File) => {
    throw new Error("Use donorService.uploadDocuments() instead.");
  };

  const getAllUsers = (): StoredUser[] => {
    return [];
  };

  const adminVerifyUser = (_userId: string, _status: VerificationStatus) => {
    // no-op for now
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isAdmin: user?.role === "admin",
        isLoading,
        login,
        signup,
        logout,
        refreshUser,
        patchUser,
        updateProfile,
        uploadIdentityProof,
        getAllUsers,
        adminVerifyUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within <AuthProvider>");
  }
  return ctx;
}