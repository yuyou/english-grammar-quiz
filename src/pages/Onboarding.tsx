import { useState } from 'react';
import { useProfile } from '../app/state';
import { navigate } from '../lib/router';
import { todayKey } from '../lib/date';
import type { Cefr } from '../features/exercises/types';

export function Onboarding() {
  const { p, mutate } = useProfile();
  const [cefr, setCefr] = useState<Cefr>(p.settings.targetCefr);
  const [minutes, setMinutes] = useState(p.settings.dailyMinutes);
  const [lang, setLang] = useState<'en' | 'fi'>(p.settings.uiLang);

  function start() {
    mutate((p) => {
      p.settings = { targetCefr: cefr, dailyMinutes: minutes, uiLang: lang };
      p.onboarded = true;
      if (!p.curriculum.startDate) p.curriculum.startDate = todayKey();
    });
    navigate(p.exams.day1 ? '/' : '/diagnostic');
  }

  return (
    <section className="card form">
      <h1>Set up your plan</h1>
      <p>Three quick questions — you can change these any time in Settings.</p>
      <label className="field">
        <span>What is your target grade / level?</span>
        <select value={cefr} onChange={(e) => setCefr(e.target.value as Cefr)}>
          <option value="B1">Impressed grade — around B1</option>
          <option value="B2">Medium grade — around B2</option>
          <option value="C1">Advanced grade (A) — around C1</option>
        </select>
      </label>
      <label className="field">
        <span>Minutes per day you can realistically commit</span>
        <select value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>
          <option value={10}>10 minutes</option>
          <option value={15}>15 minutes</option>
          <option value={25}>25 minutes</option>
          <option value={40}>40 minutes</option>
        </select>
      </label>
      <label className="field">
        <span>Interface language</span>
        <select value={lang} onChange={(e) => setLang(e.target.value as 'en' | 'fi')}>
          <option value="en">English</option>
          <option value="fi">Finnish (topic names)</option>
        </select>
      </label>
      <div className="actions">
        <button type="button" className="btn primary" onClick={start}>
          {p.exams.day1 ? 'Save and go to dashboard' : 'Save and take the Day 1 diagnostic'}
        </button>
      </div>
    </section>
  );
}
