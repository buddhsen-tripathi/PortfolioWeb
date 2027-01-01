import type { ReactNode } from "react";
import { ArrowUpRight } from "@/components/icons/glass-icons";
import XTwitterIcon from "@/components/icons/x-twitter";
import AudioClip from "./audio-clip";
import { Stage, Stages } from "./stages";

/*
 * Blocks a project write-up can use in its MDX, so a page can show the
 * product and the proof instead of only describing them:
 *
 *   <Figure src="/projects/x/home.jpg" alt="…" caption="…" />
 *   <Listen src="/projects/x/tune.mp3" label="…" image="/projects/x/score.jpg" alt="…" caption="…" />
 *   <Posts>
 *     <Post name="…" handle="…" followers="63k" date="Mar 2025" url="…" stats="25k views · 288 bookmarks">quote</Post>
 *   </Posts>
 */

export function Figure({ src, alt, caption }: { src: string; alt: string; caption?: ReactNode }) {
  return (
    <figure className="my-8">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} loading="lazy" className="w-full rounded-md border border-border bg-muted" />
      {caption && (
        <figcaption className="mt-2.5 text-[0.8125rem] leading-relaxed text-muted-foreground">{caption}</figcaption>
      )}
    </figure>
  );
}

/* Something to hear, optionally with a picture of it (sheet music, a waveform) above the player. */
export function Listen({
  src,
  label,
  image,
  alt,
  caption,
}: {
  src: string;
  label: string;
  image?: string;
  alt?: string;
  caption?: ReactNode;
}) {
  return (
    <figure className="my-8">
      {image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt={alt ?? ""} loading="lazy" className="mb-2 w-full rounded-md border border-border bg-white" />
      )}
      <AudioClip src={src} label={label} />
      {caption && (
        <figcaption className="mt-2.5 text-[0.8125rem] leading-relaxed text-muted-foreground">{caption}</figcaption>
      )}
    </figure>
  );
}

export function Posts({ children }: { children: ReactNode }) {
  return <div className="my-8 grid gap-3 sm:grid-cols-2">{children}</div>;
}

export function Post({
  name,
  handle,
  followers,
  date,
  url,
  stats,
  children,
}: {
  name: string;
  handle: string;
  followers?: string;
  date?: string;
  url: string;
  stats?: string;
  children: ReactNode;
}) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col gap-3 rounded-md border border-border bg-muted/20 p-4 transition-colors hover:border-foreground/30 hover:bg-muted/40"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[0.875rem] font-medium text-foreground">{name}</p>
          <p className="truncate font-mono text-[0.6875rem] text-muted-foreground">
            @{handle}
            {followers && <> · {followers} followers</>}
          </p>
        </div>
        <XTwitterIcon className="mt-0.5 size-3.5 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" />
      </div>
      <div className="text-[0.875rem] leading-relaxed text-foreground/85 [&>p]:m-0">{children}</div>
      <div className="mt-auto flex items-center justify-between gap-2 font-mono text-[0.6875rem] text-muted-foreground">
        <span>{[stats, date].filter(Boolean).join(" · ")}</span>
        <ArrowUpRight className="size-3 transition-colors group-hover:text-brand" />
      </div>
    </a>
  );
}

export const storyComponents = { Figure, Listen, Posts, Post, Stages, Stage };
