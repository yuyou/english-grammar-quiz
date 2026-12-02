import { useCallback, useEffect, useState } from 'react';
import { api } from '../app/api';

type AdminUser = {
  id: number;
  username: string;
  role: 'admin' | 'user';
  created_at: string;
  last_seen: number | null;
};

type Load = 'loading' | 'ok' | 'forbidden';

function lastSeenText(ts: number | null): string {
  if (!ts) return 'never';
  const days = Math.floor((Date.now() - ts) / 86_400_000);
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  return `${days} days ago`;
}

export function Admin() {
  const [load, setLoad] = useState<Load>('loading');
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [signupOpen, setSignupOpen] = useState<boolean | null>(null);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'bad'; text: string } | null>(null);

  // create-user form
  const [nu, setNu] = useState('');
  const [np, setNp] = useState('');
  const [nRole, setNRole] = useState<'user' | 'admin'>('user');
  // two-click confirm for destructive row actions, keyed by user id
  const [confirmId, setConfirmId] = useState<number | null>(null);
  // inline password reset: { id, value }
  const [pwFor, setPwFor] = useState<number | null>(null);
  const [pw, setPw] = useState('');

  const reload = useCallback(async () => {
    const [u, s] = await Promise.all([
      api<{ users: AdminUser[] }>('/api/admin/users'),
      api<{ signupOpen: boolean }>('/api/admin/settings'),
    ]);
    if (u.status === 401 || u.status === 403) { setLoad('forbidden'); return; }
    if (u.status === 200 && u.data) setUsers(u.data.users);
    if (s.status === 200 && s.data) setSignupOpen(s.data.signupOpen);
    setLoad('ok');
  }, []);

  useEffect(() => { void reload(); }, [reload]);

  function note(kind: 'ok' | 'bad', text: string) {
    setMsg({ kind, text });
    if (kind === 'ok') window.setTimeout(() => setMsg((m) => (m?.text === text ? null : m)), 4000);
  }

  async function call(path: string, init?: RequestInit, okText?: string) {
    const res = await api<{ error?: string; username?: string }>(path, init);
    if (res.status >= 400) { note('bad', res.data?.error || 'Something went wrong.'); return false; }
    if (okText) note('ok', okText);
    await reload();
    return true;
  }

  async function createUser() {
    if (!nu.trim() || !np) { note('bad', 'Enter a username and password.'); return; }
    const res = await api<{ error?: string }>('/api/admin/users', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ username: nu.trim(), password: np, role: nRole }),
    });
    if (res.status >= 400) { note('bad', res.data?.error || 'Could not create the user.'); return; }
    setNu('');
    setNp('');
    setNRole('user');
    note('ok', `Account created.`);
    await reload();
  }

  async function toggleSignup() {
    if (signupOpen === null) return;
    await call('/api/admin/settings', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ signupOpen: !signupOpen }),
    }, signupOpen ? 'New signups are now closed.' : 'New signups are now open.');
  }

  if (load === 'loading') return <section className="card"><h1>Manage users</h1><p className="muted">Loading…</p></section>;
  if (load === 'forbidden') {
    return (
      <section className="card form">
        <h1>Manage users</h1>
        <p>This page is only visible to administrators. Sign in with an admin account — the first account created on this server is the administrator.</p>
      </section>
    );
  }

  return (
    <section className="card form">
      <h1>Manage users</h1>
      {msg && <p className={msg.kind === 'bad' ? 'err-line' : 'muted'} role="status">{msg.text}</p>}

      <h2>Signups</h2>
      <div className="actions">
        <button type="button" className="btn" onClick={toggleSignup} disabled={signupOpen === null}>
          {signupOpen ? 'Close new signups' : 'Open new signups'}
        </button>
        <span className="chip chip-muted">{signupOpen ? 'signups open' : 'signups closed'}</span>
      </div>
      <p className="muted">
        While closed, the sign-in page hides “Create one” and the server rejects self-service registration.
        Accounts with no server can still be created here. The first account ever created is always allowed, so a fresh database is never locked out.
      </p>

      <h2>Add a user</h2>
      <label className="field">
        <span>Username</span>
        <input value={nu} onChange={(e) => setNu(e.target.value)} maxLength={32} autoComplete="off" />
      </label>
      <label className="field">
        <span>Password (8–128 chars)</span>
        <input value={np} onChange={(e) => setNp(e.target.value)} type="password" maxLength={128} autoComplete="new-password" />
      </label>
      <label className="field">
        <span>Role</span>
        <select value={nRole} onChange={(e) => setNRole(e.target.value as 'user' | 'admin')}>
          <option value="user">user</option>
          <option value="admin">admin</option>
        </select>
      </label>
      <div className="actions">
        <button type="button" className="btn" onClick={createUser}>Create account</button>
      </div>

      <h2>Accounts</h2>
      <table className="admin-table">
        <thead>
          <tr><th>User</th><th>Role</th><th>Created</th><th>Last seen</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.username}</td>
              <td>{u.role}</td>
              <td>{u.created_at.slice(0, 10)}</td>
              <td>{lastSeenText(u.last_seen)}</td>
              <td className="actions">
                <button
                  type="button"
                  className="btn small"
                  title="Changing a role signs that user out immediately."
                  onClick={() => call(`/api/admin/users/${u.id}/role`, {
                    method: 'POST',
                    headers: { 'content-type': 'application/json' },
                    body: JSON.stringify({ role: u.role === 'admin' ? 'user' : 'admin' }),
                  }, `${u.username} is now ${u.role === 'admin' ? 'a regular user' : 'an admin'}.`)}
                >
                  {u.role === 'admin' ? 'Demote' : 'Make admin'}
                </button>{' '}
                <button
                  type="button"
                  className="btn small"
                  title="Sets a new password and signs that user out."
                  onClick={() => { setPwFor(pwFor === u.id ? null : u.id); setPw(''); setConfirmId(null); }}
                >
                  Password
                </button>{' '}
                {confirmId === u.id ? (
                  <button
                    type="button"
                    className="btn small danger"
                    onClick={() => call(`/api/admin/users/${u.id}`, { method: 'DELETE' }, `Deleted ${u.username}.`)}
                  >
                    Delete {u.username}?
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn small danger"
                    onClick={() => { setConfirmId(u.id); setPwFor(null); }}
                  >
                    Delete
                  </button>
                )}
                {pwFor === u.id && (
                  <span className="pw-reset">
                    <input
                      value={pw}
                      onChange={(e) => setPw(e.target.value)}
                      type="password"
                      maxLength={128}
                      placeholder="new password"
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      className="btn small"
                      onClick={async () => {
                        if (pw.length < 8) { note('bad', 'Password must be at least 8 characters.'); return; }
                        const ok = await call(`/api/admin/users/${u.id}/password`, {
                          method: 'POST',
                          headers: { 'content-type': 'application/json' },
                          body: JSON.stringify({ password: pw }),
                        }, `Password set for ${u.username}; they must sign in again.`);
                        if (ok) { setPwFor(null); setPw(''); }
                      }}
                    >
                      Save
                    </button>
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted">
        Demoting or resetting a password ends that user's active sessions, so the change takes effect immediately.
        Share temporary passwords over a channel you control.
      </p>
    </section>
  );
}
