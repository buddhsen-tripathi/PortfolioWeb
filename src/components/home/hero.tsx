"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import Image from "next/image";
import { GraduationCap, MapPin } from "lucide-react";
import SeikoWatchModal from "@/components/watch-modal";
import type { SiteConfig } from "@/site.config";

/*
 * The intro's entrance: a CSS animation (`animate-rise` in globals.css), so the
 * text is in the server HTML and visible without waiting for JavaScript, and it
 * stays still for people who prefer reduced motion.
 */
const rise = (delay: number) => ({ style: { animationDelay: `${delay}s` } });

function LocalTime({ timeZone }: { timeZone: string }) {
  const [now, setNow] = useState<string | null>(null);
  const formatter = useMemo(
    () =>
      new Intl.DateTimeFormat("en-US", {
        timeZone,
        hour: "numeric",
        minute: "2-digit",
        timeZoneName: "short",
      }),
    [timeZone]
  );

  useEffect(() => {
    const tick = () => setNow(formatter.format(new Date()));
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, [formatter]);

  return (
    <>
      <span aria-hidden className="text-border">
        ·
      </span>
      {/* The time is only known in the browser; hold its place so the row doesn't shift when it appears. */}
      {!now ? (
        <span aria-hidden className="invisible tabular-nums">
          12:00 PM EST
        </span>
      ) : (
        <SeikoWatchModal>
          <button
            type="button"
            aria-label={`${now}, open the analog watch`}
            className="hover:text-foreground cursor-pointer tabular-nums transition-colors"
          >
            {now}
          </button>
        </SeikoWatchModal>
      )}
    </>
  );
}

function Wave() {
  const [run, setRun] = useState(0);
  return (
    <span
      key={run}
      aria-hidden
      onMouseEnter={() => setRun((n) => n + 1)}
      className="animate-wave inline-block origin-[70%_70%] cursor-default"
    >
      👋
    </span>
  );
}

export default function Hero({
  identity,
  home,
  art,
}: {
  identity: SiteConfig["identity"];
  home: SiteConfig["home"];
  /** Faint day/night illustration behind the intro. */
  art: SiteConfig["assets"]["introArt"];
}) {
  return (
    <section id="intro" className="relative isolate scroll-mt-12 px-6 pt-12 pb-2 sm:pt-16">
      {art && (
        // CSS backgrounds, not <img>: the browser finds them as soon as styles apply (a lazy
        // image waits for layout, and this is often the largest thing in view), and with the
        // `dark:` override only the current theme's file is fetched.
        <div
          aria-hidden
          style={
            {
              "--intro-art-light": `url(${JSON.stringify(art.light)})`,
              "--intro-art-dark": `url(${JSON.stringify(art.dark)})`,
            } as CSSProperties
          }
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-56 bg-(image:--intro-art-light) bg-cover bg-[position:75%_0%] bg-no-repeat opacity-40 [mask-image:linear-gradient(to_bottom,black_30%,transparent_85%)] sm:h-80 sm:bg-top dark:bg-(image:--intro-art-dark) dark:opacity-60"
        />
      )}
      {/* Photo comes first so it sits above the text on phones; row-reverse puts it on the right from sm up. */}
      <div className="flex flex-col gap-6 sm:flex-row-reverse sm:items-start sm:justify-between sm:gap-10">
        <div
          {...rise(0)}
          className="animate-rise relative size-20 shrink-0 sm:mt-1 sm:size-28"
        >
          <Image
            src={identity.photo.light}
            alt={identity.name}
            fill
            fetchPriority="high"
            sizes="112px"
            className="ring-border rounded-2xl object-cover ring-1 dark:hidden"
          />
          <Image
            src={identity.photo.dark}
            alt={identity.name}
            fill
            fetchPriority="high"
            sizes="112px"
            className="ring-border hidden rounded-2xl object-cover ring-1 dark:block"
          />
        </div>

        <div className="min-w-0">
          <h1
            {...rise(0.06)}
            className="animate-rise text-foreground text-[15px] font-medium"
          >
            {home.greeting} <Wave />
          </h1>

          <p
            {...rise(0.12)}
            className="animate-rise mt-3 max-w-xl text-2xl leading-tight font-semibold tracking-tight text-balance sm:text-[28px]"
          >
            {home.headline}
          </p>

          <p
            {...rise(0.18)}
            className="animate-rise text-muted-foreground mt-4 max-w-xl text-[15px] leading-relaxed text-balance"
          >
            {home.summary}
          </p>

          <div
            {...rise(0.24)}
            className="animate-rise text-muted-foreground mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[15px]"
          >
            <span className="flex items-center gap-1.5">
              <MapPin className="size-3.5" />
              {identity.location.label}
              <LocalTime timeZone={identity.location.timeZone} />
            </span>
            <span className="flex items-center gap-1.5">
              <GraduationCap className="size-3.5" />
              {identity.tagline}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
