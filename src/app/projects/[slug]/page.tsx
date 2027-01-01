import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import remarkFrontmatter from "remark-frontmatter";
import { ArrowLeft, ArrowRight, ArrowUpRight, Star } from "@/components/icons/glass-icons";
import GithubIcon from "@/components/icons/github";
import { createMdxComponents } from "@/components/blog/mdx-components";
import PageHeader from "@/components/site/page-header";
import Section from "@/components/site/section";
import SectionIndex from "@/components/site/section-index";
import { StatusBadge } from "@/components/projects/status-badge";
import ProjectHero from "@/components/projects/detail/project-hero";
import ProjectTimeline from "@/components/projects/detail/project-timeline";
import { storyComponents } from "@/components/projects/detail/story-blocks";
import { TechBadge } from "@/lib/tech-icons";
import { fetchRepoSummary } from "@/lib/github";
import { getBreadcrumbSchema, getProjectSchema } from "@/lib/jsonLd";
import { buildMetadata } from "@/lib/metadata";
import {
  buildTimeline,
  findProject,
  githubUrl,
  isSameUrl,
  projectPath,
  projectPeriod,
  projectSlug,
  splitWriteup,
} from "@/lib/projects";
import { getProjectWriteup, getSiteConfig } from "@/lib/r2Client";
import type { ProjectEntry } from "@/site.config";

export const revalidate = 3600;

/* Below this, a star count says more about a quiet repo than about the work, so it stays off the page. */
const STAR_SIGNAL = 20;

