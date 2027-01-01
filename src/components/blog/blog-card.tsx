"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "@/components/icons/glass-icons";
import ViewCounter from "@/components/blog/view-counter";
import { cn } from "@/lib/utils";

export type Post = {
  slug: string;
  title: string;
  date: string;
  excerpt?: string;
  url?: string;
  cover?: string;
};

/* A post with its cover, used on /blogs and in the home page's Writing section. */
export default function BlogCard({ post, wide = false, className }: { post: Post; wide?: boolean; className?: string }) {
  const external = Boolean(post.url);
  const Arrow = external ? ArrowUpRight : ArrowRight;

  return (
    <Link
      href={post.url ?? `/blogs/${post.slug}`}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className={cn(
        "group relative flex flex-col gap-4 border-b border-dashed border-border p-6 outline-none focus-visible:bg-muted/30",
        wide ? "sm:col-span-2 sm:flex-row sm:items-center sm:gap-6" : "sm:odd:border-r",
        className
      )}
    >
      <span className="hatch pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      {post.cover && (
        <div className={cn("beam-border relative rounded-md", wide && "sm:w-1/2 sm:shrink-0")}>
          <div className="relative aspect-[1200/630] overflow-hidden rounded-md border border-border bg-muted">
            <Image
              src={post.cover}
              alt={post.title}
              fill
              sizes="(max-width: 640px) 100vw, 420px"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.015]"
            />
          </div>
        </div>
      )}

      <div className="relative flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-[0.9375rem] font-semibold leading-snug tracking-tight">{post.title}</h3>
          <Arrow className="mt-0.5 size-3.5 shrink-0 text-muted-foreground/50 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-brand" />
        </div>

        {post.excerpt && (
          <p
            className={cn(
              "text-[0.8125rem] leading-relaxed text-muted-foreground",
              wide ? "line-clamp-3" : "line-clamp-2"
            )}
          >
            {post.excerpt}
          </p>
        )}

        <div className="mt-1 flex items-center gap-2 font-mono text-[0.6875rem] text-muted-foreground">
          <span>{post.date}</span>
          <span aria-hidden>·</span>
          {external ? <span>Article on 𝕏</span> : <ViewCounter slug={post.slug} readOnly />}
        </div>
      </div>
    </Link>
  );
}
