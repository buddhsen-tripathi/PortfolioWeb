<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/screenshots/home-dark.jpg">
  <img alt="Home page with the demo config: hero, socials grid, and work section, with the section index on the left" src=".github/screenshots/home-light.jpg">
</picture>

# Portfolio

An open-source portfolio and blog that you make yours by editing one config file. It's built with Next.js 16, TypeScript and Tailwind v4.

The repo holds only code and demo defaults. Your content (the site config, blog posts, project write-ups and images) lives in your own Cloudflare R2 bucket, so your fork can stay public without publishing anything about you in git. Fork it, fill in the config and deploy. Every page, title, social card, sitemap entry and search-engine profile is built from your details.

## Quick start

You need [Bun](https://bun.sh) 1.3 or later and Node.js 24.

1. **Fork the repo** on GitHub, then clone your fork.

   ```bash
   git clone https://github.com/<you>/<your-fork>.git
   cd <your-fork>
   bun install
   bun run dev
   ```

   Open [localhost:3000](http://localhost:3000). The site runs without any keys, using the demo config. The parts that need a key (blog posts from R2, view counts, the GitHub graph) stay empty.

2. **Write your config.** Copy [`src/site.config.ts`](src/site.config.ts) to `src/site.config.local.ts`, which is git-ignored, and replace the demo values with yours. The types in `src/site.config.ts` document every field.

3. **Publish it to R2.** Copy `.env.example` to `.env.local`, add your R2 keys, and run `bun run migrate:config`. This uploads `config/site.config.json`, which the deployed site reads.

4. **Add your content.** Upload blog posts with `bun run migrate:blogs`, project write-ups with `bun run migrate:projects`, and images with `bun run migrate:assets`. See [Images and posts on R2](#images-and-posts-on-r2).

5. **Deploy.** Import your fork on [Vercel](https://vercel.com/new) and add the same environment variables. You don't need to edit any code.

If you'd rather not use R2, you can put your details straight into `src/site.config.ts`. The site works the same way, but your details are then in git.

## How the config is loaded

The site looks for your config in this order and uses the first one it finds:

1. `config/site.config.json` in your R2 bucket (set `R2_CONFIG_KEY` to use another key)
2. `src/site.config.local.json` or `src/site.config.local.ts`, both git-ignored
3. The demo config in `src/site.config.ts`

Your config is merged onto the demo, so a key you leave out keeps its demo default, and keys added in later versions get a default without you doing anything.

To preview config changes before you publish them, run `SITE_CONFIG_SOURCE=local bun run dev`. The local file then takes priority over R2, while posts and write-ups still load from R2. In production, if R2 is set up but the config can't be read and there's no local file, the site shows an error instead of the demo identity.

`bun run migrate:config -- --pull` downloads your published config into `src/site.config.local.ts`, which is useful on a new machine.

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

Full pages: `/projects` (with a page for each project), `/experience`, `/hackathons`, `/blogs` (with a page for each post), `/newsletter`, and `/research` (hidden until it has entries).

Other details:

- Light and dark themes, with an optional footer illustration in a day and a night version (`assets.footerArt`).
- A visitor count in the footer, stored in Supabase next to the post view counts.
- A section index in the left gutter on wide screens, and an "On this page" index on blog posts.
- A night-sky backdrop beside the page, with the odd shooting star. It respects reduced motion.
- A star button in the header for the repo set in `repo`, hidden when `repo` is blank.

## SEO

Everything search engines and social apps see comes from your config:

- Page titles and descriptions use `seo` and each page's entry in `pages`.
- The canonical URL, sitemap (`/sitemap.xml`), `robots.txt`, RSS feed (`/feed.xml`) and JSON-LD use `contact.url`.
- Your `Person` schema links every social profile you fill in. Projects, posts and breadcrumbs get their own structured data.
- Every page has Open Graph and Twitter cards. Without your own `assets.ogImage` and `assets.favicon`, the site draws a social card (`/brand/og`) and a monogram icon (`/brand/icon.svg`) from your name, title and theme color.
- The web manifest uses your name, icon and theme color.
- Images load from the hosts your config points at, so `next.config.mjs` needs no edits.

## Configuration

| Key | What it controls |
|---|---|
| `identity` | Name, alternate name, job title, bio, affiliation, location and time zone, light and dark photos |
| `home` | The hero text, the contact line, and each home section's heading |
| `pages` | For every page: its heading, search description, and intro line (plus the 404 text and newsletter promises) |
| `contact` | Email, site URL, booking link, resume (leave `resumeUrl` blank to hide it) |
| `repo` | The GitHub repo shown on the header's star button |
| `assets` | Open Graph images, favicon, footer illustration and sign-off line |
| `assetsUrl` | The public address of your R2 `assets/` folder |
| `socials` | One handle per platform (see below) |
| `socialPreviews` | Hover-card details for platforms without a public API (LinkedIn) |
| `seo` | Default title and description, title template, theme color |
| `nav` | Header links |
| `experiences`, `projects`, `hackathons`, `research` | The content lists |
| `writing.external` | Posts published elsewhere (like X articles) that show in the blog list |

Components only hold generic interface words like "Featured" or "Keep reading". Anything about you belongs in the config.

### Socials

35 platforms are built in, from X, GitHub, and LinkedIn to Hugging Face, Devpost, Kaggle, LeetCode, and Hack The Box. Fill in a handle to show a platform, or leave it as `""` to hide it everywhere, including the search-engine profile links. Full profile URLs work too, which helps for Mastodon instances.

```ts
socials: {
  github: "your-github",
  huggingface: "your-hf",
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

Write-ups are MDX files named after the slug: R2 `projects/<slug>.mdx`, or locally in the git-ignored `src/app/projects/writeups/`. Lead with the story: the problem, what you built and your part in it, the impact, and what you learned. Write-ups can use `<Figure>`, `<Listen>` (an audio player), `<Posts>`/`<Post>` and `<Stages>` blocks alongside normal Markdown.

For the technical part, `bun run draft:projects` reads each repo's README, manifests, and main source files and asks a model on OpenRouter (`OPENROUTER_TEXT_MODEL`, default `anthropic/claude-sonnet-5.5`) for a short "How it works" section. Drafts are marked `draft: true` and only show in `bun run dev`. Edit a draft, delete that line, then publish with `bun run migrate:projects`. It uploads new and changed write-ups and holds back anything still marked as a draft.

## Images and posts on R2

Nothing heavy is committed. Images live in your R2 bucket under `assets/` and are served from your CDN, so config entries use full URLs like `https://cdn.example.com/assets/projects/acme-dark.png`. Set `assetsUrl` to the `assets/` address so the site can preconnect to it.

To add images, drop them in `public/` and run `bun run migrate:assets`. It uploads anything new and skips what's already there.

Blog posts are MDX files. Write them in `src/app/blogs/posts/` (git-ignored) and upload them with `bun run migrate:blogs`. Blog diagrams render into the git-ignored `public/blog-images/` folder and upload with the images.

If your CDN caches missing files, don't open an image URL before you've uploaded it. If you already did, add a version query (`?v=20261018`) to the URL in the config.

## Keeping your fork up to date

Your details live in R2 or in git-ignored files, so pulling in new versions of the template doesn't conflict with your content. Press **Sync fork** on your fork's GitHub page, or from the command line:

```bash
git remote add upstream <url-of-this-repo>   # once
git pull upstream main
bun install
```

New config keys come with demo defaults. To see what changed, look at the diff of `src/site.config.ts` and fill in any new keys you want to use.

## Scripts

| Command | What it does |
|---|---|
| `bun run dev` | Start the dev server |
| `bun run build` | Production build |
| `bun run start` | Serve the production build |
| `bun run lint` | ESLint |
| `bun run typecheck` | TypeScript check |
| `bun run migrate:config` | Upload `src/site.config.local.ts` (or `src/site.config.ts`) to R2 and mirror `src/site.config.local.json` |
| `bun run migrate:config -- --pull` | Pull your R2 config into `src/site.config.local.ts` and `.json` |
| `bun run migrate:assets` | Upload new files from `public/` to R2 |
| `bun run migrate:blogs` | Upload blog posts to R2 (`--force` re-uploads edited posts, `--dry` previews) |
| `bun run draft:projects` | Draft the "How it works" part of project write-ups from their repos (`--only <slug,…>`, `--force`, `--dry`) |
| `bun run migrate:projects` | Upload reviewed project write-ups to R2 |

## Environment variables

All of them are optional for local development. Copy `.env.example` to `.env.local`.

| Variable | Used for |
|---|---|
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_ENDPOINT` | Your config, blog posts and write-ups, and the upload scripts |
| `R2_CONFIG_KEY` | Where the config lives in the bucket (default `config/site.config.json`) |
| `IMAGE_HOSTS` | Extra image hosts beyond the ones in your config, comma-separated (rarely needed) |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | View counts, the footer visitor count, and newsletter sign-ups |
| `GITHUB_TOKEN` | Contribution graph, star counts, and drafting write-ups |
| `OPENROUTER_API_KEY`, `OPENROUTER_TEXT_MODEL` | `bun run draft:projects` only |
| `NEXT_PUBLIC_GA_ID` | Google Analytics |
| `SITE_CONFIG_SOURCE` | Set to `local` in development to preview your local config over R2 |

Supabase needs a `views` table (`slug text primary key`, `count int`) with an `increment_view_count(post_slug text)` function, and a `newsletter_subscribers` table (`email text primary key`). The footer visitor count is a row in `views` with the slug `_site_visitors`.

## Project structure

```
src/
├── site.config.ts        # config types and demo defaults (your real config lives on R2)
├── app/
│   ├── page.tsx          # home page
│   ├── layout.tsx        # frame, header, footer, fonts
│   ├── globals.css       # theme tokens and shared styles
│   ├── projects/  experience/  hackathons/  blogs/  newsletter/  research/
│   ├── brand/            # generated favicon and social card
│   ├── api/              # socials, subscribe, views
│   ├── feed.xml/  sitemap.xml/
│   └── not-found.tsx
├── components/
│   ├── home/             # home page sections
│   ├── site/             # header, section index, backdrop, page header, section
│   ├── projects/         # project card, status badge, impact tiles, timeline, write-up blocks
│   ├── blog/             # MDX components, contents list, view counter
│   └── ui/  icons/  common/  sections/  kibo-ui/
└── lib/                  # socials registry, metadata, JSON-LD, R2, GitHub, helpers
scripts/                  # R2 upload scripts and the write-up drafter
```

## Contributing

Bug reports, fixes and new features are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) before you open a pull request. The most important rule is that code holds no personal data, only demo values.

## Credits

Started from [ShivaBhattacharjee/Portfolio-latest](https://github.com/ShivaBhattacharjee/Portfolio-latest).

## License

[MIT](LICENSE). Fork it, change the config, and make it yours.

Built by [Buddhsen Tripathi](https://www.buddhsentripathi.com) ([@senbuilds](https://x.com/senbuilds)).
