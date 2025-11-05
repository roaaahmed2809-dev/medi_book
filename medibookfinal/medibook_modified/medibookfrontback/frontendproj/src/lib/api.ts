const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

interface ApiOptions extends RequestInit {
  body?: any; // allow objects here
}

export default async function apiFetch(url: string, options: ApiOptions = {}) {
  // 🔑 Get token from localStorage
  const token = localStorage.getItem("token");

  // Build headers
  const headers: HeadersInit = {
    ...(options.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}), // ✅ attach token if exists
  };

  // If body is FormData, don't set Content-Type (let browser set it)
  const isFormData = options.body instanceof FormData;
  if (!isFormData) {
    headers["Content-Type"] = "application/json";
  }

  const opts: RequestInit = {
    ...options,
    headers,
    body:
      options.body && typeof options.body === "object" && !isFormData
        ? JSON.stringify(options.body)
        : options.body,
  };

  const res = await fetch(`${API_BASE}${url}`, opts);

  if (!res.ok) {
    let message = "Request failed";
    try {
      const err = await res.json();
      message = err.message || message;
    } catch {}
    throw new Error(message);
  }

  try {
    return await res.json();
  } catch {
    return null;
  }
}
