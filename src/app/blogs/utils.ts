import { access } from "node:fs/promises";
import path from "node:path";
import { toIsoDate } from "@/lib/dates";
import { getAllBlogPostsFromS3 } from "@/lib/r2Client";
import type { ExternalArticleEntry } from "@/site.config";

export async function getAllBlogPosts() {
  const blogPosts = await getAllBlogPostsFromS3();

  return blogPosts.map((post) => ({
    slug: post.slug,
    title: post.title,
    date: post.date,
    excerpt: post.excerpt,
    type: post.type,
    url: post.url,
    cover: post.cover,
  }));
}

async function resolveExternalCover(slug: string, cover?: string): Promise<string | undefined> {
  if (cover && cover.trim()) return cover.trim();
  for (const ext of ["jpg", "png", "webp"]) {
    try {
      await access(path.join(process.cwd(), "public", "blog-images", "covers", `${slug}.${ext}`));
      return `/blog-images/covers/${slug}.${ext}`;
    } catch {
      // try next extension
    }
  }
  return undefined;
}

/** Posts split the way /blogs shows them: external articles count as technical; technical is newest first. */
export async function getPostsByType(external: ExternalArticleEntry[]) {
  const [posts, articles] = await Promise.all([
    getAllBlogPosts(),
    Promise.all(
      external.map(async (article) => {
        const cover = await resolveExternalCover(article.slug, article.cover);
        return cover ? { ...article, cover } : article;
      })
    ),
  ]);
  const technical = [...posts.filter((post) => post.type !== "personal"), ...articles].sort((a, b) =>
    (toIsoDate(b.date) ?? "").localeCompare(toIsoDate(a.date) ?? "")
  );
  return { technical, personal: posts.filter((post) => post.type === "personal") };
}

export function getReadingTime(content) {
  const wordsPerMinute = 200;
  const words = content.trim().split(/\s+/).length;
  return Math.ceil(words / wordsPerMinute);
}
