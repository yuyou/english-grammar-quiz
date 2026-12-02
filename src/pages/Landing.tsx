import { navigate } from '../lib/router';
import { contentCredits } from '../lib/content';

export function Landing() {
  const credits = contentCredits();
  return (
    <section className="hero card">
      <h1>English Grammar Challenge</h1>
      <p className="tagline">
        30 days of targeted grammar practice for the Finnish matriculation exam —
        long English, advanced and intermediate — built around real exam task types.
      </p>
      <ul className="hero-points">
        <li>Short daily sessions with instant, explained feedback</li>
        <li>{credits.original} original and {credits.imported} open-licence exercises (all sources credited) across 10 task formats and 40+ grammar &amp; language-use topics</li>
        <li>Diagnostic first, then a curriculum that adapts to your weak spots</li>
        <li>XP, streaks and badges that track real mastery — not just clicks</li>
      </ul>
      <div className="actions">
        <button type="button" className="btn primary" onClick={() => navigate('/onboarding')}>
          Start the 30-day plan
        </button>
        <button type="button" className="btn" onClick={() => navigate('/library')}>
          Browse the exercise library
        </button>
      </div>
    </section>
  );
}
