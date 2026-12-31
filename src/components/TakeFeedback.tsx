import React, { useEffect, useRef, useState } from 'react';
import { Check, Lightbulb } from 'lucide-react';
import { Lang } from '../types';
import { SpeakingTake, TakeRatings } from '../utils/recordingStore';
import { FOCUS_OPTIONS, LISTEN_FOR, pickCoachTip, RATING_KEYS, RATING_LABELS, RatingKey } from '../data/speakingCoach';

const COPY: Record<
  Lang,
  { title: string; hint: string; listen: string; note: string; placeholder: string; next: string; saved: string; tipTitle: string; rateFirst: string }
> = {
  ar: {
    title: 'قيّم نفسك بصدق',
    hint: 'اسمع التسجيل مرة واحدة ثم أعطِ كل نقطة من 5.',
    listen: 'اسأل نفسك وأنت تسمع',
    note: 'ملاحظاتك',
    placeholder: 'ما الذي أعجبك؟ ما الذي ستغيّره؟',
    next: 'هدفي للمرة القادمة',
    saved: 'تم الحفظ',
    tipTitle: 'نصيحة لك',
    rateFirst: 'قيّم نقطة واحدة على الأقل لتظهر لك نصيحة مناسبة.',
  },
  en: {
    title: 'Rate yourself honestly',
    hint: 'Listen once, then score each point out of 5.',
    listen: 'Ask yourself while you listen',
    note: 'Your notes',
    placeholder: 'What worked? What will you change?',
    next: 'My goal for next time',
    saved: 'Saved',
    tipTitle: 'A tip for you',
    rateFirst: 'Rate at least one point to get a matching tip.',
  },
  fr: {
    title: 'Évaluez-vous honnêtement',
    hint: 'Écoutez une fois, puis notez chaque point sur 5.',
    listen: 'Demandez-vous en écoutant',
    note: 'Vos notes',
    placeholder: 'Qu’est-ce qui a marché ? Que changerez-vous ?',
    next: 'Mon objectif pour la prochaine fois',
    saved: 'Enregistré',
    tipTitle: 'Un conseil pour vous',
    rateFirst: 'Notez au moins un point pour recevoir un conseil adapté.',
  },
};

interface TakeFeedbackProps {
  take: SpeakingTake;
  lang: Lang;
  onSave: (patch: Partial<Pick<SpeakingTake, 'note' | 'ratings' | 'focus'>>) => void;
}

export const TakeFeedback: React.FC<TakeFeedbackProps> = ({ take, lang, onSave }) => {
  const copy = COPY[lang];
  const isVideo = take.kind === 'video';
  const keys = RATING_KEYS.filter((k) => k !== 'presence' || isVideo);
  const [ratings, setRatings] = useState<TakeRatings>(take.ratings ?? {});
  const [note, setNote] = useState(take.note ?? '');
  const [focus, setFocus] = useState<string[]>(take.focus ?? []);
  const [savedFlash, setSavedFlash] = useState(false);
  const flashRef = useRef<number | null>(null);

  useEffect(() => {
    setRatings(take.ratings ?? {});
    setNote(take.note ?? '');
    setFocus(take.focus ?? []);
  }, [take.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(
    () => () => {
      if (flashRef.current) window.clearTimeout(flashRef.current);
    },
    []
  );

  const flash = () => {
    setSavedFlash(true);
    if (flashRef.current) window.clearTimeout(flashRef.current);
    flashRef.current = window.setTimeout(() => setSavedFlash(false), 1500);
  };

  const rate = (k: RatingKey, v: number) => {
    const next = { ...ratings, [k]: ratings[k] === v ? undefined : v };
    setRatings(next);
    onSave({ ratings: next });
    flash();
  };

  const toggleFocus = (id: string) => {
    const next = focus.includes(id) ? focus.filter((f) => f !== id) : [...focus, id].slice(-3);
    setFocus(next);
    onSave({ focus: next });
    flash();
  };

  const tip = pickCoachTip(ratings, lang, take.createdAt);
  const focusOptions = FOCUS_OPTIONS[lang].filter((o) => o.id !== 'eyes' || isVideo);

  return (
    <div className="space-y-4 rounded-2xl border border-[var(--line-hairline)] p-4" data-testid="take-feedback">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-[var(--ink-primary)]">{copy.title}</h3>
          <p className="text-xs text-[var(--ink-muted)]">{copy.hint}</p>
        </div>
        {savedFlash && (
          <span className="flex items-center gap-1 text-[11px] font-semibold text-[var(--accent)]">
            <Check className="h-3 w-3" />
            {copy.saved}
          </span>
        )}
      </div>

      <details className="rounded-xl bg-[var(--bg-canvas)] px-3 py-2">
        <summary className="cursor-pointer text-xs font-semibold text-[var(--ink-secondary)]">{copy.listen}</summary>
        <ul className="mt-2 list-disc space-y-1 ps-5 text-xs leading-relaxed text-[var(--ink-secondary)]">
          {LISTEN_FOR[lang].map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ul>
      </details>

      <div className="space-y-2.5">
        {keys.map((k) => (
          <div key={k} className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--ink-primary)]">{RATING_LABELS[lang][k]}</span>
            <div className="flex gap-1" dir="ltr">
              {[1, 2, 3, 4, 5].map((v) => (
                <button
                  key={v}
                  type="button"
                  data-testid={`rate-${k}-${v}`}
                  onClick={() => rate(k, v)}
                  aria-pressed={ratings[k] === v}
                  aria-label={`${RATING_LABELS[lang][k]} ${v}`}
                  className={`h-8 w-8 rounded-lg border font-mono text-xs font-bold transition ${
                    ratings[k] === v
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                      : typeof ratings[k] === 'number' && v < (ratings[k] as number)
                        ? 'border-[var(--accent)]/50 bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--line-hairline)] text-[var(--ink-muted)] hover:border-[var(--accent)]'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {tip ? (
        <div className="flex items-start gap-2.5 rounded-2xl bg-[var(--accent-soft)] px-3.5 py-3" data-testid="coach-tip">
          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
          <div className="space-y-0.5">
            <p className="text-[11px] font-bold text-[var(--accent)]">
              {copy.tipTitle} · {RATING_LABELS[lang][tip.key]}
            </p>
            <p className="text-xs leading-relaxed text-[var(--ink-primary)]">{tip.tip}</p>
          </div>
        </div>
      ) : (
        <p className="text-center text-[11px] text-[var(--ink-muted)]">{copy.rateFirst}</p>
      )}

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-[var(--ink-primary)]" htmlFor={`note-${take.id}`}>
          {copy.note}
        </label>
        <textarea
          id={`note-${take.id}`}
          data-testid="take-note"
          value={note}
          onChange={(e) => setNote(e.target.value.slice(0, 1000))}
          onBlur={() => {
            if (note !== (take.note ?? '')) {
              onSave({ note });
              flash();
            }
          }}
          rows={3}
          placeholder={copy.placeholder}
          className="w-full resize-none rounded-xl border border-[var(--line-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
        />
      </div>

      <div className="space-y-1.5">
        <p className="text-xs font-semibold text-[var(--ink-primary)]">{copy.next}</p>
        <div className="flex flex-wrap gap-1.5">
          {focusOptions.map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => toggleFocus(o.id)}
              aria-pressed={focus.includes(o.id)}
              className={`min-h-[32px] rounded-full border px-3 text-xs font-semibold transition ${
                focus.includes(o.id)
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--line-hairline)] text-[var(--ink-secondary)] hover:border-[var(--accent)]'
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
