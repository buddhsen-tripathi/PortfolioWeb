<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/screenshots/home-dark.jpg">
  <img alt="Home page with the demo config: hero, socials grid, and work section, with the section index on the left" src=".github/screenshots/home-light.jpg">
</picture>

# Portfolio

An open-source portfolio and blog that you make yours by editing one config file. It's built with Next.js 16, TypeScript and Tailwind v4.

The repo holds only code and demo defaults. Your content (the site config, blog posts, project write-ups and images) lives in your own Cloudflare R2 bucket, so your fork can stay public without publishing anything about you in git. Fork it, fill in the config and deploy. Every page, title, social card, sitemap entry and search-engine profile is built from your details.

## Set it up with a coding agent

Fork the repo, clone your fork, open the folder in any coding agent, and paste this prompt. The agent asks you a few questions at a time, fills in the config, and walks you through going live. You can also follow the [manual steps](#quick-start).

```text
You're setting up this portfolio template as my personal site. It's a Next.js app driven by a single config file. Get it from a fresh fork to a live, search-friendly site with as little effort from me as possible.

Before you start, read README.md, src/site.config.ts (the types document every field), src/lib/socials.tsx (the supported platforms) and .env.example.

How to work with me:
- Ask a few questions at a time and keep moving. Use your question tool if you have one.
- When I share a source (GitHub profile, LinkedIn text, a resume PDF, an old site), draft answers from it and ask me to confirm them instead of asking field by field.
- Never invent facts, numbers, dates, links or employers. If something's missing, ask, or leave the field blank so the site hides it.
- For copy (headline, summary, descriptions), show me two or three options and let me pick.
- Keep the dev server running and tell me which page to look at after each step.
- Don't commit, push or deploy anything until I ask.

Step 1: Setup
- Check that Bun 1.3+ and Node 24 are installed, run `bun install`, and start `bun run dev` in the background (http://localhost:3000).
- Check that `git remote -v` points at my fork.

Step 2: Where my details live
Ask me to choose:
- Cloudflare R2 (recommended). My details stay out of git. Copy src/site.config.ts to src/site.config.local.ts (git-ignored) and edit only that file. Leave the demo values in src/site.config.ts alone. Once R2 keys are in .env.local, preview with `SITE_CONFIG_SOURCE=local bun run dev`.
- Git. Edit src/site.config.ts directly. My details will be public in the repo.

Step 3: Gather sources
Ask for whatever I have: GitHub username, LinkedIn (pasted text is fine), a resume, an old portfolio, X or other handles. If I give a GitHub username, look up my public repos (stars, language, description, homepage) to suggest projects.

Step 4: Pick sections
Show me the sections and ask which to keep: socials, featured work and the projects page, experience, hackathons, writing/blog, research, newsletter, contact.
- A section disappears everywhere (home page, header, sitemap, 404 page) when its list is empty, e.g. `hackathons: []`.
- Work only shows projects with `featured: true`.
- To hide the blog or newsletter link, remove it from `nav`. Reorder or rename `nav` entries if I want.

Step 5: Identity and home page
- identity: name, alternateName (short name), title, tagline, bio (one or two sentences), affiliation (school or company, with URL), location label and IANA time zone (e.g. "Europe/Berlin").
- Photo: identity.photo.light and .dark. A GitHub avatar (https://github.com/<user>.png) works. So does an image I give you (see Step 9).
- home: greeting, headline, summary, the contact line, and each section's title if I want different wording.
- contact: email, url (my final domain, which canonical URLs, the sitemap and RSS use), calUrl (blank hides "Book a call"), resumeUrl (blank hides the resume link).
- repo: my fork as "owner/name" to show a star button in the header, or blank.
- assets.footerQuote: a short sign-off line.

Step 6: Socials
Fill in only the handles I give you and leave the rest as "". A plain handle is enough; full URLs work too (useful for Mastodon). If I use LinkedIn, also fill socialPreviews.linkedin (headline, location, connections) for the hover card.

Step 7: Content, for each section I kept
- Projects: title, one-line description, link, github ("owner/repo"), techstacks, status (acquired, live, building, research, active or inactive), and category as "Kind · Focus". The kind sorts it into a tab: SaaS/Product, ML/Research, or anything else under Open Source & Tools. Ask which 2 to 4 to feature. For the bigger ones, offer the detail-page extras: role, period ("2024 – 2025"), up to four impact tiles ({ value, label }) with real numbers only, timeline milestones, and screenshots (preview, previewDark).
- Write-ups: offer to write one per project as src/app/projects/writeups/<slug>.mdx, telling the story: problem, what I built and my part, impact, what I learned. `bun run draft:projects` can draft a "How it works" part from the repo (needs OPENROUTER_API_KEY).
- Experience: role, company, type (Full-Time, Internship...), location, year as "Mon YYYY - Mon YYYY" or "Mon YYYY - Present", responsibilities (bold the key phrase with { text, bold: true } segments), techstacks, optional logo.
- Hackathons: title (the project), event, year, placement ("1st Place", "2nd Place", "Winner, <track>" or "Finalist"), location in `college`, body, techstacks, link.
- Research: title, year, authors, venue, link, description.
- Blog: posts are MDX files in src/app/blogs/posts/ with frontmatter title, excerpt, date (YYYY-MM-DD), type (technical or personal) and optional cover. Posts published elsewhere go in writing.external. Offer to set up a first post if I want one.

Step 8: Pages and SEO
- pages: a title, description (for search results) and intro line for each page I kept, plus the 404 text and the newsletter promises.
- seo: defaultTitle ("Name — Title"), titleTemplate ("%s | Name"), defaultDescription (about 150 characters, saying who I am and what I do), 5 to 10 keywords, twitterHandle, locale, themeColor.
- Leave assets.ogImage, blogOgImage and favicon on /brand/og and /brand/icon.svg. These are generated from my name, title and theme color. Replace them only if I have my own images.

Step 9: Images
- With R2: put images in public/, upload them with `bun run migrate:assets`, and use their CDN URLs (assetsUrl + path) in the config. Don't commit them. Upload before opening a URL, because some CDNs cache a 404.
- With git: put images in public/ and use paths like "/me.jpg".
- Image hosts are read from the config automatically, so next.config.mjs needs no edits.

Step 10: Check everything
- Run `bun run typecheck`, `bun run lint` and `bun run build`, and fix any errors.
- Walk through the home page and every page I kept, in light and dark mode and at a phone width. Look for empty sections, broken images, placeholder text left from the demo (Alex Rivera, Acme, example.com, octocat), and dead links.
- Open /brand/og, /sitemap.xml, /robots.txt and /feed.xml and check they show my details.

Step 11: Go live
Walk me through only the services I want, one at a time, and check each one works before moving on:
- R2: create a bucket and API token, connect a custom domain (e.g. cdn.mydomain.com) to it, add the R2 variables to .env.local, then run `bun run migrate:config`, `migrate:assets`, `migrate:blogs` and `migrate:projects` as needed.
- Supabase (view counts, visitor count, newsletter): create a project, then run SQL for the `views` table, the `increment_view_count(post_slug text)` function and the `newsletter_subscribers` table described in the README. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.
- GitHub: a token with read-only public access, as GITHUB_TOKEN, for star counts.
- Analytics: NEXT_PUBLIC_GA_ID if I use Google Analytics.
- Deploy: import the fork on Vercel (or another host that runs Next.js), add the same environment variables, connect my domain, and make sure contact.url matches it.
- After launch: suggest submitting /sitemap.xml in Google Search Console.

Finish with a short summary: what's set up, what's left, and which commands to run when I update my content.
```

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
| Writing | Latest posts with their cover images |
| Contact | Book a call, copy email, resume |

Full pages: `/projects` (with a page for each project), `/experience`, `/hackathons`, `/blogs` (with a page for each post), `/newsletter`, and `/research`.

Keep only the sections you want: a section with an empty list in the config (for example `hackathons: []`) leaves the home page, the header, the sitemap and the 404 page, and its page returns 404. Work shows only when at least one project has `featured: true`. To hide the blog or newsletter link, remove it from `nav`.

Other details:

- Light and dark themes, with an optional footer illustration in a day and a night version (`assets.footerArt`), and the same for a faint one behind the intro (`assets.introArt`).
- A visitor count in the footer, stored in Supabase next to the post view counts.
- A section index in the left gutter on wide screens, and an "On this page" index on blog posts.
- A night-sky backdrop beside the page, with the odd shooting star. It respects reduced motion.
- A star button in the header for the repo set in `repo`, hidden when `repo` is blank.

## SEO

Everything search engines and social apps see comes from your config:

- Page titles and descriptions use `seo` and each page's entry in `pages`.
- The canonical URL, sitemap (`/sitemap.xml`), `robots.txt`, RSS feed (`/feed.xml`) and JSON-LD use `contact.url`.
- Your `Person` schema links every social profile you fill in, and lists the topics in `identity.knowsAbout` (keep those to what the site visibly backs up). Projects, posts and breadcrumbs get their own structured data.
- Every page has Open Graph and Twitter cards. Without your own `assets.ogImage` and `assets.favicon`, the site draws a social card (`/brand/og`) and a monogram icon (`/brand/icon.svg`) from your name, title and theme color.
- The web manifest uses your name, icon and theme color.
- Images load from the hosts your config points at, so `next.config.mjs` needs no edits.
- With `INDEXNOW_KEY` set, the `migrate:blogs`, `migrate:projects` and `migrate:config` uploads tell [IndexNow](https://www.indexnow.org) search engines (Bing, Yandex, Seznam, Naver and others, not Google) which pages changed, so they recrawl them soon. Make a key with `openssl rand -hex 16`, set it where the site runs and in `.env.local`, and redeploy; the site serves it at `/indexnow-key.txt` for the engines to check.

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
| `experiences`, `projects`, `hackathons`, `research` | The content lists (an empty list hides that section) |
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
| `GITHUB_TOKEN` | Star counts and drafting write-ups |
| `OPENROUTER_API_KEY`, `OPENROUTER_TEXT_MODEL` | `bun run draft:projects` only |
| `NEXT_PUBLIC_GA_ID` | Google Analytics |
| `SITE_CONFIG_SOURCE` | Set to `local` in development to preview your local config over R2 |
| `INDEXNOW_KEY` | Tells search engines about published changes (see [SEO](#seo)). Set the same value on the host and in `.env.local` |
| `SITE_URL` | For the IndexNow notice only: your site's address, if it differs from `contact.url` |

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

## License

[MIT](LICENSE). Fork it, change the config, and make it yours.

Built by [Buddhsen Tripathi](https://www.buddhsentripathi.com) ([@senbuilds](https://x.com/senbuilds)).
