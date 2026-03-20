const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5001";

export async function apiRequest(path: string, options: RequestInit = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "API Error");
  }

  return data;
}

const api = {
  get: <T>(path: string) => apiRequest(path),
  post: <T>(path: string, body: any) =>
    apiRequest(path, {
      method: "POST",
      body: JSON.stringify(body),
    }),
};

export default api;