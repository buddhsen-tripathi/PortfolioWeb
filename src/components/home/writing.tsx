import BlogCard, { type Post } from "@/components/blog/blog-card";
import Section from "@/components/site/section";
import { siteConfig } from "@/site.config";

/** Latest posts with their covers: four in a 2×2 grid from `sm` up, the first two on phones. */
export default function Writing({
  posts,
  total,
  title = siteConfig.home.sections.writing.title,
}: {
  posts: Post[];
  total: number;
  title?: string;
}) {
  if (!posts.length) return null;

  return (
    <Section
      id="writing"
      title={title}
      meta={`${total} posts`}
      more={{ href: "/blogs", label: "Read all posts" }}
    >
      <div className="grid sm:grid-cols-2">
        {posts.map((post, i) => (
          <BlogCard
            key={post.slug}
            post={post}
            wide={posts.length % 2 === 1 && i === posts.length - 1}
            className={i >= 2 ? "max-sm:hidden" : undefined}
          />
        ))}
      </div>
    </Section>
  );
}
