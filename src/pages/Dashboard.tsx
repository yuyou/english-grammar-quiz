import { useProfile } from '../app/state';
import { Link, navigate } from '../lib/router';
import { currentDay, dayHref, dayByNumber, totalDays } from '../lib/curriculum';
import { todayKey, fmtDate } from '../lib/date';
import { levelForXp, levelLabel, BADGES } from '../features/progress/store';
import { reviewQueue } from '../features/progress/mastery';
import { tagLabel } from '../lib/content';

export function Dashboard() {
  const { p } = useProfile();
  const today = todayKey();
  const dayNum = Math.min(currentDay(p.curriculum.startDate, today), totalDays());
  const day = dayByNumber(dayNum);
  const doneToday = p.sessions.some((s) => s.date === today);
  const dayDone = p.curriculum.completedDays.includes(dayNum);
  const lvl = levelForXp(p.xp);
  const { due, newForWeak } = reviewQueue(p, p.settings.dailyMinutes);
  const reviewCount = due.length + newForWeak.length;

  return (
    <div className="dash">
      <section className="card mission">
        <p className="kicker">Programme day {dayNum} of {totalDays()} · started {p.curriculum.startDate ? fmtDate(p.curriculum.startDate) : 'today'}</p>
        <h2>{day?.goal ?? 'Free practice'}</h2>
        {day && (
          <p className="chips-row">
            {day.topics.map((t) => <Link key={t} to={`/lesson/${t}`} className="chip chip-link">{tagLabel(t, p.settings.uiLang)}</Link>)}
          </p>
        )}
        <div className="actions">
          {day && !dayDone && (
            <button type="button" className="btn primary" onClick={() => navigate(dayHref(day))}>
              Start day {day.day}{day.mode === 'weekly_review' ? ' review' : ''}
            </button>
          )}
          {dayDone && <p className="ok">Day {dayNum} complete. Well done.</p>}
          {dayDone && dayNum < totalDays() && (
            <button type="button" className="btn" onClick={() => navigate(dayHref(dayByNumber(dayNum + 1)!))}>
              Preview tomorrow: {dayByNumber(dayNum + 1)!.goal}
            </button>
          )}
        </div>
        {doneToday && dayDone && (
          <p className="bonus-note">Streak safe for today. Extra practice always counts double for mastery.</p>
        )}
      </section>

      <div className="stat-grid">
        <section className="card stat">
          <h3>Level {lvl.level} — {levelLabel(lvl.level)}</h3>
          <div className="xp-bar" role="progressbar" aria-valuenow={lvl.into} aria-valuemin={0} aria-valuemax={lvl.needed}>
            <div style={{ width: `${Math.min(100, (lvl.into / lvl.needed) * 100)}%` }} />
          </div>
          <p>{p.xp} XP total · {lvl.needed - lvl.into} to next level</p>
        </section>
        <section className="card stat">
          <h3>Streak</h3>
          <p className="big">{p.streak.current} 🔥</p>
          <p>Best: {p.streak.best} days · Repair tokens: {p.streak.repairTokens}</p>
        </section>
        <section className="card stat">
          <h3>Review queue</h3>
          <p className="big">{reviewCount}</p>
          {reviewCount > 0
            ? <Link to="/review" className="btn primary">Review now (~{Math.round(reviewCount * 35 / 60)} min)</Link>
            : <p>Nothing due. New items will appear as you answer.</p>}
        </section>
      </div>

      <div className="quick-links card">
        <h3>Also good today</h3>
        <div className="actions wrap">
          <Link to="/library" className="btn">Exercise library</Link>
          <Link to="/progress" className="btn">Mastery map</Link>
          <Link to="/topic/error_identification" className="btn">Spot the mistake drill</Link>
          <Link to="/topic/phrasal_verbs" className="btn">Phrasal verbs in context</Link>
        </div>
      </div>

      {p.badges.length > 0 && (
        <section className="card badges">
          <h3>Badges</h3>
          <ul className="badge-list">
            {p.badges.map((id) => {
              const b = BADGES.find((x) => x.id === id);
              return <li key={id} title={b?.desc}>🏅 {b?.title ?? id}</li>;
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
