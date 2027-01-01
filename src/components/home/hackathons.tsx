import { ArrowUpRight } from "@/components/icons/glass-icons";
import { getSiteConfig } from "@/lib/r2Client";
import { cn } from "@/lib/utils";
import Section from "@/components/site/section";
import { medal, placementSummary, rank } from "@/lib/hackathons";

const SHOWN = 3;

const firstLink = (link: string | string[]) => (Array.isArray(link) ? link[0] : link);

export default async function Hackathons() {
  const config = await getSiteConfig();
  const hackathons = config.hackathons;
  if (!hackathons.length) return null;
  /* First places lead, track prizes follow them, then by placement; config order (newest first) breaks ties. */
  const ordered = [...hackathons].sort((a, b) => rank(a.placement) - rank(b.placement));

  return (
    <Section
      id="hackathons"
      title={config.home.sections.hackathons.title}
      meta={placementSummary(hackathons.map((h) => h.placement)).join(" · ")}
      more={
        hackathons.length > SHOWN
          ? { href: "/hackathons", label: `See all ${hackathons.length} hackathons` }
          : undefined
      }
    >
      <ul className="py-2">
        {ordered.slice(0, SHOWN).map((h) => (
          <li key={h.title}>
            <a
              href={firstLink(h.link)}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative flex items-center gap-3 px-6 py-3 outline-none focus-visible:bg-muted/30"
            >
              <span className="hatch pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              <span
                className={cn(
                  "relative min-w-11 shrink-0 rounded border px-1 py-0.5 text-center font-mono text-[0.6875rem] font-medium",
                  medal[h.placement]
                )}
              >
                {h.placement.split(" ")[0]}
              </span>
              <span className="relative flex min-w-0 flex-col">
                <span className="text-sm font-medium leading-tight">{h.title}</span>
                <span className="truncate text-[0.8125rem] text-muted-foreground">{h.event}</span>
              </span>
              <span className="relative ml-auto flex shrink-0 items-center gap-3">
                <span className="font-mono text-[0.6875rem] text-muted-foreground">{h.year}</span>
                <ArrowUpRight className="size-3.5 text-muted-foreground/50 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand" />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}
