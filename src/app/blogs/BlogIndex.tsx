"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, ChevronDown, Search } from "lucide-react";
import ViewCounter from "@/components/blog/view-counter";
import { useViews } from "@/components/blog/views-context";
import { cn } from "@/lib/utils";

type Post = {
  slug: string;
  title: string;
  date: string;
  excerpt?: string;
  url?: string;
  cover?: string;
};

const TABS = [
  { id: "technical", label: "Technical" },
  { id: "personal", label: "Personal" },
] as const;

const SORTS = ["newest", "oldest", "most read"] as const;
type Sort = (typeof SORTS)[number];

const time = (p: Post) => new Date(p.date).getTime();

function SortDropdown({ value, onChange }: { value: Sort; onChange: (next: Sort) => void }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Sort posts"
        onClick={() => setOpen((prev) => !prev)}
        className="flex h-7 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-2.5 font-mono text-[11px] text-foreground outline-none transition-colors hover:bg-muted/50 focus-visible:ring-1 focus-visible:ring-ring"
      >
        <span>{value}</span>
        <ChevronDown
          className={cn(
            "size-3 text-muted-foreground transition-transform duration-150",
            open && "rotate-180"
          )}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label="Sort order"
          className="absolute right-0 z-30 mt-1.5 min-w-[132px] overflow-hidden rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-md"
        >
          {SORTS.map((option) => {
            const active = option === value;
            return (
              <li key={option} role="option" aria-selected={active}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(option);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-left font-mono text-[11px] transition-colors",
                    active
                      ? "bg-muted font-medium text-foreground"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  )}
                >
                  <span>{option}</span>
                  {active && <Check className="size-3 text-brand" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function BlogCard({ post, wide = false }: { post: Post; wide?: boolean }) {
  const external = Boolean(post.url);
  const Arrow = external ? ArrowUpRight : ArrowRight;
  const hasCover = Boolean(post.cover);

  return (
    <Link
      href={post.url ?? `/blogs/${post.slug}`}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className={cn(
        "group relative flex flex-col gap-4 border-b border-dashed border-border p-6 outline-none focus-visible:bg-muted/30",
        wide ? "sm:col-span-2 sm:flex-row sm:items-center sm:gap-6" : "sm:odd:border-r"
      )}
    >
      <span className="hatch pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      {hasCover && post.cover && (
        <div className={cn("beam-border relative rounded-md", wide && "sm:w-1/2 sm:shrink-0")}>
          <div className="relative aspect-[1200/630] overflow-hidden rounded-md border border-border bg-muted">
            <Image
              src={post.cover}
              alt={post.title}
              fill
              unoptimized
              sizes="(max-width: 640px) 100vw, 420px"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.015]"
            />
          </div>
        </div>
      )}

      <div className="relative flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-[15px] font-semibold leading-snug tracking-tight">{post.title}</h3>
          <Arrow className="mt-0.5 size-3.5 shrink-0 text-muted-foreground/50 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-brand" />
        </div>

        {post.excerpt && (
          <p
            className={cn(
              "text-[13px] leading-relaxed text-muted-foreground",
              wide ? "line-clamp-3" : "line-clamp-2"
            )}
          >
            {post.excerpt}
          </p>
        )}

        <div className="mt-1 flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
          <span>{post.date}</span>
          <span aria-hidden>·</span>
          {external ? <span>Article on 𝕏</span> : <ViewCounter slug={post.slug} readOnly />}
        </div>
      </div>
    </Link>
  );
}

export default function BlogIndex({
  technical = [],
  personal = [],
}: {
  technical: Post[];
  personal: Post[];
}) {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("technical");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("newest");
  const { prefetchViews, getViews } = useViews();

  const lists = { technical, personal };
  const active = lists[tab];

  useEffect(() => {
    const slugs = [...technical, ...personal].filter((p) => !p.url).map((p) => p.slug);
    if (slugs.length) prefetchViews(slugs);
  }, [technical, personal, prefetchViews]);

  const posts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? active.filter(
          (p) => p.title.toLowerCase().includes(q) || (p.excerpt ?? "").toLowerCase().includes(q)
        )
      : active;
    return [...filtered].sort((a, b) => {
      if (sort === "oldest") return time(a) - time(b);
      if (sort === "most read") {
        const va = a.url ? -1 : (getViews(a.slug) ?? 0);
        const vb = b.url ? -1 : (getViews(b.slug) ?? 0);
        if (vb !== va) return vb - va;
      }
      return time(b) - time(a);
    });
  }, [active, query, sort, getViews]);

  return (
    <section aria-label="Posts" className="pt-8">
      <div className="section-bar flex-wrap items-center gap-y-2 py-2">
        <div role="tablist" className="-ml-2 flex items-center">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              type="button"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                "flex items-center gap-1.5 rounded-md px-2 py-1 text-[14px] transition-colors",
                tab === t.id ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {t.label}
              <span className="font-mono text-[11px] text-muted-foreground">{lists[t.id].length}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <label className="relative">
            <span className="sr-only">Search posts</span>
            <Search className="pointer-events-none absolute left-2 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              className="h-7 w-36 rounded-md border border-border bg-background pl-7 pr-2 text-xs outline-none placeholder:text-muted-foreground focus:ring-1 focus:ring-ring sm:w-44"
            />
          </label>
          <SortDropdown value={sort} onChange={setSort} />
        </div>
      </div>

      {posts.length === 0 ? (
        <p className="px-6 py-10 text-[14px] text-muted-foreground">
          {query ? "No posts match that search." : "Nothing here yet."}
        </p>
      ) : (
        <div className="grid sm:grid-cols-2">
          {posts.map((post, i) => (
            <BlogCard
              key={post.slug}
              post={post}
              wide={posts.length % 2 === 1 && i === posts.length - 1}
            />
          ))}
        </div>
      )}
    </section>
  );
}
