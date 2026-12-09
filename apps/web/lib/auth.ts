"use client";

export type PlataSession = {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  token_type: string;
};

const SESSION_KEY = "plata.auth.session";

function config() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Авторизация пока не настроена. Добавьте параметры Supabase в apps/web/.env.local.");
  return { url, key };
}

export function saveSession(session: PlataSession) {
  if (typeof window !== "undefined") {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }
}

function readSession(): PlataSession | null {
  if (typeof window === "undefined") return null;
  try {
    const value = window.sessionStorage.getItem(SESSION_KEY);
    if (!value) return null;
    const session = JSON.parse(value) as PlataSession;
    if (!session.access_token || !session.refresh_token || !session.expires_at) return null;
    return session;
  } catch {
    return null;
  }
}

async function authRequest(path: string, body: Record<string, unknown>) {
  const { url, key } = config();
  const response = await fetch(`${url}/auth/v1/${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", apikey: key },
    body: JSON.stringify(body)
  });
  const result = await response.json().catch(() => ({})) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    token_type?: string;
    msg?: string;
    message?: string;
    error_description?: string;
    error?: string;
  };
  if (!response.ok) {
    throw new Error(result.msg ?? result.message ?? result.error_description ?? result.error ?? "Не удалось выполнить запрос.");
  }
  return result;
}

export async function signIn(email: string, password: string) {
  const result = await authRequest("token?grant_type=password", { email, password });
  if (!result.access_token || !result.refresh_token) throw new Error("Supabase не вернул сессию.");
  saveSession({
    access_token: result.access_token,
    refresh_token: result.refresh_token,
    expires_at: Math.floor(Date.now() / 1000) + (result.expires_in ?? 3600),
    token_type: result.token_type ?? "bearer"
  });
}

export async function signUp(email: string, password: string) {
  const { url, key } = config();
  const redirect = `${window.location.origin}/auth/callback`;
  const response = await fetch(`${url}/auth/v1/signup?redirect_to=${encodeURIComponent(redirect)}`, {
    method: "POST",
    headers: { "content-type": "application/json", apikey: key },
    body: JSON.stringify({ email, password })
  });
  const result = await response.json().catch(() => ({})) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    token_type?: string;
    msg?: string;
    message?: string;
    error_description?: string;
    error?: string;
  };
  if (!response.ok) {
    throw new Error(result.msg ?? result.message ?? result.error_description ?? result.error ?? "Не удалось создать аккаунт.");
  }
  if (result.access_token && result.refresh_token) {
    saveSession({
      access_token: result.access_token,
      refresh_token: result.refresh_token,
      expires_at: Math.floor(Date.now() / 1000) + (result.expires_in ?? 3600),
      token_type: result.token_type ?? "bearer"
    });
    return true;
  }
  return false;
}

export async function getAccessToken(): Promise<string | null> {
  const session = readSession();
  if (!session) return null;
  if (session.expires_at > Math.floor(Date.now() / 1000) + 60) return session.access_token;

  try {
    const result = await authRequest("token?grant_type=refresh_token", { refresh_token: session.refresh_token });
    if (!result.access_token || !result.refresh_token) {
      clearSession();
      return null;
    }
    const refreshed: PlataSession = {
      access_token: result.access_token,
      refresh_token: result.refresh_token,
      expires_at: Math.floor(Date.now() / 1000) + (result.expires_in ?? 3600),
      token_type: result.token_type ?? "bearer"
    };
    saveSession(refreshed);
    return refreshed.access_token;
  } catch {
    clearSession();
    return null;
  }
}

export function clearSession() {
  if (typeof window !== "undefined") window.sessionStorage.removeItem(SESSION_KEY);
}

export async function signOut() {
  const token = await getAccessToken();
  if (token) {
    try {
      const { url, key } = config();
      await fetch(`${url}/auth/v1/logout`, {
        method: "POST",
        headers: { apikey: key, authorization: `Bearer ${token}` }
      });
    } catch {
      // Clear the local session even if the provider is temporarily unavailable.
    }
  }
  clearSession();
}
