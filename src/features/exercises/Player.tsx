import { useMemo, useState } from 'react';
import type { Exercise } from './types';
import { evaluateAnswer, type EvaluationResult } from './evaluate';
import { tagLabel } from '../../lib/content';
import { Link } from '../../lib/router';

export interface PlayerProps {
  exercise: Exercise;
  /** Called on every submit with the outcome. */
  onResult: (correct: boolean, ms: number, hintsUsed: number) => void;
  /** Continue to the next item. */
  onContinue: () => void;
  /** Retry this same exercise (resets the input). */
  onRetry?: () => void;
  /** Insert a similar exercise (same topic). */
  onSimilar?: () => void;
  /** Mock mode: no hints, no explanation until the exam ends. */
  examMode?: boolean;
}

export function Player({ exercise: ex, onResult, onContinue, onRetry, onSimilar, examMode }: PlayerProps) {
  const [answer, setAnswer] = useState<unknown>(initialAnswer(ex));
  const [hintsShown, setHintsShown] = useState(0);
  const [phase, setPhase] = useState<'answering' | 'feedback'>('answering');
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [submitted, setSubmitted] = useState<string>('');
  const [start] = useState(() => performance.now());

  const canSubmit = hasAnswer(ex, answer);

  function submit() {
    if (!canSubmit || phase === 'feedback') return;
    const r = evaluateAnswer(ex, answer);
    setResult(r);
    setSubmitted(describeAnswer(ex, answer));
    setPhase('feedback');
    onResult(r.correct, Math.round(performance.now() - start), hintsShown);
  }

  function retry() {
    setAnswer(initialAnswer(ex));
    setResult(null);
    setPhase('answering');
    onRetry?.();
  }

  return (
    <article className="card player">
      <header className="player-head">
        <div className="meta">
          <span className="chip">{ex.cefr}</span>
          <span className="chip">{'★'.repeat(ex.difficulty)}</span>
          <span className="chip">{formatLabel(ex.type)}</span>
          {ex.source.kind === 'imported' && (
            <span className="chip" title={`Imported from ${ex.source.title} (${ex.source.licence}) — not yet human-reviewed`}>
              community set
            </span>
          )}
          {ex.topics.map((t) => (
            <Link key={t} to={`/lesson/${t}`} className="chip chip-link">{tagLabel(t)}</Link>
          ))}
        </div>
        <h2>{ex.title}</h2>
      </header>

      <p className="instruction">{ex.instruction}</p>

      <AnswerArea ex={ex} answer={answer} setAnswer={setAnswer} disabled={phase === 'feedback'} />

      {!examMode && ex.hints && phase === 'answering' && (
        <div className="hints">
          {ex.hints.slice(0, hintsShown).map((h, i) => (
            <p key={i} className="hint">Hint {i + 1}: {h}</p>
          ))}
          {hintsShown < ex.hints.length && (
            <button type="button" className="btn ghost" onClick={() => setHintsShown((n) => n + 1)}>
              Need a hint?
            </button>
          )}
        </div>
      )}

      {phase === 'answering' ? (
        <button type="button" className="btn primary" onClick={submit} disabled={!canSubmit}>
          Check answer
        </button>
      ) : examMode ? (
        <div className="feedback saved" role="status" aria-live="polite">
          <p>Answer saved. Results are shown at the end of the exam.</p>
          <div className="actions">
            <button type="button" className="btn primary" onClick={onContinue}>Next question</button>
          </div>
        </div>
      ) : (
        result && (
          <Feedback ex={ex} result={result} submitted={submitted}
            onContinue={onContinue} onRetry={retry} onSimilar={onSimilar} />
        )
      )}
    </article>
  );
}

function Feedback({ ex, result, submitted, onContinue, onRetry, onSimilar }: {
  ex: Exercise; result: EvaluationResult; submitted: string;
  onContinue: () => void; onRetry: () => void; onSimilar?: () => void;
}) {
  const wrongChoice = !result.correct && (ex.type === 'multiple_choice' || ex.type === 'contextual_vocabulary')
    ? submitted : null;
  return (
    <div className="feedback" role="status" aria-live="polite">
      <p className={`verdict ${result.correct ? 'ok' : 'no'}`}>
        {result.correct ? '✓ Correct' : result.partial ? '✗ Not quite — see the corrections' : '✗ Not quite'}
      </p>
      {!result.correct && (
        <p className="your-answer">Your answer: <em>{submitted || '(empty)'}</em></p>
      )}
      {!result.correct && result.model && (
        <p className="model">Correct answer: <strong>{result.model}</strong></p>
      )}
      {result.partial && result.partial.length > 0 && (
        <ul className="partials">
          {result.partial.map((g) => (
            <li key={g.gapId} className={g.correct ? 'ok' : 'no'}>
              {g.correct ? '✓' : '✗'} {g.gapId}{!g.correct && <> → <strong>{g.expected}</strong></>}
            </li>
          ))}
        </ul>
      )}
      <p className="explanation">{ex.explanation}</p>
      {ex.source.kind === 'imported' && (
        <p className="src-note">
          Source:{' '}
          {ex.source.url ? (
            <a href={ex.source.url} target="_blank" rel="noopener noreferrer">{ex.source.title}</a>
          ) : (
            ex.source.title
          )}{' '}— {ex.source.licence}
        </p>
      )}
      {wrongChoice && ex.distractor_explanations?.[wrongChoice] && (
        <p className="distractor">Why “{wrongChoice}” is wrong: {ex.distractor_explanations[wrongChoice]}</p>
      )}
      {ex.examples && ex.examples.length > 0 && (
        <div className="examples">
          <h3>Examples</h3>
          <ul>{ex.examples.map((e, i) => (
            <li key={i}>{e.sentence}{e.note && <span className="note"> ({e.note})</span>}</li>
          ))}</ul>
        </div>
      )}
      <div className="actions">
        {!result.correct && <button type="button" className="btn" onClick={onRetry}>Retry this one</button>}
        {onSimilar && <button type="button" className="btn" onClick={onSimilar}>Try a similar one</button>}
        <button type="button" className="btn primary" onClick={onContinue}>Continue</button>
      </div>
    </div>
  );
}

