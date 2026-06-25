const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") || "http://localhost:8000";

const TOKEN_KEY = "nexorithm.tokens";
export const AUTH_EXPIRED_EVENT = "nexorithm:auth-expired";
export const TOKEN_REFRESHED_EVENT = "nexorithm:token-refreshed";

let refreshPromise = null;

export function getStoredTokens() {
  try {
    return JSON.parse(localStorage.getItem(TOKEN_KEY));
  } catch {
    return null;
  }
}

export function storeTokens(tokens) {
  localStorage.setItem(TOKEN_KEY, JSON.stringify(tokens));
}

export function clearStoredTokens() {
  localStorage.removeItem(TOKEN_KEY);
}

function notifyAuthExpired() {
  window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
}

function notifyTokenRefreshed(tokens) {
  window.dispatchEvent(new CustomEvent(TOKEN_REFRESHED_EVENT, { detail: tokens }));
}

function normalizeError(payload, fallback) {
  if (typeof payload?.detail === "string") return payload.detail;
  if (Array.isArray(payload?.detail)) {
    return payload.detail.map((item) => item.msg || item.message).filter(Boolean).join(", ");
  }
  if (typeof payload?.msg === "string") return payload.msg;
  return fallback;
}

function parseResponseBody(text) {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

async function refreshAccessToken() {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    const tokens = getStoredTokens();
    if (!tokens?.refresh_token) {
      return null;
    }

    const response = await fetch(`${API_BASE_URL}/auth/refresh-token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: tokens.refresh_token }),
    });

    const payload = parseResponseBody(await response.text());
    if (!response.ok || !payload?.access_token) {
      return null;
    }

    storeTokens(payload);
    notifyTokenRefreshed(payload);
    return payload;
  })();

  try {
    return await refreshPromise;
  } finally {
    refreshPromise = null;
  }
}

async function request(path, options = {}, retried = false) {
  const tokens = getStoredTokens();
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (tokens?.access_token && options.auth !== false) {
    headers.Authorization = `Bearer ${tokens.access_token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const payload = parseResponseBody(await response.text());

  if (response.status === 401 && !retried && options.auth !== false) {
    const refreshed = await refreshAccessToken();
    if (refreshed?.access_token) {
      return request(path, options, true);
    }
    clearStoredTokens();
    notifyAuthExpired();
  }

  if (!response.ok) {
    throw new Error(normalizeError(payload, `Request failed with ${response.status}`));
  }

  return payload;
}

export const api = {
  baseUrl: API_BASE_URL,
  health: () => request("/health", { method: "GET", auth: false }),
  ready: () => request("/ready", { method: "GET", auth: false }),
  signUp: (body) => request("/auth/sign-up", { method: "POST", body, auth: false }),
  verifyOtp: (body) => request("/auth/verify-otp", { method: "POST", body, auth: false }),
  resendOtp: (body) => request("/auth/resend-otp", { method: "POST", body, auth: false }),
  signIn: (body) => request("/auth/sign-in", { method: "POST", body, auth: false }),
  refreshToken: (body) => request("/auth/refresh-token", { method: "POST", body, auth: false }),
  forgotPassword: (body) => request("/auth/forget-password", { method: "POST", body, auth: false }),
  resetPassword: (body) => request("/auth/reset-password", { method: "POST", body, auth: false }),
  createInterview: (body) => request("/interview", { method: "POST", body }),
  getPracticeHistory: () => request("/interview/history", { method: "GET" }),
  getSession: (sessionId) => request(`/interview/sessions/${sessionId}`, { method: "GET" }),
  getSessionInteractions: (sessionId) =>
    request(`/interview/sessions/${sessionId}/interactions`, { method: "GET" }),
  sendChat: (sessionId, body) =>
    request(`/interview/sessions/${sessionId}/chat`, { method: "POST", body }),
  saveCode: (sessionId, body) =>
    request(`/interview/sessions/${sessionId}/code`, { method: "PUT", body }),
  runCode: (sessionId, body) =>
    request(`/interview/sessions/${sessionId}/run`, { method: "POST", body }),
  verifySolution: (sessionId, body) =>
    request(`/interview/sessions/${sessionId}/verify`, { method: "POST", body }),
};
