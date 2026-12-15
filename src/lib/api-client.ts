import type { ApiErrorEnvelope } from "./api-types";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ?? "";

export const isLiveBackendConfigured = () => Boolean(API_BASE_URL);

const ACCESS_TOKEN_KEY = "growthos_access_token";
const REFRESH_TOKEN_KEY = "growthos_refresh_token";
const ACTIVE_WORKSPACE_KEY = "growthos_workspace_id";

export function getStoredAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.sessionStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getStoredRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.sessionStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setStoredTokens(accessToken: string, refreshToken?: string) {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  if (refreshToken) {
    window.sessionStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  }
}

export function clearStoredTokens() {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(ACCESS_TOKEN_KEY);
  window.sessionStorage.removeItem(REFRESH_TOKEN_KEY);
  window.sessionStorage.removeItem(ACTIVE_WORKSPACE_KEY);
}

export function getStoredWorkspaceId(): string | null {
  if (typeof window === "undefined") return null;
  return window.sessionStorage.getItem(ACTIVE_WORKSPACE_KEY);
}

export function setStoredWorkspaceId(workspaceId: string) {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(ACTIVE_WORKSPACE_KEY, workspaceId);
}

export class ApiClientError extends Error {
  code: string;
  status: number;
  requestId?: string;
  details?: { field: string; issue: string }[];

  constructor(
    message: string,
    status: number,
    code = "API_ERROR",
    requestId?: string,
    details?: { field: string; issue: string }[]
  ) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
    this.requestId = requestId;
    this.details = details;
  }
}

async function tryRefreshAccessToken(): Promise<string | null> {
  if (typeof window === "undefined" || !API_BASE_URL) return null;
  const refreshToken = getStoredRefreshToken();
  if (!refreshToken) return null;

  try {
    const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
    if (!res.ok) {
      clearStoredTokens();
      return null;
    }
    const data = (await res.json()) as {
      access_token: string;
      refresh_token?: string;
    };
    setStoredTokens(data.access_token, data.refresh_token);
    return data.access_token;
  } catch {
    return null;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & {
    idempotencyKey?: string;
    skipAuth?: boolean;
  } = {}
): Promise<T> {
  if (!API_BASE_URL) {
    throw new ApiClientError(
      "NEXT_PUBLIC_API_BASE_URL is not configured.",
      0,
      "BACKEND_NOT_CONFIGURED"
    );
  }

  const { idempotencyKey, skipAuth, headers, ...rest } = options;
  const token = skipAuth ? null : getStoredAccessToken();
  const workspaceId = getStoredWorkspaceId();

  const buildHeaders = (bearer: string | null): Record<string, string> => {
    const h: Record<string, string> = {
      "Content-Type": "application/json",
      ...(headers as Record<string, string>),
    };
    if (bearer) h["Authorization"] = `Bearer ${bearer}`;
    if (workspaceId) h["x-workspace-id"] = workspaceId;
    if (idempotencyKey) h["Idempotency-Key"] = idempotencyKey;
    return h;
  };

  const fetchWithTimeout = async (url: string, init: RequestInit): Promise<Response> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 60000);
    try {
      return await fetch(url, { ...init, signal: init.signal ?? controller.signal });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        throw new ApiClientError(
          "Server took too long to respond (Render may be waking up). Please try again.",
          504,
          "TIMEOUT"
        );
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  };

  let res = await fetchWithTimeout(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: buildHeaders(token),
  });

  if (res.status === 401 && !skipAuth) {
    const refreshed = await tryRefreshAccessToken();
    if (refreshed) {
      res = await fetchWithTimeout(`${API_BASE_URL}${path}`, {
        ...rest,
        headers: buildHeaders(refreshed),
      });
    }
  }

  if (!res.ok) {
    let parsed: ApiErrorEnvelope | null = null;
    try {
      parsed = (await res.json()) as ApiErrorEnvelope;
    } catch {
      parsed = null;
    }
    if (parsed?.error) {
      throw new ApiClientError(
        parsed.error.message,
        res.status,
        parsed.error.code,
        parsed.error.request_id,
        parsed.error.details
      );
    }
    if (typeof parsed?.detail === "string") {
      throw new ApiClientError(parsed.detail, res.status, "HTTP_ERROR");
    }
    if (Array.isArray(parsed?.detail) && parsed.detail.length > 0) {
      const details = parsed.detail.map((item) => ({
        field: item.loc.join("."),
        issue: item.msg,
      }));
      throw new ApiClientError(
        details.map((d) => `${d.field}: ${d.issue}`).join("; "),
        res.status,
        "VALIDATION_ERROR",
        undefined,
        details
      );
    }
    throw new ApiClientError(
      `Request failed with status ${res.status}`,
      res.status
    );
  }

  if (res.status === 204) {
    return undefined as T;
  }
  return (await res.json()) as T;
}

