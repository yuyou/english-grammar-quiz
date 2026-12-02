import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Profile, defaultProfile, loadProfile, resetProfile, saveProfile } from '../features/progress/store';
import { api } from './api';

type Ctx = {
  p: Profile;
  mutate: (fn: (p: Profile) => void) => void;
  reset: () => void;
  user: string | null;
  role: string | null;
  signedIn: boolean;
  signOut: () => void;
};

const ProfileCtx = createContext<Ctx | null>(null);

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [p, setP] = useState<Profile>(() => loadProfile() ?? defaultProfile());
  const [user, setUser] = useState<string | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const serverSync = useRef(false);
  const pending = useRef<Profile | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const pushNow = () => {
    if (!serverSync.current) return;
    const prof = pending.current ?? loadProfile() ?? defaultProfile();
    pending.current = null;
    void api('/api/profile', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(prof),
      keepalive: true,
    });
  };
  const schedulePush = (prof: Profile) => {
    if (!serverSync.current) return;
    pending.current = prof;
    if (timer.current !== undefined) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => { timer.current = undefined; pushNow(); }, 800);
  };

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const me = await api<{ username: string; role?: string }>('/api/me');
      if (cancelled || me.status !== 200 || !me.data) return; // no server (dev) — localStorage mode
      setUser(me.data.username);
      setRole(me.data.role ?? 'user');
      const got = await api<{ profile: Profile | null }>('/api/profile');
      if (cancelled) return;
      serverSync.current = true;
      if (got.status === 200 && got.data?.profile) {
        const remote = got.data.profile;
        setP(remote);
        saveProfile(remote); // cache server copy locally
      } else {
        pushNow(); // first visit with a signed-in account: migrate local progress up
      }
    })();
    const flush = () => { if (document.visibilityState === 'hidden') pushNow(); };
    const onHide = () => pushNow();
    document.addEventListener('visibilitychange', flush);
    window.addEventListener('pagehide', onHide);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', flush);
      window.removeEventListener('pagehide', onHide);
      if (timer.current !== undefined) window.clearTimeout(timer.current);
    };
  }, []);

  const value: Ctx = {
    p,
    mutate: (fn) => {
      setP((prev) => {
        const n = structuredClone(prev);
        fn(n);
        saveProfile(n);
        schedulePush(n);
        return n;
      });
    },
    reset: () => {
      if (timer.current !== undefined) window.clearTimeout(timer.current);
      pending.current = null;
      resetProfile();
      if (serverSync.current) void api('/api/profile', { method: 'DELETE' });
      setP(defaultProfile());
    },
    user,
    role,
    signedIn: user !== null,
    signOut: () => {
      pushNow();
      // The logout POST must survive and complete before the full reload of
      // '/': otherwise the unload cancels it (or the navigation races the
      // Set-Cookie) and the server still sees the session cookie, so '/'
      // serves the signed-in SPA instead of the sign-in page.
      const go = () => { location.href = '/'; };
      const safety = window.setTimeout(go, 2000);
      api('/api/logout', { method: 'POST', keepalive: true }).finally(() => {
        window.clearTimeout(safety);
        go();
      });
    },
  };
  return <ProfileCtx.Provider value={value}>{children}</ProfileCtx.Provider>;
}

export function useProfile() {
  const ctx = useContext(ProfileCtx);
  if (!ctx) throw new Error('useProfile must be used within ProfileProvider');
  return ctx;
}