export async function generateStaticParams() {
  const config = await getSiteConfig();
  return config.projects.map((p) => ({ slug: projectSlug(p) }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const config = await getSiteConfig();
  const found = findProject(config.projects, slug);
  if (!found) return {};
  const { project } = found;
  return buildMetadata({
    title: project.title,
    seoTitle: project.seoTitle,
    description: project.description,
    path: projectPath(project),
    image: project.preview,
    config,
  });
}

/* Where the main link points, so its button can show the host. */
function primaryLink(project: ProjectEntry) {
  let host = project.link;
  try {
    host = new URL(project.link).hostname.replace(/^www\./, "");
  } catch {}
  // A GitHub Pages host is just the username, which reads worse than a plain label.
  if (host.endsWith(".github.io")) host = "Live site";
  return { host, isGithub: host === "github.com" };
}

/* Small outlined link for the title row; the primary one reads a shade brighter. */
function HeaderLink({ href, primary, children }: { href: string; primary?: boolean; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`group inline-flex h-7 items-center gap-1.5 rounded-md border px-2.5 font-mono text-[0.75rem] transition-colors ${
        primary
          ? "border-border text-foreground hover:border-foreground/40 hover:bg-muted/40"
          : "border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground"
      }`}
    >
      {children}
      <ArrowUpRight className="size-3 text-muted-foreground transition-colors group-hover:text-brand" />
    </a>
  );
}

function Dot() {
  return <span aria-hidden>·</span>;
}

export default async function ProjectPage({ params }) {
  const { slug } = await params;
  const config = await getSiteConfig();
  const found = findProject(config.projects, slug);
  if (!found) notFound();
  const { project, index } = found;

  const [repo, writeup] = await Promise.all([
    project.github ? fetchRepoSummary(project.github) : null,
    getProjectWriteup(projectSlug(project)),
  ]);

  const [kind, focus] = project.category.split(" · ");
  const primary = primaryLink(project);
  const repoUrl = repo?.url ?? githubUrl(project);
  const showRepoButton = repoUrl && !isSameUrl(project.link, repoUrl);
  const timeline = buildTimeline(project);
  const period = projectPeriod(project, timeline);
  const impact = project.impact ?? [];
  const story = writeup ? splitWriteup(writeup.content) : { intro: "", sections: [] };
  const mdx = (source: string) => (
    <MDXRemote
      source={source}
      options={{ mdxOptions: { remarkPlugins: [remarkGfm, remarkFrontmatter] } }}
      components={{ ...createMdxComponents(config.assetsUrl), ...storyComponents }}
    />
  );

  const sections = [
    ...(timeline.length ? [{ id: "timeline", label: "Timeline" }] : []),
    ...story.sections.map((s) => ({ id: s.id, label: s.title })),
  ];

  const prev = config.projects[index - 1];
  const next = config.projects[index + 1];

  const projectJsonLd = getProjectSchema(
    {
      title: project.title,
      description: project.description,
      path: projectPath(project),
      link: project.link,
      image: project.preview,
      repoUrl: repoUrl ?? undefined,
      languages: repo?.language ? [repo.language] : undefined,
      license: repo?.license,
      dateCreated: timeline[0]?.date,
      keywords: project.techstacks,
    },
    config
  );
  const breadcrumbJsonLd = getBreadcrumbSchema([
    { name: "Home", url: config.contact.url },
    { name: config.pages.projects.title, url: `${config.contact.url}/projects` },
    { name: project.title, url: `${config.contact.url}${projectPath(project)}` },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(projectJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <article>
        <PageHeader
          back={{ href: "/projects", label: `All ${config.pages.projects.title.toLowerCase()}` }}
          title={
            <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
              {project.title}
              <StatusBadge status={project.status} className="text-[0.6875rem]" />
            </span>
          }
          actions={
            <>
              <HeaderLink href={project.link} primary>
                {primary.isGithub ? <GithubIcon className="size-3.5" /> : null}
                {primary.isGithub ? "GitHub" : primary.host}
              </HeaderLink>
              {showRepoButton && (
                <HeaderLink href={repoUrl!}>
                  <GithubIcon className="size-3.5" />
                  GitHub
                </HeaderLink>
              )}
            </>
          }
          description={project.description}
          meta={
            <>
              <span>{kind}</span>
              {focus && (
                <>
                  <Dot />
                  <span>{focus}</span>
                </>
              )}
              {project.role && (
                <>
                  <Dot />
                  <span className="text-foreground/80">{project.role}</span>
                </>
              )}
              {period && (
                <>
                  <Dot />
                  <span>{period}</span>
                </>
              )}
            </>
          }
        />

        {project.techstacks.length > 0 && (
          <div className="flex flex-wrap gap-1 px-6 pb-6 pt-4">
            {project.techstacks.map((tech) => (
              <TechBadge key={tech} name={tech} />
            ))}
          </div>
        )}

        <ProjectHero
          title={project.title}
          preview={project.preview}
          previewDark={project.previewDark}
          stats={impact}
        />

        {timeline.length > 0 && (
          <Section id="timeline" title="Timeline" className="px-6 py-6">
            <ProjectTimeline items={timeline} />
          </Section>
        )}

        {story.intro && (
          <div className="mdx-content px-6 pt-8 [&>:first-child]:mt-0 [&>:last-child]:mb-0">{mdx(story.intro)}</div>
        )}

        {story.sections.map((section) => (
          <Section key={section.id} id={section.id} title={section.title}>
            <div className="mdx-content px-6 py-6 [&>:first-child]:mt-0 [&>:last-child]:mb-0">{mdx(section.body)}</div>
          </Section>
        ))}

        {repo && (
          <div className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-dashed border-border px-6 py-3 font-mono text-[0.6875rem] text-muted-foreground">
            <a
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-foreground/80 transition-colors hover:text-foreground"
            >
              <GithubIcon className="size-3" />
              {repo.repo}
            </a>
            {repo.language && (
              <>
                <Dot />
                <span>{repo.language}</span>
              </>
            )}
            {repo.license && (
              <>
                <Dot />
                <span>{repo.license}</span>
              </>
            )}
            {repo.stars >= STAR_SIGNAL && (
              <>
                <Dot />
                <span className="inline-flex items-center gap-1">
                  <Star className="size-3" />
                  {repo.stars.toLocaleString()}
                </span>
              </>
            )}
          </div>
        )}

        {(prev || next) && (
          <nav
            aria-label="More projects"
            className={`grid border-y border-dashed border-border sm:grid-cols-2 ${repo ? "" : "mt-10"}`}
          >
            {prev ? (
              <Link
                href={projectPath(prev)}
                className="group flex flex-col gap-1 border-dashed border-border px-6 py-4 transition-colors hover:bg-muted/30 sm:border-r"
              >
                <span className="inline-flex items-center gap-1 font-mono text-[0.6875rem] text-muted-foreground">
                  <ArrowLeft className="size-3 transition-transform group-hover:-translate-x-0.5" /> Previous
                </span>
                <span className="text-[0.875rem] font-medium">{prev.title}</span>
              </Link>
            ) : null}
            {next && (
              <Link
                href={projectPath(next)}
                className={`group flex flex-col items-end gap-1 border-dashed border-border px-6 py-4 text-right transition-colors hover:bg-muted/30 ${prev ? "border-t sm:border-t-0" : "sm:col-span-2"}`}
              >
                <span className="inline-flex items-center gap-1 font-mono text-[0.6875rem] text-muted-foreground">
                  Next <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
                </span>
                <span className="text-[0.875rem] font-medium">{next.title}</span>
              </Link>
            )}
          </nav>
        )}
      </article>

      {sections.length > 1 && <SectionIndex items={sections} />}
    </>
  );
}