export function createIdempotencyKey(prefix = "req"): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export async function uploadMediaFile(
  file: Blob,
  filename = "upload.webp"
): Promise<{ id: string; url: string; mime_type: string; size_bytes: number }> {
  if (!API_BASE_URL) {
    throw new ApiClientError(
      "NEXT_PUBLIC_API_BASE_URL is not configured.",
      0,
      "BACKEND_NOT_CONFIGURED"
    );
  }

  const form = new FormData();
  form.append("file", file, filename);

  const token = getStoredAccessToken();
  const workspaceId = getStoredWorkspaceId();

  const doPost = async (bearer: string | null) => {
    const headers: Record<string, string> = {};
    if (bearer) headers["Authorization"] = `Bearer ${bearer}`;
    if (workspaceId) headers["x-workspace-id"] = workspaceId;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 60000);
    try {
      return await fetch(`${API_BASE_URL}/uploads`, {
        method: "POST",
        headers,
        body: form,
        signal: controller.signal,
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        throw new ApiClientError(
          "Upload timed out. Please try again.",
          504,
          "TIMEOUT"
        );
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  };

  let res = await doPost(token);
  if (res.status === 401) {
    const refreshed = await tryRefreshAccessToken();
    if (refreshed) {
      res = await doPost(refreshed);
    }
  }

  if (!res.ok) {
    let parsed: ApiErrorEnvelope | null = null;
    try {
      parsed = (await res.json()) as ApiErrorEnvelope;
    } catch {
      parsed = null;
    }
    const detailMsg =
      typeof parsed?.detail === "string"
        ? parsed.detail
        : Array.isArray(parsed?.detail) && parsed.detail.length > 0
          ? parsed.detail.map((d) => `${d.loc.join(".")}: ${d.msg}`).join("; ")
          : null;
    throw new ApiClientError(
      parsed?.error?.message || detailMsg || `Upload failed with status ${res.status}`,
      res.status,
      parsed?.error?.code
    );
  }

  const data = (await res.json()) as {
    id?: string;
    asset_id?: string;
    url?: string;
    public_url?: string;
    file_url?: string;
    download_url?: string;
    asset_url?: string;
    mime_type?: string;
    size_bytes?: number;
  };
  let resolvedUrl =
    data.url ||
    data.public_url ||
    data.file_url ||
    data.download_url ||
    data.asset_url ||
    "";
  if (resolvedUrl && !/^https?:\/\//i.test(resolvedUrl)) {
    try {
      const origin = new URL(API_BASE_URL).origin;
      resolvedUrl = resolvedUrl.startsWith("/")
        ? `${origin}${resolvedUrl}`
        : `${API_BASE_URL}/${resolvedUrl.replace(/^\/+/, "")}`;
    } catch {
      // Keep original if API_BASE_URL is relative
    }
  }
  if (!resolvedUrl) {
    throw new ApiClientError(
      "Upload completed but no image URL was returned by the backend.",
      502,
      "UPLOAD_URL_MISSING"
    );
  }
  return {
    id: data.id ?? data.asset_id ?? "",
    url: resolvedUrl,
    mime_type: data.mime_type ?? file.type ?? "image/webp",
    size_bytes: data.size_bytes ?? file.size,
  };
}
