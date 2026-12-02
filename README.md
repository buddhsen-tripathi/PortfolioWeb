<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://cdn.buddhsentripathi.com/assets/readme/home-dark.webp?v=2">
  <img alt="Home page of buddhsentripathi.com: hero, socials grid, and work section, with the section index on the left" src="https://cdn.buddhsentripathi.com/assets/readme/home-light.webp?v=2">
</picture>

# buddhsentripathi.com

My portfolio and blog, live at [buddhsentripathi.com](https://www.buddhsentripathi.com). It's a Next.js 16 app with TypeScript and Tailwind v4. Blog posts are MDX stored on Cloudflare R2, view counts and newsletter sign-ups live in Supabase, and everything personal comes from one config file, so you can fork it and make it yours.

Older versions are kept on branches: [`ver/10-26`](https://github.com/buddhsen-tripathi/PortfolioWeb/tree/ver/10-26) (the pixel-font design before this one) and [`ver/04-26`](https://github.com/buddhsen-tripathi/PortfolioWeb/tree/ver/04-26).

## What's on the site

The home page is one long scroll, and each section links to its full page:

| Section | What it shows |
|---|---|
| Intro | Photo, a short hello, location with live local time |
| Socials | Grid of profiles; hover one for a live preview card (GitHub, X, LinkedIn, LeetCode, TryHackMe, Codeforces) |
| Work | Featured projects with screenshots, status badges, tech badges, and GitHub stars |
| Experience | Roles grouped by company, with tenure |
| Hackathons | Top placements, first places first |
| Writing | Latest posts with excerpts |
| GitHub | Contribution graph |
| Contact | Book a call, copy email, resume |

Full pages: `/projects` (with a page for each project), `/experience`, `/hackathons`, `/blogs` (with a post page for each), `/newsletter`, and `/research` (hidden until it has entries).

Other details:

- Light and dark themes, including a footer illustration of New York in a day and a night version.
- A visitor count in the footer, stored in Supabase alongside the post view counts.
- A section index in the left gutter on wide screens, and an "On this page" index on blog posts.
- A night-sky backdrop beside the page, with the odd shooting star. It respects reduced motion.
- A star button in the header showing this repo's star count.
- RSS at `/feed.xml`, a sitemap at `/sitemap.xml`, JSON-LD for search engines, and Open Graph cards on every page.

## Tech stack

| | |
|---|---|
| Framework | [Next.js](https://nextjs.org/) 16 (App Router) |
| Language | TypeScript |
| Package manager | [Bun](https://bun.sh) |
| Styling | [Tailwind CSS](https://tailwindcss.com/) v4, Radix primitives, [Geist](https://vercel.com/font) Sans and Mono |
| Animation | [Motion](https://motion.dev/) |
| Content | MDX via `next-mdx-remote`, code blocks with `prism-react-renderer` |
| Storage | [Cloudflare R2](https://developers.cloudflare.com/r2/) behind `cdn.buddhsentripathi.com` (posts and all images) |
| Database | [Supabase](https://supabase.com/) (post views, site visitors, newsletter) |
| Hosting | [Vercel](https://vercel.com/) |

## Run it locally

```bash
git clone https://github.com/buddhsen-tripathi/PortfolioWeb.git
cd PortfolioWeb
bun install
cp .env.example .env.local   # fill in what you need, see below
bun run dev
```

Then open [localhost:3000](http://localhost:3000). The site runs without any keys; the parts that need one (blog posts from R2, view counts, the GitHub graph) just stay empty.

## Make it yours

[`src/site.config.ts`](src/site.config.ts) ships with clean demo defaults so a freshly cloned repo runs immediately without any personal data in git. Pages, metadata, JSON-LD, the RSS feed, the sitemap, `robots.txt`, and the web manifest all read from the resolved site config.

You can customize it in two ways:
1. **Static / Fork**: Edit [`src/site.config.ts`](src/site.config.ts) directly.
2. **Cloudflare R2 + git-ignored local override**: Keep your personal config in `src/site.config.local.ts` (git-ignored). Run `bun run migrate:config` to push a full `config/site.config.json` to R2 (and mirror it to `src/site.config.local.json` for local runtime). Restore on a new machine with `bun run migrate:config -- --pull`.

| Key | What it controls |
|---|---|
| `identity` | Name, alternate name, job title, bio, affiliation, location and time zone, light and dark photos |
| `home` | The hero text, the contact line, and each home section's heading |
| `pages` | For every page: its heading, search description, and intro line (plus the 404 text and newsletter promises) |
| `contact` | Email, site URL, booking link, resume |
| `repo` | The GitHub repo shown on the header's star button |
| `assets` | Open Graph images, favicon, footer illustration and sign-off line |
| `socials` | One handle per platform (see below) |
| `socialPreviews` | Hover-card details for platforms without a public API (LinkedIn) |
| `seo` | Default title and description, title template, theme color |
| `nav` | Header links |
| `experiences`, `projects`, `hackathons`, `research` | The content lists |
| `writing.external` | Posts published elsewhere (like X articles) that show in the blog list |

Components only hold generic interface words like "Featured" or "Keep reading". Anything about you belongs in the config.

### Socials

35 platforms are built in, from X, GitHub, and LinkedIn to Hugging Face, Devpost, Kaggle, LeetCode, and Hack The Box. Type a handle to show one and leave it as `""` to hide it everywhere, including the search-engine profile links. Full profile URLs work too, which helps for Mastodon instances.

```ts
socials: {
  github: "buddhsen-tripathi",
  huggingface: "Buddhsen",
  youtube: "",          // hidden
  // ...
}
```

Icons, brand colors, and URL patterns are in [`src/lib/socials.tsx`](src/lib/socials.tsx).

### Projects

Set `featured: true` on the projects you want on the home page. `/projects` lists every project, grouped by category. `status` is one of `acquired`, `live`, `building`, `research`, `active`, or `inactive`, and each gets its own badge. Category prefixes like `ML & Research · …` drive the `/projects` filter tabs. Add a `github` repo and the card shows its star count.

Each project also gets a page at `/projects/<slug>` (the slug comes from the title, or set `slug`). Clicking a card opens it, and the arrow beside the title still goes straight to `link`. The page is about what the project did, not what GitHub already shows:

- **Header**: status, category, your `role`, and a `period` like `"2024 – 2025"` (defaults to the span of the timeline).
- **Impact**: up to four `impact` tiles, each a big `value` and a `label`.
- **About**: your write-up (see below).
- **Timeline** (optional): only the `timeline` milestones you write. Dates can be `"2024"`, `"2024-09"` or `"2024-09-14"`. Leave it out when the write-up already tells the story.
- **Source**: one line with the repo, its main language and license, and its stars once there are 20 or more.

```ts
{
  title: "Acme Cloud",
  role: "Solo founder",
  github: "you/acme-cloud",
  impact: [
    { value: "1,200", label: "teams onboarded" },
    { value: "$18k", label: "ARR in year one" },
  ],
  timeline: [
    { date: "2024-09", title: "Started building" },
    { date: "2025-02", title: "Public launch", description: "Opened sign-ups after a three-month beta." },
    { date: "2025-11", title: "Open-sourced the core" },
  ],
}
```

#### Write-ups

Write-ups are MDX files named after the slug: R2 `projects/<slug>.mdx`, or locally in the git-ignored `src/app/projects/writeups/`. Lead with the story: the problem, what you built and your part in it, the impact, and what you learned. For the technical part, `bun run draft:projects` reads each repo's README, manifests, and main source files and asks a model on OpenRouter (`OPENROUTER_TEXT_MODEL`, default `anthropic/claude-sonnet-5.5`) for a short "How it works" section. Drafts are marked `draft: true` and show only in `bun run dev`. Edit one, delete that line, then publish with `bun run migrate:projects`, which uploads new and changed write-ups and holds back anything still marked as a draft.

## Images and posts on R2

Nothing heavy is committed. Images and blog posts live in an R2 bucket under `assets/` and are served from the CDN, so config entries use full URLs like `https://cdn.buddhsentripathi.com/assets/projects/nimu-dark.png`.

To add images, drop them in `public/` and run `bun run migrate:assets`. It uploads anything new and skips what's already there. Blog diagrams render into the git-ignored `public/blog-images/` folder and upload the same way.

The CDN caches missing files for 12 hours, so don't open an image URL before you've uploaded it. If you did, add a version query (`?v=20261018`) to the URL in the config.

## Scripts

| Command | What it does |
|---|---|
| `bun run dev` | Start the dev server |
| `bun run build` | Production build |
| `bun run start` | Serve the production build |
| `bun run lint` | ESLint |
| `bun run migrate:assets` | Upload new files from `public/` to R2 |
| `bun run migrate:blogs` | Upload blog posts to R2 |
| `bun run draft:projects` | Draft the "How it works" part of project write-ups from their repos (`--only <slug,…>`, `--force`, `--dry`) |
| `bun run migrate:projects` | Upload reviewed project write-ups to R2 |
| `bun run migrate:config` | Upload `src/site.config.local.ts` (or `src/site.config.ts`) to R2 and mirror `src/site.config.local.json` |
| `bun run migrate:config -- --pull` | Pull R2 config into `src/site.config.local.ts` + `.json` |

## Environment variables

All optional for local development. Copy `.env.example` to `.env.local`.

| Variable | Used for |
|---|---|
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_ENDPOINT` | Blog posts and the upload scripts |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | View counts, the footer visitor count, and newsletter sign-ups |
| `GITHUB_TOKEN` | Contribution graph, star counts, and drafting write-ups |
| `OPENROUTER_API_KEY`, `OPENROUTER_TEXT_MODEL` | `bun run draft:projects` only |
| `NEXT_PUBLIC_GA_ID` | Google Analytics |

Supabase needs a `views` table (`slug text primary key`, `count int`) with an `increment_view_count(post_slug text)` function, and a `newsletter_subscribers` table (`email text primary key`). The footer visitor count is a row in `views` with the slug `_site_visitors`.

## Project structure

```
src/
├── site.config.ts        # all personal content and settings
├── app/
│   ├── page.tsx          # home page
│   ├── layout.tsx        # frame, header, footer, fonts
│   ├── globals.css       # theme tokens and shared styles
│   ├── projects/  experience/  hackathons/  blogs/  newsletter/  research/
│   ├── api/              # socials, subscribe, views
│   ├── feed.xml/  sitemap.xml/
│   └── not-found.tsx
├── components/
│   ├── home/             # home page sections
│   ├── site/             # header, section index, backdrop, page header, section
│   ├── projects/         # project card, status badge, impact tiles, timeline
│   ├── blog/             # MDX components, contents list, view counter
│   └── ui/  icons/  common/  sections/  kibo-ui/
└── lib/                  # socials registry, metadata, JSON-LD, R2, GitHub, helpers
```

## Credits

Started from [ShivaBhattacharjee/Portfolio-latest](https://github.com/ShivaBhattacharjee/Portfolio-latest).

## License

[MIT](LICENSE). Fork it, change the config, and make it yours.

Built by [Buddhsen Tripathi](https://www.buddhsentripathi.com) ([@senbuilds](https://x.com/senbuilds)).
