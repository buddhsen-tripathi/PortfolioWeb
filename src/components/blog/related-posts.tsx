import BlogCard, { type Post as CardPost } from "@/components/blog/blog-card";
import Section from "@/components/site/section";
import { getAllBlogPostsFromS3 } from "@/lib/r2Client";

interface RelatedPostsProps {
  currentSlug: string;
  currentType?: string;
  limit?: number;
}

type Post = CardPost & { type?: string };

// Server component. Prefers posts of the same `type`, falls back to recency.
// Shows them as cover cards, two side by side from `sm` up.
// Renders nothing if there are no other posts.
export default async function RelatedPosts({ currentSlug, currentType, limit = 2 }: RelatedPostsProps) {
  const all: Post[] = await getAllBlogPostsFromS3();
  const others = all.filter((p) => p.slug !== currentSlug);
  const sameType = currentType ? others.filter((p) => p.type === currentType) : [];
  const picks = [...sameType, ...others.filter((p) => !sameType.includes(p))].slice(0, limit);

  if (picks.length === 0) return null;

  return (
    <Section id="more-posts" title="Keep reading" more={{ href: "/blogs", label: "All posts" }}>
      <div className="grid sm:grid-cols-2">
        {picks.map((post, i) => (
          <BlogCard
            key={post.slug}
            post={{ slug: post.slug, title: post.title, date: post.date, excerpt: post.excerpt, cover: post.cover }}
            wide={picks.length % 2 === 1 && i === picks.length - 1}
          />
        ))}
      </div>
    </Section>
  );
}
