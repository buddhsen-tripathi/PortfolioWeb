import type { ReactNode } from "react";

/*
 * The same thing at several points in time, e.g. a model's output before,
 * during and after training:
 *
 *   <Stages prompt="Once upon a time…">
 *     <Stage label="Before training" note="0 tokens" mono>…</Stage>
 *     <Stage label="Finished" note="25M tokens">…</Stage>
 *   </Stages>
 */

export function Stages({ prompt, children }: { prompt?: string; children: ReactNode }) {
  return (
    <div className="my-8 overflow-hidden rounded-md border border-border">
      {prompt && (
        <div className="border-b border-dashed border-border bg-muted/30 px-4 py-3">
          <p className="font-mono text-[11px] uppercase tracking-wide text-muted-foreground">Prompt</p>
          <p className="mt-1 text-[14px] text-foreground">{prompt}</p>
        </div>
      )}
      <ol className="divide-y divide-dashed divide-border">{children}</ol>
    </div>
  );
}

export function Stage({
  label,
  note,
  mono,
  children,
}: {
  label: string;
  note?: string;
  /** Set for output that isn't prose yet, so it reads as raw text. */
  mono?: boolean;
  children: ReactNode;
}) {
  return (
    <li className="grid gap-2 px-4 py-4 sm:grid-cols-[9rem_1fr] sm:gap-5">
      <div>
        <p className="text-[13px] font-medium text-foreground">{label}</p>
        {note && <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">{note}</p>}
      </div>
      <div
        className={`text-foreground/85 [&_p+p]:mt-2 [&_p]:!m-0 [&_p]:!leading-relaxed ${
          mono
            ? "font-mono text-muted-foreground [overflow-wrap:anywhere] [&_p]:!text-[12px]"
            : "[&_p]:!text-[14px]"
        }`}
      >
        {children}
      </div>
    </li>
  );
}