/* ---------- answer areas ---------- */

function initialAnswer(ex: Exercise): unknown {
  switch (ex.type) {
    case 'multiple_choice':
    case 'contextual_vocabulary':
      return '';
    case 'gap_fill':
    case 'word_formation':
    case 'sentence_transformation':
    case 'short_explanation':
      return '';
    case 'multi_gap_fill':
      return Object.fromEntries(ex.gaps.map((g) => [g.id, '']));
    case 'error_correction':
      return Object.fromEntries(ex.items.map((_it, i) => [`s${i}`, '']));
    case 'sentence_ordering':
      return [];
    case 'matching':
      return Object.fromEntries(ex.pairs.map((p) => [p.left, '']));
  }
}

function hasAnswer(ex: Exercise, a: unknown): boolean {
  if (ex.type === 'sentence_ordering') return Array.isArray(a) && a.length === ex.words.length;
  if (typeof a === 'string') return a.trim() !== '';
  if (typeof a === 'object' && a !== null) return Object.values(a as Record<string, string>).some((v) => v !== '');
  return false;
}

function describeAnswer(ex: Exercise, a: unknown): string {
  if (ex.type === 'sentence_ordering' && Array.isArray(a)) return (a as string[]).join(' ');
  if (typeof a === 'string') return a;
  return Object.values((a ?? {}) as Record<string, string>).filter(Boolean).join(' / ');
}

