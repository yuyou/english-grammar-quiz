import { useState } from 'react';
import { useProfile } from '../app/state';
import { exportProfile } from '../features/progress/store';
import { contentCredits } from '../lib/content';
import type { Cefr } from '../features/exercises/types';

export function Settings() {
  const { p, mutate, reset } = useProfile();
  const [confirmReset, setConfirmReset] = useState(false);
  const credits = contentCredits();

  function set<K extends keyof typeof p.settings>(k: K, v: (typeof p.settings)[K]) {
    mutate((p) => { p.settings[k] = v; });
  }

  return (
    <section className="card form">
      <h1>Settings</h1>
      <label className="field">
        <span>Target level</span>
        <select value={p.settings.targetCefr} onChange={(e) => set('targetCefr', e.target.value as Cefr)}>
          <option value="B1">B1 — impressed grade</option>
          <option value="B2">B2 — medium grade</option>
          <option value="C1">C1 — advanced grade (A)</option>
        </select>
      </label>
      <label className="field">
        <span>Daily minutes</span>
        <select value={p.settings.dailyMinutes} onChange={(e) => set('dailyMinutes', Number(e.target.value))}>
          {[10, 15, 25, 40].map((m) => <option key={m} value={m}>{m} minutes</option>)}
        </select>
      </label>
      <label className="field">
        <span>Topic names</span>
        <select value={p.settings.uiLang} onChange={(e) => set('uiLang', e.target.value as 'en' | 'fi')}>
          <option value="en">English</option>
          <option value="fi">Finnish</option>
        </select>
      </label>

      <h2>Content &amp; credits</h2>
      <p>
        {credits.original} exercises written for this app
        {credits.imported > 0 && <>, {credits.imported} imported from open-licensed datasets.</>}
      </p>
      {credits.packs.length > 0 && (
        <ul className="credits">
          {credits.packs.map((c) => (
            <li key={c.title}>
              {c.url ? (
                <a href={c.url} target="_blank" rel="noopener noreferrer">{c.title}</a>
              ) : (
                c.title
              )}{' '}— {c.licence}, {c.count} exercises
              {c.unreviewed > 0 && (
                <span className="chip chip-muted" title={`Still to check: ${c.unreviewed} of ${c.count} exercises`}>
                  {c.unreviewed} awaiting review
                </span>
              )}
            </li>
          ))}
        </ul>
      )}

      <h2>Your data</h2>
      <p>Everything is stored locally in your browser — no account, no server.</p>
      <div className="actions">
        <a className="btn" href={`data:application/json,${encodeURIComponent(exportProfile(p))}`} download="english-challenge-progress.json">
          Export progress (JSON)
        </a>
        {confirmReset ? (
          <>
            <button type="button" className="btn danger" onClick={() => { reset(); setConfirmReset(false); }}>
              Really delete everything? Click again
            </button>
            <button type="button" className="btn" onClick={() => setConfirmReset(false)}>Cancel</button>
          </>
        ) : (
          <button type="button" className="btn danger" onClick={() => setConfirmReset(true)}>Reset progress</button>
        )}
      </div>
    </section>
  );
}
