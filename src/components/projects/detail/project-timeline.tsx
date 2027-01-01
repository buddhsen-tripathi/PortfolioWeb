import { ArrowUpRight } from "@/components/icons/glass-icons";
import type { TimelineItem } from "@/lib/projects";

/* Your milestones, oldest first, on a dashed rail. */
export default function ProjectTimeline({ items }: { items: TimelineItem[] }) {
  return (
    <ol className="relative">
      {items.map((item, i) => (
        <li key={`${item.date}-${item.title}`} className="relative grid grid-cols-[6.5rem_1fr] gap-4 pb-6 last:pb-0 sm:grid-cols-[8rem_1fr]">
          <p className="pt-px text-right font-mono text-[0.6875rem] leading-5 text-muted-foreground">{item.label}</p>
          <div className="relative border-l border-dashed border-border pl-5">
            <span aria-hidden className="absolute -left-[4.5px] top-[0.375rem] size-2 rounded-full border border-brand/60 bg-surface" />
            {i === items.length - 1 && <span aria-hidden className="absolute -left-px top-4 bottom-0 w-px bg-surface" />}
            <p className="text-[0.875rem] font-medium leading-5">
              {item.link ? (
                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1 transition-colors hover:text-brand"
                >
                  {item.title}
                  <ArrowUpRight className="size-3 text-muted-foreground transition-colors group-hover:text-brand" />
                </a>
              ) : (
                item.title
              )}
            </p>
            {item.description && (
              <p className="mt-1 text-[0.8125rem] leading-relaxed text-muted-foreground">{item.description}</p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