function AnswerArea({ ex, answer, setAnswer, disabled }: {
  ex: Exercise; answer: unknown; setAnswer: (a: unknown) => void; disabled: boolean;
}) {
  switch (ex.type) {
    case 'multiple_choice':
      return (
        <>
          <p className="prompt">{ex.prompt}</p>
          <Choices options={ex.options} value={answer as string} disabled={disabled}
            onPick={(v) => setAnswer(v)} name={ex.id} />
        </>
      );
    case 'contextual_vocabulary':
      return (
        <>
          <p className="prompt"><PassageWithTarget passage={ex.passage} target={ex.target} /></p>
          <Choices options={ex.options} value={answer as string} disabled={disabled}
            onPick={(v) => setAnswer(v)} name={ex.id} />
        </>
      );
    case 'gap_fill':
      return <FillInTheBlank prompt={ex.prompt} value={answer as string} disabled={disabled} onChange={(v) => setAnswer(v)} />;
    case 'word_formation':
      return (
        <>
          <FillInTheBlank prompt={ex.prompt} value={answer as string} disabled={disabled} onChange={(v) => setAnswer(v)} />
          <p className="base-word">Base word: <strong>{ex.base_word}</strong></p>
        </>
      );
    case 'multi_gap_fill':
      return <PassageGaps passage={ex.passage} values={answer as Record<string, string>} gaps={ex.gaps}
        disabled={disabled} onChange={(id, v) => setAnswer({ ...(answer as object), [id]: v })} />;
    case 'error_correction':
      return (
        <ol className="error-items">
          {ex.items.map((it, i) => (
            <li key={i}>
              <label className="error-item">
                <span className="sentence">{it.text}</span>
                <input type="text" disabled={disabled} placeholder="Write the corrected word"
                  value={(answer as Record<string, string>)[`s${i}`] ?? ''}
                  onChange={(e) => setAnswer({ ...(answer as object), [`s${i}`]: e.target.value })} />
              </label>
            </li>
          ))}
        </ol>
      );
    case 'sentence_transformation':
      return (
        <>
          <p className="prompt">{ex.prompt}</p>
          {ex.cue && <p className="cue">Start with: “{ex.cue}”</p>}
          <textarea rows={2} disabled={disabled} value={answer as string}
            onChange={(e) => setAnswer(e.target.value)} aria-label="Your rewritten sentence" />
        </>
      );
    case 'short_explanation':
      return (
        <>
          <p className="prompt">{ex.prompt}</p>
          <textarea rows={3} disabled={disabled} value={answer as string}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Explain in your own words — include the key grammar terms."
            aria-label="Your explanation" />
        </>
      );
    case 'sentence_ordering':
      return <WordChips ex={ex} seq={answer as string[]} setSeq={(s) => setAnswer(s)} disabled={disabled} />;
    case 'matching':
      return (
        <table className="matching">
          <tbody>
            {ex.pairs.map((p) => (
              <tr key={p.left}>
                <th scope="row">{p.left}</th>
                <td>
                  <select disabled={disabled} value={(answer as Record<string, string>)[p.left] ?? ''}
                    aria-label={`Match for ${p.left}`}
                    onChange={(e) => setAnswer({ ...(answer as object), [p.left]: e.target.value })}>
                    <option value="">— choose —</option>
                    {shuffledRights(ex).map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      );
  }
}

/** Stable per-exercise shuffle for ordering words / matching rights. */
function stableShuffle<T>(arr: T[], seedStr: string): T[] {
  let seed = 0;
  for (const c of seedStr) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
  const a = [...arr];
  let s = seed || 1;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function shuffledRights(ex: Exercise & { type: 'matching' }): string[] {
  return useMemo(() => stableShuffle(ex.pairs.map((p) => p.right), ex.id), [ex.id]);
}

function Choices({ options, value, onPick, disabled, name }: {
  options: string[]; value: string; onPick: (v: string) => void; disabled: boolean; name: string;
}) {
  return (
    <div className="choices" role="radiogroup" aria-label="Options">
      {options.map((o) => (
        <label key={o} className={`choice ${value === o ? 'sel' : ''}`}>
          <input type="radio" name={name} value={o} checked={value === o} disabled={disabled}
            onChange={() => onPick(o)} />
          <span>{o}</span>
        </label>
      ))}
    </div>
  );
}

function FillInTheBlank({ prompt, value, onChange, disabled }: {
  prompt: string; value: string; onChange: (v: string) => void; disabled: boolean;
}) {
  const parts = prompt.split('___');
  return (
    <p className="prompt fill">
      {parts[0]}
      <input type="text" className="inline-input" value={value} disabled={disabled}
        onChange={(e) => onChange(e.target.value)} aria-label="Fill the gap" autoComplete="off" />
      {parts.slice(1).join('___')}
    </p>
  );
}

function PassageGaps({ passage, values, gaps, onChange, disabled }: {
  passage: string; values: Record<string, string>;
  gaps: { id: string; accepted: string[]; hint?: string }[];
  onChange: (id: string, v: string) => void; disabled: boolean;
}) {
  const parts = passage.split(/\{(\w+)\}/g); // [text, id, text, id, ...]
  return (
    <p className="prompt fill">
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <input key={i} type="text" className="inline-input" title={gaps.find((g) => g.id === part)?.hint}
            value={values[part] ?? ''} disabled={disabled} aria-label={`Gap ${part}`}
            onChange={(e) => onChange(part, e.target.value)} />
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </p>
  );
}

function PassageWithTarget({ passage, target }: { passage: string; target: string }) {
  const idx = passage.indexOf(target);
  if (idx === -1) return <>{passage}</>;
  return (
    <>
      {passage.slice(0, idx)}
      <mark>{target}</mark>
      {passage.slice(idx + target.length)}
    </>
  );
}

function WordChips({ ex, seq, setSeq, disabled }: {
  ex: Exercise & { type: 'sentence_ordering' }; seq: string[]; setSeq: (s: string[]) => void; disabled: boolean;
}) {
  const shuffled = useMemo(() => stableShuffle(ex.words, ex.id), [ex.id]);
  return (
    <div>
      <ol className="seq" aria-label="Your sentence">
        {seq.map((w, i) => (
          <li key={i}>
            <button type="button" className="chip-word" disabled={disabled}
              onClick={() => setSeq(seq.filter((_x, j) => j !== i))} title="Remove">{w}</button>
          </li>
        ))}
        {seq.length === 0 && <li className="seq-empty">Tap the words in order.</li>}
      </ol>
      <div className="pool">
        {shuffled.map((w, i) => {
          const used = seqUsed(shuffled, seq, i);
          return (
            <button key={i} type="button" className="chip-word" disabled={used || disabled}
              onClick={() => setSeq([...seq, w])}>{w}</button>
          );
        })}
      </div>
    </div>
  );
}

/** Index-based usage so duplicate words (the … the) work. */
function seqUsed(pool: string[], seq: string[], idx: number): boolean {
  let countBefore = 0;
  for (let i = 0; i < idx; i++) if (pool[i] === pool[idx]) countBefore++;
  let seen = 0;
  for (const w of seq) {
    if (w === pool[idx]) {
      seen++;
      if (seen > countBefore) return true;
    }
  }
  return false;
}

export function formatLabel(t: string): string {
  return t.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}
