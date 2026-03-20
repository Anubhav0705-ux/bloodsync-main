const BASE_URL  = import.meta.env.VITE_API_BASE_URL || "http://localhost:5001";
const TOKEN_KEY = "bsp_token";
const ADMIN_SESSION_KEY = "bsp_admin_session";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}
export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

function isAdminSession(): boolean {
  return !!localStorage.getItem(ADMIN_SESSION_KEY);
}

function buildHeaders(isMultipart = false): HeadersInit {
  const headers: Record<string, string> = {};
  if (!isMultipart) headers["Content-Type"] = "application/json";
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return headers;
}

export class ApiError extends Error {
  constructor(public status: number, message: string, public data?: unknown) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  isMultipart = false
): Promise<T> {
  const url = `${BASE_URL}${path}`;
  const options: RequestInit = { method, headers: buildHeaders(isMultipart) };

  if (body) {
    options.body = isMultipart ? (body as FormData) : JSON.stringify(body);
  }

  const res = await fetch(url, options);

  // 401 → only redirect to login for non-admin sessions
  if (res.status === 401) {
    if (!isAdminSession()) {
      clearToken();
      window.location.href = "/login";
    }
    throw new ApiError(401, "Session expired. Please log in again.");
  }

  let json: { success: boolean; message: string; data?: T } | undefined;
  try {
    json = await res.json();
  } catch {
    throw new ApiError(res.status, `Request failed: ${res.statusText}`);
  }

  if (!res.ok || !json?.success) {
    throw new ApiError(res.status, json?.message || "Request failed", json);
  }

  return json.data as T;
}

const api = {
  get:    <T>(path: string)                     => request<T>("GET",    path),
  post:   <T>(path: string, body?: unknown)     => request<T>("POST",   path, body),
  put:    <T>(path: string, body?: unknown)     => request<T>("PUT",    path, body),
  delete: <T>(path: string)                     => request<T>("DELETE", path),
  upload: <T>(path: string, formData: FormData) => request<T>("POST",   path, formData, true),
};

export default api;
