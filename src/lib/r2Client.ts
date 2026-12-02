import "server-only";
import { cache } from "react";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { S3Client, GetObjectCommand, ListObjectsV2Command } from "@aws-sdk/client-s3";
import matter from "gray-matter";
import { siteConfig, type SiteConfig } from "@/site.config";

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function convertDateFormat(dateStr) {
  try {
    let date;

    if (dateStr.includes("-") && dateStr.split("-").length === 3) {
      const parts = dateStr.split("-");
      if (parts[0].length <= 2) {
        const [dd, mm, yyyy] = parts.map(Number);
        if (!isNaN(dd) && !isNaN(mm) && !isNaN(yyyy)) {
          date = new Date(yyyy, mm - 1, dd);
        } else {
          throw new Error("Invalid date parts");
        }
      } else {
        date = new Date(dateStr);
      }
    } else {
      date = new Date(dateStr);
    }

    if (isNaN(date.getTime())) {
      console.warn(`Invalid date format: ${dateStr}. Using current date.`);
      date = new Date();
    }

    const day = date.getDate();
    const month = MONTH_NAMES[date.getMonth()];
    const year = date.getFullYear();

    return `${day} ${month} ${year}`;
  } catch (error) {
    console.warn(`Error parsing date ${dateStr}:`, error);
    const today = new Date();
    return `${today.getDate()} ${MONTH_NAMES[today.getMonth()]} ${today.getFullYear()}`;
  }
}

