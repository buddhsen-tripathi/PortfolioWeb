import { Fragment } from "react";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "@/components/icons/glass-icons";
import { SiDevpost, SiYoutube } from "react-icons/si";
import GithubIcon from "@/components/icons/github";
import LinkedinIcon from "@/components/icons/linkedin";
import PageHeader from "@/components/site/page-header";
import Section from "@/components/site/section";
import { buildMetadata } from "@/lib/metadata";
import { getSiteConfig } from "@/lib/r2Client";
import { hasSection } from "@/lib/sections";
import { medal, placementSummary, rank } from "@/lib/hackathons";
import type { HackathonEntry, RichTextSegment } from "@/site.config";
import { TechBadge } from "@/lib/tech-icons";
import { cn } from "@/lib/utils";

export async function generateMetadata() {
  const config = await getSiteConfig();
  return buildMetadata({
    title: config.pages.hackathons.title,
    description: config.pages.hackathons.description,
    path: "/hackathons",
    config,
  });
}

export const revalidate = 3600;

type Hackathon = HackathonEntry;
type Segment = RichTextSegment;

/* Track prizes and finalists share the last section, track prizes first. */
const groups = [
  { ranks: [1], id: "first", title: "First place" },
  { ranks: [2], id: "second", title: "Second place" },
  { ranks: [3], id: "third", title: "Third place" },
  { ranks: [1.5, 4], id: "track-wins", title: "Track wins & finalists" },
];

/* Deploy hosts: a link to one of these is the live product. */
const LIVE_HOSTS = [".vercel.app", ".workers.dev", ".pages.dev", ".netlify.app", ".github.io", ".fly.dev", ".onrender.com"];

function linkMeta(url: string) {
  const host = (() => {
    try {
      return new URL(url).hostname.replace(/^www\./, "");
    } catch {
      return "";
    }
  })();
  if (host === "github.com")
    return { label: "Code", icon: <GithubIcon aria-hidden className="size-3.5" /> };
  if (host === "devpost.com")
    return { label: "Devpost", icon: <SiDevpost aria-hidden focusable="false" className="size-3.5" /> };
  if (host === "linkedin.com")
    return { label: "Post", icon: <LinkedinIcon aria-hidden className="size-3.5" /> };
  if (host === "youtu.be" || host === "youtube.com")
    return { label: "Demo", icon: <SiYoutube aria-hidden focusable="false" className="size-3.5" /> };
  if (LIVE_HOSTS.some((suffix) => host.endsWith(suffix)))
    return { label: "Live", icon: <ArrowUpRight aria-hidden className="size-3.5" /> };
  if (host === "mlh.com")
    return { label: "MLH", icon: <ArrowUpRight aria-hidden className="size-3.5" /> };
  return { label: "Event", icon: <ArrowUpRight aria-hidden className="size-3.5" /> };
}

function Entry({ h }: { h: Hackathon }) {
  const links = Array.isArray(h.link) ? h.link : [h.link];
  const body = h.body as Segment[] | string;

  return (
    <article className="border-border border-b border-dashed px-6 py-6 last:border-b-0">
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "mt-0.5 min-w-11 shrink-0 rounded border px-1 py-0.5 text-center font-mono text-[0.6875rem] font-medium",
            medal[rank(h.placement)],
          )}
        >
          {h.placement.split(" ")[0]}
        </span>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <h3 className="text-[0.9375rem] font-semibold tracking-tight">
              {h.title}
            </h3>
            <span className="text-muted-foreground font-mono text-[0.6875rem]">
              {h.year}
            </span>
          </div>
          <p className="text-muted-foreground text-[0.8125rem]">
            {h.event}
            {h.college && (
              <span className="text-muted-foreground/70"> · {h.college}</span>
            )}
          </p>
        </div>
      </div>

      <p className="text-muted-foreground mt-4 text-[0.875rem] leading-relaxed sm:pl-14">
        {Array.isArray(body)
          ? body.map((seg, i) =>
              seg.bold ? (
                <span key={i} className="text-foreground font-medium">
                  {seg.text}
                </span>
              ) : (
                <span key={i}>{seg.text}</span>
              ),
            )
          : body}
      </p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 sm:pl-19">
        <div className="flex min-w-0 flex-wrap gap-1">
          {h.techstacks.map((tech) => (
            <TechBadge key={tech} name={tech} />
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          {links.map((href) => {
            const { label, icon } = linkMeta(href);
            return (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="border-border text-muted-foreground hover:bg-muted/50 hover:text-foreground flex h-7 items-center gap-1.5 rounded-md border px-2 text-xs transition-colors"
              >
                {icon}
                {label}
              </a>
            );
          })}
        </div>
      </div>
    </article>
  );
}

export default async function HackathonsPage() {
  const config = await getSiteConfig();
  if (!hasSection(config, "/hackathons")) notFound();
  const hackathons = config.hackathons;
  const summary = placementSummary(hackathons.map((h) => h.placement));

  return (
    <>
      <PageHeader
        title={config.pages.hackathons.title}
        description={config.pages.hackathons.intro}
        meta={
          <>
            {summary.map((part, i) => (
              <Fragment key={part}>
                {i > 0 && <span aria-hidden>·</span>}
                <span>{part}</span>
              </Fragment>
            ))}
          </>
        }
      />
      {groups.map(({ ranks, id, title }) => {
        const items = hackathons
          .filter((h) => ranks.includes(rank(h.placement)))
          .sort((a, b) => rank(a.placement) - rank(b.placement));
        if (!items.length) return null;
        return (
          <Section
            key={id}
            id={id}
            title={title}
            meta={`${items.length}`}
          >
            {items.map((h) => (
              <Entry key={h.title} h={h} />
            ))}
          </Section>
        );
      })}
    </>
  );
}
