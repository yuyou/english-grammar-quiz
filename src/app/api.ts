// Small fetch wrapper for the auth server API. In `vite dev` there is no
// server (proxied /api falls through to the SPA HTML), so callers treat a
// non-JSON response as "server mode off" and stay on localStorage.
export async function api<T = unknown>(path: string, init?: RequestInit): Promise<{ status: number; data: T | null }> {
  try {
    const res = await fetch(path, { credentials: 'same-origin', ...init });
    let data: T | null = null;
    try { data = (await res.json()) as T; } catch { /* HTML fallback (dev) or empty body */ }
    return { status: res.status, data };
  } catch {
    return { status: 0, data: null };
  }
}
