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
export type VerificationStatus = "pending" | "verified" | "rejected" | "needs_update";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  city?: string;
  // donor-specific
  bloodGroup?: string;
  verificationStatus?: VerificationStatus;
  availabilityStatus?: "available" | "unavailable";
  totalDonations?: number;
  achievementPoints?: number;
  // hospital-specific
  hospitalName?: string;
}

// Legacy alias — keeps AdminUserVerification compiling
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
  login: (email: string, password: string, expectedRole?: "admin" | "user") => Promise<void>;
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
  // Legacy stubs
  updateProfile: (updates: Partial<AuthUser>) => Promise<void>;
  uploadIdentityProof: (file: File) => Promise<void>;
  getAllUsers: () => StoredUser[];
  adminVerifyUser: (userId: string, status: VerificationStatus) => void;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const ADMIN_SESSION_KEY = "bsp_admin_session"; // simple flag, not a token
const ADMIN_USERS_KEY   = "bsp_admin_users";

// ─── Admin credentials (hardcoded — no backend for admin) ─────────────────────

const ADMIN_ACCOUNTS = [
  { id: "admin_1", email: "admin@bloodsync.com", password: "Admin@1234", name: "Super Admin" },
];

function hashPw(pw: string): string {
  let h = 0;
  for (let i = 0; i < pw.length; i++) h = (Math.imul(31, h) + pw.charCodeAt(i)) | 0;
  return h.toString(36);
}

const ADMIN_PW_HASHES: Record<string, string> = Object.fromEntries(
  ADMIN_ACCOUNTS.map(a => [a.id, hashPw(a.password)])
);

function getAdminUser(id: string): AuthUser | null {
  const a = ADMIN_ACCOUNTS.find(x => x.id === id);
  if (!a) return null;
  return { id: a.id, name: a.name, email: a.email, role: "admin", verificationStatus: "verified" };
}

// ─── Backend user mapper ───────────────────────────────────────────────────────

function mapBackendUser(user: BackendUser, profile: Record<string, unknown> | null): AuthUser {
  const base: AuthUser = {
    id: user._id, name: user.name, email: user.email,
    role: user.role as UserRole, phone: user.phone, city: user.city,
  };
  if (profile) {
    if (user.role === "donor") {
      base.bloodGroup         = profile.bloodGroup as string | undefined;
      base.verificationStatus = profile.verificationStatus as VerificationStatus | undefined;
      base.availabilityStatus = profile.availabilityStatus as "available" | "unavailable" | undefined;
      base.totalDonations     = profile.totalDonations as number | undefined;
      base.achievementPoints  = profile.achievementPoints as number | undefined;
    } else if (user.role === "hospital") {
      base.hospitalName = profile.hospitalName as string | undefined;
    }
  }
  return base;
}

// ─── Context ──────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser]         = useState<AuthUser | null>(null);
  const [isLoading, setLoading] = useState(true);

  useEffect(() => {
    // ── 1. Check admin session (simple localStorage flag, no token parsing) ──
    const adminId = localStorage.getItem(ADMIN_SESSION_KEY);
    if (adminId) {
      const adminUser = getAdminUser(adminId);
      if (adminUser) {
        setUser(adminUser);
        setLoading(false);
        return;
      }
      // stale — clear it
      localStorage.removeItem(ADMIN_SESSION_KEY);
    }

    // ── 2. Check regular JWT ──────────────────────────────────────────────────
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }

    authService.getMe()
      .then(({ user: u, profile }) => setUser(mapBackendUser(u, profile)))
      .catch(() => clearToken())
      .finally(() => setLoading(false));
  }, []);

  const refreshUser = async () => {
    if (user?.role === "admin") return; // admin is local-only, nothing to refresh
    try {
      const { user: u, profile } = await authService.getMe();
      setUser(mapBackendUser(u, profile));
    } catch { /* silent */ }
  };

  const patchUser = (updates: Partial<AuthUser>) =>
    setUser(prev => prev ? { ...prev, ...updates } : prev);

  // ── Login ──────────────────────────────────────────────────────────────────
  const login = async (email: string, password: string, expectedRole?: "admin" | "user") => {
    if (expectedRole === "admin") {
      // Admin: local check only
      const account = ADMIN_ACCOUNTS.find(
        a => a.email.toLowerCase() === email.toLowerCase()
      );
      if (!account || ADMIN_PW_HASHES[account.id] !== hashPw(password)) {
        throw new Error("Invalid admin credentials.");
      }
      localStorage.setItem(ADMIN_SESSION_KEY, account.id);
      setUser(getAdminUser(account.id)!);
      return;
    }

    // Regular backend login
    const { token, user: u } = await authService.login(email, password);
    setToken(token);
    try {
      const { user: me, profile } = await authService.getMe();
      setUser(mapBackendUser(me, profile));
    } catch {
      setUser(mapBackendUser(u, null));
    }
  };

  // ── Signup ─────────────────────────────────────────────────────────────────
  const signup = async (
    name: string,
    email: string,
    password: string,
    role: UserRole = "donor",
    extra?: { phone?: string; city?: string }
  ) => {
    const safeRole: "donor" | "hospital" =
      role === "admin" ? "donor" : (role as "donor" | "hospital");
    const { token, user: u } = await authService.signup({
      name, email, password, role: safeRole,
      phone: extra?.phone, city: extra?.city,
    });
    setToken(token);
    try {
      const { user: me, profile } = await authService.getMe();
      setUser(mapBackendUser(me, profile));
    } catch {
      setUser(mapBackendUser(u, null));
    }
  };

  // ── Logout ─────────────────────────────────────────────────────────────────
  const logout = () => {
    clearToken();
    localStorage.removeItem(ADMIN_SESSION_KEY);
    setUser(null);
  };

  // ── Legacy stubs (AdminUserVerification still calls these) ────────────────
  const updateProfile = async (updates: Partial<AuthUser>) => patchUser(updates);
  const uploadIdentityProof = async (_file: File) => {
    throw new Error("Use donorService.uploadDocuments() instead.");
  };

  // getAllUsers: returns real users from backend if hospital service called it,
  // but for the admin verification page we return what's cached in localStorage
  const getAllUsers = (): StoredUser[] => {
    try {
      const raw = localStorage.getItem(ADMIN_USERS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch { return []; }
  };

  const adminVerifyUser = (userId: string, status: VerificationStatus) => {
    try {
      const users: StoredUser[] = getAllUsers();
      const idx = users.findIndex(u => u.id === userId);
      if (idx !== -1) {
        users[idx].verificationStatus = status;
        localStorage.setItem(ADMIN_USERS_KEY, JSON.stringify(users));
      }
    } catch { /* silent */ }
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      isAdmin: user?.role === "admin",
      isLoading,
      login, signup, logout,
      refreshUser, patchUser,
      updateProfile, uploadIdentityProof,
      getAllUsers, adminVerifyUser,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}
