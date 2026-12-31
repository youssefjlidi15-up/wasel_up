import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

// Only one recording plays at a time
let current: HTMLMediaElement | null = null;

const fmt = (sec: number) => {
  const s = Math.max(0, Math.ceil(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

interface MediaPlayerProps {
  blob: Blob;
  kind: 'audio' | 'video';
  durationSec: number;
  labels: { play: string; pause: string; error: string };
  compact?: boolean;
}

export const MediaPlayer: React.FC<MediaPlayerProps> = ({ blob, kind, durationSec, labels, compact }) => {
  const [url, setUrl] = useState('');
  const [playing, setPlaying] = useState(false);
  const [pos, setPos] = useState(0);
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLMediaElement | null>(null);

  useEffect(() => {
    const u = URL.createObjectURL(blob);
    setUrl(u);
    setPlaying(false);
    setPos(0);
    setFailed(false);
    return () => {
      if (current && current.src === u) current = null;
      URL.revokeObjectURL(u);
    };
  }, [blob]);

  const toggle = async () => {
    const m = ref.current;
    if (!m) return;
    if (playing) {
      m.pause();
      return;
    }
    if (current && current !== m) current.pause();
    current = m;
    try {
      await m.play();
    } catch {
      setFailed(true);
    }
  };

  const common = {
    src: url || undefined,
    preload: 'auto' as const,
    onPlay: () => setPlaying(true),
    onPause: () => setPlaying(false),
    onEnded: () => {
      setPlaying(false);
      setPos(0);
    },
    onTimeUpdate: (e: React.SyntheticEvent<HTMLMediaElement>) => setPos(e.currentTarget.currentTime),
    onError: () => setFailed(true),
  };

  const pct = Math.min(100, (pos / Math.max(1, durationSec)) * 100);

  return (
    <div className="space-y-2">
      {kind === 'video' && (
        <video
          ref={(el) => {
            ref.current = el;
          }}
          {...common}
          playsInline
          onClick={() => void toggle()}
          data-testid="take-video"
          className={`w-full rounded-2xl bg-black object-contain ${compact ? 'max-h-48' : 'max-h-72'}`}
        />
      )}
      <div
        className={`flex items-center gap-3 rounded-2xl border border-[var(--line-hairline)] bg-[var(--bg-canvas)] ${
          compact ? 'px-2.5 py-2' : 'px-3.5 py-3'
        }`}
      >
        {kind === 'audio' && (
          <audio
            ref={(el) => {
              ref.current = el;
            }}
            {...common}
          />
        )}
        <button
          type="button"
          onClick={() => void toggle()}
          aria-label={playing ? labels.pause : labels.play}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-ink)] transition active:scale-95"
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-[1px] rtl:-translate-x-[1px]" />}
        </button>
        <div className="min-w-0 flex-1">
          <div className="h-1.5 overflow-hidden rounded-full bg-[var(--bg-subtle)]" dir="ltr">
            <div className="h-full rounded-full bg-[var(--accent)]" style={{ width: `${pct}%` }} />
          </div>
          {failed && <p className="mt-1 text-[11px] text-[var(--ink-muted)]">{labels.error}</p>}
        </div>
        <span className="shrink-0 font-mono text-xs tabular-nums text-[var(--ink-muted)]">
          {fmt(playing || pos > 0 ? pos : durationSec)}
        </span>
      </div>
    </div>
  );
};
