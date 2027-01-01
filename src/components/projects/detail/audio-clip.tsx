"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "@/components/icons/glass-icons";

function clock(s: number) {
  if (!Number.isFinite(s)) return "0:00";
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
}

/* A one-line audio player that matches the site, for short clips in a write-up. */
export default function AudioClip({ src, label }: { src: string; label: string }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const a = ref.current;
    if (!a) return;
    const sync = () => {
      setTime(a.currentTime);
      setDuration(a.duration);
    };
    const stop = () => setPlaying(false);
    const start = () => setPlaying(true);
    const events: [string, () => void][] = [
      ["timeupdate", sync],
      ["loadedmetadata", sync],
      ["ended", stop],
      ["pause", stop],
      ["play", start],
    ];
    for (const [name, fn] of events) a.addEventListener(name, fn);
    return () => {
      for (const [name, fn] of events) a.removeEventListener(name, fn);
    };
  }, []);

  const toggle = () => {
    const a = ref.current;
    if (!a) return;
    if (a.paused) void a.play();
    else a.pause();
  };

  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const a = ref.current;
    if (!a || !a.duration) return;
    const r = e.currentTarget.getBoundingClientRect();
    a.currentTime = ((e.clientX - r.left) / r.width) * a.duration;
  };

  const pct = duration ? (time / duration) * 100 : 0;

  return (
    <div className="flex items-center gap-3 rounded-md border border-border bg-muted/20 px-3 py-2.5">
      <audio ref={ref} src={src} preload="metadata" />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? `Pause ${label}` : `Play ${label}`}
        className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-foreground/40 hover:bg-muted/40"
      >
        {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5 translate-x-px" />}
      </button>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[0.8125rem] text-foreground/90">{label}</p>
        <div
          role="slider"
          aria-label="Seek"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration) || 0}
          aria-valuenow={Math.round(time)}
          tabIndex={-1}
          onClick={seek}
          className="mt-1.5 h-1 cursor-pointer rounded-full bg-border"
        >
          <div className="h-full rounded-full bg-brand transition-[width]" style={{ width: `${pct}%` }} />
        </div>
      </div>
      <span className="shrink-0 font-mono text-[0.6875rem] tabular-nums text-muted-foreground">
        {clock(time)} / {clock(duration)}
      </span>
    </div>
  );
}
