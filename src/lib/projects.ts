import type { ProjectEntry } from "@/site.config";

/** URL segment for a project's detail page: the `slug` field, or the title made URL-safe. */
export function projectSlug(project: Pick<ProjectEntry, "title" | "slug">): string {
  if (project.slug?.trim()) return project.slug.trim();
  return project.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function projectPath(project: Pick<ProjectEntry, "title" | "slug">): string {
  return `/projects/${projectSlug(project)}`;
}

export function findProject(projects: ProjectEntry[], slug: string) {
  const index = projects.findIndex((p) => projectSlug(p) === slug);
  return index === -1 ? null : { project: projects[index], index };
}

/** The repo URL when the project's main link isn't already the repo. */
export function githubUrl(project: ProjectEntry): string | null {
  return project.github ? `https://github.com/${project.github}` : null;
}

export function isSameUrl(a: string, b: string) {
  const clean = (u: string) => u.replace(/\/+$/, "").toLowerCase();
  return clean(a) === clean(b);
}

export type TimelineItem = {
  date: string;
  /** How the date reads on the page: "2024", "Apr 2025" or "17 Apr 2025". */
  label: string;
  title: string;
  description?: string;
  link?: string;
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function labelFor(date: string): string | null {
  const m = date.match(/^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/);
  if (!m) return null;
  if (!m[2]) return m[1];
  const month = MONTHS[Number(m[2]) - 1];
  if (!month) return null;
  return m[3] ? `${Number(m[3])} ${month} ${m[1]}` : `${month} ${m[1]}`;
}

/** The project's own milestones from the config, oldest first. */
export function buildTimeline(project: ProjectEntry): TimelineItem[] {
  return (project.timeline ?? [])
    .flatMap((m) => {
      const label = labelFor(m.date.trim());
      return label ? [{ date: m.date.trim(), label, title: m.title, description: m.description, link: m.link }] : [];
    })
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** "2023 – 2025", or "2024 – present" while the project is still going. */
export function projectPeriod(project: ProjectEntry, timeline: TimelineItem[]): string | null {
  if (project.period) return project.period;
  if (!timeline.length) return null;
  const first = timeline[0].date.slice(0, 4);
  const last = timeline[timeline.length - 1].date.slice(0, 4);
  const ongoing = ["live", "building", "active"].includes(project.status);
  if (ongoing) return `${first} – present`;
  return first === last ? first : `${first} – ${last}`;
}

export type WriteupSection = { id: string; title: string; body: string };

/**
 * Splits a write-up at its `## ` headings so each part gets its own section
 * bar on the page. Text before the first heading comes back as `intro`.
 * Headings inside fenced code blocks are left alone.
 */
export function splitWriteup(content: string): { intro: string; sections: WriteupSection[] } {
  const sections: WriteupSection[] = [];
  const intro: string[] = [];
  let current: { title: string; lines: string[] } | null = null;
  let inFence = false;

  for (const line of content.split("\n")) {
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
    const heading = !inFence && line.match(/^##\s+(.+?)\s*#*\s*$/);
    if (heading) {
      if (current) sections.push(toSection(current));
      current = { title: heading[1], lines: [] };
    } else if (current) {
      current.lines.push(line);
    } else {
      intro.push(line);
    }
  }
  if (current) sections.push(toSection(current));

  // Two headings with the same text still need distinct anchors.
  const seen = new Map<string, number>();
  for (const s of sections) {
    const n = seen.get(s.id) ?? 0;
    seen.set(s.id, n + 1);
    if (n) s.id = `${s.id}-${n + 1}`;
  }

  return { intro: intro.join("\n").trim(), sections: sections.filter((s) => s.body) };
}

function toSection({ title, lines }: { title: string; lines: string[] }): WriteupSection {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return { id: `about-${slug}`, title, body: lines.join("\n").trim() };
}
