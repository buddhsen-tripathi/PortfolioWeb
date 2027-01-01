import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Star } from "@/components/icons/glass-icons";
import type { ProjectEntry } from "@/site.config";
import GithubIcon from "@/components/icons/github";
import { TechBadge } from "@/lib/tech-icons";
import { cn } from "@/lib/utils";
import { projectPath } from "@/lib/projects";
import { statusFor } from "@/components/projects/status-badge";

export type Project = ProjectEntry;

/* `wide` spans both columns, image beside the text, so an odd last card leaves no gap. */
export function ProjectCard({
  project,
  stars,
  wide = false,
  eager = false,
}: {
  project: Project;
  stars: number | null;
  wide?: boolean;
  /** Fetch the screenshot early; set it on the first card, which is often the largest thing on screen. */
  eager?: boolean;
}) {
  const s = statusFor(project.status);
  const [kind, focus] = project.category.split(" · ");
  const githubRepo = "github" in project && project.github ? project.github : null;
  const githubUrl = githubRepo ? `https://github.com/${githubRepo}` : null;
  const hasSeparateGithub =
    Boolean(githubUrl) &&
    project.link.replace(/\/+$/, "").toLowerCase() !== githubUrl!.toLowerCase();

  return (
    <article
      className={cn(
        "border-border group relative flex flex-col gap-4 border-b border-dashed p-6",
        wide
          ? "sm:col-span-2 sm:flex-row sm:items-center sm:gap-6"
          : "sm:odd:border-r",
      )}
    >
      {/* The card opens the project's page; the icon links beside the title go straight out. */}
      <Link
        href={projectPath(project)}
        aria-label={`${project.title} details`}
        className="focus-visible:bg-muted/30 absolute inset-0 z-0 outline-none"
      />
      <span className="hatch pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      <div
        className={cn(
          "beam-border pointer-events-none relative rounded-md",
          wide && "sm:w-1/2 sm:shrink-0",
        )}
      >
        <div className="border-border bg-muted relative aspect-[16/10] overflow-hidden rounded-md border">
          {project.preview && (
            <Image
              src={project.preview}
              alt={`${project.title} screenshot`}
              fill
              sizes="(max-width: 640px) 100vw, 360px"
              fetchPriority={eager ? "high" : undefined}
              className={cn(
                "object-cover object-top",
                project.previewDark && "dark:hidden",
              )}
            />
          )}
          {project.previewDark && (
            <Image
              src={project.previewDark}
              alt={`${project.title} screenshot`}
              fill
              sizes="(max-width: 640px) 100vw, 360px"
              fetchPriority={eager ? "high" : undefined}
              className="hidden object-cover object-top dark:block"
            />
          )}
        </div>
      </div>

      <div className="pointer-events-none relative flex min-w-0 flex-col gap-1.5">
        <div className="flex items-center gap-2">
          <h3 className="text-[0.9375rem] font-semibold tracking-tight">
            {project.title}
          </h3>
          <span
            className={cn(
              "rounded border px-1.5 py-px font-mono text-[0.625rem] uppercase tracking-wide",
              s.className,
            )}
          >
            {s.label}
          </span>
          {hasSeparateGithub && githubUrl ? (
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={stars !== null && stars > 0 ? `${stars} stars, ${project.title} on GitHub` : `Repo, ${project.title} on GitHub`}
              className="border-border bg-background/80 text-muted-foreground hover:border-foreground/40 hover:text-foreground pointer-events-auto relative z-10 inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[0.6875rem] transition-colors"
            >
              <GithubIcon className="size-3" />
              {stars !== null && stars > 0 ? (
                <>
                  <Star className="size-2.5" />
                  <span>{stars}</span>
                </>
              ) : (
                <span>Repo</span>
              )}
            </a>
          ) : (
            stars !== null &&
            stars > 0 && (
              <span className="text-muted-foreground flex items-center gap-1 font-mono text-[0.6875rem]">
                <Star className="size-3" />
                {stars}
              </span>
            )
          )}
          <a
            href={project.link}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${project.title} in a new tab`}
            title={project.link.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
            className="text-muted-foreground/60 hover:border-border hover:text-brand pointer-events-auto relative z-10 -mr-1 ml-auto rounded border border-transparent p-1 transition-colors"
          >
            <ArrowUpRight className="size-3.5" />
          </a>
        </div>
        <p className="text-muted-foreground font-mono text-[0.6875rem]">
          {kind}
          {focus && (
            <span className="text-muted-foreground/60"> · {focus}</span>
          )}
        </p>
        <p
          className={cn(
            "text-muted-foreground text-[0.8125rem] leading-relaxed",
            wide ? "line-clamp-3" : "line-clamp-2",
          )}
        >
          {project.description}
        </p>
        <div className="mt-2 flex flex-wrap gap-1">
          {project.techstacks.map((tech) => (
            <TechBadge key={tech} name={tech} />
          ))}
        </div>
      </div>
    </article>
  );
}