const s3Client = new S3Client({
  region: "auto",
  endpoint:
    process.env.R2_ENDPOINT ||
    `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID || "dummy",
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || "dummy",
  },
  forcePathStyle: true,
});

const BUCKET_NAME = process.env.R2_BUCKET_NAME || "your-blog-bucket";
const BLOG_PREFIX = "blogs/";
const CONFIG_KEY = process.env.R2_CONFIG_KEY || "config/site.config.json";

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function mergeConfig<T>(base: T, override: unknown): T {
  if (override === undefined) return base;
  // Never wipe nested objects/arrays with null — corrupt JSON would otherwise
  // turn e.g. identity into null and crash on identity.name.
  if (override === null) {
    if (base === null) return null as T;
    if (isPlainObject(base) || Array.isArray(base)) return base;
    return null as T;
  }
  if (base === null) return override as T;
  if (Array.isArray(base)) {
    return (Array.isArray(override) ? override : base) as T;
  }
  if (isPlainObject(base) && isPlainObject(override)) {
    const result: Record<string, unknown> = { ...base };
    for (const key of Object.keys(override)) {
      result[key] = key in base ? mergeConfig(base[key], override[key]) : override[key];
    }
    return result as T;
  }
  return (typeof override === typeof base ? override : base) as T;
}

/** True only for the live production deployment — not Vercel preview builds. */
function isProductionRuntime() {
  if (process.env.VERCEL_ENV) return process.env.VERCEL_ENV === "production";
  return process.env.NODE_ENV === "production";
}

/** Require identity + contact in the published payload itself (before merge). */
function assertPublishedConfig(parsed: unknown): asserts parsed is Record<string, unknown> {
  if (!isPlainObject(parsed)) {
    throw new Error("Site config must be a JSON object");
  }
  const identity = parsed.identity;
  const contact = parsed.contact;
  if (!isPlainObject(identity) || typeof identity.name !== "string" || !identity.name.trim()) {
    throw new Error("Site config missing identity.name");
  }
  if (!isPlainObject(contact) || typeof contact.url !== "string" || !contact.url.trim()) {
    throw new Error("Site config missing contact.url");
  }
}

function failClosedOrFallback(local: SiteConfig | null, reason: string): SiteConfig {
  if (local) return local;
  if (isProductionRuntime()) {
    throw new Error(
      `Site config unavailable (${reason}). Refusing to serve demo identity in production.`
    );
  }
  return siteConfig;
}

/** Prefer git-ignored local override (JSON for runtime, TS for editing). */
async function loadLocalSiteConfig(): Promise<SiteConfig | null> {
  const jsonPath = path.join(process.cwd(), "src", "site.config.local.json");
  try {
    const raw = await readFile(jsonPath, "utf8");
    return mergeConfig(siteConfig, JSON.parse(raw));
  } catch {
    // optional
  }

  const tsPath = path.join(process.cwd(), "src", "site.config.local.ts");
  try {
    await access(tsPath);
    const mod = await import(pathToFileURL(tsPath).href);
    if (mod?.siteConfig) return mergeConfig(siteConfig, mod.siteConfig);
  } catch {
    // optional — missing on CI / fresh clones
  }

  return null;
}

/**
 * Resolution order:
 *   1. Cloudflare R2 `config/site.config.json` (published source of truth)
 *   2. git-ignored `src/site.config.local.{json,ts}` (local override)
 *   3. tracked demo `src/site.config.ts` (forks / zero-setup clone)
 *
 * In production, if R2 is configured but unavailable and no local override
 * exists, fail loudly instead of serving demo identity.
 */
export const getSiteConfig = cache(async (): Promise<SiteConfig> => {
  const local = await loadLocalSiteConfig();

  // Preview config edits before publishing them: `SITE_CONFIG_SOURCE=local bun run dev`
  // reads the local override first, while posts and write-ups still come from R2.
  if (local && process.env.SITE_CONFIG_SOURCE === "local" && !isProductionRuntime()) {
    return local;
  }

  if (isR2Configured()) {
    try {
      const command = new GetObjectCommand({
        Bucket: BUCKET_NAME,
        Key: CONFIG_KEY,
      });
      const response = await s3Client.send(command);
      if (!response.Body) {
        return failClosedOrFallback(local, `${CONFIG_KEY} returned an empty body`);
      }
      const raw = await response.Body.transformToString();
      const parsed = JSON.parse(raw);
      assertPublishedConfig(parsed);
      // Merge onto the demo schema so new keys get defaults; arrays from R2
      // replace demo arrays entirely (see mergeConfig).
      return mergeConfig(siteConfig, parsed);
    } catch (err: unknown) {
      const status = (err as { $metadata?: { httpStatusCode?: number }; name?: string })?.$metadata
        ?.httpStatusCode;
      const name = (err as { name?: string })?.name;
      const missing = name === "NoSuchKey" || name === "NotFound" || status === 404;
      const message = err instanceof Error ? err.message : String(err);
      if (!missing) {
        console.warn("Error fetching site config from R2:", err);
      }
      return failClosedOrFallback(
        local,
        missing ? `${CONFIG_KEY} not found` : message
      );
    }
  }

  return local ?? siteConfig;
});

function isR2Configured() {
  return !!(
    process.env.R2_ACCESS_KEY_ID &&
    process.env.R2_SECRET_ACCESS_KEY &&
    process.env.R2_BUCKET_NAME &&
    (process.env.R2_ENDPOINT || process.env.R2_ACCOUNT_ID)
  );
}

async function resolvePostCover(slug: string, frontmatterCover?: unknown): Promise<string | undefined> {
  if (typeof frontmatterCover === "string" && frontmatterCover.trim()) {
    return frontmatterCover.trim();
  }
  try {
    const localCover = path.join(process.cwd(), "public", "blog-images", "covers", `${slug}.png`);
    await access(localCover);
    return `/blog-images/covers/${slug}.png`;
  } catch {
    return undefined;
  }
}

export type BlogPostFile = {
  content: string;
  data: {
    title: string;
    excerpt: string;
    date: string;
    slug: string;
    cover?: string;
    type?: string;
    updated?: string;
    [key: string]: unknown;
  };
};

/** A post, or null when no post has this slug (the page then returns 404). */
export async function getBlogPostFromS3(slug: string): Promise<BlogPostFile | null> {
  // Slugs are file names: letters, digits and dashes only.
  if (typeof slug !== "string" || !/^[a-z0-9][a-z0-9-]*$/i.test(slug)) return null;

  if (isR2Configured()) {
    try {
      const command = new GetObjectCommand({
        Bucket: BUCKET_NAME,
        Key: `${BLOG_PREFIX}${slug}.mdx`,
      });

      const response = await s3Client.send(command);

      if (response.Body) {
        const content = await response.Body.transformToString();
        const { content: mdxContent, data } = matter(content);
        const formattedDate = data.date
          ? convertDateFormat(data.date)
          : convertDateFormat(new Date().toISOString());
        const cover = await resolvePostCover(slug, data.cover);
        return {
          content: mdxContent,
          data: { ...data, title: data.title ?? "", excerpt: data.excerpt ?? "", date: formattedDate, slug, ...(cover ? { cover } : {}) },
        };
      }
    } catch (error) {
      if ((error as { name?: string })?.name !== "NoSuchKey") {
        console.warn("Error reading post from R2, checking local files:", error);
      }
    }
  }

  try {
    const fs = require("fs").promises;
    const path = require("path");
    const filePath = path.join(process.cwd(), "src", "app", "blogs", "posts", `${slug}.mdx`);
    const content = await fs.readFile(filePath, "utf8");
    const { content: mdxContent, data } = matter(content);
    const formattedDate = data.date
      ? convertDateFormat(data.date)
      : convertDateFormat(new Date().toISOString());
    const cover = await resolvePostCover(slug, data.cover);

    return {
      content: mdxContent,
      data: { ...data, title: data.title ?? "", excerpt: data.excerpt ?? "", date: formattedDate, slug, ...(cover ? { cover } : {}) },
    };
  } catch (error) {
    if ((error as NodeJS.ErrnoException)?.code !== "ENOENT") {
      console.error("Error fetching blog post:", error);
    }
    return null;
  }
}

async function getLocalBlogSlugs() {
  const posts = await getLocalBlogPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function getBlogSlugsFromS3() {
  let r2Slugs: Array<{ slug: string }> = [];

  if (isR2Configured()) {
    try {
      const command = new ListObjectsV2Command({
        Bucket: BUCKET_NAME,
        Prefix: BLOG_PREFIX,
      });

      const response = await s3Client.send(command);

      if (response.Contents) {
        r2Slugs = response.Contents
          .filter((obj) => obj.Key && (obj.Key.endsWith(".md") || obj.Key.endsWith(".mdx")))
          .map((obj) => ({
            slug: obj.Key!.replace(BLOG_PREFIX, "").replace(/\.mdx?$/, ""),
          }));
      }
    } catch (error) {
      console.error("Error fetching blog slugs from R2:", error);
    }
  }

  const localSlugs = await getLocalBlogSlugs();
  const seen = new Set(r2Slugs.map((s) => s.slug));
  return [...r2Slugs, ...localSlugs.filter((s) => !seen.has(s.slug))];
}

async function getLocalBlogPosts() {
  try {
    const fs = require("fs").promises;
    const path = require("path");

    const postsDirectory = path.join(process.cwd(), "src", "app", "blogs", "posts");
    const files = await fs.readdir(postsDirectory);

    const posts = await Promise.all(
      files
        .filter((file) => file.endsWith(".mdx"))
        .map(async (file) => {
          const filePath = path.join(postsDirectory, file);
          const content = await fs.readFile(filePath, "utf8");
          const { data } = matter(content);
          const slug = file.replace(/\.mdx$/, "");
          const cover = await resolvePostCover(slug, data.cover);

          return {
            title: data.title,
            excerpt: data.excerpt,
            date: convertDateFormat(data.date),
            slug,
            type: data.type,
            ...(cover ? { cover } : {}),
          };
        })
    );

    return posts;
  } catch (error) {
    // No local posts folder is normal: posts usually live on R2.
    if ((error as NodeJS.ErrnoException)?.code === "ENOENT") return [];
    console.warn("Error reading local posts:", error);
    return [];
  }
}

export async function getAllBlogPostsFromS3() {
  let r2Posts = [];
  let localPosts = [];

  if (isR2Configured()) {
    try {
      const slugs = await getBlogSlugsFromS3();
      r2Posts = await Promise.all(
        slugs.map(async ({ slug }) => {
          const post = await getBlogPostFromS3(slug);
          return post?.data;
        })
      );
      r2Posts = r2Posts.filter(Boolean);
    } catch (error) {
      console.error("Error fetching R2 posts:", error);
    }
  }

  localPosts = await getLocalBlogPosts();

  const r2Slugs = new Set(r2Posts.map((post) => post.slug));
  const mergedPosts = [
    ...r2Posts,
    ...localPosts.filter((post) => !r2Slugs.has(post.slug)),
  ];

  return mergedPosts.sort((a, b) => {
    const dateA = new Date(a.date.replace(/(\d+) (\w+) (\d+)/, "$2 $1, $3"));
    const dateB = new Date(b.date.replace(/(\d+) (\w+) (\d+)/, "$2 $1, $3"));

    if (isNaN(dateA.getTime()) || isNaN(dateB.getTime())) {
      return b.date.localeCompare(a.date);
    }

    return dateB.getTime() - dateA.getTime();
  });
}

/* ── Project write-ups ─────────────────────────────────────────────────────
 * One MDX file per project, keyed by its slug: R2 `projects/<slug>.mdx`, then
 * the git-ignored `src/app/projects/writeups/<slug>.mdx`. A file with
 * `draft: true` in its frontmatter (how `bun run draft:projects` writes them)
 * only renders in development, so an unreviewed draft never goes live.
 */
const PROJECT_PREFIX = "projects/";

export type ProjectWriteup = { content: string; draft: boolean };

async function readProjectWriteupSource(slug: string): Promise<string | null> {
  if (isR2Configured()) {
    try {
      const response = await s3Client.send(
        new GetObjectCommand({ Bucket: BUCKET_NAME, Key: `${PROJECT_PREFIX}${slug}.mdx` })
      );
      if (response.Body) return await response.Body.transformToString();
    } catch {
      // Not uploaded yet; fall through to the local copy.
    }
  }
  try {
    return await readFile(
      path.join(process.cwd(), "src", "app", "projects", "writeups", `${slug}.mdx`),
      "utf8"
    );
  } catch {
    return null;
  }
}

export const getProjectWriteup = cache(async (slug: string): Promise<ProjectWriteup | null> => {
  const source = await readProjectWriteupSource(slug);
  if (!source) return null;
  const { content, data } = matter(source);
  const draft = data.draft === true;
  if (draft && process.env.NODE_ENV === "production") return null;
  if (!content.trim()) return null;
  return { content, draft };
});
